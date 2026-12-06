"""ZHA groups and direct bindings: moved from the old device to the new one when both are in ZHA.

A ZHA group lists its members (device + endpoint): the new device joins every group the old one was in, on the same
endpoint when it has it. Direct bindings (a remote bound to a lamp, so it works without Home Assistant) live in each
device's own binding table: read from the old device while it still answers, and from the mains-powered devices
around it - a bound lamp, a plug. They are made again with ZHA's own binding (the same as its "Bind" button).
A sleeping remote can't be read: that is said, so it can be bound again by hand with one button press.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

_LOGGER = logging.getLogger(__name__)
_READ_S = 8  # one device's binding table
_ALL_S = 25  # every device's together


def zha_ieee(device: dr.DeviceEntry | None) -> str | None:
    if device is None:
        return None
    return next((i[1] for i in device.identifiers if len(i) > 1 and i[0] == "zha"), None)


def _gateway(hass: HomeAssistant) -> Any | None:
    try:
        from homeassistant.components.zha.helpers import get_zha_gateway

        return get_zha_gateway(hass)
    except Exception:  # noqa: BLE001 - ZHA not loaded
        return None


def _eui(ieee: str) -> Any:
    try:
        from zigpy.types import EUI64

        return EUI64.convert(ieee)
    except ImportError:  # (tests)
        return ieee


async def _binding(gw: Any, src: Any, dst: Any, undo: bool) -> None:
    """ZHA's own "Bind" (and "Unbind") between two devices: every cluster the two have in common.
    Home Assistant up to 2026.11 takes the gateway and two addresses, from 2026.12 the two devices themselves."""
    import inspect

    from zigpy.zdo import types as zdo_types

    from homeassistant.components.zha.websocket_api import async_binding_operation

    op = zdo_types.ZDOCmd.Unbind_req if undo else zdo_types.ZDOCmd.Bind_req
    if len(inspect.signature(async_binding_operation).parameters) >= 4:
        await async_binding_operation(gw, src, dst, op)
    else:
        a, b = gw.devices.get(src), gw.devices.get(dst)
        if a is None or b is None:
            raise ValueError("device not found")
        await async_binding_operation(a, b, op)


def _member(ieee: Any, endpoint: int) -> Any:
    from zha.zigbee.group import GroupMemberReference

    return GroupMemberReference(ieee=ieee, endpoint_id=endpoint)


async def _table(zdev: Any) -> list[Any] | None:
    """A device's binding table (zigpy Binding entries), or None when it doesn't answer."""
    out: list[Any] = []
    try:
        async with asyncio.timeout(_READ_S):
            index = 0
            while True:
                # Mgmt_Bind_rsp: status, entries in all, start index, this part of the table
                res = await zdev.device.zdo.Mgmt_Bind_req(index)
                status = res[0] if isinstance(res, (list, tuple)) else getattr(res, "Status", 1)
                if int(status) != 0:
                    return out or None
                if isinstance(res, (list, tuple)) and len(res) >= 4:
                    total, entries = int(res[1] or 0), list(res[3] or [])
                else:
                    rsp = res[1] if isinstance(res, (list, tuple)) and len(res) > 1 else res
                    entries = list(getattr(rsp, "BindingTableList", None) or [])
                    total = int(getattr(rsp, "BindingTableEntries", len(out) + len(entries)) or 0)
                out += entries
                index += len(entries)
                if not entries or index >= total:
                    return out
    except Exception:  # noqa: BLE001 - asleep, gone, or not supported
        return None


def _dst(entry: Any) -> tuple[int | None, str | None, int | None]:
    """(address mode, ieee as text or None, group id or None) of a binding's destination."""
    d = getattr(entry, "DstAddress", None)
    mode = int(getattr(d, "addrmode", -1)) if d is not None else None
    if mode == 3:
        return mode, str(getattr(d, "ieee", "")).lower(), None
    if mode == 1:
        return mode, None, int(getattr(d, "nwk", 0))
    return mode, None, None


