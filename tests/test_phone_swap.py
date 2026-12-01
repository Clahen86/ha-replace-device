"""A new phone: messages to the old phone's notify service go to the new one - whole names only."""
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.replace_device.replace import phone_services
from custom_components.replace_device.tidy import replace_ids


def _phone(hass, name):
    entry = MockConfigEntry(domain="mobile_app", title=name, data={"device_name": name})
    entry.add_to_hass(hass)
    return dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id, identifiers={("mobile_app", name)}, name=name)


async def test_the_notify_service_follows_the_new_phone(hass: HomeAssistant) -> None:
    old, new = _phone(hass, "Pixel 7"), _phone(hass, "Pixel 9")
    m = phone_services(hass, old, new)
    assert m == {"notify.mobile_app_pixel_7": "notify.mobile_app_pixel_9", "mobile_app_pixel_7": "mobile_app_pixel_9"}
    text = ("action: notify.mobile_app_pixel_7\n  data: {}\n- service: mobile_app_pixel_7\n"
            "action: notify.mobile_app_pixel_7a\nentity: sensor.pixel_7_battery_level\n")
    out = replace_ids(text, m)
    assert "notify.mobile_app_pixel_9\n" in out and "service: mobile_app_pixel_9" in out
    assert "notify.mobile_app_pixel_7a" in out and "sensor.pixel_7_battery_level" in out  # never another phone


async def test_not_phones_nothing(hass: HomeAssistant) -> None:
    a = dr.async_get(hass).async_get_or_create(config_entry_id=MockConfigEntry(domain="zha").add_to_hass(hass) or
                                                list(hass.config_entries.async_entries("zha"))[0].entry_id,
                                                identifiers={("zha", "x")}, name="Plug")
    b = _phone(hass, "Pixel 9")
    assert phone_services(hass, a, b) == {}
