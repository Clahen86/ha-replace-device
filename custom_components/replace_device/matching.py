"""Pair the entities of the old device with those of the new one.

Names shown in the UI can be in another language on each side (ZHA: "Lokal temperaturforskydning", Zigbee2MQTT:
"Local temperature calibration"), so the language-neutral names are compared too: translation keys, the feature
name inside the unique ID, and the entity ID without the device's own name.
"""

from __future__ import annotations

from difflib import SequenceMatcher
import re
import unicodedata

from homeassistant.helpers import entity_registry as er

# Things you switch on and off, shown as another kind by another integration (a plug as a switch here, a light
# there): they may pair with each other. The new one keeps its own kind, with the old one's name.
SWAPPABLE = frozenset({"switch", "light", "fan"})

# Below this a pair is a guess, not a match.
MIN_SCORE = 3.0
# A runner-up this close to the best one means it could just as well be that one.
UNSURE_MARGIN = 1.0

# The same thing called differently by integrations and languages.
_SYNONYMS = {

    # Danish

    "lokal": "local",
    "offset": "calibration",
    "forskydning": "calibration",
    "temperaturforskydning": "temperature calibration",
    "kalibrering": "calibration",
    "nojagtighed": "accuracy",
    "frostbeskyttelse": "frost protection",
    "batteri": "battery",
    "luftfugtighed": "humidity",
    "fugtighed": "humidity",
    "temperatur": "temperature",
    "kontakt": "switch",
    "bornesikring": "child lock",

    # Generic naming equivalents
    "input": "value",
    "sensor": "",
    "zigbee2mqtt": "",

}

# Language and integration-specific naming equivalents.
# Rules are applied sequentially to normalized text.
# Multi-word expressions must precede individual word rules
# to prevent partial replacements from breaking phrase matching.

_REGEX_SYNONYMS = (
    # Polish phrases
    (r"wskaznik(?:a)? jakosci polaczenia", "link quality"),
    (r"energi(?:a|i|e) calkowit(?:a|ej|e)", "total energy"),
    (r"calkowit(?:a|ej|e) energi(?:a|i|e)", "total energy"),
    (r"energi(?:a|i|e) skumulowan(?:a|ej|e)", "total energy"),
    (r"skumulowan(?:a|ej|e) energi(?:a|i|e)", "total energy"),

    (r"natezeni(?:e|a|u) oswietleni(?:a|e|u)", "illuminance"),
    (r"natezeni(?:e|a|u) pradu", "current"),
    (r"blokad(?:a|y|e) rodzicielsk(?:a|iej)", "child lock"),
    (r"ochron(?:a|y|e) przeciwzamrozeniow(?:a|ej)", "frost protection"),
    (r"sum(?:a|y|e) dostarczonej energii", "total energy"),
    (r"stan(?:u)? naladowania", "battery level"),
    (r"jakosc(?:i)? polaczenia", "link quality"),

    # Calibration
    (r"lokaln(?:y|a|e|ej|ego|ym|ych)", "local"),
    (r"przesunieci(?:e|a|u)", "calibration"),
    (r"korekt(?:a|y|e|cie)", "calibration"),
    (r"kalibracj(?:a|i|e)", "calibration"),
    (r"dokladnosc(?:i)?", "accuracy"),

    # Environment
    (r"temperatur(?:a|y|e|ze)", "temperature"),
    (r"wilgotnosc(?:i)?", "humidity"),
    (r"cisnieni(?:e|a|u)", "pressure"),
    (r"jasnosc(?:i)?", "brightness"),

    # Electrical measurements
    (r"napieci(?:e|a|u)", "voltage"),
    (r"prad(?:u|em|zie)?", "current"),
    (r"moc(?:y)?", "power"),
    (r"energi(?:a|i|e)", "energy"),
    (r"czestotliwosc(?:i)?", "frequency"),

    # Battery
    (r"bateri(?:a|i|e)", "battery"),
    (r"akumulator(?:a|y|ow|em)?", "battery"),

    # Controls
    (r"przelacznik(?:a|i|ow|iem)?", "switch"),
    (r"wlacznik(?:a|i|ow|iem)?", "switch"),
    (r"przycisk(?:u|i|ow|iem)?", "button"),
    (r"wartosc(?:i)?", "value"),
    (r"pozycj(?:a|i|e)", "position"),
    (r"predkosc(?:i)?", "speed"),

    # Detection
    (r"ruch(?:u|em)?", "motion"),
    (r"obecnosc(?:i)?", "presence"),
    (r"zajetosc(?:i)?", "occupancy"),
    (r"otwarci(?:e|a|u)", "opening"),
    (r"zalani(?:e|a|u)", "moisture"),
    (r"dym(?:u|em)?", "smoke"),

    # Connectivity
    (r"sygnal(?:u|y|ow|em)?", "signal"),
    (r"polaczeni(?:e|a|u)", "link"),
    (r"jakosc(?:i)?", "quality"),

    # Time and periods
    (r"czas(?:u|em)?", "time"),
    (r"dzis(?:iaj|iejsz(?:y|a|e|ego|ej))?", "today"),
    (r"wczoraj(?:sz(?:y|a|e|ego|ej))?", "yesterday"),
    (r"miesiac(?:a|u)?", "month"),
    (r"miesieczn(?:y|a|e|ego|ej)", "month"),

    # Identification and diagnostics
    (r"zidentyfikuj|identyfikacj(?:a|i|e)", "identify"),
    (r"oprogramowani(?:e|a) sprzetow(?:e|ego)", "firmware"),
    (r"wskaznik(?:a)? sieci", "network led"),
    (r"diod(?:a|y|e) sieciow(?:a|ej|e)", "network led"),

    # Integration specific naming differences
    (r"network (?:indicator|led)", "network led"),
    (r"linkquality|link quality|lqi", "link quality"),
    (r"(?:cumulative|accumulated) energy", "total energy"),
    (r"energy total", "total energy"),

    # Generic words to ignore
    (r"czujnik(?:a|i|ow|iem|u)?", ""),

)

