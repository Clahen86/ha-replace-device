"""Orphaned statistics: found after the entity is deleted, and given to the entity that took over."""

from datetime import datetime, timedelta, timezone

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import async_import_statistics, statistics_during_period
from homeassistant.core import HomeAssistant

from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from custom_components.replace_device import stats
from custom_components.replace_device.const import DOMAIN

T0 = datetime(2026, 1, 1, tzinfo=timezone.utc)


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    """The recorder has to be set up before Home Assistant itself."""
    yield


@pytest.fixture
async def ready(hass: HomeAssistant):
    yield


def meta(sid):
    return {"statistic_id": sid, "source": "recorder", "name": None, "unit_of_measurement": "kWh", "unit_class": "energy",
            "has_sum": True, "mean_type": 0, "has_mean": False}


def rows(n, start, base=0.0):
    return [{"start": start + timedelta(hours=i), "state": base + i + 1, "sum": base + i + 1} for i in range(n)]


async def _sums(hass, sid):
    await async_wait_recording_done(hass)  # read only what is committed - otherwise flaky
    inst = get_instance(hass)
    await inst.async_block_till_done()
    r = await inst.async_add_executor_job(statistics_during_period, hass, T0 - timedelta(days=1), None, {sid}, "hour", None, {"sum"})
    return [x["sum"] for x in r.get(sid, [])]


async def test_rename_to_a_new_entity_without_statistics(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(5, T0))
    hass.states.async_set("sensor.new_plug_energy", "0", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    orphans = await stats.async_orphans(hass)
    assert [o["statistic_id"] for o in orphans] == ["sensor.old_plug_energy"]
    assert orphans[0]["candidates"][0]["entity_id"] == "sensor.new_plug_energy"
    assert (await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy"))["done"] == "renamed"
    assert await _sums(hass, "sensor.new_plug_energy") == [1, 2, 3, 4, 5]
    assert await _sums(hass, "sensor.old_plug_energy") == []


async def test_merge_carries_the_sum_over(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(5, T0))
    async_import_statistics(hass, meta("sensor.new_plug_energy"), rows(3, T0 + timedelta(hours=10)))
    hass.states.async_set("sensor.new_plug_energy", "3", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    res = await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")
    assert res["done"] == "merged" and res["hours"] == 5 and res["carried"] == 5
    assert await _sums(hass, "sensor.new_plug_energy") == [1, 2, 3, 4, 5, 6, 7, 8]  # no jump back to 1
    assert await _sums(hass, "sensor.old_plug_energy") == []


async def test_a_live_entity_is_not_orphaned(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, meta("sensor.alive"), rows(2, T0))
    hass.states.async_set("sensor.alive", "2", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    assert await stats.async_orphans(hass) == []
    with pytest.raises(ValueError):
        await stats.async_migrate(hass, "sensor.alive", "sensor.other")


async def test_nothing_to_add_then_delete(ready, hass: HomeAssistant) -> None:
    """The new one already has the same hours (what happened to the dryer's new plug): nothing to move - delete it."""
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(3, T0 + timedelta(hours=5)))
    async_import_statistics(hass, meta("sensor.new_plug_energy"), rows(10, T0))
    hass.states.async_set("sensor.new_plug_energy", "10", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    with pytest.raises(ValueError, match="nothing_to_add"):
        await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")
    await stats.async_delete(hass, "sensor.old_plug_energy")
    await async_wait_recording_done(hass)  # the deletion is committed before it is read (was flaky)
    assert await _sums(hass, "sensor.old_plug_energy") == []
    assert len(await _sums(hass, "sensor.new_plug_energy")) == 10


async def test_overlapping_meters_are_not_joined(ready, hass: HomeAssistant) -> None:
    """The old meter counted on after the new one started: those hours can't go in, so the old is kept."""
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(8, T0))
    async_import_statistics(hass, meta("sensor.new_plug_energy"), rows(5, T0 + timedelta(hours=5)))
    hass.states.async_set("sensor.new_plug_energy", "5", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    with pytest.raises(ValueError, match="overlap"):
        await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")
    assert len(await _sums(hass, "sensor.old_plug_energy")) == 8


async def test_not_alike_is_refused(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(3, T0))
    hass.states.async_set("sensor.new_plug_power", "5", {"state_class": "measurement", "unit_of_measurement": "W"})
    await async_wait_recording_done(hass)
    with pytest.raises(ValueError, match="not_alike"):
        await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_power")
    assert len(await _sums(hass, "sensor.old_plug_energy")) == 3


async def test_meter_history_not_given_to_a_measurement(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(3, T0))
    hass.states.async_set("sensor.new_plug_energy", "5", {"state_class": "measurement", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    with pytest.raises(ValueError, match="not_alike"):
        await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")


async def test_overlapping_meters_join_at_the_chosen_hour(ready, hass: HomeAssistant) -> None:
    """Old meter hours 0-7 (sum 1..8), new meter hours 5-9 (sum 1..5). Switched at hour 6: hours 0-5 from the old
    meter (hour 5 overwritten with the old 6), hours 6-9 from the new, its sums raised to go on from the old 6."""
    async_import_statistics(hass, meta("sensor.old_plug_energy"), rows(8, T0))
    async_import_statistics(hass, meta("sensor.new_plug_energy"), rows(5, T0 + timedelta(hours=5)))
    hass.states.async_set("sensor.new_plug_energy", "5", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    span = await stats.async_overlap(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")
    assert span["from"] == (T0 + timedelta(hours=5)).timestamp() and span["to"] == (T0 + timedelta(hours=8)).timestamp()
    res = await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy", (T0 + timedelta(hours=6)).timestamp())
    assert res["done"] == "merged" and res["hours"] == 6
    # hours 0-5: 1..6 (old); hours 6-9: new 2..5 raised by 6 - 1 = 5 -> 7..10
    assert await _sums(hass, "sensor.new_plug_energy") == [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    assert await _sums(hass, "sensor.old_plug_energy") == []


async def test_a_wh_meter_joins_a_kwh_one(ready, hass: HomeAssistant) -> None:
    async_import_statistics(hass, {**meta("sensor.old_plug_energy"), "unit_of_measurement": "Wh"},
                            [{"start": T0 + timedelta(hours=i), "state": (i + 1) * 1000.0, "sum": (i + 1) * 1000.0} for i in range(3)])
    async_import_statistics(hass, meta("sensor.new_plug_energy"), rows(2, T0 + timedelta(hours=5)))
    hass.states.async_set("sensor.new_plug_energy", "2", {"state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)
    res = await stats.async_migrate(hass, "sensor.old_plug_energy", "sensor.new_plug_energy")
    assert res["done"] == "merged" and res["carried"] == 3
    assert await _sums(hass, "sensor.new_plug_energy") == [1, 2, 3, 4, 5]
