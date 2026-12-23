"""Devices already deleted, still used: device ids in automations and scripts that no device has any more (the old
sensor was removed before Replace Device was installed). Each is shown with where it is used and what it was used for
(a motion trigger, a battery condition …), and can be pointed at a new device: its device id, and the registry ids of
the entities its device triggers and conditions name, are swapped for the new device's - matched by domain and kind.
Undo puts exactly those lines back.
"""

from __future__ import annotations

import os
import re
from typing import Any

import yaml

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .hardware import all_device_ids

_ID = re.compile(r"^[0-9a-f]{32}$")
UNDO_KEEP = 20


def _files(config_dir: str) -> list[tuple[str, str]]:
    return [("automation", os.path.join(config_dir, "automations.yaml")), ("script", os.path.join(config_dir, "scripts.yaml"))]


def _load(path: str) -> Any:
    try:
        with open(path, encoding="utf-8") as f:
            return yaml.load(f, Loader=_Loader)  # noqa: S506 - a loader that ignores HA's own tags
    except (OSError, yaml.YAMLError):
        return None


class _Loader(yaml.SafeLoader):
    pass


_Loader.add_multi_constructor("!", lambda loader, suffix, node: None)


def _walk(value: Any, found: list[dict[str, Any]]) -> None:
    if isinstance(value, dict):
        did = value.get("device_id")
        if isinstance(did, str) and _ID.match(did):
            found.append({"device_id": did, "domain": value.get("domain"), "type": value.get("type") or value.get("subtype"),
                          "entity": value.get("entity_id") if isinstance(value.get("entity_id"), str) else None})
        elif isinstance(did, list):
            for d in did:
                if isinstance(d, str) and _ID.match(d):
                    found.append({"device_id": d, "domain": None, "type": None, "entity": None})
        for v in value.values():
            _walk(v, found)
    elif isinstance(value, list):
        for v in value:
            _walk(v, found)


def scan_files(config_dir: str, known: set[str]) -> dict[str, dict[str, Any]]:
    """{gone device id: {"uses": [(kind, name)], "parts": [{"domain", "type", "entity"}]}} - from the editors' files."""
    out: dict[str, dict[str, Any]] = {}
    for kind, path in _files(config_dir):
        data = _load(path)
        items: list[tuple[str, Any]] = []
        if kind == "automation" and isinstance(data, list):
            items = [(str(a.get("alias") or a.get("id") or "?"), a) for a in data if isinstance(a, dict)]
        elif kind == "script" and isinstance(data, dict):
            items = [(str((v or {}).get("alias") or k) if isinstance(v, dict) else k, v) for k, v in data.items()]
        for name, body in items:
            found: list[dict[str, Any]] = []
            _walk(body, found)
            for f in found:
                if f["device_id"] in known:
                    continue
                g = out.setdefault(f["device_id"], {"uses": [], "parts": []})
                if (kind, name) not in g["uses"]:
                    g["uses"].append((kind, name))
                part = {k: f[k] for k in ("domain", "type", "entity")}
                if part not in g["parts"] and (part["domain"] or part["entity"]):
                    g["parts"].append(part)
    return out


async def async_scan(hass: HomeAssistant) -> list[dict[str, Any]]:
    known = all_device_ids(dr.async_get(hass))
    found = await hass.async_add_executor_job(scan_files, hass.config.path(), known)
    return [{"device_id": k, "uses": [{"kind": a, "name": b} for a, b in v["uses"]],
             "what": sorted({p["type"] or p["domain"] for p in v["parts"] if p["type"] or p["domain"]})}
            for k, v in sorted(found.items(), key=lambda kv: -len(kv[1]["uses"]))]


