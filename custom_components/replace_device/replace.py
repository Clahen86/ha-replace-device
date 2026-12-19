"""The replacement: the new device takes over the old one's names, entity ids, area, settings and history.

History and long-term statistics follow by themselves, because the recorder keeps them by entity_id: when the new
entity gets the old entity_id, it simply continues the old series. Energy sums continue too; a meter that doesn't
start where the old one stopped (a used plug at 400 kWh after one at 300) has the jump taken out of the sums once
the hour is written.
"""

from __future__ import annotations

import asyncio
from dataclasses import asdict, dataclass, field
import json
import re
import logging
import os
import time
from collections.abc import Awaitable, Callable
from typing import Any
from uuid import uuid4

from homeassistant import loader
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
    issue_registry as ir,
)
from homeassistant.helpers.event import async_call_later, async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util.file import write_utf8_file_atomic
from homeassistant.util.yaml import parse_yaml

from . import actions, ai, config_values, fix, own_yaml, references, rename, stats, swapcopy, tidy, triggers, z2m, zha_links
from .const import AUTOMATIONS_FILE, CHECK_AFTER, DOMAIN, SCENES_FILE, SCRIPTS_FILE, TEXTS, Z2M_BASE_TOPIC
from .hardware import z2m_base_topic, z2m_ieee, z2m_name
from .matching import match, same_kind, unsure
from .remembered import remembered
from .hardware import pairs

_LOGGER = logging.getLogger(__name__)
_KEEP_DAYS = 30


@dataclass
class Plan:
    """What will happen, shown to the user before anything changes."""

    old: dr.DeviceEntry
    new: dr.DeviceEntry
    old_entities: list[er.RegistryEntry]
    new_entities: list[er.RegistryEntry]
    mapping: dict[str, str | None]
    # Names of automations and scripts that point at the old device itself (not only its entities).
    uses_device: list[str] = field(default_factory=list)
    # Old entities whose match was a close call: shown with "check", and asked to the AI if there is one.
    unsure: list[str] = field(default_factory=list)

    @property
    def pairs(self) -> list[tuple[er.RegistryEntry, er.RegistryEntry]]:
        new = {e.entity_id: e for e in self.new_entities}
        return [(o, new[self.mapping[o.entity_id]]) for o in self.old_entities if self.mapping.get(o.entity_id) in new]


def device_name(device: dr.DeviceEntry) -> str:
    return device.name_by_user or device.name or device.model or device.id


def async_plan(
    hass: HomeAssistant, old_id: str, new_id: str, mapping: dict[str, str | None] | None = None
) -> Plan | None:
    devices, entities = dr.async_get(hass), er.async_get(hass)
    old, new = devices.async_get(old_id), devices.async_get(new_id)
    if old is None or new is None or old_id == new_id:
        return None
    old_entities = er.async_entries_for_device(entities, old_id, include_disabled_entities=True)
    # A device that lost its entities (reset or unpaired first): use the ones Home Assistant still remembers.
    if not old_entities:
        old_entities = remembered(hass, old)
    new_entities = er.async_entries_for_device(entities, new_id, include_disabled_entities=True)
    from . import shared

    plan = Plan(
        old, new, old_entities, new_entities,
        mapping if mapping is not None else match(old_entities, new_entities, shared.hints(hass, old, new)),
    )
    plan.uses_device = _users_of_device(hass, old_id)
    plan.unsure = unsure(old_entities, new_entities, plan.mapping) if mapping is None else []
    return plan


def _users_of_device(hass: HomeAssistant, device_id: str) -> list[str]:
    from homeassistant.components import automation, script

    found = []
    if "automation" in hass.config.components:
        found += automation.automations_with_device(hass, device_id)
    if "script" in hass.config.components:
        found += script.scripts_with_device(hass, device_id)
    names = []
    for entity_id in found:
        state = hass.states.get(entity_id)
        names.append((state and state.attributes.get("friendly_name")) or entity_id)
    return sorted(names)


