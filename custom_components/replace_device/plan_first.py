"""Plan first: the old devices written down before they are reset, so they can be moved one by one later.

Moving to another integration often means the old devices disappear first: the device is reset and paired again
elsewhere, or the old integration is removed - and with it the names, areas, entity IDs and what used them. Here the
devices are written down while they are still there: each device's name, area and labels, its entities (entity ID,
name, icon, area, labels, voice aliases, what kind they are) and the hardware ids that don't change when it moves
(Zigbee address, MAC, serial number).

When a device with the same hardware id shows up again - in any integration - and the old one is gone, it is "ready":
one tap gives the new entities the old entity IDs (so automations, dashboards and history go on), the old names, icons
and areas, gives the device its old name and area, and points what used the old device id at the new one. Undo gives
the new entities their own IDs back. A device that is still there is replaced the usual way instead.

Passports: every device is also written down by itself - every night, and again when it or one of its entities is
changed. A device that died and was deleted before anyone thought of "Plan first" keeps its passport for 90 days:
pick the new device (any make, any integration) and it gets the old one's IDs, names, area and what used it.
"""

from __future__ import annotations

from datetime import timedelta
import time
from types import SimpleNamespace
from typing import TYPE_CHECKING, Any

from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_call_later, async_track_time_change
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .hardware import all_devices, hardware_keys
from .matching import match

if TYPE_CHECKING:
    from .replace import Replacer

_FIELDS = ("entity_id", "unique_id", "platform", "domain", "device_class", "original_device_class", "translation_key",
           "original_name", "name", "icon", "area_id", "unit_of_measurement", "entity_category")


def _integration(hass: HomeAssistant, device: dr.DeviceEntry) -> str | None:
    entry = hass.config_entries.async_get_entry(device.primary_config_entry) if device.primary_config_entry else None
    return entry.domain if entry else None


PASSPORT_KEEP_S = 90 * 86400  # a deleted device's passport is kept this long
PASSPORT_SHOW_S = 30 * 86400  # and offered on the start page this long


