# Replace Device

<a href="https://ko-fi.com/clahen86"><img src="https://storage.ko-fi.com/cdn/kofi3.png?v=6" height="64" alt="Buy me a coffee at ko-fi.com"></a>

[![Validate](https://github.com/Clahen86/ha-replace-device/actions/workflows/validate.yml/badge.svg)](https://github.com/Clahen86/ha-replace-device/actions/workflows/validate.yml)

**A sensor died? Pair the new one – it takes over the old one's name, entity IDs and history. Your automations and dashboards keep working.**

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Clahen86&repository=ha-replace-device&category=integration) [![Add the integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=replace_device)

![Replace Device](docs/hero.png)

> **Feedback welcome.** It has been tested on real moves between ZHA, Zigbee2MQTT, HomeKit and Matter, and checked against how Hue, Z-Wave JS and Shelly name their devices – but not yet on real Hue, Z-Wave or Shelly devices, and every home is different. If something doesn't move over as it should, please [open an issue](https://github.com/Clahen86/ha-replace-device/issues/new/choose) and say which integration you moved from and to. See [what has been tested](docs/compatibility.md). You can always fix names afterwards with **Change**.

[English](#english) · [Dansk](#dansk) · [Deutsch](#deutsch-kurzanleitung) · [Svenska](#svenska-snabbstart) · [Nederlands](#nederlands-snelstart)

## English

When a device breaks and you buy a new one, Home Assistant sees a stranger: new entity IDs, no history, and every automation, script and dashboard still points at the dead one. Replace Device moves everything over in one go – for one device, or for a whole network moving from ZHA to Zigbee2MQTT.

<p><img src="docs/panel-home.png" alt="Step 1: pick the old device" width="300"> <img src="docs/panel-match.png" alt="Step 3: review – the matches and what moves" width="300"></p>

### What moves over

| | |
| --- | --- |
| **Entity IDs** | The new entities get the old IDs, so automations, scripts, scenes, dashboards and templates keep working. |
| **History and statistics** | Graphs and long-term statistics continue. Energy totals too – if the new meter doesn't start where the old one stopped (a used plug already at 400 kWh), the jump is taken out of the Energy dashboard once the hour is written. |
| **Your settings** | Names, icons, areas, labels, categories, voice aliases, display precision and unit settings. |
| **The device** | The new device gets the old one's name and area – also in Zigbee2MQTT, if you want. If the old device stays (its integration won't let go, or you keep it), it's renamed "… (old – can be deleted)" so it's easy to spot. |
| **Automations and scripts** | Everything that points at the old device by ID in `automations.yaml`, `scripts.yaml` and `scenes.yaml`. |
| **Your own YAML files** | `configuration.yaml` and what it includes, `packages/`, YAML dashboards, AppDaemon's `apps.yaml` and ESPHome files are changed only with **Fix my own YAML files** ticked in the review (on by default, after you've seen every line, before → after). Only whole IDs change, each file is backed up next to itself first (`.bak-replace-device-…`) and only written if it still loads the same. **Undo** puts them back. ESPHome files must be installed on the device again, and changes at `configuration.yaml` level may need a restart. `secrets.yaml`, Python and Node-RED are never changed – they are listed line by line. |
| **The device's own settings** | Same model (or same integration and the same setting): values like motion sensitivity, LED brightness, power-on behaviour and occupancy timeout are set on the new device, from the old one's last known value. Reset, identify, firmware and calibration are never copied. The review shows each value. **Undo** doesn't change the device back. |
| **Zigbee2MQTT bindings and calibration** | From Zigbee2MQTT to Zigbee2MQTT: the old device's bindings (a remote bound directly to a bulb, or a remote bound to the old bulb) are made again on the new one, and calibration (`temperature_calibration` …) is copied. Battery devices take it when they wake up – press a button. **Undo** unbinds and puts the calibration back. |
| **ZHA groups and bindings** | From ZHA to ZHA: the new device joins the groups the old one was in, and its direct bindings (a remote bound to a lamp, a lamp bound from a plug) are made again. A sleeping remote that can't be read is said, so it can be bound again with one button press. **Undo** takes them off again. |
| **Energy, two meters at once** | When both meters counted some of the same hours, pick the hour the new one takes over: the hours before come from the old meter, the rest from the new, and the total goes on without a jump. A Wh meter joins a kWh one. |
| **Entity IDs of new entities** | Entities only the new device has (e.g. Zigbee2MQTT's extra sensors) get IDs after the device's name, like `sensor.kitchen_sensor_linkquality` instead of `sensor.0x00158d…_linkquality`. For replacements made before, use **Edit → Tidy up entity IDs**. |
| **Button triggers** | Triggers with other names in the new integration are translated (ZHA `remote_button_short_press` → Zigbee2MQTT `action: single`), and so are `zha_event` triggers and Zigbee2MQTT MQTT topics – also in `wait_for_trigger` and in `scripts.yaml`. In `packages/` and YAML dashboards, which are your own files, it lists what to change by hand. |
| **Blueprints** | Inputs meant for the old integration are moved to the right ones – e.g. a "ZHA / Zigbee2MQTT" remote blueprint gets the Zigbee2MQTT name and base topic instead of the ZHA device. |
| **Dashboards and other integrations** | Dashboards made in the UI are updated. Other integrations that store the device (e.g. Battery Notes) are listed; helpers with a settings form can be ticked in the review and are then changed through that form. |
| **Zigbee groups** | Make the group again in the new integration with the same name, and it takes over the old group's entity ID and history. |

A note is added to the logbook, and if the new device sends no values after 10 minutes, you get a repair.

### Before you replace: what could still bite

The preview lists what it can't fix by itself, so nothing comes as a surprise:

- Entities only the old device had, and where they are used
- Values the new one doesn't have (e.g. `On` vs `on` in a select)
- Unit changes – shown in red for energy, because Wh → kWh breaks the energy statistics
- Device actions of the old integration (e.g. a ZHA LED effect)
- Code outside Home Assistant (AppDaemon, Node-RED, pyscript …) that mentions the old device – only when it is found

### It notices by itself

Pair a new device of the same make and model while an old one has been dead for an hour, and a repair shows up: **"New Aqara WSDCGQ11LM found – replace Kitchen?"**. Tap **Fix**, check the preview, done.

### A passport for every device

Every device is written down by itself – every night, and again when you change it: its entity IDs, names, icons, area, labels and voice aliases. A device that died and was **deleted** before you thought of replacing it keeps its passport for 90 days. It shows up under **Plan first** as *"Deleted … – pick the new device"*: pick the new one (any make, any integration), check the review, and it gets the old IDs, names, area and what used the old device.

### Plan first

Moving to another integration where the old devices disappear before the new ones show up (one coordinator, or removing the old integration)? Tap **Plan first** and write the devices down while they are still here. Then reset and pair them in the new integration one by one, whenever it suits you. Each one that shows up again – found by its Zigbee address, MAC or serial number – gets its old entity IDs, names, icons, area and history back with one tap. **Undo** gives it its own back.

<p><img src="docs/panel-plan-first.png" alt="Plan first: devices written down, one ready to move" width="300"></p>

### Move many devices at once

Moving from **ZHA to Zigbee2MQTT** (or any integration to another)? Pair the devices in the new integration, then tap **Move many devices** in the panel and pick *from* and *to*. Every device found in both is paired by what doesn't change: the **Zigbee address** (IEEE), the **serial number** (Matter) or the **MAC address** (Wi-Fi). Names don't matter. Untick the ones to leave, and move them all with one tap.

<p><img src="docs/panel-tools.png" alt="Tools: activity and undo, checks, rename, statistics, clean-up and more – bulk moves are under More tools" width="300"></p>

### Learned from other homes

When you turn on *Send anonymously* under 🛟, a replacement tells which entity of the old model became which entity of the new one – only the models and each entity's kind as the integration names it (e.g. `sensor|analog_input|` → `sensor|temperature_probe|`), never entity IDs, names or rooms. A pair two homes agree on is used first the next time somebody replaces the same old model with the same new one, so hard matches are right the first time without AI.

### Optional AI help

Connect any AI Task entity (e.g. Google Gemini, free) under **Settings → Devices & services → Replace Device → Configure**. It is only asked when something can't be matched by itself: entities named differently on the old and the new device ("Analog input" ↔ "Local temperature"), and button triggers with no obvious twin. Suggestions are marked **AI** in the panel, and you can change them. It is told what each device is (make, model, from and to which integration), and a move of many devices is one AI call, not one per device. If the AI can't answer (e.g. its daily quota is used up), the panel says so and the open items are marked to check. Tip: give it its own free Gemini key in its own project, so it doesn't share the daily quota.

### Installation

1. Press **Open in HACS** above (or open **HACS** and search for **Replace Device**) → **Download**, and restart Home Assistant.
2. Press **Add the integration** above (or **Settings → Devices & services → Add integration → Replace Device**) → **Submit**.
3. Open **Replace Device** in the sidebar and pick the old device. That's all – the three steps guide you.

Can't find it in the HACS search? Add it as a custom repository first: **HACS** → ⋮ → **Custom repositories** → `https://github.com/Clahen86/ha-replace-device`, type **Integration** → **Add**.

### How to replace a device

1. Pair the new device as you normally would.
2. Open **Replace device** in the sidebar. **Step 1 – old device:** pick the one that's being replaced. Devices without contact are marked, with a hint – the last battery level ("change the battery first") or "switched off at the wall?".
3. **Step 2 – new device:** the same physical device or the same model is shown first. Not there yet? Pair it in Home Assistant and tap **Refresh devices**.
4. **Step 3 – review:** each old entity has its match picked (temperature to temperature, battery to battery) – also when the names are in different languages, by comparing the integration's own feature names. Several channels of the same kind (L1/L2, buttons 1–3) pair in order. A close call is marked **check** – change it with **Edit matches**, or pick "— removed". **What moves** shows the automations, scripts and dashboards to update, the history that carries over (and where the energy dashboard continues), and **Needs attention** lists what to check by hand – a button trigger the new model doesn't offer, for example. Nothing changes until you tap **Replace device**.
5. A receipt shows what was done, and **Proof it works** ticks each new entity as soon as it reports. Undo is under **Tools → Activity & undo**.

<p><img src="docs/panel-done.png" alt="After a replacement: what was done, and proof that each new entity reports" width="300"></p>

### When entity IDs change by themselves

A cloud sync renames `sensor.living_temp` to `sensor.living_temperature`, or a device that was lost comes back as `sensor.kitchen_temperature_2` – and your automations quietly stop working. Replace Device notices when an entity ID that something uses changes, and a repair offers two ways out:

- **Use the new ID everywhere:** automations, scripts, scenes, dashboards made in the UI and the energy dashboard are updated. Your own YAML files are listed line by line to change yourself.
- **Give the entity its old ID back:** so everything works as before.

Both can be undone in the list. Changes Replace Device makes itself, and IDs nothing uses, never give a repair.

### Dead references

**Tools → Clean-up → Dead references** lists every entity ID that automations, scripts, scenes and dashboards still use, but that is gone – with the best replacement and how sure it is. Tap **Move here** to point every place at the replacement (with undo in the history), **Remove the old one** for a forgotten entity, or **Ignore**. **Fix all sure ones** only moves matches that are clearly the same thing – never two different lamps or people with similar names. Your own YAML files and code outside Home Assistant are listed line by line under **See every place**.

**Already deleted the old device?** Its automations and scripts still point at it. **Tools → Clean-up → Deleted, still used** lists each one with what it was used for (a motion trigger, a battery condition …). Tap **Point to a new device**, pick the new one and check the preview: the device and its triggers and conditions move over – only when every use can be matched safely – and **Undo** puts them back.

<p><img src="docs/panel-ghosts.png" alt="Devices already deleted that automations still use, with Point to a new device" width="300"></p>

### Swap two devices

Moved two sensors between rooms? **Swap two devices** gives each one the other's names, entity IDs, area and settings, and moves device triggers along with them. "Living room temperature" is the sensor in the living room again, and the history stays with the room. Both must be from the same integration. **Undo** swaps them back.

### Copy a device's setup

Bought a second motion sensor for the bedroom? **Copy a device's setup** makes the automations and scripts of the one you have again for the new one: its own entities, and the room's lights and the like, where the new room has exactly one of the same kind. You see each copy first and pick which. A copy that still uses something in the other room says so. **Undo** removes the copies. The device's own settings (sensitivity, LED, timeout …) are set the same on the new one too, when it's the same model.

### A new phone

Replace your old phone with the new one like any other device (both with the Home Assistant app). Its sensors keep their history, the person keeps following the phone home and away, and automations and scripts that send messages to `notify.mobile_app_<old phone>` send them to the new phone instead – also in notify groups. Undo sends them to the old phone again.

### Rename a device

Home Assistant can rename a device and its entity IDs, but automations, scripts, dashboards and helpers keep pointing at the old IDs. **Rename a device** changes the name and the entity IDs, and updates the places the Home Assistant editors manage:

- automations, scripts and scenes (also inside templates and blueprint inputs)
- dashboards made in the UI and the energy dashboard
- the name in Zigbee2MQTT

The rest is your own files or other integrations' settings. Your own files are never changed: the preview shows every line to change (before → after) so you can do it by hand. Helpers with a settings form can be ticked, and are then changed through that form: helpers and other integrations that store the ID, `packages/` and other YAML files that `configuration.yaml` includes, the voice assistant's `custom_sentences/`, ESPHome files, and code outside Home Assistant (Node-RED, AppDaemon).

History and statistics follow by themselves. The preview shows every change before it happens, and **Undo** in the list puts it all back.

<p><img src="docs/panel-rename.png" alt="Rename several devices at once: a preview per device before anything changes" width="300"></p>

**Tools → Activity & undo** shows what still **needs a look** first (button triggers to check, entity IDs to tidy up). The rest is folded away under **Done**.

Got two names mixed up (temperature and humidity, say)? Tap **Change** next to the replacement under *Replaced* and move the names to the right entities. Only names change – the device stays where it is.

The same is available without the panel: **Settings → Devices & services → Replace Device → Replace a device**.

### Good to know

- The old device is removed, so its names are free – ZHA devices with ZHA's own *remove*, so ZHA doesn't add them again. If an integration doesn't allow it, you're told to remove it there. An old device that comes back anyway is shown under **Left behind after a move**, with a button to remove it, and is never paired again.
- Zigbee2MQTT only tells Home Assistant about a button press after it has been pressed once, so the full list of presses is read from Zigbee2MQTT itself. After a move, press each button once. A press that can't be matched for sure is listed for you to check – never guessed (button 1 never becomes button 2). **Change → Check buttons again** translates what is left.
- Reset or unpaired the old device first, so it lost its entities? Home Assistant still remembers their names for a while, and the new device takes those (marked "names remembered" in the list) – history included.
- Button presses can be called differently in another integration (`single_press` vs `multi_press_1`); you're told before you replace.
- Dead devices are found by being unavailable for an hour. In Zigbee2MQTT that needs **availability** turned on (Settings → Availability); without it, a dead device keeps its last value.
- If one step fails (a broken dashboard, a file it can't read), the rest still runs and the replacement can still be undone; the log says what was skipped.
- A replacement can't move a device back to its old integration – that takes pairing it there again (and then a new replacement the other way). Under **Change** you can give the new device its own names back, but the old device doesn't return and automations using the old names stop working, so you're warned first. **Do again** redoes it.
- Not moved: Zigbee bindings (a remote bound directly to a bulb) and calibration set in ZHA, or when moving between ZHA and Zigbee2MQTT – within Zigbee2MQTT they move over. If the old device is already gone from Zigbee2MQTT, the review says its bindings and calibration can't be read. Code outside Home Assistant is only reported, not changed.
- Everything runs locally. Only with the AI help turned on are names and types of the entities and triggers sent to the AI you picked.
- Available in English, Danish, German, Swedish and Dutch – it follows your Home Assistant language. Better wording or a new language is very welcome as a pull request.

### Help and answers

Press **🛟 Help** at the top of the panel to write what's wrong and attach up to 3 pictures. It goes privately to the developer with a short diagnosis (no names, addresses or passwords) – only when you press *Send*. When the developer answers – also on an error the app reported – the answer shows under 🛟 Help with a notification in Home Assistant, and you can write back. Errors in the app are sent anonymously so they can be fixed; turn it off under 🛟 Help. With it, once a day, how it is set up goes along – which integrations are replaced by which, whether it worked and how much moved – with no names or entity IDs; the full entity names only if you turn on *Share my setup* under 🛟 Help.

## Dansk

> **Feedback er velkommen.** Den er testet på rigtige flytninger mellem ZHA, Zigbee2MQTT, HomeKit og Matter og tjekket mod, hvordan Hue, Z-Wave JS og Shelly navngiver deres enheder. Den er endnu ikke prøvet på rigtige Hue-, Z-Wave- eller Shelly-enheder, og alle hjem er forskellige. Hvis noget ikke flyttes, som det skal, så [opret et issue](https://github.com/Clahen86/ha-replace-device/issues/new/choose), og skriv hvilken integration du flyttede fra og til. Du kan altid rette navne bagefter med **Ret**.

Når en enhed går i stykker, og du køber en ny, ser Home Assistant en fremmed. Den får nye entity-id'er og ingen historik, og alle automatiseringer, scripts og dashboards peger stadig på den døde. Udskift enhed flytter det hele over i ét hug. Det virker for én enhed eller for et helt netværk, der flytter fra ZHA til Zigbee2MQTT.

<p><img src="docs/panel-home-da.png" alt="Trin 1: vælg den gamle enhed" width="300"> <img src="docs/panel-match-da.png" alt="Trin 3: gennemse – match og hvad der flyttes" width="300"></p>

### Det flyttes over

- **Entity-id'er:** De nye entiteter får de gamle id'er, så automatiseringer, scripts, scener, dashboards og skabeloner virker videre.
- **Historik og statistik:** Grafer og langtidsstatistik fortsætter. Det gælder også energi. En ny måler, der starter på 0 kWh, bliver regnet som en nulstilling.
- **Dine indstillinger:** Navne, ikoner, områder, etiketter, kategorier, stemme-aliasser, antal decimaler og enheder.
- **Enheden:** Den nye enhed får den gamles navn og område, og hvis du vil, også i Zigbee2MQTT. Bliver den gamle enhed liggende (fordi integrationen ikke vil slippe den, eller fordi du beholder den), får den navnet "… (gammel – kan slettes)", så den er nem at finde.
- **Automatiseringer og scripts:** Alt, der peger på den gamle enhed via id, i `automations.yaml`, `scripts.yaml` og `scenes.yaml`.
- **Dine egne YAML-filer:** `configuration.yaml` og det, den inkluderer, `packages/`, YAML-dashboards, AppDaemons `apps.yaml` og ESPHome-filer bliver kun rettet, når **Ret mine egne YAML-filer** er slået til i gennemsynet (slået til som standard, efter du har set hver linje, før → efter). Kun hele id'er ændres, hver fil får en backup ved siden af sig selv først (`.bak-replace-device-…`), og den skrives kun, hvis den stadig indlæses på samme måde. **Fortryd** sætter dem tilbage. ESPHome-filer skal installeres på enheden igen, og ændringer på `configuration.yaml`-niveau kan kræve en genstart. `secrets.yaml`, Python og Node-RED ændres aldrig – de vises linje for linje.
- **Enhedens egne indstillinger:** Samme model (eller samme integration og samme indstilling): værdier som bevægelsesfølsomhed, LED-lysstyrke, opførsel ved strøm på og tid før "ingen bevægelse" sættes på den nye enhed ud fra den gamles sidst kendte værdi. Nulstilling, identificér, firmware og kalibrering kopieres aldrig. Gennemsynet viser hver værdi. **Fortryd** ændrer ikke enheden tilbage.
- **Zigbee2MQTT-bindinger og kalibrering:** Fra Zigbee2MQTT til Zigbee2MQTT: den gamle enheds bindinger (en fjernbetjening bundet direkte til en pære, eller en fjernbetjening bundet til den gamle pære) laves igen på den nye, og kalibrering (`temperature_calibration` osv.) kopieres. Batterienheder tager imod, når de vågner – tryk på en knap. **Fortryd** fjerner bindingerne og sætter kalibreringen tilbage.
- **ZHA-grupper og -bindinger:** Fra ZHA til ZHA: den nye enhed kommer med i de grupper, den gamle var i, og dens direkte bindinger (en fjernbetjening bundet til en lampe, en lampe bundet fra et stik) laves igen. En sovende fjernbetjening, der ikke kan læses, bliver nævnt, så den kan bindes igen med ét tryk på en knap. **Fortryd** fjerner dem igen.
- **Energi, to målere på én gang:** Har begge målere talt nogle af de samme timer, vælger du den time, hvor den nye tager over: timerne før kommer fra den gamle måler, resten fra den nye, og totalen fortsætter uden spring. En Wh-måler kan samles med en kWh-måler.
- **Entity-id'er på nye entiteter:** Entiteter, som kun den nye enhed har (fx Zigbee2MQTT's ekstra sensorer), får id'er efter enhedens navn, fx `sensor.kokken_sensor_linkquality` i stedet for `sensor.0x00158d…_linkquality`. Ved tidligere udskiftninger: **Ret → Ryd op i entity-id'er**.
- **Knaptriggere:** Triggere, der hedder noget andet i den nye integration, bliver oversat (ZHA `remote_button_short_press` → Zigbee2MQTT `action: single`). Det samme gælder `zha_event`-triggere og Zigbee2MQTT-MQTT-emner, også i `wait_for_trigger` og i `scripts.yaml`. I `packages/` og YAML-dashboards, som er dine egne filer, viser den, hvad du selv skal rette.
- **Blueprints:** Felter til den gamle integration bliver flyttet til de rigtige. Fx får en "ZHA / Zigbee2MQTT"-fjernbetjeningsblueprint Zigbee2MQTT-navnet og base topic i stedet for ZHA-enheden.
- **Dashboards og andre integrationer:** Dashboards lavet i brugerfladen bliver rettet. Andre integrationer, der gemmer enheden (fx Battery Notes), bliver vist. Hjælpere med en indstillingsside kan du sætte flueben ved i gennemsynet, og så bliver de rettet via den side.
- **Zigbee-grupper:** Lav gruppen igen i den nye integration med samme navn, så overtager den den gamle gruppes entity-id og historik.

Der kommer en note i logbogen. Sender den nye enhed ingen værdier efter 10 minutter, får du en reparation.

### Før du udskifter: det, der stadig kan drille

Forhåndsvisningen viser det, den ikke selv kan rette, så intet kommer bag på dig:

- Entiteter, som kun den gamle enhed havde, og hvor de bruges
- Værdier, som den nye ikke har (fx `On` mod `on` i en select)
- Skift af enhed. Det vises med rødt for energi, fordi Wh → kWh ødelægger energistatistikken.
- Enhedshandlinger fra den gamle integration (fx en ZHA-LED-effekt)
- Kode uden for Home Assistant (AppDaemon, Node-RED, pyscript osv.), der nævner den gamle enhed. Det vises kun, hvis noget bliver fundet.

### Den opdager det selv

Parrer du en ny enhed af samme mærke og model, mens en gammel har været død i en time, kommer der en reparation: **"Ny Aqara WSDCGQ11LM fundet – skal den erstatte Køkken?"**. Tryk **Ret**, se forhåndsvisningen, og så er det klaret.

### Et pas for hver enhed

Hver enhed skrives ned af sig selv – hver nat, og igen når du ændrer den. En enhed, der døde og blev **slettet**, før du nåede at udskifte den, beholder sit pas i 90 dage. Den står under **Plan først** som *"Slettet … – vælg den nye enhed"*: vælg den nye (alle mærker og integrationer), tjek gennemgangen, og den får de gamle id'er, navne, område og det, der brugte den gamle.

### Lært af andre hjem

Slår du *Send anonymt* til under 🛟, fortæller en udskiftning, hvilken entitet på den gamle model der blev til hvilken på den nye – kun modellerne og entitetens slags, aldrig id'er, navne eller rum. Par, som to hjem er enige om, bruges først næste gang nogen udskifter samme to modeller.

### Plan først

Skifter du til en anden integration, hvor de gamle enheder forsvinder, før de nye dukker op (én koordinator, eller den gamle integration fjernes)? Tryk på **Plan først**, og skriv enhederne ned, mens de er her. Nulstil og par dem så i den nye integration én ad gangen, når det passer dig. Hver enhed, der dukker op igen – fundet på sin Zigbee-adresse, MAC eller serienummer – får sine gamle entity-id'er, navne, ikoner, område og historik tilbage med ét tryk. **Fortryd** giver den sine egne tilbage.

<p><img src="docs/panel-plan-first-da.png" alt="Plan først: enheder skrevet ned, én klar til at flytte" width="300"></p>

### Flyt mange enheder på én gang

Skal du flytte fra **ZHA til Zigbee2MQTT** eller mellem to andre integrationer? Par først enhederne i den nye integration. Tryk så **Flyt mange enheder** i panelet, og vælg *fra* og *til*. Alle enheder, der findes begge steder, bliver parret på det, der ikke ændrer sig: **Zigbee-adressen** (IEEE), **serienummeret** (Matter) eller **MAC-adressen** (Wi-Fi). Navnene er ligegyldige. Fjern fluebenet ved dem, der skal blive, og flyt resten med ét tryk.

### Valgfri AI-hjælp

Tilslut en AI Task-enhed, fx Google Gemini, som er gratis, under **Indstillinger → Enheder og tjenester → Udskift enhed → Konfigurer**. Den bliver kun spurgt, når noget ikke kan matches af sig selv. Det gælder entiteter med forskellige navne på den gamle og den nye enhed ("Analog input" ↔ "Local temperature") og knaptriggere uden en oplagt tvilling. Forslagene er markeret med **AI** i panelet, og du kan ændre dem. Den får at vide, hvad hver enhed er (mærke, model og fra hvilken integration til hvilken), og en flytning af mange enheder er ét AI-kald i stedet for ét pr. enhed. Kan AI'en ikke svare, fx fordi dagens kvote er brugt op, står det i panelet, og det, den skulle have hjulpet med, er markeret til at tjekke. Tip: Giv den sin egen gratis Gemini-nøgle i sit eget projekt, så den ikke deler dagskvoten med andet.

### Installation

1. Tryk **Open in HACS** øverst (eller åbn **HACS** og søg efter **Replace Device**) → **Download**, og genstart Home Assistant.
2. Tryk **Add the integration** øverst (eller **Indstillinger → Enheder og tjenester → Tilføj integration → Udskift enhed**) → **Send**.
3. Åbn **Udskift enhed** i sidemenuen og vælg den gamle enhed. Så guider de tre trin dig.

Kan du ikke finde den i HACS-søgningen? Tilføj den først som brugerdefineret repository: **HACS** → ⋮ → **Brugerdefinerede repositories** → `https://github.com/Clahen86/ha-replace-device`, type **Integration** → **Tilføj**.

### Sådan udskifter du en enhed

1. Par den nye enhed, som du plejer.
2. Åbn **Udskift enhed** i sidemenuen. **Trin 1 – gammel enhed:** vælg den, der skal udskiftes. Enheder uden kontakt er markeret med et hint, fx det sidste batteriniveau ("skift batteriet først") eller "slukket på kontakten?".
3. **Trin 2 – ny enhed:** den samme fysiske enhed eller samme model står øverst. Er den der ikke endnu? Par den i Home Assistant og tryk **Opdater enheder**.
4. **Trin 3 – gennemse:** for hver gammel entitet er den matchende valgt, fx temperatur til temperatur og batteri til batteri – også når navnene er på forskellige sprog. Flere kanaler af samme slags (L1/L2, knap 1–3) parres i rækkefølge. Et usikkert valg er markeret med **tjek** – ret det med **Ret match**, eller vælg "— fjernes". **Det flyttes** viser de automatiseringer, scripts og dashboards, der rettes, den historik, der følger med (og hvor energi-dashboardet fortsætter), og **Kræver handling** viser, hvad du selv skal tjekke – fx en knaptrigger, den nye model ikke har. Intet ændres, før du trykker **Udskift enhed**.
5. En kvittering viser, hvad der blev gjort, og **Bevis for at det virker** sætter flueben ved hver ny entitet, så snart den melder sig. Fortryd ligger under **Værktøjer → Aktivitet og fortryd**.

<p><img src="docs/panel-done-da.png" alt="Efter en udskiftning: hvad der blev gjort, og bevis for at hver ny entitet melder sig" width="300"></p>

### Når entity-id'er skifter af sig selv

En sky-synkronisering omdøber `sensor.stue_temp` til `sensor.stue_temperature`, eller en enhed, der var væk, kommer tilbage som `sensor.kokken_temperatur_2` – og dine automatiseringer holder stille op med at virke. Udskift enhed opdager, når et entity-id, som noget bruger, skifter, og en reparation giver to muligheder:

- **Brug det nye id alle steder:** automatiseringer, scripts, scener, dashboards lavet i brugerfladen og energi-dashboardet bliver rettet. Dine egne YAML-filer bliver vist linje for linje, så du selv kan rette dem.
- **Giv entiteten sit gamle id igen:** så virker alt som før.

Begge dele kan fortrydes i listen. Ændringer, Udskift enhed selv laver, og id'er, som intet bruger, giver aldrig en reparation.

### Døde referencer

**Værktøjer → Oprydning → Døde referencer** viser alle entity-id'er, som automationer, scripts, scener og dashboards stadig bruger, men som er væk – med den bedste afløser og hvor sikker den er. Tryk **Flyt hertil** for at rette alle steder (kan fortrydes i historikken), **Slet den gamle** for en glemt entitet, eller **Ignorér**. **Ret alle sikre** flytter kun dem, der tydeligt er det samme – aldrig to forskellige lamper eller personer med næsten samme navn. Dine egne YAML-filer og kode uden for Home Assistant vises linje for linje under **Se alle steder**.

**Har du allerede slettet den gamle enhed?** Dens automationer og scripts peger stadig på den. **Værktøjer → Oprydning → Slettet, men stadig brugt** viser hver af dem og hvad de blev brugt til (en bevægelsestrigger, en batteribetingelse …). Tryk **Peg på en ny enhed**, vælg den nye og se forhåndsvisningen: enheden og dens triggere og betingelser flyttes over – kun når alt kan matches sikkert – og **Fortryd** sætter dem tilbage.

### Byt to enheder

Har du flyttet to sensorer mellem to rum? **Byt to enheder** giver hver af dem den andens navne, entity-id'er, område og indstillinger, og enhedstriggere følger med. "Stue temperatur" er igen sensoren i stuen, og historikken bliver i rummet. De to skal være fra samme integration. **Fortryd** bytter dem tilbage.

### Kopiér en enheds opsætning

Har du købt en ekstra bevægelsessensor til soveværelset? **Kopiér en enheds opsætning** laver automatiseringerne og scripts fra den, du har, igen til den nye: med dens egne entiteter og med rummets lamper og lignende, hvis det nye rum har præcis én af samme slags. Du ser hver kopi først og vælger selv hvilke. En kopi, der stadig bruger noget i det andet rum, siger det. **Fortryd** fjerner kopierne. Enhedens egne indstillinger (følsomhed, LED, timeout …) sættes også ens på den nye, når det er samme model.

### En ny telefon

Udskift den gamle telefon med den nye som enhver anden enhed (begge med Home Assistant-appen). Dens sensorer beholder historikken, personen følger stadig telefonen hjemme og ude, og automationer og scripts, der sender beskeder til `notify.mobile_app_<gammel telefon>`, sender dem til den nye telefon i stedet – også i notify-grupper. Fortryd sender dem til den gamle telefon igen.

### Omdøb en enhed

Home Assistant kan omdøbe en enhed og dens entity-id'er, men automatiseringer, scripts, dashboards og hjælpere peger stadig på de gamle id'er. **Omdøb en enhed** skifter navnet og entity-id'erne og retter de steder, Home Assistants editorer styrer:

- automatiseringer, scripts og scener (også i skabeloner og blueprint-input)
- dashboards lavet i brugerfladen og energi-dashboardet
- navnet i Zigbee2MQTT

Resten er dine egne filer eller andre integrationers indstillinger. Dine egne filer bliver aldrig ændret: forhåndsvisningen viser hver linje, du skal rette (før → efter). Hjælpere med en indstillingsside kan du sætte flueben ved, og så bliver de rettet via den side: hjælpere og andre integrationer, der gemmer id'et, `packages/` og andre YAML-filer, som `configuration.yaml` inkluderer, stemmeassistentens `custom_sentences/`, ESPHome-filer og kode uden for Home Assistant (Node-RED, AppDaemon).

Historik og statistik følger med af sig selv. Forhåndsvisningen viser alle ændringer, før de sker, og **Fortryd** i listen sætter det hele tilbage.

<p><img src="docs/panel-rename.png" alt="Omdøb flere enheder på én gang: en forhåndsvisning pr. enhed, før noget ændres" width="300"></p>

**Værktøjer → Aktivitet og fortryd** viser øverst, hvad der stadig **kræver handling** (knaptriggere, der skal tjekkes, entity-id'er, der kan ryddes op). Resten er foldet sammen under **Færdige**.

Har to navne byttet plads, fx temperatur og fugt? Tryk **Ret** ved udskiftningen under *Udskiftet*, og flyt navnene til de rigtige entiteter. Kun navnene ændres. Enheden bliver, hvor den er.

Det samme kan gøres uden panelet: **Indstillinger → Enheder og tjenester → Udskift enhed → Udskift en enhed**.

### Godt at vide

- Den gamle enhed bliver fjernet, så dens navne bliver ledige. ZHA-enheder fjernes med ZHA's egen *fjern*, så ZHA ikke laver dem igen. Tillader en integration det ikke, får du besked om at fjerne den der. En gammel enhed, der alligevel kommer igen, vises under **Rester efter flytning** med en knap til at fjerne den, og den bliver aldrig parret igen.
- Zigbee2MQTT fortæller først Home Assistant om et knaptryk, når knappen er trykket én gang. Derfor læses den fulde liste af tryk fra Zigbee2MQTT selv. Tryk på hver knap én gang efter en flytning. Et tryk, der ikke kan matches sikkert, vises, så du kan tjekke det. Det bliver aldrig gættet, så knap 1 bliver aldrig til knap 2. **Ret → Tjek knapper igen** oversætter det, der er tilbage.
- Har du nulstillet eller fjernet den gamle enhed først, så den mistede sine entiteter? Home Assistant husker deres navne et stykke tid, og den nye enhed overtager dem (markeret "navne huskes" i listen), inklusive historikken.
- Knaptryk kan hedde noget andet i en anden integration (`single_press` mod `multi_press_1`). Det får du at vide, før du udskifter.
- Døde enheder findes ved, at de har været utilgængelige i en time. I Zigbee2MQTT kræver det, at **availability** er slået til (Settings → Availability). Uden den beholder en død enhed sin sidste værdi.
- Fejler ét trin, fx et ødelagt dashboard eller en fil den ikke kan læse, kører resten alligevel, og udskiftningen kan stadig fortrydes. Loggen viser, hvad der blev sprunget over.
- En udskiftning kan ikke flytte en enhed tilbage til dens gamle integration. Det kræver, at den parres der igen, og derefter en ny udskiftning den anden vej. Under **Ret** kan du give den nye enhed dens egne navne tilbage, men den gamle enhed kommer ikke igen, og automatiseringer med de gamle navne holder op med at virke. Derfor bliver du advaret først. **Gentag** laver det igen.
- Det flyttes ikke: Zigbee-bindinger (en fjernbetjening bundet direkte til en pære) og kalibrering sat i ZHA, eller ved flytning mellem ZHA og Zigbee2MQTT – inden for Zigbee2MQTT flyttes de med. Er den gamle enhed allerede væk fra Zigbee2MQTT, siger gennemsynet, at dens bindinger og kalibrering ikke kan læses. Kode uden for Home Assistant bliver kun vist, ikke ændret.
- Alt kører lokalt. Kun hvis AI-hjælpen er slået til, sendes navne og typer på entiteter og triggere til den AI, du har valgt.
- Findes på engelsk, dansk, tysk, svensk og hollandsk og følger sproget i din Home Assistant.

### Hjælp og svar

Tryk på **🛟 Hjælp** øverst i panelet for at skrive, hvad der er galt, og vedhæfte op til 3 billeder. Det går privat til udvikleren med en kort diagnose (ingen navne, adresser eller koder) – kun når du trykker *Send*. Når udvikleren svarer – også på en fejl, appen har sendt – står svaret under 🛟 Hjælp, og du får en besked i Home Assistant. Du kan skrive tilbage derfra. Fejl i appen sendes anonymt, så de kan blive rettet; slå det fra under 🛟 Hjælp. Med det sendes én gang om dagen også, hvordan den er sat op – hvilke integrationer der udskiftes med hvilke, om det lykkedes, og hvor meget der blev flyttet – uden navne eller entity-id'er; de fulde entity-navne kun hvis du slår *Del min opsætning* til under 🛟 Hjælp.

## License

MIT

## Deutsch: Kurzanleitung

Ein Gerät ist kaputt? Das neue übernimmt Namen, Entity-IDs und Verlauf des alten – Automationen und Dashboards laufen weiter.

1. Oben **Open in HACS** drücken (oder in HACS nach **Replace Device** suchen) → **Herunterladen**, Home Assistant neu starten.
2. Oben **Add the integration** drücken (oder **Einstellungen → Geräte & Dienste → Integration hinzufügen → Replace Device**).
3. Das neue Gerät in Home Assistant anlernen, dann **Gerät ersetzen** in der Seitenleiste öffnen: altes Gerät wählen → neues Gerät → prüfen und ersetzen. **Rückgängig** ist immer möglich.

## Svenska: snabbstart

En enhet gick sönder? Den nya tar över den gamlas namn, entitets-id och historik – automationer och instrumentpaneler fortsätter att fungera.

1. Tryck **Open in HACS** överst (eller sök efter **Replace Device** i HACS) → **Ladda ner**, starta om Home Assistant.
2. Tryck **Add the integration** överst (eller **Inställningar → Enheter och tjänster → Lägg till integration → Replace Device**).
3. Para den nya enheten i Home Assistant och öppna **Byt enhet** i sidomenyn: välj den gamla → den nya → granska och byt. **Ångra** går alltid.

## Nederlands: snelstart

Een apparaat kapot? Het nieuwe neemt de naam, entity-ID's en geschiedenis van het oude over – automatiseringen en dashboards blijven werken.

1. Druk bovenaan op **Open in HACS** (of zoek **Replace Device** in HACS) → **Downloaden**, herstart Home Assistant.
2. Druk bovenaan op **Add the integration** (of **Instellingen → Apparaten & diensten → Integratie toevoegen → Replace Device**).
3. Koppel het nieuwe apparaat in Home Assistant en open **Apparaat vervangen** in de zijbalk: kies het oude → het nieuwe → controleer en vervang. **Ongedaan maken** kan altijd.