# The kind a device trigger/condition names ("motion", "temperature" …) and the device class it belongs to.
_KIND = {"is_motion": "motion", "motion": "motion", "no_motion": "motion", "is_no_motion": "motion", "occupied": "occupancy",
         "is_occupied": "occupancy", "opened": "door", "is_open": "door", "temperature": "temperature",
         "is_temperature": "temperature", "humidity": "humidity", "is_humidity": "humidity", "battery_level": "battery",
         "is_battery_level": "battery", "illuminance": "illuminance", "is_illuminance": "illuminance", "power": "power",
         "is_power": "power", "energy": "energy", "is_energy": "energy"}


def _match(part: dict[str, Any], new_entries: list[er.RegistryEntry]) -> er.RegistryEntry | None:
    """The new device's entity a trigger/condition meant: the same domain - and the same kind when it names one (a
    motion trigger never lands on a tamper sensor, even when that is the only binary sensor)."""
    same = [e for e in new_entries if part.get("domain") and e.domain == part["domain"]]
    want = _KIND.get(str(part.get("type") or ""))
    if want:
        same = [e for e in same if (e.device_class or e.original_device_class) == want]
    return same[0] if len(same) == 1 else None


def plan(hass: HomeAssistant, gone: str, new_device_id: str, parts: list[dict[str, Any]]) -> tuple[dict[str, str], list[dict[str, Any]]]:
    """(ids to swap, parts that couldn't be matched)."""
    ids = {gone: new_device_id}
    entries = er.async_entries_for_device(er.async_get(hass), new_device_id, include_disabled_entities=True)
    left = []
    for p in parts:
        if not p.get("entity"):
            continue
        if (hit := _match(p, entries)) is not None:
            target = hit.entity_id if "." in p["entity"] else hit.id  # keep the reference's own form
            if target in ids.values():
                left.append(p)  # two uses on one entity: undo couldn't tell them apart
            else:
                ids[p["entity"]] = target
        else:
            left.append(p)
    return ids, left


class Ghosts:
    """Pointing gone devices at new ones, with undo kept on disk."""

    def __init__(self, hass: HomeAssistant, replacer: Any) -> None:
        self.hass, self.replacer = hass, replacer
        self.store: Store = Store(hass, 1, f"{DOMAIN}.ghosts")
        self.undo: list[dict[str, Any]] = []

    async def async_load(self) -> None:
        self.undo = list((await self.store.async_load() or {}).get("undo") or [])

    async def async_reconnect(self, gone: str, new_device_id: str, apply: bool) -> dict[str, Any]:
        hass = self.hass
        if dr.async_get(hass).async_get(new_device_id) is None:
            return {"error": "no_device"}
        found = await hass.async_add_executor_job(scan_files, hass.config.path(), all_device_ids(dr.async_get(hass)))
        if gone not in found:
            return {"error": "not_found"}
        ids, left = plan(hass, gone, new_device_id, found[gone]["parts"])
        result: dict[str, Any] = {"uses": [{"kind": a, "name": b} for a, b in found[gone]["uses"]], "matched": len(ids) - 1,
                                  "left": [p.get("type") or p.get("domain") or "?" for p in left]}
        if not apply:
            return result
        if left:
            # some uses can't be matched safely: the device id alone would leave them pointing at nothing
            return {**result, "error": "unmatched"}
        lines: dict[str, list[Any]] = {}
        result["changed"] = await self.replacer._rewrite(ids, reload=True, lines=lines)  # noqa: SLF001 - its own file writer
        self.undo = (self.undo + [{"ids": ids, "lines": lines, "gone": gone, "new": new_device_id}])[-UNDO_KEEP:]
        await self.store.async_save({"undo": self.undo})
        result["undo"] = len(self.undo) - 1
        return result

    async def async_undo(self, index: int) -> bool:
        if not 0 <= index < len(self.undo):
            return False
        rec = self.undo[index]
        back = {v: k for k, v in rec["ids"].items()}
        await self.replacer._rewrite(back, reload=True, only=rec["lines"])  # noqa: SLF001
        self.undo.pop(index)  # only once it is back
        await self.store.async_save({"undo": self.undo})
        return True
