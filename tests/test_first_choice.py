"""Passports for every device, pairs learned from other homes, and copying a device's own settings."""

from types import SimpleNamespace

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er

from custom_components.replace_device import shared
from custom_components.replace_device.matching import match

from .test_plan_first import _setup


def _dev(hass, platform, name, model, sensors, ieee):
    entry = MockConfigEntry(domain=platform, title=platform)
    entry.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={(platform, name)}, name=name,
        connections={(dr.CONNECTION_ZIGBEE, ieee)}, manufacturer="X", model=model)
    for key, dc in sensors:
        er.async_get(hass).async_get_or_create("sensor", platform, f"{name}-{key}", suggested_object_id=f"{name}_{key}".lower(),
                                              device_id=dev.id, config_entry=entry, original_device_class=dc, original_name=key.capitalize())
    return dev


async def test_passport_survives_deleting_and_goes_to_another_make(hass: HomeAssistant) -> None:
    replacer = await _setup(hass)
    pf = replacer.plan_first
    dreg, ereg = dr.async_get(hass), er.async_get(hass)
    old = _dev(hass, "zha", "Gang", "OLD1", [("temperature", "temperature")], "00:00:00:00:00:00:00:01")
    dreg.async_update_device(old.id, name_by_user="Gang sensor")
    pf.async_passports()  # the nightly round
    assert old.id in pf.data["auto"]
    # it died, and was deleted before anyone thought of "Plan first"
    dreg.async_remove_device(old.id)
    await hass.async_block_till_done()
    assert ereg.async_get("sensor.gang_temperature") is None
    new = _dev(hass, "mqtt", "0xabc", "NEW2", [("temperature", "temperature")], "00:00:00:00:00:00:00:99")
    st = next(x for x in pf.status() if x["id"] == old.id)
    assert st["status"] == "gone" and st["passport"] and st["candidates"][0]["id"] == new.id
    res = await pf.async_apply(replacer, old.id, new.id)  # another make and another address: fine for a passport
    assert res["renamed"] == 1
    t = ereg.async_get("sensor.gang_temperature")
    assert t is not None and t.device_id == new.id
    assert dreg.async_get(new.id).name_by_user == "Gang sensor"
    assert next(x for x in pf.status() if x["id"] == old.id)["status"] == "moved"
    assert await pf.async_undo(replacer, old.id)
    assert next(x for x in pf.status() if x["id"] == old.id)["status"] == "gone"


async def test_a_device_still_here_has_no_passport_row(hass: HomeAssistant) -> None:
    replacer = await _setup(hass)
    _dev(hass, "zha", "Stue", "M", [("temperature", "temperature")], "00:00:00:00:00:00:00:02")
    replacer.plan_first.async_passports()
    assert replacer.plan_first.status() == []


def _e(eid, key=None, dc=None, name=None):
    return SimpleNamespace(entity_id=eid, domain=eid.split(".")[0], translation_key=key, original_name=name,
                           original_device_class=dc, device_class=None, unique_id=eid, platform="x", name=None,
                           aliases=set(), unit_of_measurement=None, entity_category=None, labels=set(), icon=None,
                           disabled_by=None, hidden_by=None, area_id=None, options={}, capabilities=None, supported_features=0)


def test_feature_key_holds_no_names():
    assert shared.feature_key(_e("sensor.stue_lampe_power", name="Power", dc="power")) == "sensor|power|power"
    assert shared.feature_key(_e("select.x", key="power_on_behavior")) == "select|power_on_behavior|"


def test_hints_from_other_homes_come_first():
    old = [_e("sensor.a_1", key="analog_input"), _e("sensor.a_2", key="voltage", dc="voltage")]
    new = [_e("sensor.b_temperature", key="temperature_probe"), _e("sensor.b_voltage", key="voltage", dc="voltage")]
    assert match(old, new)["sensor.a_1"] is None  # no way to tell by itself
    got = match(old, new, {"sensor|analog_input|": "sensor|temperature_probe|"})
    assert got["sensor.a_1"] == "sensor.b_temperature" and got["sensor.a_2"] == "sensor.b_voltage"


async def test_copy_takes_the_device_settings_too(hass: HomeAssistant, tmp_path) -> None:
    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.replace_device import swapcopy

    from .test_new_features import SETTINGS, _device

    hass.config.config_dir = str(tmp_path)
    a = _device(hass, "zha", "a", "Hall", "E2134", SETTINGS)
    b = _device(hass, "zha", "b", "Loft", "E2134", SETTINGS)
    hass.states.async_set("number.hall_sensitivity", "7")
    hass.states.async_set("number.loft_sensitivity", "3")
    calls = async_mock_service(hass, "number", "set_value")
    replacer = await _setup(hass)
    plan = await swapcopy.copy_plan(hass, a.id, b.id)
    assert [(s["entity_id"], s["value"]) for s in plan["settings"]] == [("number.loft_sensitivity", 7.0)]
    res = await swapcopy.async_copy(replacer, a.id, b.id, ["settings"])
    assert res["settings"] == 1 and calls[0].data == {"entity_id": "number.loft_sensitivity", "value": 7.0}