class Replacer:
    """Carries out replacements and remembers them for 30 days."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.history")
        self.history: list[dict[str, Any]] = []
        self._timers: list[CALLBACK_TYPE] = []
        # Optional AI Task entity, set from the integration's options.
        self.ai_entity: str | None = None
        self._ai_cache: dict[tuple[str, str], dict[str, str]] = {}
        # The AI's answers for button triggers, so "Test first" and the replacement ask only once.
        self._trigger_cache: dict[tuple, dict[int, int]] = {}
        # Why the AI couldn't answer the last time it was asked ("quota", …), None when it did.
        self.ai_error: str | None = None
        # Replace Device's own renames must not look like entity IDs that changed by themselves (watch.py).
        self._busy = 0
        self._quiet_until = 0.0
        # One change at a time (two taps, two tabs): the second waits, then finds the work done.
        self._lock = asyncio.Lock()
        self._owner: asyncio.Task | None = None
        # Files changed but not reloaded (a YAML error elsewhere): domain -> Home Assistant's message.
        self.reload_failed: dict[str, str] = {}
        # Devices the user said are only switched off, not gone.
        self.hidden: list[str] = []
        # Dead references the user said to leave alone.
        self.ignored_refs: list[str] = []
        # Some integrations add their entities a while after starting: until then nothing is "no longer provided".
        self.started = time.monotonic()

    @callback
    def async_stop(self) -> None:
        for cancel in self._timers:
            cancel()

    async def async_load(self) -> None:
        cutoff = time.time() - _KEEP_DAYS * 86400
        data = await self.store.async_load() or {}
        self.history = [h for h in data.get("history", []) if h["at"] >= cutoff]
        for h in self.history:
            if h.pop("running", None):  # Home Assistant stopped in the middle of it: shown, and can be undone
                h["interrupted"] = True
                _LOGGER.warning("The replacement of %s was interrupted by a restart; check it under Replace Device", h["old_device"].get("name"))
        self.hidden = data.get("hidden", [])
        self.ignored_refs = data.get("ignored_refs", [])
        # Energy jumps waiting for their hour to be written (see _async_energy_tick).
        from datetime import timedelta

        self._timers.append(async_track_time_interval(self.hass, self._async_energy_tick, timedelta(minutes=15)))

    async def async_replace(
        self,
        plan: Plan,
        remove_old: bool,
        rename_z2m: bool = False,
        reload: bool = True,
        batch: str | None = None,
        picked: dict[str, list[str]] | None = None,
    ) -> dict[str, Any]:
        hass = self.hass
        devices, entities = dr.async_get(hass), er.async_get(hass)
        pairs = plan.pairs
        now = time.time()
        record: dict[str, Any] = {
            "id": uuid4().hex,
            "at": now,
            "old_device": {
                "id": plan.old.id,
                "name": device_name(plan.old),
                "model": plan.old.model,
                "area_id": plan.old.area_id,
                "labels": sorted(plan.old.labels),
            },
            # How the new device looked before, so it can be given back.
            "new_device": {
                "id": plan.new.id,
                "name": device_name(plan.new),
                "model": plan.new.model,
                "name_by_user": plan.new.name_by_user,
                "area_id": plan.new.area_id,
                "labels": sorted(plan.new.labels),
            },
            "entities": [
                {"entity_id": _target_id(o, n), "was": n.entity_id, "uuid": n.id, "old_uuid": o.id, **_settings(n), "old": _settings(o)}
                | ({"replaces": o.entity_id} if o.domain != n.domain else {})
                for o, n in pairs
            ],
            "ids": {plan.old.id: plan.new.id} | {o.id: n.id for o, n in pairs},
            "files": [],
            "batch": batch,
            "undone": False,
        }
        old_domain, new_domain = _domain(hass, plan.old), _domain(hass, plan.new)
        # For the developer's overview of which integrations are replaced by which (setup.py) - no names.
        record["platforms"] = [old_domain, new_domain]
        record["makers"] = [f"{plan.old.manufacturer or ''} {plan.old.model or ''}".strip()[:80],
                            f"{plan.new.manufacturer or ''} {plan.new.model or ''}".strip()[:80]]
        # What listens to the old device (ZHA events, Zigbee2MQTT topics), read before the old device is removed.
        moved = _moved(hass, plan, rename_z2m)
        # Checked before anything is removed: a pair that can't take over (the new entity is gone, or another
        # entity holds the name) stays out, so the old one keeps its name and settings.
        skipped = [o.entity_id for o, n in pairs if not _can_take_over(hass, entities, o, n, {x.entity_id for x, _ in pairs})]
        if skipped:
            pairs = [(o, n) for o, n in pairs if o.entity_id not in skipped]
            record["entities"] = [e for e in record["entities"] if e.get("replaces", e["entity_id"]) not in skipped]
            record["ids"] = {plan.old.id: plan.new.id} | {o.id: n.id for o, n in pairs}
        # A plan that went out of date since the test run (a picked entity or every picked old one is gone): nothing
        # is removed. (One that can't take over because the name is taken is shown in the test, and skipped.)
        wanted = [v for v in plan.mapping.values() if v]
        have = {e.entity_id for e in plan.new_entities}
        # ... or changed while it waited for another change to finish: each entity still the one the plan saw.
        moved_on = any(
            (now_new := entities.async_get(n.id)) is None or now_new.entity_id != n.entity_id
            or ((now_old := entities.async_get(o.entity_id)) is not None and now_old.id != o.id)
            for o, n in plan.pairs
        )
        if moved_on or any(v not in have for v in wanted) or (wanted and not plan.pairs):
            raise HomeAssistantError("The new device changed since the test - open it again and check the matches")
        old_ids = [o.entity_id for o, _ in pairs]
        temp_ids = [n.entity_id for _, n in pairs]
        # Meters (kWh …): what the new one reads against what the old one last read - the difference would show as
        # use in the Energy dashboard. Read now, while both are known; taken out of the sums once the hour is written.
        hour = now - now % 3600
        energy = [j for o, n in pairs if (j := await _energy_jump(hass, o, n, _target_id(o, n), hour))]
        if energy:
            record["energy"] = energy
        # The device's own settings, and Zigbee2MQTT's bindings and calibration: read while the old one is still known.
        settings = await _safely("reading the old device's settings", _settings_plan(hass, plan, pairs), [])
        z2m_todo = await _safely("reading Zigbee2MQTT", _z2m_plan(hass, plan), None)
        zha_todo = await _safely("reading ZHA groups and bindings", zha_links.async_plan(hass, plan.old, plan.new), None)

        # Written down before anything changes: a restart in the middle still leaves a record to undo from.
        record["running"] = True
        self.history.append(record)
        await self.store.async_save(self._data())
        saved = await self.store.async_load() or {}
        if not any(h.get("id") == record["id"] for h in saved.get("history", [])):  # the disk refused: change nothing
            self.history.remove(record)
            raise HomeAssistantError("Replace Device could not save its record, so nothing was changed")

        # 1. The old ones make room. Removing the device from its integration removes all its entities.
        removed = await _remove_device(hass, plan.old) if remove_old else False
        for entity_id in old_ids:
            if entities.async_get(entity_id):
                entities.async_remove(entity_id)
        await _wait_until_gone(hass, old_ids)
        # The old device stays (its integration won't let go, or it was kept): a name that says so. Entities its
        # integration makes again are then named after it, instead of taking "_2" of the names that moved.
        if (old_device := devices.async_get(plan.old.id)) is not None:
            record["old_marked"] = {"name_by_user": old_device.name_by_user}
            devices.async_update_device(old_device.id, name_by_user=_old_name(hass, device_name(plan.old)))

        # 2. The new entities take over the old entity ids and everything the user set on them.
        failed = []
        for old_entry, new_entry in pairs:
            try:
                target = _target_id(old_entry, new_entry)
                if not _rename(entities, new_entry.entity_id, target, _update(old_entry) | _enabled(old_entry, new_entry)):
                    raise ValueError(target)
                for domain, options in old_entry.options.items():
                    if domain in (old_entry.domain,) and old_entry.domain != new_entry.domain:
                        continue  # a switch's own options don't fit a light
                    merged = dict(new_entry.options.get(domain, {})) | dict(options)
                    entities.async_update_entity_options(target, domain, merged)
            except (KeyError, ValueError):
                _LOGGER.warning("%s could not take over %s", new_entry.entity_id, old_entry.entity_id, exc_info=True)
                failed.append(old_entry.entity_id)
                # What the old one had (name, area, aliases …): kept, so it isn't lost with the old entity.
                record.setdefault("failed_settings", {})[old_entry.entity_id] = _settings(old_entry)
        if failed:
            pairs = [(o, n) for o, n in pairs if o.entity_id not in failed]
            old_ids, temp_ids = [o.entity_id for o, _ in pairs], [n.entity_id for _, n in pairs]
            record["entities"] = [e for e in record["entities"] if e.get("replaces", e["entity_id"]) not in failed]
            record["ids"] = {plan.old.id: plan.new.id} | {o.id: n.id for o, n in pairs}
        record["failed"] = skipped + failed
        # From here on the replacement can be undone, whatever happens in the steps below.
        record.pop("running", None)
        self._save()

        # 3. The new device gets the old one's name and area.
        devices.async_update_device(
            plan.new.id,
            name_by_user=device_name(plan.old),
            area_id=plan.old.area_id or plan.new.area_id,
            labels=set(plan.old.labels) | set(plan.new.labels),
        )

        # 3b. A switch that is now a light: where the old entity id is written, the new one goes in.
        cross_open: list[str] = []
        if cross := {o.entity_id: _target_id(o, n) for o, n in pairs if o.domain != n.domain}:
            record["cross"] = cross
            places = await _safely("updating the new kind's entity ids", self._async_places(cross, apply=True), {})
            cross_open = (places.get("actions") or {}).get("open") or []

        # 3c. The device's own settings (motion sensitivity, LED brightness …) go to the new device's matching ones.
        #     Nothing physical is changed back by undo: the new device just keeps them.
        if settings := [s for s in settings if s["entity_id"] not in set(failed)]:
            copied, not_copied = await _safely(
                "copying the device's settings",
                config_values.async_apply(hass, settings),
                ([], [s["entity_id"] for s in settings]),
            )
            record["settings"] = {"copied": copied, "failed": not_copied, "undo": "not changed back"}
        # 3d. Zigbee2MQTT: the old device's bindings and calibration, made again on the new one.
        if z2m_todo and (z2m_todo["binds"] or z2m_todo["options"]):
            sent = await _safely(
                "binding in Zigbee2MQTT",
                z2m.async_apply(hass, z2m_todo["base"], z2m_todo["new_ieee"], z2m_todo),
                {"binds": [], "options": {}, "failed": ["Zigbee2MQTT"]},
            )
            record["z2m"] = {
                "base": z2m_todo["base"],
                "new_ieee": z2m_todo["new_ieee"],
                "binds": sent["binds"],
                "options": sent["options"],
                "options_before": {k: z2m_todo["options_before"].get(k) for k in sent["options"]},
                "failed": sent["failed"],
            }

        # 3e. ZHA: the groups the old device was in, and its direct bindings, made again on the new one.
        if zha_todo and (zha_todo["groups"] or zha_todo["out"] or zha_todo["into"]):
            sent = await _safely("binding in ZHA", zha_links.async_apply(hass, zha_todo), {"groups": [], "out": [], "into": [], "failed": ["ZHA"]})
            record["zha"] = {**{k: zha_todo[k] for k in ("new_ieee", "names", "unread", "sleepy", "group_binds")},
                             "groups": [g for g in zha_todo["groups"] if g["name"] in sent["groups"]],
                             "out": sent["out"], "into": sent["into"], "failed": sent["failed"]}
        elif zha_todo and (zha_todo["unread"] or zha_todo["group_binds"]):
            record["zha"] = {**{k: zha_todo[k] for k in ("new_ieee", "names", "unread", "sleepy", "group_binds")},
                             "groups": [], "out": [], "into": [], "failed": []}

        # 4. Automations and scripts that point at the old device or its entities by id, and device triggers that
        #    have other names in the new integration (a ZHA button press is an "action" in Zigbee2MQTT).
        rewritten: dict[str, list[Any]] = {}
        changed = await _safely(
            "updating automations and scripts", self._rewrite(record["ids"], reload=False, lines=rewritten), []
        )
        record["rewritten"] = rewritten
        # 4b. A new phone: messages sent to the old one's notify service go to the new one (a service, not an entity,
        #     so the ids above don't carry it). Whole names only: "mobile_app_pixel_7" never touches "…_pixel_7a".
        if notify := phone_services(hass, plan.old, plan.new):
            record["notify"] = notify
            changed = sorted(set(changed) | set(await _safely(
                "moving messages to the new phone", self._rewrite(notify, reload=False, exact=True), [])))
        paths = {d: hass.config.path(f) for d, f in (("automation", AUTOMATIONS_FILE), ("script", SCRIPTS_FILE))}
        before = {d: await hass.async_add_executor_job(_read, p) for d, p in paths.items()}
        translation = await _safely(
            "translating device triggers",
            triggers.async_translate(hass, moved, self.ai_entity, cache=self._trigger_cache),
            {"translated": [], "unresolved": [], "saved": []},
        )
        if saved := translation.get("saved"):
            record["triggers_before"] = {d: before[d] for d in saved}
            record["triggers_after"] = {d: await hass.async_add_executor_job(_read, paths[d]) for d in saved}
            changed = sorted(set(changed) | set(saved))
        if cross_open:  # actions it couldn't give the new kind: for the user, with the buttons
            translation = {**translation, "unresolved": [*translation.get("unresolved", []), *cross_open]}
        record["triggers"] = translation
        record["moved"] = asdict(moved)
        record["files"] = changed
        # Dashboards made in the UI and other integrations (Battery Notes, Powercalc …) that store the device id.
        skip = {d for d in (old_domain, new_domain) if d}
        record["dashboards"] = await _safely(
            "updating dashboards", references.async_rewrite_dashboards(hass, record["ids"]), []
        )
        # The user's own YAML files, when they said so in the test run: whole ids only, backed up first.
        if picked and picked.get("yaml"):
            record["own_yaml"] = await _safely(
                "fixing your own YAML files", self._async_fix_yaml(record["ids"] | record.get("cross", {})), None
            )
        # Other integrations' settings and hand-written packages are only listed: the user changes them.
        record["integrations"] = [e.title for e in references.entries_using(hass, record["ids"], skip)]
        record["packages"] = await self._hand_files(record["ids"])
        # ... unless the user ticked them in the test run after seeing the change.
        if picked and picked.get("entries"):
            record["fixed"] = await self._async_fix(record["ids"], False, picked)
            record["integrations"] = [t for t in record["integrations"] if t not in record["fixed"]["entries"]]
        # The entities only the new device has get ids after the device's name, like the others.
        own = [entities.async_get(n.entity_id) for n in plan.new_entities if n.entity_id not in set(temp_ids)]
        record["tidied"], tidied_files = await _safely(
            "naming the new entities", self._async_tidy([e for e in own if e], device_name(plan.old)), ([], [])
        )
        changed = sorted(set(changed) | set(tidied_files) | set((record.get("own_yaml") or {}).get("domains") or []))
        if reload:
            await self.async_reload(set(changed))
        renamed = False
        if rename_z2m:
            renamed = await _safely(
                "renaming in Zigbee2MQTT", _rename_in_z2m(hass, plan.new, device_name(plan.old)), False
            )

        await _safely("writing the logbook", _logbook(hass, plan, old_ids), None)
        self._timers.append(_check_later(hass, plan, [_target_id(o, n) for o, n in pairs]))
        self._save()
        return {
            "id": record["id"],
            "moved": len(pairs),
            "removed": removed,
            "changed": changed,
            "renamed": renamed,
            "triggers": translation,
            "dashboards": record["dashboards"],
            "integrations": record["integrations"],
            "packages": record["packages"],
            "hand_files": await hass.async_add_executor_job(
                fix.files_preview, hass.config.path(), record["packages"], record["ids"], False
            ),
            "fixed": record.get("fixed"),
            "failed": record["failed"],
            "energy": [{"entity_id": j["statistic_id"], "amount": j["amount"], "unit": j["unit"], "old": j.get("old"), "new": j.get("new"), "after": j.get("after")} for j in energy],
            "settings": record.get("settings"),
            "z2m": record.get("z2m"),
            "zha": record.get("zha"),
            "notify": record.get("notify"),
            "own_yaml": _own_yaml_result(record.get("own_yaml")),
        }

    async def async_dry_run(self, plan: Plan, remove_old: bool, rename_z2m: bool = False) -> dict[str, Any]:
        """Everything a replacement would do, worked out without changing anything."""
        hass = self.hass
        pairs = plan.pairs
        ids = {plan.old.id: plan.new.id} | {o.id: n.id for o, n in pairs}
        old_domain, new_domain = _domain(hass, plan.old), _domain(hass, plan.new)
        moved = _moved(hass, plan, rename_z2m)
        users = await hass.async_add_executor_job(_users_of_ids, hass.config.path(), ids)
        translation = await _safely(
            "trying device triggers",
            triggers.async_translate(hass, moved, self.ai_entity, ids=ids, cache=self._trigger_cache),
            {"translated": [], "unresolved": []},
        )
        dashboards = await _safely("reading dashboards", references.async_dashboards(hass), [])
        skip = {d for d in (old_domain, new_domain) if d}
        used = {n.entity_id for _, n in pairs}
        area = plan.old.area_id or plan.new.area_id
        area_entry = ar.async_get(hass).async_get_area(area) if area else None
        def nice(entry: Any) -> str:
            state = hass.states.get(entry.entity_id)
            return entry.name or (state and state.attributes.get("friendly_name")) or entry.original_name or ""

        dropped = [o for o in plan.old_entities if not plan.mapping.get(o.entity_id)]
        own_entries = [er.async_get(hass).async_get(n.entity_id) for n in plan.new_entities if n.entity_id not in used]
        # Ids the old ones free up count as free here, since the replacement removes those first.
        freed = {o.entity_id for o in dropped} if remove_old else set()
        renamed = {
            c["from"]: c["to"]
            for c in tidy.plan(hass, device_name(plan.old), [e for e in own_entries if e], free=freed)
        }
        packages = await self._hand_files(ids)
        now = time.time()
        energy = [j for o, n in pairs if (j := await _energy_jump(hass, o, n, _target_id(o, n), now - now % 3600))]
        settings = await _safely("reading the old device's settings", _settings_plan(hass, plan, pairs), [])
        z2m_todo = await _safely("reading Zigbee2MQTT", _z2m_plan(hass, plan), None)
        zha_todo = await _safely("reading ZHA groups and bindings", zha_links.async_plan(hass, plan.old, plan.new), None)
        cross = {o.entity_id: _target_id(o, n) for o, n in pairs if o.domain != n.domain}
        config_dir = hass.config.path()
        own = await _safely(
            "reading your own YAML files",
            hass.async_add_executor_job(own_yaml.preview, config_dir, await self._yaml_targets(), ids | cross),
            {"files": [], "broken": []},
        )
        return {
            "settings": settings,
            "z2m": z2m_todo and {
                "binds": [_bind_text(b) for b in z2m_todo["binds"]],
                "options": z2m_todo["options"],
                "skipped": len(z2m_todo["skipped"]),
                "missing": z2m_todo["missing"],
            },
            "zha": zha_todo and {"groups": [g["name"] for g in zha_todo["groups"]],
                                 "out": [zha_todo["names"].get(i, i) for i in zha_todo["out"]],
                                 "into": [zha_todo["names"].get(i, i) for i in zha_todo["into"]],
                                 "unread": zha_todo["unread"], "group_binds": len(zha_todo["group_binds"])},
            "own_yaml": own,
            "energy": [{"entity_id": j["statistic_id"], "amount": j["amount"], "unit": j["unit"], "old": j.get("old"), "new": j.get("new"), "after": j.get("after")} for j in energy],
            "entities": [
                {
                    "from": n.entity_id,
                    "to": _target_id(o, n),
                    **({"replaces": o.entity_id} if o.domain != n.domain else {}),
                    "name": nice(o),
                    "used_in": references.used_in(hass, o.entity_id, dashboards),
                }
                for o, n in pairs
            ],
            "dropped": [o.entity_id for o in dropped],
            "dropped_info": [
                {
                    "entity_id": o.entity_id,
                    "name": nice(o),
                    "used_in": references.used_in(hass, o.entity_id, dashboards),
                }
                for o in dropped
            ],
            "own": [n.entity_id for n in plan.new_entities if n.entity_id not in used],
            "own_info": [
                {"entity_id": n.entity_id, "name": nice(n), "to": renamed.get(n.entity_id)}
                for n in plan.new_entities
                if n.entity_id not in used
            ],
            "device": {
                "from": device_name(plan.new),
                "to": device_name(plan.old),
                "area": area_entry and area_entry.name,
            },
            "remove_old": remove_old,
            # What the old device will be called if it stays.
            "old_name": None if remove_old and _can_remove(hass, plan.old) else _old_name(hass, device_name(plan.old)),
            "z2m_name": moved.new_z2m_name if rename_z2m and moved.new_z2m_name != plan.new.name else None,
            "users": users,
            "triggers": translation,
            "dashboards": [title for title, _, config in dashboards if references.swap(config, ids) is not config],
            "integrations": [entry.title for entry in references.entries_using(hass, ids, skip)],
            # a new phone: where its messages go (notify.mobile_app_old -> notify.mobile_app_new)
            "notify": {k: v for k, v in phone_services(hass, plan.old, plan.new).items() if k.startswith("notify.")},
            "packages": packages,
            # The user's own package files: every line to change by hand. Helpers with a form can be ticked.
            "hand_files": await hass.async_add_executor_job(
                fix.files_preview, hass.config.path(), packages, ids, False
            ),
            "fixable": {"entries": fix.entries_preview(hass, ids, False, skip)},
        }

    async def async_replace_entity(
        self, name: str, old: er.RegistryEntry, new: er.RegistryEntry, batch: str | None = None, reload: bool = True
    ) -> dict[str, Any]:
        """One entity without a device of its own takes over another, e.g. a Zigbee group made again elsewhere."""
        hass, entities = self.hass, er.async_get(self.hass)
        now = time.time()
        record: dict[str, Any] = {
            "id": uuid4().hex,
            "at": now,
            "old_device": {"id": None, "name": name, "model": "Group"},
            "new_device": {"id": None, "name": new.entity_id, "model": "Group"},
            "entities": [
                {
                    "entity_id": old.entity_id,
                    "was": new.entity_id,
                    "uuid": new.id,
                    **_settings(new),
                    "old": _settings(old),
                }
            ],
            "ids": {old.id: new.id},
            "files": [],
            "batch": batch,
            "undone": False,
        }
        # Written down before anything changes, like a device's replacement: a failure halfway can still be undone
        record["running"] = True
        self.history.append(record)
        await self.store.async_save(self._data())
        entities.async_remove(old.entity_id)
        await _wait_until_gone(hass, [old.entity_id])
        temp_id = new.entity_id
        _rename(entities, temp_id, old.entity_id, _update(old) | _enabled(old, new))
        for domain, options in old.options.items():
            entities.async_update_entity_options(
                old.entity_id, domain, dict(new.options.get(domain, {})) | dict(options)
            )
        rewritten: dict[str, list[Any]] = {}
        record["files"] = await self._rewrite(record["ids"], reload, lines=rewritten)
        record["rewritten"] = rewritten
        record.pop("running", None)
        self._save()
        return {"id": record["id"], "moved": 1, "changed": record["files"]}

    async def async_undo(self, record_id: str, reload: bool = True) -> bool:
        """Give the new device its own names and entity ids back. The old device returns only if its integration
        finds it again; the history recorded since stays with the old entity ids."""
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None:
            return False
        if record.get("kind") == "rename":
            return await self._async_undo_rename(record)
        if record.get("kind") == "follow":
            return await self._async_follow_back(record)
        if record.get("kind") in ("swap", "copy"):
            back = swapcopy.async_swap_back if record["kind"] == "swap" else swapcopy.async_copy_back
            await back(self, record)
            record["undone"] = True
            self._save()
            return True
        devices, entities = dr.async_get(self.hass), er.async_get(self.hass)
        # Ids given after the device's name go back first.
        back = tidy.apply(self.hass, [{"from": c["to"], "to": c["from"]} for c in reversed(record.get("tidied") or [])])
        if back:
            await self._async_places({c["from"]: c["to"] for c in back}, apply=True)
            record["tidied"] = []
        # The old entity's statistics stay under its id when the new one goes back to its own (the recorder would
        # otherwise take them along, if the new device was paired only minutes before).
        going = {
            e.entity_id: item["was"] if not entities.async_get(item["was"]) else e.entity_id
            for item in record["entities"]
            if (e := entities.async_get(item["uuid"])) is not None
        }
        keep = await _safely("reading the statistics", stats.async_would_follow(self.hass, going), {})
        left: list[str] = []  # names that couldn't go back - said, not reported as all done
        for item in record["entities"]:
            entry = entities.async_get(item["uuid"])
            if entry is None:
                continue
            # What the entity has now (the old one's settings, and any changes since), so "do again" gives it back.
            item["old"] = _settings(entry)
            new_id = item["was"] if not entities.async_get(item["was"]) else entry.entity_id
            if new_id != item["was"] and entry.entity_id != item["was"]:
                left.append(f"{entry.entity_id} → {item['was']}")  # its own id is taken by another entity now
            if not _rename(entities, entry.entity_id, new_id, _restore(item)):
                left.append(f"{entry.entity_id} → {item['was']}")
                continue
            for domain in set(entry.options) | set(item["options"]):
                entities.async_update_entity_options(new_id, domain, item["options"].get(domain, {}))
        keep = {o: n for o, n in keep.items() if entities.async_get(n) is not None}
        await _safely("keeping the statistics where they were", stats.async_keep(self.hass, keep), None)
        if (marked := record.get("old_marked")) and (old := devices.async_get(record["old_device"].get("id") or "")):
            devices.async_update_device(old.id, name_by_user=marked.get("name_by_user"))
        device = record["new_device"]
        if device.get("id") and (current := devices.async_get(device["id"])):
            record["old_device"]["area_id"] = current.area_id
            record["old_device"]["labels"] = sorted(current.labels)
            devices.async_update_device(
                device["id"],
                name_by_user=device["name_by_user"],
                area_id=device["area_id"],
                labels=set(device["labels"]),
            )
        # Translated triggers go back only if nobody edited the automations since.
        befores = dict(record.get("triggers_before") or {})
        afters = dict(record.get("triggers_after") or {})
        if record.get("automations_before") is not None:  # made by 0.15.0 and older
            befores["automation"], afters["automation"] = record["automations_before"], record["automations_after"]
        files = {"automation": AUTOMATIONS_FILE, "script": SCRIPTS_FILE}
        restored: set[str] = set()
        for domain, text in befores.items():
            path = self.hass.config.path(files[domain])
            if await self.hass.async_add_executor_job(_read, path) == afters.get(domain):
                await self.hass.async_add_executor_job(write_utf8_file_atomic, path, text)
                restored.add(domain)  # reloaded below, even if nothing else in the file changes back
            else:
                _LOGGER.warning("%s was edited since; translated device triggers were not changed back", files[domain])
        for jump in record.get("energy") or []:
            if jump.get("done"):
                if await _safely("putting the meter's jump back", stats.async_fix_jump(self.hass, jump, undo=True), False):
                    jump["done"] = False
            jump["cancelled"] = True
        if cross := record.get("cross"):
            await _safely("giving the old kind's entity ids back", self._async_places({v: k for k, v in cross.items()}, apply=True), {})
        back = {new: old for old, new in record["ids"].items()}
        # Only the lines the replacement changed (records from before 1.12: everywhere, as then).
        await self._rewrite(back, reload=reload, only=record.get("rewritten"))
        if notify := record.get("notify"):  # messages back to the old phone
            await _safely("moving messages back to the old phone",
                          self._rewrite({v: k for k, v in notify.items()}, reload=reload, exact=True), [])
        # Dashboards: a device card is turned back to the old device only if it is still there (a card made for the
        # new device since would otherwise point at nothing)
        old_dev = record["old_device"].get("id")
        dash_back = {k: v for k, v in back.items() if not (v == old_dev and not devices.async_get(old_dev or ""))}
        await references.async_rewrite_dashboards(self.hass, dash_back)
        if fixed := record.get("fixed"):
            await self._async_fix(back, False, {"entries": fixed["entry_ids"]})
        if (own := record.get("own_yaml")) and own.get("files"):
            await _safely("putting your own YAML files back", self._async_unfix_yaml(own, reload), None)
        if (bound := record.get("z2m")) and (bound.get("binds") or bound.get("options")):
            await _safely(
                "unbinding in Zigbee2MQTT",
                z2m.async_apply(self.hass, bound["base"], bound["new_ieee"], bound, undo=True),
                {},
            )
        if (linked := record.get("zha")) and (linked.get("groups") or linked.get("out") or linked.get("into")):
            await _safely("unbinding in ZHA", zha_links.async_apply(self.hass, linked, undo=True), {})
        if reload and restored:
            await self.async_reload(restored)
        # What Undo couldn't put back, said plainly: ids that are taken, and an old device still here whose entities
        # its integration makes again only when it reloads
        kept_old = bool(old_dev and devices.async_get(old_dev) and not er.async_entries_for_device(entities, old_dev))
        if left or kept_old:
            _undo_note(self.hass, record["old_device"].get("name") or "", left, kept_old)
        record["undone"] = True
        self._save()
        return True

    async def async_swap(self, a_id: str, b_id: str) -> dict[str, Any]:
        return await swapcopy.async_swap(self, a_id, b_id)

    async def async_copy(self, src_id: str, dst_id: str, keys: list[str]) -> dict[str, Any]:
        return await swapcopy.async_copy(self, src_id, dst_id, keys)

    def edit_plan(self, record_id: str) -> dict[str, Any] | None:
        """The names a replacement moved, which of the new device's entities has each one now, and the choices."""
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        device_id = record and record["new_device"].get("id")
        if record is None or not device_id:
            return None
        hass, entities = self.hass, er.async_get(self.hass)
        slots = []
        for item in record["entities"]:
            holder = entities.async_get(item["entity_id"])
            state = hass.states.get(item["entity_id"])
            name = (state and state.attributes.get("friendly_name")) or (item.get("old") or {}).get("name")
            slots.append(
                {
                    "entity_id": item["entity_id"],
                    "name": name or item["entity_id"],
                    "holder": holder.id if holder and holder.device_id == device_id else None,
                }
            )
        choices = []
        for entry in er.async_entries_for_device(entities, device_id, include_disabled_entities=True):
            state = hass.states.get(entry.entity_id)
            choices.append(
                {
                    "uuid": entry.id,
                    "entity_id": entry.entity_id,
                    "domain": entry.domain,
                    "name": entry.original_name or entry.name or entry.entity_id,
                    "state": state.state if state else None,
                    "unit": entry.unit_of_measurement,
                }
            )
        return {
            "id": record_id,
            "device_id": device_id,
            "old_name": record["old_device"]["name"],
            "slots": slots,
            "choices": choices,
        }

    async def async_edit(self, record_id: str, mapping: dict[str, str | None]) -> bool:
        """Change which of the new device's entities carries each moved name (e.g. temperature and battery mixed up).

        Only names change; the device stays where it is. An entity that loses its name gets its own one back."""
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None or not record["new_device"].get("id"):
            return False
        entities = er.async_get(self.hass)
        items = {item["entity_id"]: item for item in record["entities"]}
        current = {slot: getattr(entities.async_get(slot), "id", None) for slot in items}
        wanted = current | {slot: uuid for slot, uuid in mapping.items() if slot in items}
        picked = [uuid for uuid in wanted.values() if uuid]
        device_id = record["new_device"]["id"]
        if len(picked) != len(set(picked)) or any(
            (e := entities.async_get(uuid)) is None or e.device_id != device_id for uuid in picked
        ):
            return False
        changes = {slot: uuid for slot, uuid in wanted.items() if uuid != current[slot]}
        if not changes:
            return True

        # What each name carries now (the old device's settings and changes since), and each entity's own id/settings.
        carried = {
            slot: _settings(entities.async_get(slot)) if current[slot] else items[slot].get("old") for slot in changes
        }
        own: dict[str, dict[str, Any]] = {}
        for uuid in {current[slot] for slot in changes} | set(changes.values()):
            if not uuid:
                continue
            item = next((i for i in record["entities"] if i["uuid"] == uuid), None)
            entry = entities.async_get(uuid)
            own[uuid] = (
                {k: item[k] for k in (*_SETTINGS, "was") if k in item} if item else _settings(entry) | {"was": entry.entity_id}
            )

        # 1. Entities that lose a name get their own id and settings back, so the names are free.
        for slot in changes:
            if (uuid := current[slot]) is None:
                continue
            entry = entities.async_get(uuid)
            target = own[uuid]["was"]
            if entities.async_get(target):
                target = entities.async_generate_entity_id(entry.domain, target.split(".", 1)[1])
            _rename(entities, entry.entity_id, target, _restore(own[uuid]))

        # 2. The chosen entities take the names, with everything the name carried.
        moved: dict[str, str] = {}
        for slot, uuid in changes.items():
            item = items[slot]
            if uuid is None:
                record["entities"].remove(item)
                continue
            entry = entities.async_get(uuid)
            settings = carried[slot] or _EMPTY_SETTINGS
            if not _rename(entities, entry.entity_id, slot, _restore(settings)):
                continue
            for domain, options in settings["options"].items():
                entities.async_update_entity_options(slot, domain, dict(entry.options.get(domain, {})) | dict(options))
            item.update(own[uuid], uuid=uuid, old=settings)
            moved[current[slot] or item.get("old_uuid") or ""] = uuid

        # 3. What the replacement pointed at the entity that had the name (device triggers store the entity's own
        #    id) goes to the one that has it now - only the lines the replacement changed.
        if moved := {k: v for k, v in moved.items() if k and k != v}:
            ids = record["ids"]
            for k, v in list(ids.items()):
                if v in moved:
                    ids[k] = moved[v]
            for item in record["entities"]:
                if item.get("old_uuid") in moved and item["old_uuid"] not in ids:
                    ids[item["old_uuid"]] = moved[item["old_uuid"]]
            if record.get("rewritten"):
                await _safely("updating automations and scripts", self._rewrite(moved, only=record["rewritten"]), [])
                record["rewritten"] = {
                    f: [[x[0], _swap(x[1], moved)] if isinstance(x, list) else _swap(x, moved) for x in lines]
                    for f, lines in record["rewritten"].items()
                }
        self._save()
        return True

    async def async_retranslate(self, record_id: str) -> dict[str, list[str]] | None:
        """Translate button triggers again that still point at the old integration (e.g. after an older version)."""
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None or not record.get("moved"):
            return None
        moved = triggers.Moved(**record["moved"])
        if (device := dr.async_get(self.hass).async_get(moved.new_device_id)) is not None:
            moved.new_z2m_ieee = moved.new_z2m_ieee or z2m_ieee(device)
            moved.new_base = moved.new_base or (
                z2m_base_topic(self.hass, device, Z2M_BASE_TOPIC) if z2m_ieee(device) else None
            )
        translation = await triggers.async_translate(self.hass, moved, self.ai_entity, cache=self._trigger_cache)
        if translation.get("saved"):
            await self.async_reload(set(translation["saved"]))
        record["triggers"] = translation
        self._save()
        return translation

    async def async_redo(self, record_id: str, reload: bool = True) -> bool:
        """Do an undone replacement again: the new entities take the old ids back, also when the old device is gone."""
        record = next((r for r in self.history if r["id"] == record_id and r["undone"]), None)
        if record is None:
            return False
        if record.get("kind") in ("swap", "copy"):
            return False  # done again from the start page, with a fresh look first
        if record.get("kind") == "follow":
            record["undone"] = True  # the new record replaces it
            return await self.async_follow(
                record["old_device"]["name"], record["new_device"]["name"], record.get("action", "fix")
            )
        hass = self.hass
        devices, entities = dr.async_get(hass), er.async_get(hass)
        # An old id that something else holds now (the old device came back): stopped before anything changes, or
        # automations would move over to an entity that doesn't have the name.
        if gone := [item["entity_id"] for item in record["entities"] if entities.async_get(item["uuid"]) is None]:
            raise HomeAssistantError(f"The new device's entity is gone: {', '.join(gone)}")
        taken = [
            item["entity_id"] for item in record["entities"]
            if (entry := entities.async_get(item["uuid"])) is not None
            and (holder := entities.async_get(item["entity_id"])) is not None and holder.id != entry.id
        ]
        if taken:
            raise HomeAssistantError(f"Already in use again: {', '.join(taken)} - remove or rename it first")
        for item in record["entities"]:
            entry = entities.async_get(item["uuid"])
            if entry is None or entities.async_get(item["entity_id"]):
                continue
            hass.states.async_remove(item["entity_id"])
            old = item.get("old") or _EMPTY_SETTINGS
            if not _rename(entities, entry.entity_id, item["entity_id"], _restore(old)):
                continue
            for domain, options in old["options"].items():
                entities.async_update_entity_options(
                    item["entity_id"], domain, dict(entry.options.get(domain, {})) | dict(options)
                )
        device, old_device = record["new_device"], record["old_device"]
        if device.get("id") and (current := devices.async_get(device["id"])):
            devices.async_update_device(
                device["id"],
                name_by_user=old_device["name"],
                area_id=old_device.get("area_id") or current.area_id,
                labels=set(old_device.get("labels", [])) | set(current.labels),
            )
        if cross := record.get("cross"):  # a switch that is a light again: its entity id where the old one is written
            await _safely("updating the new kind's entity ids", self._async_places(cross, apply=True), {})
        rewritten: dict[str, list[Any]] = {}
        changed = set(await _safely("updating automations and scripts", self._rewrite(record["ids"], False, lines=rewritten), []))
        record["rewritten"] = rewritten
        if record.get("moved"):
            translation = await _safely(
                "translating device triggers",
                triggers.async_translate(
                    hass, triggers.Moved(**record["moved"]), self.ai_entity, cache=self._trigger_cache
                ),
                {"translated": [], "unresolved": [], "saved": []},
            )
            changed |= set(translation.get("saved") or [])
        await _safely("updating dashboards", references.async_rewrite_dashboards(hass, record["ids"]), [])
        if fixed := record.get("fixed"):
            await self._async_fix(record["ids"], False, {"entries": fixed["entry_ids"]})
        if (own := record.get("own_yaml")) and own.get("files"):
            again = await _safely(
                "fixing your own YAML files",
                self._async_fix_yaml(own.get("ids") or record["ids"], only=[f["file"] for f in own["files"]]),
                None,
            )
            if again is not None:
                record["own_yaml"] = again
                changed |= set(again["domains"])
        if (bound := record.get("z2m")) and (bound.get("binds") or bound.get("options")):
            await _safely("binding in Zigbee2MQTT", z2m.async_apply(hass, bound["base"], bound["new_ieee"], bound), {})
        if (linked := record.get("zha")) and (linked.get("groups") or linked.get("out") or linked.get("into")):
            await _safely("binding in ZHA", zha_links.async_apply(hass, linked), {})
        if reload:
            await self.async_reload(changed)
        record["undone"] = False
        self._save()
        return True

    async def async_redo_batch(self, batch: str) -> int:
        records = [r for r in self.history if r.get("batch") == batch and r["undone"]]
        done = 0
        for record in records:
            try:
                done += bool(await self.async_redo(record["id"], reload=False))
            except HomeAssistantError as err:  # one in use again: the others still go
                _LOGGER.warning("Not done again: %s", err)
        await self.async_reload({"automation", "script", "scene"} | _yaml_domains(records))
        return done

    async def async_undo_batch(self, batch: str) -> int:
        """Undo every replacement of one "move many", newest first; reload once."""
        records = [r for r in reversed(self.history) if r.get("batch") == batch and not r["undone"]]
        for record in records:
            await self.async_undo(record["id"], reload=False)
        await self.async_reload({"automation", "script", "scene"} | _yaml_domains(records))
        return len(records)

    def _question(self, plan: Plan) -> tuple[ai.Question, list, list] | None:
        """What to ask the AI about one device: old entities without a (sure) match, new ones still free."""
        doubtful = set(plan.unsure)
        taken = {v for k, v in plan.mapping.items() if v and k not in doubtful}
        old = [o for o in plan.old_entities if not plan.mapping.get(o.entity_id) or o.entity_id in doubtful]
        new = [n for n in plan.new_entities if n.entity_id not in taken and any(same_kind(o.domain, n.domain) for o in old)]
        if not old or not new:
            return None
        question = ai.Question(_context(self.hass, plan), [_describe(e) for e in old], [_describe(e) for e in new])
        return question, old, new

    async def async_fill_many(self, plans: list[Plan]) -> None:
        """Ask the AI about every device not asked before, in one call. A failure is kept in ai_error."""
        if not self.ai_entity:
            return
        todo = []
        for plan in plans:
            key = (plan.old.id, plan.new.id)
            if key in self._ai_cache:
                continue
            if (asked := self._question(plan)) is None:
                self._ai_cache[key] = {}
                continue
            todo.append((key, *asked))
        if not todo:
            return
        try:
            await ai.async_ask_many(self.hass, self.ai_entity, "entities", [question for _, question, _, _ in todo])
        except ai.AiError as err:
            # Not remembered, so it is tried again next time (e.g. when the quota is back).
            self.ai_error = str(err)
            return
        self.ai_error = None
        for key, question, old, new in todo:
            self._ai_cache[key] = {
                old[i].entity_id: new[j].entity_id for i, j in question.answer.items() if same_kind(old[i].domain, new[j].domain)
            }

    async def async_fill_with_ai(self, plan: Plan) -> list[str]:
        """Use the AI's answer for a plan's gaps and close calls; returns the old entities it filled."""
        if not self.ai_entity:
            return []
        await self.async_fill_many([plan])
        answer = self._ai_cache.get((plan.old.id, plan.new.id))
        if answer is None:
            return []
        filled = []
        # The AI's answer for a close call wins; whatever it gives up becomes free for others.
        for old_id in plan.unsure:
            if old_id in answer:
                plan.mapping[old_id] = None
        taken = {v for v in plan.mapping.values() if v}
        for old_id, new_id in answer.items():
            if not plan.mapping.get(old_id) and new_id not in taken:
                plan.mapping[old_id] = new_id
                taken.add(new_id)
                filled.append(old_id)
        plan.unsure = [u for u in plan.unsure if u not in filled]
        return filled

    @callback
    def set_done(self, record_id: str, done: bool) -> bool:
        record = next((r for r in self.history if r["id"] == record_id), None)
        if record is None:
            return False
        record["done"] = done
        self._save()
        return True

    @callback
    def set_hidden(self, device_id: str, hidden: bool) -> None:
        self.hidden = [d for d in self.hidden if d != device_id] + ([device_id] if hidden else [])
        self._save()

    async def _async_energy_tick(self, _now: Any = None) -> None:
        """Meters' jumps whose hour is written now: taken out of the energy sums."""
        changed = False
        for record in self.history:
            for jump in record.get("energy") or []:
                if jump.get("done") or jump.get("cancelled") or record.get("undone"):
                    continue
                if time.time() - jump["after"] > 3 * 86400:
                    jump["cancelled"] = True  # the meter never reported: given up
                    changed = True
                elif await _safely("taking a meter's jump out", stats.async_fix_jump(self.hass, jump), False):
                    jump["done"] = True
                    changed = True
        if changed:
            self._save()

    def _data(self) -> dict[str, Any]:
        return {"history": self.history, "hidden": self.hidden, "ignored_refs": self.ignored_refs}

    def _save(self) -> None:
        self.store.async_delay_save(self._data, 1)

    def set_ignored_ref(self, entity_id: str, ignored: bool) -> None:
        self.ignored_refs = [e for e in self.ignored_refs if e != entity_id] + ([entity_id] if ignored else [])
        self._save()

    async def async_reload(self, domains: set[str]) -> None:
        """Reload what was changed. A broken file must not stop the replacement; HA tells the user about it."""
        for domain in sorted(domains):
            if not self.hass.services.has_service(domain, "reload"):
                continue
            try:
                await self.hass.services.async_call(domain, "reload", blocking=True)
            except Exception as err:  # noqa: BLE001 - e.g. a YAML error the user made elsewhere
                _LOGGER.warning("Could not reload %s after the replacement", domain, exc_info=True)
                # Saved, but not in use yet: the panel says so, with "Try again".
                self.reload_failed[domain] = str(err)[:300] or type(err).__name__
            else:
                self.reload_failed.pop(domain, None)

    # ---------- renaming a device ----------

    async def _hand_files(self, ids: dict[str, str]) -> list[str]:
        """The user's own YAML that mentions an id: packages, and everything configuration.yaml includes (templates
        with device_entities(), YAML dashboards …). Only listed, line by line - never changed."""
        hass = self.hass
        config_dir = hass.config.path()
        handled = {path for _, path in await hass.async_add_executor_job(_config_files, config_dir)}
        files = await hass.async_add_executor_job(
            rename.yaml_files, config_dir, handled, references.yaml_dashboard_files(hass)
        )
        found = await hass.async_add_executor_job(
            _files_using, config_dir, [p for p, kind in files if kind == "config"], ids
        )
        return sorted(set(found) | set(await hass.async_add_executor_job(_packages_using, config_dir, ids)))

    async def _yaml_targets(self) -> list[tuple[str, str]]:
        """The user's own YAML files that "Fix my own YAML files" may change, as (path, kind)."""
        hass = self.hass
        config_dir = hass.config.path()
        handled = {os.path.normpath(path) for _, path in await hass.async_add_executor_job(_config_files, config_dir)}
        dashboards = references.yaml_dashboard_files(hass)
        found = await hass.async_add_executor_job(rename.yaml_files, config_dir, handled, dashboards)
        return await hass.async_add_executor_job(own_yaml.files, config_dir, found, dashboards, handled)

    async def _async_fix_yaml(self, ids: dict[str, str], only: list[str] | None = None) -> dict[str, Any]:
        """Change the ids in the user's own YAML files (backed up first); what changed, for the record and undo."""
        hass = self.hass
        config_dir = hass.config.path()
        todo = await self._yaml_targets()
        if only is not None:
            todo = [(p, k) for p, k in todo if os.path.relpath(p, config_dir) in set(only)]
        done = await hass.async_add_executor_job(own_yaml.apply, config_dir, todo, ids)
        domains, restart = await hass.async_add_executor_job(
            own_yaml.domains, config_dir, [f["file"] for f in done["files"] if f["kind"] == "config"], todo
        )
        # A part that can't be reloaded (or an include nothing points at) may need a restart.
        restart = restart or any(not hass.services.has_service(d, "reload") for d in domains)
        if not domains and any(f["kind"] == "config" for f in done["files"]):
            restart = True
        if done["files"] or done["failed"]:
            _LOGGER.info(
                "Replace Device changed your own YAML files: %s (not changed: %s)",
                ", ".join(f["file"] for f in done["files"]) or "-",
                ", ".join(done["failed"]) or "-",
            )
        return done | {"ids": ids, "domains": sorted(domains), "restart": restart}

    async def _async_unfix_yaml(self, own: dict[str, Any], reload: bool) -> list[str]:
        """Put the old ids back in the user's own YAML files."""
        back = {new: old for old, new in (own.get("ids") or {}).items()}
        restored = await self.hass.async_add_executor_job(
            own_yaml.undo, self.hass.config.path(), own["files"], back
        )
        if missed := [f["file"] for f in own["files"] if f["file"] not in restored]:
            _LOGGER.warning("Could not put the old ids back in %s (changed since?)", ", ".join(missed))
        if reload and restored:
            await self.async_reload(set(own.get("domains") or []))
        return restored

    async def _async_places(
        self, ids: dict[str, str], apply: bool, picked: dict[str, list[str]] | None = None
    ) -> dict[str, Any]:
        """Everywhere Home Assistant uses the entity ids; with apply, they are changed there."""
        hass = self.hass
        config_dir = hass.config.path()
        handled = {path for _, path in await hass.async_add_executor_job(_config_files, config_dir)}
        files = await hass.async_add_executor_job(
            rename.yaml_files, config_dir, handled, references.yaml_dashboard_files(hass)
        )
        yaml_changes = await hass.async_add_executor_job(rename.files_using, config_dir, files, ids)
        dashboards = await _safely("reading dashboards", references.async_dashboards(hass), [])
        entries = [
            e
            for e in references.entries_using(hass, ids, set())
            if references.swap([dict(e.data), dict(e.options)], ids, True) != [dict(e.data), dict(e.options)]
        ]
        result: dict[str, Any] = {
            "users": await hass.async_add_executor_job(_users_of_ids, config_dir, ids),
            "yaml": sorted(
                {os.path.relpath(p, config_dir) for p, kind, _ in yaml_changes if kind == "config"}
                | set(await hass.async_add_executor_job(_packages_using, config_dir, ids))
            ),
            "esphome": [os.path.relpath(p, config_dir) for p, kind, _ in yaml_changes if kind == "esphome"],
            "dashboards": [t for t, _, c in dashboards if references.swap(c, ids, True) is not c],
            "integrations": [e.title for e in entries],
            "energy": await _safely("reading the energy dashboard", references.async_energy_uses(hass, ids), False),
            "outside": await hass.async_add_executor_job(references.outside_users, config_dir, list(ids)),
        }
        # Every line to change by hand in the user's own files; helpers with a form can be ticked.
        result["hand_files"] = await hass.async_add_executor_job(
            fix.files_preview, config_dir, result["yaml"] + result["esphome"] + result["outside"], ids, True
        )
        if not apply:
            result["fixable"] = {"entries": fix.entries_preview(hass, ids, True, set())}
            return result
        # Hand-written YAML (configuration.yaml, packages, ESPHome) and other integrations' settings are only
        # listed in "yaml", "esphome" and "integrations": the user changes them.
        changed = set(await self._rewrite(ids, reload=False, exact=True))
        # A switch that is a light now: "switch.turn_on" on it becomes "light.turn_on".
        result["actions"] = await hass.async_add_executor_job(actions.translate, config_dir, ids)
        changed |= set(result["actions"]["domains"])
        await _safely("updating dashboards", references.async_rewrite_dashboards(hass, ids, exact=True), [])
        await _safely("updating the energy dashboard", references.async_rewrite_energy(hass, ids), False)
        if picked and picked.get("entries"):
            result["fixed"] = await self._async_fix(ids, True, picked)
            result["integrations"] = [t for t in result["integrations"] if t not in result["fixed"]["entries"]]
        await self.async_reload(changed)
        result["changed"] = sorted(changed)
        return result

    def _group_plan(self, entity_id: str, name: str) -> tuple[Any, list[dict[str, str]]]:
        """A group without a device (light group, ZHA group): itself is all that's renamed."""
        from .groups import entity_name, renamable_groups

        entry = next((e for e in renamable_groups(self.hass) if e.entity_id == entity_id), None)
        if entry is None or not name.strip():
            return None, []
        return entry, rename.plan_ids(self.hass, [entry], entity_name(self.hass, entry), name.strip())

    def _rename_plan(self, device_id: str, name: str) -> tuple[Any, list[dict[str, str]]]:
        if "." in device_id:  # an entity id: a group
            return self._group_plan(device_id, name)
        device = dr.async_get(self.hass).async_get(device_id)
        if device is None or not name.strip():
            return None, []
        entries = er.async_entries_for_device(er.async_get(self.hass), device.id, include_disabled_entities=True)
        return device, rename.plan_ids(self.hass, entries, device_name(device), name.strip())

    async def async_rename_dry_run(self, device_id: str, name: str) -> dict[str, Any] | None:
        """What renaming a device would change, without changing anything."""
        device, changes = self._rename_plan(device_id, name)
        if device is None:
            return None
        places = await self._async_places({c["from"]: c["to"] for c in changes}, apply=False)
        group = isinstance(device, er.RegistryEntry)
        if group:
            from .groups import entity_name
        names = [] if group else [{"entity_id": n["entity_id"], "from": n["shown"], "to": n["to"]}
                                  for n in _name_changes(self.hass, device, device_name(device), name)]
        return {
            "device": {"from": entity_name(self.hass, device) if group else device_name(device), "to": name.strip()},
            "entities": changes,
            "names": names,
            "z2m": not group and z2m_ieee(device) is not None,
            "group": group,
            **places,
        }

    async def async_rename(
        self, device_id: str, name: str, picked: dict[str, list[str]] | None = None
    ) -> dict[str, Any] | None:
        """Rename a device, its entity ids, and everything that uses them. It can be undone."""
        hass = self.hass
        device, changes = self._rename_plan(device_id, name)
        if device is None:
            return None
        name = name.strip()
        if isinstance(device, er.RegistryEntry):
            return await self._async_rename_group(device, name, changes, picked)
        old_name, before = device_name(device), device.name_by_user
        names = _name_changes(hass, device, old_name, name)
        dr.async_get(hass).async_update_device(device.id, name_by_user=name)
        done = _rename_all(hass, changes)
        reg = er.async_get(hass)
        for n in names:  # by the entity's own id: its entity id may just have changed
            if (e := reg.async_get(next((x.entity_id for x in reg.entities.values() if x.id == n["uuid"]), ""))) is not None:
                reg.async_update_entity(e.entity_id, name=n["to"])
        record: dict[str, Any] = {
            "id": uuid4().hex,
            "at": time.time(),
            "kind": "rename",
            "old_device": {"id": device.id, "name": old_name, "model": device.model},
            "new_device": {"id": device.id, "name": name, "model": device.model, "name_by_user": before},
            "entities": [],
            "ids": {},
            "renamed": done,
            "names": [{"uuid": n["uuid"], "from": n["from"], "to": n["to"]} for n in names],
            "files": [],
            "batch": None,
            "undone": False,
        }
        self.history.append(record)
        self._save()
        places = await self._async_places({c["from"]: c["to"] for c in done}, apply=True, picked=picked)
        record["files"] = places.get("changed", [])
        if places.get("fixed"):
            record["fixed"] = places["fixed"]
        if z2m_ieee(device):
            await _safely("renaming in Zigbee2MQTT", _rename_in_z2m(hass, device, name), False)
        self._save()
        return {"id": record["id"], "entities": done, "names": len(names), **places}

    async def _async_rename_group(
        self, entry: er.RegistryEntry, name: str, changes: list[dict[str, str]], picked: dict[str, list[str]] | None
    ) -> dict[str, Any]:
        """Rename a group: its name, its entity id, the Group helper's title, and everything that uses the id."""
        from .groups import entity_name

        hass = self.hass
        old_name, name_before = entity_name(hass, entry), entry.name
        helper = hass.config_entries.async_get_entry(entry.config_entry_id) if entry.config_entry_id else None
        title_before = helper.title if helper and helper.domain == "group" else None
        er.async_get(hass).async_update_entity(entry.entity_id, name=name)
        if title_before is not None:
            hass.config_entries.async_update_entry(helper, title=name)
        done = _rename_all(hass, changes)
        record: dict[str, Any] = {
            "id": uuid4().hex, "at": time.time(), "kind": "rename",
            "old_device": {"id": None, "name": old_name, "model": "Group"},
            "new_device": {"id": None, "name": name, "model": "Group", "group": done[0]["to"] if done else entry.entity_id,
                           "name_before": name_before, "helper": helper.entry_id if title_before is not None else None,
                           "title_before": title_before},
            "entities": [], "ids": {}, "renamed": done, "files": [], "batch": None, "undone": False,
        }
        self.history.append(record)
        self._save()
        places = await self._async_places({c["from"]: c["to"] for c in done}, apply=True, picked=picked)
        record["files"] = places.get("changed", [])
        if places.get("fixed"):
            record["fixed"] = places["fixed"]
        self._save()
        return {"id": record["id"], "entities": done, **places}

    async def _async_undo_rename(self, record: dict[str, Any]) -> bool:
        hass = self.hass
        new = record["new_device"]
        if new.get("model") == "Group" and new.get("id") is None and "group" in new:  # a renamed group
            back = _rename_all(hass, [{"from": c["to"], "to": c["from"]} for c in reversed(record.get("renamed") or [])])
            entity_id = back[0]["to"] if back else new["group"]
            if er.async_get(hass).async_get(entity_id):
                er.async_get(hass).async_update_entity(entity_id, name=new.get("name_before"))
            if new.get("helper") and (helper := hass.config_entries.async_get_entry(new["helper"])):
                hass.config_entries.async_update_entry(helper, title=new.get("title_before") or helper.title)
            await self._async_places({c["from"]: c["to"] for c in back}, apply=True)
            if fixed := record.get("fixed"):
                await self._async_fix({c["from"]: c["to"] for c in back}, True, {"entries": fixed["entry_ids"]})
            record["undone"] = True
            self._save()
            return True
        device = dr.async_get(hass).async_get(record["new_device"]["id"])
        back = _rename_all(hass, [{"from": c["to"], "to": c["from"]} for c in reversed(record.get("renamed") or [])])
        reg = er.async_get(hass)
        for n in record.get("names") or []:  # the names as they were (None: the integration's own again)
            if (e := next((x for x in reg.entities.values() if x.id == n["uuid"]), None)) is not None and e.name == n["to"]:
                reg.async_update_entity(e.entity_id, name=n["from"])
        if device is not None:
            dr.async_get(hass).async_update_device(device.id, name_by_user=record["new_device"].get("name_by_user"))
            if z2m_ieee(device):
                old_name = record["old_device"]["name"]
                await _safely("renaming in Zigbee2MQTT", _rename_in_z2m(hass, device, old_name), False)
        await self._async_places({c["from"]: c["to"] for c in back}, apply=True)
        if fixed := record.get("fixed"):
            await self._async_fix({c["from"]: c["to"] for c in back}, True, {"entries": fixed["entry_ids"]})
        record["undone"] = True
        self._save()
        return True

    async def _async_fix(self, ids: dict[str, str], exact: bool, picked: dict[str, list[str]]) -> dict[str, Any]:
        """Change the integrations the user ticked, through their own options flow."""
        entry_ids = list(picked.get("entries") or [])
        changed, failed = await fix.async_apply_entries(self.hass, entry_ids, ids, exact)
        return {"entries": changed, "entry_ids": entry_ids, "failed": failed}

    # ---------- entity IDs that changed by themselves (watch.py) ----------

    def is_busy(self) -> bool:
        return self._busy > 0 or time.monotonic() < self._quiet_until

    async def async_follow_places(self, old: str, new: str) -> dict[str, Any]:
        """Where the old ID is still used: what would be fixed, and the user's own files line by line."""
        return await self._async_places({old: new}, apply=False)

    async def async_follow(self, old: str, new: str, action: str, picked: dict[str, list[str]] | None = None) -> bool:
        """An entity ID changed by itself. "fix": every place that uses the old ID gets the new one.
        "restore": the entity gets its old ID back (when it's free), so everything works as before."""
        entities = er.async_get(self.hass)
        if entities.async_get(new) is None:
            return False
        record: dict[str, Any] = {
            "id": uuid4().hex, "at": time.time(), "kind": "follow", "action": action,
            "old_device": {"id": None, "name": old}, "new_device": {"id": None, "name": new},
            "entities": [], "ids": {}, "files": [], "batch": None, "undone": False,
        }
        if action == "restore":
            if entities.async_get(old) is not None:
                return False
            self._quiet(lambda: entities.async_update_entity(new, new_entity_id=old))
        else:
            places = await self._async_places({old: new}, apply=True, picked=picked)
            record["files"] = places.get("changed", [])
            if places.get("fixed"):
                record["fixed"] = places["fixed"]
        self.history.append(record)
        self._save()
        return True

    async def _async_follow_back(self, record: dict[str, Any]) -> bool:
        old, new = record["old_device"]["name"], record["new_device"]["name"]
        entities = er.async_get(self.hass)
        if record.get("action") == "restore":
            if entities.async_get(old) is not None and entities.async_get(new) is None:
                self._quiet(lambda: entities.async_update_entity(old, new_entity_id=new))
        else:
            await self._async_places({new: old}, apply=True)
            if fixed := record.get("fixed"):
                await self._async_fix({new: old}, True, {"entries": fixed["entry_ids"]})
        record["undone"] = True
        self._save()
        return True

    def _quiet(self, job: Any) -> Any:
        self._busy += 1
        try:
            return job()
        finally:
            self._busy -= 1
            self._quiet_until = time.monotonic() + 5

    async def _async_tidy(self, entries: list[Any], name: str) -> tuple[list[dict[str, str]], list[str]]:
        """Give entries ids after the device's name and fix what uses the old ids; (renamed, changed file domains)."""
        done = tidy.apply(self.hass, tidy.plan(self.hass, name, entries))
        if not done:
            return [], []
        # The same places as renaming a device: files, YAML templates, dashboards, helpers, the energy dashboard.
        places = await self._async_places({c["from"]: c["to"] for c in done}, apply=True)
        return done, places.get("changed", [])

    def _own_entries(self, record: dict[str, Any]) -> tuple[list[Any], str]:
        """The new device's entities that did not take over an old one, and the device's name now."""
        device = dr.async_get(self.hass).async_get(record["new_device"].get("id") or "")
        if device is None:
            return [], ""
        taken = {item["uuid"] for item in record["entities"]}
        entries = [e for e in er.async_entries_for_device(er.async_get(self.hass), device.id) if e.id not in taken]
        return entries, device_name(device)

    def tidy_plan(self, record_id: str) -> list[dict[str, Any]] | None:
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None:
            return None
        entries, name = self._own_entries(record)
        return tidy.plan(self.hass, name, entries) if name else []

    async def async_tidy_record(self, record_id: str) -> list[dict[str, str]] | None:
        """Tidy the ids of a replacement made before (or of entities that came later)."""
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None:
            return None
        entries, name = self._own_entries(record)
        done, files = await self._async_tidy(entries, name) if name else ([], [])
        if done:
            record["tidied"] = list(record.get("tidied") or []) + done
            self._save()
            await self.async_reload(set(files))
        return done

    async def _rewrite(
        self,
        ids: dict[str, str],
        reload: bool = True,
        exact: bool = False,
        lines: dict[str, list[Any]] | None = None,
        only: dict[str, list[Any]] | None = None,
    ) -> list[str]:
        """Replace device and entity registry ids in the automation, script, scene and package files, then reload.

        exact: whole entity ids only (for renamed entity ids).
        lines: filled with the lines changed in each file, so undo can change just those back.
        only: change only these lines (undo) - automations made for the new device since are left alone."""
        changed: set[str] = set()
        for domains, path in await self.hass.async_add_executor_job(_config_files, self.hass.config.path()):
            if await self._rewrite_one(path, ids, exact, lines, only):
                changed.update(domains)
        if reload:
            await self.async_reload(changed)
        return sorted(changed)

    async def _rewrite_one(self, path: str, ids: dict[str, str], exact: bool, lines: dict[str, list[Any]] | None,
                           only: dict[str, list[Any]] | None) -> bool:
        """One file. Saved by the editor between the read and the write (a new automation): read again and done
        afresh, never written over - three tries, then left with a warning."""
        for _try in range(3):
            text = await self.hass.async_add_executor_job(_read, path)
            if text is None:
                return False
            name = os.path.basename(path)
            if only is not None:
                # [block, line] since 1.14: only in the automation/script it was changed in. A plain line: anywhere.
                mine = {tuple(x) if isinstance(x, list) else x for x in only.get(name) or []}
                parts = text.splitlines(keepends=True)
                blocks = _blocks(parts)
                for i, line in enumerate(parts):
                    bare = line.rstrip("\r\n")
                    if (blocks[i], bare) in mine or bare in mine:
                        parts[i] = _swap(line, ids)
                new = "".join(parts)
            else:
                new = tidy.replace_ids(text, ids) if exact else _swap(text, ids)
            if new == text:
                return False
            if await self.hass.async_add_executor_job(_read, path) != text:
                continue  # saved meanwhile: again, from what is there now
            if lines is not None:
                was = text.splitlines()
                before = set(zip(_blocks(was), was, strict=True))
                after = new.splitlines()
                lines[name] = [[b, ln] for b, ln in zip(_blocks(after), after, strict=True) if (b, ln) not in before]
            await self.hass.async_add_executor_job(write_utf8_file_atomic, path, new)
            return True
        _LOGGER.warning("%s kept changing while it was being updated; not written - run it again", os.path.basename(path))
        return False


