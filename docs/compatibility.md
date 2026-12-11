# What has been tested

Replace Device works with any integration that puts devices in Home Assistant's device registry. Some moves have
been tried on real hardware; others are only checked against how the integration names its devices and triggers.
Tried a move that isn't listed? Please [tell me how it went](https://github.com/Clahen86/ha-replace-device/issues/new/choose) –
one line is enough – and it goes on the list.

✅ tried on real devices · 🧪 checked against the integration's own naming, not yet on real devices

| Move | Names and IDs | History | Button triggers | Settings / bindings | Undo |
|---|---|---|---|---|---|
| ✅ ZHA → ZHA (same model) | ✓ | ✓ | ✓ | – | ✓ |
| ✅ ZHA → Zigbee2MQTT | ✓ | ✓ | ✓ translated | bindings by hand | ✓ |
| ✅ Zigbee2MQTT → Zigbee2MQTT | ✓ | ✓ | ✓ | ✓ bindings and calibration | ✓ |
| ✅ Zigbee2MQTT → ZHA | ✓ | ✓ | ✓ translated | bindings by hand | ✓ |
| ✅ HomeKit Device | ✓ | ✓ | – | – | ✓ |
| ✅ Matter | ✓ | ✓ | – | – | ✓ |
| 🧪 A new phone (Companion app) | ✓ | ✓ | – | notifications moved | ✓ |
| 🧪 Philips Hue | ✓ | ✓ | ✓ | – | ✓ |
| 🧪 Z-Wave JS | ✓ | ✓ | ✓ | parameters by hand | ✓ |
| 🧪 Shelly | ✓ | ✓ | ✓ | – | ✓ |

What is never moved, whatever the integration: a device's own settings that live only inside the device, and pairing
itself – pair the new device in Home Assistant first.

Every release is tested against the current Home Assistant and, as a warning ahead of time, against the coming beta.
