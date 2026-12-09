"""1.17 review: a file saved meanwhile isn't written over, both copy targets checked before writing, and Undo says what
it couldn't put back."""

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from custom_components.replace_device import replace as rp, swapcopy

from .test_improvements import _dev, _replace, _setup


async def test_a_file_saved_meanwhile_is_not_written_over(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch) -> None:
    hass.config.config_dir = str(tmp_path)
    old = _dev(hass, "zha", "old", "Hall", [("power", "sensor", False)])
    new = _dev(hass, "mqtt", "new", "0xabc", [("power", "sensor", False)])
    path = tmp_path / "automations.yaml"
    path.write_text(f"- id: '1'\n  alias: A\n  triggers:\n  - device_id: {old.id}\n")
    await _setup(hass)
    real, calls = rp._read, {"n": 0}

    def read(p):
        text = real(p)
        if p == str(path):
            calls["n"] += 1
            if calls["n"] == 2:  # the editor saves a new automation between the read and the write
                path.write_text(text + "- id: '9'\n  alias: New\n")
                return real(p)
        return text
    monkeypatch.setattr(rp, "_read", read)
    client = await hass_ws_client(hass)
    await _replace(client, old, new)
    await hass.async_block_till_done()
    text = path.read_text()
    assert "alias: New" in text  # the editor's save survived
    assert new.id in text and old.id not in text  # and the replacement was still made, on the fresh file


def test_copy_checks_both_files_before_writing(tmp_path) -> None:
    (tmp_path / "automations.yaml").write_text("[]\n")
    (tmp_path / "scripts.yaml").write_text("x: !include other.yaml\n")
    chosen = [{"kind": "automation", "body": {"alias": "a"}, "new_name": "a"}, {"kind": "script", "body": {}, "new_name": "s"}]
    with pytest.raises(HomeAssistantError):
        swapcopy._write(str(tmp_path), chosen)
    assert (tmp_path / "automations.yaml").read_text() == "[]\n"  # nothing written


def test_undo_note_says_what_is_left(hass: HomeAssistant) -> None:
    from homeassistant.components import persistent_notification

    created = []
    orig = persistent_notification.async_create
    persistent_notification.async_create = lambda h, msg, title=None, notification_id=None: created.append((title, msg))
    try:
        rp._undo_note(hass, "Hall", ["sensor.a → sensor.b"], True)
    finally:
        persistent_notification.async_create = orig
    assert created and "sensor.a → sensor.b" in created[0][1] and "integration" in created[0][1]