_swap = tidy.swap_ids


def phone_services(hass: HomeAssistant, old: dr.DeviceEntry, new: dr.DeviceEntry) -> dict[str, str]:
    """Old phone -> new phone: their notify services, as written in automations ("notify.mobile_app_x") and in notify
    groups ("mobile_app_x"). Empty unless both are phones of the Home Assistant app."""
    from homeassistant.util import slugify

    def service(device: dr.DeviceEntry) -> str | None:
        for entry_id in device.config_entries:
            entry = hass.config_entries.async_get_entry(entry_id)
            if entry and entry.domain == "mobile_app" and (name := entry.data.get("device_name")):
                return f"mobile_app_{slugify(name)}"
        return None

    a, b = service(old), service(new)
    if not a or not b or a == b:
        return {}
    return {f"notify.{a}": f"notify.{b}", a: b}


def _blocks(lines: list[str]) -> list[str]:
    """For each line, the top-level line it belongs under ("- id: '1761…'" in automations.yaml, "my_script:" in
    scripts.yaml) - so undo can tell an automation it changed from one made since with the same line."""
    out, block = [], ""
    for line in lines:
        bare = line.rstrip("\r\n")
        if bare and not bare[0].isspace() and not bare.startswith("#"):
            block = bare
        out.append(block)
    return out


