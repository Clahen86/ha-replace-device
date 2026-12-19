"""The API the panel talks to."""

from __future__ import annotations

import time
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar, config_validation as cv, device_registry as dr, entity_registry as er

from .const import DOMAIN
from . import references
from .checks import async_checks
from .groups import match_groups
from .hardware import all_devices, hardware_keys, source, z2m_ieee
from .remembered import remembered
from .replace import Plan, Replacer, _can_take_over, async_plan, async_remove_device, device_name
from .suggest import is_dead
from . import deadrefs, facts
from .hardware import pairs


@callback
def async_setup(hass: HomeAssistant) -> None:
    for command in (
        ws_dead_refs,
        ws_dead_ref_places,
        ws_dead_ref_fix,
        ws_dead_ref_remove,
        ws_dead_ref_ignore,
        ws_orphan_stats,
        ws_migrate_stats,
        ws_stats_overlap,
        ws_delete_stats,
        ws_leftovers,
        ws_remove_leftovers,
        ws_devices,
        ws_hide,
        ws_remove_device,
        ws_plan,
        ws_replace,
        ws_dry_run,
        ws_history,
        ws_reload_again,
        ws_swap_plan,
        ws_swap,
        ws_copy_plan,
        ws_copy,
        ws_undo,
        ws_redo,
        ws_edit_plan,
        ws_edit,
        ws_retranslate,
        ws_tidy,
        ws_mark_done,
        ws_rename_dry_run,
        ws_groups,
        ws_rename,
        ws_migrate_plan,
        ws_migrate,
        ws_migrate_dry_run,
        ws_plan_first_save,
        ws_plan_first_list,
        ws_plan_first_apply,
        ws_plan_first_undo,
        ws_plan_first_remove,
        ws_ghosts,
        ws_successors,
        ws_take_over,
        ws_matter_clean,
        ws_ghost_reconnect,
        ws_ghost_undo,
        ws_verify,
        ws_plan_first_preview,
    ):
        websocket_api.async_register_command(hass, command)


def _replacer(hass: HomeAssistant) -> Replacer | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0].runtime_data if entries else None