class PlanFirst:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store = Store(hass, 1, f"{DOMAIN}.plan_first")
        self.data: dict[str, Any] = {"devices": {}, "auto": {}}
        self._dirty: set[str] = set()
        self._later: CALLBACK_TYPE | None = None

    async def async_load(self) -> None:
        self.data = await self.store.async_load() or {"devices": {}}
        self.data.setdefault("devices", {})
        self.data.setdefault("auto", {})

    # ---------- passports: every device, by itself ----------

    @staticmethod
    def _passportable(device: dr.DeviceEntry) -> bool:
        return device.entry_type is None and bool(device.config_entries) and DOMAIN not in {i[0] for i in device.identifiers}

    @callback
    def async_passports(self, _now: Any = None) -> None:
        """Every device written down; one that is gone keeps the last one (90 days)."""
        reg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        now, auto = time.time(), self.data["auto"]
        for dev in all_devices(reg):
            if self._passportable(dev) and er.async_entries_for_device(ereg, dev.id):
                old = auto.get(dev.id) or {}
                if not old.get("applied"):
                    auto[dev.id] = self.snapshot(dev)
        for did, snap in list(auto.items()):
            if reg.async_get(did) is None:
                snap.setdefault("gone", now)
                if now - snap["gone"] > PASSPORT_KEEP_S:
                    auto.pop(did)
        self._save()

    @callback
    def _changed(self, event: Event) -> None:
        """A device or one of its entities was changed: its passport again soon (a minute, several changes at once)."""
        data = event.data
        did = data.get("device_id")
        if did is None and (eid := data.get("entity_id")):
            e = er.async_get(self.hass).async_get(eid)
            did = e.device_id if e else None
        if data.get("action") == "remove" and event.event_type == dr.EVENT_DEVICE_REGISTRY_UPDATED:
            if did in self.data["auto"]:
                self.data["auto"][did].setdefault("gone", time.time())
                self._save()
            return
        if did:
            self._dirty.add(did)
            if self._later is None:
                self._later = async_call_later(self.hass, 60, self._refresh)

    @callback
    def _refresh(self, _now: Any = None) -> None:
        self._later = None
        reg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        for did in self._dirty:
            dev = reg.async_get(did)
            if dev and self._passportable(dev) and er.async_entries_for_device(ereg, did) and not (self.data["auto"].get(did) or {}).get("applied"):
                self.data["auto"][did] = self.snapshot(dev)
        self._dirty.clear()
        self._save()

    @callback
    def async_start(self) -> CALLBACK_TYPE:
        unsubs = [
            async_track_time_change(self.hass, self.async_passports, hour=3, minute=17, second=0),
            async_call_later(self.hass, timedelta(minutes=5), self.async_passports),
            self.hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, self._changed),
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._changed),
        ]

        @callback
        def stop() -> None:
            for u in unsubs:
                u()
            if self._later:
                self._later()

        return stop

    def _snap(self, snap_id: str) -> tuple[dict[str, Any] | None, bool]:
        """A written-down device: from Plan first, or a passport (True)."""
        if snap_id in self.data["devices"]:
            return self.data["devices"][snap_id], False
        return self.data["auto"].get(snap_id), True

    def candidates(self, snap: dict[str, Any]) -> list[dict[str, str]]:
        """Devices that may be the new one: added after the old one was gone, the same model or room first."""
        reg = dr.async_get(self.hass)
        gone = snap.get("gone") or time.time()
        out = []
        for dev in all_devices(reg):
            if not self._passportable(dev) or dev.id in self.data["devices"]:
                continue
            created = dev.created_at.timestamp() if getattr(dev, "created_at", None) else 0
            if created < gone - 7 * 86400:
                continue
            rank = (dev.model != snap.get("model"), dev.area_id != snap.get("area_id"), -created)
            out.append((rank, {"id": dev.id, "name": dev.name_by_user or dev.name or "", "model": dev.model or ""}))
        return [x for _, x in sorted(out, key=lambda r: r[0])][:15]

    def _save(self) -> None:
        self.store.async_delay_save(lambda: self.data, 1)

    async def async_flush(self) -> None:
        await self.store.async_save(self.data)

    # ---------- written down ----------

    def snapshot(self, device: dr.DeviceEntry) -> dict[str, Any]:
        ents = er.async_entries_for_device(er.async_get(self.hass), device.id, include_disabled_entities=True)
        return {
            "id": device.id, "name": device.name_by_user or device.name or "", "name_by_user": device.name_by_user,
            "area_id": device.area_id, "labels": sorted(device.labels), "keys": sorted(hardware_keys(device)),
            "model": device.model, "manufacturer": device.manufacturer, "taken": time.time(),
            # the integration it is in now: after the move, its triggers are translated to the new one's
            "integration": _integration(self.hass, device),
            "entities": [{**{f: getattr(e, f, None) for f in _FIELDS}, "labels": sorted(e.labels), "reg_id": e.id,
                          # in Home Assistant's own order; a computed name among them kept as None
                          "aliases": [a if isinstance(a, str) else None for a in e.aliases]} for e in ents],
        }

    async def async_save(self, device_ids: list[str]) -> int:
        """The chosen devices written down (again, if they already were). Only devices with a hardware id that
        survives the move can be found again."""
        reg = dr.async_get(self.hass)
        n = 0
        for did in device_ids:
            dev = reg.async_get(did)
            if dev is None or not hardware_keys(dev):
                continue
            self.data["devices"][did] = self.snapshot(dev)
            n += 1
        await self.async_flush()
        return n

    def remove(self, snap_id: str) -> None:
        self.data["devices"].pop(snap_id, None)
        self.data["auto"].pop(snap_id, None)
        self._save()

    # ---------- found again ----------

    def status(self) -> list[dict[str, Any]]:
        """Every written-down device: still there, waiting for its new self, or ready to move (with the new device)."""
        reg = dr.async_get(self.hass)
        by_key: dict[str, list[dr.DeviceEntry]] = {}
        for dev in all_devices(reg):
            if dev.id in self.data["devices"]:
                continue
            for k in hardware_keys(dev):
                by_key.setdefault(k, []).append(dev)
        out = []
        for sid, snap in self.data["devices"].items():
            item = {"id": sid, "name": snap["name"], "model": snap.get("model"), "entities": len(snap["entities"]),
                    "taken": snap.get("taken"), "applied": snap.get("applied") is not None}
            if snap.get("applied"):
                item["status"] = "moved"
                item["new_id"] = snap["applied"]["new_id"]
            elif reg.async_get(sid) is not None:
                item["status"] = "still_here"
            else:
                found = {d.id: d for k in snap["keys"] for d in by_key.get(k, [])}
                if len(found) == 1:
                    new = next(iter(found.values()))
                    item |= {"status": "ready", "new_id": new.id, "new_name": new.name_by_user or new.name or ""}
                else:
                    item["status"] = "waiting"
            out.append(item)
        now = time.time()
        for sid, snap in self.data["auto"].items():
            if sid in self.data["devices"] or not (snap.get("gone") or snap.get("applied")):
                continue
            item = {"id": sid, "name": snap["name"], "model": snap.get("model"), "entities": len(snap["entities"]),
                    "taken": snap.get("taken"), "gone_at": snap.get("gone"), "passport": True,
                    "applied": snap.get("applied") is not None}
            if snap.get("applied"):
                item |= {"status": "moved", "new_id": snap["applied"]["new_id"]}
            elif reg.async_get(sid) is not None:
                continue
            else:
                item |= {"status": "gone", "recent": now - snap["gone"] < PASSPORT_SHOW_S, "candidates": self.candidates(snap)}
            out.append(item)
        out.sort(key=lambda x: ({"ready": 0, "gone": 1, "waiting": 2, "still_here": 3, "moved": 4}[x["status"]], x["name"].lower()))
        return out

    def _mapping(self, snap: dict[str, Any], new: dr.DeviceEntry) -> tuple[list[Any], dict[str, str]]:
        olds = [SimpleNamespace(**{**{f: None for f in _FIELDS}, "labels": [], "aliases": [], "reg_id": None, **e}) for e in snap["entities"]]
        news = er.async_entries_for_device(er.async_get(self.hass), new.id, include_disabled_entities=True)
        return olds, (match(olds, news) if olds and news else {})

    async def async_preview(self, replacer: Replacer | None, snap_id: str, new_id: str) -> dict[str, Any]:
        """What a move would do, before it is done: which entity takes which old ID, what is left, and where the old
        device is used (automations, scripts) - the same review as a normal replacement, from the written-down copy."""
        from .replace import _users_of_ids

        snap, _ = self._snap(snap_id)
        new = dr.async_get(self.hass).async_get(new_id)
        if snap is None or new is None:
            raise ValueError("not_found")
        ereg = er.async_get(self.hass)
        olds, mapping = self._mapping(snap, new)
        pairs, skipped = [], []
        for o in olds:
            n_id = mapping.get(o.entity_id)
            n = ereg.async_get(n_id) if n_id else None
            if n is None or n.domain != o.domain:
                skipped.append({"entity_id": o.entity_id, "name": o.name or o.original_name or ""})
            else:
                taken = o.entity_id != n_id and ereg.async_get(o.entity_id) is not None
                pairs.append({"old": o.entity_id, "new": n_id, "name": o.name or o.original_name or "", "taken": taken})
        ids = self._ids(snap, new, mapping)
        users = await self.hass.async_add_executor_job(_users_of_ids, self.hass.config.path(), ids)
        return {"name": snap["name"], "new_name": new.name_by_user or new.name or "", "pairs": pairs, "skipped": skipped,
                "users": users, "translate": bool(snap.get("integration") and snap.get("integration") != _integration(self.hass, new))}

    def _ids(self, snap: dict[str, Any], new: dr.DeviceEntry, mapping: dict[str, str]) -> dict[str, str]:
        """The old device id and the old entities' registry ids (device triggers and conditions name those) -> new."""
        ereg = er.async_get(self.hass)
        ids = {snap["id"]: new.id}
        for e in snap["entities"]:
            n_id = mapping.get(e.get("entity_id"))
            n = ereg.async_get(n_id) if n_id else None
            if e.get("reg_id") and n is not None and n.domain == e.get("domain"):
                ids[e["reg_id"]] = n.id
        return ids

    async def async_apply(self, replacer: Replacer | None, snap_id: str, new_id: str) -> dict[str, Any]:
        """The written-down device's names, IDs and place given to the new device."""
        from .replace import _settings

        snap, passport = self._snap(snap_id)
        dreg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        new = dreg.async_get(new_id)
        if snap is None or new is None:
            raise ValueError("not_found")
        if snap.get("applied"):
            raise ValueError("already")  # undo first: the first move's undo is kept
        if dreg.async_get(snap_id) is not None:
            raise ValueError("still_here")  # the old device is there: the usual replacement does it better
        if not passport and not set(snap["keys"]) & hardware_keys(new):
            raise ValueError("not_same")  # (a passport goes to the device the user picked: another make is fine)
        olds, mapping = self._mapping(snap, new)
        ids = self._ids(snap, new, mapping)  # before the new entities take the old IDs (looked up by their own)
        renamed, kept, skipped = [], [], []
        for o in olds:
            n_id = mapping.get(o.entity_id)
            if not n_id:
                skipped.append(o.entity_id)
                continue
            n = ereg.async_get(n_id)
            if n is None or n.domain != o.domain:  # a switch that became a light keeps its own ID (HA can't rename across)
                skipped.append(o.entity_id)
                continue
            target = o.entity_id
            if target != n_id and ereg.async_get(target) is not None:
                kept.append(target)  # the old ID was taken by something else meanwhile: left alone
                target = n_id
            before = {"entity_id": n_id, "reg_id": n.id, **_settings(n)}
            changes: dict[str, Any] = {}
            if target != n_id:
                changes["new_entity_id"] = target
            for f in ("name", "icon", "area_id"):
                if getattr(o, f, None) is not None:
                    changes[f] = getattr(o, f)
            if o.labels:
                changes["labels"] = set(o.labels) | set(n.labels)
            if o.aliases:  # the old ones first, in their order, then any the new one has of its own
                mine = [er.COMPUTED_NAME if a is None else a for a in o.aliases]
                changes["aliases"] = mine + [a for a in n.aliases if a not in mine]
            if changes:
                ereg.async_update_entity(n_id, **changes)
                renamed.append({"from": n_id, "to": target, "before": before})
        dev_before = {"name_by_user": new.name_by_user, "area_id": new.area_id, "labels": sorted(new.labels)}
        dreg.async_update_device(new.id, name_by_user=snap["name"] or None, area_id=snap.get("area_id") or new.area_id,
                                 labels=set(snap.get("labels") or []) | set(new.labels))
        lines: dict[str, list[Any]] = {}
        changed = []
        translated: dict[str, Any] = {}
        if replacer is not None:  # automations and scripts that stored the old device's (and its entities') ids
            try:
                changed = await replacer._rewrite(ids, lines=lines)
            except Exception:  # noqa: BLE001 - shown as nothing changed
                changed = []
            # moved to another integration: its button triggers are translated, as in a normal replacement
            old_dom, new_dom = snap.get("integration"), _integration(self.hass, new)
            if old_dom and new_dom and old_dom != new_dom:
                from . import triggers

                try:
                    translated = await triggers.async_translate(
                        self.hass, triggers.Moved(new_device_id=new.id, old_domain=old_dom, new_domain=new_dom), replacer.ai_entity)
                    if translated.get("saved"):
                        await replacer.async_reload(set(translated["saved"]))
                except Exception:  # noqa: BLE001 - the ids are moved; the triggers are listed to check
                    translated = {"unresolved": ["?"]}
        snap["applied"] = {"new_id": new.id, "renamed": renamed, "device": dev_before, "lines": lines, "ids": ids, "when": time.time()}
        await self.async_flush()
        return {"renamed": len(renamed), "kept": kept, "skipped": skipped, "files": changed,
                "translated": translated.get("translated", []), "unresolved": translated.get("unresolved", [])}

    async def async_undo(self, replacer: Replacer | None, snap_id: str) -> bool:
        """The new entities get their own IDs and names back; the device its own name and area."""
        snap, _ = self._snap(snap_id)
        if not snap or not snap.get("applied"):
            return False
        a = snap["applied"]
        dreg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        from .replace import _restore

        for r in reversed(a["renamed"]):
            b = r["before"]
            # found by the registry's own id: never another entity that took the ID meanwhile
            entry = next((e for e in ereg.entities.values() if e.id == b.get("reg_id")), None) if b.get("reg_id") else ereg.async_get(r["to"])
            if entry is None:
                continue
            back = {k: v for k, v in _restore(b).items() if k in ("name", "icon", "area_id", "labels", "aliases")}
            if entry.entity_id != b["entity_id"] and ereg.async_get(b["entity_id"]) is None:
                back["new_entity_id"] = b["entity_id"]
            ereg.async_update_entity(entry.entity_id, **back)
        if dreg.async_get(a["new_id"]):
            d = a["device"]
            dreg.async_update_device(a["new_id"], name_by_user=d["name_by_user"], area_id=d["area_id"], labels=set(d["labels"]))
        if replacer is not None and a.get("lines"):
            try:
                await replacer._rewrite({v: k for k, v in (a.get("ids") or {snap_id: a["new_id"]}).items()}, only=a["lines"])
            except Exception:  # noqa: BLE001
                pass
        snap["applied"] = None
        await self.async_flush()
        return True
