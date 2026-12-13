"""#8: names in other languages - accents fall away, Polish words become the same words as English ones."""

import pytest

from custom_components.replace_device.matching import _words


@pytest.mark.parametrize(("name", "words"), [
    ("Temperatura", ["temperature"]),
    ("Czujnik temperatury", ["temperature"]),
    ("Wilgotność", ["humidity"]),
    ("Kalibracja lokalnej temperatury", ["calibration", "local", "temperature"]),
    ("Natężenie oświetlenia", ["illuminance"]),
    ("Suma dostarczonej energii", ["total", "energy"]),
    ("Blokada rodzicielska", ["child", "lock"]),
    ("Moc", ["power"]),
    ("Czujnik dymu", ["smoke"]),
    ("Lokal temperaturforskydning", ["local", "temperature", "calibration"]),  # Danish as before
    ("Luftfugtighed", ["humidity"]),
    ("Linkquality", ["link", "quality"]),
    ("Größe", ["grosse"]),
])
def test_words(name, words):
    assert _words(name) == words


def test_short_words_only_as_the_whole_name():
    assert _words("Moc ladowania") != ["power"]  # "moc" inside a longer name is left as it is
    assert "power" not in _words("Dym moc 2")
