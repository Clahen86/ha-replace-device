# Changelog – Replace Device

[![Buy me a coffee at ko-fi.com](https://storage.ko-fi.com/cdn/kofi3.png?v=6)](https://ko-fi.com/clahen86)

Like it? A coffee helps me keep making it – thank you! ☕

Newest first. Each version lists what changed since the one before.

## 1.22.4 – 2027-01-01
- Fix: the repair "replace one of … dead devices of the same model?" only showed a loading spinner. It now opens and lets you pick which device is replaced (#12)

## 1.22.3 – 2026-12-23
- Fix: "Deleted, still used" no longer lists sub-devices (for example Shelly Pro 4 switch channels) as deleted. Newer Home Assistant keeps them in their own list, and Replace Device now counts them too (#11)
- Stopped using the old device registry lookups that Home Assistant warns about, which will stop working in 2027.9

## 1.22.2 – 2026-12-20
- Fix: the Matter clean-up didn't find the running Matter connection when Home Assistant has more than one Matter entry. The old nodes stayed on the Matter server, and their entities came back after a restart. It now finds Matter the way Home Assistant itself does, and if Matter can't be reached, nothing is changed

## 1.22.1 – 2026-12-20
- Fix: the Matter clean-up gave a working entity its plain ID back even when the number was part of its name - a W100's third button "button_3" became "button" and its automation stopped. Now only an ID an old, removed entity really held is given back

## 1.22.0 – 2026-12-20
- Matter: a device paired again leaves its old pairing on the Matter server, and Home Assistant keeps making "_2", "_3" copies of its entities. A line on the start page now cleans that up: the old pairings are removed from the device, its old entities and the Matter server, and the working entities get their plain IDs back. The working pairing is never touched (removing an old node the usual way would delete the whole shared device)

## 1.21.1 – 2026-12-20
- A device paired again now shows as one line for the whole device ("Bulb was paired again – 4 entities can take back their old IDs") instead of a line per entity, and one tap takes them all over

## 1.21.0 – 2026-12-20
- A device paired again that got new entities beside its dead ones (a Matter bulb re-commissioned: "light.x_4" next to the dead "light.x"): a line on the start page lets the new one take over - it gets the old ID, name, icon, area and labels, and the dead copies are removed. Automations, dashboards and history go on as before

## 1.20.0 – 2026-12-19
- After a replace, "Rename to <new name>" right on the done page: one tap gives the entities the new device's name, with automations, scripts and dashboards updated (#10)
- Renaming a device now also changes the entity names that carry its old name ("Pixel 6a Battery level" → "A36 Battery level"); undo gives them back
- "Get help" reports now include the Home Assistant version

## 1.19.0 – 2026-12-19
- A passport for every device: written down every night and when it changes. A device that died and was deleted keeps it for 90 days - pick the new device (any make) and it gets the old IDs, names, area and what used it
- Learned from other homes: with "send anonymously" on, the entity pairs used between two models are shared (no names or IDs) and used first next time somebody replaces the same models
- Copy a device's setup now sets the device's own settings (sensitivity, LED, timeout …) on the new one too, when it's the same model
- The small "Support" line is now at the bottom of the start page instead of under Help

## 1.18.2 – 2026-12-18
- Bugfix

## 1.18.1 – 2026-12-16

- No more error reports when one of your YAML files can't be read (for example one with !secret): it is skipped and logged as a warning, as before, but no longer reported as a fault in Replace Device (#232, #233)
- Uses Home Assistant's new Undefined instead of the deprecated UNDEFINED, so the warning about its removal in 2027.12 is gone. Older Home Assistant versions still work (#9, thanks @ANTOSHO)

## 1.18.0 – 2026-12-13

- Better matching of entity names in other languages: accents fall away (ł, ą, ü, ß …), and Polish names are understood – "Wilgotność" pairs with "Humidity", "Natężenie oświetlenia" with "Illuminance". Short words like "moc" only count as the whole name, so they can't clash with other languages (#8, thanks @baseciq)

## 1.17.2 – 2026-12-13

- Plan first: preview, move, undo and remove failed with "expected str at 'id'" – the plan's device id now goes in its own field, not in Home Assistant's websocket request id (#6, thanks @baseciq)

## 1.17.1 – 2026-12-11

- Tools is a labelled button on phones too (not three dots), and step 1 says what's under it
- README and pictures show the new design

## 1.17.0 – 2026-12-11

- New look: replace a device in three steps (old → new → review), with a receipt afterwards; every other tool is under Tools
- Proof it works: after a replacement, each new entity gets a tick when it has reported
- Devices already deleted, still used: found in automations and scripts and pointed at a new device, with undo (only when every use can be matched safely)
- Plan first shows a review before it moves anything, moves the entity references in device triggers and conditions too, and translates button triggers when the integration changed
- A trigger the new model doesn't offer (a 4-button remote replaced by a 2-button one) is flagged in the review, and a hold time stays when a trigger is translated
- Rename several devices at once
- The energy dashboard's carry-over is shown in the review
- Download diagnostics (counts only, no names)
- New installations send no error reports until you turn "Send errors anonymously" on under Help
- Fixed: a device with a one-part identifier (#4) no longer stops the panel from opening
- Install buttons and a short start guide in German, Swedish and Dutch; a page of what has been tested

## 1.16.2 – 2026-12-09

- An automation saved in the editor while a replacement updates the same file is no longer written over - the file is read again and updated afresh
- Copying automations and scripts together checks both files first, so a refusal never leaves half the copies behind
- Moving a group is written down before anything changes, so it can always be undone
- Undo says in a notification what it couldn't put back: an entity ID that's taken by another entity now, and an old device whose entities come back only when its integration reloads
- Undo reloads the automations when it puts translated button triggers back
- Undo no longer points a dashboard card at an old device that is gone

## 1.16.1 – 2026-12-06

- The panel no longer shows "Unknown error" with no devices when one device has an identifier with more than two parts (hOn, for one). Thanks to @matata86 for finding it and the fix (#3)

## 1.16.0 – 2026-12-06

- Plan first: write your devices down before you reset them, then pair them in the new integration one by one, whenever it suits you. Each one that shows up again (found by its Zigbee address, MAC or serial number) gets its old entity IDs, names, icons, area and history back with one tap, and Undo gives it its own back
- Energy: two meters that both counted some of the same hours can now be joined – pick the hour the new one takes over, and the total goes on without a jump. A Wh meter joins a kWh one
- ZHA: the groups the old device was in, and its direct bindings (a remote bound to a lamp, a lamp bound from a plug), are made again on the new device. A sleeping remote that can't be read is said, so it can be bound again with one button press. Undo takes them off again
- "A new phone" on the start page
- The test run says in one line what will happen and whether anything is left to do by hand, and the end shows a short checklist: press a button, see that it reacts, when Energy is right, a test message to a new phone – and what Undo can and can't put back

## 1.15.0 – 2026-12-01

- A new phone: replace the old phone with the new one, and messages sent to the old phone's notify service go to the new one – in automations, scripts, scenes and notify groups. The preview shows it, and Undo sends them back

## 1.14.0 – 2026-11-28

- One change at a time: a double tap on Undo or Redo, or a second browser tab, waits instead of doing it twice
- A replacement whose new device changed since the test run stops before anything is removed; one new device can't take over two old ones in "move many"
- Undo changes back only the automations and scripts the replacement changed, not new ones with the same line
- Redo stops when the old name is in use again, and points automations at the light again after a switch became a light
- "Change" (mixed-up temperature and humidity) also moves the device triggers along to the right sensor
- Joining statistics never deletes hours it couldn't copy, and refuses two that don't measure the same
- The replacement is written down before anything changes, so a restart in the middle still leaves it to undo
- New: **Swap two devices** – two sensors that moved rooms swap names, entity IDs, areas and automations; the history stays with the room
- New: **Copy a device's setup** – a new device like one you have gets copies of its automations and scripts, with the new room's lights where it has one of each; you pick which, and undo removes them
- A switch that became a light: "switch.turn_on" on it becomes "light.turn_on" too, not only the entity ID
- When Home Assistant can't reload the automations after a change (an error elsewhere), the panel says so on every page, with "Try again"

## 1.13.2 – 2026-11-24

- A replacement never removes an old entity that the new one can't take over: an id held by another state is checked first, and Home Assistant 2026.10's "no area without a name" rule no longer stops the takeover (#53)
- Undo, redo, edit and group moves skip only the one entity Home Assistant refuses, instead of stopping halfway
- Undo leaves the old entity's statistics under its own id, also when the new device was paired only minutes before
- A YAML file that isn't UTF-8 is skipped and logged instead of giving "Unknown error"; moving many devices always reloads what was done
- Dead references: entities you turned off, or whose integration is down for now, are no longer offered for removal

## 1.13.1 – 2026-11-19

- No more "blocking call" warning at start: the version comes from Home Assistant, the manifest file is never read

## 1.13.0 – 2026-11-19

- The device's own settings (sensitivity, LED, power-on behaviour, timeouts …) are copied to the new device when it is the same model
- Zigbee2MQTT: bindings and calibration move to the new device - also other devices bound to the old one
- "Fix my own YAML files" in Test first: configuration.yaml and its includes, packages, YAML dashboards, AppDaemon apps.yaml and ESPHome - whole ids only, backup first, only written when the file still loads the same, with undo
- Support: version from Home Assistant's loader, no blocking read in the event loop

## 1.12.0 – 2026-11-16

- Store and update links open right inside Home Assistant
- Error reports: a translated message shown on purpose (a refusal) is not reported as an error
- On/off carried over, switch to light, safer takeover, undo only own changes, wider YAML scan, meter jumps taken out

## 1.11.0 – 2026-11-14

- How it is set up goes with the daily question (no names unless 'Share my setup' is on)

## 1.10.0 – 2026-11-14

- Update card (new version, your error fixed) and the version in the daily question

## 1.9.0 – 2026-11-14

- Rename groups too (light groups and other Group helpers, ZHA groups) - name, entity id and everything that uses it

## 1.8.1 – 2026-11-14

- Files under a new address for every version, so a browser never mixes old and new files

## 1.8.0 – 2026-11-14

- Suggestions of the other apps (fits your home, from the same developer)

## 1.7.3 – 2026-11-14

- Errors from Home Assistant restarting or the network (502, timeout, no connection) are not reported

## 1.7.2 – 2026-11-14

- Help sends again (the websocket field 'id' clashed with the message's own)

## 1.7.1 – 2026-11-14

- Tests: statistics read only after the recorder has committed (was flaky)
- Steadier tests

## 1.7.0 – 2026-11-14

- Test: wait until the statistics are written
- Statistics tab in German, Swedish and Dutch
- Help - get help, answers from the developer, errors sent anonymously

## 1.6.1 – 2026-11-07

- Statistics - confirmation in the panel (works in the app), measurements are filled in gaps, nothing to move -> delete the orphaned statistics

## 1.6.0 – 2026-11-07

- Orphaned statistics - find long-term statistics from deleted entities and give them to a new one (renamed, or merged in front with counters that continue) (issue #1)

## 1.5.2 – 2026-11-07

- Links to affected automations/scripts/scenes/dashboards (new tab), search field to pick an entity yourself, 'Replaced' is now called 'History' with button and link after moving (issue #2)

## 1.5.1 – 2026-11-07

- Panel is fetched again after an update (file time in the URL)
- Dead references: better matches - the card's own name and room, every word with the same number (bulb 3 -> bulb 3), never a battery or signal entity for the device itself
- Broken links: scan only when asked and compare in a thread (Home Assistant stays fast)
- Clearer wording - it's the link that is old, not the device
- A match from another room than the card's is never sure
- Broken links: sure only from facts (renames in the history, Replace Device's own moves, the exact same name and kind) - name guesses are 'maybe'. Leftovers: devices and entities that are surely gone (integration removed, not in Zigbee2MQTT/ZHA, add-on uninstalled, no longer provided), with the reason
- Zha and hassio in after_dependencies (leftovers look them up)
- Leftovers: 'no longer provided' is only 'maybe gone' (a switched-off Chromecast looks the same), never in Select all
- 'Give back the old id' also restores the device's old name and the other entities renamed with it (e.g. when an app renames a plug)

## 1.5.0 – 2026-11-06

- Dead references - find entity IDs automations, scripts, scenes and dashboards still use, with the best replacement
- Move (with undo), remove the forgotten entity or ignore

## 1.4.1 – 2026-11-05

- An entity-ID repair removes itself when the ID is back (e.g. after pairing again), and waits a minute before it appears

## 1.4.0 – 2026-11-05

- Entity IDs that change by themselves – a repair offers to use the new ID everywhere or give the old ID back

## 1.3.2 – 2026-11-05

- New screenshots (Test first, Rename)
- Rename intro text and '1 line' (no release)

## 1.3.1 – 2026-11-05

- Each file folds out with the lines to change
- Also code outside Home Assistant (pyscript, Node-RED …)

## 1.3.0 – 2026-11-05

- Own YAML files are never written – Test first shows every line to change by hand
- Helpers can still be ticked (own options flow)

## 1.2.1 – 2026-11-05

- Backups of changed files are deleted after 30 days, with the undo history

## 1.2.0 – 2026-11-05

- Tick files and helpers in Test first to have them changed (files backed up, helpers via their own options flow)

## 1.1.0 – 2026-11-05

- HACS review – packages, other integrations and hand-written YAML are only listed
- New device history is kept
- Escaped icons

## 1.0.1 – 2026-11-04

- Images without beta badge
- Back arrow in the top bar (no release)

## 1.0.0 – 2026-11-04

- Rename/Clean up: also custom_sentences/
- Replace Device 1.0.0: no longer beta

## 0.18.2 – 2026-11-04

- Replace Device 0.18.2: Clean up entity ids fixes everywhere (YAML templates, helpers, energy) like Rename

## 0.18.1 – 2026-11-04

- Manifest: energy i after_dependencies (hassfest)
- Replace Device 0.18.1: an old device that stays gets the name (old - can be deleted), history always folded

## 0.18.0 – 2026-11-04

- Replace Device 0.18.0: Rename a device (everywhere), history with Needs action / Done

## 0.17.0 – 2026-11-04

- Replace Device 0.17.0: new entities get ids from the device's name, Clean up entity ids under Fix

## 0.16.3 – 2026-11-04

- Replace Device 0.16.3: AI timeout 40 s, unused entities folded in dry run, no blocking file reads

## 0.16.2 – 2026-11-04

- Replace Device 0.16.2: clear dry run with names, used in and buttons in plain language

## 0.16.1 – 2026-11-04

- Replace Device 0.16.1: show that it is preparing when a new device is chosen

## 0.16.0 – 2026-11-04

- Replace Device 0.16.0: button triggers in scripts and packages, YAML dashboards, AI is asked once

## 0.15.0 – 2026-11-04

- Replace Device 0.15.0: Test first (dry run)

## 0.14.0 – 2026-11-03

- Replace Device 0.14.0: German, Swedish and Dutch

## 0.13.4 – 2026-11-03

- CI: try HACS validation with brands check
- Replace Device 0.13.4: ready for HACS (all checks without exceptions)

## 0.13.3 – 2026-11-03

- GitHub Actions: hassfest, HACS validation and tests on every change
- Manifest: mqtt and lovelace as after_dependencies (hassfest)
- Run checks again after repo description
- Replace Device 0.13.3: eget ikon (brand/icon.png)

## 0.13.2 – 2026-11-03

- Replace Device 0.13.2: Hue, Z-Wave JS and Shelly

## 0.13.1 – 2026-11-03

- Replace Device 0.13.1: channels are paired in order

## 0.13.0 – 2026-11-03

- Replace Device 0.13.0: bedre brug af AI

## 0.12.2 – 2026-11-03

- Replace Device 0.12.2: beta badge and issue template

## 0.12.1 – 2026-11-03

- Replace Device 0.12.1: warn when the new entity does not store statistics

## 0.12.0 – 2026-11-03

- Replace Device 0.12.0: remember names from a device without entities
- Advar om knaptryk

## 0.11.0 – 2026-11-03

- Replace Device 0.11.0: match across languages, uncertain pairs are marked

## 0.10.0 – 2026-11-03

- Replace Device 0.10.0: buttons are safely translated to Zigbee2MQTT

## 0.9.1 – 2026-11-03

- Replace Device 0.9.1: ZHA-enheder fjernes rigtigt
- Rester vises

## 0.9.0 – 2026-11-03

- Replace Device 0.9.0: 'No contact' instead of 'Dead devices'

## 0.8.0 – 2026-11-03

- Replace Device 0.8.0: Ret i stedet for Fortryd

## 0.7.0 – 2026-11-03

- Replace Device 0.7.0: gentag efter fortryd

## 0.6.1 – 2026-11-03

- Replace Device 0.6.1: find code outside HA that mentions the old device

## 0.6.0 – 2026-11-03

- Replace Device 0.6.0: blueprints, zha_event and Zigbee2MQTT topics

## 0.5.2 – 2026-11-03

- Replace Device 0.5.2: find Zigbee2MQTT's base topic pr. enhed

## 0.5.1 – 2026-11-03

- Replace Device 0.5.1: fejl fundet ved dyb gennemgang

## 0.5.0 – 2026-11-03

- Replace Device 0.5.0: check before moving, dashboards, other integrations and groups

## 0.4.0 – 2026-11-03

- Replace Device 0.4.0: button triggers, AI help, undo all and packages

## 0.3.2 – 2026-11-03

- Replace Device 0.3.2: explain why To is empty in Move many

## 0.3.1 – 2026-11-03

- Replace Device 0.3.1: kun relevante integrationer i Flyt mange

## 0.3.0 – 2026-11-03

- Replace Device 0.3.0: search, move many devices and names in Zigbee2MQTT

## 0.2.0 – 2026-11-03

- Replace Device 0.2.0: own panel, dead devices and undo

## 0.1.0 – 2026-11-03

- Replace Device 0.1.0: new device takes over a dead device's names, ids and history
