"""Tests for multilingual entity name normalization and matching."""

import pytest

from custom_components.replace_device.matching import _words


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        # Polish
        ("Temperatura", "temperature"),
        ("Czujnik temperatury", "temperature"),
        ("czujnik_temperatury", "temperature"),
        ("Wilgotność", "humidity"),
        ("Czujnik wilgotności", "humidity"),
        ("Kalibracja lokalnej temperatury", "calibration local temperature"),
        ("Napięcie baterii", "voltage battery"),
        ("Natężenie prądu", "current"),
        ("Natężenie oświetlenia", "illuminance"),
        ("Suma dostarczonej energii", "total energy"),
        ("suma_dostarczonej_energii", "total energy"),
        ("Energia dzisiaj", "energy today"),
        ("Energia wczorajsza", "energy yesterday"),
        ("Energia miesięczna", "energy month"),
        ("Blokada rodzicielska", "child lock"),
        ("Ochrona przeciwzamrożeniowa", "frost protection"),
        ("Jakość połączenia", "link quality"),

        # Additional Polish translations
        ("Zidentyfikuj", "identify"),
        ("Identyfikacja", "identify"),
        ("Oprogramowanie sprzętowe", "firmware"),
        ("Wskaźnik sieci", "network led"),
        ("Dioda sieciowa", "network led"),
        ("Wskaźnik jakości połączenia", "link quality"),
        ("Energia całkowita", "total energy"),
        ("Całkowita energia", "total energy"),
        ("Energia skumulowana", "total energy"),
        ("Skumulowana energia", "total energy"),

        # Integration-specific naming differences
        ("Network LED", "network led"),
        ("Network indicator", "network led"),
        ("network_indicator", "network led"),
        ("LQI", "link quality"),
        ("Linkquality", "link quality"),
        ("Link quality", "link quality"),
        ("Cumulative energy", "total energy"),
        ("cumulative_energy", "total energy"),
        ("Accumulated energy", "total energy"),
        ("Energy total", "total energy"),

        # Preserve distinct measurements
        ("RSSI", "rssi"),
        ("Energy", "energy"),
        ("Energy today", "energy today"),
        ("Energy yesterday", "energy yesterday"),
        ("Energy this month", "energy this month"),

        # Danish regression tests
        ("Nøjagtighed", "accuracy"),
        ("Luftfugtighed", "humidity"),
        ("Lokal temperaturforskydning", "local temperature calibration"),
        ("Frostbeskyttelse", "frost protection"),
        ("Børnesikring", "child lock"),
        ("Batteri", "battery"),
        ("Kontakt", "switch"),

        # English regression tests
        ("Temperature sensor", "temperature"),
        ("Energy yesterday", "energy yesterday"),
        ("energy_today", "energy today"),
        ("0xa4c1380e1c92ffff_energy", "energy"),
        ("zigbee2mqtt_sensor_power", "power"),

        # Unicode normalization
        ("Température", "temperature"),
        ("Łączność", "lacznosc"),
        ("Wilgotnos\u0301c\u0301", "humidity"),
        ("TEMPERATURA", "temperature"),

        # Negative tests
        ("mocny", "mocny"),
        ("termometr", "termometr"),
        ("natężenie", "natezenie"),
        ("", ""),
        (None, ""),
    ],
)
def test_words(source, expected):
    """Normalize entity names without breaking existing mappings."""
    assert _words(source) == expected.split()
