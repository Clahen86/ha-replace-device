"""Opening a repair the way the browser does: through Home Assistant's own repairs API (issue #12)."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er, issue_registry as ir
from homeassistant.setup import async_setup_component

from custom_components.replace_device.const import DOMAIN

from .test_replace import NEW_SENSORS, OLD_SENSORS, _device, _setup


def _issue(hass, issue_id: str, key: str, data: dict) -> None:
    ir.async_create_issue(hass, DOMAIN, issue_id, is_fixable=True, severity=ir.IssueSeverity.WARNING,
                          translation_key=key, translation_placeholders={}, data=data)


async def _open(hass, hass_client, issue_id: str):
    assert await async_setup_component(hass, "repairs", {})
    await hass.async_block_till_done()
    client = await hass_client()
    response = await client.post("/api/repairs/issues/fix", json={"handler": DOMAIN, "issue_id": issue_id})
    assert response.status == 200, await response.text()
    return client, await response.json()


async def test_one_dead_device(hass: HomeAssistant, hass_client) -> None:
    old = _device(hass, "zha", "old", "Kitchen", OLD_SENSORS)
    new = _device(hass, "mqtt", "new", "0x01", NEW_SENSORS)
    await _setup(hass)
    _issue(hass, "suggest_x", "suggest", {"new": new.id, "candidates": [old.id]})
    _client, step = await _open(hass, hass_client, "suggest_x")
    assert step["step_id"] == "confirm"


async def test_several_dead_devices(hass: HomeAssistant, hass_client) -> None:
    """Home Assistant hands the first step the issue's id as input: that is not a device that was picked."""
    old = _device(hass, "zha", "old", "Kitchen", OLD_SENSORS)
    other = _device(hass, "zha", "old2", "Hallway", OLD_SENSORS)
    new = _device(hass, "mqtt", "new", "0x01", NEW_SENSORS)
    await _setup(hass)
    _issue(hass, "suggest_x", "suggest_many", {"new": new.id, "candidates": [old.id, other.id]})
    client, step = await _open(hass, hass_client, "suggest_x")
    assert step["step_id"] == "pick"
    url = f"/api/repairs/issues/fix/{step['flow_id']}"
    step = await (await client.post(url, json={"old_device": other.id})).json()
    assert step["step_id"] == "confirm" and step["description_placeholders"]["old"] == "Hallway"
    step = await (await client.post(url, json={"remove_old": True})).json()
    assert step["type"] == "create_entry"
    assert er.async_get(hass).async_get("sensor.hallway_temperature").platform == "mqtt"


async def test_changed_entity_id(hass: HomeAssistant, hass_client, tmp_path) -> None:
    hass.config.config_dir = str(tmp_path)
    er.async_get(hass).async_get_or_create("sensor", "xiaomi", "t1", suggested_object_id="new_temp")
    await _setup(hass)
    _issue(hass, "renamed_x", "renamed", {"old": "sensor.old_temp", "new": "sensor.new_temp", "kind": "renamed"})
    _client, step = await _open(hass, hass_client, "renamed_x")
    assert step["type"] == "menu" and step["menu_options"] == ["fix", "restore"]