def _moved(hass: HomeAssistant, plan: Plan, rename_z2m: bool) -> triggers.Moved:
    return triggers.Moved(
        new_device_id=plan.new.id,
        old_domain=_domain(hass, plan.old),
        new_domain=_domain(hass, plan.new),
        old_ieee=next((v for k, v in pairs(plan.old.connections) if k == dr.CONNECTION_ZIGBEE), None),
        old_z2m_name=plan.old.name if z2m_ieee(plan.old) else None,
        old_z2m_ieee=z2m_ieee(plan.old),
        old_base=z2m_base_topic(hass, plan.old, Z2M_BASE_TOPIC) if z2m_ieee(plan.old) else None,
        new_z2m_name=(z2m_name(device_name(plan.old)) if rename_z2m else plan.new.name) if z2m_ieee(plan.new) else None,
        new_base=z2m_base_topic(hass, plan.new, Z2M_BASE_TOPIC) if z2m_ieee(plan.new) else None,
        new_z2m_ieee=z2m_ieee(plan.new),
        context=_context(hass, plan),
    )


async def _settings_plan(
    hass: HomeAssistant, plan: Plan, pairs: list[tuple[er.RegistryEntry, er.RegistryEntry]]
) -> list[dict[str, Any]]:
    """The old device's settings (configuration entities) to copy to the new one, when both are the same kind."""
    found = config_values.pairs(plan.old, plan.new, _domain(hass, plan.old), _domain(hass, plan.new), pairs)
    return await config_values.async_plan(hass, found, {o.entity_id: _target_id(o, n) for o, n in pairs})


