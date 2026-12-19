"""Learned from others: which entity of the old model became which entity of the new model, in other homes.

After a replacement, the pairs that were used are told anonymously - only the models (integration, maker, model) and
each entity's kind as the integration names it (domain, translation key or the integration's own name, device class).
Never entity IDs, names, rooms or values. Only when "send anonymously" is on (the same switch as the error reports).
A pair at least two homes agree on is used first next time somebody replaces the same old model with the same new
one - so a hard match is right the first time, without AI.
"""

from __future__ import annotations

import logging
import os
import re
import time
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
FRESH_S = 24 * 3600
_hints: dict[tuple[str, str], dict[str, str]] = {}
_asked: dict[tuple[str, str], float] = {}


def _norm(text: Any) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(text or "").lower()).strip("_")[:60]


def feature_key(e: Any) -> str:
    """What an entity is, the same in every home: domain | the integration's own name for it | device class."""
    name = getattr(e, "translation_key", None) or _norm(getattr(e, "original_name", None))
    dc = getattr(e, "original_device_class", None) or getattr(e, "device_class", None) or ""
    return f"{getattr(e, 'domain', '')}|{name or ''}|{dc}"[:120]


def model_key(hass: HomeAssistant, device: dr.DeviceEntry | None) -> str | None:
    if device is None or not device.model:
        return None
    entry = hass.config_entries.async_get_entry(device.primary_config_entry) if device.primary_config_entry else None
    return "|".join(_norm(x) for x in (entry.domain if entry else "", device.manufacturer, device.model))[:150]


def _support(hass: HomeAssistant):
    return hass.data.get(f"{DOMAIN}_support")


def hints(hass: HomeAssistant, old: dr.DeviceEntry | None, new: dr.DeviceEntry | None) -> dict[str, str]:
    """Old entity kind -> new entity kind, as other homes paired them (empty when not known)."""
    om, nm = model_key(hass, old), model_key(hass, new)
    return _hints.get((om, nm), {}) if om and nm else {}


async def async_fetch(hass: HomeAssistant, old_id: str, new_id: str) -> None:
    reg = dr.async_get(hass)
    om, nm = model_key(hass, reg.async_get(old_id)), model_key(hass, reg.async_get(new_id))
    s = _support(hass)
    if not om or not nm or om == nm or s is None or not s.share or os.environ.get("PYTEST_CURRENT_TEST"):
        return
    if time.time() - _asked.get((om, nm), 0) < FRESH_S:
        return
    _asked[(om, nm)] = time.time()
    try:
        got = await s._post("/matches", {"install": s.d.get("install"), "old": om, "new": nm}, timeout=10)  # noqa: SLF001
    except Exception:  # noqa: BLE001 - never in the way
        return
    if isinstance(got, dict) and isinstance(got.get("pairs"), dict):
        _hints[(om, nm)] = {str(k)[:120]: str(v)[:120] for k, v in got["pairs"].items()}


def tell(hass: HomeAssistant, plan: Any) -> None:
    """The pairs a replacement used (after it was done), for the next home with the same two models."""
    s = _support(hass)
    om, nm = model_key(hass, plan.old), model_key(hass, plan.new)
    if not om or not nm or om == nm or s is None or not s.share or os.environ.get("PYTEST_CURRENT_TEST"):
        return
    pairs = []
    for o, n in plan.pairs:
        a, b = feature_key(o), feature_key(n)
        if a.split("|")[1] and b.split("|")[1]:  # only entities the integration names itself
            pairs.append([a, b])
    if pairs:
        hass.async_create_background_task(
            s._post("/t", {"kind": "match", "install": s.d.get("install"), "old": om, "new": nm, "pairs": pairs[:60],  # noqa: SLF001
                           "version": s.version()}), f"{DOMAIN} shared match")