_COMPILED_SYNONYMS = tuple(
    (re.compile(rf"\b(?:{pattern})\b"), replacement)
    for pattern, replacement in _REGEX_SYNONYMS
)

def match(old: list[er.RegistryEntry], new: list[er.RegistryEntry]) -> dict[str, str | None]:
    """Old entity_id -> new entity_id (or None). Best pairs first, each entity used once."""
    result: dict[str, str | None] = {o.entity_id: None for o in old}
    taken: set[str] = set()
    for points, old_id, new_id in _scored(old, new):
        if points < MIN_SCORE or result[old_id] is not None or new_id in taken:
            continue
        result[old_id] = new_id
        taken.add(new_id)
    return _in_channel_order(old, new, result)


def _in_channel_order(
    old: list[er.RegistryEntry], new: list[er.RegistryEntry], result: dict[str, str | None]
) -> dict[str, str | None]:
    """Several channels of the same kind (L1/L2, button 1-3) pair in order: the lowest with the lowest.

    Their names only differ by a number, so the scores can't tell them apart – and the numbers themselves
    may differ between integrations (HomeKit buttons 1-3 are Matter buttons 3-5)."""
    old_by_id, new_by_id = {e.entity_id: e for e in old}, {e.entity_id: e for e in new}
    old_common, new_common = _common_words(old), _common_words(new)
    groups: dict[tuple, list[str]] = {}
    for old_id, new_id in result.items():
        if new_id:
            o, n = old_by_id[old_id], new_by_id[new_id]
            groups.setdefault((_kind(o, old_common), _kind(n, new_common)), []).append(old_id)
    for members in groups.values():
        if len(members) < 2:
            continue
        olds = sorted(members, key=lambda i: _channel(old_by_id[i]))
        news = sorted((result[i] for i in members), key=lambda i: _channel(new_by_id[i]))
        if len({_channel(old_by_id[i]) for i in olds}) == len(olds) and len(
            {_channel(new_by_id[i]) for i in news}
        ) == len(news):
            result.update(zip(olds, news, strict=True))
    # Channels whose names are only numbers ("switch.dobbelt_kontakt_2" ↔ "Switch (l2)") don't score at all:
    # when both devices have the same number of them left, of one kind each, they pair in order too.
    taken = set(result.values())
    for domain in {e.domain for e in old}:
        olds = [o for o in old if o.domain == domain and result[o.entity_id] is None]
        news = [n for n in new if n.domain == domain and n.entity_id not in taken]
        if (
            len(olds) >= 2
            and len(olds) == len(news)
            and len({_kind(o, old_common)[1:] for o in olds}) == 1
            and len({_kind(n, new_common)[1:] for n in news}) == 1
            and len({_channel(o) for o in olds}) == len(olds)
            and len({_channel(n) for n in news}) == len(news)
        ):
            result.update(
                zip(
                    [o.entity_id for o in sorted(olds, key=_channel)],
                    [n.entity_id for n in sorted(news, key=_channel)],
                    strict=True,
                )
            )
    return result


def _kind(entry: er.RegistryEntry, common: set[str]) -> tuple:
    """What an entity is, without its channel number: domain, class and name words."""
    label = names(entry, common)
    # "button1" and "button2" are the same kind; "l1"/"ch2" are only channel numbers.
    words = frozenset(
        stem
        for w in (label[0].split() if label else [])
        if not re.fullmatch(r"l\d+|ch\d+", w) and (stem := re.sub(r"\d+$", "", w))
    )
    return entry.domain, entry.device_class or entry.original_device_class, words


def _channel(entry: er.RegistryEntry) -> int:
    """The channel number of an entity: "Kontakt 2", "Button (3)", "…_l2", ZHA/Matter endpoint "-2-"; else 0."""
    if entry.original_name and (found := re.search(r"(\d+)\D*$", entry.original_name)):
        return int(found[1])
    tail = _feature(entry.unique_id) + " " + entry.entity_id
    if found := re.search(r"(?:^|[_\s-])(?:l|ch|channel|button|endpoint)_?(\d+)(?:$|[_\s-])", tail.lower()):
        return int(found[1])
    if found := re.search(r"-(\d+)-", entry.unique_id or ""):
        return int(found[1])
    if found := re.search(r"_(\d+)$", entry.entity_id):
        return int(found[1])
    return 0


