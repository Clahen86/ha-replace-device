"""The diagnostics download: counts and kinds, never names or ids."""

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant

from custom_components.replace_device.const import DOMAIN
from custom_components.replace_device.diagnostics import async_get_config_entry_diagnostics


async def test_diagnostics_without_names(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={}, options={"ai_task": "ai_task.my_gemini"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    entry.runtime_data.history.append({"id": "x", "at": 1, "undone": False, "old": "Kitchen sensor", "new": "Kitchen sensor 2",
                                       "renamed": [["sensor.kitchen", "sensor.kitchen_2"]]})
    d = await async_get_config_entry_diagnostics(hass, entry)
    text = str(d)
    assert "Kitchen" not in text and "sensor.kitchen" not in text and "my_gemini" not in text
    assert d["replacements"][-1]["renamed_count"] == 1 and d["options"]["ai_task"] == "set"


async def test_verify_says_which_entities_reported(hass: HomeAssistant, hass_ws_client) -> None:
    from homeassistant.helpers import device_registry as dr, entity_registry as er

    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    other = MockConfigEntry(domain="zha")
    other.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=other.entry_id, identifiers={("zha", "n")}, name="New")
    a = er.async_get(hass).async_get_or_create("sensor", "zha", "a", device_id=dev.id)
    b = er.async_get(hass).async_get_or_create("sensor", "zha", "b", device_id=dev.id)
    entry.runtime_data.history.append({"id": "r1", "at": 0, "new_device": {"id": dev.id}})
    hass.states.async_set(a.entity_id, "21.5")
    hass.states.async_set(b.entity_id, "unavailable")
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/verify", "record": "r1"})
    res = (await client.receive_json())["result"]
    got = {e["entity_id"]: e["reported"] for e in res["entities"]}
    assert got == {a.entity_id: True, b.entity_id: False} and res["all"] is False


async def test_new_install_sends_no_error_reports_until_yes(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    sup = entry.runtime_data.support
    assert sup.share is False
    await sup.set_share(True)
    assert sup.share is True
