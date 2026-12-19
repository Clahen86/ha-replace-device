"""A device paired again that kept its device but got new entities (a Matter bulb re-commissioned: the same device by
its serial, a new node and so new entities "light.x_4" beside the dead "light.x"). Nothing to replace device for
device - the new entity simply takes over: the dead one (and older dead copies) is removed and the new one gets its
id, name, icon, area and labels. Automations, dashboards and history go on, as the id is the old one."""

from __future__ import annotations

import re
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

_SUFFIX = re.compile(r"^(?P<base>.+?)_(?P<n>\d+)$")


def _dead(hass: HomeAssistant, entry: er.RegistryEntry) -> bool:
    """Gone from the integration: unavailable, or no state at all (a copy disabled long ago)."""
    st = hass.states.get(entry.entity_id)
    return st is None or st.state == STATE_UNAVAILABLE


def _alive(hass: HomeAssistant, entry: er.RegistryEntry) -> bool:
    st = hass.states.get(entry.entity_id)
    return st is not None and st.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN) and not entry.disabled_by


def find(hass: HomeAssistant) -> list[dict[str, Any]]:
    """[{old, new, extra, device_id, name}]: on one device, a dead entity "x" and a living newer one "x_N" of the same
    domain - the newest living copy takes over; other dead copies of x go with the old one."""
    reg = er.async_get(hass)
    by_dev: dict[tuple[str, str], list[er.RegistryEntry]] = {}
    for e in reg.entities.values():
        if e.device_id:
            by_dev.setdefault((e.device_id, e.domain), []).append(e)
    out = []
    for (dev, domain), ents in by_dev.items():
        ids = {e.entity_id: e for e in ents}
        for old in ents:
            if not _dead(hass, old) or _SUFFIX.match(old.entity_id.split(".", 1)[1]) and \
                    f"{domain}.{_SUFFIX.match(old.entity_id.split('.', 1)[1])['base']}" in ids:
                continue  # only the original id takes a successor ("x", not "x_2")
            copies = [e for e in ents if e is not old and (m := _SUFFIX.match(e.entity_id.split(".", 1)[1]))
                      and f"{domain}.{m['base']}" == old.entity_id]
            alive = sorted((e for e in copies if _alive(hass, e)), key=lambda e: e.created_at, reverse=True)
            if not alive or (old.original_name or "") != (alive[0].original_name or "") and old.translation_key != alive[0].translation_key:
                continue
            new = alive[0]
            if new.created_at <= old.created_at:
                continue
            extra = [e.entity_id for e in copies if e is not new and _dead(hass, e)]
            st = hass.states.get(new.entity_id)
            out.append({"old": old.entity_id, "new": new.entity_id, "extra": sorted(extra), "device_id": dev,
                        "name": (st and st.attributes.get("friendly_name")) or old.name or old.original_name or old.entity_id})
    return sorted(out, key=lambda x: x["old"])


def take_over(hass: HomeAssistant, old_id: str, new_id: str) -> dict[str, Any]:
    """The new entity takes the dead one's place: settings over, the dead one (and its dead copies) removed, the id
    given to the new one. Checked again first - only a pair find() still sees."""
    pair = next((p for p in find(hass) if p["old"] == old_id and p["new"] == new_id), None)
    if pair is None:
        raise ValueError("Not a dead entity with a new one beside it any more")
    reg = er.async_get(hass)
    old = reg.async_get(old_id)
    keep = {"name": old.name, "icon": old.icon, "area_id": old.area_id, "labels": set(old.labels or ())}
    for eid in [old_id, *pair["extra"]]:
        reg.async_remove(eid)
        if hass.states.get(eid) is not None:
            hass.states.async_remove(eid)  # a dead entity's left-over state holds the id otherwise
    reg.async_update_entity(new_id, new_entity_id=old_id, **{k: v for k, v in keep.items() if v})
    return {"old": old_id, "new": new_id, "removed": [old_id, *pair["extra"]]}


def by_device(hass: HomeAssistant) -> list[dict[str, Any]]:
    """The same, one line per device: [{device_id, name, pairs: [...]}] - a Matter device paired again has a new
    entity for every part (the light, its levels, its firmware), all taken over at once."""
    from homeassistant.helpers import device_registry as dr

    devs = dr.async_get(hass)
    out: dict[str, dict[str, Any]] = {}
    for p in find(hass):
        d = devs.async_get(p["device_id"])
        item = out.setdefault(p["device_id"], {"device_id": p["device_id"], "pairs": [],
                                               "name": (d and (d.name_by_user or d.name)) or p["name"]})
        item["pairs"].append(p)
    return sorted(out.values(), key=lambda x: str(x["name"]).lower())


def take_over_device(hass: HomeAssistant, device_id: str) -> dict[str, Any]:
    """Every dead entity of the device that has a new one beside it: taken over, one after the other."""
    done, failed = [], []
    for p in [p for p in find(hass) if p["device_id"] == device_id]:
        try:
            done.append(take_over(hass, p["old"], p["new"]))
        except ValueError as err:
            failed.append({"old": p["old"], "error": str(err)})
    return {"device_id": device_id, "done": done, "failed": failed}
