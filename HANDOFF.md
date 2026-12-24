## CRITICAL INVARIANTS
- Projekt: 1.106.53. Edycja: katalog z index.html. Nie edytuj extracted_game/, archiwów ani poprzednich wydań. Nowy ZIP: kolejny numer, zgodny z #build-version w index/creator/hideout/raid.html.
- js/rank53.js: hideout, save.rank53 = ostatni poziom, tiery i dostępne opcje. writeSave → rankCheck53. Awans w rajdzie wykrywany po powrocie.
- hideout.js: offerGate52 = tier + poziom postaci, traderGateReason = kontakt, upgradeGate52 = poz. 10 (bez napraw), modGate52 = trader2 Tier 1. inspect.js: armInstall + armService.
- raid.seals28[id]: none = bez skrytki, sealed/open = stałe ściany, tylko sealed = blokada. js/combat2d.js: shot51, samples51 (WAV inline).
- Runtime: klasyczne skrypty globalne. Zachowaj kolejność z HTML. Dane przed save.js, grid.js przed normalizacją kontenerów, sol46.js przed view2d.js. Stałe używane przy starcie deklaruj przed wywołaniem initRaid() w raid.js.
- Migracje: normalizeSave(s), idempotentne. Zachowaj ID, nieznane pola, kitGiven, traitBonusesApplied, repAdjusted16. loadSave() nie utrwala zmian. Zapis: writeSave(s).
- Klawiatura: grid.js document/keydown bez capture, R obraca drag lub zaznaczenie, Shift+R pomija. raid.js window/keydown obsługuje Shift+R → takeAll(). Nowy handler capture nie może połknąć tych zdarzeń.
- Siatka: zachowaj uid, up, mods, uses, inner przy sortowaniu i transferze. addToContainer zwraca resztę. Broń znaleziona: found → rollWeaponUp() 1/2/3 (60/30/10%). Zakup bez losowania.
- Geometria: wspólna dla ruchu, spawnu, łupu i widoczności. Dekoracje bez kolizji. exits[0..3] = N,W,S,E. Po zmianie połączeń sprawdź layoutMapGrid i minimapę.
- Lore: własny statek ≠ Exodus Prime. Szept: Wega IV 2331 → Ziemia 2343. Tajemnica kierownictwa Chóru do finału. Osobne pule ludzi i zakażonych. Wyjątek: clash48 na Sol i Wedze. Tau Ceti: zakażona fauna, Ecru tylko ludzie Chóru.