async def _z2m_plan(hass: HomeAssistant, plan: Plan) -> dict[str, Any] | None:
    """Bindings and calibration of the old Zigbee2MQTT device, for the new one. None unless both are Zigbee2MQTT."""
    old_ieee, new_ieee = z2m_ieee(plan.old), z2m_ieee(plan.new)
    if not old_ieee or not new_ieee:
        return None
    old_base = z2m_base_topic(hass, plan.old, Z2M_BASE_TOPIC)
    new_base = z2m_base_topic(hass, plan.new, Z2M_BASE_TOPIC)
    devices, info, new_info = await asyncio.gather(
        z2m.async_retained(hass, f"{old_base}/bridge/devices"),
        z2m.async_retained(hass, f"{old_base}/bridge/info"),
        z2m.async_retained(hass, f"{new_base}/bridge/info") if new_base != old_base else asyncio.sleep(0),
    )
    todo = z2m.plan(old_ieee, new_ieee, devices, info, new_info, same_network=old_base == new_base)
    return todo | {"base": new_base, "new_ieee": new_ieee}


def _bind_text(bind: dict[str, Any]) -> dict[str, Any]:
    return {
        "from": bind.get("from_name") or bind["from"],
        "to": bind.get("to_name") or str(bind["to"]),
        "clusters": bind.get("clusters") or [],
    }