def _not_loaded(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")


def _device(hass: HomeAssistant, device: dr.DeviceEntry) -> dict[str, Any]:
    entities = er.async_entries_for_device(er.async_get(hass), device.id)
    area = ar.async_get(hass).async_get_area(device.area_id) if device.area_id else None
    source_key, source_name = source(hass, device)
    dead = is_dead(hass, device.id)
    since = None
    if dead:
        states = [s for e in entities if (s := hass.states.get(e.entity_id))]
        since = min((s.last_changed_timestamp for s in states), default=None)
    return {
        "id": device.id,
        "name": device_name(device),
        "area": area.name if area else None,
        "manufacturer": device.manufacturer,
        "model": device.model or device.model_id,
        "integration": source_key,
        "integration_title": source_name,
        "z2m": z2m_ieee(device) is not None,
        "hardware": sorted(hardware_keys(device)),
        "entities": len(entities),
        "dead": dead,
        "dead_since": since,
        "created": device.created_at.timestamp(),
    }


def _entity(hass: HomeAssistant, entry: er.RegistryEntry) -> dict[str, Any]:
    state = hass.states.get(entry.entity_id)
    return {
        "entity_id": entry.entity_id,
        "name": (state and state.attributes.get("friendly_name")) or entry.name or entry.original_name,
        "domain": entry.domain,
        "device_class": entry.device_class or entry.original_device_class,
        "unit": entry.unit_of_measurement,
        "state": state.state if state else None,
        "icon": entry.icon or entry.original_icon,
    }


def _plan(hass: HomeAssistant, plan: Plan) -> dict[str, Any]:
    return {
        "old": _device(hass, plan.old),
        "new": _device(hass, plan.new),
        "old_entities": [_entity(hass, e) for e in plan.old_entities],
        "new_entities": [_entity(hass, e) for e in plan.new_entities],
        "mapping": plan.mapping,
        "uses_device": plan.uses_device,
        "unsure": plan.unsure,
    }



# Other integrations the user ticked in the test run, changed through their own options flow.
# "yaml": fix the user's own YAML files too (ticked in the test run).
FIX_SCHEMA = {vol.Optional("entries", default=[]): [str], vol.Optional("yaml", default=False): bool}

@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/devices"})
@websocket_api.async_response
async def ws_devices(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """All devices with entities; for the ones without contact, the last battery level and likely replacements."""
    replacer = _replacer(hass)
    hidden = set(replacer.hidden) if replacer else set()
    devices = []
    for d in all_devices(dr.async_get(hass)):
        if d.entry_type is not None:
            continue
        if er.async_entries_for_device(er.async_get(hass), d.id):
            devices.append(_device(hass, d))
        elif names := remembered(hass, d):
            # Lost its entities, but Home Assistant remembers their names: it can still be replaced.
            devices.append(_device(hass, d) | {"remembered": len(names)})
    registry = dr.async_get(hass)
    took_over = _took_over(hass)
    for item in devices:
        item["hidden"] = item["id"] in hidden
        item["moved_to"] = _moved_to(hass, registry.async_get(item["id"]), took_over)
        if not item["dead"]:
            continue
        dead = registry.async_get(item["id"])
        item["battery"] = await _last_battery(hass, item["id"])
        item["twins"] = [
            d["id"]
            for d in devices
            if not d["dead"]
            and d["id"] != item["id"]
            and (other := registry.async_get(d["id"]))
            and other.manufacturer == dead.manufacturer
            and (other.model or other.model_id) == (dead.model or dead.model_id)
            and d["created"] > (item["dead_since"] or 0) - 86400
        ]
    connection.send_result(msg["id"], {"devices": sorted(devices, key=lambda d: d["name"].lower()), "now": time.time()})


async def _last_battery(hass: HomeAssistant, device_id: str) -> float | None:
    """The last battery level a device reported before it lost contact (None if it has no battery or no history)."""
    battery = next(
        (
            e.entity_id
            for e in er.async_entries_for_device(er.async_get(hass), device_id)
            if e.domain == "sensor" and (e.device_class or e.original_device_class) == "battery"
        ),
        None,
    )
    if battery is None or "recorder" not in hass.config.components:
        return None
    from homeassistant.components.recorder import get_instance, history

    try:
        states = await get_instance(hass).async_add_executor_job(history.get_last_state_changes, hass, 5, battery)
    except Exception:  # noqa: BLE001 - no history is no answer, not an error
        return None
    # Newest first: the last number before it went unavailable.
    for state in reversed(states.get(battery, [])):
        try:
            return float(state.state)
        except ValueError:
            continue
    return None


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/remove_device", vol.Required("device"): str})
@websocket_api.async_response
async def ws_remove_device(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove a leftover of a device that was already replaced, the way its integration does it."""
    removed = await async_remove_device(hass, msg["device"])
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/hide", vol.Required("device"): str, vol.Required("hidden"): bool}
)
@callback
def ws_hide(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Keep a device that is only switched off (a bulb on a wall switch) out of the list."""
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    replacer.set_hidden(msg["device"], msg["hidden"])
    connection.send_result(msg["id"], {"ok": True})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/plan",
        vol.Required("old"): str,
        vol.Required("new"): str,
        vol.Optional("mapping"): {str: vol.Any(str, None)},
    }
)
@websocket_api.async_response
async def ws_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    from . import shared

    await shared.async_fetch(hass, msg["old"], msg["new"])  # what other homes paired for these two models
    plan = async_plan(hass, msg["old"], msg["new"], msg.get("mapping"))
    if plan is None:
        connection.send_error(msg["id"], "unknown_device", "Pick two different devices that exist")
        return
    replacer = _replacer(hass)
    if replacer:
        replacer.ai_error = None
    # The AI only fills gaps in a fresh plan; a mapping the user edited is left alone.
    filled = await replacer.async_fill_with_ai(plan) if replacer and "mapping" not in msg else []
    connection.send_result(
        msg["id"],
        _plan(hass, plan)
        | {
            "ai": filled,
            "ai_enabled": bool(replacer and replacer.ai_entity),
            "ai_error": replacer.ai_error if replacer else None,
            "checks": await async_checks(hass, plan),
        },
    )


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/replace",
        vol.Optional("fix", default={}): FIX_SCHEMA,
        vol.Required("old"): str,
        vol.Required("new"): str,
        vol.Required("mapping"): {str: vol.Any(str, None)},
        vol.Optional("remove_old", default=True): bool,
        vol.Optional("rename_z2m", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_replace(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    plan = async_plan(hass, msg["old"], msg["new"], msg["mapping"])
    replacer = _replacer(hass)
    picked = [v for v in msg["mapping"].values() if v]
    if plan is None or replacer is None or len(picked) != len(set(picked)):
        connection.send_error(msg["id"], "invalid", "Not a valid replacement")
        return
    result = await replacer.async_replace(plan, msg["remove_old"], msg["rename_z2m"], picked=msg["fix"])
    if isinstance(result, dict) and not result.get("error"):
        from . import shared

        shared.tell(hass, plan)  # the pairs used, anonymously, for the next home with the same two models
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/dry_run",
        vol.Required("old"): str,
        vol.Required("new"): str,
        vol.Required("mapping"): {str: vol.Any(str, None)},
        vol.Optional("remove_old", default=True): bool,
        vol.Optional("rename_z2m", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_dry_run(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What "Replace now" would do, without doing it."""
    plan = async_plan(hass, msg["old"], msg["new"], msg["mapping"])
    replacer = _replacer(hass)
    if plan is None or replacer is None:
        connection.send_error(msg["id"], "invalid", "Not a valid replacement")
        return
    connection.send_result(msg["id"], await replacer.async_dry_run(plan, msg["remove_old"], msg["rename_z2m"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/history"})
@callback
def ws_history(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    history = [
        {k: r[k] for k in ("id", "at", "old_device", "new_device", "undone")}
        | {
            "moved": len(r["entities"]),
            "batch": r.get("batch"),
            "unresolved": r.get("triggers", {}).get("unresolved", []),
            "kind": r.get("kind", "replace"),
            "action": r.get("action"),
            "renamed": len(r.get("renamed") or []),
            "swapped": len(r.get("pairs") or []) if r.get("kind") == "swap" else 0,
            "copied": [c["name"] for c in r.get("created") or []],
            "done": bool(r.get("done")),
            # What is still open, so the list can show it first.
            "todo": {
                "buttons": len(r.get("triggers", {}).get("unresolved", [])),
                "ids": len(replacer.tidy_plan(r["id"]) or []),
            }
            if replacer and not r["undone"] and r.get("kind") not in ("rename", "follow", "swap", "copy") and not r.get("done")
            else {},
        }
        for r in (replacer.history if replacer else [])
    ]
    connection.send_result(
        msg["id"], {"history": list(reversed(history)), "reload_failed": replacer.reload_failed if replacer else {}}
    )


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/reload_again"})
@websocket_api.async_response
async def ws_reload_again(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """ "Try again" after the user fixed what stopped the reload."""
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    await replacer.async_reload(set(replacer.reload_failed))
    connection.send_result(msg["id"], {"reload_failed": replacer.reload_failed})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/retranslate", vol.Required("record"): str})
@websocket_api.async_response
async def ws_retranslate(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    result = await replacer.async_retranslate(msg["record"]) if replacer else None
    if result is None:
        connection.send_error(msg["id"], "not_found", "Nothing to check")
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/mark_done", vol.Required("record"): str, vol.Optional("done", default=True): bool}
)
@callback
def ws_mark_done(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The user has checked what was left; it moves to the done ones."""
    replacer = _replacer(hass)
    if replacer is None or not replacer.set_done(msg["record"], msg["done"]):
        connection.send_error(msg["id"], "not_found", "No such replacement")
        return
    connection.send_result(msg["id"], {})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/groups"})
@callback
def ws_groups(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Groups without a device of their own (light groups and other Group helpers, ZHA groups) - to rename."""
    from .groups import entity_name, renamable_groups

    areas = ar.async_get(hass)
    groups = []
    for e in renamable_groups(hass):
        area = areas.async_get_area(e.area_id) if e.area_id else None
        groups.append({"id": e.entity_id, "name": entity_name(hass, e), "area": area.name if area else None,
                       "domain": e.domain, "integration": e.platform, "group": True})
    connection.send_result(msg["id"], {"groups": sorted(groups, key=lambda g: g["name"].lower())})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/rename_dry_run", vol.Required("device"): str, vol.Required("name"): str}
)
@websocket_api.async_response
async def ws_rename_dry_run(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What renaming a device would change."""
    replacer = _replacer(hass)
    result = await replacer.async_rename_dry_run(msg["device"], msg["name"]) if replacer else None
    if result is None:
        connection.send_error(msg["id"], "invalid", "Pick a device and a name")
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/rename",
        vol.Required("device"): str,
        vol.Required("name"): str,
        vol.Optional("fix", default={}): FIX_SCHEMA,
    }
)
@websocket_api.async_response
async def ws_rename(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Rename a device, its entity ids and everything that uses them."""
    replacer = _replacer(hass)
    result = await replacer.async_rename(msg["device"], msg["name"], msg["fix"]) if replacer else None
    if result is None:
        connection.send_error(msg["id"], "invalid", "Pick a device and a name")
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/tidy", vol.Required("record"): str, vol.Optional("apply", default=False): bool}
)
@websocket_api.async_response
async def ws_tidy(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Entity ids of the new device's own entities after the device's name: what would change, or do it."""
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_found", "Nothing to tidy")
        return
    result = await replacer.async_tidy_record(msg["record"]) if msg["apply"] else replacer.tidy_plan(msg["record"])
    if result is None:
        connection.send_error(msg["id"], "not_found", "Nothing to tidy")
        return
    connection.send_result(msg["id"], {"changes": result})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/edit_plan", vol.Required("record"): str})
@callback
def ws_edit_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    plan = replacer.edit_plan(msg["record"]) if replacer else None
    if plan is None:
        connection.send_error(msg["id"], "not_found", "Nothing to change")
        return
    connection.send_result(msg["id"], plan)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/edit",
        vol.Required("record"): str,
        vol.Required("mapping"): {str: vol.Any(str, None)},
    }
)
@websocket_api.async_response
async def ws_edit(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None or not await replacer.async_edit(msg["record"], msg["mapping"]):
        connection.send_error(msg["id"], "invalid", "Not a valid change")
        return
    connection.send_result(msg["id"], {"ok": True})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/redo", vol.Exclusive("record", "what"): str, vol.Exclusive("batch", "what"): str}
)
@websocket_api.async_response
async def ws_redo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_found", "Nothing to do again")
        return
    if "batch" in msg:
        count = await replacer.async_redo_batch(msg["batch"])
    else:
        count = int(await replacer.async_redo(msg.get("record", "")))
    if not count:
        connection.send_error(msg["id"], "not_found", "Nothing to do again")
        return
    connection.send_result(msg["id"], {"redone": count})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/undo", vol.Exclusive("record", "what"): str, vol.Exclusive("batch", "what"): str}
)
@websocket_api.async_response
async def ws_undo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_found", "Nothing to undo")
        return
    if "batch" in msg:
        count = await replacer.async_undo_batch(msg["batch"])
    else:
        count = int(await replacer.async_undo(msg.get("record", "")))
    if not count:
        connection.send_error(msg["id"], "not_found", "Nothing to undo")
        return
    connection.send_result(msg["id"], {"undone": count})


def _took_over(hass: HomeAssistant) -> dict[str, dr.DeviceEntry]:
    """Hardware key -> new device of every replacement that is still in force."""
    replacer = _replacer(hass)
    registry = dr.async_get(hass)
    keys: dict[str, dr.DeviceEntry] = {}
    for record in replacer.history if replacer else []:
        if record["undone"] or record.get("kind") in ("rename", "follow", "swap", "copy"):
            continue
        if not (new := registry.async_get(record["new_device"].get("id") or "")):
            continue
        for key in hardware_keys(new):
            keys[key] = new
    return keys


def _moved_to(hass: HomeAssistant, device: dr.DeviceEntry, took_over: dict[str, dr.DeviceEntry]) -> str | None:
    """The name of the device this one was already replaced by, if it is the same hardware (a leftover)."""
    for key in hardware_keys(device):
        if (new := took_over.get(key)) is not None and new.id != device.id:
            return device_name(new) + f" ({source(hass, new)[1]})"
    return None


def _by_key(devices: list[dr.DeviceEntry]) -> dict[str, list[dr.DeviceEntry]]:
    index: dict[str, list[dr.DeviceEntry]] = {}
    for device in devices:
        for key in hardware_keys(device):
            index.setdefault(key, []).append(device)
    return index


def _devices_from(hass: HomeAssistant, key: str) -> list[dr.DeviceEntry]:
    entities = er.async_get(hass)
    return [
        d
        for d in all_devices(dr.async_get(hass))
        if d.entry_type is None
        and source(hass, d)[0] == key
        and (d.model or "").lower() != "group"
        and not any(str(v).startswith("zigbee2mqtt_bridge_") for _, v in pairs(d.identifiers))
        and er.async_entries_for_device(entities, d.id)
    ]


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/migrate_plan", vol.Required("source"): str, vol.Required("target"): str}
)
@websocket_api.async_response
async def ws_migrate_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Every device of one integration paired with the same physical device in another, and their Zigbee groups."""
    dashboards = await references.async_dashboards(hass)
    source_devices = _devices_from(hass, msg["source"])
    sources, targets = _by_key(source_devices), _by_key(_devices_from(hass, msg["target"]))
    pairs, missing, used, leftovers = [], [], set(), []
    took_over = _took_over(hass)
    for old in source_devices:
        if moved := _moved_to(hass, old, took_over):
            leftovers.append(_device(hass, old) | {"moved_to": moved})
            continue
        # Only keys that point at exactly one device on each side: Shelly channels share their MAC, for one.
        keys = [k for k in sorted(hardware_keys(old)) if len(sources.get(k, [])) == 1 and len(targets.get(k, [])) == 1]
        new = next((targets[k][0] for k in keys if targets[k][0].id not in used), None)
        if new is None:
            missing.append(_device(hass, old))
            continue
        used.add(new.id)
        plan = async_plan(hass, old.id, new.id)
        checks = await async_checks(hass, plan, dashboards) if plan else {}
        pairs.append(
            {
                "old": _device(hass, old),
                "new": _device(hass, new),
                "by": next(k for k in keys if targets[k][0].id == new.id).split(":")[0],
                "matched": len(plan.pairs) if plan else 0,
                "total": len(plan.old_entities) if plan else 0,
                "checks": checks,
            }
        )
    groups = [
        {"name": name, "old": old.entity_id, "new": new.entity_id}
        for name, old, new in match_groups(hass, msg["source"], msg["target"])
    ]
    connection.send_result(msg["id"], {"pairs": pairs, "missing": missing, "groups": groups, "leftovers": leftovers})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/migrate_dry_run",
        vol.Required("pairs"): [{vol.Required("old"): str, vol.Required("new"): str}],
        vol.Optional("remove_old", default=True): bool,
        vol.Optional("rename_z2m", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_migrate_dry_run(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """What "Move" would do for each device, without doing it."""
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    plans = [p for pair in msg["pairs"] if (p := async_plan(hass, pair["old"], pair["new"])) is not None]
    replacer.ai_error = None
    await replacer.async_fill_many(plans)
    devices = []
    for plan in plans:
        await replacer.async_fill_with_ai(plan)
        devices.append(
            {"name": device_name(plan.old)} | await replacer.async_dry_run(plan, msg["remove_old"], msg["rename_z2m"])
        )
    connection.send_result(msg["id"], {"devices": devices, "ai_error": replacer.ai_error})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/migrate",
        vol.Optional("fix", default={}): FIX_SCHEMA,
        vol.Required("pairs"): [{vol.Required("old"): str, vol.Required("new"): str}],
        vol.Optional("groups", default=[]): [
            {vol.Required("name"): str, vol.Required("old"): str, vol.Required("new"): str}
        ],
        vol.Optional("remove_old", default=True): bool,
        vol.Optional("rename_z2m", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_migrate(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Replace many devices in one go; automations and scripts are reloaded once at the end."""
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    targets = [p["new"] for p in msg["pairs"]] + [g["new"] for g in msg["groups"]]
    if len(targets) != len(set(targets)):
        connection.send_error(msg["id"], "invalid", "One new device can only take over one old device")
        return
    batch = str(int(time.time() * 1000))
    done, failed, moved, reload, unresolved, translated = [], [], 0, set(), [], 0
    integrations: list[str] = []
    hand_files: list[dict[str, Any]] = []
    fixed_all: dict[str, list[str]] = {"entries": [], "failed": []}
    own_all: dict[str, Any] = {"files": [], "esphome": [], "failed": [], "restart": False}
    settings, binds = 0, 0
    plans = {pair["old"]: async_plan(hass, pair["old"], pair["new"]) for pair in msg["pairs"]}
    # One AI call for every device that needs help, not one per device.
    replacer.ai_error = None
    await replacer.async_fill_many([p for p in plans.values() if p is not None])
    ai_error = replacer.ai_error
    try:
        for pair in msg["pairs"]:
            plan = plans[pair["old"]]
            if plan is None:
                failed.append(pair["old"])
                continue
            await replacer.async_fill_with_ai(plan)
            try:
                result = await replacer.async_replace(
                    plan, msg["remove_old"], msg["rename_z2m"], reload=False, batch=batch, picked=msg["fix"]
                )
            except HomeAssistantError:  # out of date since the test run: left as it is, the others go on
                failed.append(pair["old"])
                continue
            done.append(result["id"])
            moved += result["moved"]
            reload.update(result["changed"])
            unresolved += result["triggers"]["unresolved"]
            ai_error = ai_error or result["triggers"].get("ai_error")
            translated += len(result["triggers"]["translated"])
            # What the user changes by hand, and what was changed after their tick, for all devices together.
            integrations += [t for t in result["integrations"] if t not in integrations]
            hand_files += result["hand_files"]
            if fixed := result.get("fixed"):
                for key in ("entries", "failed"):
                    fixed_all[key] += [t for t in fixed[key] if t not in fixed_all[key]]
            if own := result.get("own_yaml"):
                for key in ("files", "esphome", "failed"):
                    own_all[key] += [f for f in own[key] if f not in own_all[key]]
                own_all["restart"] = own_all["restart"] or own["restart"]
            settings += len((result.get("settings") or {}).get("copied") or [])
            binds += len((result.get("z2m") or {}).get("binds") or [])
        entities = er.async_get(hass)
        for group in msg["groups"]:
            old, new = entities.async_get(group["old"]), entities.async_get(group["new"])
            if old is None or new is None or not _can_take_over(hass, entities, old, new, {old.entity_id}):
                failed.append(group["old"])
                continue
            result = await replacer.async_replace_entity(group["name"], old, new, batch=batch, reload=False)
            done.append(result["id"])
            moved += 1
            reload.update(result["changed"])
    finally:
        # Whatever was done is reloaded, also when one device stopped the rest.
        await replacer.async_reload(reload)
    connection.send_result(
        msg["id"],
        {
            "devices": len(done),
            "moved": moved,
            "failed": failed,
            "batch": batch,
            "unresolved": unresolved,
            "translated": translated,
            "ai_error": ai_error,
            "integrations": integrations,
            "packages": sorted({f["file"] for f in hand_files}),
            "hand_files": hand_files,
            "fixed": fixed_all if fixed_all["entries"] or fixed_all["failed"] else None,
            "own_yaml": own_all if own_all["files"] or own_all["failed"] else None,
            "settings_copied": settings,
            "binds": binds,
        },
    )


# ---------- dead references (deadrefs.py) ----------


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/dead_refs"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_dead_refs(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Entity IDs that automations, scripts, scenes and dashboards use, but that are gone - with suggestions."""
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    # What Replace Device itself moved (replacements, renames, followed IDs) is a fact, not a guess.
    known: dict[str, str] = {}
    for record in replacer.history:
        if record.get("undone"):
            continue
        known.update({k: v for k, v in (record.get("ids") or {}).items() if isinstance(v, str)})
        if record.get("kind") == "follow" and record.get("action") == "fix":
            known[record["old_device"]["name"]] = record["new_device"]["name"]
    connection.send_result(msg["id"], {"refs": await deadrefs.async_scan(hass, replacer.ignored_refs, known)})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/dead_ref_places", vol.Required("old"): str, vol.Required("new"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_dead_ref_places(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Everywhere the dead ID is used: what is fixed, and lines in the user's own files to change by hand."""
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await replacer.async_follow_places(msg["old"], msg["new"]))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/dead_ref_fix",
        vol.Required("pairs"): [{vol.Required("old"): str, vol.Required("new"): str}],
        vol.Optional("remove_old", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_dead_ref_fix(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Move dead references to their replacements (each can be undone in the history)."""
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    done, removed = [], []
    for pair in msg["pairs"]:
        if await replacer.async_follow(pair["old"], pair["new"], "fix"):
            done.append(pair["old"])
            if msg["remove_old"] and deadrefs.async_remove_orphan(hass, pair["old"]):
                removed.append(pair["old"])
    connection.send_result(msg["id"], {"done": done, "removed": removed})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/dead_ref_remove", vol.Required("entity_id"): str})
@websocket_api.require_admin
@callback
def ws_dead_ref_remove(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Remove a forgotten entity that nothing provides any more."""
    connection.send_result(msg["id"], {"removed": deadrefs.async_remove_orphan(hass, msg["entity_id"])})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/dead_ref_ignore", vol.Required("entity_id"): str, vol.Required("ignored"): bool}
)
@websocket_api.require_admin
@callback
def ws_dead_ref_ignore(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    replacer.set_ignored_ref(msg["entity_id"], msg["ignored"])
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/leftovers"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_leftovers(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Devices and entities that are surely gone (not just switched off), each with the reason."""
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    settled = time.monotonic() - replacer.started > 600
    connection.send_result(msg["id"], {"leftovers": await facts.async_leftovers(hass, settled), "settled": settled})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/remove_leftovers",
        vol.Required("items"): [{vol.Required("kind"): vol.In(["device", "entity"]), vol.Required("id"): str}],
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_remove_leftovers(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Remove leftovers - each is checked again first, so only what is still surely gone goes."""
    replacer = _replacer(hass)
    if replacer is None:
        return _not_loaded(connection, msg)
    settled = time.monotonic() - replacer.started > 600
    connection.send_result(msg["id"], {"removed": await facts.async_remove_leftovers(hass, msg["items"], settled)})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/orphan_stats"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_orphan_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Long-term statistics left behind by deleted entities, with the best entities to give them to."""
    from . import stats

    connection.send_result(msg["id"], {"orphans": await stats.async_orphans(hass)})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/stats_overlap", vol.Required("old"): str, vol.Required("new"): cv.entity_id}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_stats_overlap(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Two meters that both counted the same hours: the hours to choose the switch-over from."""
    from . import stats

    try:
        connection.send_result(msg["id"], await stats.async_overlap(hass, msg["old"], msg["new"]))
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/migrate_stats", vol.Required("old"): str, vol.Required("new"): cv.entity_id,
     vol.Optional("cutover"): vol.Coerce(float)}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_migrate_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Give a deleted entity's statistics to a new one."""
    from . import stats

    try:
        result = await stats.async_migrate(hass, msg["old"], msg["new"], msg.get("cutover"))
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/delete_stats", vol.Required("old"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_delete_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Remove statistics left behind by a deleted entity."""
    from . import stats

    try:
        await stats.async_delete(hass, msg["old"])
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
        return
    connection.send_result(msg["id"], {"deleted": True})


# ---------- swap two devices, copy one's setup (swapcopy.py) ----------


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/swap_plan", vol.Required("a"): str, vol.Required("b"): str})
@callback
def ws_swap_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    from . import swapcopy

    plan = swapcopy.swap_plan(hass, msg["a"], msg["b"])
    if plan is None:
        connection.send_error(msg["id"], "unknown_device", "Pick two different devices that exist")
        return
    connection.send_result(msg["id"], plan)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/swap", vol.Required("a"): str, vol.Required("b"): str})
@websocket_api.async_response
async def ws_swap(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    connection.send_result(msg["id"], await replacer.async_swap(msg["a"], msg["b"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/copy_plan", vol.Required("src"): str, vol.Required("dst"): str})
@websocket_api.async_response
async def ws_copy_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    from . import swapcopy

    plan = await swapcopy.copy_plan(hass, msg["src"], msg["dst"])
    if plan is None:
        connection.send_error(msg["id"], "unknown_device", "Pick two different devices that exist")
        return
    connection.send_result(msg["id"], plan)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/copy", vol.Required("src"): str, vol.Required("dst"): str, vol.Required("keys"): [str]}
)
@websocket_api.async_response
async def ws_copy(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    if replacer is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    connection.send_result(msg["id"], await replacer.async_copy(msg["src"], msg["dst"], msg["keys"]))


# ---------- plan first: devices written down before they are reset (plan_first.py) ----------

def _plan_first(hass: HomeAssistant):
    r = _replacer(hass)
    return getattr(r, "plan_first", None) if r else None


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/plan_first_save", vol.Required("devices"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_save(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Write the chosen devices down, while they are still there."""
    if (p := _plan_first(hass)) is None:
        return _not_loaded(connection, msg)
    n = await p.async_save(msg["devices"])
    connection.send_result(msg["id"], {"saved": n, "items": p.status()})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/plan_first_list"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_list(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Every written-down device: waiting, ready (with the new device), still there, or moved."""
    p = _plan_first(hass)
    connection.send_result(msg["id"], {"items": p.status() if p else []})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/plan_first_apply", vol.Required("plan_id"): str, vol.Required("new"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_apply(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The written-down device's names, IDs and place given to the new device."""
    if (p := _plan_first(hass)) is None:
        return _not_loaded(connection, msg)
    try:
        res = await p.async_apply(_replacer(hass), msg["plan_id"], msg["new"])
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
        return
    connection.send_result(msg["id"], res | {"items": p.status()})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/plan_first_undo", vol.Required("plan_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_undo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (p := _plan_first(hass)) is None:
        return _not_loaded(connection, msg)
    ok = await p.async_undo(_replacer(hass), msg["plan_id"])
    connection.send_result(msg["id"], {"undone": ok, "items": p.status()})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/plan_first_remove", vol.Required("plan_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_remove(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (p := _plan_first(hass)) is None:
        return _not_loaded(connection, msg)
    p.remove(msg["plan_id"])
    connection.send_result(msg["id"], {"items": p.status()})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/successors"})
@callback
def ws_successors(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A device paired again with new entities beside its dead ones (successors.py)."""
    from . import successors

    connection.send_result(msg["id"], {"items": successors.find(hass), "devices": successors.by_device(hass),
                                       "matter": successors.matter_dead(hass)})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/take_over", vol.Optional("old"): str, vol.Optional("new"): str,
                                  vol.Optional("device_id"): str})
@callback
def ws_take_over(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    from . import successors

    try:
        if msg.get("device_id"):
            connection.send_result(msg["id"], successors.take_over_device(hass, msg["device_id"]))
            return
        connection.send_result(msg["id"], successors.take_over(hass, msg["old"], msg["new"]))
    except ValueError as err:
        connection.send_error(msg["id"], "invalid", str(err))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/matter_clean", vol.Required("device_id"): str})
@websocket_api.async_response
async def ws_matter_clean(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Old Matter pairings off one device (successors.async_matter_clean)."""
    from . import successors

    try:
        connection.send_result(msg["id"], await successors.async_matter_clean(hass, msg["device_id"]))
    except ValueError as err:
        connection.send_error(msg["id"], "invalid", str(err))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ghosts"})
@websocket_api.async_response
async def ws_ghosts(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Devices already deleted that automations and scripts still use (ghosts.py)."""
    from . import ghosts

    replacer = _replacer(hass)
    undo = [{"index": i, "uses": u.get("gone")} for i, u in enumerate(getattr(getattr(replacer, "ghosts", None), "undo", None) or [])]
    connection.send_result(msg["id"], {"ghosts": await ghosts.async_scan(hass), "undo": undo})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ghost_reconnect", vol.Required("gone"): str,
                                  vol.Required("new"): str, vol.Optional("apply", default=False): bool})
@websocket_api.async_response
async def ws_ghost_reconnect(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Point a deleted device's uses at a new device: a preview, or with apply the change (with undo)."""
    replacer = _replacer(hass)
    if replacer is None or getattr(replacer, "ghosts", None) is None:
        connection.send_error(msg["id"], "not_loaded", "Replace Device is not set up")
        return
    connection.send_result(msg["id"], await replacer.ghosts.async_reconnect(msg["gone"], msg["new"], msg["apply"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ghost_undo", vol.Required("index"): int})
@websocket_api.async_response
async def ws_ghost_undo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    replacer = _replacer(hass)
    ok = bool(replacer and getattr(replacer, "ghosts", None) and await replacer.ghosts.async_undo(msg["index"]))
    connection.send_result(msg["id"], {"undone": ok})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/verify", vol.Required("record"): str})
@websocket_api.async_response
async def ws_verify(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """After a replacement: has each of the new device's entities reported since? (the done screen's proof)"""
    replacer = _replacer(hass)
    rec = next((r for r in (replacer.history if replacer else []) if r.get("id") == msg["record"]), None)
    dev_id = ((rec or {}).get("new_device") or {}).get("id")
    if not rec or not dev_id:
        connection.send_result(msg["id"], {"entities": [], "found": False})
        return
    at = float(rec.get("at") or 0)
    out = []
    for e in er.async_entries_for_device(er.async_get(hass), dev_id):
        st = hass.states.get(e.entity_id)
        fresh = bool(st and st.state not in ("unavailable", "unknown") and st.last_reported.timestamp() >= at)
        out.append({"entity_id": e.entity_id, "state": st.state if st else None, "reported": fresh,
                    "name": e.name or e.original_name or e.entity_id})
    connection.send_result(msg["id"], {"found": True, "entities": out, "all": all(x["reported"] for x in out) if out else False,
                                       "undone": bool(rec.get("undone"))})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/plan_first_preview", vol.Required("plan_id"): str, vol.Required("new"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_plan_first_preview(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What moving a written-down device to the new one would do - shown before it is done."""
    if (p := _plan_first(hass)) is None:
        return _not_loaded(connection, msg)
    try:
        res = await p.async_preview(_replacer(hass), msg["plan_id"], msg["new"])
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
        return
    connection.send_result(msg["id"], res)
