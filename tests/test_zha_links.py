"""ZHA groups and direct bindings follow the replacement (with a stand-in ZHA)."""

from types import SimpleNamespace

from custom_components.replace_device import zha_links

OLD, NEW, LAMP, PLUG, COORD = "00:00:00:00:00:00:00:01", "00:00:00:00:00:00:00:02", "00:00:00:00:00:00:00:03", "00:00:00:00:00:00:00:04", "00:00:00:00:00:00:00:99"


def _bind(dst_ieee=None, group=None):
    if group is not None:
        return SimpleNamespace(DstAddress=SimpleNamespace(addrmode=1, nwk=group))
    return SimpleNamespace(DstAddress=SimpleNamespace(addrmode=3, ieee=dst_ieee))


class _Zdo:
    def __init__(self, table, awake=True):
        self.table, self.awake = table, awake

    async def Mgmt_Bind_req(self, index):  # noqa: N802
        if not self.awake:
            raise TimeoutError
        return [0, len(self.table), index, self.table[index:]]  # Mgmt_Bind_rsp: status, entries, start, list


def _dev(ieee, table=(), mains=True, awake=True, name=None):
    return SimpleNamespace(ieee=ieee, name=name or ieee, available=True, is_mains_powered=mains,
                           device=SimpleNamespace(zdo=_Zdo(list(table), awake), endpoints={0: None, 1: None, 2: None}))


class _Group:
    def __init__(self, name, members):
        self.name, self.members, self.added, self.removed = name, members, [], []

    async def async_add_members(self, refs):
        self.added += refs

    async def async_remove_members(self, refs):
        self.removed += refs


def _gw():
    old = _dev(OLD, [_bind(LAMP), _bind(COORD), _bind(group=7)], name="Old remote")
    lamp = _dev(LAMP, name="Lamp")
    plug = _dev(PLUG, [_bind(OLD)], name="Plug")
    group = _Group("Living room", [SimpleNamespace(device=old, endpoint_id=1)])
    return SimpleNamespace(groups={7: group}, coordinator_zha_device=SimpleNamespace(ieee=COORD),
                           devices={OLD: old, NEW: _dev(NEW), LAMP: lamp, PLUG: plug})


def _entry(ieee):
    return SimpleNamespace(identifiers={("zha", ieee)})


async def test_plan_and_apply(monkeypatch, hass) -> None:
    gw = _gw()
    calls = []
    monkeypatch.setattr(zha_links, "_gateway", lambda h: gw)
    monkeypatch.setattr(zha_links, "_member", lambda ieee, ep: (ieee, ep))

    async def binding(g, src, dst, undo):
        calls.append((src, dst, undo))

    monkeypatch.setattr(zha_links, "_binding", binding)
    todo = await zha_links.async_plan(hass, _entry(OLD), _entry(NEW))
    assert todo["groups"] == [{"id": 7, "name": "Living room", "endpoint": 1}]
    assert todo["out"] == [LAMP] and todo["into"] == [PLUG] and todo["group_binds"] == [7]  # not the coordinator
    done = await zha_links.async_apply(hass, todo)
    assert done["groups"] == ["Living room"] and gw.groups[7].added == [(NEW, 1)]
    assert calls == [(NEW, LAMP, False), (PLUG, NEW, False)] and not done["failed"]
    await zha_links.async_apply(hass, todo, undo=True)
    assert gw.groups[7].removed == [(NEW, 1)] and calls[-2:] == [(NEW, LAMP, True), (PLUG, NEW, True)]


async def test_a_sleeping_remote_is_said_not_guessed(monkeypatch, hass) -> None:
    gw = _gw()
    gw.devices[OLD] = _dev(OLD, [_bind(LAMP)], mains=False, awake=False)
    gw.groups = {}
    monkeypatch.setattr(zha_links, "_gateway", lambda h: gw)
    todo = await zha_links.async_plan(hass, _entry(OLD), _entry(NEW))
    assert todo["out"] == [] and todo["unread"] and todo["sleepy"]


async def test_not_both_zha(monkeypatch, hass) -> None:
    monkeypatch.setattr(zha_links, "_gateway", lambda h: _gw())
    assert await zha_links.async_plan(hass, _entry(OLD), SimpleNamespace(identifiers={("mqtt", "x")})) is None
