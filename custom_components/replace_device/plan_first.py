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
"""

from __future__ import annotations

import time
from types import SimpleNamespace
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .hardware import hardware_keys
from .matching import match

if TYPE_CHECKING:
    from .replace import Replacer

_FIELDS = ("entity_id", "unique_id", "platform", "domain", "device_class", "original_device_class", "translation_key",
           "original_name", "name", "icon", "area_id", "unit_of_measurement", "entity_category")


class PlanFirst:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store = Store(hass, 1, f"{DOMAIN}.plan_first")
        self.data: dict[str, Any] = {"devices": {}}

    async def async_load(self) -> None:
        self.data = await self.store.async_load() or {"devices": {}}
        self.data.setdefault("devices", {})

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
            "entities": [{**{f: getattr(e, f, None) for f in _FIELDS}, "labels": sorted(e.labels),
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
        self._save()

    # ---------- found again ----------

    def status(self) -> list[dict[str, Any]]:
        """Every written-down device: still there, waiting for its new self, or ready to move (with the new device)."""
        reg = dr.async_get(self.hass)
        by_key: dict[str, list[dr.DeviceEntry]] = {}
        for dev in reg.devices.values():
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
        out.sort(key=lambda x: ({"ready": 0, "waiting": 1, "still_here": 2, "moved": 3}[x["status"]], x["name"].lower()))
        return out

    async def async_apply(self, replacer: Replacer | None, snap_id: str, new_id: str) -> dict[str, Any]:
        """The written-down device's names, IDs and place given to the new device."""
        from .replace import _settings

        snap = self.data["devices"].get(snap_id)
        dreg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        new = dreg.async_get(new_id)
        if snap is None or new is None:
            raise ValueError("not_found")
        if snap.get("applied"):
            raise ValueError("already")  # undo first: the first move's undo is kept
        if dreg.async_get(snap_id) is not None:
            raise ValueError("still_here")  # the old device is there: the usual replacement does it better
        if not set(snap["keys"]) & hardware_keys(new):
            raise ValueError("not_same")
        olds = [SimpleNamespace(**e) for e in snap["entities"]]
        news = er.async_entries_for_device(ereg, new.id, include_disabled_entities=True)
        mapping = match(olds, news) if olds and news else {}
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
        if replacer is not None:  # automations and scripts that stored the old device's id
            try:
                changed = await replacer._rewrite({snap_id: new.id}, lines=lines)
            except Exception:  # noqa: BLE001 - shown as nothing changed
                changed = []
        snap["applied"] = {"new_id": new.id, "renamed": renamed, "device": dev_before, "lines": lines, "when": time.time()}
        await self.async_flush()
        return {"renamed": len(renamed), "kept": kept, "skipped": skipped, "files": changed}

    async def async_undo(self, replacer: Replacer | None, snap_id: str) -> bool:
        """The new entities get their own IDs and names back; the device its own name and area."""
        snap = self.data["devices"].get(snap_id)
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
                await replacer._rewrite({a["new_id"]: snap_id}, only=a["lines"])
            except Exception:  # noqa: BLE001
                pass
        snap["applied"] = None
        await self.async_flush()
        return True