def _own_yaml_result(own: dict[str, Any] | None) -> dict[str, Any] | None:
    """What the panel shows after "Fix my own YAML files"."""
    if not own:
        return None
    return {
        "files": [f["file"] for f in own.get("files") or []],
        "esphome": [f["file"] for f in own.get("files") or [] if f["kind"] == "esphome"],
        "failed": own.get("failed") or [],
        "restart": bool(own.get("restart")),
    }


def _yaml_domains(records: list[dict[str, Any]]) -> set[str]:
    return {d for r in records for d in ((r.get("own_yaml") or {}).get("domains") or [])}


def _busy_while[**P, R](method: Callable[P, Awaitable[R]]) -> Callable[P, Awaitable[R]]:
    """While Replace Device works (and a moment after), entity ID changes are its own, not changes by themselves."""

    async def wrapper(self: Replacer, *args: Any, **kwargs: Any) -> Any:
        task = asyncio.current_task()
        if self._owner is not None and self._owner is task:  # called from inside another change: already held
            return await method(self, *args, **kwargs)
        async with self._lock:
            self._owner = task
            self._busy += 1
            try:
                return await method(self, *args, **kwargs)
            finally:
                self._busy -= 1
                self._owner = None
                self._quiet_until = time.monotonic() + 5

    wrapper.__name__ = method.__name__
    wrapper.__doc__ = method.__doc__
    return wrapper  # type: ignore[return-value]