## FILE MAP
Plik | Zakres | Symbole / wejścia
---|---|---
js/main.js | sloty | refreshSlots, loadSlot
js/player.js, js/profile50.js, css/profile50.css | kreator | ccData, renderTraitsFromDatabase, finishCreation, crew39
js/access50.js | szukaj i DEV po hideout.js | lookup50, devPanel50, runDev50, dev50
js/save.js | migracje, statystyki, sprzęt | normalizeSave, loadSave, writeSave, playerStats, equipItem, applyBackpackSize
js/grid.js | kontenery, obrót, transfer | mountGrid, renderGrid, canPlace, addToContainer, quickMove, onDragEnd
js/hideout.js | statek, handel, misje, wybór map | PLANET_INFO, mapLockReason, startRaid, rest, questFilterStatus
js/deck.js | terminal, moduły, radio | deckOpen, CHOPIN_LINES, PIECE_TRACKS
js/kits19.js | automatyczne zestawy | gearPlan19
js/inspect.js | profile broni i mody | armProfile, inspectWeapon
js/shop24.js | kategorie handlu | shopCategory24
js/contracts16.js | dostępność i nagrody | storyOpen, takeSide, settleLines, questPayout
js/dialogue.js | rozmowy | playDialogue
js/journal.js | cele na mapie | renderQJournal, qjTasks, toggleQJournal, raid.js/marsJournal47
js/raid.js | cykl, łup, obrażenia, mapa | initRaid, raidMapKey, rollLoot, damage, move, renderMinimap, goTransit, finish
js/view2d.js | scena, kamera, FOV | V2D, v2dRoomSize, v2dFurniture, v2dSpawn, v2dDrawScene, v2dUpdateCamera, v2dLoop
js/sol46.js | motyw mapy i pokoju | Sol46.get/floor/prop
js/combat2d.js | AI, pociski, trafienia | V2C.rooms, V2C.bullets, cues47, fx47, v2cSpec, v2cApplyHit
js/loot2d.js | przeszukiwanie | V2L.search/open/view, V2L_DIST
js/raid8.js | plan pokoju, leczenie | R8, r8Plan, quickHeal20
js/raid10.js | zdarzenia | R10, r10Roll
js/frontier28.js | frakcje, hałas | local28, pool28, large29, hear29, turn29
js/sectors43.js | bryła, przejścia, zwarcie | shape43, path43, layout43, depart43, melee43, miner44, gas44
js/pulse23.js | układ, kontrakty radiowe | layout23, jobs23, radioQuest23, radioWin23
js/stations22.js | panele misji | placeStation22, beginStation22, stationGame22, exitStation22
js/raidpeek.js | panele HUD | peek-right-off, peek-top-off
js/appearance.js, js/icons.js | wygląd, SVG | appNorm, ITEM_ICONS
js/ui.js, js/drop24.js, js/navback.js | UI, listy, nawigacja | skrypty stron
js/daynight.js, js/cutscene.js | oświetlenie, sceny | applyDayNight, csReturnButton
js/admin.js, js/testplace.js | edytor, arena | admin.html, raid.html
data/maps.js | graf, łup, dostęp | MAPS, MAP_SEGMENTS, LOOT, GRID_DIRS, MAP_REQUIREMENTS, MAP_TIERS
data/items.js | przedmioty, zestawy, crafting | ITEMS, KITS, RECIPES
data/enemies.js | archetypy | ENEMIES
data/traders.js | handel, cele | TRADERS, QUESTS, applyQuestExtras, bindStoryItems41
data/dialogues_main.js, data/lore.js | dialogi, dokumenty | MAIN_DIALOGS, DOCUMENTS, LORE
data/body.js, data/skills.js, data/perks.js | anatomia, rozwój | initSaveBody, SKILLS, PERKS
data/ship.js | moduły | SHIP_MODULES
css/style.css, css/ui24.css | układ, HUD, siatka | #game-container, #raid-screen
css/deck.css, css/inspect.css, css/market16.css | terminal, inspekcja, handel | hideout.html

## RUNTIME & DATA SCHEMA
- Poziom 1–50, xpForLevel(L) = round(100+72L+1.6L²). Skills 0–30, training ±25% XP. Bramy: mapLockReason, TRADER_TREE, shopLevel50 (zakup, także zestawy).
- part50_0..11: LOOT. blank50: trader5 T0, 1000 kr. RECIPES r_accessD17/V07/H03: Crafting 1. reserve50(): 2 bronie +2/3, mods trader2. unlock50: uses 5→0, raid.openedRooms. devList0 → devKeys.
- localStorage: currentSlot = 1..3, saveSlot_<slot> = JSON, błąd odczytu → kopia z sufiksem _backup. writeSave → applyBackpackSize → JSON.
- save: hp/maxHp, hunger/thirst, credits, level/xp, raids/deaths, traits, appearance, skills[id]={level,xp}, ship.modules[id]={active,level}, tutorialDone, traderRep[id].
- stash/loadout/pocket: {w,h,grow,items:[{uid,id,x,y,r,qty,up?,mods?,inner?}]}. equipped[slot]=id|null, [slot+"Up"], [slot+"Mods"], activeWeapon. Sloty: armor, helmet, backpack, ranged, ranged2, melee, mod.
- quests[id]: available/active/completed. Główne: isMain + storyOpen. questCarry[qid][itemId] = wyniesione, questGiven41[qid][itemId] = oddane. Kontrola owner41, migracja legacy41. Wcześniejsze oddanie tylko fabularnych. Rozliczenie końcowe czyści oba liczniki.
- startRaid → raidStart=mapId → writeSave → usuń sessionStorage.raidSnap → raid.html?map=… → initRaid → activeRaid. Wznowienie: loadRaidSnap. Bez migawki, startu i tranzytu aktywny raid jest przerwany. finish → clearRaidSnap, activeRaid=false.
- raid: node, from, flags, terminal, over. flags: gate_<id>, kill_<id>, engineFixed. V2D.obs = przeszkody, V2D.decals = dekoracje. Mały pokój 1512×882, reguły hałasu wg large29.
- localStorage.gameData_overrides → save.js/loadOverrides: items/skills scalanie pól, enemies/perks podmiana wpisów, maps scalanie map i nodes + layoutMapGrid, traders zastąpienie listy + uzupełnienie stock/fixedPrices, quests zachowanie głównych i ich traderId + poboczne z override, loot zastąpienie całości. Następnie enforceSlotTypes, applyQuestExtras, bindStoryItems41.

