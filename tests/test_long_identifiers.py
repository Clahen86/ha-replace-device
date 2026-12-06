"""A device whose identifiers have more than two parts (hOn: ("hon", "<mac>", "TD")) doesn't break the panel (#3)."""

from types import SimpleNamespace

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from custom_components.replace_device.const import DOMAIN
from custom_components.replace_device.hardware import hardware_keys, source


async def test_devices_list_with_a_three_part_identifier(hass: HomeAssistant, hass_ws_client) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    hon = MockConfigEntry(domain="hon", title="hOn")
    hon.add_to_hass(hass)
    reg = dr.async_get(hass)
    dev = reg.async_get_or_create(config_entry_id=hon.entry_id, identifiers={("hon", "aa:bb:cc:dd:ee:ff")}, name="Dryer")
    # Home Assistant doesn't check the length: an integration can store three parts
    reg.async_update_device(dev.id, new_identifiers={("hon", "aa:bb:cc:dd:ee:ff", "TD")})
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/devices"})
    res = await client.receive_json()
    assert res["success"], res  # before: "Unknown error" and no devices at all


def test_helpers_ignore_extra_parts(hass: HomeAssistant) -> None:
    d = SimpleNamespace(identifiers={("hon", "x", "TD")}, connections={(dr.CONNECTION_NETWORK_MAC, "AA:BB:CC:DD:EE:FF", "extra")},
                        serial_number=None, config_entries=set(), primary_config_entry=None, via_device_id=None, model=None)
    assert "mac:aabbccddeeff" in hardware_keys(d)
