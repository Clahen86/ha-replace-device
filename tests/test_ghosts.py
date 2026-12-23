"""A device deleted before Replace Device was installed, still used by an automation: found, pointed at a new device
(its device id and the trigger's entity registry id), and put back by undo."""

import os

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.replace_device.const import DOMAIN

GONE = "a" * 32
OLD_ENT = "b" * 32
AUTO = f"""- id: '1'
  alias: Hall light on motion
  triggers:
  - type: motion
    device_id: {GONE}
    entity_id: {OLD_ENT}
    domain: binary_sensor
    trigger: device
  actions:
  - action: light.turn_on
    target:
      entity_id: light.hall
"""


async def test_find_point_and_undo(hass: HomeAssistant, hass_ws_client) -> None:
    path = hass.config.path("automations.yaml")
    await hass.async_add_executor_job(lambda: open(path, "w").write(AUTO))
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    zha = MockConfigEntry(domain="zha")
    zha.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=zha.entry_id, identifiers={("zha", "new")}, name="New motion")
    ents = er.async_get(hass)
    motion = ents.async_get_or_create("binary_sensor", "zha", "m1", device_id=dev.id, original_device_class="motion")
    ents.async_get_or_create("binary_sensor", "zha", "t1", device_id=dev.id, original_device_class="tamper")
    ents.async_get_or_create("sensor", "zha", "b1", device_id=dev.id, original_device_class="battery")

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ghosts"})
    res = (await client.receive_json())["result"]
    assert res["ghosts"][0]["device_id"] == GONE and res["ghosts"][0]["uses"][0]["name"] == "Hall light on motion"

    await client.send_json_auto_id({"type": f"{DOMAIN}/ghost_reconnect", "gone": GONE, "new": dev.id})
    pre = (await client.receive_json())["result"]
    assert pre["matched"] == 1 and pre["left"] == []
    await client.send_json_auto_id({"type": f"{DOMAIN}/ghost_reconnect", "gone": GONE, "new": dev.id, "apply": True})
    done = (await client.receive_json())["result"]
    text = await hass.async_add_executor_job(lambda: open(path).read())
    assert dev.id in text and motion.id in text and GONE not in text and OLD_ENT not in text

    await client.send_json_auto_id({"type": f"{DOMAIN}/ghost_undo", "index": done["undo"]})
    assert (await client.receive_json())["result"]["undone"]
    assert await hass.async_add_executor_job(lambda: open(path).read()) == AUTO


async def test_a_use_that_cant_be_matched_safely_changes_nothing(hass: HomeAssistant, hass_ws_client) -> None:
    """Only a tamper sensor on the new device: the motion trigger isn't bound to it, and nothing is written."""
    path = hass.config.path("automations.yaml")
    await hass.async_add_executor_job(lambda: open(path, "w").write(AUTO))
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    zha = MockConfigEntry(domain="zha")
    zha.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=zha.entry_id, identifiers={("zha", "t")}, name="Tamper only")
    er.async_get(hass).async_get_or_create("binary_sensor", "zha", "t1", device_id=dev.id, original_device_class="tamper")
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ghost_reconnect", "gone": GONE, "new": dev.id, "apply": True})
    res = (await client.receive_json())["result"]
    assert res["error"] == "unmatched" and res["left"] == ["motion"]
    assert await hass.async_add_executor_job(lambda: open(path).read()) == AUTO


async def test_a_sub_device_is_not_taken_for_deleted(hass: HomeAssistant, hass_ws_client) -> None:
    """#11: a Shelly Pro 4's switch channel is a child device - not in the registry's own list, but there."""
    shelly = MockConfigEntry(domain="shelly")
    shelly.add_to_hass(hass)
    reg = dr.async_get(hass)
    pro4 = reg.async_get_or_create(config_entry_id=shelly.entry_id, identifiers={("shelly", "aabbcc")}, name="Pro 4")
    ch = reg.async_get_or_create_child(config_entry_id=shelly.entry_id, identifiers={("shelly", "aabbcc-switch:0")},
                                       name="Water heater", parent_device_id=pro4.id)
    auto = f"""- id: '2'
  alias: Turn off water heater
  triggers:
  - trigger: time
    at: '06:30:00'
  actions:
  - type: turn_off
    device_id: {ch.id}
    entity_id: {OLD_ENT}
    domain: switch
"""
    path = hass.config.path("automations.yaml")
    await hass.async_add_executor_job(lambda: open(path, "w").write(auto))
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ghosts"})
    assert (await client.receive_json())["result"]["ghosts"] == []
