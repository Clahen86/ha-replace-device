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


async def test_one_line_per_device_and_all_taken_over(hass: HomeAssistant) -> None:
    m = MockConfigEntry(domain="matter", title="Matter")
    m.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=m.entry_id, identifiers={("matter", "s3")}, name="Pære")
    ents = er.async_get(hass)
    for uid, obj in (("old-l", "p"), ("old-n", "p_level")):
        ents.async_get_or_create("light" if obj == "p" else "number", "matter", uid, suggested_object_id=obj, device_id=dev.id, config_entry=m)
    for uid, obj in (("new-l", "p"), ("new-n", "p_level")):
        ents.async_get_or_create("light" if obj == "p" else "number", "matter", uid, suggested_object_id=obj, device_id=dev.id, config_entry=m)
    for e, st in (("light.p", "unavailable"), ("number.p_level", "unavailable"), ("light.p_2", "on"), ("number.p_level_2", "50")):
        hass.states.async_set(e, st)
    lines = successors.by_device(hass)
    assert len(lines) == 1 and lines[0]["name"] == "Pære" and len(lines[0]["pairs"]) == 2
    r = successors.take_over_device(hass, dev.id)
    assert len(r["done"]) == 2 and not r["failed"]
    assert ents.async_get("light.p").unique_id == "new-l" and ents.async_get("number.p_level").unique_id == "new-n"


async def test_old_matter_pairings_are_cleaned_without_touching_the_working_one(hass: HomeAssistant) -> None:
    from types import SimpleNamespace

    removed_nodes = []

    async def remove_node(n):
        removed_nodes.append(n)

    MockConfigEntry(domain="matter", title="Old, not loaded").add_to_hass(hass)  # #1: an entry that doesn't run first
    m = MockConfigEntry(domain="matter", title="Matter")
    m.add_to_hass(hass)
    m.runtime_data = SimpleNamespace(adapter=SimpleNamespace(matter_client=SimpleNamespace(remove_node=remove_node)))
    F = "775E59DC71D8EB2B"
    devs = dr.async_get(hass)
    dev = devs.async_get_or_create(config_entry_id=m.entry_id, name="Pære vaskerum", identifiers={
        ("matter", "serial_x"), ("matter", f"deviceid_{F}-{0x53:016X}-MatterNodeDevice"),
        ("matter", f"deviceid_{F}-{0x68:016X}-MatterNodeDevice")})
    ents = er.async_get(hass)
    # the old node 0x53 got the plain ids, the working 0x68 the "_2" ones
    for node in (0x53, 0x68):
        for dom, obj, part in (("light", "vask", "MatterLight-6-0"), ("number", "vask_level", "MatterNumber-8-0")):
            ents.async_get_or_create(dom, "matter", f"{F}-{node:016X}-MatterNodeDevice-1-{part}", suggested_object_id=obj,
                                     device_id=dev.id, config_entry=m)
    for e, st in (("light.vask", "unavailable"), ("number.vask_level", "unavailable"), ("light.vask_2", "on"), ("number.vask_level_2", "254")):
        hass.states.async_set(e, st)
    found = successors.matter_dead(hass)
    assert found and found[0]["dead"] == [0x53] and found[0]["live"] == 0x68
    r = await successors.async_matter_clean(hass, dev.id)
    assert removed_nodes == [0x53] and not r["failed"]
    assert ("matter", f"deviceid_{F}-{0x53:016X}-MatterNodeDevice") not in devs.async_get(dev.id).identifiers
    assert ("matter", "serial_x") in devs.async_get(dev.id).identifiers
    assert ents.async_get("light.vask").unique_id.startswith(f"{F}-{0x68:016X}")
    assert ents.async_get("number.vask_level").unique_id.startswith(f"{F}-{0x68:016X}")
    assert ents.async_get("light.vask_2") is None


async def test_a_number_that_is_part_of_the_name_is_never_renamed(hass: HomeAssistant) -> None:
    """A W100's third button is "event.x_button_3": no old entity held "event.x_button", so it stays as it is."""
    from types import SimpleNamespace

    async def remove_node(n):
        pass

    m = MockConfigEntry(domain="matter", title="Matter")
    m.add_to_hass(hass)
    m.runtime_data = SimpleNamespace(adapter=SimpleNamespace(matter_client=SimpleNamespace(remove_node=remove_node)))
    F = "775E59DC71D8EB2B"
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=m.entry_id, name="W100", identifiers={("matter", "serial_w")})
    ents = er.async_get(hass)
    ents.async_get_or_create("sensor", "matter", f"{F}-{0x10:016X}-MatterNodeDevice-1-T", suggested_object_id="w_temp", device_id=dev.id, config_entry=m)
    ents.async_get_or_create("sensor", "matter", f"{F}-{0x2B:016X}-MatterNodeDevice-1-T", suggested_object_id="w_temp", device_id=dev.id, config_entry=m)
    ents.async_get_or_create("event", "matter", f"{F}-{0x2B:016X}-MatterNodeDevice-3-B", suggested_object_id="w_button_3", device_id=dev.id, config_entry=m)
    for e, st in (("sensor.w_temp", "unavailable"), ("sensor.w_temp_2", "19.3"), ("event.w_button_3", "unknown")):
        hass.states.async_set(e, st)
    r = await successors.async_matter_clean(hass, dev.id)
    assert {"from": "sensor.w_temp_2", "to": "sensor.w_temp"} in r["renamed"]
    assert ents.async_get("event.w_button_3") is not None and ents.async_get("event.w_button") is None
