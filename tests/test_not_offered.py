"""Same integration, another model: a button the old remote had and the new one doesn't is flagged, not silently moved;
and a hold time ("for") stays when a trigger is translated."""

from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.replace_device import triggers

OLD = "c" * 32


async def test_button_the_new_one_lacks_is_flagged(hass: HomeAssistant) -> None:
    cfg = MockConfigEntry(domain="test")
    cfg.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=cfg.entry_id, identifiers={("test", "n")}, name="New")
    er.async_get(hass).async_get_or_create("binary_sensor", "test", "x", device_id=dev.id, original_device_class="motion")
    auto = f"""- id: '1'
  alias: Button four
  triggers:
  - trigger: device
    device_id: {OLD}
    domain: test
    type: remote_button_short_press
    subtype: button_4
  actions: []
"""
    path = hass.config.path("automations.yaml")
    await hass.async_add_executor_job(lambda: open(path, "w").write(auto))
    moved = triggers.Moved(new_device_id=dev.id, old_domain="test", new_domain="test")
    out = await triggers.async_translate(hass, moved, None, ids={OLD: dev.id})
    assert out["unresolved"] and "Button four" in out["unresolved"][0]


def test_hold_time_is_kept():
    assert "for" in triggers._OWN_KEYS
