"""Replace Device: a new device takes over a dead one's names, entity IDs, area and history."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, issue_registry as ir
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from . import suggest, watch, websocket
from .const import CONF_AI, DOMAIN
from .replace import Replacer

type ReplaceDeviceConfigEntry = ConfigEntry[Replacer]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PANEL = "replace-device"
_STATIC = "/replace_device_static"
_TITLES = {
    "da": "Udskift enhed",
    "de": "Gerät ersetzen",
    "sv": "Byt enhet",
    "nb": "Bytt enhet",
    "nl": "Apparaat vervangen",
}


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    websocket.async_setup(hass)
    # Files under a new address for every change (newest file time), so a browser never mixes old and new files.
    folder = Path(__file__).parent / "frontend"
    stamp = await hass.async_add_executor_job(lambda: int(max(p.stat().st_mtime for p in folder.glob("*.js"))))
    hass.data[f"{DOMAIN}_static"] = base = f"{_STATIC}/{stamp}"
    await hass.http.async_register_static_paths([StaticPathConfig(base, str(folder), cache_headers=False)])
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ReplaceDeviceConfigEntry) -> bool:
    replacer = Replacer(hass)
    replacer.ai_entity = entry.options.get(CONF_AI)
    await replacer.async_load()
    from .plan_first import PlanFirst

    replacer.plan_first = PlanFirst(hass)  # devices written down before they are reset (plan_first.py)
    await replacer.plan_first.async_load()
    entry.runtime_data = replacer
    entry.async_on_unload(replacer.plan_first.async_start())  # a passport for every device (plan_first.py)
    entry.async_on_unload(suggest.async_watch(hass))
    entry.async_on_unload(watch.async_watch(hass, replacer))
    entry.async_on_unload(replacer.async_stop)
    entry.async_on_unload(entry.add_update_listener(_options_changed))
    from .setup import setup_info
    from .support import Support

    support = Support(hass, DOMAIN, "replace-device", _TITLES.get(hass.config.language.split("-")[0], "Replace device"),
                      summary=lambda: {"replacements": len(replacer.history), "ai": bool(replacer.ai_entity)},
                      setup=lambda: setup_info(replacer), share_default=False)  # new installs: reports only after a yes
    await support.async_setup()
    replacer.support = support  # (the diagnostics download shows its recent errors)
    from .ghosts import Ghosts

    replacer.ghosts = Ghosts(hass, replacer)  # devices already deleted that automations still use
    await replacer.ghosts.async_load()
    entry.async_on_unload(support.unload)
    version = (await async_get_integration(hass, DOMAIN)).version
    # Also the file's time, so the browser fetches the panel again after a fix without a new version.
    panel = Path(__file__).parent / "frontend" / "panel.js"
    version = f"{version}-{int(await hass.async_add_executor_job(lambda: panel.stat().st_mtime))}"
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL,
        webcomponent_name="replace-device-panel",
        sidebar_title=_TITLES.get(hass.config.language.split("-")[0], "Replace device"),
        sidebar_icon="mdi:swap-horizontal-circle-outline",
        module_url=f"{hass.data[f'{DOMAIN}_static']}/panel.js?v={version}",
        require_admin=True,
    )
    return True


async def _options_changed(hass: HomeAssistant, entry: ReplaceDeviceConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ReplaceDeviceConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ReplaceDeviceConfigEntry) -> None:
    for domain, issue_id in list(ir.async_get(hass).issues):
        if domain == DOMAIN:
            ir.async_delete_issue(hass, DOMAIN, issue_id)