## RAID / RENDER
- combat2d.js: v2dTryLive → hunterRolled48 (5% raz przy pierwszym kwalifikującym się starciu na ziemia_clinic, jowisz_depths, neptun_relay, uran_armory), clash48 → combatEvent23. unit48_0 Młot, 1–3 Szept, 4–6 ludzie, 7–9 fauna. Dźwięki cue48 i sound48.
- loot2d.js: v2lEnsureRoom → partie łupu + do 2 dodatków poza tutorialem (part48_0..7 lub 30% part49 wg mebla i tieru). part48_8..9 kosztowności. gun48_0..5 → stock Karrasa, LOOT, armProfile.
- part49_0..11: handel, 12..14: leczenie/prowiant. grid.js rarity49: grade49 lub progi 35/85/180/360/650 kr, rare ≥4. Fabularne osobno. LOOT.w = waga, itemLootTier = próg mapy.
- AX: raid.js acceleratorDrop → tylko human 0,5%, elita 5%, raid.axFound49 limit 1. T1–2 AX1, T3 42% AX2, T4 12% AX3 + 30% AX2. ui.js renderEquipmentSlotsUI → equipped.mod, save.js axCompatible49 (ranged <1500 kr), activeAccelerator(w).
- Układ: v2dFurniture → r8Plan (rola Sol46 lub typ pokoju, wnęki i wyspy) → layout23 → layout43. test_arena używa generatora bazowego. v2lKey = typ + współrzędne.
- J: cele misji, radio, trasa Marsa. Odświeżanie 800 ms. Audio: fx47 → gunSound, głośność R8.fx, wyciszenie gunFX.muted.
- Sol46: Sol poza Prometeuszem, Wega i Tau Ceti. maps → równoległe listy ID węzłów i ról. Klucz raidMapKey()/raid.node. Bufor podłoża i ścian: bieżący motyw + wymiary. Animacje: R8.t. prop=false → v2dDrawObj. kind43 → object43.
- tutorial: Mars, wydmy, bazalt, wrak, zaplecze statku.
- ziemia_clinic: Genewa, kafle, dekontaminacja, łóżka, apteka, chłodnia.
- titan_dome: Ereb, pasaż, metro, mieszkania, hydropark, reaktor.
- titan_archive: zalane sektory, pompy, filtry, taśmy, przewody.
- jowisz_depths: Europa, pęknięty lód, plazma, kryształy, skarbiec.
- neptun_relay: kable, serwerownia, chłodzenie, anteny.
- uran_armory: stacja orbitalna, strzelnica, magazyny amunicji i broni.
- titan_mines: Prometeusz, osobny renderer view2d.js → mineFloor45/mineProp45. Pozostałe ID bez motywu → v2dPaintFloor.

## OPEN BUGS / TECH DEBT
- uran_armory: PLANET_INFO wskazuje Uran, MAPS nazywa stację Tau Ceti f. Motyw wg PLANET_INFO. Lokalizacja fabularna nierozstrzygnięta.
- SCHEMA.md: nieaktualne loadSave, equipped i metabolizm. Pierwszeństwo kodu.
- Weryfikacja grafiki: Canvas poza przeglądarką. Brak pomiaru FPS i testu interakcji w Chromium na M1.

## VERIFY
1. Składnia: `for f in js/*.js data/*.js; do node --check "$f" || exit 1; done`
2. Serwer: `python3 -m http.server 8000` → localhost:8000/index.html → kopia zapisu → sprzęt, obrót R, start.
3. Raid: drzwi, FOV, minimapa, Shift+R, odświeżenie, ewakuacja → sprawdź stan slotu i konsolę.
