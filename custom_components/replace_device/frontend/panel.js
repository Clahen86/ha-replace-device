// Replace Device – sidebar panel. Plain web component, no build step; follows the Home Assistant theme.
import { defineSupport, defineUpdate, supportText } from "./support.js";
import { defineSuggest } from "./suggest.js";

const TEXT = {
  en: {
    mtNotice: "{name} has {n} old Matter pairings left – clean up", mtSure: "Tap again: the old pairings of {name} are removed, the working one keeps its IDs", mtDone: "Done – {name} is cleaned up", mtPartly: "{name}: cleaned up in Home Assistant, but the Matter server couldn't remove every old pairing",
    succNotice: "{name} was paired again – {n} entities can take back their old IDs", succSure: "Tap again: {name} gets its old IDs, history and automations back", succDone: "Done – {name} works again with its old IDs", 
    renameAfterT: "Call it {name} from now on?", renameAfterH: "The names and entity IDs still say {old}. One tap gives them the new name, with your automations, scripts and dashboards updated - it can be undone.", renameAfterB: "Rename to {name}", renameNames: "Names that change ({n})", 
    pfReviewTitle: "Move a written-down device", pfPairs: "Entity IDs it gets back", pfTaken: "in use elsewhere – left alone", pfSkippedTitle: "Not moved", pfTranslate: "Button triggers are translated to the new integration.",
    bulkStale: "The names changed since the preview – preview again before renaming.", ghostUnmatched: "Some uses can't be matched safely – fix them by hand first. Nothing was changed.",
    // Ghosts, proof, bulk rename, energy.
    ghostsTab: "Deleted, still used", ghostsTitle: "Devices already deleted, still used", ghostsHint: "Automations and scripts that still point at a device that no longer exists. Point them to the device that took its place.", ghostsNone: "No automation or script uses a deleted device.", ghostNotice: "Deleted devices still used: {n}", ghostName: "Deleted device", ghostWhat: "Used for", ghostWhere: "Used in", ghostPoint: "Point to a new device", ghostPick: "Which device takes its place?", ghostUses: "{n} automations and scripts will point to {name}.", ghostMatched: "{m} triggers and conditions matched to its entities.", ghostLeft: "Check by hand", ghostApply: "Point to {name}", ghostDone: "Pointed to {name}. It can be undone.", ghostUndone: "Undone – the old lines are back.", ghostUndoList: "Recently pointed to a new device", ghostErr: "Couldn't do it ({e}). Scan again.", verifyTitle: "Proof it works", verifyWaiting: "waiting for it to report", verifyReported: "reported", verifyAll: "Every entity has reported since the replacement.", verifyStopped: "Stopped checking after 2 minutes. Trigger the device, then check again.", verifyAgain: "Check again", verifyChecking: "Checking every 10 seconds…", triggerNotOffered: "The new device doesn't offer this trigger – check the automation", triggerNoMatch: "No matching trigger on the new device – check the automation", energyContinues: "Energy dashboard continues from {hour}, totals kept", energyNext: "the next whole hour", energyNumbers: "{entity}: old meter {before} {unit} → new meter {after} {unit}", energyJumpOut: "{entity}: the jump of {amount} {unit} is taken out", bulkStart: "Rename several", bulkPick: "Pick the devices to rename", bulkNext: "Next ({n})", bulkTitle: "Rename {n} devices", bulkPreview: "Preview", bulkDo: "Rename {n}", bulkLine: "{n} entity IDs change, {p} places are updated", bulkSame: "Same name – skipped", bulkFailed: "Not renamed: {e}", bulkDoneLine: "Renamed – {n} entity IDs", bulkHint: "They are renamed one after the other. Helpers and your own YAML files are not changed here – the preview shows what to change by hand.", bulkWorking: "Renaming {i} of {n}…",
    // Redesign (stepper, Tools menu, review, receipt).
    toolsHint: "Undo, clean-up, renaming and more are under", tools: "Tools", toolsActivity: "Activity & undo", toolsChecks: "Device checks", toolsRename: "Rename device", toolsStats: "Statistics", toolsCleanup: "Clean-up", toolsMore: "More tools", startSub: "Pair the replacement in Home Assistant first.", stepReview: "Review", stepsLabel: "Steps", stepGo: "Back to step {n}: {name}", filterBtn: "Filter by integration", pairFirst: "Don't see the new device? Pair it in Home Assistant first, then refresh.", refreshDevices: "Refresh devices", noDevices: "No devices yet. Add one in Home Assistant, then refresh.", noEligible: "No device can take over yet. Pair the replacement in Home Assistant first.", noHits: "No devices match.", clearFilters: "Clear filters", moreHits: "Showing {n} of {t} – search to find the rest.", devicesFound: "{n} devices", loading: "Loading…", deadNotice: "Devices without contact: {n}", reviewTitle: "Review replacement", matchesTitle: "Entity matches", matchedOf: "{m} of {t} matched", editMatches: "Edit matches", doneEditing: "Done", noMatch: "No match – it is removed", matchMore: "+{n} more", whatMoves: "What moves", movesAutomations: "Automations, scripts and scenes", movesDashboards: "Dashboards", movesHistory: "History", movesButtons: "Button triggers", refsToUpdate: "{n} references to update", refToUpdate: "1 reference to update", refsNoUpdate: "Nothing to update", buttonsToTranslate: "{n} to translate", historyContinues: "Continues on {n} entity IDs", needsAttention: "Needs attention", exactChanges: "Exact IDs, scripts, scenes, triggers, settings and YAML", optionsTitle: "Options", previewLoading: "Checking what will change…", previewReady: "Preview ready.", previewFailed: "Couldn't work out the preview: {e}", retryPreview: "Retry preview", replaceDevice: "Replace device", doneReplaced: "{name} replaced", doneAttention: "Replacement needs attention", receiptTitle: "What was done", receiptIds: "{n} entity IDs carried over with their history", receiptOpen: "Still to do", checkSuggest: "Trigger {name} and confirm it updates in Home Assistant.", openDevice: "Open the device", viewActivity: "View activity & undo", activityEmpty: "Nothing done yet – replacements, renames and swaps show up here, ready to undo.",
    leftMaybe: "Maybe gone",
    leftMaybeHint: "Could also be a device that is switched off, e.g. a Chromecast or TV – only remove what you know is gone.",
    refsTabLinks: "Broken links",
    refsTabLeft: "Leftovers",
    statsTab: "Statistics",
    statsTitle: "Statistics left behind",
    statsHint: "Long-term statistics (energy, temperature …) from entities that were deleted. Give them to the entity that took over, so the history goes on.",
    statsNone: "No statistics left behind.",
    statsPeriod: "{a} – {b}",
    statsLast: "Last value",
    statsTo: "Give to",
    statsMove: "Move statistics",
    statsMoved: "Moved – the history goes on in {name}.",
    statsMerged: "Merged {n} hours in front of {name}'s own statistics.",
    statsWarnMerge: "{name} already has statistics: the old hours go in front, and counters carry on from the old total. This can't be undone – make a backup first.",
    statsConfirmMerge: "Merge the statistics? This can't be undone - make a backup first.",
    statsNoCand: "No entity with the same unit - search for one.",
    statsSearch: "Find an entity…",
    statsHasStats: "has statistics",
    statsYesMerge: "Yes, merge them",
    statsCut: "Both meters counted some of the same hours. Choose the hour {name} takes over: every hour before it comes from the old meter, every hour from it on from the new one, and the total goes on without a jump. The old statistics are removed afterwards – this can't be undone, so make a backup first.", statsCutGo: "Join at this hour", statsCutDone: "Joined: the old meter up to {t}, {name} from then on.",
    statsNothing: "Nothing to move: {name} already has data for every hour. The leftover statistics can be deleted.",
    statsOverlap: "Both counted the same hours, so they can't be joined without losing some. Nothing was changed.",
    statsNotAlike: "The two don't measure the same (unit or kind). Nothing was changed.",
    statsDelete: "Delete the leftover statistics",
    statsDeleted: "The leftover statistics are deleted.",
    refsWhy: {"chosen": "Chosen by you", "replaced": "Replaced with Replace Device", "renamed": "Renamed – known for sure", "same_name": "Same name and kind in the history", "guess": "Maybe – from the names"},
    leftHint: "Devices and entities that are surely gone – not just switched off. Each shows why.",
    leftNone: "No leftovers – nothing is left behind.",
    leftWhy: {"integration_removed": "Its integration is removed", "not_in_z2m": "Zigbee2MQTT no longer knows it", "not_in_zha": "ZHA no longer knows it", "addon_removed": "The add-on is uninstalled", "not_provided": "Its integration no longer provides it"},
    leftRemove: "Remove selected ({n})",
    leftAll: "Select all",
    leftEntities: "{n} entities",
    leftDone: "{n} removed.",
    leftSettling: "Home Assistant started recently – entities that integrations no longer provide are shown after 10 minutes.",
    leftScan: "Find leftovers",
    leftWarn: "Removed leftovers can't be undone – but they are surely gone.",
    refsTitle: "Broken links",
    refsHint: "Automations, scripts, scenes and dashboards that point at an entity ID that no longer exists – for example after a device was paired again or renamed. The device itself can be working fine.",
    refsCard: "Broken links",
    refsCardText: "Find automations and dashboards that point at entity IDs that no longer exist.",
    refsReview: "Scan",
    refsMissing: "Old ID",
    refsBest: "Probably called now",
    refsNone: "No broken links – everything points at entities that exist.",
    refsRescan: "Scan again",
    refsPointsAt: "points at",
    refsAll: "All",
    refsShowMore: "Show {n} more",
    refsSureOnly: "Sure matches",
    refsFixSure: "Fix all sure ones ({n})",
    refsOrphan: "Forgotten entity",
    refsUsedIn: "Used in",
    refsSure: "{p} % sure",
    refsMove: "Move here",
    refsPlaces: "See every place",
    refsRemove: "Remove the old one",
    refsIgnore: "Ignore",
    refsUnignore: "Show again",
    refsNoMatch: "No good match – change it yourself, or remove the old entity.",
    refsIgnored: "Ignored ({n})",
    refsDone: "{n} moved – can be undone in the history.",
    refsRemoved: "The old entity is removed.",
    refsAlsoRemove: "Also remove forgotten old entities",
    refsScanning: "Looking …",
    refsOther: "Another match",
    refsMore: "+{n} more",
    refsSafe: "Nothing changes before you tap. Every move can be undone.",
    refsKind: {"automation": "Automation", "script": "Script", "scene": "Scene", "dashboard": "Dashboard"},
    followFixed: "The new ID is used everywhere",
    followRestored: "The entity got its old ID back",
    historyAll: "History ({n})",
    historyBtn: "History",
    refsOpenHistory: "Open history",
    refsSearch: "Find another entity…",
    newTab: "Open in a new tab",
    dryOldMarked: "The old device is called {name}, so you can see it can be deleted",
    title: "Replace device",
    heroTitle: "A device died?",
    heroText: "Pair the new one first. It then takes over the old one's name, entity IDs and history – your automations and dashboards keep working.",
    start: "Replace a device",
    leftoversTitle: "Left behind after a move",
    leftoversHint: "Already moved – but the old integration still knows the old device. Remove it, so it doesn't come back with new names.",
    movedTo: "Moved to {name}",
    removeLeftover: "Remove the old one",
    removeFailed: "Couldn't remove it here – remove it in {integration}.",
    dead: "No contact",
    deadHint: "Not necessarily broken – often an empty battery, a bulb switched off at the wall, or out of range.",
    batteryLast: "Battery last: {n} %",
    batteryLow: "Battery last: {n} % – change the battery first",
    maybeOff: "Switched off at the wall, or out of range?",
    hide: "Hide – it's only switched off",
    unhide: "Show again",
    showHidden: "{n} hidden – show",
    hideHidden: "Hide the hidden ones",
    noDead: "Everything is reporting.",
    deadFor: "No contact for {t}",
    twin: "Possible replacement",
    replaceWith: "Replace with {name}",
    pickReplacement: "Pick replacement",
    history: "Replaced",
    needsAction: "Needs a look",
    historyDone: "History – done ({n})",
    todoButtons: "{n} button triggers to check",
    todoIds: "{n} entity IDs can be tidied up",
    markDone: "Mark as done",
    openEdit: "Open",
    undo: "Undo",
    undone: "Undone",
    moved: "{n} entities moved",
    pickTitle: "Which device is replaced?",
    old: "Old device",
    new: "New device",
    choose: "Choose…",
    deadGroup: "No contact",
    allGroup: "All devices",
    newestGroup: "Newest first",
    next: "Next",
    back: "Back",
    tookOver: "takes over",
    deadTag: "no contact",
    matchTitle: "What goes where",
    matchText: "Each old entity has its match picked. Change it if it's wrong.",
    removed: "— removed",
    keepsOwn: "New, keep their own entity ID",
    usesDevice: "Automations and scripts that use the old device itself",
    usesDeviceHint: "They are updated. If the new device uses another integration, check their device triggers.",
    removeOld: "Remove the old device",
    removeOldHint: "Needed for the names to be free. If it's still in your Zigbee network, remove it there too.",
    replace: "Replace now",
    working: "Replacing…",
    doneTitle: "{name} is replaced",
    doneText: "{n} entities moved over with their history. Automations and dashboards keep working.",
    keptOld: "The old device's integration didn't allow removing it here – remove it there, so it doesn't come back.",
    undoHint: "Undo gives the new device its own names back. The old one only returns if its integration finds it again.",
    home: "Done",
    duplicate: "Two old entities point at the same new one.",
    sameDevice: "Pick two different devices.",
    error: "Something went wrong: {e}",
    reloadFailed: "Saved, but {list} could not be reloaded, so the changes aren't in use yet. Home Assistant says: {e}",
    reloadAgain: "Try again",
    reload_automation: "automations",
    reload_script: "scripts",
    reload_scene: "scenes",
    minutes: "{n} min",
    hours: "{n} h",
    days: "{n} days",
    checksTitle: "Check after the move",
    outside: "Used outside Home Assistant – change it there yourself: {list}",
    yamlDashboards: "YAML dashboards that mention the old device – change them yourself: {list}",
    droppedUsed: "{name} has no match but is used in: {where}",
    valuesDiffer: "{name}: the new one has no {missing} (it has {new}). Automations that use these values must be changed.",
    unitDiffers: "{name}: unit changes from {old} to {new}.",
    unitEnergy: "{name}: unit changes from {old} to {new} – this breaks the energy statistics. Fix it under Developer tools → Statistics afterwards.",
    stateClassDiffers: "{name}: changes from {old} to {new} – long-term statistics may restart.",
    statisticsGone: "{name}: the new one keeps no long-term statistics. Afterwards Home Assistant asks what to do with the old ones (Developer tools → Statistics).",
    deviceActions: "Device actions of the old integration can't be moved: {list}",
    otherIntegrations: "Change by hand in these integrations: {list}",
    packagesByHand: "Change by hand in packages: {list}",
    fixTitle: "You can also let it change these",
    fixHint: "Tick the helpers that may be changed. They are changed through their own settings form.",
    handTitle: "Change by hand in your own files",
    handLine: "line {n}",
    handLines: "{n} lines – tap to see",
    handLine1: "1 line – tap to see",
    fixDone: "Changed after your OK: {list}",
    fixFailed: "Could not change (do it by hand): {list}",
    drySettings: "Settings copied to the new device",
    settingsDone: "Settings copied to the new device: {n}",
    settingsFailed: "Settings not copied: {list}",
    z2mTitle: "Zigbee2MQTT: bindings and calibration",
    zhaTitle: "ZHA: groups and bindings", zhaGroups: "Joins the groups: {list}", zhaOut: "Bound again to: {list}", zhaInto: "Bound to it again from: {list}", zhaUnread: "The old device didn't answer (asleep or gone), so its own bindings couldn't be read. If it was a remote bound to a lamp, bind it again in ZHA: press a button on the remote, then use Bind.", zhaGroupBinds: "It was bound to {n} ZHA group(s) – bind the new one to the group in ZHA.", zhaDone: "ZHA: {g} group(s) and {b} binding(s) made again.", zhaFailed: "ZHA couldn't do: {list}",
    z2mGone: "The old device is no longer in Zigbee2MQTT, so its bindings and calibration can't be read.",
    z2mNoData: "Zigbee2MQTT's device list couldn't be read, so bindings and calibration are not moved.",
    z2mSkipped: "{n} bindings don't fit the new device and are left out.",
    z2mWake: "Battery devices take it when they wake up – press a button on them.",
    z2mDone: "Zigbee2MQTT: {b} bindings and {c} calibration values sent.",
    yamlFix: "Fix my own YAML files",
    yamlFixHint: "Only whole IDs change. Each file is backed up next to itself first (.bak-replace-device-…), and Undo puts it back.",
    yamlEsphome: "ESPHome files: install them on the device again afterwards.",
    yamlBroken: "Can't be changed safely, change by hand: {list}",
    yamlDone: "Fixed in your own files: {list}",
    yamlRestart: "Changes at configuration.yaml level may need a restart of Home Assistant.",
    yamlFailed: "Not changed (do it by hand): {list}",
    dashboardsUpdated: "Dashboards updated: {list}",
    phoneMsgs: "Messages to the old phone go to the new one: {from} → {to}",
    warnCount: "{n} things to check",
    groupsTitle: "Zigbee groups",
    groupsText: "Groups made again in the new integration with the same name take over the old group's entity ID and history.",
    noGroups: "No groups with the same name were found. Make the group again in the new integration – with the same name – and it shows up here.",
    unsureTag: "check",
    aiFailed: "The AI couldn't answer ({e}) – what it would have helped with is marked to check.",
    aiQuota: "The AI's daily quota is used up – what it would have helped with is marked to check. It works again tomorrow.",
    rememberedTag: "{n} names remembered",
    eventTypesDiffer: "{name}: the presses are called differently now ({missing} → {new}). Automations that check the press type must be changed.",
    unsureLine: "Not sure: {name} → {new}. Check that it is the same thing.",
    aiTag: "AI",
    aiHint: "Some entities found no match. Connect an AI under Settings → Devices & services → Replace Device → Configure, and it will help.",
    triggersDone: "{n} button triggers were translated to the new integration.",
    triggersOpen: "Check these button triggers – no match was found:",
    recheck: "Check buttons again",
    tidy: "Tidy up entity IDs",
    tidyHint: "Entities only the new device has get IDs after the device's name, like the others. Automations and dashboards are updated too.",
    tidyNone: "All entity IDs already follow the device's name.",
    tidyApply: "Rename {n}",
    tidyDone: "{n} entity IDs renamed.",
    dryOwnRenamed: "New – get IDs after the device's name",
    recheckDone: "{n} button triggers translated. Still to check: {open}",
    recheckNone: "No button triggers left to translate.",
    pressOnce: "Press each button once, so Zigbee2MQTT tells Home Assistant about it.",
    edit: "Change",
    editTitle: "Change names",
    editIntro: "Change which entity of the new device has each name. The device itself is not moved – it stays in {integration}.",
    noneOption: "— none (the name disappears)",
    save: "Save",
    giveBack: "Give the new device its own names back",
    giveBackWarn: "The old device doesn't come back, and automations that use the old names stop working. Want to go back to the old integration? Pair the device there and make a new replacement.",
    cancel: "Cancel",
    giveBackYes: "Yes, give the names back",
    namesBack: "Names given back",
    undoAll: "Undo all",
    redo: "Do again",
    redoAll: "Do all again",
    notMoved: "Could not be moved (see the log): {list}",
    energyJump: "Meter {entity}: the new one reads {amount} {unit} more than the old one did. That jump is taken out of the Energy dashboard once the hour is written.",
    kindChanged: "{from} is a {kind} on the new device: it becomes {to}, and automations and dashboards follow. Actions like switch.turn_on must be changed to {kind}.turn_on by hand.",
    batchRow: "{n} devices moved",
    pickOld: "Which device is replaced?",
    pickNew: "Which device takes over?",
    search: "Search name, area or model…",
    allIntegrations: "All integrations",
    sameHardware: "same device",
    sameModel: "same model",
    newTag: "new",
    noResults: "Nothing found.",
    change: "Change",
    migrateTitle: "Move many devices",
    migrateStart: "Move many devices",
    groupTag: "Group",
    renameStart: "Rename a device or group",
    swapStart: "Swap two devices",
    pfStart: "Plan first", pfTitle: "Plan first: write your devices down", pfIntro: "Moving to another integration, where the old devices disappear before the new ones show up? Write them down first, while they are still here. Then reset and pair them in the new integration one by one, whenever it suits you – each one that shows up again gets its old name, area, entity IDs and history back with one tap.", pfFrom: "Devices from", pfSave: "Write down {n} device(s)", pfSaved: "{n} device(s) written down.", pfNone: "Nothing written down yet.", pfReady: "Ready – found again as {name}", pfWaiting: "Waiting – pair it in the new integration", pfStill: "Still here – it can be replaced the usual way", pfMoved: "Moved", pfMove: "Move now", pfUndo: "Undo", pfRemove: "Remove from the plan", pfDone: "{name}: {n} entities got their old IDs back.", pfHome: "Your plan: {r} ready to move, {w} waiting", pfList: "Written down", pfGone: "Deleted {date} – its passport is kept. Pick the new device:", pfGive: "Give it to the new one", pfGoneNotice: "{n} deleted device(s) can be given to a new one", pfPick: "Pick…",
    phoneStart: "A new phone", dryPlain: "{m} entities keep their IDs, {u} automations, scripts and dashboards are updated, {b} buttons are translated.", dryPlainOk: "Nothing to do by hand.", dryPlainCheck: "{c} to check by hand – see below.", checkTitle: "Check that it works", checkPress: "Press a button on the new device (or wake it), so it reports in.", checkWorks: "See that {name} shows a value or reacts.", checkEnergy: "The Energy dashboard is right after the next whole hour.", checkPhone: "Send a test message to the new phone.", checkUndo: "Undo puts names, IDs and references back. A removed old device has to be paired again first.",
    copyStart: "Copy a device's setup",
    swapPickA: "Pick the first device",
    swapPickB: "Swap with …",
    copySettings: "The device's own settings ({n}): {list}", copyPickSrc: "Copy the setup of …",
    copyPickDst: "… to the new device",
    swapFirst: "First device",
    copyFrom: "Copy from",
    swapTitle: "Swap {a} and {b}",
    swapText: "They swap names, entity IDs, areas and automations. The history stays with the room.",
    swapNotSame: "Only two devices of the same integration can swap.",
    swapNone: "These two have nothing to swap.",
    swapDo: "Swap now",
    swapDone: "{a} and {b} swapped places",
    swapDoneText: "{n} entities swapped names.",
    swapRow: "swapped {n} entities",
    copyTitle: "Copy the setup of {src} to {dst}",
    copyText: "Automations and scripts that use {src} are made again for {dst}. You pick which.",
    copyNone: "{src} isn't used in any automation or script.",
    copyKeeps: "Still uses: {list}",
    copyDo: "Copy {n}",
    copyDone: "{n} copied to {dst}",
    copyRow: "copied {n}",
    renameTitle: "Rename a device or group",
    renameText: "The device and its entity IDs get the new name. Automations, scripts, scenes, dashboards and the energy dashboard follow, and helpers can be ticked. For your own YAML files it shows every line to change. History follows.",
    renamePick: "Pick the device or group to rename",
    newName: "New name",
    renameDo: "Rename",
    renameWorking: "Renaming…",
    renameEntities: "Entity IDs that change",
    renameNone: "No entity IDs change – only the device's name.",
    renameFixed: "Updated automatically",
    renameYaml: "YAML files",
    renameEsphome: "ESPHome – install the device again afterwards",
    renameEnergy: "Energy dashboard",
    renameOutside: "Outside Home Assistant – change it there yourself",
    renameAlsoZ2m: "Also renamed in Zigbee2MQTT",
    renameNothingUses: "Nothing else uses these entity IDs.",
    renameDone: "{name} has its new name",
    renameDoneText: "{n} entity IDs renamed and updated everywhere they are used.",
    renameByHand: "Not changed (hand-written configuration and other integrations) – change the entity IDs yourself:",
    renamedLine: "Renamed · {n} entity IDs",
    sumIds: "Entity IDs",
    sumPlaces: "Places",
    migrateText: "Moving to another integration, e.g. ZHA → Zigbee2MQTT? Pair the devices there first. They are matched by their Zigbee address, serial number or MAC address – names don't matter.",
    from: "From",
    to: "To",
    findPairs: "Find pairs",
    matches: "{n} found",
    noTargets: "Not found anywhere else",
    noTargetsHint: "None of your {source} devices is in another integration yet. Pair them in the integration you are moving to first – then it shows up here.",
    pairsFound: "{n} devices found in both",
    noPairs: "No device was found in both. Pair them in {target} first.",
    by_ieee: "Zigbee address",
    by_serial: "serial number",
    by_mac: "MAC address",
    entitiesMatched: "{m}/{t} entities",
    missing: "{n} devices in {source} have no partner in {target} yet.",
    renameZ2m: "Same name in Zigbee2MQTT",
    renameZ2mHint: "The device gets its Home Assistant name in Zigbee2MQTT too. Entity IDs are not changed.",
    moveN: "Move {n} devices",
    migrateDone: "{d} devices moved",
    migrateDoneText: "{n} entities moved over with their history. Each device can be undone under Replaced.",
    all: "All",
    none: "None",
    dryRun: "Test first",
    dryWorking: "Testing…",
    planning: "Getting ready…",
    planningHint: "Pairing the entities and checking automations – asking the AI if something is unclear. This can take a few seconds.",
    dryTitle: "Test run – nothing has been changed",
    dryMoreUnused: "{n} more, not used anywhere – show",
    dryAllUnused: "{n} entities, none used anywhere – show",
    sumMoved: "Move over",
    sumUpdated: "Updated",
    sumButtons: "Buttons",
    sumCheck: "To check",
    usedIn: "Used in",
    notUsed: "Not used anywhere",
    dryUpdated: "Updated automatically",
    dryCheck: "Check these yourself",
    dryAllGood: "Nothing for you to check",
    dryNewName: "New device",
    dryOldName: "Gets the name",
    dryIntro: "This is what would happen. Go back and press the button to do it for real.",
    dryEntities: "Takes over the old names and history",
    dryDropped: "Removed – no match on the new device",
    dryOwn: "New – keep their own entity ID",
    dryDevice: "{from} is renamed {to}",
    dryArea: "Area: {area}",
    dryRemove: "The old device is removed from its integration",
    dryKeep: "The old device is kept",
    dryZ2m: "Renamed in Zigbee2MQTT to {name}",
    dryUsers: "Automations, scripts and scenes that are pointed at the new device",
    dryTriggers: "Button triggers that are translated",
    byHand: "change by hand in {file}",
    dryUnresolved: "Button triggers you must check yourself",
    dryDashboards: "Dashboards updated",
    dryIntegrations: "Other integrations updated",
    dryBack: "Back",
  },
  da: {
    mtNotice: "{name} har {n} gamle Matter-parringer liggende – ryd op", mtSure: "Tryk igen: de gamle parringer af {name} fjernes, den virkende beholder sine ID'er", mtDone: "Færdig – {name} er ryddet op", mtPartly: "{name}: ryddet op i Home Assistant, men Matter-serveren kunne ikke fjerne alle gamle parringer",
    succNotice: "{name} er parret igen – {n} entiteter kan få deres gamle ID tilbage", succSure: "Tryk igen: {name} får sine gamle ID'er, historik og automationer tilbage", succDone: "Færdig – {name} virker igen med de gamle ID'er", 
    renameAfterT: "Skal den hedde {name} fra nu af?", renameAfterH: "Navne og entity-id'er hedder stadig {old}. Ét tryk giver dem det nye navn, og automationer, scripts og dashboards rettes med - det kan fortrydes.", renameAfterB: "Omdøb til {name}", renameNames: "Navne der ændres ({n})", 
    pfReviewTitle: "Flyt en nedskrevet enhed", pfPairs: "Entitets-id'er den får tilbage", pfTaken: "bruges et andet sted – røres ikke", pfSkippedTitle: "Flyttes ikke", pfTranslate: "Knap-triggere oversættes til den nye integration.",
    bulkStale: "Navnene er ændret siden forhåndsvisningen – forhåndsvis igen før omdøbning.", ghostUnmatched: "Nogle steder kan ikke parres sikkert – ret dem selv først. Intet er ændret.",
    // Ghosts, proof, bulk rename, energy.
    ghostsTab: "Slettet, stadig brugt", ghostsTitle: "Enheder der er slettet, men stadig bruges", ghostsHint: "Automatiseringer og scripts der stadig peger på en enhed, som ikke findes mere. Peg dem på den enhed, der har taget dens plads.", ghostsNone: "Ingen automatisering eller script bruger en slettet enhed.", ghostNotice: "Slettede enheder der stadig bruges: {n}", ghostName: "Slettet enhed", ghostWhat: "Bruges til", ghostWhere: "Bruges i", ghostPoint: "Peg på en ny enhed", ghostPick: "Hvilken enhed tager dens plads?", ghostUses: "{n} automatiseringer og scripts kommer til at pege på {name}.", ghostMatched: "{m} triggere og betingelser parret med dens entiteter.", ghostLeft: "Tjek selv", ghostApply: "Peg på {name}", ghostDone: "Peger nu på {name}. Kan fortrydes.", ghostUndone: "Fortrudt – de gamle linjer er tilbage.", ghostUndoList: "Peget på en ny enhed for nylig", ghostErr: "Det kunne ikke lade sig gøre ({e}). Søg igen.", verifyTitle: "Bevis for at det virker", verifyWaiting: "venter på at den melder sig", verifyReported: "har meldt sig", verifyAll: "Alle entiteter har meldt sig siden udskiftningen.", verifyStopped: "Holdt op med at tjekke efter 2 minutter. Udløs enheden, og tjek igen.", verifyAgain: "Tjek igen", verifyChecking: "Tjekker hvert 10. sekund…", triggerNotOffered: "Den nye enhed har ikke denne trigger – tjek automatiseringen", triggerNoMatch: "Ingen tilsvarende trigger på den nye enhed – tjek automatiseringen", energyContinues: "Energi-dashboardet fortsætter fra {hour}, totalerne bevares", energyNext: "næste hele time", energyNumbers: "{entity}: gammel måler {before} {unit} → ny måler {after} {unit}", energyJumpOut: "{entity}: springet på {amount} {unit} trækkes fra", bulkStart: "Omdøb flere", bulkPick: "Vælg de enheder der skal omdøbes", bulkNext: "Næste ({n})", bulkTitle: "Omdøb {n} enheder", bulkPreview: "Forhåndsvis", bulkDo: "Omdøb {n}", bulkLine: "{n} entitets-id'er ændres, {p} steder opdateres", bulkSame: "Samme navn – springes over", bulkFailed: "Ikke omdøbt: {e}", bulkDoneLine: "Omdøbt – {n} entitets-id'er", bulkHint: "De omdøbes én ad gangen. Hjælpere og dine egne YAML-filer ændres ikke her – forhåndsvisningen viser, hvad du selv skal rette.", bulkWorking: "Omdøber {i} af {n}…",
    // Redesign (stepper, Tools menu, review, receipt).
    toolsHint: "Fortryd, oprydning, omdøbning og mere finder du under", tools: "Værktøjer", toolsActivity: "Aktivitet og fortryd", toolsChecks: "Enhedstjek", toolsRename: "Omdøb enhed", toolsStats: "Statistik", toolsCleanup: "Oprydning", toolsMore: "Flere værktøjer", startSub: "Par den nye enhed i Home Assistant først.", stepReview: "Gennemse", stepsLabel: "Trin", stepGo: "Tilbage til trin {n}: {name}", filterBtn: "Filtrér efter integration", pairFirst: "Kan du ikke se den nye enhed? Par den i Home Assistant først, og opdatér så.", refreshDevices: "Opdatér enheder", noDevices: "Ingen enheder endnu. Tilføj en i Home Assistant, og opdatér så.", noEligible: "Ingen enhed kan overtage endnu. Par den nye enhed i Home Assistant først.", noHits: "Ingen enheder passer.", clearFilters: "Ryd filtre", moreHits: "Viser {n} af {t} – søg for at finde resten.", devicesFound: "{n} enheder", loading: "Henter…", deadNotice: "Enheder uden forbindelse: {n}", reviewTitle: "Gennemse udskiftningen", matchesTitle: "Entiteter", matchedOf: "{m} af {t} parret", editMatches: "Ret parringer", doneEditing: "Færdig", noMatch: "Intet match – fjernes", matchMore: "+{n} mere", whatMoves: "Det flytter med", movesAutomations: "Automatiseringer, scripts og scener", movesDashboards: "Dashboards", movesHistory: "Historik", movesButtons: "Knap-triggere", refsToUpdate: "{n} henvisninger skal opdateres", refToUpdate: "1 henvisning skal opdateres", refsNoUpdate: "Intet at opdatere", buttonsToTranslate: "{n} skal oversættes", historyContinues: "Fortsætter på {n} entitets-id'er", needsAttention: "Kræver opmærksomhed", exactChanges: "Præcise id'er, scripts, scener, triggere, indstillinger og YAML", optionsTitle: "Valg", previewLoading: "Undersøger hvad der ændres…", previewReady: "Forhåndsvisningen er klar.", previewFailed: "Kunne ikke lave forhåndsvisningen: {e}", retryPreview: "Prøv forhåndsvisning igen", replaceDevice: "Udskift enhed", doneReplaced: "{name} er udskiftet", doneAttention: "Udskiftningen kræver opmærksomhed", receiptTitle: "Det blev gjort", receiptIds: "{n} entitets-id'er overtaget med deres historik", receiptOpen: "Mangler stadig", checkSuggest: "Udløs {name}, og se at den opdaterer i Home Assistant.", openDevice: "Åbn enheden", viewActivity: "Se aktivitet og fortryd", activityEmpty: "Intet gjort endnu – udskiftninger, omdøbninger og byt vises her, klar til at fortryde.",
    leftMaybe: "Måske væk",
    leftMaybeHint: "Kan også være en enhed, der er slukket, fx en Chromecast eller et TV – slet kun det, du ved er væk.",
    refsTabLinks: "Døde henvisninger",
    refsTabLeft: "Rester",
    statsTab: "Statistik",
    statsTitle: "Efterladt statistik",
    statsHint: "Langtidsstatistik (energi, temperatur …) fra entiteter, der er slettet. Giv den til entiteten, der tog over, så historikken fortsætter.",
    statsNone: "Ingen efterladt statistik.",
    statsPeriod: "{a} – {b}",
    statsLast: "Sidste værdi",
    statsTo: "Giv til",
    statsMove: "Flyt statistik",
    statsMoved: "Flyttet – historikken fortsætter i {name}.",
    statsMerged: "{n} timer lagt foran {name}s egen statistik.",
    statsWarnMerge: "{name} har allerede statistik: de gamle timer lægges foran, og tællere fortsætter fra det gamle total. Det kan ikke fortrydes – tag en backup først.",
    statsConfirmMerge: "Flet statistikken sammen? Det kan ikke fortrydes - tag en backup først.",
    statsNoCand: "Ingen entitet med samme enhed - søg efter en.",
    statsSearch: "Find en entitet…",
    statsHasStats: "har statistik",
    statsYesMerge: "Ja, flet dem",
    statsCut: "Begge målere har talt nogle af de samme timer. Vælg den time, hvor {name} tager over: hver time før kommer fra den gamle måler, hver time fra den og frem fra den nye, og totalen fortsætter uden spring. Den gamle statistik slettes bagefter – det kan ikke fortrydes, så tag en backup først.", statsCutGo: "Saml ved denne time", statsCutDone: "Samlet: den gamle måler til {t}, {name} derefter.",
    statsNothing: "Intet at flytte: {name} har allerede data for alle timerne. Den efterladte statistik kan slettes.",
    statsOverlap: "De to har talt de samme timer, så de kan ikke samles uden at miste noget. Intet er ændret.",
    statsNotAlike: "De to måler ikke det samme (enhed eller type). Intet er ændret.",
    statsDelete: "Slet den efterladte statistik",
    statsDeleted: "Den efterladte statistik er slettet.",
    refsWhy: {"chosen": "Valgt af dig", "replaced": "Udskiftet med Replace Device", "renamed": "Omdøbt – det vides med sikkerhed", "same_name": "Samme navn og type i historikken", "guess": "Måske – ud fra navnene"},
    leftHint: "Enheder og entiteter, der helt sikkert er væk – ikke bare slukkede. Ved hver står hvorfor.",
    leftNone: "Ingen rester – intet ligger tilbage.",
    leftWhy: {"integration_removed": "Integrationen er fjernet", "not_in_z2m": "Zigbee2MQTT kender den ikke mere", "not_in_zha": "ZHA kender den ikke mere", "addon_removed": "Add-on'en er afinstalleret", "not_provided": "Integrationen leverer den ikke mere"},
    leftRemove: "Slet valgte ({n})",
    leftAll: "Vælg alle",
    leftEntities: "{n} entiteter",
    leftDone: "{n} slettet.",
    leftSettling: "Home Assistant er lige startet – entiteter, som integrationer ikke leverer mere, vises efter 10 minutter.",
    leftScan: "Find rester",
    leftWarn: "Slettede rester kan ikke fortrydes – men de er helt sikkert væk.",
    refsTitle: "Døde henvisninger",
    refsHint: "Automationer, scripts, scener og dashboards, der peger på et entity-id, der ikke findes mere – fx efter en genparring eller omdøbning. Selve enheden kan sagtens virke.",
    refsCard: "Døde henvisninger",
    refsCardText: "Find automationer og dashboards, der peger på entity-id'er, der ikke findes mere.",
    refsReview: "Scan",
    refsMissing: "Gammelt id",
    refsBest: "Hedder nu nok",
    refsNone: "Ingen døde henvisninger – alt peger på entiteter, der findes.",
    refsRescan: "Scan igen",
    refsPointsAt: "peger på",
    refsAll: "Alle",
    refsShowMore: "Vis {n} mere",
    refsSureOnly: "Sikre bud",
    refsFixSure: "Ret alle sikre ({n})",
    refsOrphan: "Glemt entitet",
    refsUsedIn: "Bruges i",
    refsSure: "{p} % sikker",
    refsMove: "Flyt hertil",
    refsPlaces: "Se alle steder",
    refsRemove: "Slet den gamle",
    refsIgnore: "Ignorér",
    refsUnignore: "Vis igen",
    refsNoMatch: "Intet godt bud – ret den selv, eller slet den gamle entitet.",
    refsIgnored: "Ignorerede ({n})",
    refsDone: "{n} flyttet – kan fortrydes under historik.",
    refsRemoved: "Den gamle entitet er slettet.",
    refsAlsoRemove: "Slet også glemte gamle entiteter",
    refsScanning: "Leder …",
    refsOther: "Andet bud",
    refsMore: "+{n} mere",
    refsSafe: "Intet ændres, før du trykker. Alt kan fortrydes.",
    refsKind: {"automation": "Automation", "script": "Script", "scene": "Scene", "dashboard": "Dashboard"},
    followFixed: "Det nye id bruges alle steder",
    followRestored: "Entiteten fik sit gamle id igen",
    historyAll: "Historik ({n})",
    historyBtn: "Historik",
    refsOpenHistory: "Åbn historik",
    refsSearch: "Find en anden entitet…",
    newTab: "Åbn i en ny fane",
    dryOldMarked: "Den gamle enhed kommer til at hedde {name}, så du kan se, den kan slettes",
    title: "Udskift enhed",
    heroTitle: "Er en enhed død?",
    heroText: "Par den nye først. Så overtager den den gamles navn, entity-id'er og historik – dine automatiseringer og dashboards virker videre.",
    start: "Udskift en enhed",
    leftoversTitle: "Rester efter flytning",
    leftoversHint: "Allerede flyttet – men den gamle integration kender stadig den gamle enhed. Fjern den, så den ikke kommer igen med nye navne.",
    movedTo: "Flyttet til {name}",
    removeLeftover: "Fjern den gamle",
    removeFailed: "Kunne ikke fjernes her – fjern den i {integration}.",
    dead: "Uden kontakt",
    deadHint: "Ikke nødvendigvis i stykker – ofte fladt batteri, en pære slukket på kontakten eller for langt væk.",
    batteryLast: "Batteri sidst: {n} %",
    batteryLow: "Batteri sidst: {n} % – skift batteriet først",
    maybeOff: "Slukket på kontakten, eller for langt væk?",
    hide: "Skjul – den er bare slukket",
    unhide: "Vis igen",
    showHidden: "{n} skjulte – vis",
    hideHidden: "Skjul de skjulte",
    noDead: "Alt melder sig.",
    deadFor: "Ingen kontakt i {t}",
    twin: "Mulig afløser",
    replaceWith: "Udskift med {name}",
    pickReplacement: "Vælg afløser",
    history: "Udskiftet",
    needsAction: "Kræver handling",
    historyDone: "Historik – færdige ({n})",
    todoButtons: "{n} knaptriggere skal tjekkes",
    todoIds: "{n} entity-id'er kan ryddes op",
    markDone: "Marker som færdig",
    openEdit: "Åbn",
    undo: "Fortryd",
    undone: "Fortrudt",
    moved: "{n} entiteter flyttet",
    pickTitle: "Hvilken enhed skal udskiftes?",
    old: "Gammel enhed",
    new: "Ny enhed",
    choose: "Vælg…",
    deadGroup: "Uden kontakt",
    allGroup: "Alle enheder",
    newestGroup: "Nyeste først",
    next: "Næste",
    back: "Tilbage",
    tookOver: "overtager",
    deadTag: "uden kontakt",
    matchTitle: "Hvad hører sammen",
    matchText: "For hver gammel entitet er den matchende valgt. Ret den, hvis den er forkert.",
    removed: "— fjernes",
    keepsOwn: "Nye, beholder deres eget entity-id",
    usesDevice: "Automatiseringer og scripts, der bruger selve den gamle enhed",
    usesDeviceHint: "De bliver opdateret. Bruger den nye enhed en anden integration, så tjek deres enhedstriggere.",
    removeOld: "Fjern den gamle enhed",
    removeOldHint: "Nødvendigt, for at navnene bliver ledige. Er den stadig i dit Zigbee-netværk, så fjern den også der.",
    replace: "Udskift nu",
    working: "Udskifter…",
    doneTitle: "{name} er udskiftet",
    doneText: "{n} entiteter er flyttet med deres historik. Automatiseringer og dashboards virker videre.",
    keptOld: "Den gamle enheds integration tillod ikke at fjerne den her – fjern den dér, så den ikke kommer igen.",
    undoHint: "Fortryd giver den nye enhed dens egne navne tilbage. Den gamle kommer kun igen, hvis dens integration finder den.",
    home: "Færdig",
    duplicate: "To gamle entiteter peger på den samme nye.",
    sameDevice: "Vælg to forskellige enheder.",
    error: "Noget gik galt: {e}",
    reloadFailed: "Gemt, men {list} kunne ikke genindlæses, så ændringerne virker ikke endnu. Home Assistant siger: {e}",
    reloadAgain: "Prøv igen",
    reload_automation: "automationer",
    reload_script: "scripts",
    reload_scene: "scener",
    minutes: "{n} min",
    hours: "{n} t",
    days: "{n} dage",
    checksTitle: "Tjek efter flytningen",
    outside: "Bruges uden for Home Assistant – ret det selv dér: {list}",
    yamlDashboards: "YAML-dashboards, der nævner den gamle enhed – ret dem selv: {list}",
    droppedUsed: "{name} har ingen match, men bruges i: {where}",
    valuesDiffer: "{name}: den nye har ikke {missing} (den har {new}). Automatiseringer, der bruger de værdier, skal rettes.",
    unitDiffers: "{name}: enheden skifter fra {old} til {new}.",
    unitEnergy: "{name}: enheden skifter fra {old} til {new} – det ødelægger energistatistikken. Ret det under Udviklerværktøjer → Statistik bagefter.",
    stateClassDiffers: "{name}: skifter fra {old} til {new} – langtidsstatistikken kan starte forfra.",
    statisticsGone: "{name}: den nye gemmer ingen langtidsstatistik. Bagefter spørger Home Assistant, hvad der skal ske med den gamle (Udviklerværktøjer → Statistik).",
    deviceActions: "Enhedshandlinger fra den gamle integration kan ikke flyttes: {list}",
    otherIntegrations: "Ret selv i disse integrationer: {list}",
    packagesByHand: "Ret selv i packages: {list}",
    fixTitle: "Den kan også rette disse",
    fixHint: "Sæt flueben ved de hjælpere, der må rettes. De rettes via deres egen indstillingsside.",
    handTitle: "Ret selv i dine egne filer",
    handLine: "linje {n}",
    handLines: "{n} linjer – tryk for at se",
    handLine1: "1 linje – tryk for at se",
    fixDone: "Rettet efter dit ok: {list}",
    fixFailed: "Kunne ikke rettes (ret selv): {list}",
    drySettings: "Indstillinger, der kopieres til den nye enhed",
    settingsDone: "Indstillinger kopieret til den nye enhed: {n}",
    settingsFailed: "Indstillinger ikke kopieret: {list}",
    z2mTitle: "Zigbee2MQTT: bindinger og kalibrering",
    zhaTitle: "ZHA: grupper og bindinger", zhaGroups: "Kommer med i grupperne: {list}", zhaOut: "Bindes igen til: {list}", zhaInto: "Bindes igen fra: {list}", zhaUnread: "Den gamle enhed svarede ikke (sover eller er væk), så dens egne bindinger kunne ikke læses. Var det en fjernbetjening bundet til en lampe, så bind den igen i ZHA: tryk på en knap på fjernbetjeningen og brug Bind.", zhaGroupBinds: "Den var bundet til {n} ZHA-gruppe(r) – bind den nye til gruppen i ZHA.", zhaDone: "ZHA: {g} gruppe(r) og {b} binding(er) lavet igen.", zhaFailed: "ZHA kunne ikke: {list}",
    z2mGone: "Den gamle enhed er ikke længere i Zigbee2MQTT, så dens bindinger og kalibrering kan ikke læses.",
    z2mNoData: "Zigbee2MQTT's enhedsliste kunne ikke læses, så bindinger og kalibrering flyttes ikke.",
    z2mSkipped: "{n} bindinger passer ikke til den nye enhed og springes over.",
    z2mWake: "Batterienheder tager imod, når de vågner – tryk på en knap på dem.",
    z2mDone: "Zigbee2MQTT: {b} bindinger og {c} kalibreringer sendt.",
    yamlFix: "Ret mine egne YAML-filer",
    yamlFixHint: "Kun hele id'er ændres. Hver fil tages backup af ved siden af sig selv først (.bak-replace-device-…), og Fortryd sætter den tilbage.",
    yamlEsphome: "ESPHome-filer: installér dem på enheden igen bagefter.",
    yamlBroken: "Kan ikke rettes sikkert, ret selv: {list}",
    yamlDone: "Rettet i dine egne filer: {list}",
    yamlRestart: "Ændringer på configuration.yaml-niveau kan kræve en genstart af Home Assistant.",
    yamlFailed: "Ikke rettet (ret selv): {list}",
    dashboardsUpdated: "Dashboards, der opdateres: {list}",
    phoneMsgs: "Beskeder til den gamle telefon går til den nye: {from} → {to}",
    warnCount: "{n} ting at tjekke",
    groupsTitle: "Zigbee-grupper",
    groupsText: "Grupper, der er lavet igen i den nye integration med samme navn, overtager den gamle gruppes entity-id og historik.",
    noGroups: "Der blev ikke fundet grupper med samme navn. Lav gruppen igen i den nye integration – med samme navn – så dukker den op her.",
    unsureTag: "tjek",
    aiFailed: "AI'en kunne ikke svare ({e}) – det, den skulle have hjulpet med, er markeret til at tjekke.",
    aiQuota: "AI'ens kvote for i dag er brugt op – det, den skulle have hjulpet med, er markeret til at tjekke. Den virker igen i morgen.",
    rememberedTag: "{n} navne huskes",
    eventTypesDiffer: "{name}: trykkene hedder noget andet nu ({missing} → {new}). Automatiseringer, der tjekker typen af tryk, skal rettes.",
    unsureLine: "Usikkert: {name} → {new}. Tjek at det er det samme.",
    aiTag: "AI",
    aiHint: "Nogle entiteter fandt ingen match. Tilslut AI under Indstillinger → Enheder og tjenester → Udskift enhed → Konfigurer, så hjælper den.",
    triggersDone: "{n} knaptriggere er oversat til den nye integration.",
    triggersOpen: "Tjek disse knaptriggere – der blev ikke fundet et match:",
    recheck: "Tjek knapper igen",
    tidy: "Ryd op i entity-id'er",
    tidyHint: "Entiteter, som kun den nye enhed har, får id'er efter enhedens navn ligesom de andre. Automatiseringer og dashboards rettes med.",
    tidyNone: "Alle entity-id'er følger allerede enhedens navn.",
    tidyApply: "Omdøb {n}",
    tidyDone: "{n} entity-id'er omdøbt.",
    dryOwnRenamed: "Nye – får id efter enhedens navn",
    recheckDone: "{n} knaptriggere oversat. Skal stadig tjekkes: {open}",
    recheckNone: "Der er ingen knaptriggere tilbage at oversætte.",
    pressOnce: "Tryk på hver knap én gang, så Zigbee2MQTT melder den til Home Assistant.",
    edit: "Ret",
    editTitle: "Ret navne",
    editIntro: "Ret hvilken entitet på den nye enhed der har hvert navn. Selve enheden flyttes ikke – den bliver i {integration}.",
    noneOption: "— ingen (navnet forsvinder)",
    save: "Gem",
    giveBack: "Giv den nye enhed dens egne navne tilbage",
    giveBackWarn: "Den gamle enhed kommer ikke tilbage, og automatiseringer, der bruger de gamle navne, holder op med at virke. Vil du tilbage til den gamle integration? Par enheden dér og lav en ny udskiftning.",
    cancel: "Annullér",
    giveBackYes: "Ja, giv navnene tilbage",
    namesBack: "Navne givet tilbage",
    undoAll: "Fortryd alle",
    redo: "Gentag",
    redoAll: "Gentag alle",
    notMoved: "Kunne ikke flyttes (se loggen): {list}",
    energyJump: "Måler {entity}: den nye viser {amount} {unit} mere end den gamle gjorde. Det hop tages ud af energi-dashboardet, når timen er skrevet.",
    kindChanged: "{from} er en {kind} på den nye enhed: den bliver til {to}, og automationer og dashboards følger med. Handlinger som switch.turn_on skal ændres til {kind}.turn_on i hånden.",
    batchRow: "{n} enheder flyttet",
    pickOld: "Hvilken enhed skal udskiftes?",
    pickNew: "Hvilken enhed overtager?",
    search: "Søg på navn, område eller model…",
    allIntegrations: "Alle integrationer",
    sameHardware: "samme enhed",
    sameModel: "samme model",
    newTag: "ny",
    noResults: "Intet fundet.",
    change: "Skift",
    migrateTitle: "Flyt mange enheder",
    migrateStart: "Flyt mange enheder",
    groupTag: "Gruppe",
    renameStart: "Omdøb en enhed eller gruppe",
    swapStart: "Byt to enheder",
    pfStart: "Plan først", pfTitle: "Plan først: skriv dine enheder ned", pfIntro: "Skifter du til en anden integration, hvor de gamle enheder forsvinder, før de nye dukker op? Skriv dem ned først, mens de er her. Nulstil og par dem så i den nye integration én ad gangen, når det passer dig – hver enhed, der dukker op igen, får sit gamle navn, område, entity-id'er og historik tilbage med ét tryk.", pfFrom: "Enheder fra", pfSave: "Skriv {n} enhed(er) ned", pfSaved: "{n} enhed(er) skrevet ned.", pfNone: "Intet skrevet ned endnu.", pfReady: "Klar – fundet igen som {name}", pfWaiting: "Venter – par den i den nye integration", pfStill: "Er her stadig – den kan udskiftes på den almindelige måde", pfMoved: "Flyttet", pfMove: "Flyt nu", pfUndo: "Fortryd", pfRemove: "Fjern fra planen", pfDone: "{name}: {n} entiteter fik deres gamle id'er tilbage.", pfHome: "Din plan: {r} klar til at flytte, {w} venter", pfList: "Skrevet ned", pfGone: "Slettet {date} – dens pas er gemt. Vælg den nye enhed:", pfGive: "Giv den videre", pfGoneNotice: "{n} slettede enhed(er) kan gives videre til en ny", pfPick: "Vælg…",
    phoneStart: "Ny telefon", dryPlain: "{m} entiteter beholder deres id, {u} automatiseringer, scripts og dashboards rettes, {b} knapper oversættes.", dryPlainOk: "Intet at gøre i hånden.", dryPlainCheck: "{c} skal tjekkes i hånden – se nedenfor.", checkTitle: "Tjek at det virker", checkPress: "Tryk på en knap på den nye enhed (eller væk den), så den melder sig.", checkWorks: "Se at {name} viser en værdi eller reagerer.", checkEnergy: "Energi-oversigten passer efter næste hele time.", checkPhone: "Send en testbesked til den nye telefon.", checkUndo: "Fortryd sætter navne, id'er og referencer tilbage. En fjernet gammel enhed skal parres igen først.",
    copyStart: "Kopiér en enheds opsætning",
    swapPickA: "Vælg den første enhed",
    swapPickB: "Byt med …",
    copySettings: "Enhedens egne indstillinger ({n}): {list}", copyPickSrc: "Kopiér opsætningen fra …",
    copyPickDst: "… til den nye enhed",
    swapFirst: "Første enhed",
    copyFrom: "Kopiér fra",
    swapTitle: "Byt {a} og {b}",
    swapText: "De bytter navne, entitets-id'er, rum og automationer. Historikken bliver i rummet.",
    swapNotSame: "Kun to enheder fra samme integration kan bytte.",
    swapNone: "De to har intet at bytte.",
    swapDo: "Byt nu",
    swapDone: "{a} og {b} har byttet plads",
    swapDoneText: "{n} entiteter byttede navn.",
    swapRow: "byttede {n} entiteter",
    copyTitle: "Kopiér opsætningen fra {src} til {dst}",
    copyText: "Automationer og scripts, der bruger {src}, laves igen til {dst}. Du vælger selv hvilke.",
    copyNone: "{src} bruges ikke i nogen automation eller noget script.",
    copyKeeps: "Bruger stadig: {list}",
    copyDo: "Kopiér {n}",
    copyDone: "{n} kopieret til {dst}",
    copyRow: "kopierede {n}",
    renameTitle: "Omdøb en enhed eller gruppe",
    renameText: "Enheden og dens entity-id'er får det nye navn. Automatiseringer, scripts, scener, dashboards og energi-dashboardet følger med, og hjælpere kan du sætte flueben ved. I dine egne YAML-filer viser den hver linje, du skal rette. Historikken følger med.",
    renamePick: "Vælg den enhed eller gruppe, der skal omdøbes",
    newName: "Nyt navn",
    renameDo: "Omdøb",
    renameWorking: "Omdøber…",
    renameEntities: "Entity-id'er, der skifter",
    renameNone: "Ingen entity-id'er skifter – kun enhedens navn.",
    renameFixed: "Rettes automatisk",
    renameYaml: "YAML-filer",
    renameEsphome: "ESPHome – installer enheden igen bagefter",
    renameEnergy: "Energi-dashboardet",
    renameOutside: "Uden for Home Assistant – ret det selv dér",
    renameAlsoZ2m: "Omdøbes også i Zigbee2MQTT",
    renameNothingUses: "Intet andet bruger disse entity-id'er.",
    renameDone: "{name} har fået sit nye navn",
    renameDoneText: "{n} entity-id'er omdøbt og rettet alle de steder, de bruges.",
    renameByHand: "Ændres ikke (håndskrevet konfiguration og andre integrationer) – ret selv entity-id'erne:",
    renamedLine: "Omdøbt · {n} entity-id'er",
    sumIds: "Entity-id'er",
    sumPlaces: "Steder",
    migrateText: "Skal du flytte til en anden integration, fx ZHA → Zigbee2MQTT? Par enhederne dér først. De matches på deres Zigbee-adresse, serienummer eller MAC-adresse – navnene er ligegyldige.",
    from: "Fra",
    to: "Til",
    findPairs: "Find par",
    matches: "{n} fundet",
    noTargets: "Ikke fundet andre steder",
    noTargetsHint: "Ingen af dine {source}-enheder findes i en anden integration endnu. Par dem først i den integration, du vil flytte til – så dukker den op her.",
    pairsFound: "{n} enheder fundet begge steder",
    noPairs: "Ingen enheder blev fundet begge steder. Par dem i {target} først.",
    by_ieee: "Zigbee-adresse",
    by_serial: "serienummer",
    by_mac: "MAC-adresse",
    entitiesMatched: "{m}/{t} entiteter",
    missing: "{n} enheder i {source} har ingen partner i {target} endnu.",
    renameZ2m: "Samme navn i Zigbee2MQTT",
    renameZ2mHint: "Enheden får også sit Home Assistant-navn i Zigbee2MQTT. Entity-id'erne ændres ikke.",
    moveN: "Flyt {n} enheder",
    migrateDone: "{d} enheder er flyttet",
    migrateDoneText: "{n} entiteter er flyttet med deres historik. Hver enhed kan fortrydes under Udskiftet.",
    all: "Alle",
    none: "Ingen",
    dryRun: "Test først",
    dryWorking: "Tester…",
    planning: "Gør klar…",
    planningHint: "Parrer entiteterne og tjekker automatiseringer – spørger AI, hvis noget er uklart. Det kan tage nogle sekunder.",
    dryTitle: "Testkørsel – intet er ændret",
    dryMoreUnused: "{n} mere, der ikke bruges nogen steder – vis",
    dryAllUnused: "{n} entiteter, ingen bruges nogen steder – vis",
    sumMoved: "Flyttes over",
    sumUpdated: "Opdateres",
    sumButtons: "Knapper",
    sumCheck: "Skal tjekkes",
    usedIn: "Bruges i",
    notUsed: "Bruges ingen steder",
    dryUpdated: "Opdateres automatisk",
    dryCheck: "Tjek selv disse",
    dryAllGood: "Intet, du skal tjekke",
    dryNewName: "Ny enhed",
    dryOldName: "Får navnet",
    dryIntro: "Sådan ville det gå. Gå tilbage og tryk på knappen for at gøre det for alvor.",
    dryEntities: "Overtager de gamle navne og historik",
    dryDropped: "Fjernes – ingen match på den nye enhed",
    dryOwn: "Nye – beholder deres eget entity-id",
    dryDevice: "{from} omdøbes til {to}",
    dryArea: "Område: {area}",
    dryRemove: "Den gamle enhed fjernes fra sin integration",
    dryKeep: "Den gamle enhed beholdes",
    dryZ2m: "Omdøbes i Zigbee2MQTT til {name}",
    dryUsers: "Automatiseringer, scripts og scener, der peges over på den nye enhed",
    dryTriggers: "Knaptriggere, der oversættes",
    byHand: "ret selv i {file}",
    dryUnresolved: "Knaptriggere, du selv skal tjekke",
    dryDashboards: "Dashboards, der opdateres",
    dryIntegrations: "Andre integrationer, der opdateres",
    dryBack: "Tilbage",
  },
  de: {
    mtNotice: "{name} hat {n} alte Matter-Kopplungen – aufräumen", mtSure: "Nochmal tippen: alte Kopplungen von {name} werden entfernt, die funktionierende behält ihre IDs", mtDone: "Fertig – {name} ist aufgeräumt", mtPartly: "{name}: in Home Assistant aufgeräumt, aber der Matter-Server konnte nicht alle alten Kopplungen entfernen",
    succNotice: "{name} wurde neu gekoppelt – {n} Entitäten können ihre alten IDs zurückbekommen", succSure: "Nochmal tippen: {name} bekommt alte IDs, Verlauf und Automationen zurück", succDone: "Fertig – {name} funktioniert wieder mit den alten IDs", 
    renameAfterT: "Ab jetzt {name} nennen?", renameAfterH: "Namen und Entitäts-IDs heißen noch {old}. Ein Tippen gibt ihnen den neuen Namen, Automationen, Skripte und Dashboards werden mit angepasst - rückgängig machbar.", renameAfterB: "In {name} umbenennen", renameNames: "Namen, die sich ändern ({n})", 
    pfReviewTitle: "Ein aufgeschriebenes Gerät umziehen", pfPairs: "Entitäts-IDs, die es zurückbekommt", pfTaken: "anderswo belegt – bleibt unverändert", pfSkippedTitle: "Nicht übernommen", pfTranslate: "Tasten-Auslöser werden in die neue Integration übersetzt.",
    bulkStale: "Die Namen haben sich seit der Vorschau geändert – erst erneut Vorschau, dann umbenennen.", ghostUnmatched: "Einige Verwendungen lassen sich nicht sicher zuordnen – korrigiere sie zuerst selbst. Nichts wurde geändert.",
    // Ghosts, proof, bulk rename, energy.
    ghostsTab: "Gelöscht, noch benutzt", ghostsTitle: "Bereits gelöschte Geräte, die noch benutzt werden", ghostsHint: "Automationen und Skripte, die noch auf ein Gerät zeigen, das es nicht mehr gibt. Lass sie auf das Gerät zeigen, das seinen Platz eingenommen hat.", ghostsNone: "Keine Automation und kein Skript benutzt ein gelöschtes Gerät.", ghostNotice: "Gelöschte Geräte noch benutzt: {n}", ghostName: "Gelöschtes Gerät", ghostWhat: "Benutzt für", ghostWhere: "Benutzt in", ghostPoint: "Auf ein neues Gerät zeigen", ghostPick: "Welches Gerät nimmt seinen Platz ein?", ghostUses: "{n} Automationen und Skripte werden auf {name} zeigen.", ghostMatched: "{m} Auslöser und Bedingungen seinen Entitäten zugeordnet.", ghostLeft: "Selbst prüfen", ghostApply: "Auf {name} zeigen", ghostDone: "Zeigt jetzt auf {name}. Lässt sich rückgängig machen.", ghostUndone: "Rückgängig – die alten Zeilen sind zurück.", ghostUndoList: "Kürzlich auf ein neues Gerät gezeigt", ghostErr: "Ging nicht ({e}). Suche erneut.", verifyTitle: "Beweis, dass es funktioniert", verifyWaiting: "wartet auf eine Meldung", verifyReported: "gemeldet", verifyAll: "Jede Entität hat sich seit dem Ersetzen gemeldet.", verifyStopped: "Nach 2 Minuten aufgehört zu prüfen. Löse das Gerät aus und prüfe erneut.", verifyAgain: "Erneut prüfen", verifyChecking: "Prüfe alle 10 Sekunden…", triggerNotOffered: "Das neue Gerät bietet diesen Auslöser nicht – prüfe die Automation", triggerNoMatch: "Kein passender Auslöser am neuen Gerät – prüfe die Automation", energyContinues: "Das Energie-Dashboard läuft ab {hour} weiter, Summen bleiben", energyNext: "der nächsten vollen Stunde", energyNumbers: "{entity}: alter Zähler {before} {unit} → neuer Zähler {after} {unit}", energyJumpOut: "{entity}: der Sprung von {amount} {unit} wird herausgenommen", bulkStart: "Mehrere umbenennen", bulkPick: "Wähle die Geräte zum Umbenennen", bulkNext: "Weiter ({n})", bulkTitle: "{n} Geräte umbenennen", bulkPreview: "Vorschau", bulkDo: "{n} umbenennen", bulkLine: "{n} Entitäts-IDs ändern sich, {p} Stellen werden aktualisiert", bulkSame: "Gleicher Name – übersprungen", bulkFailed: "Nicht umbenannt: {e}", bulkDoneLine: "Umbenannt – {n} Entitäts-IDs", bulkHint: "Sie werden nacheinander umbenannt. Helfer und deine eigenen YAML-Dateien werden hier nicht geändert – die Vorschau zeigt, was du selbst ändern musst.", bulkWorking: "Benenne {i} von {n} um…",
    // Redesign (stepper, Tools menu, review, receipt).
    toolsHint: "Rückgängig, Aufräumen, Umbenennen und mehr findest du unter", tools: "Werkzeuge", toolsActivity: "Aktivität & Rückgängig", toolsChecks: "Geräteprüfung", toolsRename: "Gerät umbenennen", toolsStats: "Statistiken", toolsCleanup: "Aufräumen", toolsMore: "Weitere Werkzeuge", startSub: "Kopple das neue Gerät zuerst in Home Assistant.", stepReview: "Prüfen", stepsLabel: "Schritte", stepGo: "Zurück zu Schritt {n}: {name}", filterBtn: "Nach Integration filtern", pairFirst: "Neues Gerät nicht dabei? Kopple es zuerst in Home Assistant und aktualisiere dann.", refreshDevices: "Geräte aktualisieren", noDevices: "Noch keine Geräte. Füge eines in Home Assistant hinzu und aktualisiere dann.", noEligible: "Noch kann kein Gerät übernehmen. Kopple das neue Gerät zuerst in Home Assistant.", noHits: "Keine passenden Geräte.", clearFilters: "Filter löschen", moreHits: "{n} von {t} angezeigt – suche, um den Rest zu finden.", devicesFound: "{n} Geräte", loading: "Wird geladen…", deadNotice: "Geräte ohne Verbindung: {n}", reviewTitle: "Ersetzen prüfen", matchesTitle: "Entitäten", matchedOf: "{m} von {t} zugeordnet", editMatches: "Zuordnungen ändern", doneEditing: "Fertig", noMatch: "Keine Entsprechung – wird entfernt", matchMore: "+{n} weitere", whatMoves: "Was übernommen wird", movesAutomations: "Automationen, Skripte und Szenen", movesDashboards: "Dashboards", movesHistory: "Verlauf", movesButtons: "Tasten-Auslöser", refsToUpdate: "{n} Verweise zu aktualisieren", refToUpdate: "1 Verweis zu aktualisieren", refsNoUpdate: "Nichts zu aktualisieren", buttonsToTranslate: "{n} zu übersetzen", historyContinues: "Läuft weiter auf {n} Entitäts-IDs", needsAttention: "Braucht Aufmerksamkeit", exactChanges: "Genaue IDs, Skripte, Szenen, Auslöser, Einstellungen und YAML", optionsTitle: "Optionen", previewLoading: "Prüfe, was sich ändert…", previewReady: "Vorschau bereit.", previewFailed: "Vorschau nicht möglich: {e}", retryPreview: "Vorschau erneut versuchen", replaceDevice: "Gerät ersetzen", doneReplaced: "{name} ersetzt", doneAttention: "Ersetzen braucht Aufmerksamkeit", receiptTitle: "Erledigt", receiptIds: "{n} Entitäts-IDs mit ihrem Verlauf übernommen", receiptOpen: "Noch offen", checkSuggest: "Löse {name} aus und prüfe, dass es sich in Home Assistant aktualisiert.", openDevice: "Gerät öffnen", viewActivity: "Aktivität & Rückgängig ansehen", activityEmpty: "Noch nichts getan – Ersetzungen, Umbenennungen und Tausche erscheinen hier und lassen sich rückgängig machen.",
    leftMaybe: "Vielleicht weg",
    leftMaybeHint: "Kann auch ein ausgeschaltetes Gerät sein, z. B. ein Chromecast oder TV – nur entfernen, was sicher weg ist.",
    refsTabLinks: "Tote Verweise",
    refsTabLeft: "Reste",
    statsTab: "Statistik",
    statsTitle: "Zurückgelassene Statistiken",
    statsHint: "Langzeitstatistiken (Energie, Temperatur …) von gelöschten Entitäten. Gib sie der Entität, die übernommen hat, damit der Verlauf weitergeht.",
    statsNone: "Keine zurückgelassenen Statistiken.",
    statsPeriod: "{a} – {b}",
    statsLast: "Letzter Wert",
    statsTo: "Geben an",
    statsMove: "Statistik verschieben",
    statsMoved: "Verschoben – der Verlauf geht in {name} weiter.",
    statsMerged: "{n} Stunden vor die eigene Statistik von {name} gelegt.",
    statsWarnMerge: "{name} hat bereits Statistiken: die alten Stunden kommen davor, und Zähler laufen ab der alten Summe weiter. Nicht rückgängig machbar – erst ein Backup machen.",
    statsConfirmMerge: "Statistiken zusammenführen? Nicht rückgängig machbar - erst ein Backup machen.",
    statsNoCand: "Keine Entität mit derselben Einheit - suche eine.",
    statsSearch: "Entität suchen…",
    statsHasStats: "hat Statistik",
    statsYesMerge: "Ja, zusammenführen",
    statsCut: "Beide Zähler haben einige gleiche Stunden gezählt. Wähle die Stunde, ab der {name} übernimmt: jede Stunde davor kommt vom alten Zähler, jede ab dann vom neuen, und die Summe läuft ohne Sprung weiter. Die alte Statistik wird danach gelöscht – das lässt sich nicht rückgängig machen, also vorher ein Backup machen.", statsCutGo: "Ab dieser Stunde zusammenführen", statsCutDone: "Zusammengeführt: der alte Zähler bis {t}, danach {name}.",
    statsNothing: "Nichts zu verschieben: {name} hat bereits Daten für alle Stunden. Die zurückgelassene Statistik kann gelöscht werden.",
    statsOverlap: "Beide haben dieselben Stunden gezählt und lassen sich nicht ohne Verlust zusammenführen. Nichts wurde geändert.",
    statsNotAlike: "Die beiden messen nicht dasselbe (Einheit oder Art). Nichts wurde geändert.",
    statsDelete: "Zurückgelassene Statistik löschen",
    statsDeleted: "Die zurückgelassene Statistik ist gelöscht.",
    refsWhy: {"chosen": "Von dir gewählt", "replaced": "Mit Replace Device ersetzt", "renamed": "Umbenannt – sicher bekannt", "same_name": "Gleicher Name und Typ im Verlauf", "guess": "Vielleicht – nach den Namen"},
    leftHint: "Geräte und Entitäten, die sicher weg sind – nicht nur ausgeschaltet. Bei jedem steht warum.",
    leftNone: "Keine Reste – nichts ist übrig.",
    leftWhy: {"integration_removed": "Die Integration ist entfernt", "not_in_z2m": "Zigbee2MQTT kennt es nicht mehr", "not_in_zha": "ZHA kennt es nicht mehr", "addon_removed": "Das Add-on ist deinstalliert", "not_provided": "Die Integration liefert es nicht mehr"},
    leftRemove: "Ausgewählte entfernen ({n})",
    leftAll: "Alle wählen",
    leftEntities: "{n} Entitäten",
    leftDone: "{n} entfernt.",
    leftSettling: "Home Assistant ist gerade gestartet – Entitäten, die Integrationen nicht mehr liefern, erscheinen nach 10 Minuten.",
    leftScan: "Reste finden",
    leftWarn: "Entfernte Reste sind nicht rückgängig zu machen – aber sie sind sicher weg.",
    refsTitle: "Tote Verweise",
    refsHint: "Automationen, Skripte, Szenen und Dashboards, die auf eine Entitäts-ID zeigen, die es nicht mehr gibt – z. B. nach neuem Koppeln oder Umbenennen. Das Gerät selbst kann gut funktionieren.",
    refsCard: "Tote Verweise",
    refsCardText: "Automationen und Dashboards finden, die auf nicht mehr vorhandene Entitäts-IDs zeigen.",
    refsReview: "Scannen",
    refsMissing: "Alte ID",
    refsBest: "Heißt jetzt wohl",
    refsNone: "Keine toten Verweise – alles zeigt auf vorhandene Entitäten.",
    refsRescan: "Erneut scannen",
    refsPointsAt: "zeigt auf",
    refsAll: "Alle",
    refsShowMore: "{n} weitere zeigen",
    refsSureOnly: "Sichere Treffer",
    refsFixSure: "Alle sicheren beheben ({n})",
    refsOrphan: "Vergessene Entität",
    refsUsedIn: "Verwendet in",
    refsSure: "{p} % sicher",
    refsMove: "Hierhin verschieben",
    refsPlaces: "Alle Stellen ansehen",
    refsRemove: "Alte entfernen",
    refsIgnore: "Ignorieren",
    refsUnignore: "Wieder zeigen",
    refsNoMatch: "Kein guter Treffer – selbst ändern oder die alte Entität entfernen.",
    refsIgnored: "Ignoriert ({n})",
    refsDone: "{n} verschoben – im Verlauf rückgängig machbar.",
    refsRemoved: "Die alte Entität ist entfernt.",
    refsAlsoRemove: "Vergessene alte Entitäten auch entfernen",
    refsScanning: "Suche …",
    refsOther: "Anderer Treffer",
    refsMore: "+{n} weitere",
    refsSafe: "Nichts ändert sich, bevor du tippst. Alles ist rückgängig machbar.",
    refsKind: {"automation": "Automation", "script": "Skript", "scene": "Szene", "dashboard": "Dashboard"},
    followFixed: "Die neue ID wird überall verwendet",
    followRestored: "Die Entität hat ihre alte ID zurück",
    historyAll: "Verlauf ({n})",
    historyBtn: "Verlauf",
    refsOpenHistory: "Verlauf öffnen",
    refsSearch: "Andere Entität suchen…",
    newTab: "In neuem Tab öffnen",
    dryOldMarked: "Das alte Gerät heißt dann {name}, damit du siehst, dass es gelöscht werden kann",
    needsAction: "Braucht einen Blick",
    historyDone: "Verlauf – erledigt ({n})",
    todoButtons: "{n} Tasten-Auslöser prüfen",
    todoIds: "{n} Entitäts-IDs können aufgeräumt werden",
    markDone: "Als erledigt markieren",
    openEdit: "Öffnen",
    title: "Gerät ersetzen",
    heroTitle: "Ein Gerät ist ausgefallen?",
    heroText: "Kopple zuerst das neue. Es übernimmt dann Namen, Entitäts-IDs und Verlauf des alten – deine Automationen und Dashboards funktionieren weiter.",
    start: "Ein Gerät ersetzen",
    leftoversTitle: "Nach einem Umzug zurückgeblieben",
    leftoversHint: "Schon umgezogen – aber die alte Integration kennt das alte Gerät noch. Entferne es, damit es nicht mit neuen Namen zurückkommt.",
    movedTo: "Umgezogen zu {name}",
    removeLeftover: "Das alte entfernen",
    removeFailed: "Konnte hier nicht entfernt werden – entferne es in {integration}.",
    dead: "Keine Verbindung",
    deadHint: "Nicht unbedingt kaputt – oft eine leere Batterie, eine am Schalter ausgeschaltete Lampe oder außer Reichweite.",
    batteryLast: "Batterie zuletzt: {n} %",
    batteryLow: "Batterie zuletzt: {n} % – zuerst die Batterie wechseln",
    maybeOff: "Am Schalter ausgeschaltet oder außer Reichweite?",
    hide: "Ausblenden – ist nur ausgeschaltet",
    unhide: "Wieder anzeigen",
    showHidden: "{n} ausgeblendet – anzeigen",
    hideHidden: "Ausgeblendete verbergen",
    noDead: "Alle Geräte melden sich.",
    deadFor: "Keine Verbindung seit {t}",
    twin: "Möglicher Ersatz",
    replaceWith: "Durch {name} ersetzen",
    pickReplacement: "Ersatz wählen",
    history: "Ersetzt",
    undo: "Rückgängig",
    undone: "Rückgängig gemacht",
    moved: "{n} Entitäten übernommen",
    pickTitle: "Welches Gerät wird ersetzt?",
    old: "Altes Gerät",
    new: "Neues Gerät",
    choose: "Auswählen…",
    deadGroup: "Keine Verbindung",
    allGroup: "Alle Geräte",
    newestGroup: "Neueste zuerst",
    next: "Weiter",
    back: "Zurück",
    tookOver: "übernimmt",
    deadTag: "keine Verbindung",
    matchTitle: "Was wohin gehört",
    matchText: "Für jede alte Entität ist ein Gegenstück gewählt. Ändere es, wenn es falsch ist.",
    removed: "— entfernt",
    keepsOwn: "Neu, behalten ihre eigene Entitäts-ID",
    usesDevice: "Automationen und Skripte, die das alte Gerät selbst verwenden",
    usesDeviceHint: "Sie werden angepasst. Wenn das neue Gerät eine andere Integration nutzt, prüfe ihre Geräte-Auslöser.",
    removeOld: "Altes Gerät entfernen",
    removeOldHint: "Nötig, damit die Namen frei werden. Ist es noch in deinem Zigbee-Netz, entferne es dort auch.",
    replace: "Jetzt ersetzen",
    working: "Wird ersetzt…",
    doneTitle: "{name} ist ersetzt",
    doneText: "{n} Entitäten mit ihrem Verlauf übernommen. Automationen und Dashboards funktionieren weiter.",
    keptOld: "Die Integration des alten Geräts erlaubt das Entfernen hier nicht – entferne es dort, damit es nicht zurückkommt.",
    undoHint: "Rückgängig gibt dem neuen Gerät seine eigenen Namen zurück. Das alte kommt nur zurück, wenn seine Integration es wiederfindet.",
    home: "Fertig",
    duplicate: "Zwei alte Entitäten zeigen auf dieselbe neue.",
    sameDevice: "Wähle zwei verschiedene Geräte.",
    error: "Etwas ist schiefgelaufen: {e}",
    reloadFailed: "Gespeichert, aber {list} konnten nicht neu geladen werden, daher wirken die Änderungen noch nicht. Home Assistant meldet: {e}",
    reloadAgain: "Erneut versuchen",
    reload_automation: "Automationen",
    reload_script: "Skripte",
    reload_scene: "Szenen",
    minutes: "{n} Min.",
    hours: "{n} Std.",
    days: "{n} Tagen",
    checksTitle: "Nach dem Umzug prüfen",
    outside: "Außerhalb von Home Assistant verwendet – dort selbst ändern: {list}",
    yamlDashboards: "YAML-Dashboards, die das alte Gerät nennen – selbst ändern: {list}",
    droppedUsed: "{name} hat kein Gegenstück, wird aber verwendet in: {where}",
    valuesDiffer: "{name}: das neue hat kein {missing} (es hat {new}). Automationen, die diese Werte nutzen, müssen geändert werden.",
    unitDiffers: "{name}: Einheit ändert sich von {old} zu {new}.",
    unitEnergy: "{name}: Einheit ändert sich von {old} zu {new} – das bricht die Energiestatistik. Behebe es danach unter Entwicklerwerkzeuge → Statistiken.",
    stateClassDiffers: "{name}: ändert sich von {old} zu {new} – die Langzeitstatistik kann neu beginnen.",
    statisticsGone: "{name}: das neue speichert keine Langzeitstatistik. Danach fragt Home Assistant, was mit der alten geschehen soll (Entwicklerwerkzeuge → Statistiken).",
    deviceActions: "Geräte-Aktionen der alten Integration können nicht übernommen werden: {list}",
    otherIntegrations: "Selbst ändern in diesen Integrationen: {list}",
    packagesByHand: "Selbst ändern in Packages: {list}",
    fixTitle: "Das kann es auch ändern",
    fixHint: "Hake die Helfer an, die geändert werden dürfen. Sie werden über ihr eigenes Einstellungsformular geändert.",
    handTitle: "Selbst ändern in deinen eigenen Dateien",
    handLine: "Zeile {n}",
    handLines: "{n} Zeilen – tippen zum Anzeigen",
    handLine1: "1 Zeile – tippen zum Anzeigen",
    fixDone: "Nach deinem OK geändert: {list}",
    fixFailed: "Konnte nicht geändert werden (selbst ändern): {list}",
    drySettings: "Einstellungen, die auf das neue Gerät kopiert werden",
    settingsDone: "Einstellungen auf das neue Gerät kopiert: {n}",
    settingsFailed: "Einstellungen nicht kopiert: {list}",
    z2mTitle: "Zigbee2MQTT: Bindungen und Kalibrierung",
    zhaTitle: "ZHA: Gruppen und Bindungen", zhaGroups: "Kommt in die Gruppen: {list}", zhaOut: "Wieder gebunden an: {list}", zhaInto: "Wieder gebunden von: {list}", zhaUnread: "Das alte Gerät hat nicht geantwortet (schläft oder ist weg), daher konnten seine eigenen Bindungen nicht gelesen werden. War es eine Fernbedienung, die an eine Lampe gebunden war, binde sie in ZHA neu: drücke eine Taste auf der Fernbedienung und nutze Binden.", zhaGroupBinds: "Es war an {n} ZHA-Gruppe(n) gebunden – binde das neue in ZHA an die Gruppe.", zhaDone: "ZHA: {g} Gruppe(n) und {b} Bindung(en) neu erstellt.", zhaFailed: "ZHA konnte nicht: {list}",
    z2mGone: "Das alte Gerät ist nicht mehr in Zigbee2MQTT, daher können seine Bindungen und Kalibrierung nicht gelesen werden.",
    z2mNoData: "Die Geräteliste von Zigbee2MQTT konnte nicht gelesen werden, daher werden Bindungen und Kalibrierung nicht übertragen.",
    z2mSkipped: "{n} Bindungen passen nicht zum neuen Gerät und werden ausgelassen.",
    z2mWake: "Batteriegeräte übernehmen es, wenn sie aufwachen – drücke eine Taste an ihnen.",
    z2mDone: "Zigbee2MQTT: {b} Bindungen und {c} Kalibrierwerte gesendet.",
    yamlFix: "Meine eigenen YAML-Dateien anpassen",
    yamlFixHint: "Nur ganze IDs werden geändert. Von jeder Datei wird zuerst daneben eine Sicherung angelegt (.bak-replace-device-…), und Rückgängig stellt sie wieder her.",
    yamlEsphome: "ESPHome-Dateien: danach erneut auf das Gerät installieren.",
    yamlBroken: "Kann nicht sicher geändert werden, selbst ändern: {list}",
    yamlDone: "In deinen eigenen Dateien angepasst: {list}",
    yamlRestart: "Änderungen auf configuration.yaml-Ebene können einen Neustart von Home Assistant erfordern.",
    yamlFailed: "Nicht geändert (selbst ändern): {list}",
    dashboardsUpdated: "Dashboards angepasst: {list}",
    phoneMsgs: "Nachrichten an das alte Telefon gehen an das neue: {from} → {to}",
    warnCount: "{n} Dinge zu prüfen",
    groupsTitle: "Zigbee-Gruppen",
    groupsText: "Gruppen, die in der neuen Integration mit demselben Namen neu angelegt werden, übernehmen Entitäts-ID und Verlauf der alten Gruppe.",
    noGroups: "Keine Gruppen mit demselben Namen gefunden. Lege die Gruppe in der neuen Integration neu an – mit demselben Namen – dann erscheint sie hier.",
    unsureTag: "prüfen",
    aiFailed: "Die KI konnte nicht antworten ({e}) – wobei sie geholfen hätte, ist zum Prüfen markiert.",
    aiQuota: "Das Tageskontingent der KI ist aufgebraucht – wobei sie geholfen hätte, ist zum Prüfen markiert. Morgen geht es wieder.",
    rememberedTag: "{n} Namen gemerkt",
    eventTypesDiffer: "{name}: die Tastendrücke heißen jetzt anders ({missing} → {new}). Automationen, die die Art des Drückens prüfen, müssen geändert werden.",
    unsureLine: "Nicht sicher: {name} → {new}. Prüfe, ob es dasselbe ist.",
    aiTag: "KI",
    aiHint: "Für einige Entitäten wurde kein Gegenstück gefunden. Verbinde eine KI unter Einstellungen → Geräte & Dienste → Replace Device → Konfigurieren, dann hilft sie.",
    triggersDone: "{n} Tasten-Auslöser wurden in die neue Integration übersetzt.",
    triggersOpen: "Prüfe diese Tasten-Auslöser – kein Gegenstück gefunden:",
    recheck: "Tasten erneut prüfen",
    tidy: "Entitäts-IDs aufräumen",
    tidyHint: "Entitäten, die nur das neue Gerät hat, bekommen IDs nach dem Gerätenamen wie die anderen. Automationen und Dashboards werden mit angepasst.",
    tidyNone: "Alle Entitäts-IDs folgen bereits dem Gerätenamen.",
    tidyApply: "{n} umbenennen",
    tidyDone: "{n} Entitäts-IDs umbenannt.",
    dryOwnRenamed: "Neu – bekommen IDs nach dem Gerätenamen",
    recheckDone: "{n} Tasten-Auslöser übersetzt. Noch zu prüfen: {open}",
    recheckNone: "Keine Tasten-Auslöser mehr zu übersetzen.",
    pressOnce: "Drücke jede Taste einmal, damit Zigbee2MQTT sie Home Assistant meldet.",
    edit: "Ändern",
    editTitle: "Namen ändern",
    editIntro: "Ändere, welche Entität des neuen Geräts welchen Namen hat. Das Gerät selbst wird nicht verschoben – es bleibt in {integration}.",
    noneOption: "— keine (der Name verschwindet)",
    save: "Speichern",
    giveBack: "Dem neuen Gerät seine eigenen Namen zurückgeben",
    giveBackWarn: "Das alte Gerät kommt nicht zurück, und Automationen, die die alten Namen nutzen, funktionieren nicht mehr. Zurück zur alten Integration? Kopple das Gerät dort und mache einen neuen Ersatz.",
    cancel: "Abbrechen",
    giveBackYes: "Ja, Namen zurückgeben",
    namesBack: "Namen zurückgegeben",
    undoAll: "Alle rückgängig",
    redo: "Erneut ausführen",
    redoAll: "Alle erneut ausführen",
    notMoved: "Konnten nicht übernommen werden (siehe Protokoll): {list}",
    energyJump: "Zähler {entity}: der neue zeigt {amount} {unit} mehr als der alte. Dieser Sprung wird aus dem Energie-Dashboard genommen, sobald die Stunde geschrieben ist.",
    kindChanged: "{from} ist auf dem neuen Gerät ein {kind}: daraus wird {to}, Automationen und Dashboards folgen. Aktionen wie switch.turn_on müssen von Hand zu {kind}.turn_on geändert werden.",
    batchRow: "{n} Geräte umgezogen",
    pickOld: "Welches Gerät wird ersetzt?",
    pickNew: "Welches Gerät übernimmt?",
    search: "Name, Bereich oder Modell suchen…",
    allIntegrations: "Alle Integrationen",
    sameHardware: "dasselbe Gerät",
    sameModel: "dasselbe Modell",
    newTag: "neu",
    noResults: "Nichts gefunden.",
    change: "Ändern",
    migrateTitle: "Viele Geräte umziehen",
    migrateStart: "Viele Geräte umziehen",
    groupTag: "Gruppe",
    renameStart: "Gerät oder Gruppe umbenennen",
    swapStart: "Zwei Geräte tauschen",
    pfStart: "Erst planen", pfTitle: "Erst planen: Geräte aufschreiben", pfIntro: "Wechselst du zu einer anderen Integration, bei der die alten Geräte verschwinden, bevor die neuen auftauchen? Schreib sie zuerst auf, solange sie noch da sind. Dann setze sie zurück und kopple sie nacheinander in der neuen Integration, wann es dir passt – jedes Gerät, das wieder auftaucht, bekommt mit einem Tipp seinen alten Namen, Bereich, seine Entitäts-IDs und Historie zurück.", pfFrom: "Geräte aus", pfSave: "{n} Gerät(e) aufschreiben", pfSaved: "{n} Gerät(e) aufgeschrieben.", pfNone: "Noch nichts aufgeschrieben.", pfReady: "Bereit – wiedergefunden als {name}", pfWaiting: "Wartet – kopple es in der neuen Integration", pfStill: "Noch da – es kann normal ersetzt werden", pfMoved: "Umgezogen", pfMove: "Jetzt umziehen", pfUndo: "Rückgängig", pfRemove: "Aus dem Plan entfernen", pfDone: "{name}: {n} Entitäten haben ihre alten IDs zurück.", pfHome: "Dein Plan: {r} bereit, {w} warten", pfList: "Aufgeschrieben", pfGone: "Gelöscht am {date} – sein Pass ist gespeichert. Wähle das neue Gerät:", pfGive: "An das neue übergeben", pfGoneNotice: "{n} gelöschte(s) Gerät(e) können an ein neues übergeben werden", pfPick: "Wählen…",
    phoneStart: "Neues Handy", dryPlain: "{m} Entitäten behalten ihre IDs, {u} Automationen, Skripte und Dashboards werden angepasst, {b} Tasten werden übersetzt.", dryPlainOk: "Nichts von Hand zu tun.", dryPlainCheck: "{c} von Hand zu prüfen – siehe unten.", checkTitle: "Prüfen, ob es funktioniert", checkPress: "Drücke eine Taste am neuen Gerät (oder wecke es), damit es sich meldet.", checkWorks: "Sieh nach, ob {name} einen Wert zeigt oder reagiert.", checkEnergy: "Das Energie-Dashboard stimmt nach der nächsten vollen Stunde.", checkPhone: "Sende eine Testnachricht an das neue Handy.", checkUndo: "Rückgängig setzt Namen, IDs und Verweise zurück. Ein entferntes altes Gerät muss erst neu gekoppelt werden.",
    copyStart: "Einrichtung eines Geräts kopieren",
    swapPickA: "Erstes Gerät wählen",
    swapPickB: "Tauschen mit …",
    copySettings: "Die Einstellungen des Geräts ({n}): {list}", copyPickSrc: "Einrichtung kopieren von …",
    copyPickDst: "… zum neuen Gerät",
    swapFirst: "Erstes Gerät",
    copyFrom: "Kopieren von",
    swapTitle: "{a} und {b} tauschen",
    swapText: "Sie tauschen Namen, Entitäts-IDs, Bereiche und Automationen. Der Verlauf bleibt beim Raum.",
    swapNotSame: "Nur zwei Geräte derselben Integration können tauschen.",
    swapNone: "Diese beiden haben nichts zu tauschen.",
    swapDo: "Jetzt tauschen",
    swapDone: "{a} und {b} haben die Plätze getauscht",
    swapDoneText: "{n} Entitäten haben die Namen getauscht.",
    swapRow: "{n} Entitäten getauscht",
    copyTitle: "Einrichtung von {src} nach {dst} kopieren",
    copyText: "Automationen und Skripte, die {src} nutzen, werden für {dst} neu angelegt. Du wählst, welche.",
    copyNone: "{src} wird in keiner Automation und keinem Skript verwendet.",
    copyKeeps: "Nutzt noch: {list}",
    copyDo: "{n} kopieren",
    copyDone: "{n} nach {dst} kopiert",
    copyRow: "{n} kopiert",
    renameTitle: "Gerät oder Gruppe umbenennen",
    renameText: "Das Gerät und seine Entitäts-IDs bekommen den neuen Namen. Automationen, Skripte, Szenen, Dashboards und das Energie-Dashboard ziehen mit, Helfer kannst du anhaken. Für deine eigenen YAML-Dateien zeigt es jede Zeile, die du ändern musst. Der Verlauf bleibt erhalten.",
    renamePick: "Wähle das Gerät oder die Gruppe zum Umbenennen",
    newName: "Neuer Name",
    renameDo: "Umbenennen",
    renameWorking: "Wird umbenannt…",
    renameEntities: "Entitäts-IDs, die sich ändern",
    renameNone: "Keine Entitäts-IDs ändern sich – nur der Gerätename.",
    renameFixed: "Wird automatisch angepasst",
    renameYaml: "YAML-Dateien",
    renameEsphome: "ESPHome – danach das Gerät neu installieren",
    renameEnergy: "Energie-Dashboard",
    renameOutside: "Außerhalb von Home Assistant – dort selbst ändern",
    renameAlsoZ2m: "Auch in Zigbee2MQTT umbenannt",
    renameNothingUses: "Nichts anderes nutzt diese Entitäts-IDs.",
    renameDone: "{name} hat den neuen Namen",
    renameDoneText: "{n} Entitäts-IDs umbenannt und überall angepasst.",
    renameByHand: "Nicht geändert (handgeschriebene Konfiguration und andere Integrationen) – Entitäts-IDs selbst ändern:",
    renamedLine: "Umbenannt · {n} Entitäts-IDs",
    sumIds: "Entitäts-IDs",
    sumPlaces: "Stellen",
    migrateText: "Umzug in eine andere Integration, z. B. ZHA → Zigbee2MQTT? Kopple die Geräte zuerst dort. Sie werden über ihre Zigbee-Adresse, Seriennummer oder MAC-Adresse zugeordnet – Namen spielen keine Rolle.",
    from: "Von",
    to: "Nach",
    findPairs: "Paare finden",
    matches: "{n} gefunden",
    noTargets: "Nirgendwo sonst gefunden",
    noTargetsHint: "Keines deiner {source}-Geräte ist schon in einer anderen Integration. Kopple sie zuerst in der Integration, in die du umziehst – dann erscheint sie hier.",
    pairsFound: "{n} Geräte in beiden gefunden",
    noPairs: "Kein Gerät in beiden gefunden. Kopple sie zuerst in {target}.",
    by_ieee: "Zigbee-Adresse",
    by_serial: "Seriennummer",
    by_mac: "MAC-Adresse",
    entitiesMatched: "{m}/{t} Entitäten",
    missing: "{n} Geräte in {source} haben noch kein Gegenstück in {target}.",
    renameZ2m: "Gleicher Name in Zigbee2MQTT",
    renameZ2mHint: "Das Gerät bekommt seinen Home-Assistant-Namen auch in Zigbee2MQTT. Entitäts-IDs werden nicht geändert.",
    moveN: "{n} Geräte umziehen",
    migrateDone: "{d} Geräte umgezogen",
    migrateDoneText: "{n} Entitäten mit ihrem Verlauf übernommen. Jedes Gerät kann unter Ersetzt geändert werden.",
    all: "Alle",
    none: "Keine",
    dryRun: "Erst testen",
    dryWorking: "Wird getestet…",
    planning: "Wird vorbereitet…",
    planningHint: "Entitäten werden zugeordnet und Automationen geprüft – bei Unklarheiten wird die KI gefragt. Das kann ein paar Sekunden dauern.",
    dryTitle: "Testlauf – nichts wurde geändert",
    dryMoreUnused: "{n} weitere, nirgends verwendet – anzeigen",
    dryAllUnused: "{n} Entitäten, keine wird verwendet – anzeigen",
    sumMoved: "Übernommen",
    sumUpdated: "Aktualisiert",
    sumButtons: "Tasten",
    sumCheck: "Zu prüfen",
    usedIn: "Verwendet in",
    notUsed: "Nirgends verwendet",
    dryUpdated: "Wird automatisch aktualisiert",
    dryCheck: "Bitte selbst prüfen",
    dryAllGood: "Nichts zu prüfen",
    dryNewName: "Neues Gerät",
    dryOldName: "Bekommt den Namen",
    dryIntro: "So würde es ablaufen. Geh zurück und drücke den Knopf, um es wirklich zu tun.",
    dryEntities: "Übernimmt die alten Namen und den Verlauf",
    dryDropped: "Wird entfernt – kein Gegenstück auf dem neuen Gerät",
    dryOwn: "Neu – behalten ihre eigene Entitäts-ID",
    dryDevice: "{from} wird in {to} umbenannt",
    dryArea: "Bereich: {area}",
    dryRemove: "Das alte Gerät wird aus seiner Integration entfernt",
    dryKeep: "Das alte Gerät bleibt erhalten",
    dryZ2m: "In Zigbee2MQTT umbenannt in {name}",
    dryUsers: "Automationen, Skripte und Szenen, die auf das neue Gerät umgestellt werden",
    dryTriggers: "Tasten-Auslöser, die übersetzt werden",
    byHand: "selbst ändern in {file}",
    dryUnresolved: "Tasten-Auslöser, die du selbst prüfen musst",
    dryDashboards: "Dashboards, die angepasst werden",
    dryIntegrations: "Andere Integrationen, die angepasst werden",
    dryBack: "Zurück",
  },
  sv: {
    mtNotice: "{name} har {n} gamla Matter-parkopplingar kvar – städa", mtSure: "Tryck igen: gamla parkopplingar för {name} tas bort, den som fungerar behåller sina ID:n", mtDone: "Klart – {name} är städad", mtPartly: "{name}: städad i Home Assistant, men Matter-servern kunde inte ta bort alla gamla parkopplingar",
    succNotice: "{name} har parats igen – {n} entiteter kan få tillbaka sina gamla ID:n", succSure: "Tryck igen: {name} får tillbaka sina gamla ID:n, historik och automationer", succDone: "Klart – {name} fungerar igen med de gamla ID:na", 
    renameAfterT: "Ska den heta {name} från och med nu?", renameAfterH: "Namn och entitets-ID heter fortfarande {old}. Ett tryck ger dem det nya namnet, och automationer, skript och dashboards uppdateras - kan ångras.", renameAfterB: "Byt namn till {name}", renameNames: "Namn som ändras ({n})", 
    pfReviewTitle: "Flytta en nerskriven enhet", pfPairs: "Entitets-ID:n den får tillbaka", pfTaken: "används på annat håll – lämnas orört", pfSkippedTitle: "Flyttas inte", pfTranslate: "Knapputlösare översätts till den nya integrationen.",
    bulkStale: "Namnen har ändrats sedan förhandsvisningen – förhandsvisa igen innan du byter namn.", ghostUnmatched: "Vissa användningar kan inte matchas säkert – rätta dem själv först. Inget har ändrats.",
    // Ghosts, proof, bulk rename, energy.
    ghostsTab: "Borttagen, används fortfarande", ghostsTitle: "Enheter som redan tagits bort men fortfarande används", ghostsHint: "Automationer och skript som fortfarande pekar på en enhet som inte finns längre. Låt dem peka på enheten som tagit dess plats.", ghostsNone: "Ingen automation eller inget skript använder en borttagen enhet.", ghostNotice: "Borttagna enheter som används: {n}", ghostName: "Borttagen enhet", ghostWhat: "Används till", ghostWhere: "Används i", ghostPoint: "Peka på en ny enhet", ghostPick: "Vilken enhet tar dess plats?", ghostUses: "{n} automationer och skript kommer att peka på {name}.", ghostMatched: "{m} utlösare och villkor matchade mot dess entiteter.", ghostLeft: "Kontrollera själv", ghostApply: "Peka på {name}", ghostDone: "Pekar nu på {name}. Kan ångras.", ghostUndone: "Ångrat – de gamla raderna är tillbaka.", ghostUndoList: "Nyligen pekade på en ny enhet", ghostErr: "Det gick inte ({e}). Sök igen.", verifyTitle: "Bevis på att det fungerar", verifyWaiting: "väntar på att den rapporterar", verifyReported: "har rapporterat", verifyAll: "Alla entiteter har rapporterat sedan bytet.", verifyStopped: "Slutade kontrollera efter 2 minuter. Utlös enheten och kontrollera igen.", verifyAgain: "Kontrollera igen", verifyChecking: "Kontrollerar var 10:e sekund…", triggerNotOffered: "Den nya enheten erbjuder inte den här utlösaren – kontrollera automationen", triggerNoMatch: "Ingen motsvarande utlösare på den nya enheten – kontrollera automationen", energyContinues: "Energipanelen fortsätter från {hour}, totalerna behålls", energyNext: "nästa hela timme", energyNumbers: "{entity}: gammal mätare {before} {unit} → ny mätare {after} {unit}", energyJumpOut: "{entity}: hoppet på {amount} {unit} tas bort", bulkStart: "Byt namn på flera", bulkPick: "Välj enheterna som ska byta namn", bulkNext: "Nästa ({n})", bulkTitle: "Byt namn på {n} enheter", bulkPreview: "Förhandsvisa", bulkDo: "Byt namn på {n}", bulkLine: "{n} entitets-ID:n ändras, {p} ställen uppdateras", bulkSame: "Samma namn – hoppas över", bulkFailed: "Inte omdöpt: {e}", bulkDoneLine: "Omdöpt – {n} entitets-ID:n", bulkHint: "De döps om en i taget. Hjälpare och dina egna YAML-filer ändras inte här – förhandsvisningen visar vad du själv måste ändra.", bulkWorking: "Byter namn på {i} av {n}…",
    // Redesign (stepper, Tools menu, review, receipt).
    toolsHint: "Ångra, städning, namnbyte och mer finns under", tools: "Verktyg", toolsActivity: "Aktivitet och ångra", toolsChecks: "Enhetskontroll", toolsRename: "Byt namn på enhet", toolsStats: "Statistik", toolsCleanup: "Städning", toolsMore: "Fler verktyg", startSub: "Para ihop den nya enheten i Home Assistant först.", stepReview: "Granska", stepsLabel: "Steg", stepGo: "Tillbaka till steg {n}: {name}", filterBtn: "Filtrera på integration", pairFirst: "Ser du inte den nya enheten? Para ihop den i Home Assistant först och uppdatera sedan.", refreshDevices: "Uppdatera enheter", noDevices: "Inga enheter än. Lägg till en i Home Assistant och uppdatera sedan.", noEligible: "Ingen enhet kan ta över än. Para ihop den nya enheten i Home Assistant först.", noHits: "Inga enheter matchar.", clearFilters: "Rensa filter", moreHits: "Visar {n} av {t} – sök för att hitta resten.", devicesFound: "{n} enheter", loading: "Hämtar…", deadNotice: "Enheter utan kontakt: {n}", reviewTitle: "Granska bytet", matchesTitle: "Entiteter", matchedOf: "{m} av {t} matchade", editMatches: "Ändra matchningar", doneEditing: "Klar", noMatch: "Ingen matchning – tas bort", matchMore: "+{n} till", whatMoves: "Det här flyttas", movesAutomations: "Automationer, skript och scener", movesDashboards: "Instrumentpaneler", movesHistory: "Historik", movesButtons: "Knapputlösare", refsToUpdate: "{n} referenser att uppdatera", refToUpdate: "1 referens att uppdatera", refsNoUpdate: "Inget att uppdatera", buttonsToTranslate: "{n} att översätta", historyContinues: "Fortsätter på {n} entitets-ID:n", needsAttention: "Behöver uppmärksamhet", exactChanges: "Exakta ID:n, skript, scener, utlösare, inställningar och YAML", optionsTitle: "Val", previewLoading: "Kollar vad som ändras…", previewReady: "Förhandsvisningen är klar.", previewFailed: "Kunde inte förhandsvisa: {e}", retryPreview: "Försök förhandsvisa igen", replaceDevice: "Byt enhet", doneReplaced: "{name} är utbytt", doneAttention: "Bytet behöver uppmärksamhet", receiptTitle: "Det här gjordes", receiptIds: "{n} entitets-ID:n överförda med sin historik", receiptOpen: "Kvar att göra", checkSuggest: "Utlös {name} och kontrollera att den uppdateras i Home Assistant.", openDevice: "Öppna enheten", viewActivity: "Visa aktivitet och ångra", activityEmpty: "Inget gjort än – byten, namnbyten och växlingar visas här, redo att ångras.",
    leftMaybe: "Kanske borta",
    leftMaybeHint: "Kan också vara en enhet som är avstängd, t.ex. en Chromecast eller TV – ta bara bort det du vet är borta.",
    refsTabLinks: "Döda hänvisningar",
    refsTabLeft: "Rester",
    statsTab: "Statistik",
    statsTitle: "Kvarlämnad statistik",
    statsHint: "Långtidsstatistik (energi, temperatur …) från entiteter som tagits bort. Ge den till entiteten som tog över, så att historiken fortsätter.",
    statsNone: "Ingen kvarlämnad statistik.",
    statsPeriod: "{a} – {b}",
    statsLast: "Senaste värde",
    statsTo: "Ge till",
    statsMove: "Flytta statistik",
    statsMoved: "Flyttad – historiken fortsätter i {name}.",
    statsMerged: "{n} timmar lagda före {name}s egen statistik.",
    statsWarnMerge: "{name} har redan statistik: de gamla timmarna läggs före, och räknare fortsätter från den gamla summan. Kan inte ångras – ta en backup först.",
    statsConfirmMerge: "Slå ihop statistiken? Kan inte ångras - ta en backup först.",
    statsNoCand: "Ingen entitet med samma enhet - sök efter en.",
    statsSearch: "Sök en entitet…",
    statsHasStats: "har statistik",
    statsYesMerge: "Ja, slå ihop",
    statsCut: "Båda mätarna har räknat några av samma timmar. Välj timmen då {name} tar över: varje timme före kommer från den gamla mätaren, varje timme från den och framåt från den nya, och summan fortsätter utan hopp. Den gamla statistiken tas bort efteråt – det går inte att ångra, så ta en säkerhetskopia först.", statsCutGo: "Slå ihop vid denna timme", statsCutDone: "Ihopslaget: den gamla mätaren till {t}, {name} därefter.",
    statsNothing: "Inget att flytta: {name} har redan data för alla timmar. Den kvarlämnade statistiken kan tas bort.",
    statsOverlap: "Båda har räknat samma timmar, så de kan inte slås ihop utan att något går förlorat. Inget har ändrats.",
    statsNotAlike: "De två mäter inte samma sak (enhet eller typ). Inget har ändrats.",
    statsDelete: "Ta bort den kvarlämnade statistiken",
    statsDeleted: "Den kvarlämnade statistiken är borttagen.",
    refsWhy: {"chosen": "Vald av dig", "replaced": "Ersatt med Replace Device", "renamed": "Bytt namn – det är säkert", "same_name": "Samma namn och typ i historiken", "guess": "Kanske – utifrån namnen"},
    leftHint: "Enheter och entiteter som säkert är borta – inte bara avstängda. Vid varje står varför.",
    leftNone: "Inga rester – inget ligger kvar.",
    leftWhy: {"integration_removed": "Integrationen är borttagen", "not_in_z2m": "Zigbee2MQTT känner inte till den längre", "not_in_zha": "ZHA känner inte till den längre", "addon_removed": "Tillägget är avinstallerat", "not_provided": "Integrationen levererar den inte längre"},
    leftRemove: "Ta bort valda ({n})",
    leftAll: "Välj alla",
    leftEntities: "{n} entiteter",
    leftDone: "{n} borttagna.",
    leftSettling: "Home Assistant har nyss startat – entiteter som integrationer inte längre levererar visas efter 10 minuter.",
    leftScan: "Hitta rester",
    leftWarn: "Borttagna rester kan inte ångras – men de är säkert borta.",
    refsTitle: "Döda hänvisningar",
    refsHint: "Automationer, skript, scener och instrumentpaneler som pekar på ett entitets-ID som inte finns längre – t.ex. efter ny parkoppling eller namnbyte. Själva enheten kan fungera fint.",
    refsCard: "Döda hänvisningar",
    refsCardText: "Hitta automationer och instrumentpaneler som pekar på entitets-ID:n som inte finns längre.",
    refsReview: "Skanna",
    refsMissing: "Gammalt ID",
    refsBest: "Heter nu troligen",
    refsNone: "Inga döda hänvisningar – allt pekar på entiteter som finns.",
    refsRescan: "Skanna igen",
    refsPointsAt: "pekar på",
    refsAll: "Alla",
    refsShowMore: "Visa {n} till",
    refsSureOnly: "Säkra förslag",
    refsFixSure: "Åtgärda alla säkra ({n})",
    refsOrphan: "Glömd entitet",
    refsUsedIn: "Används i",
    refsSure: "{p} % säker",
    refsMove: "Flytta hit",
    refsPlaces: "Se alla ställen",
    refsRemove: "Ta bort den gamla",
    refsIgnore: "Ignorera",
    refsUnignore: "Visa igen",
    refsNoMatch: "Inget bra förslag – ändra själv eller ta bort den gamla entiteten.",
    refsIgnored: "Ignorerade ({n})",
    refsDone: "{n} flyttade – kan ångras i historiken.",
    refsRemoved: "Den gamla entiteten är borttagen.",
    refsAlsoRemove: "Ta även bort glömda gamla entiteter",
    refsScanning: "Letar …",
    refsOther: "Annat förslag",
    refsMore: "+{n} till",
    refsSafe: "Inget ändras innan du trycker. Allt kan ångras.",
    refsKind: {"automation": "Automation", "script": "Skript", "scene": "Scen", "dashboard": "Instrumentpanel"},
    followFixed: "Det nya ID:t används överallt",
    followRestored: "Entiteten fick sitt gamla ID igen",
    historyAll: "Historik ({n})",
    historyBtn: "Historik",
    refsOpenHistory: "Öppna historiken",
    refsSearch: "Sök en annan entitet…",
    newTab: "Öppna i ny flik",
    dryOldMarked: "Den gamla enheten får namnet {name}, så du ser att den kan tas bort",
    needsAction: "Behöver en titt",
    historyDone: "Historik – klara ({n})",
    todoButtons: "{n} knapputlösare att kontrollera",
    todoIds: "{n} entitets-ID kan städas",
    markDone: "Markera som klar",
    openEdit: "Öppna",
    title: "Byt enhet",
    heroTitle: "Har en enhet dött?",
    heroText: "Para den nya först. Den tar sedan över den gamlas namn, entitets-ID:n och historik – dina automationer och instrumentpaneler fortsätter att fungera.",
    start: "Byt en enhet",
    leftoversTitle: "Kvar efter en flytt",
    leftoversHint: "Redan flyttad – men den gamla integrationen känner fortfarande till den gamla enheten. Ta bort den, så att den inte kommer tillbaka med nya namn.",
    movedTo: "Flyttad till {name}",
    removeLeftover: "Ta bort den gamla",
    removeFailed: "Kunde inte tas bort här – ta bort den i {integration}.",
    dead: "Ingen kontakt",
    deadHint: "Inte nödvändigtvis trasig – ofta ett tomt batteri, en lampa avstängd med strömbrytaren eller utom räckvidd.",
    batteryLast: "Batteri senast: {n} %",
    batteryLow: "Batteri senast: {n} % – byt batteriet först",
    maybeOff: "Avstängd med strömbrytaren, eller utom räckvidd?",
    hide: "Dölj – den är bara avstängd",
    unhide: "Visa igen",
    showHidden: "{n} dolda – visa",
    hideHidden: "Dölj de dolda",
    noDead: "Allt rapporterar.",
    deadFor: "Ingen kontakt på {t}",
    twin: "Möjlig ersättare",
    replaceWith: "Byt mot {name}",
    pickReplacement: "Välj ersättare",
    history: "Bytta",
    undo: "Ångra",
    undone: "Ångrad",
    moved: "{n} entiteter flyttade",
    pickTitle: "Vilken enhet byts ut?",
    old: "Gammal enhet",
    new: "Ny enhet",
    choose: "Välj…",
    deadGroup: "Ingen kontakt",
    allGroup: "Alla enheter",
    newestGroup: "Nyaste först",
    next: "Nästa",
    back: "Tillbaka",
    tookOver: "tar över",
    deadTag: "ingen kontakt",
    matchTitle: "Vad hamnar var",
    matchText: "Varje gammal entitet har fått en motsvarighet vald. Ändra den om den är fel.",
    removed: "— tas bort",
    keepsOwn: "Nya, behåller sitt eget entitets-ID",
    usesDevice: "Automationer och skript som använder själva den gamla enheten",
    usesDeviceHint: "De uppdateras. Om den nya enheten använder en annan integration, kontrollera deras enhetsutlösare.",
    removeOld: "Ta bort den gamla enheten",
    removeOldHint: "Behövs för att namnen ska bli lediga. Om den fortfarande finns i ditt Zigbee-nät, ta bort den där också.",
    replace: "Byt nu",
    working: "Byter…",
    doneTitle: "{name} är utbytt",
    doneText: "{n} entiteter flyttades över med sin historik. Automationer och instrumentpaneler fortsätter att fungera.",
    keptOld: "Den gamla enhetens integration tillät inte att den togs bort här – ta bort den där, så att den inte kommer tillbaka.",
    undoHint: "Ångra ger den nya enheten tillbaka sina egna namn. Den gamla kommer bara tillbaka om dess integration hittar den igen.",
    home: "Klar",
    duplicate: "Två gamla entiteter pekar på samma nya.",
    sameDevice: "Välj två olika enheter.",
    error: "Något gick fel: {e}",
    reloadFailed: "Sparat, men {list} kunde inte laddas om, så ändringarna gäller inte än. Home Assistant säger: {e}",
    reloadAgain: "Försök igen",
    reload_automation: "automationer",
    reload_script: "skript",
    reload_scene: "scener",
    minutes: "{n} min",
    hours: "{n} tim",
    days: "{n} dagar",
    checksTitle: "Kontrollera efter flytten",
    outside: "Används utanför Home Assistant – ändra det där själv: {list}",
    yamlDashboards: "YAML-instrumentpaneler som nämner den gamla enheten – ändra dem själv: {list}",
    droppedUsed: "{name} har ingen motsvarighet men används i: {where}",
    valuesDiffer: "{name}: den nya har inget {missing} (den har {new}). Automationer som använder dessa värden måste ändras.",
    unitDiffers: "{name}: enheten ändras från {old} till {new}.",
    unitEnergy: "{name}: enheten ändras från {old} till {new} – det förstör energistatistiken. Åtgärda det efteråt under Utvecklarverktyg → Statistik.",
    stateClassDiffers: "{name}: ändras från {old} till {new} – långtidsstatistiken kan börja om.",
    statisticsGone: "{name}: den nya sparar ingen långtidsstatistik. Efteråt frågar Home Assistant vad som ska hända med den gamla (Utvecklarverktyg → Statistik).",
    deviceActions: "Enhetsåtgärder från den gamla integrationen kan inte flyttas: {list}",
    otherIntegrations: "Ändra själv i dessa integrationer: {list}",
    packagesByHand: "Ändra själv i packages: {list}",
    fixTitle: "Den kan också ändra dessa",
    fixHint: "Kryssa i hjälparna som får ändras. De ändras via sitt eget inställningsformulär.",
    handTitle: "Ändra själv i dina egna filer",
    handLine: "rad {n}",
    handLines: "{n} rader – tryck för att se",
    handLine1: "1 rad – tryck för att se",
    fixDone: "Ändrat efter ditt OK: {list}",
    fixFailed: "Kunde inte ändras (ändra själv): {list}",
    drySettings: "Inställningar som kopieras till den nya enheten",
    settingsDone: "Inställningar kopierade till den nya enheten: {n}",
    settingsFailed: "Inställningar inte kopierade: {list}",
    z2mTitle: "Zigbee2MQTT: bindningar och kalibrering",
    zhaTitle: "ZHA: grupper och bindningar", zhaGroups: "Går med i grupperna: {list}", zhaOut: "Binds igen till: {list}", zhaInto: "Binds igen från: {list}", zhaUnread: "Den gamla enheten svarade inte (sover eller är borta), så dess egna bindningar kunde inte läsas. Var det en fjärrkontroll bunden till en lampa, bind den igen i ZHA: tryck på en knapp på fjärrkontrollen och använd Bind.", zhaGroupBinds: "Den var bunden till {n} ZHA-grupp(er) – bind den nya till gruppen i ZHA.", zhaDone: "ZHA: {g} grupp(er) och {b} bindning(ar) gjorda igen.", zhaFailed: "ZHA kunde inte: {list}",
    z2mGone: "Den gamla enheten finns inte längre i Zigbee2MQTT, så dess bindningar och kalibrering kan inte läsas.",
    z2mNoData: "Zigbee2MQTT:s enhetslista kunde inte läsas, så bindningar och kalibrering flyttas inte.",
    z2mSkipped: "{n} bindningar passar inte den nya enheten och hoppas över.",
    z2mWake: "Batterienheter tar emot det när de vaknar – tryck på en knapp på dem.",
    z2mDone: "Zigbee2MQTT: {b} bindningar och {c} kalibreringsvärden skickade.",
    yamlFix: "Rätta mina egna YAML-filer",
    yamlFixHint: "Bara hela ID:n ändras. Varje fil säkerhetskopieras först bredvid sig själv (.bak-replace-device-…), och Ångra lägger tillbaka den.",
    yamlEsphome: "ESPHome-filer: installera dem på enheten igen efteråt.",
    yamlBroken: "Kan inte ändras säkert, ändra själv: {list}",
    yamlDone: "Rättat i dina egna filer: {list}",
    yamlRestart: "Ändringar på configuration.yaml-nivå kan kräva en omstart av Home Assistant.",
    yamlFailed: "Inte ändrat (ändra själv): {list}",
    dashboardsUpdated: "Instrumentpaneler uppdaterade: {list}",
    phoneMsgs: "Meddelanden till den gamla telefonen går till den nya: {from} → {to}",
    warnCount: "{n} saker att kontrollera",
    groupsTitle: "Zigbee-grupper",
    groupsText: "Grupper som skapas igen i den nya integrationen med samma namn tar över den gamla gruppens entitets-ID och historik.",
    noGroups: "Inga grupper med samma namn hittades. Skapa gruppen igen i den nya integrationen – med samma namn – så dyker den upp här.",
    unsureTag: "kontrollera",
    aiFailed: "AI:n kunde inte svara ({e}) – det den skulle ha hjälpt med är markerat att kontrollera.",
    aiQuota: "AI:ns dagliga kvot är slut – det den skulle ha hjälpt med är markerat att kontrollera. Det fungerar igen i morgon.",
    rememberedTag: "{n} namn ihågkomna",
    eventTypesDiffer: "{name}: knapptrycken heter något annat nu ({missing} → {new}). Automationer som kontrollerar typen av tryck måste ändras.",
    unsureLine: "Inte säker: {name} → {new}. Kontrollera att det är samma sak.",
    aiTag: "AI",
    aiHint: "Vissa entiteter fick ingen motsvarighet. Anslut en AI under Inställningar → Enheter & tjänster → Replace Device → Konfigurera, så hjälper den till.",
    triggersDone: "{n} knapputlösare översattes till den nya integrationen.",
    triggersOpen: "Kontrollera dessa knapputlösare – ingen motsvarighet hittades:",
    recheck: "Kontrollera knapparna igen",
    tidy: "Städa entitets-ID:n",
    tidyHint: "Entiteter som bara den nya enheten har får ID efter enhetens namn som de andra. Automationer och instrumentpaneler uppdateras också.",
    tidyNone: "Alla entitets-ID följer redan enhetens namn.",
    tidyApply: "Byt namn på {n}",
    tidyDone: "{n} entitets-ID har bytt namn.",
    dryOwnRenamed: "Nya – får ID efter enhetens namn",
    recheckDone: "{n} knapputlösare översatta. Kvar att kontrollera: {open}",
    recheckNone: "Inga knapputlösare kvar att översätta.",
    pressOnce: "Tryck på varje knapp en gång, så att Zigbee2MQTT berättar om den för Home Assistant.",
    edit: "Ändra",
    editTitle: "Ändra namn",
    editIntro: "Ändra vilken entitet på den nya enheten som har vilket namn. Själva enheten flyttas inte – den stannar i {integration}.",
    noneOption: "— ingen (namnet försvinner)",
    save: "Spara",
    giveBack: "Ge den nya enheten tillbaka sina egna namn",
    giveBackWarn: "Den gamla enheten kommer inte tillbaka, och automationer som använder de gamla namnen slutar fungera. Vill du tillbaka till den gamla integrationen? Para enheten där och gör ett nytt byte.",
    cancel: "Avbryt",
    giveBackYes: "Ja, ge tillbaka namnen",
    namesBack: "Namnen tillbakagivna",
    undoAll: "Ångra alla",
    redo: "Gör igen",
    redoAll: "Gör alla igen",
    notMoved: "Kunde inte flyttas (se loggen): {list}",
    energyJump: "Mätare {entity}: den nya visar {amount} {unit} mer än den gamla gjorde. Det hoppet tas bort ur energipanelen när timmen är skriven.",
    kindChanged: "{from} är en {kind} på den nya enheten: den blir {to}, och automationer och instrumentpaneler följer med. Åtgärder som switch.turn_on måste ändras till {kind}.turn_on för hand.",
    batchRow: "{n} enheter flyttade",
    pickOld: "Vilken enhet byts ut?",
    pickNew: "Vilken enhet tar över?",
    search: "Sök namn, område eller modell…",
    allIntegrations: "Alla integrationer",
    sameHardware: "samma enhet",
    sameModel: "samma modell",
    newTag: "ny",
    noResults: "Inget hittades.",
    change: "Ändra",
    migrateTitle: "Flytta många enheter",
    migrateStart: "Flytta många enheter",
    groupTag: "Grupp",
    renameStart: "Byt namn på en enhet eller grupp",
    swapStart: "Byt plats på två enheter",
    pfStart: "Planera först", pfTitle: "Planera först: skriv ner dina enheter", pfIntro: "Byter du till en annan integration där de gamla enheterna försvinner innan de nya dyker upp? Skriv ner dem först, medan de finns kvar. Återställ och para dem sedan i den nya integrationen en i taget, när det passar dig – varje enhet som dyker upp igen får tillbaka sitt gamla namn, område, entitets-id:n och historik med ett tryck.", pfFrom: "Enheter från", pfSave: "Skriv ner {n} enhet(er)", pfSaved: "{n} enhet(er) nerskrivna.", pfNone: "Inget nerskrivet än.", pfReady: "Klar – hittad igen som {name}", pfWaiting: "Väntar – para den i den nya integrationen", pfStill: "Finns kvar – den kan bytas ut på vanligt sätt", pfMoved: "Flyttad", pfMove: "Flytta nu", pfUndo: "Ångra", pfRemove: "Ta bort från planen", pfDone: "{name}: {n} entiteter fick tillbaka sina gamla id:n.", pfHome: "Din plan: {r} klara att flytta, {w} väntar", pfList: "Nerskrivna", pfGone: "Raderad {date} – dess pass är sparat. Välj den nya enheten:", pfGive: "Ge den vidare", pfGoneNotice: "{n} raderade enhet(er) kan ges vidare till en ny", pfPick: "Välj…",
    phoneStart: "Ny telefon", dryPlain: "{m} entiteter behåller sina id:n, {u} automationer, skript och instrumentpaneler uppdateras, {b} knappar översätts.", dryPlainOk: "Inget att göra för hand.", dryPlainCheck: "{c} att kontrollera för hand – se nedan.", checkTitle: "Kontrollera att det fungerar", checkPress: "Tryck på en knapp på den nya enheten (eller väck den) så att den hör av sig.", checkWorks: "Se att {name} visar ett värde eller reagerar.", checkEnergy: "Energipanelen stämmer efter nästa hela timme.", checkPhone: "Skicka ett testmeddelande till den nya telefonen.", checkUndo: "Ångra sätter tillbaka namn, id:n och referenser. En borttagen gammal enhet måste paras igen först.",
    copyStart: "Kopiera en enhets inställningar",
    swapPickA: "Välj den första enheten",
    swapPickB: "Byt med …",
    copySettings: "Enhetens egna inställningar ({n}): {list}", copyPickSrc: "Kopiera inställningarna från …",
    copyPickDst: "… till den nya enheten",
    swapFirst: "Första enheten",
    copyFrom: "Kopiera från",
    swapTitle: "Byt {a} och {b}",
    swapText: "De byter namn, entitets-id, områden och automationer. Historiken stannar i rummet.",
    swapNotSame: "Bara två enheter från samma integration kan byta.",
    swapNone: "De två har inget att byta.",
    swapDo: "Byt nu",
    swapDone: "{a} och {b} har bytt plats",
    swapDoneText: "{n} entiteter bytte namn.",
    swapRow: "bytte {n} entiteter",
    copyTitle: "Kopiera inställningarna från {src} till {dst}",
    copyText: "Automationer och skript som använder {src} skapas igen för {dst}. Du väljer vilka.",
    copyNone: "{src} används inte i någon automation eller något skript.",
    copyKeeps: "Använder fortfarande: {list}",
    copyDo: "Kopiera {n}",
    copyDone: "{n} kopierade till {dst}",
    copyRow: "kopierade {n}",
    renameTitle: "Byt namn på en enhet eller grupp",
    renameText: "Enheten och dess entitets-ID får det nya namnet. Automationer, skript, scener, instrumentpaneler och energipanelen följer med, och hjälpare kan du kryssa i. För dina egna YAML-filer visar den varje rad du ska ändra. Historiken följer med.",
    renamePick: "Välj enheten eller gruppen att byta namn på",
    newName: "Nytt namn",
    renameDo: "Byt namn",
    renameWorking: "Byter namn…",
    renameEntities: "Entitets-ID som ändras",
    renameNone: "Inga entitets-ID ändras – bara enhetens namn.",
    renameFixed: "Uppdateras automatiskt",
    renameYaml: "YAML-filer",
    renameEsphome: "ESPHome – installera enheten igen efteråt",
    renameEnergy: "Energipanelen",
    renameOutside: "Utanför Home Assistant – ändra det där själv",
    renameAlsoZ2m: "Byter även namn i Zigbee2MQTT",
    renameNothingUses: "Inget annat använder dessa entitets-ID.",
    renameDone: "{name} har fått sitt nya namn",
    renameDoneText: "{n} entitets-ID har bytt namn och uppdaterats överallt.",
    renameByHand: "Ändras inte (handskriven konfiguration och andra integrationer) – ändra entitets-ID:n själv:",
    renamedLine: "Bytt namn · {n} entitets-ID",
    sumIds: "Entitets-ID",
    sumPlaces: "Ställen",
    migrateText: "Flyttar du till en annan integration, t.ex. ZHA → Zigbee2MQTT? Para enheterna där först. De matchas via sin Zigbee-adress, serienummer eller MAC-adress – namnen spelar ingen roll.",
    from: "Från",
    to: "Till",
    findPairs: "Hitta par",
    matches: "{n} hittade",
    noTargets: "Hittades ingen annanstans",
    noTargetsHint: "Ingen av dina {source}-enheter finns i en annan integration än. Para dem först i integrationen du flyttar till – då dyker den upp här.",
    pairsFound: "{n} enheter hittades i båda",
    noPairs: "Ingen enhet hittades i båda. Para dem i {target} först.",
    by_ieee: "Zigbee-adress",
    by_serial: "serienummer",
    by_mac: "MAC-adress",
    entitiesMatched: "{m}/{t} entiteter",
    missing: "{n} enheter i {source} har ingen partner i {target} än.",
    renameZ2m: "Samma namn i Zigbee2MQTT",
    renameZ2mHint: "Enheten får sitt Home Assistant-namn även i Zigbee2MQTT. Entitets-ID:n ändras inte.",
    moveN: "Flytta {n} enheter",
    migrateDone: "{d} enheter flyttade",
    migrateDoneText: "{n} entiteter flyttades över med sin historik. Varje enhet kan ändras under Bytta.",
    all: "Alla",
    none: "Inga",
    dryRun: "Testa först",
    dryWorking: "Testar…",
    planning: "Förbereder…",
    planningHint: "Parar ihop entiteterna och kontrollerar automationer – frågar AI om något är oklart. Det kan ta några sekunder.",
    dryTitle: "Testkörning – inget har ändrats",
    dryMoreUnused: "{n} till som inte används någonstans – visa",
    dryAllUnused: "{n} entiteter, ingen används någonstans – visa",
    sumMoved: "Flyttas över",
    sumUpdated: "Uppdateras",
    sumButtons: "Knappar",
    sumCheck: "Att kontrollera",
    usedIn: "Används i",
    notUsed: "Används ingenstans",
    dryUpdated: "Uppdateras automatiskt",
    dryCheck: "Kontrollera själv",
    dryAllGood: "Inget att kontrollera",
    dryNewName: "Ny enhet",
    dryOldName: "Får namnet",
    dryIntro: "Så här skulle det gå. Gå tillbaka och tryck på knappen för att göra det på riktigt.",
    dryEntities: "Tar över de gamla namnen och historiken",
    dryDropped: "Tas bort – ingen motsvarighet på den nya enheten",
    dryOwn: "Nya – behåller sitt eget entitets-ID",
    dryDevice: "{from} döps om till {to}",
    dryArea: "Område: {area}",
    dryRemove: "Den gamla enheten tas bort från sin integration",
    dryKeep: "Den gamla enheten behålls",
    dryZ2m: "Döps om i Zigbee2MQTT till {name}",
    dryUsers: "Automationer, skript och scener som pekas om till den nya enheten",
    dryTriggers: "Knapputlösare som översätts",
    byHand: "ändra själv i {file}",
    dryUnresolved: "Knapputlösare du själv måste kontrollera",
    dryDashboards: "Instrumentpaneler som uppdateras",
    dryIntegrations: "Andra integrationer som uppdateras",
    dryBack: "Tillbaka",
  },
  nl: {
    mtNotice: "{name} heeft nog {n} oude Matter-koppelingen – opruimen", mtSure: "Tik nogmaals: oude koppelingen van {name} worden verwijderd, de werkende houdt zijn ID's", mtDone: "Klaar – {name} is opgeruimd", mtPartly: "{name}: opgeruimd in Home Assistant, maar de Matter-server kon niet alle oude koppelingen verwijderen",
    succNotice: "{name} is opnieuw gekoppeld – {n} entiteiten kunnen hun oude ID terugkrijgen", succSure: "Tik nogmaals: {name} krijgt zijn oude ID's, geschiedenis en automatiseringen terug", succDone: "Klaar – {name} werkt weer met de oude ID's", 
    renameAfterT: "Voortaan {name} noemen?", renameAfterH: "Namen en entiteit-ID's heten nog {old}. Eén tik geeft ze de nieuwe naam, en automatiseringen, scripts en dashboards worden bijgewerkt - kan ongedaan worden gemaakt.", renameAfterB: "Hernoemen naar {name}", renameNames: "Namen die veranderen ({n})", 
    pfReviewTitle: "Een opgeschreven apparaat verhuizen", pfPairs: "Entiteit-ID's die het terugkrijgt", pfTaken: "elders in gebruik – blijft ongemoeid", pfSkippedTitle: "Niet verhuisd", pfTranslate: "Knoptriggers worden vertaald naar de nieuwe integratie.",
    bulkStale: "De namen zijn veranderd sinds het voorbeeld – bekijk eerst opnieuw het voorbeeld.", ghostUnmatched: "Sommige toepassingen kunnen niet veilig gekoppeld worden – pas ze eerst zelf aan. Er is niets gewijzigd.",
    // Ghosts, proof, bulk rename, energy.
    ghostsTab: "Verwijderd, nog gebruikt", ghostsTitle: "Al verwijderde apparaten die nog gebruikt worden", ghostsHint: "Automatiseringen en scripts die nog naar een apparaat wijzen dat niet meer bestaat. Laat ze naar het apparaat wijzen dat zijn plaats innam.", ghostsNone: "Geen automatisering of script gebruikt een verwijderd apparaat.", ghostNotice: "Verwijderde apparaten nog gebruikt: {n}", ghostName: "Verwijderd apparaat", ghostWhat: "Gebruikt voor", ghostWhere: "Gebruikt in", ghostPoint: "Naar een nieuw apparaat laten wijzen", ghostPick: "Welk apparaat neemt zijn plaats in?", ghostUses: "{n} automatiseringen en scripts gaan naar {name} wijzen.", ghostMatched: "{m} triggers en voorwaarden gekoppeld aan zijn entiteiten.", ghostLeft: "Zelf controleren", ghostApply: "Naar {name} laten wijzen", ghostDone: "Wijst nu naar {name}. Kan ongedaan gemaakt worden.", ghostUndone: "Ongedaan gemaakt – de oude regels zijn terug.", ghostUndoList: "Onlangs naar een nieuw apparaat laten wijzen", ghostErr: "Dat lukte niet ({e}). Zoek opnieuw.", verifyTitle: "Bewijs dat het werkt", verifyWaiting: "wacht tot het zich meldt", verifyReported: "gemeld", verifyAll: "Elke entiteit heeft zich sinds de vervanging gemeld.", verifyStopped: "Na 2 minuten gestopt met controleren. Activeer het apparaat en controleer opnieuw.", verifyAgain: "Opnieuw controleren", verifyChecking: "Controleert elke 10 seconden…", triggerNotOffered: "Het nieuwe apparaat biedt deze trigger niet – controleer de automatisering", triggerNoMatch: "Geen passende trigger op het nieuwe apparaat – controleer de automatisering", energyContinues: "Het energiedashboard gaat verder vanaf {hour}, totalen blijven behouden", energyNext: "het volgende hele uur", energyNumbers: "{entity}: oude meter {before} {unit} → nieuwe meter {after} {unit}", energyJumpOut: "{entity}: de sprong van {amount} {unit} wordt eruit gehaald", bulkStart: "Meerdere hernoemen", bulkPick: "Kies de apparaten om te hernoemen", bulkNext: "Volgende ({n})", bulkTitle: "{n} apparaten hernoemen", bulkPreview: "Voorbeeld", bulkDo: "{n} hernoemen", bulkLine: "{n} entiteit-ID's veranderen, {p} plekken worden bijgewerkt", bulkSame: "Zelfde naam – overgeslagen", bulkFailed: "Niet hernoemd: {e}", bulkDoneLine: "Hernoemd – {n} entiteit-ID's", bulkHint: "Ze worden een voor een hernoemd. Helpers en je eigen YAML-bestanden worden hier niet gewijzigd – het voorbeeld toont wat je zelf moet aanpassen.", bulkWorking: "Hernoemt {i} van {n}…",
    // Redesign (stepper, Tools menu, review, receipt).
    toolsHint: "Ongedaan maken, opruimen, hernoemen en meer vind je onder", tools: "Hulpmiddelen", toolsActivity: "Activiteit en ongedaan maken", toolsChecks: "Apparaatcontrole", toolsRename: "Apparaat hernoemen", toolsStats: "Statistieken", toolsCleanup: "Opruimen", toolsMore: "Meer hulpmiddelen", startSub: "Koppel het nieuwe apparaat eerst in Home Assistant.", stepReview: "Controleren", stepsLabel: "Stappen", stepGo: "Terug naar stap {n}: {name}", filterBtn: "Filteren op integratie", pairFirst: "Zie je het nieuwe apparaat niet? Koppel het eerst in Home Assistant en vernieuw dan.", refreshDevices: "Apparaten vernieuwen", noDevices: "Nog geen apparaten. Voeg er een toe in Home Assistant en vernieuw dan.", noEligible: "Nog geen apparaat kan het overnemen. Koppel het nieuwe apparaat eerst in Home Assistant.", noHits: "Geen apparaten gevonden.", clearFilters: "Filters wissen", moreHits: "{n} van {t} getoond – zoek om de rest te vinden.", devicesFound: "{n} apparaten", loading: "Laden…", deadNotice: "Apparaten zonder verbinding: {n}", reviewTitle: "Vervanging controleren", matchesTitle: "Entiteiten", matchedOf: "{m} van {t} gekoppeld", editMatches: "Koppelingen wijzigen", doneEditing: "Klaar", noMatch: "Geen tegenhanger – wordt verwijderd", matchMore: "+{n} meer", whatMoves: "Wat er meegaat", movesAutomations: "Automatiseringen, scripts en scènes", movesDashboards: "Dashboards", movesHistory: "Geschiedenis", movesButtons: "Knoptriggers", refsToUpdate: "{n} verwijzingen bij te werken", refToUpdate: "1 verwijzing bij te werken", refsNoUpdate: "Niets bij te werken", buttonsToTranslate: "{n} te vertalen", historyContinues: "Gaat verder op {n} entiteit-ID's", needsAttention: "Vraagt aandacht", exactChanges: "Precieze ID's, scripts, scènes, triggers, instellingen en YAML", optionsTitle: "Opties", previewLoading: "Nagaan wat er verandert…", previewReady: "Voorbeeld klaar.", previewFailed: "Kon geen voorbeeld maken: {e}", retryPreview: "Voorbeeld opnieuw proberen", replaceDevice: "Apparaat vervangen", doneReplaced: "{name} vervangen", doneAttention: "Vervanging vraagt aandacht", receiptTitle: "Wat er gedaan is", receiptIds: "{n} entiteit-ID's overgenomen met hun geschiedenis", receiptOpen: "Nog te doen", checkSuggest: "Activeer {name} en controleer dat het bijwerkt in Home Assistant.", openDevice: "Apparaat openen", viewActivity: "Activiteit en ongedaan maken bekijken", activityEmpty: "Nog niets gedaan – vervangingen, hernoemingen en wissels verschijnen hier, klaar om ongedaan te maken.",
    leftMaybe: "Misschien weg",
    leftMaybeHint: "Kan ook een uitgeschakeld apparaat zijn, bijv. een Chromecast of tv – verwijder alleen wat zeker weg is.",
    refsTabLinks: "Dode verwijzingen",
    refsTabLeft: "Restanten",
    statsTab: "Statistieken",
    statsTitle: "Achtergebleven statistieken",
    statsHint: "Langetermijnstatistieken (energie, temperatuur …) van verwijderde entiteiten. Geef ze aan de entiteit die het overnam, zodat de geschiedenis doorgaat.",
    statsNone: "Geen achtergebleven statistieken.",
    statsPeriod: "{a} – {b}",
    statsLast: "Laatste waarde",
    statsTo: "Geven aan",
    statsMove: "Statistieken verplaatsen",
    statsMoved: "Verplaatst – de geschiedenis gaat verder in {name}.",
    statsMerged: "{n} uur vóór de eigen statistieken van {name} geplaatst.",
    statsWarnMerge: "{name} heeft al statistieken: de oude uren komen ervoor, en tellers gaan verder vanaf het oude totaal. Kan niet ongedaan – maak eerst een back-up.",
    statsConfirmMerge: "Statistieken samenvoegen? Kan niet ongedaan - maak eerst een back-up.",
    statsNoCand: "Geen entiteit met dezelfde eenheid - zoek er een.",
    statsSearch: "Entiteit zoeken…",
    statsHasStats: "heeft statistieken",
    statsYesMerge: "Ja, samenvoegen",
    statsCut: "Beide meters hebben enkele dezelfde uren geteld. Kies het uur waarop {name} overneemt: elk uur ervoor komt van de oude meter, elk uur vanaf dan van de nieuwe, en het totaal loopt door zonder sprong. De oude statistieken worden daarna verwijderd – dit kan niet ongedaan worden gemaakt, maak dus eerst een back-up.", statsCutGo: "Samenvoegen op dit uur", statsCutDone: "Samengevoegd: de oude meter tot {t}, daarna {name}.",
    statsNothing: "Niets te verplaatsen: {name} heeft al gegevens voor alle uren. De achtergebleven statistieken kunnen worden verwijderd.",
    statsOverlap: "Beide hebben dezelfde uren geteld en kunnen niet worden samengevoegd zonder verlies. Er is niets gewijzigd.",
    statsNotAlike: "De twee meten niet hetzelfde (eenheid of soort). Er is niets gewijzigd.",
    statsDelete: "Achtergebleven statistieken verwijderen",
    statsDeleted: "De achtergebleven statistieken zijn verwijderd.",
    refsWhy: {"chosen": "Door jou gekozen", "replaced": "Vervangen met Replace Device", "renamed": "Hernoemd – zeker bekend", "same_name": "Zelfde naam en soort in de geschiedenis", "guess": "Misschien – op basis van de namen"},
    leftHint: "Apparaten en entiteiten die zeker weg zijn – niet alleen uitgeschakeld. Bij elk staat waarom.",
    leftNone: "Geen restanten – er is niets achtergebleven.",
    leftWhy: {"integration_removed": "De integratie is verwijderd", "not_in_z2m": "Zigbee2MQTT kent het niet meer", "not_in_zha": "ZHA kent het niet meer", "addon_removed": "De add-on is verwijderd", "not_provided": "De integratie levert het niet meer"},
    leftRemove: "Geselecteerde verwijderen ({n})",
    leftAll: "Alles selecteren",
    leftEntities: "{n} entiteiten",
    leftDone: "{n} verwijderd.",
    leftSettling: "Home Assistant is net gestart – entiteiten die integraties niet meer leveren verschijnen na 10 minuten.",
    leftScan: "Restanten zoeken",
    leftWarn: "Verwijderde restanten kunnen niet ongedaan worden gemaakt – maar ze zijn zeker weg.",
    refsTitle: "Dode verwijzingen",
    refsHint: "Automatiseringen, scripts, scènes en dashboards die naar een entiteit-ID wijzen die niet meer bestaat – bijv. na opnieuw koppelen of hernoemen. Het apparaat zelf kan prima werken.",
    refsCard: "Dode verwijzingen",
    refsCardText: "Vind automatiseringen en dashboards die naar entiteit-ID's wijzen die niet meer bestaan.",
    refsReview: "Scannen",
    refsMissing: "Oude ID",
    refsBest: "Heet nu waarschijnlijk",
    refsNone: "Geen dode verwijzingen – alles wijst naar bestaande entiteiten.",
    refsRescan: "Opnieuw scannen",
    refsPointsAt: "wijst naar",
    refsAll: "Alle",
    refsShowMore: "Toon {n} meer",
    refsSureOnly: "Zekere matches",
    refsFixSure: "Alle zekere herstellen ({n})",
    refsOrphan: "Vergeten entiteit",
    refsUsedIn: "Gebruikt in",
    refsSure: "{p} % zeker",
    refsMove: "Hierheen verplaatsen",
    refsPlaces: "Alle plekken bekijken",
    refsRemove: "Oude verwijderen",
    refsIgnore: "Negeren",
    refsUnignore: "Weer tonen",
    refsNoMatch: "Geen goede match – pas het zelf aan of verwijder de oude entiteit.",
    refsIgnored: "Genegeerd ({n})",
    refsDone: "{n} verplaatst – ongedaan te maken in de geschiedenis.",
    refsRemoved: "De oude entiteit is verwijderd.",
    refsAlsoRemove: "Vergeten oude entiteiten ook verwijderen",
    refsScanning: "Zoeken …",
    refsOther: "Andere match",
    refsMore: "+{n} meer",
    refsSafe: "Er verandert niets voordat je tikt. Alles kan ongedaan worden gemaakt.",
    refsKind: {"automation": "Automatisering", "script": "Script", "scene": "Scène", "dashboard": "Dashboard"},
    followFixed: "Het nieuwe ID wordt overal gebruikt",
    followRestored: "De entiteit heeft haar oude ID terug",
    historyAll: "Geschiedenis ({n})",
    historyBtn: "Geschiedenis",
    refsOpenHistory: "Geschiedenis openen",
    refsSearch: "Andere entiteit zoeken…",
    newTab: "Openen in nieuw tabblad",
    dryOldMarked: "Het oude apparaat heet dan {name}, zodat je ziet dat het verwijderd kan worden",
    needsAction: "Moet bekeken worden",
    historyDone: "Geschiedenis – klaar ({n})",
    todoButtons: "{n} knoptriggers controleren",
    todoIds: "{n} entiteit-ID's kunnen opgeruimd worden",
    markDone: "Markeer als klaar",
    openEdit: "Openen",
    title: "Apparaat vervangen",
    heroTitle: "Is er een apparaat kapot?",
    heroText: "Koppel eerst het nieuwe. Dat neemt dan de naam, entiteit-ID's en geschiedenis van het oude over – je automatiseringen en dashboards blijven werken.",
    start: "Een apparaat vervangen",
    leftoversTitle: "Achtergebleven na een verhuizing",
    leftoversHint: "Al verhuisd – maar de oude integratie kent het oude apparaat nog. Verwijder het, zodat het niet terugkomt met nieuwe namen.",
    movedTo: "Verhuisd naar {name}",
    removeLeftover: "Het oude verwijderen",
    removeFailed: "Kon hier niet worden verwijderd – verwijder het in {integration}.",
    dead: "Geen contact",
    deadHint: "Niet per se kapot – vaak een lege batterij, een lamp die met de schakelaar is uitgezet of buiten bereik.",
    batteryLast: "Batterij laatst: {n} %",
    batteryLow: "Batterij laatst: {n} % – vervang eerst de batterij",
    maybeOff: "Met de schakelaar uitgezet, of buiten bereik?",
    hide: "Verbergen – hij staat alleen uit",
    unhide: "Weer tonen",
    showHidden: "{n} verborgen – tonen",
    hideHidden: "Verborgen weer verbergen",
    noDead: "Alles meldt zich.",
    deadFor: "Geen contact sinds {t}",
    twin: "Mogelijke vervanger",
    replaceWith: "Vervangen door {name}",
    pickReplacement: "Vervanger kiezen",
    history: "Vervangen",
    undo: "Ongedaan maken",
    undone: "Ongedaan gemaakt",
    moved: "{n} entiteiten overgezet",
    pickTitle: "Welk apparaat wordt vervangen?",
    old: "Oud apparaat",
    new: "Nieuw apparaat",
    choose: "Kiezen…",
    deadGroup: "Geen contact",
    allGroup: "Alle apparaten",
    newestGroup: "Nieuwste eerst",
    next: "Volgende",
    back: "Terug",
    tookOver: "neemt over",
    deadTag: "geen contact",
    matchTitle: "Wat gaat waarheen",
    matchText: "Voor elke oude entiteit is een tegenhanger gekozen. Pas het aan als het niet klopt.",
    removed: "— verwijderd",
    keepsOwn: "Nieuw, houden hun eigen entiteit-ID",
    usesDevice: "Automatiseringen en scripts die het oude apparaat zelf gebruiken",
    usesDeviceHint: "Ze worden bijgewerkt. Als het nieuwe apparaat een andere integratie gebruikt, controleer dan hun apparaattriggers.",
    removeOld: "Het oude apparaat verwijderen",
    removeOldHint: "Nodig om de namen vrij te maken. Zit het nog in je Zigbee-netwerk, verwijder het daar dan ook.",
    replace: "Nu vervangen",
    working: "Bezig met vervangen…",
    doneTitle: "{name} is vervangen",
    doneText: "{n} entiteiten met hun geschiedenis overgezet. Automatiseringen en dashboards blijven werken.",
    keptOld: "De integratie van het oude apparaat liet verwijderen hier niet toe – verwijder het daar, zodat het niet terugkomt.",
    undoHint: "Ongedaan maken geeft het nieuwe apparaat zijn eigen namen terug. Het oude komt alleen terug als zijn integratie het weer vindt.",
    home: "Klaar",
    duplicate: "Twee oude entiteiten wijzen naar dezelfde nieuwe.",
    sameDevice: "Kies twee verschillende apparaten.",
    error: "Er ging iets mis: {e}",
    reloadFailed: "Opgeslagen, maar {list} konden niet opnieuw worden geladen, dus de wijzigingen werken nog niet. Home Assistant zegt: {e}",
    reloadAgain: "Opnieuw proberen",
    reload_automation: "automatiseringen",
    reload_script: "scripts",
    reload_scene: "scènes",
    minutes: "{n} min",
    hours: "{n} uur",
    days: "{n} dagen",
    checksTitle: "Controleren na de verhuizing",
    outside: "Gebruikt buiten Home Assistant – pas het daar zelf aan: {list}",
    yamlDashboards: "YAML-dashboards die het oude apparaat noemen – pas ze zelf aan: {list}",
    droppedUsed: "{name} heeft geen tegenhanger maar wordt gebruikt in: {where}",
    valuesDiffer: "{name}: het nieuwe heeft geen {missing} (het heeft {new}). Automatiseringen die deze waarden gebruiken moeten worden aangepast.",
    unitDiffers: "{name}: de eenheid verandert van {old} naar {new}.",
    unitEnergy: "{name}: de eenheid verandert van {old} naar {new} – dat breekt de energiestatistieken. Los het daarna op onder Ontwikkelhulpmiddelen → Statistieken.",
    stateClassDiffers: "{name}: verandert van {old} naar {new} – de langetermijnstatistieken kunnen opnieuw beginnen.",
    statisticsGone: "{name}: het nieuwe bewaart geen langetermijnstatistieken. Daarna vraagt Home Assistant wat er met de oude moet gebeuren (Ontwikkelhulpmiddelen → Statistieken).",
    deviceActions: "Apparaatacties van de oude integratie kunnen niet worden overgezet: {list}",
    otherIntegrations: "Zelf aanpassen in deze integraties: {list}",
    packagesByHand: "Zelf aanpassen in packages: {list}",
    fixTitle: "Dit kan het ook aanpassen",
    fixHint: "Vink de helpers aan die mogen worden aangepast. Ze worden via hun eigen instellingenformulier aangepast.",
    handTitle: "Zelf aanpassen in je eigen bestanden",
    handLine: "regel {n}",
    handLines: "{n} regels – tik om te zien",
    handLine1: "1 regel – tik om te zien",
    fixDone: "Aangepast na je OK: {list}",
    fixFailed: "Kon niet worden aangepast (zelf doen): {list}",
    drySettings: "Instellingen die naar het nieuwe apparaat worden gekopieerd",
    settingsDone: "Instellingen naar het nieuwe apparaat gekopieerd: {n}",
    settingsFailed: "Instellingen niet gekopieerd: {list}",
    z2mTitle: "Zigbee2MQTT: bindingen en kalibratie",
    zhaTitle: "ZHA: groepen en bindingen", zhaGroups: "Komt in de groepen: {list}", zhaOut: "Opnieuw gebonden aan: {list}", zhaInto: "Opnieuw gebonden vanaf: {list}", zhaUnread: "Het oude apparaat antwoordde niet (slaapt of is weg), dus de eigen bindingen konden niet worden gelezen. Was het een afstandsbediening gebonden aan een lamp, bind die dan opnieuw in ZHA: druk op een knop op de afstandsbediening en gebruik Binden.", zhaGroupBinds: "Het was gebonden aan {n} ZHA-groep(en) – bind het nieuwe aan de groep in ZHA.", zhaDone: "ZHA: {g} groep(en) en {b} binding(en) opnieuw gemaakt.", zhaFailed: "ZHA kon niet: {list}",
    z2mGone: "Het oude apparaat staat niet meer in Zigbee2MQTT, dus de bindingen en kalibratie kunnen niet worden gelezen.",
    z2mNoData: "De apparaatlijst van Zigbee2MQTT kon niet worden gelezen, dus bindingen en kalibratie gaan niet mee.",
    z2mSkipped: "{n} bindingen passen niet bij het nieuwe apparaat en worden overgeslagen.",
    z2mWake: "Apparaten op batterij nemen het over als ze wakker worden – druk op een knop.",
    z2mDone: "Zigbee2MQTT: {b} bindingen en {c} kalibratiewaarden verstuurd.",
    yamlFix: "Mijn eigen YAML-bestanden aanpassen",
    yamlFixHint: "Alleen hele ID's veranderen. Van elk bestand wordt eerst een back-up ernaast gemaakt (.bak-replace-device-…), en Ongedaan maken zet het terug.",
    yamlEsphome: "ESPHome-bestanden: installeer ze daarna opnieuw op het apparaat.",
    yamlBroken: "Kan niet veilig worden aangepast, zelf doen: {list}",
    yamlDone: "Aangepast in je eigen bestanden: {list}",
    yamlRestart: "Wijzigingen op configuration.yaml-niveau kunnen een herstart van Home Assistant vereisen.",
    yamlFailed: "Niet aangepast (zelf doen): {list}",
    dashboardsUpdated: "Dashboards bijgewerkt: {list}",
    phoneMsgs: "Berichten naar de oude telefoon gaan naar de nieuwe: {from} → {to}",
    warnCount: "{n} dingen om te controleren",
    groupsTitle: "Zigbee-groepen",
    groupsText: "Groepen die in de nieuwe integratie opnieuw met dezelfde naam worden gemaakt, nemen de entiteit-ID en geschiedenis van de oude groep over.",
    noGroups: "Geen groepen met dezelfde naam gevonden. Maak de groep opnieuw in de nieuwe integratie – met dezelfde naam – en hij verschijnt hier.",
    unsureTag: "controleren",
    aiFailed: "De AI kon niet antwoorden ({e}) – waar hij bij had geholpen, is gemarkeerd om te controleren.",
    aiQuota: "Het dagquotum van de AI is op – waar hij bij had geholpen, is gemarkeerd om te controleren. Morgen werkt het weer.",
    rememberedTag: "{n} namen onthouden",
    eventTypesDiffer: "{name}: de knopdrukken heten nu anders ({missing} → {new}). Automatiseringen die het soort druk controleren moeten worden aangepast.",
    unsureLine: "Niet zeker: {name} → {new}. Controleer of het hetzelfde is.",
    aiTag: "AI",
    aiHint: "Voor sommige entiteiten is geen tegenhanger gevonden. Koppel een AI onder Instellingen → Apparaten & diensten → Replace Device → Configureren, dan helpt die.",
    triggersDone: "{n} knoptriggers zijn vertaald naar de nieuwe integratie.",
    triggersOpen: "Controleer deze knoptriggers – geen tegenhanger gevonden:",
    recheck: "Knoppen opnieuw controleren",
    tidy: "Entiteit-ID's opruimen",
    tidyHint: "Entiteiten die alleen het nieuwe apparaat heeft krijgen ID's naar de apparaatnaam, net als de andere. Automatiseringen en dashboards worden ook bijgewerkt.",
    tidyNone: "Alle entiteit-ID's volgen al de apparaatnaam.",
    tidyApply: "{n} hernoemen",
    tidyDone: "{n} entiteit-ID's hernoemd.",
    dryOwnRenamed: "Nieuw – krijgen ID's naar de apparaatnaam",
    recheckDone: "{n} knoptriggers vertaald. Nog te controleren: {open}",
    recheckNone: "Geen knoptriggers meer om te vertalen.",
    pressOnce: "Druk elke knop één keer in, zodat Zigbee2MQTT hem aan Home Assistant doorgeeft.",
    edit: "Wijzigen",
    editTitle: "Namen wijzigen",
    editIntro: "Wijzig welke entiteit van het nieuwe apparaat welke naam heeft. Het apparaat zelf wordt niet verplaatst – het blijft in {integration}.",
    noneOption: "— geen (de naam verdwijnt)",
    save: "Opslaan",
    giveBack: "Het nieuwe apparaat zijn eigen namen teruggeven",
    giveBackWarn: "Het oude apparaat komt niet terug, en automatiseringen die de oude namen gebruiken werken niet meer. Terug naar de oude integratie? Koppel het apparaat daar en maak een nieuwe vervanging.",
    cancel: "Annuleren",
    giveBackYes: "Ja, namen teruggeven",
    namesBack: "Namen teruggegeven",
    undoAll: "Alles ongedaan maken",
    redo: "Opnieuw doen",
    redoAll: "Alles opnieuw doen",
    notMoved: "Konden niet worden overgezet (zie het logboek): {list}",
    energyJump: "Meter {entity}: de nieuwe staat {amount} {unit} hoger dan de oude. Die sprong wordt uit het energiedashboard gehaald zodra het uur is geschreven.",
    kindChanged: "{from} is een {kind} op het nieuwe apparaat: het wordt {to}, en automatiseringen en dashboards volgen. Acties zoals switch.turn_on moet je zelf veranderen in {kind}.turn_on.",
    batchRow: "{n} apparaten verhuisd",
    pickOld: "Welk apparaat wordt vervangen?",
    pickNew: "Welk apparaat neemt het over?",
    search: "Zoek naam, ruimte of model…",
    allIntegrations: "Alle integraties",
    sameHardware: "hetzelfde apparaat",
    sameModel: "hetzelfde model",
    newTag: "nieuw",
    noResults: "Niets gevonden.",
    change: "Wijzigen",
    migrateTitle: "Veel apparaten verhuizen",
    migrateStart: "Veel apparaten verhuizen",
    groupTag: "Groep",
    renameStart: "Een apparaat of groep hernoemen",
    swapStart: "Twee apparaten verwisselen",
    pfStart: "Eerst plannen", pfTitle: "Eerst plannen: schrijf je apparaten op", pfIntro: "Stap je over naar een andere integratie waarbij de oude apparaten verdwijnen voordat de nieuwe verschijnen? Schrijf ze eerst op, zolang ze er nog zijn. Reset en koppel ze daarna één voor één in de nieuwe integratie, wanneer het jou uitkomt – elk apparaat dat weer verschijnt, krijgt met één tik zijn oude naam, ruimte, entiteit-ID's en geschiedenis terug.", pfFrom: "Apparaten uit", pfSave: "{n} apparaat/apparaten opschrijven", pfSaved: "{n} apparaat/apparaten opgeschreven.", pfNone: "Nog niets opgeschreven.", pfReady: "Klaar – teruggevonden als {name}", pfWaiting: "Wacht – koppel het in de nieuwe integratie", pfStill: "Nog aanwezig – het kan op de gewone manier worden vervangen", pfMoved: "Verhuisd", pfMove: "Nu verhuizen", pfUndo: "Ongedaan maken", pfRemove: "Uit het plan halen", pfDone: "{name}: {n} entiteiten kregen hun oude ID's terug.", pfHome: "Je plan: {r} klaar om te verhuizen, {w} wachten", pfList: "Opgeschreven", pfGone: "Verwijderd op {date} – het paspoort is bewaard. Kies het nieuwe apparaat:", pfGive: "Doorgeven aan het nieuwe", pfGoneNotice: "{n} verwijderd(e) apparaat/apparaten kunnen worden doorgegeven", pfPick: "Kies…",
    phoneStart: "Nieuwe telefoon", dryPlain: "{m} entiteiten houden hun ID, {u} automatiseringen, scripts en dashboards worden bijgewerkt, {b} knoppen worden vertaald.", dryPlainOk: "Niets met de hand te doen.", dryPlainCheck: "{c} met de hand te controleren – zie hieronder.", checkTitle: "Controleer of het werkt", checkPress: "Druk op een knop van het nieuwe apparaat (of maak het wakker) zodat het zich meldt.", checkWorks: "Kijk of {name} een waarde toont of reageert.", checkEnergy: "Het energiedashboard klopt na het volgende hele uur.", checkPhone: "Stuur een testbericht naar de nieuwe telefoon.", checkUndo: "Ongedaan maken zet namen, ID's en verwijzingen terug. Een verwijderd oud apparaat moet eerst opnieuw worden gekoppeld.",
    copyStart: "Instellingen van een apparaat kopiëren",
    swapPickA: "Kies het eerste apparaat",
    swapPickB: "Verwisselen met …",
    copySettings: "De eigen instellingen van het apparaat ({n}): {list}", copyPickSrc: "Instellingen kopiëren van …",
    copyPickDst: "… naar het nieuwe apparaat",
    swapFirst: "Eerste apparaat",
    copyFrom: "Kopiëren van",
    swapTitle: "{a} en {b} verwisselen",
    swapText: "Ze wisselen namen, entiteit-ID's, ruimtes en automatiseringen. De geschiedenis blijft bij de ruimte.",
    swapNotSame: "Alleen twee apparaten van dezelfde integratie kunnen wisselen.",
    swapNone: "Deze twee hebben niets om te wisselen.",
    swapDo: "Nu verwisselen",
    swapDone: "{a} en {b} zijn verwisseld",
    swapDoneText: "{n} entiteiten wisselden van naam.",
    swapRow: "{n} entiteiten verwisseld",
    copyTitle: "Instellingen van {src} naar {dst} kopiëren",
    copyText: "Automatiseringen en scripts die {src} gebruiken, worden opnieuw gemaakt voor {dst}. Jij kiest welke.",
    copyNone: "{src} wordt in geen enkele automatisering of script gebruikt.",
    copyKeeps: "Gebruikt nog: {list}",
    copyDo: "{n} kopiëren",
    copyDone: "{n} gekopieerd naar {dst}",
    copyRow: "{n} gekopieerd",
    renameTitle: "Een apparaat of groep hernoemen",
    renameText: "Het apparaat en zijn entiteit-ID's krijgen de nieuwe naam. Automatiseringen, scripts, scènes, dashboards en het energiedashboard gaan mee, en helpers kun je aanvinken. Voor je eigen YAML-bestanden toont het elke regel die je moet aanpassen. De geschiedenis blijft.",
    renamePick: "Kies het apparaat of de groep om te hernoemen",
    newName: "Nieuwe naam",
    renameDo: "Hernoemen",
    renameWorking: "Bezig met hernoemen…",
    renameEntities: "Entiteit-ID's die veranderen",
    renameNone: "Geen entiteit-ID's veranderen – alleen de apparaatnaam.",
    renameFixed: "Automatisch bijgewerkt",
    renameYaml: "YAML-bestanden",
    renameEsphome: "ESPHome – installeer het apparaat daarna opnieuw",
    renameEnergy: "Energiedashboard",
    renameOutside: "Buiten Home Assistant – pas het daar zelf aan",
    renameAlsoZ2m: "Ook hernoemd in Zigbee2MQTT",
    renameNothingUses: "Niets anders gebruikt deze entiteit-ID's.",
    renameDone: "{name} heeft de nieuwe naam",
    renameDoneText: "{n} entiteit-ID's hernoemd en overal bijgewerkt.",
    renameByHand: "Niet gewijzigd (handgeschreven configuratie en andere integraties) – pas de entiteit-ID's zelf aan:",
    renamedLine: "Hernoemd · {n} entiteit-ID's",
    sumIds: "Entiteit-ID's",
    sumPlaces: "Plekken",
    migrateText: "Verhuis je naar een andere integratie, bijv. ZHA → Zigbee2MQTT? Koppel de apparaten daar eerst. Ze worden herkend aan hun Zigbee-adres, serienummer of MAC-adres – namen maken niet uit.",
    from: "Van",
    to: "Naar",
    findPairs: "Paren zoeken",
    matches: "{n} gevonden",
    noTargets: "Nergens anders gevonden",
    noTargetsHint: "Geen van je {source}-apparaten zit al in een andere integratie. Koppel ze eerst in de integratie waarnaar je verhuist – dan verschijnt die hier.",
    pairsFound: "{n} apparaten in beide gevonden",
    noPairs: "Geen apparaat in beide gevonden. Koppel ze eerst in {target}.",
    by_ieee: "Zigbee-adres",
    by_serial: "serienummer",
    by_mac: "MAC-adres",
    entitiesMatched: "{m}/{t} entiteiten",
    missing: "{n} apparaten in {source} hebben nog geen partner in {target}.",
    renameZ2m: "Dezelfde naam in Zigbee2MQTT",
    renameZ2mHint: "Het apparaat krijgt zijn Home Assistant-naam ook in Zigbee2MQTT. Entiteit-ID's worden niet gewijzigd.",
    moveN: "{n} apparaten verhuizen",
    migrateDone: "{d} apparaten verhuisd",
    migrateDoneText: "{n} entiteiten met hun geschiedenis overgezet. Elk apparaat kan worden gewijzigd onder Vervangen.",
    all: "Alle",
    none: "Geen",
    dryRun: "Eerst testen",
    dryWorking: "Bezig met testen…",
    planning: "Bezig met voorbereiden…",
    planningHint: "Entiteiten koppelen en automatiseringen controleren – de AI wordt gevraagd als iets onduidelijk is. Dit kan een paar seconden duren.",
    dryTitle: "Testrun – er is niets gewijzigd",
    dryMoreUnused: "{n} meer, nergens gebruikt – toon",
    dryAllUnused: "{n} entiteiten, geen enkele gebruikt – toon",
    sumMoved: "Overgenomen",
    sumUpdated: "Bijgewerkt",
    sumButtons: "Knoppen",
    sumCheck: "Te controleren",
    usedIn: "Gebruikt in",
    notUsed: "Nergens gebruikt",
    dryUpdated: "Automatisch bijgewerkt",
    dryCheck: "Controleer deze zelf",
    dryAllGood: "Niets te controleren",
    dryNewName: "Nieuw apparaat",
    dryOldName: "Krijgt de naam",
    dryIntro: "Zo zou het gaan. Ga terug en druk op de knop om het echt te doen.",
    dryEntities: "Neemt de oude namen en geschiedenis over",
    dryDropped: "Wordt verwijderd – geen tegenhanger op het nieuwe apparaat",
    dryOwn: "Nieuw – houden hun eigen entiteit-ID",
    dryDevice: "{from} wordt hernoemd naar {to}",
    dryArea: "Ruimte: {area}",
    dryRemove: "Het oude apparaat wordt uit zijn integratie verwijderd",
    dryKeep: "Het oude apparaat blijft behouden",
    dryZ2m: "Hernoemd in Zigbee2MQTT naar {name}",
    dryUsers: "Automatiseringen, scripts en scènes die naar het nieuwe apparaat worden omgezet",
    dryTriggers: "Knoptriggers die worden vertaald",
    byHand: "zelf aanpassen in {file}",
    dryUnresolved: "Knoptriggers die je zelf moet controleren",
    dryDashboards: "Dashboards die worden bijgewerkt",
    dryIntegrations: "Andere integraties die worden bijgewerkt",
    dryBack: "Terug",
  },
};

const DOMAIN_ICON = {
  sensor: "mdi:eye", binary_sensor: "mdi:radiobox-marked", light: "mdi:lightbulb", switch: "mdi:toggle-switch",
  button: "mdi:gesture-tap-button", event: "mdi:bell-ring", climate: "mdi:thermostat", cover: "mdi:window-shutter",
  fan: "mdi:fan", lock: "mdi:lock", number: "mdi:ray-vertex", select: "mdi:format-list-bulleted", update: "mdi:package-up",
};
const CLASS_ICON = {
  temperature: "mdi:thermometer", humidity: "mdi:water-percent", battery: "mdi:battery", pressure: "mdi:gauge",
  illuminance: "mdi:brightness-5", motion: "mdi:motion-sensor", occupancy: "mdi:home-account", door: "mdi:door",
  window: "mdi:window-open", power: "mdi:flash", energy: "mdi:lightning-bolt", voltage: "mdi:sine-wave",
  signal_strength: "mdi:wifi", moisture: "mdi:water", carbon_dioxide: "mdi:molecule-co2",
};

// Button presses in plain words, for the test run. Anything not recognised is shown as it is.
const PRESS = {
  en: { toggle: "toggle", button: "Button", short: "short press", double: "double press", triple: "triple press", long: "long press", longUp: "release after long press", down: "press down", on: "on", off: "off", up: "brighter", dim: "dimmer", stop: "stop", left: "left", right: "right" },
  da: { toggle: "skift", button: "Knap", short: "kort tryk", double: "dobbelttryk", triple: "tredobbelt tryk", long: "langt tryk", longUp: "slip efter langt tryk", down: "tryk ned", on: "tænd", off: "sluk", up: "lysere", dim: "mørkere", stop: "stop", left: "venstre", right: "højre" },
  de: { toggle: "umschalten", button: "Taste", short: "kurz drücken", double: "doppelt drücken", triple: "dreifach drücken", long: "lang drücken", longUp: "loslassen nach lang", down: "herunterdrücken", on: "ein", off: "aus", up: "heller", dim: "dunkler", stop: "stopp", left: "links", right: "rechts" },
  sv: { toggle: "växla", button: "Knapp", short: "kort tryck", double: "dubbeltryck", triple: "trippeltryck", long: "långt tryck", longUp: "släpp efter långt tryck", down: "tryck ned", on: "på", off: "av", up: "ljusare", dim: "mörkare", stop: "stopp", left: "vänster", right: "höger" },
  nl: { toggle: "schakelen", button: "Knop", short: "kort drukken", double: "dubbel drukken", triple: "driedubbel drukken", long: "lang drukken", longUp: "loslaten na lang", down: "indrukken", on: "aan", off: "uit", up: "feller", dim: "donkerder", stop: "stop", left: "links", right: "rechts" },
};
function pressWords(label, code) {
  const w = PRESS[code] || (["nb", "nn", "no"].includes(code) ? PRESS.da : PRESS.en);
  const text = String(label || "").replace(/\s*\(.*\)\s*$/, "");
  if (!text || text.startsWith("blueprint:")) return text;
  const words = text.toLowerCase().replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2").split(/[\s_/:-]+/).filter(Boolean);
  const has = (...xs) => xs.some((x) => words.includes(x));
  const num = words.find((x) => /^\d+$/.test(x));
  let kind = null;
  if (has("double", "dbl")) kind = w.double;
  else if (has("triple")) kind = w.triple;
  else if (has("brightness", "dim") && has("up")) kind = w.up;
  else if (has("brightness", "dim") && has("down")) kind = w.dim;
  else if (has("long", "hold") && has("release")) kind = w.longUp;
  else if (has("long", "hold")) kind = w.long;
  else if (has("toggle")) kind = w.toggle;
  else if (has("stop")) kind = w.stop;
  else if (has("initial") || (has("press") && has("down"))) kind = w.down;
  else if (has("short", "single", "click", "release", "press", "pressed")) kind = w.short;
  const side = has("left") ? w.left : has("right") ? w.right : null;
  const onoff = has("on") ? w.on : has("off") ? w.off : null;
  const parts = [num ? `${w.button} ${num}` : side || onoff, kind].filter(Boolean);
  if (!parts.length) return text;
  const out = parts.join(", ");
  return out.charAt(0).toUpperCase() + out.slice(1);
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

class ReplaceDevicePanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.view = "home";
    this.devices = [];
    this.historyItems = [];
    this.plan = null;
    this.mapping = {};
    this.removeOld = true;
    this.result = null;
    this.error = "";
    this.oldId = "";
    this.newId = "";
    this.query = "";
    this.srcFilter = "";
    this.renameZ2m = true;
    this.migrateSource = "";
    this.migrateTarget = "";
    this.migratePlan = null;
    this.migrateSelected = new Set();
    this.groupSelected = new Set();
    this.picked = { entries: new Set() };
    // "Fix my own YAML files": on by default, but only sent once the test run has shown the change.
    this.fixYaml = true;
    this.yamlSeen = false;
    this.refs = null;
    this.refChoice = {};
    this.refOpen = {};
    this.refRemoveOld = true;
    this.refNote = "";
    this.refFilter = "all";
    this.refTab = "links";
    this.leftovers = null;
    this.leftSelected = new Set();
    this.refLimit = 12;
    // Redesign: the device list is loading until the first answer; the Tools menu; the review's live preview.
    this.loaded = false;
    this.pickMode = "";
    this.menuOpen = false;
    this.filterOpen = false;
    this.editMatches = false;
    this.preview = null;
    this.previewFor = null;
    this.previewLoading = null;
    this.previewErr = "";
    this.applying = false;
    // Deleted devices still used (ghosts.py), bulk rename, and the done screen's proof.
    this.ghosts = null;
    this.ghostUndos = [];
    this.bulk = null;
    this.verify = null;
    // One polite live region, kept between renders, for loading and results.
    this._live = document.createElement("div");
    this._live.className = "sr-only";
    this._live.setAttribute("role", "status");
    this._live.setAttribute("aria-live", "polite");
    this._docClick = (e) => {
      if (!this.menuOpen) return;
      if (e.composedPath().some((el) => el.classList?.contains("tools-wrap"))) return;
      this.menuOpen = false;
      this.render();
    };
  }

  connectedCallback() {
    document.addEventListener("click", this._docClick);
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._docClick);
    clearTimeout(this._verT);
  }

  announce(msg) {
    clearTimeout(this._liveT);
    this._live.textContent = "";
    this._liveT = setTimeout(() => (this._live.textContent = msg || ""), 80);
  }

  // What the user ticked in the test run: their own files and other integrations' settings.
  pickedFix() {
    return { entries: [...this.picked.entries], yaml: Boolean(this.fixYaml && this.yamlSeen) };
  }

  // The user's own YAML files that can be fixed after their OK, with every line that changes.
  ownYamlBlock(own) {
    const files = own?.files || [];
    const broken = own?.broken || [];
    if (!files.length && !broken.length) return "";
    const line = (l) => `<div class="mono small fixline"><span class="muted">${esc(this.t("handLine", { n: l.line }))}</span><br><span class="red-text">− ${esc(l.before.trim())}</span><br><span class="ok-text">+ ${esc(l.after.trim())}</span></div>`;
    const file = (f) => `<details class="dmore handfile"><summary><span class="mono">${esc(f.file)}</span> <span class="muted small">· ${esc(f.lines.length === 1 ? this.t("handLine1") : this.t("handLines", { n: f.lines.length }))}</span></summary>
        ${f.lines.map(line).join("")}</details>`;
    return `${files.length ? `<label class="mrow fixrow"><input type="checkbox" data-fixyaml="1" ${this.fixYaml ? "checked" : ""}><span class="box"></span>
        <div class="grow"><div class="dname"><ha-icon icon="mdi:file-document-edit-outline"></ha-icon> ${this.t("yamlFix")}</div><div class="muted small">${this.t("yamlFixHint")}</div></div></label>
      ${files.map(file).join("")}
      ${files.some((f) => f.kind === "esphome") ? `<p class="hint left-hint"><ha-icon icon="mdi:chip"></ha-icon><span>${this.t("yamlEsphome")}</span></p>` : ""}` : ""}
      ${broken.length ? `<p class="warn-text">${esc(this.t("yamlBroken", { list: broken.map((f) => f.file).join(", ") }))}</p>` : ""}`;
  }

  // The device's own settings and Zigbee2MQTT's bindings and calibration, in the test run.
  deviceSettingsBlock(d) {
    const out = [];
    if ((d.settings || []).length) {
      out.push(`<h3 class="dsec"><ha-icon icon="mdi:tune-variant"></ha-icon>${this.t("drySettings")}</h3><div class="drows">${d.settings.map((x) => `<div class="drow">
        <ha-icon icon="mdi:cog-outline"></ha-icon><div class="grow"><div class="dname">${esc(x.name)}: <b>${esc(String(x.value))}</b></div><div class="mono muted small">${esc(x.entity_id)}</div></div></div>`).join("")}</div>`);
    }
    const z = d.z2m;
    if (z && (z.missing || (z.binds || []).length || Object.keys(z.options || {}).length || z.skipped)) {
      const rows = [
        ...(z.binds || []).map((b) => `<div class="drow"><ha-icon icon="mdi:link-variant"></ha-icon><div class="grow"><div class="dname">${esc(b.from)} → ${esc(b.to)}</div><div class="mono muted small">${esc(b.clusters.join(", "))}</div></div></div>`),
        ...Object.entries(z.options || {}).map(([k, v]) => `<div class="drow"><ha-icon icon="mdi:tune"></ha-icon><div class="grow"><div class="dname mono">${esc(k)}: ${esc(String(v))}</div></div></div>`),
      ].join("");
      out.push(`<h3 class="dsec"><ha-icon icon="mdi:zigbee"></ha-icon>${this.t("z2mTitle")}</h3>
        ${z.missing ? `<p class="warn-text">${this.t(z.missing === "old_gone" ? "z2mGone" : "z2mNoData")}</p>` : ""}
        ${rows ? `<div class="drows">${rows}</div>` : ""}
        ${z.skipped ? `<p class="muted small">${this.t("z2mSkipped", { n: z.skipped })}</p>` : ""}
        ${(z.binds || []).length ? `<p class="hint left-hint"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${this.t("z2mWake")}</span></p>` : ""}`);
    }
    const zh = d.zha;
    if (zh && ((zh.groups || []).length || (zh.out || []).length || (zh.into || []).length || zh.unread || zh.group_binds)) {
      const line = (icon, key, list) => list.length ? `<div class="drow"><ha-icon icon="${icon}"></ha-icon><div class="grow"><div class="dname">${esc(this.t(key, { list: list.join(", ") }))}</div></div></div>` : "";
      out.push(`<h3 class="dsec"><ha-icon icon="mdi:zigbee"></ha-icon>${this.t("zhaTitle")}</h3><div class="drows">${line("mdi:group", "zhaGroups", zh.groups || [])}${line("mdi:link-variant", "zhaOut", zh.out || [])}${line("mdi:link-variant", "zhaInto", zh.into || [])}</div>
        ${zh.unread ? `<p class="hint left-hint"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${esc(this.t("zhaUnread"))}</span></p>` : ""}
        ${zh.group_binds ? `<p class="muted small">${esc(this.t("zhaGroupBinds", { n: zh.group_binds }))}</p>` : ""}`);
    }
    return out.join("");
  }

  // After the replacement: settings copied, Zigbee2MQTT requests sent, own YAML files fixed.
  doneExtras(r) {
    const own = r.own_yaml;
    const settings = r.settings?.copied?.length ?? r.settings_copied ?? 0;
    const binds = r.z2m ? (r.z2m.binds || []).length : (r.binds || 0);
    const calib = r.z2m ? Object.keys(r.z2m.options || {}).length : 0;
    return `${settings ? `<p class="ok-text">${this.t("settingsDone", { n: settings })}</p>` : ""}
      ${r.settings?.failed?.length ? `<p class="warn-text">${esc(this.t("settingsFailed", { list: r.settings.failed.join(", ") }))}</p>` : ""}
      ${binds || calib ? `<p class="ok-text">${this.t("z2mDone", { b: binds, c: calib })}</p>${binds ? `<p class="hint left-hint"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${this.t("z2mWake")}</span></p>` : ""}` : ""}
      ${r.zha && ((r.zha.groups || []).length || (r.zha.out || []).length || (r.zha.into || []).length) ? `<p class="ok-text">${this.t("zhaDone", { g: (r.zha.groups || []).length, b: (r.zha.out || []).length + (r.zha.into || []).length })}</p>` : ""}
      ${r.zha?.failed?.length ? `<p class="warn-text">${esc(this.t("zhaFailed", { list: r.zha.failed.join(", ") }))}</p>` : ""}
      ${r.zha?.unread ? `<p class="hint left-hint"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${esc(this.t("zhaUnread"))}</span></p>` : ""}
      ${own?.files?.length ? `<p class="ok-text">${esc(this.t("yamlDone", { list: own.files.join(", ") }))}</p>` : ""}
      ${own?.restart ? `<p class="hint left-hint"><ha-icon icon="mdi:restart"></ha-icon><span>${this.t("yamlRestart")}</span></p>` : ""}
      ${own?.esphome?.length ? `<p class="hint left-hint"><ha-icon icon="mdi:chip"></ha-icon><span>${this.t("yamlEsphome")}</span></p>` : ""}
      ${own?.failed?.length ? `<p class="warn-text">${esc(this.t("yamlFailed", { list: own.failed.join(", ") }))}</p>` : ""}`;
  }

  fixBlock(fixable) {
    const items = (fixable?.entries || []).map((e) => ({ kind: "entries", id: e.entry_id, name: e.title, icon: "mdi:puzzle", lines: e.lines }));
    if (!items.length) return "";
    const row = (it) => `<label class="mrow fixrow"><input type="checkbox" data-fix="${it.kind}" data-fixid="${esc(it.id)}" ${this.picked[it.kind].has(it.id) ? "checked" : ""}><span class="box"></span>
        <div class="grow"><div class="dname"><ha-icon icon="${it.icon}"></ha-icon> ${esc(it.name)}</div>
        ${(it.lines || []).map((l) => `<div class="mono small fixline"><span class="red-text">− ${esc(l.before)}</span><br><span class="ok-text">+ ${esc(l.after)}</span></div>`).join("")}</div></label>`;
    return `<h3 class="dsec warn-text"><ha-icon icon="mdi:check-decagram-outline"></ha-icon>${this.t("fixTitle")}</h3>
      <p class="muted small">${this.t("fixHint")}</p>${items.map(row).join("")}`;
  }

  // The user's own files: every line to change by hand (they are never written).
  handBlock(files) {
    if (!files?.length) return "";
    const line = (l) => `<div class="mono small fixline"><span class="muted">${esc(this.t("handLine", { n: l.line }))}</span><br><span class="red-text">− ${esc(l.before.trim())}</span><br><span class="ok-text">${l.hint ? "→" : "+"} ${esc(l.after.trim())}</span></div>`;
    const file = (f) => `<details class="dmore handfile"><summary><span class="mono">${esc(f.file)}</span> <span class="muted small">· ${esc(f.lines.length === 1 ? this.t("handLine1") : this.t("handLines", { n: f.lines.length }))}</span></summary>
        ${f.lines.map(line).join("")}</details>`;
    return `<h3 class="dsec warn-text"><ha-icon icon="mdi:file-document-edit-outline"></ha-icon>${this.t("handTitle")}</h3>${files.map(file).join("")}`;
  }

  fixResult(fixed) {
    if (!fixed) return "";
    const done = [...(fixed.entries || [])];
    return `${done.length ? `<p class="ok-text">${esc(this.t("fixDone", { list: done.join(", ") }))}</p>` : ""}
      ${(fixed.failed || []).length ? `<p class="warn-text">${esc(this.t("fixFailed", { list: fixed.failed.join(", ") }))}</p>` : ""}`;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._sup) this._sup.hass = hass;
    if (first) {
      this.render();  // row placeholders while the devices load
      this.load();
    }
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.hass = hass;
  }

  set narrow(narrow) {
    this._narrow = narrow;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.narrow = narrow;
  }

  t(key, vars = {}) {
    const code = (this._hass?.language || "en").split("-")[0];
    const lang = TEXT[code] ? code : code === "nb" || code === "nn" || code === "no" ? "da" : "en";
    return (TEXT[lang][key] || TEXT.en[key]).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  }

  ago(ts) {
    const s = Math.max(0, (Date.now() / 1000) - ts);
    if (s < 3600) return this.t("minutes", { n: Math.round(s / 60) });
    if (s < 172800) return this.t("hours", { n: Math.round(s / 3600) });
    return this.t("days", { n: Math.round(s / 86400) });
  }

  async ws(type, data = {}) {
    return this._hass.callWS({ type: `replace_device/${type}`, ...data });
  }

  async load() {
    try {
      const [devices, history, pf, ghosts, succ] = await Promise.all([this.ws("devices"), this.ws("history"), this.ws("plan_first_list").catch(() => ({ items: [] })),
        this.ws("ghosts").catch(() => null), this.ws("successors").catch(() => ({ items: [] }))]);
      this.matterDead = succ.matter || [];
      const mt = new Set(this.matterDead.map((x) => x.device_id));
      this.successors = (succ.devices || []).filter((x) => !mt.has(x.device_id));  // the Matter clean-up covers those
      if (ghosts) {
        this.ghosts = ghosts.ghosts || [];
        this.ghostUndos = ghosts.undo || [];
      }
      this.devices = devices.devices;
      this.pfItems = pf.items || [];
      this.historyItems = history.history;
      this.reloadFailed = history.reload_failed || {};
      this.error = "";
      if (!this.loaded && ["home", "pick"].includes(this.view)) this.announce(this.t("devicesFound", { n: this.devices.length }));
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
      this.announce(this.error);
    }
    this.loaded = true;
    this.render();
  }

  device(id) {
    return this.devices.find((d) => d.id === id) || (this.groups || []).find((g) => g.id === id);
  }

  async openPlan(oldId, newId, mapping) {
    if (!oldId || !newId || oldId === newId) {
      this.error = this.t("sameDevice");
      return this.render();
    }
    this.oldId = oldId;
    this.newId = newId;
    const back = this.view;
    if (!mapping) {
      // A fresh plan can take a few seconds (checks, maybe the AI): show that something is happening.
      this.view = "working";
      this.planning = true;
      this.error = "";
      this.render();
    }
    try {
      if (!mapping) {
        this.picked = { entries: new Set() };
        this.yamlSeen = false;
      }
      this.plan = await this.ws("plan", { old: oldId, new: newId, ...(mapping ? { mapping } : {}) });
      this.mapping = { ...this.plan.mapping };
      this.view = "match";
      this.error = "";
      this.editMatches = false;
      this.preview = null;
      this.previewFor = null;
      this._focus = true;
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
      this.view = back;
    }
    this.planning = false;
    this.render();
    if (this.view === "match") this.refreshPreview();
  }

  // The review's preview: the existing test run (dry_run), redone whenever the matches or options change.
  previewKey() {
    return JSON.stringify([this.oldId, this.newId, this.mapping, this.removeOld, Boolean(this.plan?.new?.z2m && this.renameZ2m)]);
  }

  mappingValid() {
    const picked = Object.values(this.mapping || {}).filter(Boolean);
    return picked.length === new Set(picked).size;
  }

  previewReady() {
    return Boolean(this.preview && this.previewFor === this.previewKey() && !this.previewLoading && !this.previewErr && this.mappingValid());
  }

  async refreshPreview() {
    if (this.view !== "match" || !this.plan) return;
    if (!this.mappingValid()) {
      this.previewLoading = null;
      this.error = this.t("duplicate");
      this.announce(this.error);
      return this.render();
    }
    const key = this.previewKey();
    this.previewLoading = key;
    this.previewErr = "";
    this.render();
    this.announce(this.t("previewLoading"));
    try {
      const r = await this.ws("dry_run", { old: this.oldId, new: this.newId, mapping: this.mapping, remove_old: this.removeOld, rename_z2m: Boolean(this.plan.new.z2m && this.renameZ2m) });
      if (this.previewLoading !== key) return;
      this.preview = r;
      this.previewFor = key;
      // The review shows the YAML lines it would change, so "Fix my own YAML files" may be sent.
      this.yamlSeen = (r.own_yaml?.files || []).length > 0;
      this.announce(this.t("previewReady"));
    } catch (e) {
      if (this.previewLoading !== key) return;
      this.previewErr = this.t("previewFailed", { e: e.message || e.code || e });
      this.announce(this.previewErr);
    }
    this.previewLoading = null;
    if (this.view === "match") this.render();
  }

  async doReplace() {
    if (this.applying) return;  // never twice
    if (!this.mappingValid()) {
      this.error = this.t("duplicate");
      return this.render();
    }
    if (!this.previewReady()) return;
    // Stays on the review (button busy), so a failure keeps every choice right where it was.
    this.applying = true;
    this.render();
    this.announce(this.t("working"));
    try {
      this.result = await this.ws("replace", { old: this.oldId, new: this.newId, mapping: this.mapping, remove_old: this.removeOld, rename_z2m: Boolean(this.plan.new.z2m && this.renameZ2m), fix: this.pickedFix() });
      this.result.name = this.plan.old.name;
      this.result.new_id = this.newId;
      this.result.new_name = this.plan.new.name;  // the new device's own name, before it took the old one
      this.view = "done";
      this.error = "";
      this._focus = true;
      this.announce(this.t("doneReplaced", { name: this.result.name }));
    } catch (e) {
      this.view = "match";
      this.error = this.t("error", { e: e.message || e.code });
      this.announce(this.error);
    }
    this.applying = false;
    this.render();
    if (this.view === "done") this.startVerify();
    this.load();
  }

  async redo(id, batch) {
    try {
      await this.ws("redo", batch ? { batch } : { record: id });
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.load();
  }

  async undo(id, batch) {
    try {
      await this.ws("undo", batch ? { batch } : { record: id });
      if (this.view !== "activity") this.view = "home";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.load();
  }

  icon(e) {
    return esc(e.icon || CLASS_ICON[e.device_class] || DOMAIN_ICON[e.domain] || "mdi:shape");
  }

  // ---------- views ----------

  // Plan first (plan_first.py): one row per written-down device, with what can be done with it now.
  pfRow(x) {
    const date = x.gone_at ? new Date(x.gone_at * 1000).toLocaleDateString(this._hass?.language) : "";
    const label = { ready: this.t("pfReady", { name: x.new_name || "" }), waiting: this.t("pfWaiting"), still_here: this.t("pfStill"), moved: this.t("pfMoved"), gone: this.t("pfGone", { date }) }[x.status];
    const dot = { ready: "green", waiting: "grey", still_here: "grey", moved: "green", gone: "grey" }[x.status];
    if (x.status === "gone") {  // a passport: the device died and was deleted - pick the new one
      return `<div class="drow"><div class="dot grey"></div><div class="grow"><div class="dname">${esc(x.name)}</div><div class="muted small">${esc(label)}${x.model ? " · " + esc(x.model) : ""}</div>
        <select data-pfnew="${esc(x.id)}"><option value="">${esc(this.t("pfPick"))}</option>${(x.candidates || []).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}${c.model ? " · " + esc(c.model) : ""}</option>`).join("")}</select></div>
        <button class="primary small-btn" data-act="pfGive" data-id="${esc(x.id)}">${this.t("pfGive")}</button>
        <button class="link" data-act="pfRemove" data-id="${esc(x.id)}" title="${esc(this.t("pfRemove"))}"><ha-icon icon="mdi:close"></ha-icon></button></div>`;
    }
    return `<div class="drow"><div class="dot ${dot}"></div><div class="grow"><div class="dname">${esc(x.name)}</div><div class="muted small">${esc(label)}${x.model ? " · " + esc(x.model) : ""}</div></div>
      ${x.status === "ready" ? `<button class="primary small-btn" data-act="pfMove" data-id="${esc(x.id)}" data-new="${esc(x.new_id)}">${this.t("pfMove")}</button>` : ""}
      ${x.status === "moved" ? `<button class="ghost small-btn" data-act="pfUndo" data-id="${esc(x.id)}">${this.t("pfUndo")}</button>` : ""}
      ${x.status === "moved" ? "" : `<button class="link" data-act="pfRemove" data-id="${esc(x.id)}" title="${esc(this.t("pfRemove"))}"><ha-icon icon="mdi:close"></ha-icon></button>`}</div>`;
  }

  pfHomeCard() {
    const items = (this.pfItems || []).filter((x) => x.status === "ready" || x.status === "waiting");
    if (!items.length) return "";
    const r = items.filter((x) => x.status === "ready");
    return `<div class="card"><h3><ha-icon icon="mdi:clipboard-list-outline"></ha-icon> ${esc(this.t("pfHome", { r: r.length, w: items.length - r.length }))}</h3>
      ${r.length ? `<div class="drows">${r.map((x) => this.pfRow(x)).join("")}</div>` : ""}
      <p class="center-link"><button class="link" data-act="pfOpen">${this.t("pfList")}</button></p></div>`;
  }

  planFirstView() {
    const items = this.pfItems || [];
    const taken = new Set(items.map((x) => x.id));
    const counts = new Map();
    for (const d of this.devices.filter((x) => x.integration)) counts.set(d.integration, [d.integration_title, (counts.get(d.integration)?.[1] || 0) + 1]);
    const src = this.pfSrc || [...counts.keys()][0] || "";
    const list = this.devices.filter((d) => d.integration === src && !taken.has(d.id));
    return `<div class="card hero"><ha-icon icon="mdi:clipboard-list-outline"></ha-icon><div class="grow"><h2>${this.t("pfTitle")}</h2><p class="muted">${this.t("pfIntro")}</p></div></div>
      ${this.pfNote ? `<p class="ok-text">${esc(this.pfNote)}</p>` : ""}
      <div class="card"><h3>${this.t("pfList")}</h3>${items.length ? `<div class="drows">${items.map((x) => this.pfRow(x)).join("")}</div>` : `<p class="muted">${this.t("pfNone")}</p>`}</div>
      <div class="card"><label class="muted small">${this.t("pfFrom")} <select data-pfsrc>${[...counts.entries()].map(([k, [v, n]]) => `<option value="${esc(k)}" ${k === src ? "selected" : ""}>${esc(v || k)} (${n})</option>`).join("")}</select></label>
        <div class="drows">${list.map((d) => `<label class="drow"><input type="checkbox" data-pfpick value="${esc(d.id)}" checked><div class="grow"><div class="dname">${esc(d.name)}</div><div class="muted small">${esc([d.area, d.model].filter(Boolean).join(" · "))}</div></div></label>`).join("")}</div>
        ${list.length ? `<div class="actions"><button class="primary" data-act="pfSave">${this.t("pfSave", { n: list.length })}</button></div>` : ""}</div>
      <div class="actions"><button class="ghost" data-act="home">${this.t("back")}</button></div>`;
  }

  // ---------- the main path: Replace a device in 3 steps ----------

  stepper(n) {
    const names = [this.t("old"), this.t("new"), this.t("stepReview")];
    const items = names.map((name, i) => {
      const k = i + 1;
      const state = k < n ? "done" : k === n ? "now" : "todo";
      const inner = `<span class="st-dot">${k < n ? '<ha-icon icon="mdi:check"></ha-icon>' : k}</span><span class="st-label">${esc(name)}</span>`;
      // Steps already done can be gone back to.
      const back = k < n ? (k === 1 ? "changeOld" : "back") : "";
      return `<li class="st ${state}" ${k === n ? 'aria-current="step"' : ""}>${back
        ? `<button class="st-btn" data-act="${back}" aria-label="${esc(this.t("stepGo", { n: k, name }))}">${inner}</button>`
        : `<span class="st-btn">${inner}</span>`}</li>`;
    }).join("");
    return `<ol class="stepper" aria-label="${esc(this.t("stepsLabel"))}">${items}</ol>`;
  }

  pageHead(step) {
    return `<div class="page-head"><h1 class="title">${esc(this.t("start"))}</h1>${step === 1 ? `<p class="muted sub">${esc(this.t("startSub"))}</p>` : ""}</div>${this.stepper(step)}`;
  }

  // Quiet one-line notices on the start page: a plan with devices ready, devices without contact.
  startNotices() {
    const ready = (this.pfItems || []).filter((x) => x.status === "ready");
    const waiting = (this.pfItems || []).filter((x) => x.status === "waiting");
    const gone = (this.pfItems || []).filter((x) => x.status === "gone" && x.recent && (x.candidates || []).length);
    const dead = this.devices.filter((d) => d.dead && !d.moved_to && !d.hidden);
    const row = (act, k, icon, text, tone) => `<button class="notice ${tone}" data-act="${act}" ${k ? `data-k="${k}"` : ""}><ha-icon icon="${icon}"></ha-icon><span class="grow">${esc(text)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`;
    return [
      ready.length ? row("pfOpen", "", "mdi:clipboard-list-outline", this.t("pfHome", { r: ready.length, w: waiting.length }), "ok") : "",
      gone.length ? row("pfOpen", "", "mdi:passport", this.t("pfGoneNotice", { n: gone.length }), "ok") : "",
      dead.length ? row("tool", "checks", "mdi:lan-disconnect", this.t("deadNotice", { n: dead.length }), "bad") : "",
      this.ghosts?.length ? row("tool", "ghosts", "mdi:ghost-outline", this.t("ghostNotice", { n: this.ghosts.length }), "bad") : "",
      ...(this.matterDead || []).map((x) => `<button class="notice ${this.mtConfirm === x.device_id ? "bad" : "ok"}" data-act="mtClean" data-dev="${esc(x.device_id)}"><ha-icon icon="mdi:broom"></ha-icon><span class="grow">${esc(this.mtConfirm === x.device_id ? this.t("mtSure", { name: x.name }) : this.t("mtNotice", { name: x.name, n: x.dead.length }))}</span><ha-icon class="chev" icon="${this.mtConfirm === x.device_id ? "mdi:check-bold" : "mdi:chevron-right"}"></ha-icon></button>`),
      ...(this.successors || []).map((x) => `<button class="notice ${this.succConfirm === x.device_id ? "bad" : "ok"}" data-act="succTake" data-dev="${esc(x.device_id)}"><ha-icon icon="mdi:link-variant"></ha-icon><span class="grow">${esc(this.succConfirm === x.device_id ? this.t("succSure", { name: x.name }) : this.t("succNotice", { name: x.name, n: x.pairs.length }))}</span><ha-icon class="chev" icon="${this.succConfirm === x.device_id ? "mdi:check-bold" : "mdi:chevron-right"}"></ha-icon></button>`),
    ].join("");
  }

  // The Tools menu in the header: everything that isn't the main path.
  toolsMenu() {
    const needs = this.historyItems.filter((h) => !h.undone && !h.done && (h.todo?.buttons || h.todo?.ids)).length;
    const dead = this.devices.filter((d) => d.dead && !d.moved_to && !d.hidden).length;
    const left = this.devices.filter((d) => d.moved_to).length + (this.refs ? this.refs.filter((r) => !r.ignored).length : 0) + (this.ghosts?.length || 0);
    const item = (k, icon, label, n, tone = "amber") => `<button role="menuitem" data-act="tool" data-k="${k}"><ha-icon icon="${icon}"></ha-icon><span class="grow">${esc(label)}</span>${n ? `<span class="count ${tone}">${n}</span>` : ""}</button>`;
    return `<div class="menu" role="menu" aria-label="${esc(this.t("tools"))}">
      ${item("activity", "mdi:history", this.t("toolsActivity"), needs)}
      ${item("checks", "mdi:shield-check-outline", this.t("toolsChecks"), dead, "red")}
      ${item("rename", "mdi:pencil-outline", this.t("toolsRename"))}
      ${item("stats", "mdi:chart-line", this.t("toolsStats"))}
      ${item("cleanup", "mdi:broom", this.t("toolsCleanup"), left)}
      ${item("more", "mdi:dots-horizontal", this.t("toolsMore"))}</div>`;
  }

  // ---------- Tools: Activity & undo ----------

  activityView() {
    const rows = [];
    const open = (h) => !h.undone && !h.done && (h.todo?.buttons || h.todo?.ids);
    const needs = this.historyItems.filter(open);
    for (const h of this.historyItems.filter((x) => !open(x))) {
      const last = rows[rows.length - 1];
      if (h.batch && last?.batch === h.batch) last.items.push(h);
      else rows.push({ batch: h.batch, items: [h] });
    }
    const history = rows.map((g) => (g.items.length > 1 ? this.batchRow(g) : this.historyRow(g.items[0]))).join("");
    return `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("toolsActivity"))}</h1>
      ${needs.length ? `<h2 class="sec">${this.t("needsAction")} <span class="count amber">${needs.length}</span></h2><div class="card list">${needs.map((h) => this.historyRow(h)).join("")}</div>` : ""}
      ${history ? `<h2 class="sec" id="history">${esc(this.t(needs.length ? "historyDone" : "historyAll", { n: this.historyItems.length - needs.length }))}</h2><div class="card list">${history}</div>
        <p class="muted small">${esc(this.t("undoHint"))}</p>`
        : needs.length ? "" : `<div class="card empty"><ha-icon icon="mdi:history"></ha-icon>${esc(this.t("activityEmpty"))}</div>`}`;
  }

  // ---------- Tools: Device checks (no contact, hidden ones) ----------

  checksView() {
    const quiet = this.devices.filter((d) => d.dead && !d.moved_to).sort((a, b) => (b.twins?.length || 0) - (a.twins?.length || 0));
    const shown = quiet.filter((d) => !d.hidden);
    const hidden = quiet.filter((d) => d.hidden);
    const card = (d) => {
      const twin = d.twins?.length ? this.device(d.twins[0]) : null;
      const low = d.battery != null && d.battery <= 20;
      const why = d.battery != null
        ? `<div class="why ${low ? "low" : ""}"><ha-icon icon="${low ? "mdi:battery-alert-variant-outline" : "mdi:battery-50"}"></ha-icon><span>${this.t(low ? "batteryLow" : "batteryLast", { n: Math.round(d.battery) })}</span></div>`
        : `<div class="why"><ha-icon icon="mdi:power-plug-off-outline"></ha-icon><span>${this.t("maybeOff")}</span></div>`;
      return `
        <div class="card dead-card ${d.hidden ? "is-hidden" : ""}">
          <div class="dev-head">
            <div class="dot ${d.hidden ? "grey" : "red"}"></div>
            <div class="grow">
              <div class="dev-name">${esc(d.name)}</div>
              <div class="muted small">${esc([d.area, d.model, d.integration_title].filter(Boolean).join(" · "))}</div>
              <div class="muted small">${esc(this.t("deadFor", { t: d.dead_since ? this.ago(d.dead_since) : "?" }))}</div>
            </div>
          </div>
          ${why}
          ${twin ? `
            <div class="twin"><ha-icon icon="mdi:auto-fix"></ha-icon><div class="grow"><div class="small muted">${this.t("twin")}</div><b>${esc(twin.name)}</b></div></div>
            <button class="primary full" data-act="plan" data-old="${esc(d.id)}" data-new="${esc(twin.id)}">${esc(this.t("replaceWith", { name: twin.name }))}</button>` : ""}
          <div class="card-links">
            ${twin ? "" : `<button class="link" data-act="pick" data-old="${esc(d.id)}">${this.t("pickReplacement")}</button>`}
            <button class="link" data-act="${d.hidden ? "unhide" : "hide"}" data-id="${esc(d.id)}">${this.t(d.hidden ? "unhide" : "hide")}</button>
          </div>
        </div>`;
    };
    const deadCards = shown.length
      ? shown.map(card).join("")
      : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${this.t("noDead")}</div>`;
    const hiddenPart = hidden.length
      ? `<p class="center-link"><button class="link" data-act="toggleHidden">${this.t(this.showHidden ? "hideHidden" : "showHidden", { n: hidden.length })}</button></p>
         ${this.showHidden ? `<div class="grid">${hidden.map(card).join("")}</div>` : ""}`
      : "";
    return `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("toolsChecks"))}</h1>
      <h2 class="sec">${this.t("dead")} ${shown.length ? `<span class="count">${shown.length}</span>` : ""}</h2>
      <p class="muted small section-hint">${this.t("deadHint")}</p>
      <div class="grid">${deadCards}</div>
      ${hiddenPart}`;
  }

  // ---------- Clean-up: devices already deleted, still used (ghosts.py) ----------

  ghostChips(uses) {
    return (uses || []).map((u) => `<span class="chip sm"><ha-icon icon="${u.kind === "script" ? "mdi:script-text-outline" : "mdi:robot-outline"}"></ha-icon>${esc(u.name)}</span>`).join("");
  }

  ghostsView() {
    if (!this.ghosts) return `${this.refsTabs()}<div class="card working"><div class="spinner"></div><p>${this.t("refsScanning")}</p></div>`;
    const row = (g) => `<div class="card ghost-card">
        <div class="dev-head"><ha-icon class="gh-ic" icon="mdi:ghost-outline"></ha-icon>
          <div class="grow"><div class="dev-name">${esc(this.t("ghostName"))}</div><code>${esc(g.device_id)}</code></div></div>
        ${g.what?.length ? `<div class="small muted ref-used">${esc(this.t("ghostWhat"))}</div><div class="dchips">${g.what.map((w) => `<span class="chip sm">${esc(pressWords(w, (this._hass?.language || "en").split("-")[0]) || w)}</span>`).join("")}</div>` : ""}
        <div class="small muted ref-used">${esc(this.t("ghostWhere"))}</div><div class="dchips">${this.ghostChips(g.uses)}</div>
        <div class="btns ref-btns"><button class="primary" data-act="ghostPoint" data-id="${esc(g.device_id)}"><ha-icon icon="mdi:link-variant"></ha-icon>${esc(this.t("ghostPoint"))}</button></div></div>`;
    return `${this.refsTabs()}
      <div class="hero card"><div class="hero-icon"><ha-icon icon="mdi:ghost-outline"></ha-icon></div><div class="grow"><h2>${esc(this.t("ghostsTitle"))}</h2>
        <p class="muted">${esc(this.t("ghostsHint"))}</p>
        <div class="btns"><button class="ghost" data-act="ghostScan"><ha-icon icon="mdi:refresh"></ha-icon>${this.t("refsRescan")}</button></div></div></div>
      ${this.refNote ? `<div class="card ok-note"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.refNote)}</div>` : ""}
      ${this.ghosts.length ? this.ghosts.map(row).join("") : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.t("ghostsNone"))}</div>`}
      ${this.ghostUndos.length ? `<h2 class="sec">${esc(this.t("ghostUndoList"))}</h2><div class="card list">${this.ghostUndos.map((u) => `<div class="hist"><ha-icon icon="mdi:link-variant"></ha-icon>
        <div class="grow"><b>${esc(this.t("ghostName"))}</b><div class="mono muted small">${esc(String(u.uses ?? ""))}</div></div>
        <button class="ghost small-btn" data-act="ghostUndo" data-id="${esc(String(u.index))}">${this.t("undo")}</button></div>`).join("")}</div>` : ""}`;
  }

  // One ghost pointed at a new device: the preview, then the change (with undo).
  ghostView() {
    const g = this.ghost;
    const name = this.device(g.new)?.name || "";
    const head = `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("ghostPoint"))}</h1>
      <div class="card swapcard">
        <div class="sw-side"><div class="muted small">${esc(this.t("ghostName"))}</div><code>${esc(g.gone)}</code></div>
        <ha-icon class="sw-arrow" icon="mdi:arrow-right"></ha-icon>
        <div class="sw-side"><div class="muted small">${esc(this.t("new"))}</div><div class="dev-name">${esc(name)}</div></div></div>`;
    if (!g.plan) return `${head}<div class="card" aria-busy="true"><div class="skel-list in">${'<div class="skel-row"><span class="skel w60"></span><span class="skel w40"></span></div>'.repeat(3)}</div></div>`;
    const p = g.plan;
    if (p.error) return `${head}<div class="card error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon>${esc(this.t("ghostErr", { e: p.error }))}</div>
      <div class="actions"><button class="ghost" data-act="tool" data-k="ghosts">${this.t("back")}</button></div>`;
    if (g.done) {
      return `${head}<div class="card"><p class="ok-line"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(g.undone ? this.t("ghostUndone") : this.t("ghostDone", { name }))}</p></div>
        <div class="actions">${g.undone || g.done.undo == null ? "" : `<button class="ghost" data-act="ghostUndo" data-id="${esc(String(g.done.undo))}">${this.t("undo")}</button>`}
          <button class="primary" data-act="tool" data-k="ghosts">${this.t("home")}</button></div>`;
    }
    return `${head}
      <div class="card"><div class="checks">
        <div class="check-line c-ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(this.t("ghostUses", { n: (p.uses || []).length, name }))}</span></div>
        <div class="check-line c-ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(this.t("ghostMatched", { m: p.matched ?? 0 }))}</span></div></div>
        <div class="dchips">${this.ghostChips(p.uses)}</div></div>
      ${(p.left || []).length ? `<h2 class="sec"><ha-icon class="warn-text" icon="mdi:alert"></ha-icon>${esc(this.t("ghostLeft"))}</h2>
        <div class="card warn"><div class="checks">${p.left.map((x) => `<div class="check-line c-warn"><ha-icon icon="mdi:alert"></ha-icon><span>${esc(x)}</span></div>`).join("")}</div></div>` : ""}
      ${p.unmatched ? `<div class="card error" role="alert"><div class="checks"><div class="check-line c-bad"><ha-icon icon="mdi:alert-octagon"></ha-icon><span>${esc(this.t("ghostUnmatched"))}</span></div>
        ${p.unmatched.map((x) => `<div class="check-line c-warn"><ha-icon icon="mdi:alert"></ha-icon><span>${esc(x)}</span></div>`).join("")}</div></div>
        <div class="actions"><button class="ghost" data-act="tool" data-k="ghosts">${this.t("back")}</button></div>` : `<div class="actions sticky review-bar">
        <button class="primary big wide" data-act="ghostApply" ${g.busy ? 'disabled aria-busy="true"' : ""}>${g.busy ? '<span class="btn-spin" aria-hidden="true"></span>' : '<ha-icon icon="mdi:link-variant"></ha-icon>'}${esc(this.t("ghostApply", { name }))}</button>
        <button class="ghost" data-act="tool" data-k="ghosts">${this.t("cancel")}</button></div>`}`;
  }

  async ghostPreview(newId) {
    this.ghost = { gone: this.ghostGone, new: newId, plan: null };
    this.view = "ghost";
    this._focus = true;
    this.render();
    try {
      this.ghost.plan = await this.ws("ghost_reconnect", { gone: this.ghost.gone, new: newId });
    } catch (e) {
      this.ghost.plan = { error: e.message || e.code || e };
    }
    this.render();
  }

  async ghostApply() {
    const g = this.ghost;
    if (!g || g.busy || g.done) return;
    g.busy = true;
    this.render();
    try {
      const r = await this.ws("ghost_reconnect", { gone: g.gone, new: g.new, apply: true });
      if (r.error === "unmatched") g.plan = { ...g.plan, unmatched: r.left || [] };
      else if (r.error) g.plan = { error: r.error };
      else g.done = r;
      this.announce(r.error === "unmatched" ? this.t("ghostUnmatched") : r.error ? this.t("ghostErr", { e: r.error }) : this.t("ghostDone", { name: this.device(g.new)?.name || "" }));
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
    }
    g.busy = false;
    this.render();
    this.load();
  }

  async ghostUndo(index) {
    try {
      const r = await this.ws("ghost_undo", { index: Number(index) });
      if (this.view === "ghost" && this.ghost) this.ghost.undone = r.undone;
      else this.refNote = r.undone ? this.t("ghostUndone") : "";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
    }
    await this.load();
  }

  // ---------- Rename several devices in one go (rename_dry_run / rename, one after the other) ----------

  bulkView() {
    const b = this.bulkRun;
    const ids = b.ids;
    const busy = b.busy;
    const line = (id) => {
      const d = this.device(id) || {};
      const dry = b.dry?.[id];
      const done = b.done?.[id];
      const places = (r) => (r.users || []).length + (r.dashboards || []).length + (r.integrations || []).length + (r.yaml || []).length + (r.energy ? 1 : 0) + (r.esphome || []).length;
      const status = done ? (done.error ? `<p class="small red-text">${esc(this.t("bulkFailed", { e: done.error }))}</p>`
          : done.skipped ? `<p class="small muted">${esc(this.t("bulkSame"))}</p>`
          : `<p class="small ok-text"><ha-icon icon="mdi:check-circle"></ha-icon> ${esc(this.t("bulkDoneLine", { n: done.entities.length }))}</p>`)
        : dry ? (dry.error ? `<p class="small red-text">${esc(this.t("bulkFailed", { e: dry.error }))}</p>`
          : dry.skipped ? `<p class="small muted">${esc(this.t("bulkSame"))}</p>`
          : `<p class="small muted">${esc(this.t("bulkLine", { n: dry.entities.length, p: places(dry) }))}</p>
            ${dry.entities.length || places(dry) ? `<details class="dmore"><summary>${esc(this.t("exactChanges"))}</summary>
              ${dry.entities.length ? `<div class="drows">${dry.entities.map((c) => `<div class="drow"><ha-icon icon="${DOMAIN_ICON[c.from.split(".")[0]] || "mdi:shape"}"></ha-icon><div class="grow"><div class="mono small">${esc(c.from)} → ${esc(c.to)}</div></div></div>`).join("")}</div>` : ""}
              ${this.renamePlaces(dry)}</details>` : ""}`) : "";
      return `<div class="card bulk-row">
        <label class="muted small" for="bulkname-${esc(id)}">${esc(d.name || id)}${d.area ? ` · ${esc(d.area)}` : ""}</label>
        <input id="bulkname-${esc(id)}" class="name-input" type="text" data-bulkname="${esc(id)}" value="${esc(b.names[id] ?? d.name ?? "")}" autocomplete="off" ${b.done || b.busy ? "disabled" : ""}>
        ${status}
        ${done && !done.error && !done.skipped && done.id ? `<button class="ghost small-btn" data-act="undo" data-id="${esc(done.id)}">${this.t("undo")}</button>` : ""}</div>`;
    };
    const ready = b.dry && !b.done && ids.some((id) => b.dry[id] && !b.dry[id].error && !b.dry[id].skipped);
    const n = b.dry ? ids.filter((id) => b.dry[id] && !b.dry[id].error && !b.dry[id].skipped).length : ids.length;
    return `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("bulkTitle", { n: ids.length }))}</h1>
      <p class="muted small">${esc(this.t("bulkHint"))}</p>
      ${b.stale ? `<div class="card error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon>${esc(this.t("bulkStale"))}</div>` : ""}
      ${ids.map(line).join("")}
      <div class="actions sticky">
        ${b.done ? `<button class="primary big" data-act="home">${this.t("home")}</button>`
          : `<button class="ghost" data-act="bulkDry" ${busy ? "disabled" : ""}><ha-icon icon="mdi:test-tube"></ha-icon>${esc(this.t("bulkPreview"))}</button>
             <button class="primary big" data-act="bulkDo" ${ready && !busy ? "" : "disabled"}>${busy ? '<span class="btn-spin" aria-hidden="true"></span>' : '<ha-icon icon="mdi:rename"></ha-icon>'}${esc(busy || this.t("bulkDo", { n }))}</button>`}</div>`;
  }

  async bulkRunAll(apply) {
    const b = this.bulkRun;
    if (b.busy) return;
    for (const el of this.shadowRoot.querySelectorAll("input[data-bulkname]")) b.names[el.dataset.bulkname] = el.value;
    if (apply) {
      // Only names that were previewed are applied: anything typed since needs a new preview.
      const changed = !b.previewed || b.ids.some((id) => (b.names[id] ?? "").trim() !== b.previewed[id]);
      if (changed) {
        b.dry = null;
        b.stale = true;
        this.render();
        this.announce(this.t("bulkStale"));
        return;
      }
    } else {
      b.previewed = Object.fromEntries(b.ids.map((id) => [id, (b.names[id] ?? "").trim()]));
      b.stale = false;
    }
    const out = {};
    for (const [i, id] of b.ids.entries()) {
      const name = apply ? b.previewed[id] : (b.names[id] ?? "").trim();
      const was = this.device(id)?.name || "";
      b.busy = this.t(apply ? "bulkWorking" : "dryWorking", { i: i + 1, n: b.ids.length });
      this.render();
      this.announce(b.busy);
      if (!name || name === was) {
        out[id] = { skipped: true };
        continue;
      }
      if (apply && !(b.dry?.[id] && !b.dry[id].error && !b.dry[id].skipped)) {
        out[id] = { skipped: true };
        continue;
      }
      try {
        out[id] = await this.ws(apply ? "rename" : "rename_dry_run", { device: id, name });
      } catch (e) {
        out[id] = { error: e.message || e.code || String(e) };
      }
    }
    b.busy = "";
    if (apply) b.done = out;
    else b.dry = out;
    this.render();
    if (apply) this.load();
  }

  // ---------- Done screen: proof that the new device reports ----------

  startVerify() {
    clearTimeout(this._verT);
    const id = this.result?.id;
    if (!id) return;
    this.verify = { record: id, entities: null, until: Date.now() + 120000, stopped: false };
    const session = this.verify;
    const live = () => this.verify === session && this.view === "done" && this.result?.id === id;
    const tick = async () => {
      if (!live()) return;
      let r;
      try {
        r = await this.ws("verify", { record: id });
      } catch (e) {
        r = { found: false };
      }
      if (!live()) return;  // a newer check, or another screen, took over while waiting
      Object.assign(session, r);
      const over = session.all || session.found === false || session.undone;
      if (!over && Date.now() < session.until) this._verT = setTimeout(tick, 10000);
      else {
        session.stopped = !session.all;
        if (session.all) this.announce(this.t("verifyAll"));
      }
      this.updateVerify();
    };
    tick();
  }

  verifyInner() {
    const v = this.verify;
    if (!v || v.found === false) return "";
    if (!v.entities) return `<div class="skel-list in">${'<div class="skel-row"><span class="skel w60"></span></div>'.repeat(2)}</div>`;
    return `<div class="mlines">${v.entities.map((e) => `<div class="mline"><ha-icon class="mstate ${e.reported ? "m-ok" : "m-wait"}" icon="${e.reported ? "mdi:check-circle" : "mdi:timer-sand"}"></ha-icon>
        <div class="grow"><div class="ename">${esc(e.name)}</div><div class="muted small ell">${e.reported ? `${esc(this.t("verifyReported"))}${e.state != null ? ` · ${esc(e.state)}` : ""}` : esc(this.t("verifyWaiting"))}</div></div></div>`).join("")}</div>
      ${v.all ? `<p class="ok-line in"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.t("verifyAll"))}</p>`
        : v.stopped ? `<p class="muted small">${esc(this.t("verifyStopped"))}</p><button class="ghost small-btn" data-act="verifyAgain"><ha-icon icon="mdi:refresh"></ha-icon>${esc(this.t("verifyAgain"))}</button>`
        : `<p class="muted small"><span class="btn-spin inline" aria-hidden="true"></span>${esc(this.t("verifyChecking"))}</p>`}`;
  }

  updateVerify() {
    const box = this.shadowRoot.getElementById("verify");
    if (!box) return;
    const inner = this.verifyInner();
    box.closest(".verify-wrap").hidden = !inner;
    box.innerHTML = inner;
    box.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => this.act(el.dataset)));
  }

  // Plan first: what moving a written-down device to the new one does, before it is done (plan_first_preview).
  pfReviewView() {
    const f = this.pfReview;
    const p = f.plan;
    const oldName = p?.name || (this.pfItems || []).find((x) => x.id === f.id)?.name || "";
    const newName = p?.new_name || this.device(f.new)?.name || "";
    const head = `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("pfReviewTitle"))}</h1>
      <div class="card swapcard">
        <div class="sw-side"><div class="muted small">${esc(this.t("old"))}</div><div class="dev-name">${esc(oldName)}</div></div>
        <ha-icon class="sw-arrow" icon="mdi:arrow-right"></ha-icon>
        <div class="sw-side"><div class="muted small">${esc(this.t("new"))}</div><div class="dev-name">${esc(newName)}</div></div></div>`;
    if (f.error && !p) return `${head}<div class="card error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon>${esc(f.error)}</div>
      <div class="actions"><button class="ghost" data-act="pfOpen">${this.t("back")}</button>${p ? "" : `<button class="primary" data-act="pfReviewRetry">${esc(this.t("retryPreview"))}</button>`}</div>`;
    if (!p) return `${head}<div class="card" aria-busy="true"><div class="skel-list in">${'<div class="skel-row"><span class="skel w60"></span><span class="skel w40"></span></div>'.repeat(3)}</div></div>`;
    if (f.done) {
      const r = f.done;
      const open = r.unresolved || [];
      return `${head}
        <div class="card"><div class="checks">
          <div class="check-line c-ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(this.t("pfDone", { name: oldName, n: r.renamed ?? 0 }))}</span></div>
          ${(r.translated || []).length ? `<div class="check-line c-ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(this.t("triggersDone", { n: r.translated.length }))}</span></div>` : ""}</div></div>
        ${open.length ? `<h2 class="sec"><ha-icon class="warn-text" icon="mdi:alert"></ha-icon>${esc(this.t("needsAttention"))}</h2>
          <div class="card warn"><p class="small">${esc(this.t("triggersOpen"))}</p><div class="checks">${open.map((x) => `<div class="check-line c-warn"><ha-icon icon="mdi:alert"></ha-icon><span>${esc(x)}</span></div>`).join("")}</div></div>` : ""}
        <div class="actions"><button class="ghost" data-act="pfUndo" data-id="${esc(f.id)}">${this.t("pfUndo")}</button><button class="primary big" data-act="pfOpen">${this.t("home")}</button></div>`;
    }
    const pairs = (p.pairs || []).map((x) => `<div class="drow ${x.taken ? "warnrow" : ""}"><ha-icon icon="${DOMAIN_ICON[String(x.new).split(".")[0]] || "mdi:shape"}"></ha-icon>
        <div class="grow"><div class="dname">${esc(x.name || x.old)}</div><div class="mono muted small">${esc(x.new)} → ${esc(x.old)}</div>
        ${x.taken ? `<span class="tag unsure">${esc(this.t("pfTaken"))}</span>` : ""}</div></div>`).join("");
    const skipped = (p.skipped || []).map((x) => `<div class="drow gone"><ha-icon icon="mdi:minus-circle-outline"></ha-icon><div class="grow"><div class="dname">${esc(x.name || x.entity_id)}</div><div class="mono muted small">${esc(x.entity_id)}</div></div></div>`).join("");
    return `${head}
      <h2 class="sec">${esc(this.t("pfPairs"))} <span class="count grey">${(p.pairs || []).length}</span></h2>
      <div class="card">${pairs ? `<div class="drows">${pairs}</div>` : `<p class="muted">${this.t("renameNone")}</p>`}</div>
      ${skipped ? `<h2 class="sec">${esc(this.t("pfSkippedTitle"))}</h2><div class="card"><div class="drows">${skipped}</div></div>` : ""}
      ${(p.users || []).length ? `<h2 class="sec">${esc(this.t("usedIn"))}</h2><div class="card"><div class="dchips">${p.users.map((u) => `<span class="chip sm"><ha-icon icon="${String(u).startsWith("script") ? "mdi:script-text-outline" : "mdi:robot-outline"}"></ha-icon>${esc(String(u).replace(/^(automation|script|scene): /, ""))}</span>`).join("")}</div></div>` : ""}
      ${p.translate ? `<p class="hint"><ha-icon icon="mdi:gesture-tap-button"></ha-icon><span>${esc(this.t("pfTranslate"))}</span></p>` : ""}
      <div class="actions sticky review-bar">
        ${f.error ? `<div class="bar-error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon><span class="grow">${esc(f.error)}</span></div>` : ""}
        <button class="primary big wide" data-act="pfApply" ${f.busy ? 'disabled aria-busy="true"' : ""}>${f.busy ? '<span class="btn-spin" aria-hidden="true"></span>' : '<ha-icon icon="mdi:swap-horizontal"></ha-icon>'}${esc(f.busy ? this.t("working") : this.t("pfMove"))}</button></div>`;
  }

  async pfReviewOpen(id, newId) {
    this.pfReview = { id, new: newId, plan: null };
    this.view = "pfreview";
    this._focus = true;
    this.render();
    this.announce(this.t("previewLoading"));
    try {
      this.pfReview.plan = await this.ws("plan_first_preview", { plan_id: id, new: newId });
      this.announce(this.t("previewReady"));
    } catch (e) {
      this.pfReview.error = this.t("error", { e: e.message || e.code || e });
      this.announce(this.pfReview.error);
    }
    this.render();
  }

  async pfApply() {
    const f = this.pfReview;
    if (!f?.plan || f.busy || f.done) return;  // never twice
    f.busy = true;
    f.error = "";
    this.render();
    this.announce(this.t("working"));
    try {
      const r = await this.ws("plan_first_apply", { plan_id: f.id, new: f.new });
      if (r.items) this.pfItems = r.items;
      f.done = r;
      this.announce(this.t("pfDone", { name: f.plan.name || "", n: r.renamed ?? 0 }));
    } catch (e) {
      f.error = this.t("error", { e: e.message || e.code || e });
      this.announce(f.error);
    }
    f.busy = false;
    this.render();
    this.load();
  }

  // ---------- Tools: More tools ----------

  moreView() {
    const row = (act, icon, label) => `<button class="navrow" data-act="${act}"><ha-icon icon="${icon}"></ha-icon><span class="grow">${esc(label)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`;
    return `<h1 class="title" tabindex="-1" data-focus>${esc(this.t("toolsMore"))}</h1>
      ${this.pfHomeCard()}
      <div class="navlist">
        ${row("migrate", "mdi:transfer", this.t("migrateStart"))}
        ${row("pfOpen", "mdi:clipboard-list-outline", this.t("pfStart"))}
        ${this.devices.some((d) => d.integration === "mobile_app") ? row("phoneStart", "mdi:cellphone-arrow-down", this.t("phoneStart")) : ""}
        ${row("swapStart", "mdi:swap-horizontal-bold", this.t("swapStart"))}
        ${row("copyStart", "mdi:content-copy", this.t("copyStart"))}
        ${row("help", "mdi:lifebuoy", supportText(this._hass, "help"))}
      </div>`;
  }

  sub(key, k) {
    const code = (this._hass?.language || "en").split("-")[0];
    const lang = TEXT[code] ? code : code === "nb" || code === "nn" || code === "no" ? "da" : "en";
    return (TEXT[lang][key] || TEXT.en[key])[k] || k;
  }

  kindName(k) {
    const code = (this._hass?.language || "en").split("-")[0];
    const lang = TEXT[code] ? code : code === "nb" || code === "nn" || code === "no" ? "da" : "en";
    return (TEXT[lang].refsKind || TEXT.en.refsKind)[k] || k;
  }

  placeUrl(u) {
    // Where to look at a place that uses an entity: the automation/script/scene editor, or the dashboard.
    const st = this._hass?.states?.[u.id];
    if (u.kind === "automation" && st?.attributes?.id) return `/config/automation/edit/${encodeURIComponent(st.attributes.id)}`;
    if (u.kind === "script" && u.id?.startsWith("script.")) return `/config/script/edit/${encodeURIComponent(u.id.slice(7))}`;
    if (u.kind === "scene" && st?.attributes?.id) return `/config/scene/edit/${encodeURIComponent(st.attributes.id)}`;
    if (u.kind === "dashboard") {
      const panel = Object.values(this._hass?.panels || {}).find((p) => p.component_name === "lovelace" && (p.title === u.name || (!p.title && u.name === "Overview")));
      return panel ? `/${panel.url_path}` : null;
    }
    return null;
  }

  refChosen(r) {
    return this.refChoice[r.entity_id] ?? r.candidates[0]?.entity_id ?? "";
  }

  refRow(r) {
    const icon = { automation: "mdi:robot-outline", script: "mdi:script-text-outline", scene: "mdi:palette-outline", dashboard: "mdi:view-dashboard-outline" };
    const used = r.used_in.slice(0, 4).map((u) => {
      const href = this.placeUrl(u);
      const inner = `<ha-icon icon="${icon[u.kind] || "mdi:link"}"></ha-icon>${esc(u.name)}${href ? `<ha-icon class="ext" icon="mdi:open-in-new"></ha-icon>` : ""}`;
      return href ? `<a class="chip link-chip" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(this.t("newTab"))}">${inner}</a>` : `<span class="chip">${inner}</span>`;
    }).join("")
      + (r.used_in.length > 4 ? `<span class="chip muted">${esc(this.t("refsMore", { n: r.used_in.length - 4 }))}</span>` : "");
    const chosen = this.refChosen(r);
    let c = r.candidates.find((x) => x.entity_id === chosen);
    const domain = r.entity_id.split(".")[0];
    if (!c && chosen && this._hass?.states?.[chosen]) {
      c = { entity_id: chosen, name: this._hass.states[chosen].attributes.friendly_name || chosen, score: 1, reason: "chosen" };
    }
    const listId = `refs-${domain}`;
    const search = `<div class="ref-search"><ha-icon icon="mdi:magnify"></ha-icon><input class="ref-find" list="${listId}" data-find="${esc(r.entity_id)}" placeholder="${esc(this.t("refsSearch"))}"></div>`;
    const pct = c ? Math.round(c.score * 100) : 0;
    const userPicked = c?.reason === "chosen";
    const tone = pct >= 90 ? "green" : pct >= 70 ? "amber" : "grey";
    const others = r.candidates.length > 1
      ? `<select class="ref-select" data-ref="${esc(r.entity_id)}">${r.candidates.map((x) => `<option value="${esc(x.entity_id)}" ${x.entity_id === chosen ? "selected" : ""}>${esc(x.name)} · ${Math.round(x.score * 100)} %</option>`).join("")}</select>` : "";
    const match = c
      ? `<div class="ref-match ${tone}"><ha-icon icon="mdi:arrow-right-bold-circle"></ha-icon>
          <div class="grow"><div class="small muted">${this.t("refsBest")}</div><b>${esc(c.name)}</b><div><code>${esc(c.entity_id)}</code></div>
            <span class="why-tag ${c.reason === "guess" ? "maybe" : "fact"}"><ha-icon icon="${c.reason === "guess" ? "mdi:help-circle-outline" : "mdi:check-decagram"}"></ha-icon>${esc(this.sub("refsWhy", c.reason || "guess"))}</span></div>
          ${userPicked ? "" : `<div class="ref-score"><div class="ring-s" style="--p:${pct}"><span>${pct}</span></div><div class="small muted">${esc(this.t("refsSure", { p: pct }))}</div></div>`}</div>${others}${search}`
      : `<div class="ref-match grey"><ha-icon icon="mdi:help-circle-outline"></ha-icon><div class="grow small">${esc(this.t("refsNoMatch"))}</div></div>${search}`;
    const places = this.refOpen[r.entity_id];
    return `<div class="card ref-card ${r.ignored ? "is-hidden" : ""}">
        <div class="dev-head"><div class="dot ${r.ignored ? "grey" : r.status === "orphan" ? "red" : "amber"}"></div>
          <div class="grow"><div class="dev-name">${esc(r.name)}</div><code>${esc(r.entity_id)}</code>
            ${(r.card_names || []).filter((x) => x !== r.name).length ? `<div class="small muted">“${esc(r.card_names.filter((x) => x !== r.name).join("”, “"))}”</div>` : ""}</div>
          <span class="tag ${r.status === "orphan" ? "blue" : "red"}">${this.t(r.status === "orphan" ? "refsOrphan" : "refsMissing")}</span></div>
        <div class="small muted ref-used">${this.t("refsUsedIn")}</div><div class="chips">${used}</div>
        ${match}
        ${places === "loading" ? `<p class="muted small">${this.t("refsScanning")}</p>` : places ? this.handBlock(places.hand_files) : ""}
        <div class="btns ref-btns">
          ${c && !r.ignored ? `<button class="primary" data-act="refMove" data-id="${esc(r.entity_id)}"><ha-icon icon="mdi:swap-horizontal"></ha-icon>${this.t("refsMove")}</button>` : ""}
          ${r.status === "orphan" && !r.ignored ? `<button class="ghost" data-act="refRemove" data-id="${esc(r.entity_id)}"><ha-icon icon="mdi:delete-outline"></ha-icon>${this.t("refsRemove")}</button>` : ""}
        </div>
        <div class="card-links">
          ${c && !places ? `<button class="link" data-act="refPlaces" data-id="${esc(r.entity_id)}">${this.t("refsPlaces")}</button>` : ""}
          <button class="link" data-act="refIgnore" data-id="${esc(r.entity_id)}" data-on="${r.ignored ? "" : "1"}">${this.t(r.ignored ? "refsUnignore" : "refsIgnore")}</button>
        </div></div>`;
  }

  refsTabs() {
    const n = (x) => (x == null ? "" : ` <span>${x}</span>`);
    return `<div class="fchips tabs-refs">
      <button class="fchip ${this.refTab === "links" ? "on" : ""}" data-act="refTab" data-k="links"><ha-icon icon="mdi:link-variant-off"></ha-icon> ${this.t("refsTabLinks")}${n(this.refs?.filter((r) => !r.ignored).length)}</button>
      <button class="fchip ${this.refTab === "left" ? "on" : ""}" data-act="refTab" data-k="left"><ha-icon icon="mdi:broom"></ha-icon> ${this.t("refsTabLeft")}${n(this.leftovers ? this.leftovers.leftovers.filter((i) => i.sure !== false).length + this.devices.filter((d) => d.moved_to).length : null)}</button>
      <button class="fchip ${this.refTab === "ghosts" ? "on" : ""}" data-act="refTab" data-k="ghosts"><ha-icon icon="mdi:ghost-outline"></ha-icon> ${this.t("ghostsTab")}${n(this.ghosts?.length)}</button>
      <button class="fchip ${this.refTab === "stats" ? "on" : ""}" data-act="refTab" data-k="stats"><ha-icon icon="mdi:chart-line"></ha-icon> ${this.t("statsTab")}${n(this.orphans?.length)}</button></div>`;
  }

  statsView() {
    if (!this.orphans) return `${this.refsTabs()}<div class="card working"><div class="spinner"></div><p>${this.t("refsScanning")}</p></div>`;
    this.statsChoice ||= {};
    const day = (ts) => new Date(ts * 1000).toLocaleDateString(this._hass?.language || undefined, { day: "numeric", month: "short", year: "numeric" });
    const domains = [...new Set(this.orphans.map((o) => o.statistic_id.split(".")[0]))];
    const lists = domains.map((d) => `<datalist id="stats-${d}">${Object.values(this._hass?.states || {})
      .filter((st) => st.entity_id.startsWith(d + ".") && st.attributes?.state_class)
      .map((st) => `<option value="${esc(st.entity_id)}">${esc(st.attributes.friendly_name || "")}</option>`).join("")}</datalist>`).join("");
    const card = (o) => {
      const chosen = this.statsChoice[o.statistic_id] ?? o.candidates[0]?.entity_id ?? "";
      const cand = o.candidates.find((c) => c.entity_id === chosen);
      const merging = chosen && (cand ? cand.has_stats : true);
      const name = this._hass?.states?.[chosen]?.attributes?.friendly_name || chosen;
      const value = o.value == null ? "–" : `${Number(o.value).toLocaleString(this._hass?.language || undefined, { maximumFractionDigits: 2 })} ${o.unit || ""}`;
      return `<div class="card ref-card">
        <div class="dev-head"><div class="dot amber"></div><div class="grow"><div class="dev-name">${esc(o.name)}</div><code>${esc(o.statistic_id)}</code></div>
          <span class="tag blue">${esc(o.unit || "")}</span></div>
        <div class="small muted">${esc(this.t("statsPeriod", { a: day(o.first), b: day(o.last) }))} · ${esc(this.t("statsLast"))}: ${esc(value)}</div>
        <div class="small muted ref-used">${esc(this.t("statsTo"))}</div>
        ${o.candidates.length ? `<select class="stats-select" data-stats="${esc(o.statistic_id)}">${o.candidates.map((c) => `<option value="${esc(c.entity_id)}" ${c.entity_id === chosen ? "selected" : ""}>${esc(c.name)}${c.has_stats ? ` · ${esc(this.t("statsHasStats"))}` : ""}</option>`).join("")}
          ${chosen && !cand ? `<option value="${esc(chosen)}" selected>${esc(name)}</option>` : ""}</select>` : `<p class="small muted">${esc(this.t("statsNoCand"))}</p>`}
        <div class="ref-search"><ha-icon icon="mdi:magnify"></ha-icon><input class="ref-find" list="stats-${o.statistic_id.split(".")[0]}" data-stats-find="${esc(o.statistic_id)}" placeholder="${esc(this.t("statsSearch"))}"></div>
        ${merging ? `<p class="small warn-text"><ha-icon icon="mdi:alert-outline"></ha-icon> ${esc(this.t("statsWarnMerge", { name }))}</p>` : ""}
        ${this.statsNothing === o.statistic_id ? `<div class="ref-match grey"><ha-icon icon="mdi:information-outline"></ha-icon><div class="grow small">${esc(this.t("statsNothing", { name }))}</div></div>
          <div class="btns ref-btns"><button class="ghost" data-act="statsDelete" data-id="${esc(o.statistic_id)}"><ha-icon icon="mdi:delete-outline"></ha-icon>${this.t("statsDelete")}</button>
          <button class="link" data-act="statsCancel">${this.t("cancel")}</button></div>`
        : this.statsCut?.id === o.statistic_id ? (() => { const c = this.statsCut, loc = (t) => { const d = new Date(t * 1000); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
          const tn = this._hass?.states?.[c.target]?.attributes?.friendly_name || c.target;
          return `<div class="ref-match grey"><ha-icon icon="mdi:swap-horizontal"></ha-icon><div class="grow small">${esc(this.t("statsCut", { name: tn }))}</div></div>
          <input type="datetime-local" step="3600" class="stats-cut" data-statscut min="${loc(c.from)}" max="${loc(c.to)}" value="${loc(c.suggest)}">
          <div class="btns ref-btns"><button class="primary" data-act="statsCutGo" data-id="${esc(o.statistic_id)}"><ha-icon icon="mdi:check"></ha-icon>${this.t("statsCutGo")}</button>
          <button class="link" data-act="statsCancel">${this.t("cancel")}</button></div>`; })()
        : this.statsAsk === o.statistic_id ? `<div class="btns ref-btns"><button class="primary" data-act="statsMove" data-id="${esc(o.statistic_id)}"><ha-icon icon="mdi:check"></ha-icon>${this.t("statsYesMerge")}</button>
          <button class="link" data-act="statsCancel">${this.t("cancel")}</button></div>`
        : `<div class="btns ref-btns">${chosen ? `<button class="primary" data-act="statsMove" data-id="${esc(o.statistic_id)}"><ha-icon icon="mdi:chart-timeline-variant-shimmer"></ha-icon>${this.t("statsMove")}</button>` : ""}
          <button class="link" data-act="statsDelete" data-id="${esc(o.statistic_id)}">${this.t("statsDelete")}</button></div>`}</div>`;
    };
    return `${this.refsTabs()}
      <div class="hero card"><div class="hero-icon"><ha-icon icon="mdi:chart-line"></ha-icon></div><div class="grow"><h2>${this.t("statsTitle")}</h2>
        <p class="muted">${this.t("statsHint")}</p>
        <div class="btns"><button class="ghost" data-act="statsScan"><ha-icon icon="mdi:refresh"></ha-icon>${this.t("refsRescan")}</button></div></div></div>
      ${this.refNote ? `<div class="card ok-note"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.refNote)}</div>` : ""}
      ${this.orphans.length ? `<div class="grid refgrid">${this.orphans.map(card).join("")}</div>` : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${this.t("statsNone")}</div>`}${lists}`;
  }

  leftView() {
    if (!this.leftovers) return `${this.refsTabs()}<div class="card working"><div class="spinner"></div><p>${this.t("refsScanning")}</p></div>`;
    const items = this.leftovers.leftovers;
    const icon = { integration_removed: "mdi:puzzle-remove-outline", not_in_z2m: "mdi:zigbee", not_in_zha: "mdi:zigbee", addon_removed: "mdi:package-variant-remove", not_provided: "mdi:ghost-outline" };
    const groups = [...new Set(items.filter((i) => i.sure !== false).map((i) => i.reason))];
    const maybe = items.filter((i) => i.sure === false);
    const key = (i) => `${i.kind}|${i.id}`;
    const row = (i) => `<label class="mrow fixrow"><input type="checkbox" data-left="${esc(key(i))}" ${this.leftSelected.has(key(i)) ? "checked" : ""}><span class="box"></span>
        <div class="grow"><div class="dname"><ha-icon icon="${i.kind === "device" ? "mdi:devices" : "mdi:shape-outline"}"></ha-icon> ${esc(i.name)}</div>
        <div class="small muted">${i.kind === "device" ? esc(this.t("leftEntities", { n: i.entities.length })) : `<code>${esc(i.id)}</code>`}</div></div></label>`;
    const body = groups.length
      ? groups.map((g) => `<div class="card left-group"><h3 class="in"><span class="lg-icon"><ha-icon icon="${icon[g] || "mdi:help"}"></ha-icon></span>${esc(this.sub("leftWhy", g))} <span class="count grey">${items.filter((i) => i.reason === g).length}</span></h3>
          ${items.filter((i) => i.reason === g).map(row).join("")}</div>`).join("")
      : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${this.t("leftNone")}</div>`;
    const maybePart = maybe.length
      ? `<details class="dmore"><summary>${esc(this.t("leftMaybe"))} <span class="count grey">${maybe.length}</span></summary>
          <div class="card left-group"><p class="small muted">${esc(this.t("leftMaybeHint"))}</p>${maybe.map(row).join("")}</div></details>` : "";
    // Devices already moved whose old integration still knows them (were on the start page before).
    const moved = this.devices.filter((d) => d.moved_to);
    const movedPart = moved.length ? `<h3>${this.t("leftoversTitle")} <span class="count">${moved.length}</span></h3>
        <p class="muted small section-hint">${this.t("leftoversHint")}</p>
        <div class="grid">${moved.map((d) => this.leftoverCard(d)).join("")}</div>` : "";
    return `${this.refsTabs()}${movedPart}
      <div class="hero card"><div class="hero-icon"><ha-icon icon="mdi:broom"></ha-icon></div><div class="grow"><h2>${this.t("refsTabLeft")}</h2>
        <p class="muted">${this.t("leftHint")}</p>
        ${this.leftovers.settled ? "" : `<p class="small warn-text"><ha-icon icon="mdi:timer-sand"></ha-icon> ${this.t("leftSettling")}</p>`}
        ${items.length ? `<div class="btns"><button class="primary" data-act="leftRemove" ${this.leftSelected.size ? "" : "disabled"}><ha-icon icon="mdi:delete-sweep-outline"></ha-icon>${this.t("leftRemove", { n: this.leftSelected.size })}</button>
          <button class="ghost" data-act="leftAll">${this.t("leftAll")}</button><button class="ghost" data-act="leftScan"><ha-icon icon="mdi:refresh"></ha-icon>${this.t("refsRescan")}</button></div>
          <p class="small muted">${this.t("leftWarn")}</p>` : ""}</div></div>
      ${this.refNote ? `<div class="card ok-note"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.refNote)}</div>` : ""}
      ${groups.length || !maybe.length ? body : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${this.t("leftNone")}</div>`}${maybePart}`;
  }

  refsView() {
    if (this.refTab === "left") return this.leftView();
    if (this.refTab === "stats") return this.statsView();
    if (this.refTab === "ghosts") return this.ghostsView();
    if (!this.refs) return `${this.refsTabs()}<div class="card working"><div class="spinner"></div><p>${this.t("refsScanning")}</p></div>`;
    const open = this.refs.filter((r) => !r.ignored);
    const ignored = this.refs.filter((r) => r.ignored);
    const sure = open.filter((r) => r.candidates[0] && r.candidates[0].score >= 0.9 && !this.refChoice[r.entity_id]);
    const head = `<div class="hero card"><div class="hero-icon"><ha-icon icon="mdi:link-variant-off"></ha-icon></div>
        <div class="grow"><h2>${this.t("refsTitle")}</h2><p class="muted">${this.t("refsHint")}</p>
        <p class="small ok-text"><ha-icon icon="mdi:shield-check-outline"></ha-icon> ${this.t("refsSafe")}</p>
        <div class="btns">${sure.length ? `<button class="primary" data-act="refFixSure"><ha-icon icon="mdi:auto-fix"></ha-icon>${this.t("refsFixSure", { n: sure.length })}</button>` : ""}
          <button class="ghost" data-act="refScan"><ha-icon icon="mdi:refresh"></ha-icon>${this.t("refsRescan")}</button></div>
        <label class="mrow fixrow nob"><input type="checkbox" id="refRemoveOld" ${this.refRemoveOld ? "checked" : ""}><span class="box"></span><span class="grow small">${this.t("refsAlsoRemove")}</span></label></div></div>
      ${this.refNote ? `<div class="card ok-note"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.refNote)}<button class="link" data-act="showHistory">${this.t("refsOpenHistory")}</button></div>` : ""}`;
    const isSure = (r) => r.candidates[0] && r.candidates[0].score >= 0.9;
    const kinds = ["automation", "script", "scene", "dashboard"].filter((k) => open.some((r) => r.used_in.some((u) => u.kind === k)));
    const count = (k) => (k === "all" ? open.length : k === "sure" ? open.filter(isSure).length : open.filter((r) => r.used_in.some((u) => u.kind === k)).length);
    const filters = ["all", ...(open.some(isSure) ? ["sure"] : []), ...kinds];
    const label = (k) => (k === "all" ? this.t("refsAll") : k === "sure" ? this.t("refsSureOnly") : this.kindName(k));
    const chips = open.length > 6
      ? `<div class="fchips">${filters.map((k) => `<button class="fchip ${this.refFilter === k ? "on" : ""}" data-act="refFilter" data-k="${k}">${esc(label(k))} <span>${count(k)}</span></button>`).join("")}</div>` : "";
    const shown = open.filter((r) => this.refFilter === "all" || (this.refFilter === "sure" ? isSure(r) : r.used_in.some((u) => u.kind === this.refFilter)));
    const page = shown.slice(0, this.refLimit);
    const list = open.length
      ? `${chips}<div class="grid refgrid">${page.map((r) => this.refRow(r)).join("")}</div>
         ${shown.length > page.length ? `<p class="center-link"><button class="ghost" data-act="refMore">${esc(this.t("refsShowMore", { n: Math.min(12, shown.length - page.length) }))}</button></p>` : ""}`
      : `<div class="card empty"><ha-icon icon="mdi:check-circle"></ha-icon>${this.t("refsNone")}</div>`;
    const hid = ignored.length
      ? `<details class="dmore"><summary>${esc(this.t("refsIgnored", { n: ignored.length }))}</summary><div class="grid refgrid">${ignored.map((r) => this.refRow(r)).join("")}</div></details>` : "";
    // One list of entities per kind, for the search fields ("Find another entity…").
    const domains = [...new Set(page.map((r) => r.entity_id.split(".")[0]))];
    const lists = domains.map((d) => `<datalist id="refs-${d}">${Object.values(this._hass?.states || {})
      .filter((st) => st.entity_id.startsWith(d + ".") && !st.attributes?.restored)
      .map((st) => `<option value="${esc(st.entity_id)}">${esc(st.attributes?.friendly_name || "")}</option>`).join("")}</datalist>`).join("");
    return this.refsTabs() + head + list + hid + lists;
  }

  async refFix(pairs) {
    this.view = "working";
    this.render();
    try {
      const r = await this.ws("dead_ref_fix", { pairs, remove_old: this.refRemoveOld });
      this.refNote = this.t("refsDone", { n: r.done.length }) + (r.removed.length ? " " + this.t("refsRemoved") : "");
      this.refChoice = {};
      this.refOpen = {};
      const [refs, history] = await Promise.all([this.ws("dead_refs"), this.ws("history")]);
      this.refs = refs.refs;
      this.historyItems = history.history;
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
    }
    this.view = "refs";
    this.render();
  }

  // What could still bite, as lines; also used to count them in "move many".
  checkLines(c) {
    if (!c) return [];
    const name = (id) => id;
    const lines = [];
    for (const u of c.unsure || []) lines.push(["warn", this.t("unsureLine", { name: name(u.entity_id), new: u.new })]);
    for (const d of c.dropped_used || []) lines.push(["warn", this.t("droppedUsed", { name: name(d.entity_id), where: d.used_in.join(", ") })]);
    for (const e of c.differences || []) {
      for (const d of e.differences) {
        if (d.kind === "values" && e.entity_id.startsWith("event.")) lines.push(["warn", this.t("eventTypesDiffer", { name: name(e.entity_id), missing: d.missing.join(", "), new: d.new.join(", ") })]);
        else if (d.kind === "values") lines.push(["warn", this.t("valuesDiffer", { name: name(e.entity_id), missing: d.missing.join(", "), new: d.new.join(", ") })]);
        else if (d.kind === "unit") lines.push([e.energy ? "bad" : "warn", this.t(e.energy ? "unitEnergy" : "unitDiffers", { name: name(e.entity_id), old: d.old, new: d.new })]);
        else if (d.kind === "statistics_gone") lines.push(["info", this.t("statisticsGone", { name: name(e.entity_id) })]);
        else lines.push(["warn", this.t("stateClassDiffers", { name: name(e.entity_id), old: d.old, new: d.new })]);
      }
    }
    if (c.outside?.length) lines.push(["bad", this.t("outside", { list: c.outside.join(", ") })]);
    if (c.yaml_dashboards?.length) lines.push(["bad", this.t("yamlDashboards", { list: c.yaml_dashboards.join(", ") })]);
    if (c.device_actions?.length) lines.push(["warn", this.t("deviceActions", { list: c.device_actions.join(", ") })]);
    if (c.integrations?.length) lines.push(["warn", this.t("otherIntegrations", { list: c.integrations.join(", ") })]);
    if (c.packages?.length) lines.push(["warn", this.t("packagesByHand", { list: c.packages.join(", ") })]);
    if (c.dashboards?.length) lines.push(["info", this.t("dashboardsUpdated", { list: c.dashboards.join(", ") })]);
    for (const [from, to] of Object.entries(c.notify || {})) lines.push(["info", this.t("phoneMsgs", { from, to })]);
    return lines;
  }

  checksCard(c) {
    const lines = this.checkLines(c);
    if (!lines.length) return "";
    const icon = { bad: "mdi:alert-octagon", warn: "mdi:alert", info: "mdi:information-outline" };
    return `<div class="card warn"><h3 class="in"><ha-icon icon="mdi:clipboard-check-outline"></ha-icon> ${this.t("checksTitle")}</h3>
      <div class="checks">${lines.map(([k, txt]) => `<div class="check-line c-${k}"><ha-icon icon="${icon[k]}"></ha-icon><span>${esc(txt)}</span></div>`).join("")}</div></div>`;
  }

  leftoverCard(d) {
    return `
      <div class="card leftover">
        <div class="dev-head"><ha-icon icon="mdi:ghost-outline"></ha-icon>
          <div class="grow"><div class="dev-name">${esc(d.name)}</div>
            <div class="muted small">${esc([d.area, d.integration_title].filter(Boolean).join(" · "))}</div>
            <div class="small ok-text">${esc(this.t("movedTo", { name: d.moved_to }))}</div></div></div>
        <button class="ghost full" data-act="removeLeftover" data-id="${d.id}" data-integration="${esc(d.integration_title || "")}">${this.t("removeLeftover")}</button>
      </div>`;
  }

  async removeLeftover(id, integration) {
    try {
      const r = await this.ws("remove_device", { device: id });
      this.error = r.removed ? "" : this.t("removeFailed", { integration });
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    if (this.view === "migrate" && this.migratePlan) await this.findPairs();
    this.load();
  }

  // Files changed, but Home Assistant couldn't reload them (an error elsewhere): said on every page until it works.
  reloadNote() {
    const failed = Object.entries(this.reloadFailed || {});
    if (!failed.length || this.view === "working") return "";
    const list = failed.map(([d]) => (["automation", "script", "scene"].includes(d) ? this.t(`reload_${d}`) : d)).join(", ");
    return `<div class="card warn left reload-note"><ha-icon icon="mdi:alert"></ha-icon><div class="grow">${esc(this.t("reloadFailed", { list, e: failed.map(([, e]) => e).join(" · ") }))}</div>
      <button class="primary" data-act="reloadAgain">${this.t("reloadAgain")}</button></div>`;
  }

  async reloadAgain() {
    try {
      this.reloadFailed = (await this.ws("reload_again")).reload_failed || {};
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
    }
    this.render();
  }

  aiNote(error) {
    if (!error) return "";
    const text = error === "quota" ? this.t("aiQuota") : this.t("aiFailed", { e: error });
    return `<p class="hint left-hint"><ha-icon icon="mdi:robot-confused-outline"></ha-icon><span>${esc(text)}</span></p>`;
  }

  historyRow(h) {
    if (h.kind === "swap" || h.kind === "copy") {
      const line = h.kind === "swap" ? this.t("swapRow", { n: h.swapped }) : this.t("copyRow", { n: (h.copied || []).length });
      return `
      <div class="hist">
        <ha-icon icon="${h.kind === "swap" ? "mdi:swap-horizontal-bold" : "mdi:content-copy"}"></ha-icon>
        <div class="grow"><b>${esc(h.old_device.name)}</b> ${h.kind === "swap" ? "⇄" : "→"} ${esc(h.new_device.name)}
          <div class="muted small">${new Date(h.at * 1000).toLocaleString(this._hass.language)} · ${esc(line)}</div></div>
        ${h.undone ? `<span class="tag">${this.t("undone")}</span>` : `<button class="ghost small-btn" data-act="undo" data-id="${h.id}">${this.t("undo")}</button>`}
      </div>`;
    }
    if (h.kind === "follow") {
      return `
      <div class="hist">
        <ha-icon icon="mdi:link-variant"></ha-icon>
        <div class="grow"><b class="mono">${esc(h.old_device.name)}</b> → <span class="mono">${esc(h.new_device.name)}</span>
          <div class="muted small">${new Date(h.at * 1000).toLocaleString(this._hass.language)} · ${this.t(h.action === "restore" ? "followRestored" : "followFixed")}</div></div>
        ${h.undone ? `<span class="tag">${this.t("undone")}</span>` : `<button class="ghost small-btn" data-act="undo" data-id="${h.id}">${this.t("undo")}</button>`}
      </div>`;
    }
    if (h.kind === "rename") {
      return `
      <div class="hist">
        <ha-icon icon="mdi:rename"></ha-icon>
        <div class="grow"><b>${esc(h.old_device.name)}</b> → ${esc(h.new_device.name)}
          <div class="muted small">${new Date(h.at * 1000).toLocaleString(this._hass.language)} · ${esc(this.t("renamedLine", { n: h.renamed }))}</div></div>
        ${h.undone ? `<span class="tag">${this.t("undone")}</span>` : `<button class="ghost small-btn" data-act="undo" data-id="${h.id}">${this.t("undo")}</button>`}
      </div>`;
    }
    return `
      <div class="hist">
        <ha-icon icon="mdi:swap-horizontal"></ha-icon>
        <div class="grow"><b>${esc(h.old_device.name)}</b> → ${esc(h.new_device.model || h.new_device.name)}
          <div class="muted small">${new Date(h.at * 1000).toLocaleString(this._hass.language)} · ${this.t("moved", { n: h.moved })}</div>
          ${!h.undone && !h.done && (h.todo?.buttons || h.todo?.ids) ? `<div class="small warn-text">${[h.todo.buttons ? esc(this.t("todoButtons", { n: h.todo.buttons })) : "", h.todo.ids ? esc(this.t("todoIds", { n: h.todo.ids })) : ""].filter(Boolean).join(" · ")}</div>
            <button class="link small" data-act="markDone" data-id="${h.id}">${this.t("markDone")}</button>` : ""}</div>
        ${h.undone ? `<span class="tag">${this.t("namesBack")}</span><button class="ghost small-btn" data-act="redo" data-id="${h.id}">${this.t("redo")}</button>` : h.new_device?.id ? `<button class="ghost small-btn" data-act="edit" data-id="${h.id}">${this.t("edit")}</button>` : ""}
      </div>`;
  }

  // One "move many": a header with when and how many, then each device with its own "Change".
  batchRow(g) {
    return `
      <div class="hist batch-head">
        <ha-icon icon="mdi:transfer"></ha-icon>
        <div class="grow"><b>${this.t("batchRow", { n: g.items.length })}</b>
          <div class="muted small">${new Date(g.items[0].at * 1000).toLocaleString(this._hass.language)}</div></div>
      </div>
      <div class="batch-items">${g.items.map((h) => this.historyRow(h)).join("")}</div>`;
  }

  // Bulk selection only belongs to the Rename picker.
  bulkOn() {
    return this.pickMode === "rename" && this.bulk ? this.bulk : null;
  }

  pickView() {
    const old = this.oldId && this.device(this.oldId);
    const wizard = !this.pickMode;
    const step = old ? 2 : 1;
    const counts = new Map();
    for (const d of this.devices.filter((x) => x.integration)) counts.set(d.integration, [d.integration_title, (counts.get(d.integration)?.[1] || 0) + 1]);
    const sources = [...counts.entries()].sort((a, b) => b[1][1] - a[1][1]);
    const filterOpen = this.filterOpen || Boolean(this.srcFilter);
    const heading = this.pickMode === "rename" ? this.t(this.bulkOn() ? "bulkPick" : "renamePick")
      : this.pickMode === "ghost" ? this.t("ghostPick")
      : this.pickMode === "swap" ? this.t(old ? "swapPickB" : "swapPickA")
      : this.pickMode === "copy" ? this.t(old ? "copyPickDst" : "copyPickSrc")
      : old ? this.t("pickNew") : this.t("pickOld");
    return `
      ${wizard ? this.pageHead(step) : ""}
      ${wizard && step === 1 ? this.startNotices() : ""}
      ${old ? `<div class="card chosen"><div class="dev-head"><ha-icon icon="mdi:devices"></ha-icon><div class="grow"><div class="muted small">${this.t(this.pickMode === "swap" ? "swapFirst" : this.pickMode === "copy" ? "copyFrom" : "old")}</div><div class="dev-name">${esc(old.name)}</div>
        <div class="muted small">${esc([old.area, old.model, old.integration_title].filter(Boolean).join(" · "))}</div></div>
        <button class="ghost small-btn" data-act="changeOld">${this.t("change")}</button></div></div>` : ""}
      ${this.pickMode === "ghost" ? `<div class="card chosen"><div class="dev-head"><ha-icon icon="mdi:ghost-outline"></ha-icon><div class="grow"><div class="muted small">${esc(this.t("ghostName"))}</div><code>${esc(this.ghostGone)}</code>
        <div class="dchips">${this.ghostChips((this.ghosts || []).find((g) => g.device_id === this.ghostGone)?.uses)}</div></div></div></div>` : ""}
      <div class="step-row"><h2 class="step-h" tabindex="-1" data-focus>${esc(heading)}</h2>
        ${this.pickMode === "rename" ? `<button class="ghost small-btn" data-act="bulkToggle" aria-pressed="${Boolean(this.bulkOn())}"><ha-icon icon="${this.bulkOn() ? "mdi:close" : "mdi:checkbox-multiple-marked-outline"}"></ha-icon>${esc(this.bulkOn() ? this.t("cancel") : this.t("bulkStart"))}</button>` : ""}</div>
      <div class="filters">
        <div class="search"><ha-icon icon="mdi:magnify"></ha-icon><input id="q" type="search" aria-label="${esc(this.t("search"))}" placeholder="${esc(this.t("search"))}" value="${esc(this.query)}" autocomplete="off"></div>
        <button class="icon-btn ${this.srcFilter ? "on" : ""}" data-act="toggleFilter" aria-expanded="${filterOpen}" aria-controls="srcwrap" aria-label="${esc(this.t("filterBtn"))}" title="${esc(this.t("filterBtn"))}"><ha-icon icon="mdi:filter-variant"></ha-icon></button>
      </div>
      ${filterOpen ? `<div class="filter-row" id="srcwrap"><select id="src" aria-label="${esc(this.t("filterBtn"))}"><option value="">${this.t("allIntegrations")}</option>${sources.map(([k, [v, n]]) => `<option value="${esc(k)}" ${k === this.srcFilter ? "selected" : ""}>${esc(v || k)} (${n})</option>`).join("")}</select></div>` : ""}
      <div class="pick-list" id="list">${this.pickList()}</div>
      ${wizard && step === 1 && this.loaded ? `<p class="tools-hint muted small"><ha-icon icon="mdi:toolbox-outline"></ha-icon><span>${esc(this.t("toolsHint"))} <button class="linkish" data-act="tools">${esc(this.t("tools"))}</button></span></p>` : ""}
      ${wizard && step === 2 && this.loaded ? `<div class="pair-first"><ha-icon icon="mdi:information-outline"></ha-icon><span class="grow small">${esc(this.t("pairFirst"))}</span>
        <button class="ghost small-btn" data-act="refreshDevices"><ha-icon icon="mdi:refresh"></ha-icon>${esc(this.t("refreshDevices"))}</button></div>` : ""}
      ${this.bulkOn() ? `<div class="actions sticky"><button class="primary big" data-act="bulkNext" id="bulkNext" ${this.bulk.size ? "" : "disabled"}>${esc(this.t("bulkNext", { n: this.bulk.size }))}</button></div>`
        : wizard ? "" : `<div class="actions"><button class="ghost" data-act="topBack">${this.t("back")}</button></div>`}`;
  }

  pickList() {
    // Row placeholders until the device list has come.
    if (!this.loaded) return `<div class="skel-list" aria-busy="true" aria-label="${esc(this.t("loading"))}">${'<div class="skel-row"><span class="skel w60"></span><span class="skel w40"></span></div>'.repeat(5)}</div>`;
    const old = this.oldId && this.device(this.oldId);
    const q = this.query.trim().toLowerCase();
    // Renaming: groups without a device of their own (light groups, ZHA groups) can be picked too.
    const all = this.pickMode === "rename" && !old
      ? [...this.devices, ...(this.groups || []).map((g) => ({ ...g, integration_title: this.t("groupTag"), created: 0, dead: false }))]
      : this.devices;
    let list = all.filter((d) => (!this.srcFilter || d.integration === this.srcFilter)
      && (!q || [d.name, d.area, d.model, d.manufacturer, d.integration_title].join(" ").toLowerCase().includes(q)));
    const day = Date.now() / 1000 - 86400;
    const tags = (d) => {
      const out = [];
      if (old && d.hardware?.some((k) => old.hardware?.includes(k))) out.push(`<span class="tag green">${this.t("sameHardware")}</span>`);
      else if (old && d.model && d.model === old.model) out.push(`<span class="tag blue">${this.t("sameModel")}</span>`);
      if (d.group) out.push(`<span class="tag blue">${this.t("groupTag")}</span>`);
      if (d.remembered) out.push(`<span class="tag">${this.t("rememberedTag", { n: d.remembered })}</span>`);
      if (d.dead) out.push(`<span class="tag red">${this.t("deadTag")}</span>`);
      else if (d.created > day) out.push(`<span class="tag blue">${this.t("newTag")}</span>`);
      return out.join("");
    };
    if (this.pickMode === "ghost") {
      // A deleted device's place: devices that report, newest first.
      list = list.filter((d) => !d.dead).sort((a, b) => b.created - a.created);
    } else if (old) {
      // Same hardware first, then the same model, then the newest.
      const score = (d) => (d.hardware?.some((k) => old.hardware?.includes(k)) ? 1e12 : 0) + (d.model && d.model === old.model ? 1e11 : 0) + d.created;
      list = list.filter((d) => d.id !== old.id && !d.dead).sort((a, b) => score(b) - score(a));
    } else {
      list = list.sort((a, b) => (b.dead - a.dead) || a.name.localeCompare(b.name));
    }
    if (!list.length) {
      // Three different empties: nothing at all, nothing that can take over, nothing that fits the search.
      const refresh = `<button class="ghost small-btn" data-act="refreshDevices"><ha-icon icon="mdi:refresh"></ha-icon>${esc(this.t("refreshDevices"))}</button>`;
      if (!this.devices.length) return `<div class="empty-state"><ha-icon icon="mdi:devices"></ha-icon><p>${esc(this.t("noDevices"))}</p>${refresh}</div>`;
      if (q || this.srcFilter) return `<div class="empty-state"><ha-icon icon="mdi:magnify-close"></ha-icon><p>${esc(this.t("noHits"))}</p><button class="ghost small-btn" data-act="clearFilters">${esc(this.t("clearFilters"))}</button></div>`;
      if (old) return `<div class="empty-state"><ha-icon icon="mdi:link-variant-plus"></ha-icon><p>${esc(this.t("noEligible"))}</p>${refresh}</div>`;
      return `<div class="empty-state"><p>${this.t("noResults")}</p></div>`;
    }
    const meta = (d) => (old
      ? [d.area, [d.manufacturer, d.model].filter(Boolean).join(" "), d.integration_title]
      : [d.area, d.integration_title]).filter(Boolean).join(" · ");
    if (this.bulkOn()) {
      return list.slice(0, 60).map((d) => `
      <label class="devpick bulk"><input type="checkbox" data-bulk="${esc(d.id)}" ${this.bulk.has(d.id) ? "checked" : ""}><span class="box"></span>
        <span class="grow"><span class="dev-name">${esc(d.name)}</span><span class="muted small">${esc(meta(d))}</span></span></label>`).join("")
        + (list.length > 60 ? `<p class="muted small list-more">${esc(this.t("moreHits", { n: 60, t: list.length }))}</p>` : "");
    }
    return list.slice(0, 60).map((d) => `
      <button class="devpick" data-act="choose" data-id="${esc(d.id)}">
        <span class="grow"><span class="dev-name">${esc(d.name)}</span>
          <span class="muted small">${esc(meta(d))}</span></span>
        <span class="tags">${tags(d)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
      </button>`).join("")
      + (list.length > 60 ? `<p class="muted small list-more">${esc(this.t("moreHits", { n: 60, t: list.length }))}</p>` : "");
  }

  // Integrations with physical devices (Zigbee address, serial number or MAC), with how many.
  migrateSources() {
    const counts = new Map();
    for (const d of this.devices) {
      if (!d.integration || !d.hardware?.length) continue;
      const c = counts.get(d.integration) || { key: d.integration, name: d.integration_title || d.integration, n: 0 };
      c.n += 1;
      counts.set(d.integration, c);
    }
    return [...counts.values()].sort((a, b) => b.n - a.n);
  }

  // Integrations where devices of the source are found again, with how many.
  migrateTargets(source) {
    const keys = new Set(this.devices.filter((d) => d.integration === source).flatMap((d) => d.hardware || []));
    const counts = new Map();
    for (const d of this.devices) {
      if (!d.integration || d.integration === source || !d.hardware?.some((k) => keys.has(k))) continue;
      const c = counts.get(d.integration) || { key: d.integration, name: d.integration_title || d.integration, n: 0 };
      c.n += 1;
      counts.set(d.integration, c);
    }
    return [...counts.values()].sort((a, b) => b.n - a.n);
  }

  migrateView() {
    const sources = this.migrateSources();
    const targets = this.migrateTargets(this.migrateSource);
    if (!targets.some((t) => t.key === this.migrateTarget)) this.migrateTarget = targets[0]?.key || "";
    const all = [...sources, ...targets];
    const name = (k) => esc(all.find((x) => x.key === k)?.name || k);
    const srcOpts = sources.map((x) => `<option value="${esc(x.key)}" ${x.key === this.migrateSource ? "selected" : ""}>${esc(x.name)} (${x.n})</option>`).join("");
    const dstOpts = targets.length
      ? targets.map((x) => `<option value="${esc(x.key)}" ${x.key === this.migrateTarget ? "selected" : ""}>${esc(x.name)} (${this.t("matches", { n: x.n })})</option>`).join("")
      : `<option value="">${this.t("noTargets")}</option>`;
    const plan = this.migratePlan;
    let result = "";
    if (plan) {
      const rows = plan.pairs.map((p) => `
        <label class="mrow"><input type="checkbox" data-pair="${p.old.id}" ${this.migrateSelected.has(p.old.id) ? "checked" : ""}><span class="box"></span>
          <span class="grow"><span class="dev-name">${esc(p.old.name)}</span>
            <span class="muted small">→ ${esc(p.new.name)} · ${this.t("by_" + p.by)} · ${this.t("entitiesMatched", { m: p.matched, t: p.total })}</span>
            ${this.checkLines(p.checks).filter(([k]) => k !== "info").length ? `<span class="small warn-text">⚠ ${this.t("warnCount", { n: this.checkLines(p.checks).filter(([k]) => k !== "info").length })}</span>` : ""}</span>
          ${p.old.area ? `<span class="tag">${esc(p.old.area)}</span>` : ""}</label>`).join("");
      result = plan.pairs.length ? `
        <div class="card">
          <div class="mhead"><h3 class="in">${this.t("pairsFound", { n: plan.pairs.length })}</h3>
            <span><button class="ghost small-btn" data-act="selectAll">${this.t("all")}</button> <button class="ghost small-btn" data-act="selectNone">${this.t("none")}</button></span></div>
          <div class="mrows">${rows}</div>
          ${plan.missing.length ? `<p class="muted small">${this.t("missing", { n: plan.missing.length, source: name(this.migrateSource), target: name(this.migrateTarget) })}</p>` : ""}
        </div>
        ${plan.leftovers?.length ? `<div class="card"><h3 class="in"><ha-icon icon="mdi:ghost-outline"></ha-icon> ${this.t("leftoversTitle")}</h3>
          <p class="muted small">${this.t("leftoversHint")}</p><div class="grid">${plan.leftovers.map((d) => this.leftoverCard(d)).join("")}</div></div>` : ""}
        ${this.groupsCard(plan)}
        ${plan.pairs.filter((p) => this.migrateSelected.has(p.old.id)).map((p) => this.checkLines(p.checks).length ? `<div class="card"><b>${esc(p.old.name)}</b>${this.checksCard(p.checks)}</div>` : "").join("")}
        <div class="card">
          <label class="switch-row"><input type="checkbox" id="removeOld" ${this.removeOld ? "checked" : ""}><span class="switch"></span>
            <div class="grow"><b>${this.t("removeOld")}</b><div class="muted small">${this.t("removeOldHint")}</div></div></label>
          ${this.migrateTarget === "zigbee2mqtt" ? `<label class="switch-row sep"><input type="checkbox" id="renameZ2m" ${this.renameZ2m ? "checked" : ""}><span class="switch"></span>
            <div class="grow"><b>${this.t("renameZ2m")}</b><div class="muted small">${this.t("renameZ2mHint")}</div></div></label>` : ""}
        </div>
        <div class="actions sticky"><button class="ghost" data-act="dryMigrate" ${this.migrateSelected.size ? "" : "disabled"}><ha-icon icon="mdi:test-tube"></ha-icon>${this.t("dryRun")}</button>
          <button class="primary big" data-act="doMigrate" ${this.migrateSelected.size + this.groupSelected.size ? "" : "disabled"}><ha-icon icon="mdi:transfer"></ha-icon>${this.t("moveN", { n: this.migrateSelected.size + this.groupSelected.size })}</button></div>`
        : `<div class="card empty">${this.t("noPairs", { target: name(this.migrateTarget) })}</div>`;
    }
    return `
      <div class="card">
        <h2>${this.t("migrateTitle")}</h2><p class="muted">${this.t("migrateText")}</p>
        <div class="fromto">
          <div><label>${this.t("from")}</label><select id="msrc">${srcOpts}</select></div>
          <ha-icon icon="mdi:arrow-right"></ha-icon>
          <div><label>${this.t("to")}</label><select id="mdst" ${targets.length ? "" : "disabled"}>${dstOpts}</select></div>
        </div>
        ${targets.length ? "" : `<p class="hint"><ha-icon icon="mdi:information-outline"></ha-icon><span>${this.t("noTargetsHint", { source: name(this.migrateSource) })}</span></p>`}
        <div class="actions"><button class="ghost" data-act="home">${this.t("back")}</button><button class="primary" data-act="findPairs" ${this.migrateTarget ? "" : "disabled"}>${this.t("findPairs")}</button></div>
      </div>
      ${result}`;
  }

  groupsCard(plan) {
    const groups = plan.groups || [];
    return `<div class="card"><h3 class="in"><ha-icon icon="mdi:lightbulb-group"></ha-icon> ${this.t("groupsTitle")}</h3>
      <p class="muted small">${groups.length ? this.t("groupsText") : this.t("noGroups")}</p>
      ${groups.map((g) => `<label class="mrow"><input type="checkbox" data-group="${esc(g.old)}" ${this.groupSelected.has(g.old) ? "checked" : ""}><span class="box"></span>
        <span class="grow"><span class="dev-name">${esc(g.name)}</span><span class="muted small">${esc(g.old)} ← ${esc(g.new)}</span></span></label>`).join("")}</div>`;
  }

  migrateDoneView() {
    const r = this.result;
    return `
      <div class="card center done">
        <div class="check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
        <h2>${this.t("migrateDone", { d: r.devices })}</h2>
        <p class="muted">${this.t("migrateDoneText", { n: r.moved })}</p>
        ${r.triggers?.translated?.length ? `<p class="ok-text">${this.t("triggersDone", { n: r.triggers.translated.length })}</p>` : ""}
        ${this.aiNote(r.ai_error || r.triggers?.ai_error)}
        ${r.triggers?.translated?.length || r.translated ? `<p class="hint left-hint"><ha-icon icon="mdi:gesture-tap-button"></ha-icon><span>${this.t("pressOnce")}</span></p>` : ""}
        ${r.integrations?.length ? `<p class="warn-text">${esc(this.t("otherIntegrations", { list: r.integrations.join(", ") }))}</p>` : ""}
        ${r.hand_files?.length ? `<div class="card left">${this.handBlock(r.hand_files)}</div>` : r.packages?.length ? `<p class="warn-text">${esc(this.t("packagesByHand", { list: r.packages.join(", ") }))}</p>` : ""}
        ${this.fixResult(r.fixed)}
        ${this.doneExtras(r)}
        ${r.dashboards?.length ? `<p class="ok-text">${esc(this.t("dashboardsUpdated", { list: r.dashboards.join(", ") }))}</p>` : ""}
        ${(r.triggers?.unresolved || r.unresolved || []).length ? `<div class="card warn left"><b>${this.t("triggersOpen")}</b><ul>${(r.triggers?.unresolved || r.unresolved).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
        <div class="actions"><button class="primary" data-act="home">${this.t("home")}</button></div>
      </div>`;
  }

  async findPairs() {
    this.migrateSource = this.shadowRoot.getElementById("msrc").value;
    this.migrateTarget = this.shadowRoot.getElementById("mdst").value;
    if (!this.migrateSource || this.migrateSource === this.migrateTarget) {
      this.error = this.t("sameDevice");
      return this.render();
    }
    try {
      this.migratePlan = await this.ws("migrate_plan", { source: this.migrateSource, target: this.migrateTarget });
      this.yamlSeen = false;
      this.migrateSelected = new Set(this.migratePlan.pairs.filter((p) => p.matched > 0).map((p) => p.old.id));
      this.groupSelected = new Set((this.migratePlan.groups || []).map((g) => g.old));
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.render();
  }

  async doMigrate() {
    const pairs = this.migratePlan.pairs.filter((p) => this.migrateSelected.has(p.old.id)).map((p) => ({ old: p.old.id, new: p.new.id }));
    const groups = (this.migratePlan.groups || []).filter((g) => this.groupSelected.has(g.old));
    this.view = "working";
    this.render();
    try {
      this.result = await this.ws("migrate", { pairs, groups, remove_old: this.removeOld, rename_z2m: this.migrateTarget === "zigbee2mqtt" && this.renameZ2m, fix: this.pickedFix() });
      this.view = "migrated";
      this.migratePlan = null;
    } catch (e) {
      this.view = "migrate";
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.render();
    this.load();
  }

  // Test run: what a replacement or a move would do, worked out by the backend without changing anything.
  async dryRun() {
    await this.runDry("match", () => this.ws("dry_run", { old: this.oldId, new: this.newId, mapping: this.mapping, remove_old: this.removeOld, rename_z2m: Boolean(this.plan.new.z2m && this.renameZ2m) })
      .then((r) => ({ devices: [{ name: this.plan.old.name, ...r }] })));
  }

  async dryMigrate() {
    const pairs = this.migratePlan.pairs.filter((p) => this.migrateSelected.has(p.old.id)).map((p) => ({ old: p.old.id, new: p.new.id }));
    await this.runDry("migrate", () => this.ws("migrate_dry_run", { pairs, remove_old: this.removeOld, rename_z2m: this.migrateTarget === "zigbee2mqtt" && this.renameZ2m }));
  }

  async runDry(from, job) {
    const picked = Object.values(this.mapping || {}).filter(Boolean);
    if (from === "match" && picked.length !== new Set(picked).size) {
      this.error = this.t("duplicate");
      return this.render();
    }
    this.dryFrom = from;
    this.testing = true;
    this.view = "working";
    this.render();
    try {
      this.dry = await job();
      this.yamlSeen = this.dry.devices.some((d) => (d.own_yaml?.files || []).length);
      this.view = "dry";
      this.error = "";
    } catch (e) {
      this.view = from;
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.testing = false;
    this.render();
  }

  async doRename(apply) {
    const input = this.shadowRoot.getElementById("newName");
    if (input) this.renameName = input.value;
    const name = (this.renameName || "").trim();
    if (!name) return;
    this.renaming = apply ? "do" : "dry";
    this.view = "working";
    this.render();
    try {
      const r = await this.ws(apply ? "rename" : "rename_dry_run", { device: this.renameId, name, ...(apply ? { fix: this.pickedFix() } : {}) });
      if (apply) {
        this.renameResult = r;
        this.renameDry = null;
      } else {
        this.renameDry = r;
      }
      this.error = "";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.renaming = "";
    this.view = "rename";
    if (apply) await this.load();
    this.view = "rename";
    this.render();
  }

  renamePlaces(r) {
    const chips = [
      ...(r.users || []).map((u) => [u.startsWith("script") ? "mdi:script-text" : u.startsWith("scene") ? "mdi:palette" : "mdi:robot", u.replace(/^(automation|script|scene): /, "")]),
      ...(r.dashboards || []).map((x) => ["mdi:view-dashboard", x]),
      ...(r.energy ? [["mdi:lightning-bolt", this.t("renameEnergy")]] : []),
    ];
    const canFix = new Set((r.fixable?.entries || []).map((e) => e.title));
    const shown = new Set((r.hand_files || []).map((f) => f.file));
    const hand = [
      ...(r.yaml || []).filter((x) => !shown.has(x)).map((x) => ["mdi:file-code-outline", x]),
      ...(r.integrations || []).filter((x) => !canFix.has(x)).map((x) => ["mdi:puzzle", x]),
    ];
    const chip = ([i, x]) => `<span class="chip sm"><ha-icon icon="${i}"></ha-icon>${esc(x)}</span>`;
    return `
      ${chips.length ? `<h3 class="dsec"><ha-icon icon="mdi:sync"></ha-icon>${this.t("renameFixed")}</h3><div class="dchips">${chips.map(chip).join("")}</div>`
        : `<p class="muted small">${this.t("renameNothingUses")}</p>`}
      ${hand.length ? `<h3 class="dsec warn-text"><ha-icon icon="mdi:file-document-edit-outline"></ha-icon>${this.t("renameByHand")}</h3><div class="dchips">${hand.map(chip).join("")}</div>` : ""}
      ${(r.esphome || []).length ? `<p class="muted small"><ha-icon icon="mdi:chip"></ha-icon> ${this.t("renameEsphome")}</p>` : ""}
      ${this.handBlock(r.hand_files)}${this.fixBlock(r.fixable)}${this.fixResult(r.fixed)}
      ${(r.outside || []).filter((x) => !shown.has(x)).length ? `<h3 class="dsec red-text"><ha-icon icon="mdi:alert-octagon"></ha-icon>${this.t("renameOutside")}</h3><div class="dchips">${r.outside.filter((x) => !shown.has(x)).map((x) => chip(["mdi:file-alert-outline", x])).join("")}</div>` : ""}`;
  }

  renameView() {
    const d = this.device(this.renameId);
    if (this.renameResult) {
      const r = this.renameResult;
      return `
        <div class="card center"><div class="check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-16"/></svg></div>
          <h2>${esc(this.t("renameDone", { name: this.renameName }))}</h2>
          <p class="muted">${esc(this.t("renameDoneText", { n: r.entities.length }))}</p></div>
        <div class="card">${this.renamePlaces(r)}</div>
        <div class="actions"><button class="ghost" data-act="undo" data-id="${r.id}">${this.t("undo")}</button><button class="primary" data-act="home">${this.t("home")}</button></div>`;
    }
    const r = this.renameDry;
    const rows = r ? r.entities.map((c) => `<div class="drow"><ha-icon icon="${DOMAIN_ICON[c.from.split(".")[0]] || "mdi:shape"}"></ha-icon>
        <div class="grow"><div class="dname">${esc(c.name || c.to)}</div><div class="mono muted small">${esc(c.from)} → ${esc(c.to)}</div></div></div>`).join("") : "";
    const places = r ? (r.users || []).length + (r.dashboards || []).length + (r.integrations || []).length + (r.yaml || []).length + (r.energy ? 1 : 0) + (r.esphome || []).length : 0;
    return `
      <div class="card hero"><ha-icon icon="mdi:rename"></ha-icon><div class="grow"><h2>${this.t("renameTitle")}</h2><p class="muted">${this.t("renameText")}</p></div></div>
      <div class="card">
        <div class="muted small">${esc([d?.area, d?.model, d?.integration_title].filter(Boolean).join(" · "))}</div>
        <div class="dname">${esc(d?.name || "")}</div>
        <label class="muted small" for="newName" style="display:block;margin-top:12px">${this.t("newName")}</label>
        <input id="newName" class="name-input" type="text" value="${esc(this.renameName)}" autocomplete="off">
      </div>
      ${r ? `<div class="card">
        <div class="tiles" style="grid-template-columns:repeat(2,1fr)">
          <div class="tile"><div class="num">${r.entities.length}</div><div class="small">${this.t("sumIds")}</div></div>
          <div class="tile"><div class="num">${places}</div><div class="small">${this.t("sumPlaces")}</div></div>
        </div>
        ${r.z2m ? `<div class="dmeta"><span class="chip sm"><ha-icon icon="mdi:zigbee"></ha-icon>${this.t("renameAlsoZ2m")}</span></div>` : ""}
        ${rows ? `<h3 class="dsec"><ha-icon icon="mdi:swap-horizontal"></ha-icon>${this.t("renameEntities")}</h3><div class="drows">${rows}</div>` : `<p class="muted small">${this.t("renameNone")}</p>`}
        ${(r.names || []).length ? `<h3 class="dsec"><ha-icon icon="mdi:form-textbox"></ha-icon>${this.t("renameNames", { n: r.names.length })}</h3><div class="drows">${r.names.map((c) => `<div class="drow"><ha-icon icon="mdi:label-outline"></ha-icon><div class="grow"><div class="dname">${esc(c.to)}</div><div class="muted small">${esc(c.from)} → ${esc(c.to)}</div></div></div>`).join("")}</div>` : ""}
        ${this.renamePlaces(r)}
      </div>` : ""}
      <div class="actions sticky"><button class="ghost" data-act="home">${this.t("back")}</button>
        <button class="ghost" data-act="renameDry"><ha-icon icon="mdi:test-tube"></ha-icon>${this.t("dryRun")}</button>
        <button class="primary big" data-act="renameDo"><ha-icon icon="mdi:rename"></ha-icon>${this.t("renameDo")}</button></div>`;
  }

  // One device of a test run, in parts: the test-run page shows them all, the review spreads them out.
  // same: both devices use the same integration, so an open trigger is one the new model doesn't offer (triggers.py).
  dryParts(d, same = false) {
    const code = (this._hass?.language || "en").split("-")[0];
    const press = (l) => esc(pressWords(l, code));
    const icon = (id) => esc(DOMAIN_ICON[String(id).split(".")[0]] || "mdi:shape");
    const usedIn = (list) => !Array.isArray(list) ? "" : list.length
      ? `<div class="dchips"><span class="muted small">${this.t("usedIn")}:</span>${list.map((u) => `<span class="chip sm"><ha-icon icon="${u.startsWith("Dashboard") ? "mdi:view-dashboard" : "mdi:robot"}"></ha-icon>${esc(u.replace(/^Dashboard: /, ""))}</span>`).join("")}</div>`
      : `<div class="muted small">${this.t("notUsed")}</div>`;
    const section = (title, icon, body, extra = "") => body ? `<h3 class="dsec ${extra}"><ha-icon icon="${icon}"></ha-icon>${esc(title)}</h3><div class="drows">${body}</div>` : "";
    const userIcon = (u) => u.startsWith("script") ? "mdi:script-text" : u.startsWith("scene") ? "mdi:palette" : "mdi:robot";
    const tr = d.triggers || {};
    const changes = tr.changes || [];
    const auto = changes.filter((c) => !c.by_hand);
    const byHand = changes.filter((c) => c.by_hand);
    const open = (tr.unresolved || []).filter((u) => !byHand.some((c) => u.startsWith(`${c.automation} (`)));
    const updated = [
      ...d.users.map((u) => [userIcon(u), u.replace(/^(automation|script|scene): /, "")]),
      ...d.dashboards.map((x) => ["mdi:view-dashboard", x]),
    ];
    const canFix = new Set((d.fixable?.entries || []).map((e) => e.title));
    const fixing = new Set(this.fixYaml ? (d.own_yaml?.files || []).map((f) => f.file) : []);
    const handFiles = (d.hand_files || []).filter((f) => !fixing.has(f.file));
    const handInt = (d.integrations || []).filter((x) => !canFix.has(x));
    const handPkg = (d.packages || []).filter((x) => !fixing.has(x) && !(d.hand_files || []).some((f) => f.file === x));
    const handOther = [...handInt, ...handPkg, ...handFiles];
    const toCheck = open.length + byHand.length + handOther.length;
    const entityRow = (e) => `<div class="drow">
        <ha-icon icon="${icon(e.to)}"></ha-icon>
        <div class="grow"><div class="dname">${esc(e.name || e.to)}</div>
          <div class="mono muted small">${esc(e.from)} → ${esc(e.to)}</div>${usedIn(e.used_in)}</div></div>`;
    const all = d.entities || [];
    const known = all.some((e) => Array.isArray(e.used_in));
    const inUse = known ? all.filter((e) => e.used_in?.length) : all;
    const unused = known ? all.filter((e) => !e.used_in?.length) : [];
    const entities = inUse.map(entityRow).join("") + (unused.length
      ? `<details class="dmore"><summary>${esc(this.t(inUse.length ? "dryMoreUnused" : "dryAllUnused", { n: unused.length }))}</summary><div class="drows">${unused.map(entityRow).join("")}</div></details>`
      : "");
    const dropped = (d.dropped_info || d.dropped.map((x) => ({ entity_id: x }))).map((e) => `<div class="drow gone">
        <ha-icon icon="mdi:delete-outline"></ha-icon>
        <div class="grow"><div class="dname">${esc(e.name || e.entity_id)}</div>
          <div class="mono muted small">${esc(e.entity_id)}</div>${e.used_in ? usedIn(e.used_in) : ""}</div></div>`).join("");
    const ownList = d.own_info || d.own.map((x) => ({ entity_id: x }));
    const own = ownList.map((e) => `<div class="drow new">
        <ha-icon icon="${icon(e.entity_id)}"></ha-icon>
        <div class="grow"><div class="dname">${esc(e.name || e.entity_id)}</div><div class="mono muted small">${esc(e.entity_id)}${e.to ? ` → ${esc(e.to)}` : ""}</div></div></div>`).join("");
    const buttons = auto.map((c) => `<div class="drow">
        <ha-icon icon="mdi:gesture-tap-button"></ha-icon>
        <div class="grow"><div class="dname">${esc(c.automation)}</div>
          <div class="press"><span>${press(c.before)}</span><ha-icon icon="mdi:arrow-right"></ha-icon><span>${press(c.after)}</span></div>
          <div class="mono muted small">${esc(c.before)} → ${esc(c.after)}</div></div></div>`).join("");
    const checks = [
      ...byHand.map((c) => `<div class="drow warnrow"><ha-icon icon="mdi:file-document-edit-outline"></ha-icon>
        <div class="grow"><div class="dname">${esc(c.automation)}</div>
          <div class="press"><span>${press(c.before)}</span><ha-icon icon="mdi:arrow-right"></ha-icon><span>${press(c.after)}</span></div>
          <div class="muted small">${esc(this.t("byHand", { file: c.by_hand }))}</div></div></div>`),
      ...handInt.map((x) => `<div class="drow warnrow"><ha-icon icon="mdi:puzzle"></ha-icon><div class="grow"><div class="dname">${esc(x)}</div><div class="muted small">${esc(this.t("otherIntegrations", { list: x }))}</div></div></div>`),
      ...handPkg.map((x) => `<div class="drow warnrow"><ha-icon icon="mdi:file-document-edit-outline"></ha-icon><div class="grow"><div class="dname">${esc(x)}</div><div class="muted small">${esc(this.t("byHand", { file: x }))}</div></div></div>`),
      ...open.map((u) => {
        const at = u.indexOf(": ");
        const [name, what] = at > 0 ? [u.slice(0, at), u.slice(at + 2)] : [u, ""];
        return `<div class="drow warnrow"><ha-icon icon="mdi:alert"></ha-icon><div class="grow"><div class="dname">${esc(name)}</div>${what ? `<div class="press"><span>${press(what)}</span></div><div class="mono muted small">${esc(what)}</div>` : ""}
          <div class="small warn-text">${esc(this.t(same ? "triggerNotOffered" : "triggerNoMatch"))}</div></div></div>`;
      }),
    ].join("");
    const tile = (n, label, cls = "") => `<div class="tile ${cls}"><div class="num">${n}</div><div class="small">${esc(label)}</div></div>`;
    return {
      users: d.users.length, dashboards: d.dashboards.length, entities: d.entities.length, buttons: auto.length, toCheck,
      head: `<div class="dhead">
          <div class="dpill"><div class="muted small">${this.t("dryNewName")}</div><b>${esc(d.device.from)}</b></div>
          <ha-icon icon="mdi:arrow-right-bold"></ha-icon>
          <div class="dpill main"><div class="muted small">${this.t("dryOldName")}</div><b>${esc(d.device.to)}</b></div>
        </div>`,
      meta: `<div class="dmeta">
          ${d.device.area ? `<span class="chip sm"><ha-icon icon="mdi:sofa"></ha-icon>${esc(d.device.area)}</span>` : ""}
          <span class="chip sm"><ha-icon icon="${d.remove_old ? "mdi:delete-outline" : "mdi:archive-outline"}"></ha-icon>${this.t(d.remove_old && !d.old_name ? "dryRemove" : "dryKeep")}</span>
          ${d.old_name ? `<span class="chip sm"><ha-icon icon="mdi:rename"></ha-icon>${esc(this.t("dryOldMarked", { name: d.old_name }))}</span>` : ""}
          ${d.z2m_name ? `<span class="chip sm"><ha-icon icon="mdi:zigbee"></ha-icon>${esc(this.t("dryZ2m", { name: d.z2m_name }))}</span>` : ""}
        </div>`,
      tiles: `<div class="tiles">
          ${tile(d.entities.length, this.t("sumMoved"))}
          ${tile(updated.length, this.t("sumUpdated"))}
          ${tile(auto.length, this.t("sumButtons"))}
          ${tile(toCheck || "✓", toCheck ? this.t("sumCheck") : this.t("dryAllGood"), toCheck ? "amber" : "green")}
        </div>
        <p class="muted small">${esc(this.t("dryPlain", { m: d.entities.length, u: updated.length, b: auto.length }))} <b>${esc(toCheck ? this.t("dryPlainCheck", { c: toCheck }) : this.t("dryPlainOk"))}</b></p>`,
      checks: section(this.t("dryCheck"), "mdi:alert", checks, "warn-text"),
      checkRows: checks,
      hand: this.handBlock(handFiles),
      own_yaml: this.ownYamlBlock(d.own_yaml),
      fix: this.fixBlock(d.fixable),
      notes: this.notesBlock(d),
      notesNoEnergy: this.notesBlock({ ...d, energy: [] }),
      settings: this.deviceSettingsBlock(d),
      entityList: section(this.t("dryEntities"), "mdi:swap-horizontal", entities),
      buttonList: section(this.t("dryTriggers"), "mdi:gesture-tap-button", buttons),
      updatedList: updated.length ? `<h3 class="dsec"><ha-icon icon="mdi:sync"></ha-icon>${this.t("dryUpdated")}</h3><div class="dchips">${updated.map(([i, x]) => `<span class="chip sm"><ha-icon icon="${i}"></ha-icon>${esc(x)}</span>`).join("")}</div>` : "",
      droppedList: section(this.t("dryDropped"), "mdi:delete-outline", dropped, "red-text"),
      ownList: section(this.t(ownList.some((e) => e.to) ? "dryOwnRenamed" : "dryOwn"), "mdi:new-box", own),
    };
  }

  dryView() {
    const device = (d) => {
      const x = this.dryParts(d);
      return `<div class="card">${x.head}${x.meta}${x.tiles}${x.checks}${x.hand}${x.own_yaml}${x.fix}${x.notes}${x.settings}${x.entityList}${x.buttonList}${x.updatedList}${x.droppedList}${x.ownList}</div>`;
    };
    return `
      <div class="card hero"><ha-icon icon="mdi:test-tube"></ha-icon><div class="grow"><h2>${this.t("dryTitle")}</h2><p class="muted">${this.t("dryIntro")}</p></div></div>
      ${this.aiNote(this.dry.ai_error || this.dry.devices.map((d) => d.triggers?.ai_error).find(Boolean))}
      ${this.dry.devices.map(device).join("")}
      <div class="actions sticky"><button class="primary big" data-act="dryBack">${this.t("dryBack")}</button></div>`;
  }

  notesBlock(d) {
    // A meter's jump that will be taken out, and entities that change kind (a switch now a light).
    const kinds = (d.entities || []).filter((e) => e.replaces && e.replaces !== e.to);
    const lines = [
      ...(d.energy || []).map((j) => ["mdi:lightning-bolt", this.t("energyJump", { entity: j.entity_id, amount: Math.round(j.amount * 100) / 100, unit: j.unit || "" })]),
      ...kinds.map((e) => ["mdi:swap-horizontal-variant", this.t("kindChanged", { from: e.replaces, kind: e.to.split(".")[0], to: e.to })]),
    ];
    return lines.length ? lines.map(([i, t]) => `<p class="hint left-hint"><ha-icon icon="${i}"></ha-icon><span>${esc(t)}</span></p>`).join("") : "";
  }

  // Under "What moves" → History: the Energy dashboard goes on from the next written hour, with the meters' jump taken out.
  energyLines(list) {
    const lang = this._hass?.language || undefined;
    const num = (v) => Number(v).toLocaleString(lang, { maximumFractionDigits: 2 });
    const next = Math.ceil(Date.now() / 3600000) * 3600;
    // The hour it goes on from: sent by the backend ("after"), else the next whole hour (when the jump is written).
    const given = list.map((j) => Number(j.after)).filter((h) => h > 0);
    const at = given.length ? Math.max(...given) : next;
    const hour = Number.isFinite(at) ? new Date(at * 1000).toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }) : this.t("energyNext");
    const one = (j) => {
      // "new" is the new meter's real reading (for a meter that starts again from zero, amount is that reading).
      const before = j.old;
      const after = j.new;
      return before != null && after != null
        ? this.t("energyNumbers", { entity: j.entity_id, before: num(before), after: num(after), unit: j.unit || "" })
        : this.t("energyJumpOut", { entity: j.entity_id, amount: num(j.amount ?? 0), unit: j.unit || "" });
    };
    return `<div class="mv-energy"><ha-icon icon="mdi:lightning-bolt"></ha-icon><div class="grow"><div>${esc(this.t("energyContinues", { hour }))}</div>
      ${list.map((j) => `<div class="muted small">${esc(one(j))}</div>`).join("")}</div></div>`;
  }

  // Step 3, Review: old → new, the matches, what moves, what needs attention, and one button.
  matchView() {
    const p = this.plan;
    const taken = new Set(Object.values(this.mapping).filter(Boolean));
    const unsure = new Set(p.unsure || []);
    const ai = new Set(p.ai || []);
    const total = p.old_entities.length;
    const matched = p.old_entities.filter((o) => this.mapping[o.entity_id]).length;
    // Unmatched and uncertain first; the order comes from the plan, so rows don't jump while editing.
    const rank = (o) => (!p.mapping[o.entity_id] ? 0 : unsure.has(o.entity_id) ? 1 : 2);
    const order = [...p.old_entities].sort((a, b) => rank(a) - rank(b));
    const labels = (o, choice) => `${ai.has(o.entity_id) && choice === p.mapping[o.entity_id] ? ` <span class="tag ai">${this.t("aiTag")}</span>` : ""}${unsure.has(o.entity_id) && choice === p.mapping[o.entity_id] ? ` <span class="tag unsure">${this.t("unsureTag")}</span>` : ""}`;
    const editRows = order.map((o) => {
      const choice = this.mapping[o.entity_id];
      const swap = ["switch", "light", "fan"];  // things to switch on and off may change kind (see matching.py)
      const options = p.new_entities.filter((n) => n.domain === o.domain || (swap.includes(n.domain) && swap.includes(o.domain)));
      return `
        <div class="row ${choice ? "ok" : "gone"}">
          <div class="side">
            <ha-icon icon="${this.icon(o)}"></ha-icon>
            <div class="grow"><div class="ename">${esc(o.name || o.entity_id)}${labels(o, choice)}</div><code>${esc(o.entity_id)}</code></div>
          </div>
          <div class="mid"><ha-icon icon="${choice ? "mdi:arrow-left-bold" : "mdi:close"}"></ha-icon></div>
          <div class="side">
            <select data-old="${esc(o.entity_id)}" aria-label="${esc(o.name || o.entity_id)}">
              <option value="">${this.t("removed")}</option>
              ${options.map((n) => `<option value="${esc(n.entity_id)}" ${n.entity_id === choice ? "selected" : ""}>${esc(n.name || n.entity_id)}${n.state && n.state !== "unavailable" ? ` · ${esc(n.state)}${n.unit ? ` ${esc(n.unit)}` : ""}` : ""}</option>`).join("")}
            </select>
          </div>
        </div>`;
    }).join("");
    const shortRows = order.slice(0, 5).map((o) => {
      const choice = this.mapping[o.entity_id];
      const n = choice && p.new_entities.find((x) => x.entity_id === choice);
      const doubt = choice && unsure.has(o.entity_id) && choice === p.mapping[o.entity_id];
      const [cls, ic] = !choice ? ["m-bad", "mdi:close-circle"] : doubt ? ["m-warn", "mdi:alert-circle"] : ["m-ok", "mdi:check-circle"];
      return `<div class="mline"><ha-icon class="mstate ${cls}" icon="${ic}"></ha-icon><ha-icon class="mkind" icon="${this.icon(o)}"></ha-icon>
        <div class="grow"><div class="ename">${esc(o.name || o.entity_id)}${labels(o, choice)}</div>
        <div class="muted small ell">${choice ? `→ ${esc(n?.name || choice)}` : esc(this.t("noMatch"))}</div></div></div>`;
    }).join("");
    const own = p.new_entities.filter((n) => !taken.has(n.entity_id));
    const allOk = matched === total && !order.some((o) => unsure.has(o.entity_id) && this.mapping[o.entity_id] === p.mapping[o.entity_id]);
    const matches = `<div class="card">
        <div class="mhead"><div class="msum"><ha-icon class="mstate ${allOk ? "m-ok" : "m-warn"}" icon="${allOk ? "mdi:check-circle" : "mdi:alert-circle"}"></ha-icon><b>${esc(this.t("matchedOf", { m: matched, t: total }))}</b></div>
          <button class="ghost small-btn" data-act="editMatches" aria-expanded="${this.editMatches}">${esc(this.t(this.editMatches ? "doneEditing" : "editMatches"))}</button></div>
        ${this.editMatches
          ? `<p class="muted small">${this.t("matchText")}</p><div class="rows">${editRows}</div>
             ${own.length ? `<h3 class="dsec">${this.t("keepsOwn")}</h3><div class="chips">${own.map((n) => `<span class="chip"><ha-icon icon="${this.icon(n)}"></ha-icon>${esc(n.name || n.entity_id)}</span>`).join("")}</div>` : ""}`
          : `<div class="mlines">${shortRows}</div>${order.length > 5 ? `<button class="link" data-act="editMatches">${esc(this.t("matchMore", { n: order.length - 5 }))}</button>` : ""}`}
        ${this.aiNote(p.ai_error)}
        ${!p.ai_enabled && p.old_entities.some((o) => !this.mapping[o.entity_id]) ? `<p class="hint"><ha-icon icon="mdi:robot-outline"></ha-icon><span>${this.t("aiHint")}</span></p>` : ""}
      </div>`;

    // The preview: only shown when it belongs to the current matches and options.
    const ready = this.previewReady();
    const d = ready ? this.preview : null;
    const x = d ? this.dryParts(d, Boolean(p.old.integration && p.old.integration === p.new.integration)) : null;
    const skel = this.previewErr ? "–" : `<span class="skel w30" aria-hidden="true"></span>`;
    const refs = (n) => (n === 0 ? this.t("refsNoUpdate") : n === 1 ? this.t("refToUpdate") : this.t("refsToUpdate", { n }));
    const mv = (icon, label, value) => `<div class="mv-row"><ha-icon icon="${icon}"></ha-icon><span class="grow">${esc(label)}</span><span class="mv-val muted">${value}</span></div>`;
    // Dashboards have their own row under "What moves" (names in the exact changes).
    const lines = this.checkLines({ ...(p.checks || {}), dashboards: [] });
    const icon = { bad: "mdi:alert-octagon", warn: "mdi:alert", info: "mdi:information-outline" };
    const line = ([k, txt]) => `<div class="check-line c-${k}"><ha-icon icon="${icon[k]}"></ha-icon><span>${esc(txt)}</span></div>`;
    const moves = `<div class="card mv">
        ${mv("mdi:robot-outline", this.t("movesAutomations"), x ? esc(refs(x.users)) : skel)}
        ${mv("mdi:view-dashboard-outline", this.t("movesDashboards"), x ? esc(refs(x.dashboards)) : skel)}
        ${mv("mdi:chart-timeline-variant", this.t("movesHistory"), x ? esc(this.t("historyContinues", { n: x.entities })) : skel)}
        ${d?.energy?.length ? this.energyLines(d.energy) : ""}
        ${x && x.buttons ? mv("mdi:gesture-tap-button", this.t("movesButtons"), esc(this.t("buttonsToTranslate", { n: x.buttons }))) : ""}
        ${lines.some(([k]) => k === "info") ? `<div class="checks mv-notes">${lines.filter(([k]) => k === "info").map(line).join("")}</div>` : ""}
        ${this.previewErr ? `<div class="inline-error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon><span class="grow">${esc(this.previewErr)}</span><button class="ghost small-btn" data-act="retryPreview"><ha-icon icon="mdi:refresh"></ha-icon>${esc(this.t("retryPreview"))}</button></div>`
          : !x ? `<p class="muted small mv-wait" aria-hidden="true">${esc(this.t("previewLoading"))}</p>` : ""}
      </div>`;
    const attention = [
      ...lines.filter(([k]) => k !== "info").map(line),
      x?.checkRows ? `<div class="drows">${x.checkRows}</div>` : "",
      x ? x.hand : "",
      x ? x.notesNoEnergy : "",
    ].filter(Boolean).join("");
    const attentionCard = attention
      ? `<h2 class="sec"><ha-icon class="warn-text" icon="mdi:alert"></ha-icon>${esc(this.t("needsAttention"))}</h2><div class="card warn attention"><div class="checks">${attention}</div></div>`
      : x ? `<p class="ok-line"><ha-icon icon="mdi:check-circle"></ha-icon>${esc(this.t("dryPlainOk"))}</p>` : "";
    const options = `<div class="card">
        <label class="switch-row"><input type="checkbox" id="removeOld" ${this.removeOld ? "checked" : ""}><span class="switch"></span>
          <div class="grow"><b>${this.t("removeOld")}</b><div class="muted small">${this.t("removeOldHint")}</div></div></label>
        ${p.new.z2m ? `<label class="switch-row sep"><input type="checkbox" id="renameZ2m" ${this.renameZ2m ? "checked" : ""}><span class="switch"></span>
          <div class="grow"><b>${this.t("renameZ2m")}</b><div class="muted small">${this.t("renameZ2mHint")}</div></div></label>` : ""}
        ${x && (x.own_yaml || x.fix) ? `<div class="opt-extra">${x.own_yaml}${x.fix}</div>` : ""}
      </div>`;
    const exact = x ? `<details class="dmore exact"><summary><ha-icon icon="mdi:format-list-bulleted"></ha-icon>${esc(this.t("exactChanges"))}</summary>
        <div class="exact-body">${x.head}${x.meta}${x.tiles}${x.settings}${x.entityList}${x.buttonList}${x.updatedList}${x.droppedList}${x.ownList}
        ${p.uses_device.length ? `<h3 class="dsec"><ha-icon icon="mdi:robot"></ha-icon>${this.t("usesDevice")}</h3><ul class="small">${p.uses_device.map((n) => `<li>${esc(n)}</li>`).join("")}</ul><p class="muted small">${this.t("usesDeviceHint")}</p>` : ""}
        ${this.aiNote(d.triggers?.ai_error)}</div></details>` : "";
    const busy = this.applying || this.previewLoading;
    const can = ready && !this.applying;
    return `
      ${this.pageHead(3)}
      <h2 class="step-h" tabindex="-1" data-focus>${esc(this.t("reviewTitle"))}</h2>
      <div class="card swapcard">
        <div class="sw-side"><div class="muted small">${esc(this.t("old"))}</div><div class="dev-name">${esc(p.old.name)}</div>
          <div class="muted small ell">${esc([p.old.area, p.old.integration_title].filter(Boolean).join(" · "))}</div>${p.old.dead ? `<span class="tag red">${this.t("deadTag")}</span>` : ""}</div>
        <ha-icon class="sw-arrow" icon="mdi:arrow-right"></ha-icon>
        <div class="sw-side"><div class="muted small">${esc(this.t("new"))}</div><div class="dev-name">${esc(p.new.name)}</div>
          <div class="muted small ell">${esc([[p.new.manufacturer, p.new.model].filter(Boolean).join(" "), p.new.integration_title].filter(Boolean).join(" · "))}</div></div>
      </div>
      <h2 class="sec">${esc(this.t("matchesTitle"))}</h2>
      ${matches}
      <h2 class="sec">${esc(this.t("whatMoves"))}</h2>
      ${moves}
      ${attentionCard}
      <h2 class="sec">${esc(this.t("optionsTitle"))}</h2>
      ${options}
      ${exact}
      <div class="actions sticky review-bar">
        ${this.error ? `<div class="bar-error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon><span class="grow">${esc(this.error)}</span></div>` : ""}
        <button class="primary big wide" data-act="replace" ${can ? "" : 'disabled aria-disabled="true"'} ${busy ? 'aria-busy="true"' : ""}>
          ${busy ? '<span class="btn-spin" aria-hidden="true"></span>' : '<ha-icon icon="mdi:swap-horizontal"></ha-icon>'}${esc(this.applying ? this.t("working") : this.previewLoading ? this.t("previewLoading") : this.t("replaceDevice"))}</button>
      </div>`;
  }

  editView() {
    const p = this.editPlan;
    const dev = this.device(p.device_id) || {};
    const rows = p.slots.map((slot) => {
      const domain = slot.entity_id.split(".")[0];
      const choice = this.editMapping[slot.entity_id];
      return `
        <div class="row ${choice ? "ok" : "gone"}">
          <div class="side"><div class="grow"><div class="ename">${esc(slot.name)}</div><code>${esc(slot.entity_id)}</code></div></div>
          <div class="mid"><ha-icon icon="${choice ? "mdi:arrow-left-bold" : "mdi:close"}"></ha-icon></div>
          <div class="side"><select data-slot="${esc(slot.entity_id)}">
            <option value="">${this.t("noneOption")}</option>
            ${p.choices.filter((c) => c.domain === domain).map((c) => `<option value="${c.uuid}" ${c.uuid === choice ? "selected" : ""}>${esc(c.name)}${c.state && c.state !== "unavailable" ? ` · ${esc(c.state)}${c.unit ? ` ${esc(c.unit)}` : ""}` : ""}</option>`).join("")}
          </select></div>
        </div>`;
    }).join("");
    return `
      <div class="card">
        <h2>${this.t("editTitle")}: ${esc(p.old_name)}</h2>
        <p class="hint"><ha-icon icon="mdi:information-outline"></ha-icon><span>${esc(this.t("editIntro", { integration: dev.integration_title || dev.integration || "" }))}</span></p>
        <div class="rows">${rows}</div>
      </div>
      <div class="card"><button class="ghost full" data-act="recheck"><ha-icon icon="mdi:gesture-tap-button"></ha-icon>${this.t("recheck")}</button>
        ${this.recheckResult ? `<p class="small ${this.recheckResult.unresolved.length ? "warn-text" : "ok-text"}">${esc(this.recheckResult.translated.length || this.recheckResult.unresolved.length ? this.t("recheckDone", { n: this.recheckResult.translated.length, open: this.recheckResult.unresolved.join(", ") || "–" }) : this.t("recheckNone"))}</p>` : ""}</div>
      <div class="card"><button class="ghost full" data-act="tidyCheck"><ha-icon icon="mdi:rename-box"></ha-icon>${this.t("tidy")}</button>
        <p class="muted small">${this.t("tidyHint")}</p>
        ${this.tidyResult ? (this.tidyResult.done
          ? `<p class="small ok-text">${esc(this.t("tidyDone", { n: this.tidyResult.changes.length }))}</p>`
          : this.tidyResult.changes.length
            ? `<div class="drows">${this.tidyResult.changes.map((c) => `<div class="drow new"><ha-icon icon="mdi:rename"></ha-icon><div class="grow"><div class="dname">${esc(c.name || c.to)}</div><div class="mono muted small">${esc(c.from)} → ${esc(c.to)}</div></div></div>`).join("")}</div>
               <div class="actions"><button class="primary" data-act="tidyApply">${esc(this.t("tidyApply", { n: this.tidyResult.changes.length }))}</button></div>`
            : `<p class="small ok-text">${this.t("tidyNone")}</p>`) : ""}
      </div>
      <div class="actions"><button class="ghost" data-act="home">${this.t("back")}</button><button class="primary big" data-act="saveEdit">${this.t("save")}</button></div>
      ${this.confirmGiveBack ? `
        <div class="card warn give-back"><p>${this.t("giveBackWarn")}</p>
          <div class="actions"><button class="ghost" data-act="cancelGiveBack">${this.t("cancel")}</button><button class="danger" data-act="giveBack">${this.t("giveBackYes")}</button></div></div>`
      : `<p class="center-link"><button class="link" data-act="askGiveBack">${this.t("giveBack")}</button></p>`}`;
  }

  async openEdit(id) {
    try {
      this.editPlan = await this.ws("edit_plan", { record: id });
      this.editMapping = Object.fromEntries(this.editPlan.slots.map((slot) => [slot.entity_id, slot.holder]));
      this.confirmGiveBack = false;
      this.recheckResult = null;
      this.tidyResult = null;
      this.view = "edit";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.render();
  }

  async tidy(apply) {
    try {
      const r = await this.ws("tidy", { record: this.editPlan.id, apply });
      this.tidyResult = { changes: r.changes, done: apply };
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.render();
  }

  async recheck() {
    try {
      this.recheckResult = await this.ws("retranslate", { record: this.editPlan.id });
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.render();
  }

  async saveEdit() {
    const picked = Object.values(this.editMapping).filter(Boolean);
    if (picked.length !== new Set(picked).size) {
      this.error = this.t("duplicate");
      return this.render();
    }
    try {
      await this.ws("edit", { record: this.editPlan.id, mapping: this.editMapping });
      this.view = "home";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code });
    }
    this.load();
  }

  // ---------- swap two devices, copy one's setup ----------

  async openPair(a, b) {
    this.pair = null;
    this.pairResult = null;
    this.view = "working";
    this.render();
    try {
      this.pair = this.pickMode === "swap"
        ? await this.ws("swap_plan", { a, b })
        : await this.ws("copy_plan", { src: a, dst: b });
      this.copyKeys = new Set((this.pair.items || []).map((c) => `${c.kind}:${c.key}`));
      if ((this.pair.settings || []).length) this.copyKeys.add("settings");  // the device's own settings too
      this.error = "";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
      this.view = "pick";
      return this.render();
    }
    this.view = "pair";
    this.render();
  }

  async doPair() {
    const p = this.pair;
    this.view = "working";
    this.render();
    try {
      this.pairResult = this.pickMode === "swap"
        ? await this.ws("swap", { a: p.a.id, b: p.b.id })
        : await this.ws("copy", { src: p.src.id, dst: p.dst.id, keys: [...this.copyKeys] });
      this.error = "";
    } catch (e) {
      this.error = this.t("error", { e: e.message || e.code || e });
    }
    this.view = "pair";
    this.render();
    this.load();
  }

  pairView() {
    const p = this.pair;
    const r = this.pairResult;
    const swap = this.pickMode === "swap";
    if (r) {
      const title = swap ? this.t("swapDone", { a: p.a.name, b: p.b.name }) : this.t("copyDone", { n: r.created.length, dst: p.dst.name });
      return `
        <div class="card center done"><div class="check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
          <h2>${esc(title)}</h2>
          ${swap ? `<p class="muted">${esc(this.t("swapDoneText", { n: r.swapped }))}</p>` : `<ul class="left">${r.created.map((c) => `<li>${esc(c.name)}</li>`).join("")}</ul>`}
          ${r.failed?.length ? `<p class="warn-text">${esc(this.t("notMoved", { list: r.failed.join(", ") }))}</p>` : ""}
          <div class="actions"><button class="ghost" data-act="undo" data-id="${r.id}">${this.t("undo")}</button><button class="primary" data-act="home">${this.t("home")}</button></div></div>`;
    }
    if (swap) {
      const rows = p.pairs.map((x) => `<div class="drow"><ha-icon icon="${DOMAIN_ICON[x.a.split(".")[0]] || "mdi:shape"}"></ha-icon>
        <div class="grow"><div class="dname">${esc(x.name)}</div><div class="mono muted small">${esc(x.a)} ⇄ ${esc(x.b)}</div></div></div>`).join("");
      const can = p.same_kind && p.pairs.length;
      return `
        <div class="card hero"><ha-icon icon="mdi:swap-horizontal-bold"></ha-icon><div class="grow"><h2>${esc(this.t("swapTitle", { a: p.a.name, b: p.b.name }))}</h2>
          <p class="muted">${this.t("swapText")}</p></div></div>
        <div class="card">
          <div class="tiles" style="grid-template-columns:repeat(2,1fr)">
            <div class="tile"><div class="small muted">${esc(p.a.area || "–")} → ${esc(p.b.area || "–")}</div><b>${esc(p.a.name)}</b></div>
            <div class="tile"><div class="small muted">${esc(p.b.area || "–")} → ${esc(p.a.area || "–")}</div><b>${esc(p.b.name)}</b></div>
          </div>
          ${!p.same_kind ? `<p class="warn-text">${this.t("swapNotSame")}</p>` : !p.pairs.length ? `<p class="warn-text">${this.t("swapNone")}</p>` : `<div class="drows">${rows}</div>`}
        </div>
        <div class="actions sticky"><button class="ghost" data-act="home">${this.t("back")}</button>
          <button class="primary big" data-act="pairDo" ${can ? "" : "disabled"}><ha-icon icon="mdi:swap-horizontal-bold"></ha-icon>${this.t("swapDo")}</button></div>`;
    }
    const items = p.items.map((c) => {
      const key = `${c.kind}:${c.key}`;
      return `<label class="drow pick-row"><input type="checkbox" data-act="copyPick" data-key="${esc(key)}" ${this.copyKeys.has(key) ? "checked" : ""}>
        <ha-icon icon="${c.kind === "script" ? "mdi:script-text-outline" : "mdi:robot-outline"}"></ha-icon>
        <div class="grow"><div class="dname">${esc(c.new_name)}</div><div class="muted small">${esc(c.name)}</div>
          ${c.keeps.length ? `<div class="small warn-text">${esc(this.t("copyKeeps", { list: c.keeps.join(", ") }))}</div>` : ""}</div></label>`;
    }).join("") + ((p.settings || []).length ? `<label class="drow pick-row"><input type="checkbox" data-act="copyPick" data-key="settings" ${this.copyKeys.has("settings") ? "checked" : ""}>
        <ha-icon icon="mdi:tune-variant"></ha-icon><div class="grow"><div class="dname">${esc(this.t("copySettings", { n: p.settings.length, list: "" }).replace(/:\s*$/, ""))}</div>
        <div class="muted small">${esc(p.settings.map((x) => `${x.name}: ${x.value}`).join(" · "))}</div></div></label>` : "");
    return `
      <div class="card hero"><ha-icon icon="mdi:content-copy"></ha-icon><div class="grow"><h2>${esc(this.t("copyTitle", { src: p.src.name, dst: p.dst.name }))}</h2>
        <p class="muted">${esc(this.t("copyText", { src: p.src.name, dst: p.dst.name }))}</p></div></div>
      <div class="card">${items ? `<div class="drows">${items}</div>` : `<p class="muted">${esc(this.t("copyNone", { src: p.src.name }))}</p>`}</div>
      <div class="actions sticky"><button class="ghost" data-act="home">${this.t("back")}</button>
        <button class="primary big" data-act="pairDo" ${this.copyKeys.size ? "" : "disabled"}><ha-icon icon="mdi:content-copy"></ha-icon>${this.t("copyDo", { n: this.copyKeys.size })}</button></div>`;
  }

  workingView() {
    if (this.renaming) return `<div class="card center"><div class="spinner"></div><h2>${this.t(this.renaming === "dry" ? "dryWorking" : "renameWorking")}</h2></div>`;
    if (this.planning) {
      // Getting the review ready: the stepper stays, with row placeholders and a short note.
      return `${this.pageHead(3)}<h2 class="step-h">${esc(this.t("reviewTitle"))}</h2>
        <div class="card" aria-busy="true"><p class="muted small">${this.t("planning")} ${this.t("planningHint")}</p>
        <div class="skel-list in">${'<div class="skel-row"><span class="skel w60"></span><span class="skel w40"></span></div>'.repeat(4)}</div></div>`;
    }
    return `<div class="card center"><div class="spinner"></div><h2>${this.t(this.testing ? "dryWorking" : "working")}</h2></div>`;
  }

  // The receipt: what the replacement really did, from its answer, and what is still open.
  doneView() {
    const r = this.result;
    const unresolved = r.triggers?.unresolved || r.unresolved || [];
    const keptOld = this.removeOld && !r.removed;
    const partial = Boolean(keptOld || r.failed?.length || unresolved.length || r.integrations?.length || r.hand_files?.length || r.packages?.length
      || r.fixed?.failed?.length || r.settings?.failed?.length || r.zha?.failed?.length || r.own_yaml?.failed?.length);
    const ok = (text) => `<div class="check-line c-ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(text)}</span></div>`;
    const deviceUrl = r.new_id ? `/config/devices/device/${encodeURIComponent(r.new_id)}` : "";
    return `
      <div class="done-head">
        ${partial
          ? `<div class="done-icon attn"><ha-icon icon="mdi:alert-circle"></ha-icon></div>`
          : `<div class="check"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>`}
        <h1 class="title" tabindex="-1" data-focus>${esc(partial ? this.t("doneAttention") : this.t("doneReplaced", { name: r.name }))}</h1>
        ${partial ? `<p class="muted">${esc(this.t("doneReplaced", { name: r.name }))}</p>` : ""}
      </div>
      <h2 class="sec">${esc(this.t("receiptTitle"))}</h2>
      <div class="card receipt"><div class="checks">
        ${ok(this.t("receiptIds", { n: r.moved }))}
        ${r.triggers?.translated?.length ? ok(this.t("triggersDone", { n: r.triggers.translated.length })) : ""}
        ${r.dashboards?.length ? ok(this.t("dashboardsUpdated", { list: r.dashboards.join(", ") })) : ""}
      </div>
        ${this.fixResult(r.fixed)}
        ${this.doneExtras(r)}
        ${(r.energy || []).map((j) => `<p class="hint left-hint"><ha-icon icon="mdi:lightning-bolt"></ha-icon><span>${esc(this.t("energyJump", { entity: j.entity_id, amount: Math.round(j.amount * 100) / 100, unit: j.unit || "" }))}</span></p>`).join("")}
        ${this.aiNote(r.ai_error || r.triggers?.ai_error)}
        ${r.triggers?.translated?.length || r.translated ? `<p class="hint left-hint"><ha-icon icon="mdi:gesture-tap-button"></ha-icon><span>${this.t("pressOnce")}</span></p>` : ""}
      </div>
      ${partial ? `<h2 class="sec"><ha-icon class="warn-text" icon="mdi:alert"></ha-icon>${esc(this.t("receiptOpen"))}</h2>
      <div class="card warn">
        ${keptOld ? `<p class="warn-text">${this.t("keptOld")}</p>` : ""}
        ${r.failed?.length ? `<p class="warn-text">${esc(this.t("notMoved", { list: r.failed.join(", ") }))}</p>` : ""}
        ${r.integrations?.length ? `<p class="warn-text">${esc(this.t("otherIntegrations", { list: r.integrations.join(", ") }))}</p>` : ""}
        ${r.hand_files?.length ? this.handBlock(r.hand_files) : r.packages?.length ? `<p class="warn-text">${esc(this.t("packagesByHand", { list: r.packages.join(", ") }))}</p>` : ""}
        ${unresolved.length ? `<b>${this.t("triggersOpen")}</b><ul>${unresolved.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      </div>` : ""}
      ${r.new_id && r.new_name && r.new_name.trim().toLowerCase() !== String(r.name || "").trim().toLowerCase() ? `<div class="card hero"><ha-icon icon="mdi:rename"></ha-icon><div class="grow"><h2>${esc(this.t("renameAfterT", { name: r.new_name }))}</h2><p class="muted">${esc(this.t("renameAfterH", { old: r.name, name: r.new_name }))}</p>
        <div class="actions" style="margin-top:10px;justify-content:flex-start"><button class="primary" data-act="renameAfter"><ha-icon icon="mdi:rename"></ha-icon>${esc(this.t("renameAfterB", { name: r.new_name }))}</button></div></div></div>` : ""}
      <div class="verify-wrap" ${this.verify?.found === false ? "hidden" : ""}><h2 class="sec">${esc(this.t("verifyTitle"))}</h2><div class="card" id="verify"></div></div>
      ${this.checklist(r, deviceUrl)}
      <div class="actions done-actions"><button class="primary big" data-act="home">${this.t("home")}</button></div>
      <p class="center-link"><button class="link" data-act="tool" data-k="activity">${esc(this.t("viewActivity"))}</button>
        ${r.id ? `<button class="link" data-act="edit" data-id="${esc(r.id)}">${esc(this.t("editTitle"))}</button>` : ""}</p>`;
  }

  // After the replacement: the few things to look at, in order - and what undo can and can't put back.
  checklist(r, deviceUrl = "") {
    const linked = (r.z2m?.binds || []).length || (r.zha?.out || []).length || (r.zha?.into || []).length;
    const items = [
      this.t("checkSuggest", { name: r.name }),
      r.triggers?.translated?.length || r.translated || linked ? this.t("checkPress") : "",
      this.t("checkWorks", { name: r.name }),
      (r.energy || []).length ? this.t("checkEnergy") : "",
      Object.keys(r.notify || {}).length ? this.t("checkPhone") : "",
    ].filter(Boolean);
    return `<h2 class="sec">${esc(this.t("checkTitle"))}</h2><div class="card left"><ol class="small">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      ${deviceUrl ? `<a class="btn-link" href="${esc(deviceUrl)}"><ha-icon icon="mdi:devices"></ha-icon>${esc(this.t("openDevice"))}</a>` : ""}
      <p class="muted small">${esc(this.t("checkUndo"))}</p></div>`;
  }

  render() {
    if (!this._hass) return;
    const body = {
      home: () => this.pickView(), pick: () => this.pickView(), match: () => this.matchView(), working: () => this.workingView(),
      done: () => this.doneView(), migrate: () => this.migrateView(), migrated: () => this.migrateDoneView(), pair: () => this.pairView(),
      edit: () => this.editView(), dry: () => this.dryView(), rename: () => this.renameView(),
      refs: () => this.refsView(), support: () => `<div id="support-slot"></div>`, planfirst: () => this.planFirstView(),
      activity: () => this.activityView(), checks: () => this.checksView(), more: () => this.moreView(),
      ghost: () => this.ghostView(), bulk: () => this.bulkView(), pfreview: () => this.pfReviewView(),
    }[this.view]();
    // Every render rebuilds the page: remember what had the focus, to give it back afterwards.
    const had = this.shadowRoot.activeElement;
    const keep = !had ? null : had.id ? `#${CSS.escape(had.id)}` : had.hasAttribute("data-focus") ? "[data-focus]"
      : had.dataset?.old ? `select[data-old="${CSS.escape(had.dataset.old)}"]`
      : had.dataset?.act ? `[data-act="${CSS.escape(had.dataset.act)}"]${had.dataset.id ? `[data-id="${CSS.escape(had.dataset.id)}"]` : ""}${had.dataset.k ? `[data-k="${CSS.escape(had.dataset.k)}"]` : ""}` : null;
    const back = this.view !== "home" && this.view !== "working" && this.view !== "done";
    // The review shows its error next to the button; everywhere else it goes on top.
    const error = this.error && this.view !== "match" ? `<div class="card error" role="alert"><ha-icon icon="mdi:alert-circle"></ha-icon>${esc(this.error)}</div>` : "";
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="toolbar">${customElements.get("ha-menu-button") ? "<ha-menu-button></ha-menu-button>" : ""}${back ? `<button class="tb-back" data-act="topBack" title="${this.t("back")}" aria-label="${this.t("back")}"><ha-icon icon="mdi:arrow-left"></ha-icon></button>` : ""}<div class="tb-title">${this.t("title")}</div>
        <div class="tools-wrap"><button class="tb-tools" data-act="tools" aria-haspopup="menu" aria-expanded="${this.menuOpen}" aria-label="${esc(this.t("tools"))}"><ha-icon class="tb-dots" icon="mdi:dots-vertical"></ha-icon><span class="tb-lbl">${esc(this.t("tools"))}</span><ha-icon class="tb-caret" icon="mdi:menu-down"></ha-icon></button>${this.menuOpen ? this.toolsMenu() : ""}</div></div>
      <div class="content">${error}${this.reloadNote()}${body}</div>`;
    this.shadowRoot.appendChild(this._live);
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) {
      menu.hass = this._hass;
      menu.narrow = this._narrow;
    }
    if (this.view === "home") {  // the update card on top of the start page, when it's time
      this._upd = this._upd || document.createElement(defineUpdate("replace_device"));
      this._upd.hass = this._hass;
      this.shadowRoot.querySelector(".content")?.prepend(this._upd);
      // the small "free - support" line at the bottom of the start page (not under Help)
      const k = document.createElement("clahen86-kofi");
      k.setAttribute("name", "Replace Device");
      k.setAttribute("lang", (this._hass?.language || "en").split("-")[0]);
      this.shadowRoot.querySelector(".content")?.append(k);
    }
    const slot = this.shadowRoot.getElementById("support-slot");
    if (slot) {  // one element kept between renders, so a half-written message isn't lost
      this._sup = this._sup || document.createElement(defineSupport("replace_device"));
      this._sup.noKofi = true;  // on the start page instead
      this._sup.hass = this._hass;
      slot.appendChild(this._sup);
      // "Fits your home too" and "From the same developer" (suggest.js) under Help, kept between renders.
      for (const mode of ["card", "list"]) {
        const k = `_sg_${mode}`;
        if (!this[k]) { this[k] = document.createElement(defineSuggest("replace_device")); this[k].setAttribute("mode", mode); }
        this[k].hass = this._hass;
        slot.appendChild(this[k]);
      }
    }
    this.shadowRoot.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => this.act(el.dataset)));
    this.shadowRoot.querySelectorAll("select[data-old]").forEach((el) =>
      el.addEventListener("change", () => {
        this.mapping[el.dataset.old] = el.value || null;
        this.error = "";
        this.render();
        this.refreshPreview();
      }));
    this.shadowRoot.querySelectorAll("select.ref-select").forEach((el) =>
      el.addEventListener("change", () => {
        this.refChoice[el.dataset.ref] = el.value;
        delete this.refOpen[el.dataset.ref];
        this.render();
      }));
    this.shadowRoot.querySelectorAll("select[data-pfsrc]").forEach((el) => el.addEventListener("change", () => { this.pfSrc = el.value; this.render(); }));
    this.shadowRoot.querySelectorAll("select[data-stats]").forEach((el) =>
      el.addEventListener("change", () => { (this.statsChoice ||= {})[el.dataset.stats] = el.value; this.render(); }));
    this.shadowRoot.querySelectorAll("input[data-stats-find]").forEach((el) =>
      el.addEventListener("change", () => {
        const v = el.value.trim();
        if (v && this._hass?.states?.[v]) { (this.statsChoice ||= {})[el.dataset.statsFind] = v; this.render(); }
      }));
    this.shadowRoot.querySelectorAll("input[data-find]").forEach((el) =>
      el.addEventListener("change", () => {
        const v = el.value.trim();
        if (v && this._hass?.states?.[v]) {
          this.refChoice[el.dataset.find] = v;
          delete this.refOpen[el.dataset.find];
          this.render();
        }
      }));
    this.shadowRoot.querySelectorAll("input[data-left]").forEach((el) =>
      el.addEventListener("change", () => {
        if (el.checked) this.leftSelected.add(el.dataset.left);
        else this.leftSelected.delete(el.dataset.left);
        this.render();
      }));
    const refRemove = this.shadowRoot.getElementById("refRemoveOld");
    if (refRemove) refRemove.addEventListener("change", () => (this.refRemoveOld = refRemove.checked));
    const remove = this.shadowRoot.getElementById("removeOld");
    if (remove) remove.addEventListener("change", () => { this.removeOld = remove.checked; this.refreshPreview(); });
    const newName = this.shadowRoot.getElementById("newName");
    if (newName) newName.addEventListener("input", () => (this.renameName = newName.value));
    const rename = this.shadowRoot.getElementById("renameZ2m");
    if (rename) rename.addEventListener("change", () => { this.renameZ2m = rename.checked; this.refreshPreview(); });
    const q = this.shadowRoot.getElementById("q");
    if (q) {
      q.addEventListener("input", () => {
        this.query = q.value;
        this.renderList();
      });
    }
    const src = this.shadowRoot.getElementById("src");
    if (src) {
      src.addEventListener("change", () => {
        this.srcFilter = src.value;
        this.renderList();
      });
    }
    const msrc = this.shadowRoot.getElementById("msrc");
    if (msrc) {
      msrc.addEventListener("change", () => {
        this.migrateSource = msrc.value;
        this.migratePlan = null;
        this.render();
      });
    }
    const mdst = this.shadowRoot.getElementById("mdst");
    if (mdst) {
      mdst.addEventListener("change", () => {
        this.migrateTarget = mdst.value;
        this.migratePlan = null;
        this.render();
      });
    }
    this.shadowRoot.querySelectorAll("select[data-slot]").forEach((el) =>
      el.addEventListener("change", () => {
        this.editMapping[el.dataset.slot] = el.value || null;
        this.error = "";
        this.render();
      }));
    this.shadowRoot.querySelectorAll("input[data-group]").forEach((el) =>
      el.addEventListener("change", () => {
        if (el.checked) this.groupSelected.add(el.dataset.group);
        else this.groupSelected.delete(el.dataset.group);
        this.render();
      }));
    this.shadowRoot.querySelectorAll("input[data-fixyaml]").forEach((el) =>
      el.addEventListener("change", () => {
        this.fixYaml = el.checked;
        this.render();
      }));
    this.shadowRoot.querySelectorAll("input[data-fix]").forEach((el) =>
      el.addEventListener("change", () => {
        const set = this.picked[el.dataset.fix];
        if (el.checked) set.add(el.dataset.fixid);
        else set.delete(el.dataset.fixid);
      }));
    this.shadowRoot.querySelectorAll("input[data-pair]").forEach((el) =>
      el.addEventListener("change", () => {
        if (el.checked) this.migrateSelected.add(el.dataset.pair);
        else this.migrateSelected.delete(el.dataset.pair);
        this.render();
      }));
    this.bindBulk(this.shadowRoot);
    this.shadowRoot.querySelectorAll("input[data-bulkname]").forEach((el) =>
      el.addEventListener("input", () => {
        // A new name makes the preview stale: rename stays off until it is previewed again.
        this.bulkRun.names[el.dataset.bulkname] = el.value;
        if (this.bulkRun.dry) {
          this.bulkRun.dry = null;
          const go = this.shadowRoot.querySelector('[data-act="bulkDo"]');
          if (go) go.disabled = true;
          this.shadowRoot.querySelectorAll(".bulk-row > p, .bulk-row > details").forEach((x) => x.remove());
        }
      }));
    if (this.view === "done") this.updateVerify();
    const toolsMenu = this.shadowRoot.querySelector(".menu");
    if (toolsMenu) {
      // Arrow keys move between the items, Escape closes and goes back to the Tools button.
      const items = [...toolsMenu.querySelectorAll("[role=menuitem]")];
      toolsMenu.addEventListener("keydown", (e) => {
        const i = items.indexOf(this.shadowRoot.activeElement);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
        } else if (e.key === "Home" || e.key === "End") {
          e.preventDefault();
          items[e.key === "Home" ? 0 : items.length - 1]?.focus();
        } else if (e.key === "Escape" || e.key === "Tab") {
          if (e.key === "Escape") e.preventDefault();
          this.menuOpen = false;
          this.render();
          this.shadowRoot.querySelector(".tb-tools")?.focus();
        }
      });
      if (this._menuFocus) items[0]?.focus();
      this._menuFocus = false;
    }
    if (this._focus) {
      // After moving between steps or pages, the new heading gets the focus.
      this._focus = false;
      this.shadowRoot.querySelector("[data-focus]")?.focus({ preventScroll: true });
      this.scrollIntoView?.({ block: "start" });
    } else if (keep && !toolsMenu) {
      this.shadowRoot.querySelector(keep)?.focus({ preventScroll: true });
    }
  }

  renderList() {
    const list = this.shadowRoot.getElementById("list");
    list.innerHTML = this.pickList();
    list.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => this.act(el.dataset)));
    this.bindBulk(list);
  }

  bindBulk(root) {
    root.querySelectorAll("input[data-bulk]").forEach((el) =>
      el.addEventListener("change", () => {
        if (el.checked) this.bulk.add(el.dataset.bulk);
        else this.bulk.delete(el.dataset.bulk);
        const next = this.shadowRoot.getElementById("bulkNext");
        if (next) {
          next.disabled = !this.bulk.size;
          next.textContent = this.t("bulkNext", { n: this.bulk.size });
        }
      }));
  }

  act(data) {
    if (data.act === "tools") {  // open or close the Tools menu; the error stays
      this.menuOpen = !this.menuOpen;
      this._menuFocus = this.menuOpen;
      return this.render();
    }
    this.error = "";
    this.menuOpen = false;
    if (data.act === "tool") {
      this._focus = true;
      if (data.k === "activity") data = { act: "showHistory" };
      else if (data.k === "checks" || data.k === "more") {
        this.view = data.k;
        return this.render();
      } else if (data.k === "rename") data = { act: "renameStart" };
      else if (data.k === "stats") {
        this.view = "refs";
        data = { act: "refTab", k: "stats" };
      } else if (data.k === "ghosts") {
        this.view = "refs";
        data = { act: "refTab", k: "ghosts" };
      } else if (data.k === "cleanup") {
        this.refTab = "links";
        data = { act: "refs" };
      }
    }
    if (data.act === "help") {
      this.view = "support";
      this.render();
      return;
    }
    if (data.act === "topBack") {
      // The same as the back button at the bottom of each page, so nobody has to scroll down for it.
      if (this.view === "pick" && this.oldId && this.pickMode !== "rename") data = { act: "changeOld" };
      else if (this.view === "match") data = { act: "back" };
      else if (this.view === "dry") data = { act: "dryBack" };
      else if (this.view === "support") data = { act: "tool", k: "more" };
      else if (this.view === "ghost" || (this.view === "pick" && this.pickMode === "ghost")) data = { act: "tool", k: "ghosts" };
      else if (this.view === "bulk" && !this.bulkRun?.done) data = { act: "bulkBack" };
      else if (this.view === "pfreview") data = { act: "pfOpen" };
      else data = { act: "home" };
      if (data.act === "tool") return this.act(data);
    }
    if (data.act === "showHistory") {
      this.view = "activity";
      this.render();
      return;
    }
    if (data.act === "toggleFilter") {
      this.filterOpen = !(this.filterOpen || this.srcFilter);
      if (!this.filterOpen && this.srcFilter) this.srcFilter = "";
      this.render();
      if (this.filterOpen) this.shadowRoot.getElementById("src")?.focus();
      return;
    }
    if (data.act === "clearFilters") {
      this.query = "";
      this.srcFilter = "";
      this.filterOpen = false;
      this.render();
      this.shadowRoot.getElementById("q")?.focus();
      return;
    }
    if (data.act === "refreshDevices") {
      this.loaded = false;
      this.render();
      this.announce(this.t("loading"));
      this.load();
      return;
    }
    if (data.act === "editMatches") {
      this.editMatches = !this.editMatches;
      return this.render();
    }
    if (data.act === "retryPreview") {
      this.refreshPreview();
      return;
    }
    if (data.act === "ghostScan") {
      this.ghosts = null;
      this.refNote = "";
      this.render();
      this.ws("ghosts").then((r) => { this.ghosts = r.ghosts || []; this.ghostUndos = r.undo || []; })
        .catch((e) => { this.ghosts = []; this.error = this.t("error", { e: e.message || e.code || e }); })
        .finally(() => this.render());
      return;
    }
    if (data.act === "ghostPoint") {
      this.bulk = null;
      this.ghostGone = data.id;
      this.pickMode = "ghost";
      this.oldId = "";
      this.query = "";
      this.view = "pick";
      this._focus = true;
      return this.render();
    }
    if (data.act === "choose" && this.pickMode === "ghost") return this.ghostPreview(data.id);
    if (data.act === "ghostApply") return this.ghostApply();
    if (data.act === "ghostUndo") return this.ghostUndo(data.id);
    if (data.act === "bulkToggle") {
      this.bulk = this.bulk ? null : new Set();
      return this.render();
    }
    if (data.act === "bulkNext" && this.bulkOn()?.size) {
      const ids = [...this.bulk];
      this.bulkRun = { ids, names: Object.fromEntries(ids.map((id) => [id, this.device(id)?.name || ""])), dry: null, done: null, busy: "" };
      this.view = "bulk";
      this._focus = true;
      return this.render();
    }
    if (data.act === "bulkBack") {
      this.view = "pick";
      this.pickMode = "rename";
      return this.render();
    }
    if (data.act === "bulkDry") return this.bulkRunAll(false);
    if (data.act === "bulkDo") return this.bulkRunAll(true);
    if (data.act === "verifyAgain") return this.startVerify();
    if (data.act === "refs" || data.act === "refScan") {
      this.view = "refs";
      this.refNote = "";
      if (data.act === "refScan" || !this.refs) {
        this.refs = null;
        this.render();
        this.ws("dead_refs").then((r) => (this.refs = r.refs)).catch((e) => { this.refs = []; this.error = this.t("error", { e: e.message || e.code || e }); })
          .finally(() => this.render());
      }
      this.render();
      return;
    }
    if (data.act === "refTab") {
      this.refTab = data.k;
      this.refNote = "";
      if (data.k === "left" && !this.leftovers) data = { act: "leftScan" };
      else if (data.k === "stats" && !this.orphans) data = { act: "statsScan" };
      else if (data.k === "ghosts" && !this.ghosts) data = { act: "ghostScan" };
      else return this.render();
    }
    if (data.act === "statsScan") {
      this.orphans = null;
      this.render();
      this.ws("orphan_stats").then((r) => (this.orphans = r.orphans)).catch((e) => { this.orphans = []; this.error = this.t("error", { e: e.message || e.code || e }); })
        .finally(() => this.render());
      return;
    }
    if (data.act === "statsMove") {
      const o = this.orphans.find((x) => x.statistic_id === data.id);
      const target = this.statsChoice[data.id] ?? o?.candidates[0]?.entity_id;
      if (!o || !target) return;
      const cand = o.candidates.find((c) => c.entity_id === target);
      if ((cand ? cand.has_stats : true) && this.statsAsk !== data.id) { this.statsAsk = data.id; return this.render(); }
      this.statsAsk = null;
      this.view = "working";
      this.render();
      const name = this._hass?.states?.[target]?.attributes?.friendly_name || target;
      this.ws("migrate_stats", { old: data.id, new: target }).then((r) => {
        this.refNote = r.done === "merged" ? this.t("statsMerged", { n: r.hours, name }) : this.t("statsMoved", { name });
        delete this.statsChoice[data.id];
        return this.ws("orphan_stats").then((x) => (this.orphans = x.orphans));
      }).catch((e) => {
        if (e.code === "nothing_to_add") this.statsNothing = data.id;  // the new one already has every hour
        else if (e.code === "overlap") return this.ws("stats_overlap", { old: data.id, new: target }).then((r) => { this.statsCut = { id: data.id, target, ...r }; })
          .catch(() => { this.error = this.t("statsOverlap"); });
        else if (e.code === "not_alike") this.error = this.t("statsNotAlike");
        else this.error = this.t("error", { e: e.message || e.code || e });
      }).finally(() => { this.view = "refs"; this.render(); });
      return;
    }
    if (data.act === "statsCancel") { this.statsAsk = null; this.statsNothing = null; this.statsCut = null; return this.render(); }
    if (data.act === "statsCutGo" && this.statsCut) {
      const c = this.statsCut, v = this.shadowRoot.querySelector("[data-statscut]")?.value;
      const at = v ? Math.floor(new Date(v).getTime() / 1000) : c.suggest;
      if (!(at >= c.from && at <= c.to)) return;
      const name = this._hass?.states?.[c.target]?.attributes?.friendly_name || c.target;
      this.statsCut = null;
      this.view = "working";
      this.render();
      this.ws("migrate_stats", { old: c.id, new: c.target, cutover: at }).then(() => {
        this.refNote = this.t("statsCutDone", { t: new Date(at * 1000).toLocaleString(), name });
        delete this.statsChoice[c.id];
        return this.ws("orphan_stats").then((x) => (this.orphans = x.orphans));
      }).catch((e) => (this.error = this.t("error", { e: e.message || e.code || e })))
        .finally(() => { this.view = "refs"; this.render(); });
      return;
    }
    if (data.act === "statsDelete") {
      this.view = "working";
      this.render();
      this.ws("delete_stats", { old: data.id }).then(() => {
        this.refNote = this.t("statsDeleted");
        this.statsNothing = null;
        return this.ws("orphan_stats").then((x) => (this.orphans = x.orphans));
      }).catch((e) => (this.error = this.t("error", { e: e.message || e.code || e })))
        .finally(() => { this.view = "refs"; this.render(); });
      return;
    }
    if (data.act === "leftScan") {
      this.leftovers = null;
      this.leftSelected = new Set();
      this.render();
      this.ws("leftovers").then((r) => (this.leftovers = r)).catch((e) => { this.leftovers = { leftovers: [], settled: true }; this.error = this.t("error", { e: e.message || e.code || e }); })
        .finally(() => this.render());
      return;
    }
    if (data.act === "leftAll") {
      this.leftSelected = new Set(this.leftovers.leftovers.filter((i) => i.sure !== false).map((i) => `${i.kind}|${i.id}`));
      return this.render();
    }
    if (data.act === "leftRemove") {
      const items = [...this.leftSelected].map((k) => ({ kind: k.split("|")[0], id: k.slice(k.indexOf("|") + 1) }));
      this.view = "working";
      this.render();
      this.ws("remove_leftovers", { items }).then(async (r) => {
        this.refNote = this.t("leftDone", { n: r.removed.length });
        this.leftovers = await this.ws("leftovers");
        this.leftSelected = new Set();
      }).catch((e) => (this.error = this.t("error", { e: e.message || e.code || e })))
        .finally(() => { this.view = "refs"; this.render(); });
      return;
    }
    if (data.act === "refFilter") {
      this.refFilter = data.k;
      this.refLimit = 12;
      return this.render();
    }
    if (data.act === "refMore") {
      this.refLimit += 12;
      return this.render();
    }
    if (data.act === "refMove") {
      return this.refFix([{ old: data.id, new: this.refChosen(this.refs.find((r) => r.entity_id === data.id)) }]);
    }
    if (data.act === "refFixSure") {
      const pairs = this.refs.filter((r) => !r.ignored && r.candidates[0] && r.candidates[0].score >= 0.9 && !this.refChoice[r.entity_id])
        .map((r) => ({ old: r.entity_id, new: r.candidates[0].entity_id }));
      return this.refFix(pairs);
    }
    if (data.act === "refPlaces") {
      const r = this.refs.find((x) => x.entity_id === data.id);
      this.refOpen[data.id] = "loading";
      this.render();
      this.ws("dead_ref_places", { old: data.id, new: this.refChosen(r) })
        .then((p) => (this.refOpen[data.id] = p))
        .catch(() => delete this.refOpen[data.id])
        .finally(() => this.render());
      return;
    }
    if (data.act === "refRemove") {
      this.ws("dead_ref_remove", { entity_id: data.id }).then(async () => {
        this.refNote = this.t("refsRemoved");
        this.refs = (await this.ws("dead_refs")).refs;
        this.render();
      });
      return;
    }
    if (data.act === "refIgnore") {
      this.ws("dead_ref_ignore", { entity_id: data.id, ignored: !!data.on }).then(async () => {
        this.refs = (await this.ws("dead_refs")).refs;
        this.render();
      });
      return;
    }
    if (data.act === "home") {
      this.view = "home";
      this.oldId = this.newId = "";
      this.pickMode = "";
      this.query = "";
      this.srcFilter = "";
      this.filterOpen = false;
      this.bulk = null;
      this._focus = true;
      this.load();
    } else if (data.act === "pfOpen") {
      this.pfNote = "";
      this.view = "planfirst";
      this.render();
    } else if (data.act === "pfSave") {
      const ids = [...this.shadowRoot.querySelectorAll("input[data-pfpick]:checked")].map((x) => x.value);
      if (!ids.length) return;
      this.ws("plan_first_save", { devices: ids }).then((r) => { this.pfItems = r.items; this.pfNote = this.t("pfSaved", { n: r.saved }); })
        .catch((e) => (this.error = this.t("error", { e: e.message || e.code || e }))).finally(() => this.render());
    } else if (data.act === "pfMove") {  // first a review of what moves (plan_first_preview), then the move
      this.pfReviewOpen(data.id, data.new);
    } else if (data.act === "pfGive") {  // a passport: to the device picked in its row
      const pick = this.shadowRoot.querySelector(`select[data-pfnew="${CSS.escape(data.id)}"]`)?.value;
      if (pick) this.pfReviewOpen(data.id, pick);
    } else if (data.act === "pfReviewRetry") {
      this.pfReviewOpen(this.pfReview.id, this.pfReview.new);
    } else if (data.act === "pfApply") {
      this.pfApply();
    } else if (data.act === "pfUndo") {
      if (this.view === "pfreview") this.view = "planfirst";
      this.ws("plan_first_undo", { plan_id: data.id }).then((r) => { this.pfItems = r.items; return this.load(); })
        .catch((e) => (this.error = this.t("error", { e: e.message || e.code || e }))).finally(() => this.render());
    } else if (data.act === "pfRemove") {
      this.ws("plan_first_remove", { plan_id: data.id }).then((r) => { this.pfItems = r.items; })
        .catch((e) => (this.error = this.t("error", { e: e.message || e.code || e }))).finally(() => this.render());
    } else if (data.act === "phoneStart") {  // a new phone: the old one picked from the phones
      this.pickMode = "";
      this.bulk = null;
      this.oldId = this.newId = "";
      this.query = "";
      this.srcFilter = "mobile_app";
      this.view = "pick";
      this.render();
    } else if (data.act === "pick") {
      this.pickMode = "";
      this.bulk = null;
      this.oldId = data.old || "";
      this.newId = "";
      this.query = "";
      this.view = "pick";
      this.render();
    } else if (data.act === "choose" && this.pickMode === "rename") {
      this.renameId = data.id;
      this.renameName = this.device(data.id)?.name || "";
      this.renameDry = null;
      this.renameResult = null;
      this.view = "rename";
      this.render();
    } else if (data.act === "renameAfter" && this.result?.new_id) {
      this.renameId = this.result.new_id;
      this.renameName = this.result.new_name || "";
      this.renameDry = null;
      this.renameResult = null;
      this.doRename(false);
    } else if (data.act === "mtClean") {
      if (this.mtConfirm !== data.dev) {
        this.mtConfirm = data.dev;
        this.render();
        return;
      }
      this.mtConfirm = null;
      const name = (this.matterDead || []).find((x) => x.device_id === data.dev)?.name || "";
      this.ws("matter_clean", { device_id: data.dev })
        .then((r) => { this.announce(this.t(r.failed?.length ? "mtPartly" : "mtDone", { name })); if (r.failed?.length) this.error = this.t("mtPartly", { name }); return this.load(); })
        .then(() => this.render())
        .catch((e) => { this.error = this.t("error", { e: e.message || e.code }); this.render(); });
    } else if (data.act === "succTake") {
      if (this.succConfirm !== data.dev) {
        this.succConfirm = data.dev;
        this.render();
        return;
      }
      this.succConfirm = null;
      const name = (this.successors || []).find((x) => x.device_id === data.dev)?.name || "";
      this.ws("take_over", { device_id: data.dev })
        .then(() => { this.announce(this.t("succDone", { name })); return this.load(); })
        .then(() => this.render())
        .catch((e) => { this.error = this.t("error", { e: e.message || e.code }); this.render(); });
    } else if (data.act === "markDone") {
      this.ws("mark_done", { record: data.id }).then(() => this.load());
    } else if (data.act === "renameStart") {
      this.pickMode = "rename";
      this.bulk = null;
      this.ws("groups").then((r) => { this.groups = r.groups || []; if (this.view === "pick") this.render(); }).catch(() => {});
      this.oldId = "";
      this.query = "";
      this.view = "pick";
      this.render();
    } else if (data.act === "renameDry" || data.act === "renameDo") {
      this.doRename(data.act === "renameDo");
    } else if (data.act === "choose") {
      if (this.planning) return;
      if (!this.oldId) {
        this.oldId = data.id;
        this.query = "";
        this.view = "pick";
        this._focus = true;
        this.render();
      } else if (this.pickMode === "swap" || this.pickMode === "copy") {
        this.openPair(this.oldId, data.id);
      } else {
        this.openPlan(this.oldId, data.id);
      }
    } else if (data.act === "swapStart" || data.act === "copyStart") {
      this.pickMode = data.act === "swapStart" ? "swap" : "copy";
      this.bulk = null;
      this.oldId = "";
      this.query = "";
      this.view = "pick";
      this.render();
    } else if (data.act === "pairDo") {
      this.doPair();
    } else if (data.act === "copyPick") {
      if (this.copyKeys.has(data.key)) this.copyKeys.delete(data.key); else this.copyKeys.add(data.key);
      this.render();
    } else if (data.act === "changeOld") {
      this.oldId = "";
      if (this.view === "match") this.view = "pick";
      this._focus = true;
      this.render();
    } else if (data.act === "back") {
      this.view = "pick";
      this._focus = true;
      this.render();
    } else if (data.act === "migrate") {
      // Start with the source that has the most devices to move somewhere.
      const best = this.migrateSources().find((x) => this.migrateTargets(x.key).length);
      this.migrateSource ||= best?.key || this.migrateSources()[0]?.key || "";
      this.view = "migrate";
      this.render();
    } else if (data.act === "findPairs") {
      this.findPairs();
    } else if (data.act === "selectAll" || data.act === "selectNone") {
      this.migrateSelected = new Set(data.act === "selectAll" ? this.migratePlan.pairs.map((p) => p.old.id) : []);
      this.render();
    } else if (data.act === "doMigrate") {
      this.doMigrate();
    } else if (data.act === "plan") {
      this.openPlan(data.old, data.new);
    } else if (data.act === "replace") {
      this.doReplace();
    } else if (data.act === "dryRun") {
      this.dryRun();
    } else if (data.act === "dryMigrate") {
      this.dryMigrate();
    } else if (data.act === "dryBack") {
      this.view = this.dryFrom;
      this.render();
    } else if (data.act === "undo") {
      this.undo(data.id);
    } else if (data.act === "undoBatch") {
      this.undo(null, data.batch);
    } else if (data.act === "hide" || data.act === "unhide") {
      this.ws("hide", { device: data.id, hidden: data.act === "hide" }).then(() => this.load());
    } else if (data.act === "toggleHidden") {
      this.showHidden = !this.showHidden;
      this.render();
    } else if (data.act === "removeLeftover") {
      this.removeLeftover(data.id, data.integration);
    } else if (data.act === "edit") {
      this.openEdit(data.id);
    } else if (data.act === "recheck") {
      this.recheck();
    } else if (data.act === "tidyCheck" || data.act === "tidyApply") {
      this.tidy(data.act === "tidyApply");
    } else if (data.act === "saveEdit") {
      this.saveEdit();
    } else if (data.act === "askGiveBack" || data.act === "cancelGiveBack") {
      this.confirmGiveBack = data.act === "askGiveBack";
      this.render();
    } else if (data.act === "giveBack") {
      this.undo(this.editPlan.id);
    } else if (data.act === "reloadAgain") {
      this.reloadAgain();
    } else if (data.act === "redo" || data.act === "redoBatch") {
      this.redo(data.id, data.batch);
    }
  }
}

const STYLE = `
:host{display:block;min-height:100vh;background:var(--primary-background-color);color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,Roboto,"Noto Sans",sans-serif);font-size:16px;line-height:1.45;
  --rd-red:var(--error-color);--rd-green:var(--success-color);--rd-blue:var(--primary-color);--rd-amber:var(--warning-color);
  --rd-radius:var(--ha-card-border-radius,12px);--rd-gutter:16px;--rd-surface:var(--primary-background-color);--rd-on-primary:var(--text-primary-color);
  --rd-tint:color-mix(in srgb,var(--primary-color) 12%,transparent)}
*{box-sizing:border-box}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
[data-focus]:focus{outline:none}
/* header: 56 px, HA menu button, back, title, Tools */
.toolbar{display:flex;align-items:center;gap:4px;height:56px;padding:0 4px;background:var(--app-header-background-color,var(--primary-color));color:var(--app-header-text-color,var(--rd-on-primary));border-bottom:var(--app-header-border-bottom,none);position:sticky;top:0;z-index:4}
.tb-title{font-size:20px;margin-left:12px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-back{background:none;border:0;color:inherit;width:48px;height:48px;min-height:0;padding:0;border-radius:50%;display:flex}.tb-back:hover{background:color-mix(in srgb,currentColor 12%,transparent)}.tb-back ha-icon{--mdc-icon-size:24px}
.tools-wrap{position:relative;flex:none;margin-right:8px}
.tb-tools{background:transparent;color:inherit;border:1px solid color-mix(in srgb,currentColor 40%,transparent);border-radius:99px;min-height:40px;padding:0 8px 0 16px;gap:2px;font-weight:500;font-size:15px}
.tb-tools:hover,.tb-tools[aria-expanded=true]{background:color-mix(in srgb,currentColor 12%,transparent)}
.tb-dots{display:none}.tb-caret{--mdc-icon-size:22px}
.menu{position:absolute;right:0;top:calc(100% + 8px);width:max-content;min-width:240px;max-width:calc(100vw - 16px);padding:6px 0;background:var(--card-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:var(--rd-radius);box-shadow:0 6px 24px color-mix(in srgb,var(--primary-text-color) 18%,transparent);z-index:5}
.menu button{display:flex;width:100%;justify-content:flex-start;gap:16px;border-radius:0;background:none;color:inherit;min-height:48px;padding:0 16px;font-weight:400;border:0;text-align:left}
.menu button:hover,.menu button:focus-visible{background:var(--secondary-background-color);outline:none}
.menu ha-icon{color:var(--secondary-text-color);flex:none}
/* one centred column; a bordered surface on desktop */
.content{max-width:calc(640px + 2 * var(--rd-gutter));margin:0 auto;padding:var(--rd-gutter) var(--rd-gutter) calc(32px + env(safe-area-inset-bottom))}
@media (min-width:600px){:host{--rd-gutter:24px}}
@media (min-width:1024px){:host{--rd-gutter:32px;--rd-surface:var(--card-background-color)}
  .content{max-width:calc(640px + 64px);margin:32px auto 48px;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:var(--rd-radius);padding:32px}
  .content .card{box-shadow:none}}
@media (max-width:599px){.tb-tools{padding:0 12px;min-height:38px;font-size:14px}.tb-caret{display:none}.tools-wrap{margin-right:4px}}
.tools-hint{display:flex;gap:8px;align-items:center;margin:16px 0 0}.tools-hint ha-icon{--mdc-icon-size:18px;flex:none}
.linkish{background:none;border:0;padding:0;color:var(--primary-color);font:inherit;cursor:pointer;text-decoration:underline;min-height:0}
/* type */
h1.title{font-size:26px;font-weight:600;line-height:1.25;margin:0 0 4px}h1.title+.card{margin-top:16px}
h2{margin:0 0 6px;font-size:24px;font-weight:600;line-height:1.3}
h2.sec,h2.step-h{font-size:18px;font-weight:600;margin:24px 0 12px;display:flex;align-items:center;gap:8px}h2.sec ha-icon{--mdc-icon-size:20px}
h2.step-h{margin-top:24px}
h3{margin:24px 0 10px;font-size:18px;font-weight:600;display:flex;align-items:center;gap:8px}h3.in{margin:0 0 6px}
p{margin:4px 0 12px}.muted{color:var(--secondary-text-color)}.small{font-size:14px}.grow{flex:1;min-width:0}.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
code{font-family:var(--code-font-family,monospace);font-size:13px;color:var(--secondary-text-color);word-break:break-all}
/* controls: at least 44 px */
button{font:inherit;font-weight:500;border-radius:10px;min-height:44px;padding:8px 18px;cursor:pointer;border:1px solid transparent;display:inline-flex;align-items:center;justify-content:center;gap:8px;color:inherit;background:none}
button.primary{background:var(--rd-blue);color:var(--rd-on-primary)}button.primary:hover:not(:disabled){filter:brightness(1.08)}
button.ghost{background:transparent;color:var(--rd-blue);border-color:var(--divider-color)}button.ghost:hover:not(:disabled){background:var(--rd-tint)}
button.full{width:100%;margin-top:12px}button.big{padding:12px 22px;font-size:16px;min-height:48px}button.small-btn{padding:6px 14px;font-size:14px}
button.link{background:none;border:0;color:var(--secondary-text-color);text-decoration:underline;font-size:14px;padding:6px 8px;font-weight:400}
button.danger{background:var(--rd-red);color:var(--rd-on-primary)}
button:disabled,button[disabled]{opacity:.45;cursor:default}
select{width:100%;min-height:44px;font:inherit;padding:8px 12px;border-radius:10px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--primary-text-color)}
.btn-link{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;margin:4px 0 8px;border-radius:10px;border:1px solid var(--divider-color);color:var(--rd-blue);text-decoration:none;font-weight:500}.btn-link:hover{background:var(--rd-tint)}
/* cards */
.card{background:var(--card-background-color);border-radius:var(--rd-radius);box-shadow:var(--ha-card-box-shadow,none);border:1px solid var(--divider-color);padding:16px;margin-bottom:24px}
.hero{display:flex;gap:16px;align-items:flex-start;background:linear-gradient(135deg,var(--rd-tint),transparent 60%),var(--card-background-color)}
.hero-icon ha-icon,.hero>ha-icon{--mdc-icon-size:40px;color:var(--rd-blue);flex:none}
.count{background:var(--rd-red);color:var(--rd-on-primary);border-radius:99px;font-size:12px;font-weight:600;padding:1px 8px;line-height:18px}
.count.amber{background:var(--rd-amber)}.count.red{background:var(--rd-red)}.count.grey{background:var(--secondary-text-color)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:16px;margin-bottom:24px}.grid .card{margin:0}
.dev-head{display:flex;gap:12px;align-items:flex-start}.dev-name{font-weight:600;font-size:16px;overflow-wrap:anywhere}
.dot{width:12px;height:12px;border-radius:50%;margin-top:5px;flex:none}.dot.red{background:var(--rd-red);box-shadow:0 0 0 4px color-mix(in srgb,var(--rd-red) 15%,transparent)}
.dot.amber{background:var(--rd-amber);box-shadow:0 0 0 4px color-mix(in srgb,var(--rd-amber) 18%,transparent)}.dot.green{background:var(--rd-green)}.dot.grey{background:var(--disabled-text-color,var(--secondary-text-color));box-shadow:none}
.twin{display:flex;gap:10px;align-items:center;margin-top:12px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--rd-green) 10%,transparent)}.twin ha-icon{color:var(--rd-green)}
.empty{display:flex;gap:10px;align-items:center;color:var(--secondary-text-color)}.empty ha-icon{color:var(--rd-green);flex:none}
/* stepper */
.page-head{margin:8px 0 20px}.page-head .sub{margin:4px 0 0}
.stepper{display:flex;list-style:none;margin:0 0 8px;padding:0}
.st{flex:1;position:relative;text-align:center;min-width:0}
.st:not(:first-child)::before{content:"";position:absolute;top:21px;right:calc(50% + 24px);left:calc(-50% + 24px);height:2px;background:var(--divider-color)}
.st.done:not(:first-child)::before,.st.now:not(:first-child)::before{background:var(--primary-color)}
.st-btn{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;background:none;border:0;padding:5px 2px;min-height:44px;color:inherit;font-weight:400;border-radius:10px}
button.st-btn:hover .st-dot{background:var(--rd-tint)}
.st-dot{width:32px;height:32px;border-radius:50%;border:2px solid var(--divider-color);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:14px;background:var(--rd-surface);color:var(--secondary-text-color);position:relative}
.st-dot ha-icon{--mdc-icon-size:18px}
.st.now .st-dot{background:var(--primary-color);border-color:var(--primary-color);color:var(--rd-on-primary)}
.st.done .st-dot{border-color:var(--primary-color);color:var(--primary-color)}
.st-label{font-size:14px;color:var(--secondary-text-color);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st.now .st-label{color:var(--primary-color);font-weight:600}.st.done .st-label{color:var(--primary-text-color)}
/* start notices */
.notice{display:flex;width:100%;gap:12px;align-items:center;justify-content:flex-start;text-align:left;min-height:52px;padding:8px 12px 8px 16px;margin:0 0 12px;border-radius:var(--rd-radius);border:1px solid var(--divider-color);background:var(--card-background-color);font-weight:400;font-size:15px}
.notice>ha-icon:first-child{flex:none}.notice.bad>ha-icon:first-child{color:var(--rd-red)}.notice.ok>ha-icon:first-child{color:var(--rd-green)}.notice .chev,.chev{color:var(--secondary-text-color);flex:none}
.notice:hover{background:var(--secondary-background-color)}
/* search + filter */
.filters{display:flex;gap:8px;margin-bottom:12px}
.search{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:0 12px;min-height:48px;border-radius:10px;border:1px solid var(--divider-color);background:var(--card-background-color)}
.search:focus-within{border-color:var(--primary-color)}
.search ha-icon{color:var(--secondary-text-color);flex:none}.search input{flex:1;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--primary-text-color);padding:11px 0;min-width:0}
.icon-btn{flex:none;width:48px;min-height:48px;padding:0;border-radius:10px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--secondary-text-color)}
.icon-btn.on{color:var(--rd-on-primary);background:var(--rd-blue);border-color:var(--rd-blue)}
.filter-row{margin:-4px 0 12px}
/* device list */
.pick-list{display:flex;flex-direction:column;border:1px solid var(--divider-color);border-radius:var(--rd-radius);background:var(--card-background-color);overflow:hidden;margin-bottom:16px}
.devpick{width:100%;min-height:60px;text-align:left;display:flex;align-items:center;justify-content:flex-start;gap:12px;padding:8px 8px 8px 16px;border:0;border-bottom:1px solid var(--divider-color);border-radius:0;background:transparent;color:var(--primary-text-color);font-weight:400}
.devpick:last-of-type{border-bottom:0}.devpick:hover{background:var(--secondary-background-color)}
.devpick .grow{display:flex;flex-direction:column;gap:2px;min-width:0}.devpick .dev-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.devpick .muted.small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tags{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;flex:none;max-width:45%}
.list-more{padding:12px 16px;margin:0;border-top:1px solid var(--divider-color)}
.empty-state{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:28px 16px;color:var(--secondary-text-color)}.empty-state p{margin:0;max-width:420px}.empty-state>ha-icon{--mdc-icon-size:36px}
.pair-first{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px;border-radius:var(--rd-radius);background:var(--rd-tint);margin-bottom:24px}.pair-first>ha-icon{color:var(--rd-blue);flex:none}.pair-first .grow{min-width:180px}
.chosen{border-left:4px solid var(--rd-red)}.chosen .dev-head{align-items:center}.chosen .dev-head>ha-icon{color:var(--secondary-text-color);flex:none}
/* placeholders */
.skel{display:block;height:12px;border-radius:6px;background:var(--secondary-background-color);animation:pulse 1.4s ease-in-out infinite}
.skel.w60{width:60%;height:14px}.skel.w40{width:40%}.skel.w30{display:inline-block;width:110px;vertical-align:middle}
.skel-row{display:flex;flex-direction:column;justify-content:center;gap:8px;min-height:60px;padding:0 16px;border-bottom:1px solid var(--divider-color)}.skel-row:last-child{border:0}.skel-list.in .skel-row{padding:0}
@keyframes pulse{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.skel,.spinner,.btn-spin,.check svg{animation:none}}
/* review */
.swapcard{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center}
.sw-side{min-width:0}.sw-side .tag{display:inline-block;margin-top:4px}.sw-arrow{color:var(--rd-blue)}
.mhead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}.mhead>span{display:flex;gap:6px;flex:none}
.msum{display:flex;align-items:center;gap:10px;font-size:16px}
.mstate{flex:none}.mstate.m-ok{color:var(--rd-green)}.mstate.m-warn{color:var(--rd-amber)}.mstate.m-bad{color:var(--rd-red)}
.mlines{display:flex;flex-direction:column}
.mline{display:flex;align-items:center;gap:12px;min-height:56px;padding:6px 0;border-top:1px solid var(--divider-color)}
.mline .mkind{color:var(--secondary-text-color);flex:none}
.mv{padding:4px 16px}
.mv-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;column-gap:14px;min-height:56px;padding:6px 0}.mv-row+.mv-row{border-top:1px solid var(--divider-color)}
.mv-row>ha-icon{color:var(--secondary-text-color)}.mv-val{text-align:right;font-size:14px}
.mv-notes{padding:8px 0 12px;border-top:1px solid var(--divider-color)}.mv-wait{margin:0 0 12px}
.inline-error{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;padding:12px 0;color:var(--rd-red);border-top:1px solid var(--divider-color)}.inline-error>ha-icon{flex:none}.inline-error .grow{flex:1 1 calc(100% - 40px)}.inline-error button{margin-left:34px}
.attention .drows{margin:4px 0}
.ok-line{display:flex;gap:8px;align-items:center;color:var(--rd-green);margin:-8px 0 8px}
.opt-extra{margin-top:14px;padding-top:6px;border-top:1px solid var(--divider-color)}
.exact{margin:0 0 24px}.exact summary{display:flex;gap:8px;align-items:center;min-height:48px}.exact-body{padding:4px 2px}
.actions{display:flex;gap:12px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap}
.actions.sticky{position:sticky;bottom:0;z-index:2;padding:16px 0 calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--rd-surface) 16px)}
.review-bar{flex-direction:column;align-items:stretch;gap:8px;margin-top:8px}
button.wide{width:100%}
.bar-error{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--card-background-color);border:1px solid var(--rd-red);color:var(--rd-red);font-size:14px}.bar-error ha-icon{flex:none}
.btn-spin{width:18px;height:18px;border-radius:50%;border:2px solid color-mix(in srgb,currentColor 35%,transparent);border-top-color:currentColor;animation:spin 1s linear infinite;flex:none}
/* done */
.done-head{text-align:center;padding:16px 0 4px}.done-head .title{margin-top:4px}
.done-icon ha-icon{--mdc-icon-size:72px}.done-icon.attn ha-icon{color:var(--rd-amber)}
.done-actions{justify-content:stretch}.done-actions button{flex:1}
.check-line.c-ok ha-icon{color:var(--rd-green)}
/* tools pages */
.step-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.step-row .step-h{margin-bottom:12px}.step-row>button{margin:12px 0}
.devpick.bulk{cursor:pointer}.devpick.bulk input{position:absolute;opacity:0;width:1px;height:1px}
.ghost-card .gh-ic{color:var(--secondary-text-color);flex:none}.ghost-card code{display:block}
.mstate.m-wait{color:var(--secondary-text-color)}.btn-spin.inline{display:inline-block;width:12px;height:12px;margin-right:8px;vertical-align:-1px}.ok-line.in{margin:12px 0 0}
.mv-energy{display:grid;grid-template-columns:24px minmax(0,1fr);column-gap:14px;padding:4px 0 12px;font-size:15px}.mv-energy>ha-icon{color:var(--rd-green);--mdc-icon-size:20px;justify-self:center}.mv-energy .small{overflow-wrap:anywhere;margin-top:2px}
#verify .mline:first-child{border-top:0}
.bulk-row .name-input{margin:6px 0 4px}.bulk-row p{margin:6px 0 0}.bulk-row details{margin-top:8px}
.navlist{display:flex;flex-direction:column;border:1px solid var(--divider-color);border-radius:var(--rd-radius);background:var(--card-background-color);overflow:hidden;margin-bottom:24px}
.navrow{display:flex;width:100%;justify-content:flex-start;gap:16px;text-align:left;min-height:60px;padding:8px 8px 8px 16px;border:0;border-bottom:1px solid var(--divider-color);border-radius:0;font-weight:400;background:transparent}
.navrow:last-child{border:0}.navrow:hover{background:var(--secondary-background-color)}.navrow>ha-icon:first-child{color:var(--secondary-text-color);flex:none}
/* existing pieces */
.refs-teaser{display:flex;gap:14px;align-items:center;cursor:pointer;border-left:4px solid var(--rd-amber)}
.rt-icon{width:44px;height:44px;border-radius:12px;background:color-mix(in srgb,var(--rd-amber) 15%,transparent);color:var(--rd-amber);display:flex;align-items:center;justify-content:center;flex:none}
.ref-card{display:flex;flex-direction:column}.ref-used{margin-top:12px}
.link-chip{text-decoration:none;color:inherit;cursor:pointer}.link-chip:hover{border-color:var(--primary-color);color:var(--primary-color)}
.link-chip .ext{--mdc-icon-size:13px;opacity:.6;margin-left:2px}
.ref-search{display:flex;align-items:center;gap:6px;margin-top:8px;padding:0 10px;min-height:44px;border-radius:10px;border:1px solid var(--divider-color)}
.ref-search ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
.ref-find{flex:1;border:0;background:transparent;color:var(--primary-text-color);font:inherit;font-size:15px;outline:none;min-width:0;padding:10px 0}
.ok-note{display:flex;gap:10px;align-items:center;flex-wrap:wrap;color:var(--rd-green)}.ok-note .link{margin-left:auto}
.ref-match{display:flex;gap:12px;align-items:center;margin-top:12px;padding:12px;border-radius:12px;background:var(--secondary-background-color)}
.ref-match>ha-icon{--mdc-icon-size:28px;flex:none}.ref-match.green{background:color-mix(in srgb,var(--rd-green) 10%,transparent)}.ref-match.green>ha-icon{color:var(--rd-green)}
.ref-match.amber{background:color-mix(in srgb,var(--rd-amber) 12%,transparent)}.ref-match.amber>ha-icon{color:var(--rd-amber)}.ref-match.grey>ha-icon{color:var(--secondary-text-color)}
.ref-score{text-align:center;flex:none}
.ring-s{--c:var(--rd-green);width:44px;height:44px;border-radius:50%;margin:0 auto 2px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;
  background:radial-gradient(closest-side,var(--card-background-color) 76%,transparent 78%),conic-gradient(var(--c) calc(var(--p)*1%),var(--divider-color) 0)}
.ref-match.amber .ring-s{--c:var(--rd-amber)}.ref-match.grey .ring-s{--c:var(--secondary-text-color)}
.fchips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 16px;padding:2px}
.fchip{flex:none;padding:6px 14px;border-radius:99px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--primary-text-color);font-size:14px;font-weight:500}
.fchip span{color:var(--secondary-text-color);margin-left:2px}.fchip.on{background:var(--rd-blue);border-color:var(--rd-blue);color:var(--rd-on-primary)}.fchip.on span{color:var(--rd-on-primary);opacity:.85}
.why-tag{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:12px;font-weight:600;padding:2px 8px;border-radius:99px}
.why-tag ha-icon{--mdc-icon-size:14px}.why-tag.fact{background:color-mix(in srgb,var(--rd-green) 14%,transparent);color:var(--rd-green)}.why-tag.maybe{background:var(--secondary-background-color);color:var(--secondary-text-color)}
.tabs-refs{margin-bottom:16px}.tabs-refs .fchip{display:inline-flex;align-items:center;gap:6px}.tabs-refs ha-icon{--mdc-icon-size:18px}
.left-group h3{margin-bottom:4px}.lg-icon{width:32px;height:32px;border-radius:9px;background:color-mix(in srgb,var(--rd-red) 12%,transparent);color:var(--rd-red);display:inline-flex;align-items:center;justify-content:center}
.lg-icon ha-icon{--mdc-icon-size:18px}.warn-text{color:var(--rd-amber)}
.refgrid{grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr))}
.ref-select{margin-top:8px}.stats-select{margin-top:8px}.ref-btns{margin-top:auto;padding-top:12px;display:flex;gap:8px;flex-wrap:wrap}.ref-btns button{flex:1 1 auto;white-space:nowrap}
.card>h3:first-child{margin-top:0}
.list{padding:4px 16px}.hist{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;min-height:56px;padding:10px 0;border-bottom:1px solid var(--divider-color)}.hist .grow{flex:1 1 60%}.hist>.tag{margin-left:auto}.hist:last-child{border:0}.hist>ha-icon{color:var(--secondary-text-color);flex:none}
.tag{font-size:12px;padding:3px 10px;border-radius:99px;background:var(--secondary-background-color);white-space:nowrap}
.tag.red{background:color-mix(in srgb,var(--rd-red) 14%,transparent);color:var(--rd-red)}.tag.blue{background:color-mix(in srgb,var(--rd-blue) 14%,transparent);color:var(--rd-blue)}.tag.green{background:color-mix(in srgb,var(--rd-green) 14%,transparent);color:var(--rd-green)}
.tag.unsure{background:color-mix(in srgb,var(--rd-amber) 18%,transparent);color:var(--rd-amber);font-size:11px;padding:1px 7px}
.tag.ai{background:color-mix(in srgb,var(--purple-color,var(--rd-blue)) 14%,transparent);color:var(--purple-color,var(--rd-blue));font-size:11px;padding:1px 7px}
.pick label{display:block;font-size:14px;color:var(--secondary-text-color);margin:16px 0 6px}
.pair{display:flex;gap:12px;align-items:stretch}.pair .card{flex:1;margin-bottom:16px}
.pair-arrow{align-self:center;color:var(--rd-blue);margin-bottom:16px}.pair-arrow ha-icon{--mdc-icon-size:32px}
.devcard.old{opacity:.75}.devcard.new{border:2px solid var(--rd-blue)}
.rows{display:flex;flex-direction:column;gap:8px}
.row{display:grid;grid-template-columns:minmax(0,1fr) 32px minmax(0,1fr);align-items:center;gap:8px;padding:10px;border-radius:10px;border-left:4px solid var(--rd-green);background:var(--secondary-background-color)}
.row.gone{border-left-color:var(--rd-red)}.row.gone .side:first-child .ename{text-decoration:line-through;opacity:.7}
.side{display:flex;gap:10px;align-items:center;min-width:0}.side ha-icon{color:var(--secondary-text-color);flex:none}
.mid{text-align:center;color:var(--rd-green)}.row.gone .mid{color:var(--rd-red)}
.ename{font-weight:500;overflow-wrap:anywhere}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.chip{display:inline-flex;gap:6px;align-items:center;padding:6px 12px;border-radius:99px;background:var(--secondary-background-color);font-size:14px;max-width:100%;overflow-wrap:anywhere}.chip ha-icon{--mdc-icon-size:16px;flex:none}
.warn{border-left:4px solid var(--rd-amber)}.warn ul{margin:6px 0;padding-left:20px}
.error{display:flex;gap:10px;align-items:center;border-left:4px solid var(--rd-red);color:var(--rd-red)}.error ha-icon{flex:none}
.switch-row{display:flex;gap:14px;align-items:center;cursor:pointer;min-height:44px}.switch-row input{position:absolute;opacity:0;width:1px;height:1px}
.switch{width:44px;height:24px;border-radius:12px;background:var(--divider-color);position:relative;flex:none;transition:.2s}
.switch:after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:var(--card-background-color);box-shadow:0 1px 2px color-mix(in srgb,var(--primary-text-color) 30%,transparent);transition:.2s}
input:checked+.switch{background:var(--rd-blue)}input:checked+.switch:after{left:23px}input:focus-visible+.switch,input:focus-visible+.box{outline:2px solid var(--primary-color);outline-offset:2px}
.switch-row.sep{margin-top:14px;padding-top:14px;border-top:1px solid var(--divider-color)}
.center{text-align:center;padding:40px 20px}.center .actions{justify-content:center}
.spinner{width:48px;height:48px;margin:0 auto 16px;border-radius:50%;border:4px solid var(--divider-color);border-top-color:var(--rd-blue);animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.check svg{width:72px;height:72px;margin-bottom:8px;animation:pop .5s cubic-bezier(.3,1.6,.6,1)}
.check circle{fill:color-mix(in srgb,var(--rd-green) 12%,transparent);stroke:var(--rd-green);stroke-width:3}
.check path{fill:none;stroke:var(--rd-green);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
@keyframes pop{from{transform:scale(.5)}}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0 4px}.tile{padding:10px 6px;border-radius:12px;background:var(--secondary-background-color);text-align:center;min-width:0;overflow-wrap:anywhere}.tile .num{font-size:24px;font-weight:600;line-height:1.2}
.tile.amber{background:color-mix(in srgb,var(--rd-amber) 16%,transparent);color:var(--rd-amber)}.tile.green{background:color-mix(in srgb,var(--rd-green) 14%,transparent);color:var(--rd-green)}
.dhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.dhead>ha-icon{color:var(--rd-blue);flex:none}.dpill{flex:1;min-width:120px;padding:10px 12px;border-radius:12px;background:var(--secondary-background-color)}.dpill.main{background:var(--rd-tint)}.dpill b{display:block;overflow-wrap:anywhere}
.dmeta{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.dsec{display:flex;align-items:center;gap:8px;font-size:16px;margin:18px 0 8px}.dsec ha-icon{--mdc-icon-size:20px;flex:none}.red-text{color:var(--rd-red)}
.drows{display:flex;flex-direction:column;gap:6px}.drow{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;background:var(--secondary-background-color);border-left:4px solid var(--rd-green)}.drow>ha-icon{flex:none;--mdc-icon-size:20px;margin-top:1px;color:var(--secondary-text-color)}
.drow.gone{border-left-color:var(--rd-red)}.drow.new{border-left-color:var(--rd-blue)}.drow.warnrow{border-left-color:var(--rd-amber)}.drow.warnrow>ha-icon{color:var(--rd-amber)}
.name-input{width:100%;min-height:48px;margin-top:4px;padding:12px;border-radius:10px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--primary-text-color);font-size:16px}
.hist-done summary{display:flex;align-items:center;gap:8px;margin:16px 0 8px}.hist-done summary ha-icon{color:var(--rd-green);--mdc-icon-size:18px}.link.small{font-size:14px;padding:2px 0}
.dmore{margin-top:6px}.dmore summary{cursor:pointer;padding:10px 12px;border-radius:10px;background:var(--secondary-background-color);color:var(--rd-blue);font-size:15px;list-style:none}.dmore summary::-webkit-details-marker{display:none}.dmore[open] summary{margin-bottom:6px}
.dname{font-weight:500;overflow-wrap:anywhere}.mono{font-family:var(--code-font-family,monospace);font-size:13px;overflow-wrap:anywhere}
.dchips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}.chip.sm{padding:3px 10px;font-size:12px}.chip.sm ha-icon{--mdc-icon-size:14px}
.press{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0}.press span{padding:2px 8px;border-radius:8px;background:var(--card-background-color);font-size:14px}.press ha-icon{--mdc-icon-size:16px;color:var(--rd-blue)}
.left-hint{text-align:left}
.leftover{border-left:4px solid var(--rd-amber)}.leftover .dev-head>ha-icon{color:var(--rd-amber)}
.why{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px;color:var(--secondary-text-color)}.why ha-icon{--mdc-icon-size:18px}.why.low{color:var(--rd-amber);font-weight:500}
.card-links{display:flex;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap}.is-hidden{opacity:.7}.section-hint{margin:-4px 0 12px}
.batch-items{padding-left:22px;border-left:2px solid var(--divider-color);margin:0 0 6px 10px}.batch-head{border-bottom:0}
.center-link{text-align:center;margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.give-back{margin-top:16px}
.checks{display:flex;flex-direction:column;gap:8px;margin-top:4px}.check-line{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.4}.check-line span{min-width:0;overflow-wrap:anywhere}.check-line ha-icon{flex:none;--mdc-icon-size:20px}.check-line.c-warn ha-icon{color:var(--rd-amber)}.check-line.c-bad ha-icon{color:var(--rd-red)}.check-line.c-info ha-icon{color:var(--rd-blue)}
.card .card.warn{box-shadow:none;margin:8px 0 0;padding:10px}.pick-row{cursor:pointer;align-items:flex-start}.pick-row input{margin-top:4px;flex:none;width:18px;height:18px;accent-color:var(--primary-color)}
.reload-note{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.reload-note>ha-icon{color:var(--rd-amber);flex:none}
.ok-text{color:var(--rd-green)}.card.left{text-align:left}.card.left ol{margin:0 0 8px;padding-left:22px}.card.left li{margin:4px 0}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}
.hint{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;padding:12px;border-radius:10px;background:var(--rd-tint)}.hint ha-icon{color:var(--rd-blue);flex:none}
.fromto{display:flex;align-items:flex-end;gap:12px}.fromto>div{flex:1;min-width:0}.fromto>ha-icon{margin-bottom:12px;color:var(--rd-blue)}
.fromto label{display:block;font-size:14px;color:var(--secondary-text-color);margin-bottom:6px}
.mrows{display:flex;flex-direction:column}
.mrow{display:flex;align-items:center;gap:12px;min-height:48px;padding:10px 4px;border-bottom:1px solid var(--divider-color);cursor:pointer}.mrow:last-child{border:0}
.fixrow{align-items:flex-start}.fixrow .box{margin-top:2px}.fixline{margin-top:6px;overflow-wrap:anywhere;word-break:break-word}.handfile summary{cursor:pointer;padding:8px 0;overflow-wrap:anywhere}
.mrow input{position:absolute;opacity:0;width:1px;height:1px}.mrow .grow{display:flex;flex-direction:column;gap:2px}
.box{width:22px;height:22px;border-radius:6px;border:2px solid var(--divider-color);flex:none;position:relative}
input:checked+.box{background:var(--rd-blue);border-color:var(--rd-blue)}input:checked+.box:after{content:"";position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid var(--rd-on-primary);border-width:0 2px 2px 0;transform:rotate(45deg)}
@media (max-width:599px){
  h1.title{font-size:24px}.hero{flex-direction:column}.pair{flex-direction:column;gap:0}.pair-arrow{transform:rotate(90deg);margin:-8px auto 8px}
  .row{grid-template-columns:1fr;gap:6px}.mid{display:none}.actions.sticky button{flex:1}
  .fromto{flex-direction:column;align-items:stretch;gap:4px}.fromto>ha-icon{transform:rotate(90deg);align-self:center;margin:4px 0 0}
  .devpick .tags{display:none}.devpick .tags:has(.green),.devpick .tags:has(.red){display:flex}
  .tiles{grid-template-columns:repeat(2,1fr)}
  .mv-row{grid-template-columns:24px minmax(0,1fr);row-gap:2px}.mv-row>ha-icon{grid-row:span 2}.mv-val{grid-column:2;text-align:left}
  .swapcard{gap:8px;padding:12px}.swapcard .dev-name{font-size:15px}
}
`;

customElements.define("replace-device-panel", ReplaceDevicePanel);
