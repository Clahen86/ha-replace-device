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


# ---------- Matter: old pairings left on the Matter server ----------
# Every time a Matter device is paired again it gets a new node number on the Matter server; the old one stays there,
# and Home Assistant keeps making its entities ("_2", "_3"…, often in another language). All of them share one HA
# device (found by the serial number). Removing an old node the plain way makes Home Assistant delete that shared
# device - the working entities too, and they'd come back with new ids. So: the old node's identifier is taken off
# the device first, its entities removed, then the node removed on the Matter server, and the working entities get
# their plain ids back.

_MATTER_UID = re.compile(r"^(?P<fabric>[0-9A-F]{16})-(?P<node>[0-9A-F]{16})-")


def _node_of(entry: er.RegistryEntry) -> tuple[str, int] | None:
    m = _MATTER_UID.match(str(entry.unique_id or ""))
    return (m["fabric"], int(m["node"], 16)) if m else None


def _matter_client(hass: HomeAssistant) -> Any:
    """The running Matter connection - Home Assistant's own way first, then any loaded entry (an old, ignored or
    unloaded Matter entry beside it is skipped: the first entry isn't always the one that runs)."""
    try:
        from homeassistant.components.matter.helpers import get_matter

        return get_matter(hass).matter_client
    except Exception:  # noqa: BLE001 - another Home Assistant version: looked for by hand
        pass
    from homeassistant.config_entries import ConfigEntryState

    entries = hass.config_entries.async_entries("matter")
    for entry in sorted(entries, key=lambda e: e.state is not ConfigEntryState.LOADED):  # the running one first
        rt = getattr(entry, "runtime_data", None)
        client = getattr(getattr(rt, "adapter", None), "matter_client", None) or getattr(rt, "matter_client", None)
        if client is not None:
            return client
    return None


def matter_dead(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Matter devices with old, dead pairings beside a working one: [{device_id, name, dead: [node ids], live: node,
    entities: n}] - a node is alive when any of its entities answers."""
    from homeassistant.helpers import device_registry as dr

    reg, devs = er.async_get(hass), dr.async_get(hass)
    nodes: dict[str, dict[int, list[er.RegistryEntry]]] = {}
    for e in reg.entities.values():
        if e.platform == "matter" and e.device_id and (n := _node_of(e)):
            nodes.setdefault(e.device_id, {}).setdefault(n[1], []).append(e)
    out = []
    for dev_id, by_node in nodes.items():
        if len(by_node) < 2:
            continue
        alive = [n for n, ents in by_node.items() if any(_alive(hass, e) for e in ents)]
        dead = sorted(n for n in by_node if n not in alive)
        if len(alive) != 1 or not dead:
            continue  # nothing working to keep, or more than one working: left alone
        d = devs.async_get(dev_id)
        out.append({"device_id": dev_id, "name": (d and (d.name_by_user or d.name)) or dev_id, "live": alive[0],
                    "dead": dead, "entities": sum(len(by_node[n]) for n in dead)})
    return out


async def async_matter_clean(hass: HomeAssistant, device_id: str) -> dict[str, Any]:
    """Take the old pairings off one Matter device: identifiers, entities, nodes - the working one left as it is."""
    from homeassistant.helpers import device_registry as dr

    item = next((x for x in matter_dead(hass) if x["device_id"] == device_id), None)
    if item is None:
        raise ValueError("No old Matter pairings on this device any more")
    reg, devs = er.async_get(hass), dr.async_get(hass)
    dead = set(item["dead"])
    ents = [e for e in reg.entities.values() if e.device_id == device_id and (n := _node_of(e)) and n[1] in dead]
    fabric = next((n[0] for e in ents if (n := _node_of(e))), None)
    client = _matter_client(hass)
    if client is None:  # without the Matter server the old nodes would bring it all back at the next start
        raise ValueError("Matter isn't running - nothing was changed")
    # 1. the device no longer answers to the old nodes: their removal can't take the shared device with it
    device = devs.async_get(device_id)
    old_ids = {(d, i) for d, i in device.identifiers if d == "matter" and fabric
               and any(i == f"deviceid_{fabric}-{n:016X}-MatterNodeDevice" for n in dead)}
    if old_ids:
        devs.async_update_device(device_id, new_identifiers=set(device.identifiers) - old_ids)
    # 2. their entities
    removed = []
    for e in ents:
        reg.async_remove(e.entity_id)
        if hass.states.get(e.entity_id) is not None:
            hass.states.async_remove(e.entity_id)
        removed.append(e.entity_id)
    # 3. the nodes on the Matter server, so they don't come back
    gone, failed = [], []
    for n in sorted(dead):
        try:
            if client is None:
                raise RuntimeError("Matter isn't loaded")
            await client.remove_node(n)
            gone.append(n)
        except Exception as err:  # noqa: BLE001 - already gone on the server, or it can't be reached: said
            if "exist" in str(err).lower():
                gone.append(n)
            else:
                failed.append({"node": n, "error": str(err)[:200]})
    # 4. the working entities get their plain ids back - only an id an old entity really held ("_3" -> plain). A
    # number that is part of the name (a W100's "button_3" is its third button) is never touched.
    renamed = []
    freed = set(removed)
    for e in [x for x in reg.entities.values() if x.device_id == device_id]:
        m = _SUFFIX.match(e.entity_id.split(".", 1)[1])
        base = f"{e.domain}.{m['base']}" if m else None
        if base and base in freed and reg.async_get(base) is None and hass.states.get(base) is None:
            reg.async_update_entity(e.entity_id, new_entity_id=base)
            renamed.append({"from": e.entity_id, "to": base})
    return {"device_id": device_id, "removed": removed, "nodes": gone, "failed": failed, "renamed": renamed}