for _name in (
    "async_replace", "async_replace_entity", "async_undo", "async_redo", "async_edit",
    "async_rename", "_async_tidy", "async_tidy_record", "async_undo_batch", "async_redo_batch", "async_follow",
    "async_swap", "async_copy",
):
    setattr(Replacer, _name, _busy_while(getattr(Replacer, _name)))


def _users_of_ids(config_dir: str, ids: dict[str, str]) -> list[str]:
    """Automations, scripts and scenes that store one of the ids, by name – what _rewrite would change."""
    found: list[str] = []
    for domains, path in _config_files(config_dir):
        text = _read(path)
        if not text or not any(old in text for old in ids):
            continue
        try:
            data = parse_yaml(text)
        except Exception:  # noqa: BLE001 - !include, !secret …: name the file instead
            data = None
        kind = domains[0] if len(domains) == 1 else None
        items = (
            [(kind, item) for item in data]
            if isinstance(data, list) and kind
            else [(kind, {"alias": key, **value}) for key, value in data.items() if isinstance(value, dict)]
            if isinstance(data, dict) and kind == "script"
            else []
        )
        named = [
            f"{k}: {item.get('alias') or item.get('name') or item.get('id') or '?'}"
            for k, item in items
            if isinstance(item, dict) and any(old in json.dumps(item, default=str) for old in ids)
        ]
        found += named or [os.path.relpath(path, config_dir)]
    return sorted(found)


def _settings(entry: er.RegistryEntry) -> dict[str, Any]:
    """What a user can set on an entity, as JSON. A computed name among the aliases is kept as None."""
    return {
        "name": entry.name,
        "icon": entry.icon,
        "area_id": entry.area_id,
        "labels": sorted(entry.labels),
        "aliases": [a if isinstance(a, str) else None for a in entry.aliases],
        "categories": dict(entry.categories),
        "device_class": entry.device_class,
        "hidden_by": entry.hidden_by,
        "disabled_by": entry.disabled_by,
        "options": {domain: dict(options) for domain, options in entry.options.items()},
    }


_SETTINGS = ("name", "icon", "area_id", "labels", "aliases", "categories", "device_class", "hidden_by", "disabled_by", "options")
_EMPTY_SETTINGS: dict[str, Any] = {
    "name": None,
    "icon": None,
    "area_id": None,
    "labels": [],
    "aliases": [],
    "categories": {},
    "device_class": None,
    "hidden_by": None,
    "options": {},
}


async def _energy_jump(
    hass: HomeAssistant, old: er.RegistryEntry, new: er.RegistryEntry, target: str, hour: float
) -> dict[str, Any] | None:
    """A meter whose reading would jump when the new one takes over (a used plug at 400 kWh after one at 300)."""
    now = hass.states.get(new.entity_id)
    cls = now and now.attributes.get("state_class")
    if not now or cls not in ("total", "total_increasing") or (cls == "total" and now.attributes.get("last_reset")):
        return None  # a meter that says when it starts again handles itself
    unit = now.attributes.get("unit_of_measurement")
    was = hass.states.get(old.entity_id)
    if was and was.attributes.get("unit_of_measurement") not in (None, unit):
        return None  # Wh against kWh: left alone
    try:
        reading = float(now.state)
    except (TypeError, ValueError):
        return None
    last = await _safely("reading the old meter", stats.async_last_state(hass, old.entity_id), None)
    if last is None:
        return None
    # The recorder counts a drop (below 90 %) of a rising meter as a new start: then the whole reading is "used".
    amount = reading if cls == "total_increasing" and reading < 0.9 * last else reading - last
    if abs(amount) < 0.01:
        return None
    return {"statistic_id": target, "amount": round(amount, 4), "unit": unit, "old": last, "new": reading, "after": hour, "done": False}


def _can_take_over(
    hass: HomeAssistant, entities: er.EntityRegistry, old: er.RegistryEntry, new: er.RegistryEntry, freed: set[str]
) -> bool:
    """The new entity still exists, and the old name is free once the old entities are removed - also of a state
    without a registry entry (a YAML entity, or one set by a script), which HA won't let the new one take either."""
    if entities.async_get(new.entity_id) is None:
        return False
    target = _target_id(old, new)
    holder = entities.async_get(target)
    if holder is None:
        return target in freed or hass.states.async_available(target)
    return holder.entity_id in freed or holder.id == new.id


_UNDO_NOTE = {
    "en": ("Replace Device: undo of {name}", "Undone, with these exceptions:\n\n{rest}"),
    "da": ("Replace Device: fortryd af {name}", "Fortrudt, med disse undtagelser:\n\n{rest}"),
}
_UNDO_LEFT = {"en": "These kept their id, as their own is taken by another entity now:", "da": "Disse beholdt deres id, fordi deres eget nu bruges af en anden entitet:"}
_UNDO_OLD = {"en": "The old device's entities come back when its integration reloads (or Home Assistant restarts).",
             "da": "Den gamle enheds entiteter kommer tilbage, når dens integration genindlæses (eller Home Assistant genstarter)."}


def _undo_note(hass: HomeAssistant, name: str, left: list[str], kept_old: bool) -> None:
    """A notification with what Undo couldn't put back - never reported as all done when it wasn't."""
    from homeassistant.components import persistent_notification

    lang = "da" if str(hass.config.language or "").startswith("da") else "en"
    parts = []
    if left:
        parts.append(_UNDO_LEFT[lang] + "\n" + "\n".join(f"- {x}" for x in sorted(set(left))))
    if kept_old:
        parts.append(_UNDO_OLD[lang])
    title, body = _UNDO_NOTE[lang]
    persistent_notification.async_create(hass, body.format(rest="\n\n".join(parts)), title.format(name=name),
                                         notification_id=f"{DOMAIN}_undo_{abs(hash(name)) % 10**8}")


def _rename(entities: er.EntityRegistry, entity_id: str, new_id: str, change: dict[str, Any]) -> bool:
    """The entity gets its new id and settings. HA 2026.10+ won't let an entity without a name of its own have an area
    of its own: then without the area (its device has one). False, and logged, when HA still says no - so one entity
    that can't move doesn't stop the rest halfway."""
    try:
        try:
            entities.async_update_entity(entity_id, new_entity_id=new_id, **change)
        except ValueError:
            if not change.get("area_id"):
                raise
            entities.async_update_entity(entity_id, new_entity_id=new_id, **(change | {"area_id": None}))
    except (KeyError, ValueError):
        _LOGGER.warning("%s could not become %s", entity_id, new_id, exc_info=True)
        return False
    return True


