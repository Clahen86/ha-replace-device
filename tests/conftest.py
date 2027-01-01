"""Fixtures for Update Guard tests."""

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield


@pytest.fixture(autouse=True)
def own_folder(hass, tmp_path, auto_enable_custom_integrations):
    """Every test its own configuration folder: run side by side they wrote in each other's automations.yaml."""
    hass.config.config_dir = str(tmp_path)
