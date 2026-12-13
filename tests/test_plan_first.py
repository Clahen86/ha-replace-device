"""Plan first: devices written down before they are reset, moved one by one when they show up again."""

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er

from custom_components.replace_device.const import DOMAIN

IEEE = "00:15:8d:00:01:02:03:04"


def _device(hass, platform, name, sensors):
    entry = MockConfigEntry(domain=platform, title=platform)
    entry.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={(platform, name)}, name=name,
        connections={(dr.CONNECTION_ZIGBEE, IEEE)}, manufacturer="Aqara", model="WSDCGQ11LM")
    reg = er.async_get(hass)
    for key, dc, unit in sensors:
        reg.async_get_or_create("sensor", platform, f"{name}-{key}", suggested_object_id=f"{name}_{key}".lower(),
                                device_id=dev.id, config_entry=entry, original_device_class=dc,
                                original_name=key.capitalize(), unit_of_measurement=unit)
    return dev, entry


async def _setup(hass):
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry.runtime_data


async def test_written_down_then_moved_and_undone(hass: HomeAssistant) -> None:
    replacer = await _setup(hass)
    plan = replacer.plan_first
    dreg, ereg = dr.async_get(hass), er.async_get(hass)
    old, old_entry = _device(hass, "zha", "Kitchen", [("temperature", "temperature", "°C"), ("humidity", "humidity", "%")])
    area = __import__("homeassistant.helpers.area_registry", fromlist=["x"]).async_get(hass).async_create("Kitchen")
    dreg.async_update_device(old.id, area_id=area.id, name_by_user="Kitchen sensor")
    ereg.async_update_entity("sensor.kitchen_temperature", name="Kitchen temp", icon="mdi:thermometer")
    assert await plan.async_save([old.id]) == 1
    assert plan.status()[0]["status"] == "still_here"
    # the old integration removes it (reset, or the integration removed)
    dreg.async_remove_device(old.id)
    await hass.async_block_till_done()
    assert ereg.async_get("sensor.kitchen_temperature") is None
    assert plan.status()[0]["status"] == "waiting"
    new, _ = _device(hass, "mqtt", "0x00158d0001020304", [("temperature", "temperature", "°C"), ("humidity", "humidity", "%"), ("linkquality", None, "lqi")])
    st = plan.status()[0]
    assert st["status"] == "ready" and st["new_id"] == new.id
    res = await plan.async_apply(replacer, old.id, new.id)
    assert res["renamed"] == 2
    t = ereg.async_get("sensor.kitchen_temperature")
    assert t is not None and t.device_id == new.id and t.name == "Kitchen temp" and t.icon == "mdi:thermometer"
    assert ereg.async_get("sensor.kitchen_humidity").device_id == new.id
    d = dreg.async_get(new.id)
    assert d.name_by_user == "Kitchen sensor" and d.area_id == area.id
    assert plan.status()[0]["status"] == "moved"
    assert await plan.async_undo(replacer, old.id)
    assert ereg.async_get("sensor.kitchen_temperature") is None
    assert ereg.async_get("sensor.0x00158d0001020304_temperature").name is None
    assert dreg.async_get(new.id).name_by_user is None


async def test_still_there_is_refused(hass: HomeAssistant) -> None:
    replacer = await _setup(hass)
    old, _ = _device(hass, "zha", "Hall", [("temperature", "temperature", "°C")])
    await replacer.plan_first.async_save([old.id])
    new, _ = _device(hass, "mqtt", "0xhall", [("temperature", "temperature", "°C")])
    import pytest

    with pytest.raises(ValueError, match="still_here"):
        await replacer.plan_first.async_apply(replacer, old.id, new.id)


async def test_preview_and_entity_registry_ids_in_device_conditions_follow(hass: HomeAssistant) -> None:
    """A device condition names the old entity's registry id: it follows to the new one; a preview comes first."""
    replacer = await _setup(hass)
    plan = replacer.plan_first
    dreg, ereg = dr.async_get(hass), er.async_get(hass)
    old, _ = _device(hass, "zha", "Porch", [("temperature", "temperature", "°C")])
    old_reg = ereg.async_get("sensor.porch_temperature").id
    auto = f"""- id: '9'
  alias: Porch cold
  triggers: []
  conditions:
  - condition: device
    device_id: {old.id}
    entity_id: {old_reg}
    domain: sensor
    type: is_temperature
    below: 5
  actions: []
"""
    path = hass.config.path("automations.yaml")
    await hass.async_add_executor_job(lambda: open(path, "w").write(auto))
    await plan.async_save([old.id])
    dreg.async_remove_device(old.id)
    await hass.async_block_till_done()
    new, _ = _device(hass, "zha", "0x00158d0001020304", [("temperature", "temperature", "°C")])
    pre = await plan.async_preview(replacer, old.id, new.id)
    assert pre["pairs"][0]["old"] == "sensor.porch_temperature" and pre["users"]
    await plan.async_apply(replacer, old.id, new.id)
    new_reg = ereg.async_get("sensor.porch_temperature").id
    text = await hass.async_add_executor_job(lambda: open(path).read())
    assert new.id in text and new_reg in text and old_reg not in text
    assert await plan.async_undo(replacer, old.id)
    assert await hass.async_add_executor_job(lambda: open(path).read()) == auto


async def test_websocket_uses_plan_id_not_the_request_id(hass: HomeAssistant, hass_ws_client) -> None:
    """#6: "id" is Home Assistant's own number for a websocket request - the plan's device id goes in "plan_id"."""
    replacer = await _setup(hass)
    old, _ = _device(hass, "zha", "Porch", [("temperature", "temperature", "°C")])
    await replacer.plan_first.async_save([old.id])
    dr.async_get(hass).async_remove_device(old.id)
    await hass.async_block_till_done()
    new, _ = _device(hass, "mqtt", "0xporch", [("temperature", "temperature", "°C")])
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/plan_first_preview", "plan_id": old.id, "new": new.id})
    assert (await client.receive_json())["success"]
    await client.send_json_auto_id({"type": f"{DOMAIN}/plan_first_apply", "plan_id": old.id, "new": new.id})
    msg = await client.receive_json()
    assert msg["success"], msg
    await client.send_json_auto_id({"type": f"{DOMAIN}/plan_first_undo", "plan_id": old.id})
    assert (await client.receive_json())["result"]["undone"]
    await client.send_json_auto_id({"type": f"{DOMAIN}/plan_first_remove", "plan_id": old.id})
    assert (await client.receive_json())["success"]