def _target_id(old: er.RegistryEntry, new: er.RegistryEntry) -> str:
    """The entity id the new one takes: the old id - in its own domain when the kind changed (a switch now a light)."""
    return old.entity_id if old.domain == new.domain else f"{new.domain}.{old.entity_id.split('.', 1)[1]}"


def _update(entry: er.RegistryEntry) -> dict[str, Any]:
    return {
        "name": entry.name,
        "icon": entry.icon,
        "area_id": entry.area_id,
        "labels": set(entry.labels),
        "aliases": list(entry.aliases),
        "categories": dict(entry.categories),
        "device_class": entry.device_class,
        "hidden_by": entry.hidden_by if entry.hidden_by == er.RegistryEntryHider.USER else None,
    }


def _enabled(old: er.RegistryEntry, new: er.RegistryEntry) -> dict[str, Any]:
    """On or off as the old one was: an LQI sensor the user had turned on stays on (Zigbee integrations turn such
    ones off at first), one the user turned off stays off. Otherwise the new integration decides."""
    if old.disabled_by is None and new.disabled_by is not None:
        return {"disabled_by": None}
    if old.disabled_by == er.RegistryEntryDisabler.USER and new.disabled_by is None:
        return {"disabled_by": er.RegistryEntryDisabler.USER}
    return {}


def _restore(item: dict[str, Any]) -> dict[str, Any]:
    return {
        "name": item["name"],
        "icon": item["icon"],
        "area_id": item["area_id"],
        "labels": set(item["labels"]),
        "aliases": [er.COMPUTED_NAME if a is None else a for a in item["aliases"]],
        "categories": item["categories"],
        "device_class": item["device_class"],
        "hidden_by": er.RegistryEntryHider(item["hidden_by"]) if item["hidden_by"] else None,
        # (records from before 1.12 have no disabled_by: left as it is)
        **({"disabled_by": er.RegistryEntryDisabler(item["disabled_by"]) if item["disabled_by"] else None}
           if "disabled_by" in item else {}),
    }


def _name_changes(hass: HomeAssistant, device: dr.DeviceEntry, old_name: str, new_name: str) -> list[dict[str, Any]]:
    """Entity names that carry the device's old name ("Pixel 6a Battery level", copied over by a replace): the old
    name swapped for the new one. A name that doesn't hold it, or that follows the device by itself, is left alone."""
    old, new = (old_name or "").strip(), (new_name or "").strip()
    if not old or not new or old.lower() == new.lower():
        return []
    pat = re.compile(rf"(?<![\w]){re.escape(old)}(?![\w])", re.IGNORECASE)
    out = []
    for entry in er.async_entries_for_device(er.async_get(hass), device.id, include_disabled_entities=True):
        current = entry.name if entry.name else (None if entry.has_entity_name else entry.original_name)
        if current and pat.search(current):
            out.append({"uuid": entry.id, "entity_id": entry.entity_id, "from": entry.name, "shown": current,
                        "to": pat.sub(new, current)})
    return out


def _rename_all(hass: HomeAssistant, changes: list[dict[str, str]]) -> list[dict[str, str]]:
    """Rename entity ids; one whose new id another of them still holds waits for it, so a chain works out."""
    done: list[dict[str, str]] = []
    todo = list(changes)
    while todo:
        step = tidy.apply(hass, todo)
        if not step:
            break
        done += step
        todo = [c for c in todo if c not in step]
    return done


async def _rename_in_z2m(hass: HomeAssistant, device: dr.DeviceEntry, name: str) -> bool:
    """Give the device the same name in Zigbee2MQTT, without letting it change the Home Assistant entity ids."""
    ieee = z2m_ieee(device)
    if ieee is None or not hass.services.has_service("mqtt", "publish"):
        return False
    payload = json.dumps({"from": ieee, "to": z2m_name(name), "homeassistant_rename": False})
    await hass.services.async_call(
        "mqtt",
        "publish",
        {"topic": f"{z2m_base_topic(hass, device, Z2M_BASE_TOPIC)}/bridge/request/device/rename", "payload": payload},
    )
    return True


def _context(hass: HomeAssistant, plan: Plan) -> str:
    """'Aqara WSDCGQ11LM in ZHA → Aqara WSDCGQ11LM in Zigbee2MQTT', so the AI knows what it is looking at."""
    from .hardware import source

    def one(device: dr.DeviceEntry) -> str:
        what = " ".join(p for p in (device.manufacturer, device.model) if p) or device_name(device)
        return f"{what} in {source(hass, device)[1] or 'its integration'}"

    return f"{one(plan.old)} → {one(plan.new)}"


def _describe(entry: er.RegistryEntry) -> str:
    parts = [
        entry.entity_id,
        entry.original_name,
        entry.device_class or entry.original_device_class,
        entry.unit_of_measurement,
    ]
    return " | ".join(str(p) for p in parts if p)


def _domain(hass: HomeAssistant, device: dr.DeviceEntry) -> str | None:
    entry = hass.config_entries.async_get_entry(device.config_entry_id) if device.config_entry_id else None
    return entry.domain if entry else None


def _config_files(config_dir: str) -> list[tuple[tuple[str, ...], str]]:
    """The files the automation, script and scene editors write - the only YAML files that are changed."""
    return [
        (("automation",), os.path.join(config_dir, AUTOMATIONS_FILE)),
        (("script",), os.path.join(config_dir, SCRIPTS_FILE)),
        (("scene",), os.path.join(config_dir, SCENES_FILE)),
    ]


def _packages_using(config_dir: str, ids: dict[str, str]) -> list[str]:
    """Package files (hand-written configuration) that mention one of the ids. They are only listed, never changed."""
    found = []
    for root, _dirs, names in os.walk(os.path.join(config_dir, "packages")):
        for name in sorted(names):
            path = os.path.join(root, name)
            if name.endswith((".yaml", ".yml")) and (text := _read(path)) and any(old in text for old in ids):
                found.append(os.path.relpath(path, config_dir))
    return found


def _files_using(config_dir: str, paths: list[str], ids: dict[str, str]) -> list[str]:
    found = []
    for path in paths:
        if (text := _read(path)) and any(old in text for old in ids):
            found.append(os.path.relpath(path, config_dir))
    return found


async def _safely[T](what: str, job: Awaitable[T], default: T) -> T:
    """Run a step after the core replacement; if it fails, log it and carry on with the rest."""
    try:
        return await job
    except Exception:  # noqa: BLE001 - one broken dashboard or file must not stop the replacement
        _LOGGER.warning("Replace Device: %s failed", what, exc_info=True)
        return default


def _read(path: str) -> str | None:
    try:
        with open(path, encoding="utf-8") as file:
            return file.read()
    except FileNotFoundError:
        return None
    except UnicodeDecodeError:
        # Not UTF-8 - Home Assistant itself won't load such a file, so it isn't part of the running setup.
        _LOGGER.warning("Replace Device: %s is not UTF-8 and is left as it is", path)
        return None


def _old_name(hass: HomeAssistant, name: str) -> str:
    text = TEXTS.get(hass.config.language.split("-")[0], TEXTS["en"])
    return text["old_name"].format(name=name)


def _can_remove(hass: HomeAssistant, device: dr.DeviceEntry) -> bool:
    """Whether _remove_device will most likely manage it (for the test run)."""
    entry = hass.config_entries.async_get_entry(device.config_entry_id) if device.config_entry_id else None
    if entry is None or entry.state is not ConfigEntryState.LOADED:
        return True
    if entry.domain == "zha":
        return hass.services.has_service("zha", "remove")
    return bool(entry.supports_remove_device)


async def _remove_device(hass: HomeAssistant, device: dr.DeviceEntry) -> bool:
    """Remove the old device the way the device page does, if its integration allows it."""
    entry = hass.config_entries.async_get_entry(device.config_entry_id) if device.config_entry_id else None
    if entry is not None and entry.state is ConfigEntryState.LOADED and entry.domain == "zha":
        # ZHA has its own way: zha.remove forgets the device for good. Removing it from the registry only would
        # make ZHA add it again at the next start, with new entity ids.
        return await _remove_from_zha(hass, device)
    if entry is not None and entry.state is ConfigEntryState.LOADED:
        if not entry.supports_remove_device:
            return False
        try:
            component = await (await loader.async_get_integration(hass, entry.domain)).async_get_component()
            if not await component.async_remove_config_entry_device(hass, entry, device):
                return False
        except Exception:  # noqa: BLE001 - the integration said no in its own way
            _LOGGER.warning("%s did not remove %s", entry.domain, device_name(device), exc_info=True)
            return False
    registry = dr.async_get(hass)
    if registry.async_get(device.id):
        registry.async_remove_device(device.id)
    return True


async def _remove_from_zha(hass: HomeAssistant, device: dr.DeviceEntry) -> bool:
    ieee = next((value for kind, value in pairs(device.connections) if kind == dr.CONNECTION_ZIGBEE), None)
    if ieee is None or not hass.services.has_service("zha", "remove"):
        return False
    try:
        await hass.services.async_call("zha", "remove", {"ieee": ieee}, blocking=True)
    except Exception:  # noqa: BLE001 - ZHA said no
        _LOGGER.warning("ZHA could not remove %s", device_name(device), exc_info=True)
        return False
    registry = dr.async_get(hass)
    if registry.async_get(device.id):
        registry.async_remove_device(device.id)
    return True


async def async_remove_device(hass: HomeAssistant, device_id: str) -> bool:
    """Remove a device that was already replaced but came back (e.g. still known by its old integration)."""
    device = dr.async_get(hass).async_get(device_id)
    return device is not None and await _remove_device(hass, device)


async def _wait_until_gone(hass: HomeAssistant, entity_ids: list[str]) -> None:
    """Give the old entities a moment to remove themselves, then clear what's left (a dead device's state)."""
    for _ in range(100):
        if not any(hass.states.get(e) for e in entity_ids):
            return
        await asyncio.sleep(0)
    for entity_id in entity_ids:
        hass.states.async_remove(entity_id)


async def _logbook(hass: HomeAssistant, plan: Plan, entity_ids: list[str]) -> None:
    if not hass.services.has_service("logbook", "log"):
        return
    text = TEXTS.get(hass.config.language.split("-")[0], TEXTS["en"])
    new = " ".join(p for p in (plan.new.manufacturer, plan.new.model) if p) or device_name(plan.new)
    data = {"name": device_name(plan.old), "message": text["logbook"].format(new=new), "domain": DOMAIN}
    if entity_ids:
        data["entity_id"] = entity_ids[0]
    await hass.services.async_call("logbook", "log", data)


def _check_later(hass: HomeAssistant, plan: Plan, entity_ids: list[str]) -> CALLBACK_TYPE:
    """Ten minutes later: if none of the new entities has a value, say so – until one has."""
    name = device_name(plan.old)
    issue_id = f"silent_{plan.new.id}"
    unsubs: list[CALLBACK_TYPE] = []

    @callback
    def _stop() -> None:
        while unsubs:
            unsubs.pop()()

    @callback
    def _reported(event: Event[EventStateChangedData]) -> None:
        state = event.data["new_state"]
        if state is not None and state.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            ir.async_delete_issue(hass, DOMAIN, issue_id)
            _stop()

    async def _check(_now) -> None:
        if not entity_ids or any(
            (s := hass.states.get(e)) is not None and s.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN)
            for e in entity_ids
        ):
            return
        ir.async_create_issue(
            hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="silent",
            translation_placeholders={"name": name},
        )
        unsubs.append(async_track_state_change_event(hass, entity_ids, _reported))

    unsubs.append(async_call_later(hass, CHECK_AFTER, _check))
    return _stop
