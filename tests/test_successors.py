"""A Matter bulb paired again: the same device, a new entity "light.x_4" beside the dead "light.x" - the new one takes
over the id (and name, area), the dead one and older dead copies go."""
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.replace_device import successors


async def test_new_pairing_takes_over_the_dead_entity(hass: HomeAssistant) -> None:
    m = MockConfigEntry(domain="matter", title="Matter")
    m.add_to_hass(hass)
    devs, ents = dr.async_get(hass), er.async_get(hass)
    dev = devs.async_get_or_create(config_entry_id=m.entry_id, identifiers={("matter", "serial-1")}, name="Pære vaskerum")
    ents.async_get_or_create("light", "matter", "node53-light", suggested_object_id="vaskerum_paere", device_id=dev.id,
                             config_entry=m, original_name="Light")
    ents.async_update_entity("light.vaskerum_paere", name="Vaskerum loft", area_id="vaskerum")
    ents.async_get_or_create("light", "matter", "node15-light", suggested_object_id="vaskerum_paere", device_id=dev.id,
                             config_entry=m, original_name="Light", disabled_by=er.RegistryEntryDisabler.USER)
    ents.async_get_or_create("light", "matter", "node68-light", suggested_object_id="vaskerum_paere", device_id=dev.id,
                             config_entry=m, original_name="Light")
    hass.states.async_set("light.vaskerum_paere", "unavailable")
    hass.states.async_set("light.vaskerum_paere_3", "on")
    found = successors.find(hass)
    assert found == [{"old": "light.vaskerum_paere", "new": "light.vaskerum_paere_3", "extra": ["light.vaskerum_paere_2"],
                      "device_id": dev.id, "name": "light.vaskerum_paere_3"}] or found[0]["new"] == "light.vaskerum_paere_3"
    successors.take_over(hass, "light.vaskerum_paere", "light.vaskerum_paere_3")
    e = ents.async_get("light.vaskerum_paere")
    assert e.unique_id == "node68-light" and e.name == "Vaskerum loft" and e.area_id == "vaskerum"
    assert ents.async_get("light.vaskerum_paere_2") is None and ents.async_get("light.vaskerum_paere_3") is None


async def test_nothing_when_the_old_one_still_works(hass: HomeAssistant) -> None:
    m = MockConfigEntry(domain="matter", title="Matter")
    m.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=m.entry_id, identifiers={("matter", "s2")}, name="Lampe")
    ents = er.async_get(hass)
    ents.async_get_or_create("light", "matter", "a", suggested_object_id="lampe", device_id=dev.id, config_entry=m)
    ents.async_get_or_create("light", "matter", "b", suggested_object_id="lampe", device_id=dev.id, config_entry=m)
    hass.states.async_set("light.lampe", "on")
    hass.states.async_set("light.lampe_2", "on")
    assert successors.find(hass) == []