def unsure(old: list[er.RegistryEntry], new: list[er.RegistryEntry], mapping: dict[str, str | None]) -> list[str]:
    """Old entities whose match was close to another candidate: the user (or the AI) should look at them."""
    scores: dict[str, list[tuple[float, str]]] = {}
    for points, old_id, new_id in _scored(old, new):
        scores.setdefault(old_id, []).append((points, new_id))
    found = []
    for old_id, chosen in mapping.items():
        if not chosen or len(scores.get(old_id, [])) < 2:
            continue
        mine = next(p for p, n in scores[old_id] if n == chosen)
        if any(n != chosen and p >= mine - UNSURE_MARGIN for p, n in scores[old_id]):
            found.append(old_id)
    return found


def _scored(old: list[er.RegistryEntry], new: list[er.RegistryEntry]) -> list[tuple[float, str, str]]:
    old_common, new_common = _common_words(old), _common_words(new)
    return sorted(
        (
            (score(o, n, old, new, old_common, new_common), o.entity_id, n.entity_id)
            for o in old
            for n in new
            if same_kind(o.domain, n.domain)
        ),
        reverse=True,
    )


def same_kind(old_domain: str, new_domain: str) -> bool:
    return old_domain == new_domain or (old_domain in SWAPPABLE and new_domain in SWAPPABLE)


def score(
    o: er.RegistryEntry,
    n: er.RegistryEntry,
    old: list,
    new: list,
    old_common: set[str] | None = None,
    new_common: set[str] | None = None,
) -> float:
    """How alike two entities of the same domain are."""
    points = 0.0
    old_class, new_class = o.device_class or o.original_device_class, n.original_device_class
    if old_class and old_class == new_class:
        points += 3
    elif old_class and new_class:
        points -= 3
    if o.unit_of_measurement and o.unit_of_measurement == n.unit_of_measurement:
        points += 2
    if o.translation_key and o.translation_key == n.translation_key:
        points += 3
    if o.entity_category == n.entity_category:
        points += 1
    # The only light on both devices is the same light, whatever it's called.
    if sum(e.domain == o.domain for e in old) == 1 and sum(e.domain == n.domain for e in new) == 1:
        points += 2
    if o.domain != n.domain:
        # Another kind: only when it's the one thing to switch on both sides, or the names say so.
        points -= 1 if sum(e.domain in SWAPPABLE for e in old) == 1 and sum(e.domain in SWAPPABLE for e in new) == 1 else 3
    old_names = names(o, old_common or set())
    new_names = names(n, new_common or set())
    points += 4 * max((_alike(a, b) for a in old_names for b in new_names), default=0.0)
    return points


def names(entry: er.RegistryEntry, common: set[str]) -> list[str]:
    """What an entity is called, in words, in every form we have: shown name, translation key, unique ID, entity ID."""
    found = []
    for raw in (
        entry.original_name,
        entry.translation_key,
        _feature(entry.unique_id),
        entry.entity_id.split(".", 1)[1],
    ):
        words = [w for w in _words(raw) if w not in common]
        if words:
            found.append(" ".join(words))
    return found


def _alike(a: str, b: str) -> float:
    """Shared words count; spelling only when nearly the same ("lokal" ~ "local"), not chance letters."""
    a_words, b_words = set(a.split()), set(b.split())
    overlap = len(a_words & b_words) / len(a_words | b_words) if a_words | b_words else 0.0
    spelling = SequenceMatcher(None, a, b).ratio()
    return max(overlap, spelling if spelling >= 0.8 else 0.0)


def _words(text: str | None) -> list[str]:
    text = unicodedata.normalize("NFC", (text or "").casefold())
    text = text.translate(str.maketrans({
        "æ": "ae",
        "ø": "o",
        "ł": "l",
    }))
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))

    # Normalize separators before matching phrases.
    text = re.sub(r"[^a-z0-9]+", " ", text)

    # Apply regular expression synonyms.
    for pattern, replacement in _COMPILED_SYNONYMS:
        text = pattern.sub(replacement, text)

    # Apply exact synonyms and ignore irrelevant tokens.
    words = []
    for word in text.split():
        if word.isdigit() or re.fullmatch(
            r"0x[0-9a-f]+|[0-9a-f]{2}", word
        ):
            continue
        words += _SYNONYMS.get(word, word).split()

    return words

def _feature(unique_id: str | None) -> str:
    """The feature inside a unique ID: "0x0ceff6…_frost_protection_temperature_zigbee2mqtt_sensor" -> frost …"""
    return re.sub(r"(?:0x)?[0-9a-f]{16}|(?:[0-9a-f]{2}:){7}[0-9a-f]{2}", " ", (unique_id or "").lower())


def _common_words(entries: list[er.RegistryEntry]) -> set[str]:
    """Words in every entity ID of a device: its own name ("termostat traeningsrum"), not what the entity is."""
    if len(entries) < 2:
        return set()
    sets = [set(_words(e.entity_id.split(".", 1)[1])) for e in entries]
    return set.intersection(*sets)
