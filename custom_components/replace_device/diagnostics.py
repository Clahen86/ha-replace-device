"""Diagnostics download (Settings → Devices & services → Replace Device → ⋮ → Download diagnostics): what it has done
and what went wrong, with names and ids taken out - to attach to an issue without sharing your home."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import DOMAIN


def _record(r: dict[str, Any]) -> dict[str, Any]:
    """One replacement, as counts and kinds only - no device, entity or area names."""
    out: dict[str, Any] = {"at": r.get("at"), "undone": bool(r.get("undone")), "running": bool(r.get("running"))}
    for k, v in r.items():
        if isinstance(v, (list, dict)) and k not in ("old", "new"):
            out[f"{k}_count"] = len(v)
    for k in ("old_domain", "new_domain", "kind", "mode"):
        if isinstance(r.get(k), str):
            out[k] = r[k]
    return out


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    from homeassistant.loader import async_get_integration

    replacer = getattr(entry, "runtime_data", None)
    history = list(getattr(replacer, "history", None) or [])
    support = getattr(replacer, "support", None)
    return {
        "version": str((await async_get_integration(hass, DOMAIN)).version),
        "ha_version": hass.config.as_dict().get("version"),
        "language": hass.config.language,
        "options": {k: ("set" if v else "not set") for k, v in entry.options.items()},
        "replacements": [_record(r) for r in history[-20:]],
        "recent_errors": list(getattr(support, "recent_errors", None) or []),
    }