async def async_plan(hass: HomeAssistant, old: dr.DeviceEntry, new: dr.DeviceEntry) -> dict[str, Any] | None:
    """What to move: the groups the old device is in, the devices it is bound to, and those bound to it.
    None unless both devices are in ZHA."""
    old_ieee, new_ieee = zha_ieee(old), zha_ieee(new)
    gw = _gateway(hass)
    if not old_ieee or not new_ieee or gw is None:
        return None
    old_l = old_ieee.lower()
    new_l = new_ieee.lower()
    groups = []
    for gid, group in (getattr(gw, "groups", None) or {}).items():
        members = [str(getattr(getattr(m, "device", None), "ieee", "")).lower() for m in getattr(group, "members", None) or []]
        if new_l in members:
            continue  # already in it: nothing to add, and undo leaves it there
        for m in getattr(group, "members", None) or []:
            dev = getattr(m, "device", None)
            if dev is not None and str(dev.ieee).lower() == old_l:
                groups.append({"id": int(gid), "name": getattr(group, "name", str(gid)), "endpoint": int(getattr(m, "endpoint_id", 1))})
    coordinator = str(getattr(getattr(gw, "coordinator_zha_device", None), "ieee", "")).lower()
    old_dev = gw.devices.get(_eui(old_ieee)) if hasattr(gw, "devices") else None
    out, group_binds, read_old = [], [], False
    if old_dev is not None and getattr(old_dev, "available", True):
        table = await _table(old_dev)
        read_old = table is not None
        for e in table or []:
            mode, ieee, gid = _dst(e)
            if mode == 3 and ieee and ieee not in (coordinator, old_l) and ieee not in out:
                out.append(ieee)
            elif mode == 1 and gid is not None and gid not in group_binds:
                group_binds.append(gid)
    # bound to the old one: read from the devices that are awake (mains powered) - all at once, with one time limit
    others = [d for k, d in (getattr(gw, "devices", None) or {}).items()
              if str(k).lower() not in (old_l, new_ieee.lower(), coordinator) and getattr(d, "is_mains_powered", False)
              and getattr(d, "available", True)]
    into: list[str] = []
    try:
        async with asyncio.timeout(_ALL_S):
            tables = await asyncio.gather(*(_table(d) for d in others))
    except TimeoutError:
        tables = []
    for d, table in zip(others, tables):
        dsts = {_dst(e)[1] for e in table or []}
        if old_l in dsts and new_l not in dsts:  # bound to the old one, not yet to the new one
            into.append(str(d.ieee).lower())
    new_dev = gw.devices.get(_eui(new_ieee)) if hasattr(gw, "devices") else None
    if out and new_dev is not None:  # what the new one is bound to already stays its own
        have = {_dst(e)[1] for e in await _table(new_dev) or []}
        out = [t for t in out if t not in have]
    sleepy = old_dev is not None and not read_old and not getattr(old_dev, "is_mains_powered", True)
    return {"old_ieee": old_ieee, "new_ieee": new_ieee, "groups": groups, "out": out, "into": into,
            "group_binds": group_binds, "unread": bool(old_dev is not None and not read_old), "sleepy": sleepy,
            "names": {i: _name(gw, i) for i in out + into}}


def _name(gw: Any, ieee: str) -> str:
    try:
        d = gw.devices.get(_eui(ieee))
        return getattr(d, "name", None) or ieee
    except Exception:  # noqa: BLE001
        return ieee


async def async_apply(hass: HomeAssistant, todo: dict[str, Any], undo: bool = False) -> dict[str, Any]:
    """Made again on the new device (undo: taken off it again). Returns what was done and what failed."""
    gw = _gateway(hass)
    done: dict[str, Any] = {"groups": [], "out": [], "into": [], "failed": []}
    if gw is None:
        done["failed"].append("ZHA")
        return done
    new = _eui(todo["new_ieee"])
    new_dev = gw.devices.get(new)
    for g in todo.get("groups") or []:
        group = gw.groups.get(g["id"])
        if group is None or new_dev is None:
            done["failed"].append(g["name"])
            continue
        eps = [e for e in getattr(new_dev.device, "endpoints", {}) if e]
        ep = g["endpoint"] if g["endpoint"] in eps else (eps[0] if eps else 1)
        try:
            ref = [_member(new, ep)]
            await (group.async_remove_members(ref) if undo else group.async_add_members(ref))
            done["groups"].append(g["name"])
        except Exception:  # noqa: BLE001
            _LOGGER.debug("ZHA group %s", g["name"], exc_info=True)
            done["failed"].append(g["name"])
    for kind, pairs in (("out", [(new, _eui(t)) for t in todo.get("out") or []]),
                        ("into", [(_eui(s), new) for s in todo.get("into") or []])):
        for src, dst in pairs:
            try:
                await _binding(gw, src, dst, undo)
                done[kind].append(str(dst if kind == "out" else src).lower())
            except Exception:  # noqa: BLE001
                _LOGGER.debug("ZHA binding %s -> %s", src, dst, exc_info=True)
                done["failed"].append(todo.get("names", {}).get(str(dst if kind == "out" else src).lower(), str(src)))
    return done
