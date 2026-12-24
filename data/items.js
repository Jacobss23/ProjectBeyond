// === SEKCJA: PRZEDMIOTY ===
// size: [szerokość, wysokość] w polach siatki, stack: maks. ilość w jednym polu
const ITEMS = {
 part49_14:{"name": "Napar jałowcowy", "type": "consumable", "stack": 1, "size": [1, 1], "value": 43, "grade49": 1, "thirst": 29, "tone": "food", "use": "Gasi pragnienie (+29%)."},
 part49_13:{"name": "Chleb algowy", "type": "consumable", "stack": 1, "size": [1, 1], "value": 34, "grade49": 0, "hunger": 26, "tone": "food", "use": "Uzupełnia głód (+26%)."},
 part49_12:{"name": "Plaster fibrynowy", "type": "consumable", "stack": 1, "size": [1, 1], "value": 58, "grade49": 1, "heal": 14, "cures": ["krwawienie"], "tone": "blood", "use": "Tamuje krwawienie i przywraca 14 HP."},
 part49_11:{"name": "Medalion pierwszej zmiany", "type": "valuable", "stack": 1, "size": [1, 1], "value": 680, "grade49": 5},
 part49_10:{"name": "Szyfrator optyczny", "type": "valuable", "stack": 1, "size": [1, 1], "value": 480, "grade49": 4},
 part49_9:{"name": "Układ stabilizacji działa", "type": "junk", "stack": 1, "size": [1, 1], "value": 345, "grade49": 3},
 part49_8:{"name": "Kryształ masera", "type": "junk", "stack": 1, "size": [1, 1], "value": 285, "grade49": 3},
 part49_7:{"name": "Stroik kapliczny", "type": "junk", "stack": 3, "size": [1, 1], "value": 228, "grade49": 3},
 part49_6:{"name": "Żyroskop dokujący", "type": "junk", "stack": 3, "size": [1, 1], "value": 192, "grade49": 3},
 part49_5:{"name": "Kaseta matryc Helix", "type": "junk", "stack": 3, "size": [1, 1], "value": 155, "grade49": 2},
 part49_4:{"name": "Soczewka celownicza", "type": "junk", "stack": 3, "size": [1, 1], "value": 125, "grade49": 2},
 part49_3:{"name": "Przekaźnik fazowy", "type": "junk", "stack": 3, "size": [1, 1], "value": 95, "grade49": 2},
 part49_2:{"name": "Zawór metanowy", "type": "junk", "stack": 3, "size": [1, 1], "value": 76, "grade49": 1},
 part49_1:{"name": "Taśma termiczna", "type": "junk", "stack": 3, "size": [1, 1], "value": 46, "grade49": 1},
 part49_0:{"name": "Obejma przewodu", "type": "junk", "stack": 3, "size": [1, 1], "value": 24, "grade49": 0},
 part48_9:{"name": "Pieczęć floty ratunkowej", "type": "valuable", "stack": 1, "size": [1, 1], "value": 720, "vWeight": 3},
 part48_8:{"name": "Srebrny astrolab", "type": "valuable", "stack": 1, "size": [1, 1], "value": 390, "vWeight": 3},
 part48_7:{"name": "Próbnik ciśnienia", "type": "junk", "stack": 4, "size": [1, 1], "value": 37},
 part48_6:{"name": "Mikrosilnik", "type": "junk", "stack": 4, "size": [1, 1], "value": 42},
 part48_5:{"name": "Plomba transportowa", "type": "junk", "stack": 4, "size": [1, 1], "value": 16},
 part48_4:{"name": "Kaseta serwisowa", "type": "junk", "stack": 4, "size": [1, 1], "value": 33},
 part48_3:{"name": "Głowica skanera", "type": "junk", "stack": 4, "size": [1, 1], "value": 39},
 part48_2:{"name": "Przewód optyczny", "type": "junk", "stack": 4, "size": [1, 1], "value": 29},
 part48_1:{"name": "Pierścień śluzy", "type": "junk", "stack": 4, "size": [1, 1], "value": 22},
 part48_0:{"name": "Bezpiecznik ceramiczny", "type": "junk", "stack": 4, "size": [1, 1], "value": 18},
 gun48_5:{"name": "Projektor Lumen", "type": "weapon", "category": "plasma", "ammo": "ammo_plasma", "caliber": "plazma", "value": 1840, "dmg": [26, 37], "acc": 0.89, "size": [3, 2], "sound48": [1180, 760], "sellMod": 0.55},
 gun48_4:{"name": "Karabin Paralaksa", "type": "weapon", "category": "sniper", "ammo": "ammo762", "caliber": "7,62 mm", "value": 1590, "dmg": [34, 49], "acc": 0.95, "size": [4, 1], "sound48": [98, 5800], "sellMod": 0.55},
 gun48_3:{"name": "Karabinek Boreasz", "type": "weapon", "category": "rifle", "ammo": "ammo556", "caliber": "5,56 mm", "value": 790, "dmg": [16, 22], "acc": 0.87, "size": [3, 2], "sound48": [134, 2400], "sellMod": 0.55},
 gun48_2:{"name": "PM Żmija 9", "type": "weapon", "category": "smg", "ammo": "ammo9", "caliber": "9 mm", "value": 640, "dmg": [11, 16], "acc": 0.74, "size": [2, 2], "sound48": [302, 5200], "sellMod": 0.55},
 gun48_1:{"name": "Strzelba Kret 12", "type": "weapon", "category": "shotgun", "ammo": "ammo12", "caliber": "12G", "value": 385, "dmg": [16, 23], "acc": 0.64, "size": [3, 1], "sound48": [77, 1200], "sellMod": 0.55},
 gun48_0:{"name": "Pistolet Ćma P6", "type": "weapon", "category": "pistol", "ammo": "ammo9", "caliber": "9 mm", "value": 230, "dmg": [8, 12], "acc": 0.81, "size": [2, 1], "sound48": [245, 3900], "sellMod": 0.55},
  kest9: {"name": "Pistolet Kos K-9", "type": "weapon", "size": [2, 1], "value": 185, "ammo": "ammo9", "caliber": "9 mm", "category": "pistol", "dmg": [7, 11], "acc": 0.85, "sellMod": 0.55},
  iskra9: {"name": "PM Iskra-9", "type": "weapon", "size": [2, 2], "value": 405, "ammo": "ammo9", "caliber": "9 mm", "category": "smg", "dmg": [8, 13], "acc": 0.68, "sellMod": 0.55},
  dok12: {"name": "Strzelba Dok-12", "type": "weapon", "size": [3, 1], "value": 345, "ammo": "ammo12", "caliber": "12G", "category": "shotgun", "dmg": [14, 22], "acc": 0.69, "sellMod": 0.55},
  val_ferry: {"name": "Żeton pierwszego promu", "type": "valuable", "size": [1, 1], "value": 350, "vWeight": 7, "rarity": "common"},
  val_nocturne: {"name": "Matryca nokturnu", "type": "valuable", "size": [1, 1], "value": 980, "vWeight": 4, "rarity": "rare"},
  val_orrery: {"name": "Platynowe planetarium", "type": "valuable", "size": [2, 2], "value": 2350, "vWeight": 2, "rarity": "rare"},
  dock_pack: {"name": "Plecak kuriera D-7", "type": "backpack", "size": [2, 3], "value": 310, "bagRows": 7, "tint": "#78b49a", "use": "Rozszerza plecak do 7 wierszy."},
  skinfilm: {"name": "Folia opatrunkowa", "type": "consumable", "size": [1, 1], "value": 64, "heal": 14, "cures": ["krwawienie"], "tone": "blood", "use": "Tamuje zwykłe krwawienie i przywraca 14 HP."},
  splint7: {"name": "Szyna pneumatyczna", "type": "consumable", "size": [1, 1], "value": 85, "heal": 5, "cures": ["zlamanie"], "tone": "heal", "use": "Stabilizuje złamanie i przywraca 5 HP."},
  applechip: {"name": "Chipsy jabłkowe z kopuły", "type": "consumable", "size": [1, 1], "value": 16, "hunger": 18, "tone": "food", "use": "Uzupełniają 18 pkt sytości."},
  misttea: {"name": "Herbata Mgła", "type": "consumable", "size": [1, 1], "value": 20, "thirst": 25, "tone": "food", "use": "Gasi pragnienie o 25 pkt."},
  junk_bearing: {name:"Zatarte łożysko", type:"junk", size:[1,1], stack:4, value:24},
  junk_relay: {name:"Przepalony przekaźnik", type:"junk", size:[1,1], stack:4, value:32},
  junk_gasket: {name:"Sparciała uszczelka", type:"junk", size:[1,1], stack:4, value:11},
  junk_spool: {name:"Pusta szpula po światłowodzie", type:"junk", size:[1,1], stack:4, value:18},
  junk_cassette: {name:"Kaseta z urwaną taśmą", type:"junk", size:[1,1], stack:4, value:27},
  junk_chipped_mug: {name:"Wyszczerbiony kubek", type:"junk", size:[1,1], stack:4, value:13},
  junk_expired_pass: {name:"Nieważna przepustka", type:"junk", size:[1,1], stack:4, value:17},
  junk_blister: {name:"Pusty blister", type:"junk", size:[1,1], stack:4, value:8},
  junk_cracked_lens: {name:"Pęknięta soczewka", type:"junk", size:[1,1], stack:4, value:34},
  junk_insignia: {name:"Odpruta naszywka", type:"junk", size:[1,1], stack:4, value:19},
  junk_bent_fork: {name:"Wygięty widelec", type:"junk", size:[1,1], stack:4, value:9},
  junk_broken_gauge: {name:"Manometr bez wskazówki", type:"junk", size:[1,1], stack:4, value:29},
  upgrade_card: { name: "Karta ulepszenia", type: "junk", size: [1, 1], value: 750, rarity: "rare", upgradeCard: true },
  doc_nosna: {"name": "Po trzecim sygnale", "type": "document", "docId": "nosna", "size": [1, 1], "value": 0, "rarity": "rare"},
  doc_odstepy: {"name": "Sprawdzić odstępy", "type": "document", "docId": "odstepy", "size": [1, 1], "value": 0, "rarity": "rare"},
  doc_projekt_most: { name: "DOKUMENTACJA PROJEKT: MOST", type: "document", docId: "projekt_most", size: [1, 1], value: 0, rarity: "rare" },
  val_medallion: { name: "Srebrny medalion kolonisty", type: "valuable", size: [1, 1], value: 280, vWeight: 33, rarity: "common" },
  val_pearl: { name: "Sztuczna perła z Ecru", type: "valuable", size: [1, 1], value: 420, vWeight: 18, rarity: "common" },
  val_archive_drive: { name: "Zapieczętowany dysk archiwum", type: "valuable", size: [1, 1], value: 600, vWeight: 12, rarity: "rare" },
  val_crystal: { name: "Kryształ łączności", type: "valuable", size: [1, 2], value: 900, vWeight: 9, rarity: "rare" },
  val_chronometer: { name: "Chronometr polowy", type: "valuable", size: [1, 1], value: 1300, vWeight: 8, rarity: "rare" },
  val_painting: { name: "Olejny obraz kopuły", type: "valuable", size: [2, 2], value: 1900, vWeight: 6, rarity: "rare" },
  val_statuette: { name: "Złota statuetka Wrót", type: "valuable", size: [2, 2], value: 2700, vWeight: 4, rarity: "rare" },
  val_relic_3x3: { name: "Ołowiany posąg z Sol", type: "valuable", size: [3, 3], value: 3800, vWeight: 10, rarity: "rare" },
  choir_blade: { name: "Ostrze Szumu", type: "weapon", caliber: "—", size: [1, 3], value: 700, dmg: [13, 19], acc: 0.85, category: "melee_long", rarity: "rare", halluChance: 0.03, use: "Unikatowa broń biała Chóru. 3% szans przy ataku na Halucynacje (zjawy w kolejnych 3 ruchach)." },
  choir_maul: { name: "Młot Chóru", type: "weapon", caliber: "—", size: [2, 2], value: 800, dmg: [18, 26], acc: 0.72, category: "melee_long", rarity: "rare", halluChance: 0.03, use: "Unikatowy młot Chóru. Ciężki, wolny. 3% szans przy ataku na Halucynacje (zjawy w kolejnych 3 ruchach)." },
  choir_key: { name: "Karta dostępu: Skarbiec Dyrygenta", type: "tool", size: [1, 1], value: 900, keyFor: "choir_vault", rarity: "rare", use: "Otwiera Skarbiec Dyrygenta na Posterunku Chóru. Karta znika po użyciu." },
  armor_choir: { name: "Pancerz Chóru", type: "armor", size: [2, 2], value: 1800, def: 12, rarity: "rare", unique: "choir_stillness", use: "Pancerz Chóru: w każdej walce 30% szans, że wróg zostaje ogłuszony na pierwszą turę (szum w uszach)." },
  rifle_choir: { name: "Karabin Chóru", type: "weapon", caliber: "5,56 mm", size: [3, 2], value: 1100, dmg: [19, 29], acc: 0.82, ammo: "ammo556", rarity: "rare", category: "rifle", use: "Lepszy o 25% od ACR-K. Przy każdym strzale 11% szans na Halucynacje: przez 3 kolejne ruchy może pojawić się zjawa." },
  doc_chor_dziennik: { name: "Do usłyszenia w szumie", type: "document", docId: "chor_dziennik", size: [1, 1], value: 0, rarity: "rare" },
  doc_kronika_ekspansji: { name: "KRONIKA EKSPANSJI: OD PODBICIA WEGI IV DO UPADKU", type: "document", docId: "kronika_ekspansji", size: [1, 1], value: 0, rarity: "rare" },
  // Podstawowe zaopatrzenie i medycyna
  ration: { name: "Racja żywnościowa", type: "consumable", size: [1, 1], value: 30, hunger: 30, buff: "sytosc", buffDuration: 8, tone: "food", use: "Uzupełnia głód (+30%). Pasywna regeneracja: +15 HP co turę przez 8 tur. Nie leczy od razu." },
  water: { name: "Czysta woda", type: "consumable", size: [1, 1], value: 30, thirst: 30, tone: "food", use: "Uzupełnia pragnienie (+30%)." },
  konserwa: { name: "Konserwa mięsna", type: "consumable", size: [1, 1], value: 40, hunger: 35, tone: "food", use: "Uzupełnia głód (+35%)." },
  suszone_owoce: { name: "Suszone owoce", type: "consumable", size: [1, 1], value: 25, hunger: 20, tone: "food", use: "Uzupełnia głód (+20%)." },
  batonik: { name: "Batonik energetyczny", type: "consumable", size: [1, 1], value: 28, hunger: 25, tone: "food", use: "Uzupełnia głód (+25%)." },
  sok_owocowy: { name: "Sok owocowy", type: "consumable", size: [1, 1], value: 22, thirst: 25, tone: "food", use: "Uzupełnia pragnienie (+25%)." },
  woda_mineralna: { name: "Woda mineralna", type: "consumable", size: [1, 1], value: 26, thirst: 35, tone: "food", use: "Uzupełnia pragnienie (+35%)." },
  tytan_woda: { name: "Woda z recyklingu Tytan", type: "consumable", size: [1, 1], value: 14, thirst: 20, tone: "food", use: "Filtrowana wielokrotnie w stacji Tytan. Uzupełnia pragnienie (+20%)." },
  herbata_hydro: { name: "Herbata z hydroponiki", type: "consumable", size: [1, 1], value: 18, thirst: 22, hunger: 5, tone: "food", use: "Gorąca mięta z hydroponicznych grządek. Uzupełnia pragnienie (+22%) i trochę głód (+5%)." },
  sol_max: { name: "Elektrolit Sol-Max", type: "consumable", size: [1, 1], value: 24, thirst: 30, tone: "food", use: "Izotoniczny napój marki Sol-Max (Mars). Uzupełnia pragnienie (+30%)." },
  nebula_fizz: { name: "Nebula Fizz", type: "consumable", size: [1, 1], value: 180, thirst: 12, buff: "nebula", buffDuration: 12, rarity: "rare", tone: "cola", use: "Energetyk Nebula Corp. Przez 12 tur +12% celności i +10% obrażeń. Uzupełnia pragnienie (+12%)." },
  vitalis_orbit: { name: "Orbital Vitalis", type: "consumable", size: [1, 1], value: 210, thirst: 40, buff: "vitalis", buffDuration: 15, rarity: "rare", tone: "food", use: "Koncentrat ze stacji Hydra-7. Przez 15 tur −20% otrzymywanych obrażeń. Uzupełnia pragnienie (+40%)." },
  cloth: { name: "Szmaty", type: "junk", size: [1, 1], stack: 5, value: 8 },
  bandage: { name: "Bandaż", type: "consumable", size: [1, 1], value: 45, sellMod: 0.55, heal: 8, cures: ["krwawienie"], tone: "blood", use: "Zatrzymuje zwykłe krwawienie. Lekko leczy." },
  tourniquet: { name: "Bandaż uciskowy", type: "consumable", size: [1, 1], value: 65, cures: ["krwawienie", "mocne_krwawienie"], tone: "clamp", use: "Zaciska opaskę: zatrzymuje krwawienie, także mocne. Nie leczy siniaków." },
  hemostatic: { name: "Opatrunek hemostatyczny", type: "consumable", size: [1, 1], value: 50, heal: 25, tone: "plasma", use: "Szybko uzupełnia krew: +25 HP. Nie zatrzymuje krwawienia." },
  ointment: { name: "Maść regeneracyjna", type: "consumable", size: [1, 1], value: 55, cures: ["siniak", "podraznienie"], tone: "skin", use: "Goi stłuczenia i podrażnienia skóry." },
  hash_codes: { name: "Kody Hash (implementacyjne)", type: "tool", size: [2, 2], value: 900 },
  splint: { name: "Szyna usztywniająca", type: "consumable", size: [1, 2], value: 80, cures: ["zlamanie"], tone: "bone", use: "Usztywnia złamaną kończynę. Nie leczy ran." },
  medkit: { name: "Apteczka", type: "consumable", size: [2, 1], value: 120, heal: 45, cures: ["krwawienie", "zlamanie"], tone: "heal", use: "Uniwersalna pomoc: leczy, zatrzymuje krwawienie i usztywnia złamania." },
  morphine: { name: "Strzykawka morfiny", type: "consumable", size: [1, 1], value: 85, cures: ["strach"], buff: "znieczulenie", buffDuration: 6, tone: "pain", use: "Znosi strach i tłumi ból: -30% obrażeń przez 6 tur." },
  stim_adrenal: { name: "Stymulator bojowy Adrenal-X", type: "consumable", size: [1, 1], value: 160, cures: ["strach"], buff: "adrenalina", buffDuration: 8, rarity: "rare", tone: "combat", use: "Bojowy zastrzyk: +25% obrażeń przez 8 tur i zdjęcie strachu." },
  stim_bleedstop: { name: "Stymulant BleedStop", type: "consumable", size: [1, 1], value: 450, cures: ["krwawienie","mocne_krwawienie"], buff: "bleedStop", buffDuration: 15, rarity: "rare", tone: "bleedstop", use: "Zatrzymuje wszelkie krwawienie przez 15 tur." },
  saturn_cola: { name: "SaturnCola", type: "consumable", size: [1, 2], value: 110, buff: "saturnCola", buffDuration: 12, tone: "cola", use: "Napój bojowy: +10% celności i +15% szansy na cios krytyczny przez 12 tur." },
  decontam_kit: { name: "Pakiet dekontaminacyjny", type: "consumable", size: [1, 2], value: 130, cures: ["podraznienie", "szept"], tone: "virus", use: "Usuwa wirusa Szept z ciała oraz podrażnienia." },
  // Amunicja
  ammo9: { caliber: "9 mm", name: "Amunicja 9mm", type: "ammo", size: [1, 1], stack: 60, value: 6 },
  ammo12: { caliber: "12G", name: "Amunicja śrutowa 12G", type: "ammo", size: [1, 1], stack: 40, value: 10 },
  ammo556: { caliber: "5,56 mm", name: "Amunicja 5.56mm NATO", type: "ammo", size: [1, 1], stack: 60, value: 12 },
  ammo762: { caliber: "7,62 mm", name: "Amunicja 7.62mm Precyzyjna", type: "ammo", size: [1, 1], stack: 40, value: 18 },
  ammo_magnum: { caliber: ".44 Magnum", name: "Amunicja .44 Magnum", type: "ammo", size: [1, 1], stack: 36, value: 15 },
  ammo_plasma: { caliber: "plazma", name: "Ogniwa plazmowe", type: "ammo", size: [1, 1], stack: 30, value: 25, rarity: "rare" },
  ammo_rail: { caliber: "40 mm szynowe", name: "Pociski szynowe 40mm", type: "ammo", size: [1, 1], stack: 20, value: 60, rarity: "rare" },

  // Broń biała
  wrench: { name: "Klucz hydrauliczny", type: "weapon", caliber: "—", size: [1, 3], value: 40, dmg: [4, 8], acc: 0.9, category: "melee_long" },
  crowbar: { name: "Łom", type: "weapon", caliber: "—", size: [1, 3], value: 70, dmg: [5, 10], acc: 0.85, category: "melee_long" },
  combat_knife: { name: "Nóż bojowy Tanto", type: "weapon", caliber: "—", size: [1, 2], value: 90, dmg: [6, 12], acc: 0.92, category: "melee_short" },
  machete: { name: "Maczeta saperska", type: "weapon", caliber: "—", size: [1, 3], value: 140, dmg: [8, 15], acc: 0.85, category: "melee_long" },
  axe_fire: { name: "Topór ratowniczy", type: "weapon", caliber: "—", size: [2, 3], value: 210, dmg: [12, 20], acc: 0.8, category: "melee_long" },
  stun_baton: { name: "Pałka paraliżująca", type: "weapon", caliber: "—", size: [1, 2], value: 180, dmg: [7, 14], acc: 0.88, category: "melee_short" },

  // Broń palna i zaawansowana
  pistol: { name: "Pistolet P-9", type: "weapon", caliber: "9 mm", size: [2, 1], value: 250, sellMod: 0.55, dmg: [8, 14], acc: 0.8, ammo: "ammo9", category: "pistol" },
  revolver_magnum: { name: "Rewolwer Kolonialny .44", type: "weapon", caliber: ".44 Magnum", size: [2, 1], value: 380, dmg: [16, 26], acc: 0.78, ammo: "ammo_magnum", category: "pistol" },
  smg: { name: "Pistolet maszynowy Vex", type: "weapon", caliber: "9 mm", size: [3, 2], value: 600, dmg: [11, 17], acc: 0.72, ammo: "ammo9", rarity: "rare", category: "smg" },
  shotgun: { name: "Strzelba bojowa Striker", type: "weapon", caliber: "12G", size: [3, 1], value: 520, dmg: [18, 28], acc: 0.74, ammo: "ammo12", category: "shotgun" },
  rifle_assault: { name: "Karabin szturmowy ACR-K", type: "weapon", caliber: "5,56 mm", size: [3, 2], value: 780, dmg: [15, 23], acc: 0.82, ammo: "ammo556", rarity: "rare", category: "rifle" },
  sniper_dragoon: { name: "Karabin snajperski Dragoon", type: "weapon", caliber: "7,62 mm", size: [4, 1], value: 980, dmg: [28, 45], acc: 0.92, ammo: "ammo762", rarity: "rare", category: "sniper" },
  plasma_carbine: { name: "Karabinek plazmowy Nova-7", type: "weapon", caliber: "plazma", size: [3, 2], value: 1250, dmg: [22, 34], acc: 0.86, ammo: "ammo_plasma", rarity: "rare", category: "plasma" },

  // Pancerze i hełmy
  armor_damaged: { name: "Uszkodzony pancerz taktyczny", type: "armor", size: [3, 3], value: 150, def: 3 },
  armor_scout: { name: "Kombinezon zwiadowcy", type: "armor", size: [2, 3], value: 320, def: 4 },
  ax1: { name: "Akcelerator AX1", type: "mod", size: [1, 1], value: 350, tier: 1, dmgBonus: 0.10, ammoSave: 0.10, tint: "#4ade80", use: "Akcelerator AX1: +10% obrażeń broni palnej, 10% szansy, że strzał nie zużyje amunicji." },
  ax2: { name: "Akcelerator AX2", type: "mod", size: [1, 1], value: 900, tier: 2, dmgBonus: 0.20, ammoSave: 0.15, tint: "#38bdf8", rarity: "rare", use: "Akcelerator AX2: +20% obrażeń broni palnej, 15% szansy, że strzał nie zużyje amunicji." },
  ax3: { name: "Akcelerator AX3", type: "mod", size: [1, 1], value: 2000, tier: 3, dmgBonus: 0.30, ammoSave: 0.20, tint: "#c084fc", rarity: "rare", use: "Akcelerator AX3: +30% obrażeń broni palnej, 20% szansy, że strzał nie zużyje amunicji." },
  helmet_tactical: { name: "Hełm balistyczny", type: "helmet", size: [2, 2], value: 240, helmetStat: { critChance: 10 }, tint: "#f97316", use: "Hełm: +10% szansy na krytyka." },
  armor_vest: { name: "Kamizelka kompozytowa", type: "armor", size: [3, 3], value: 450, def: 6, rarity: "rare" },
  vest_kevlar: { name: "Kamizelka kevlarowa S-2", type: "armor", size: [2, 3], value: 550, def: 7, rarity: "rare" },
  armor_exo: { name: "Pancerz szturmowy Exo-Titan", type: "armor", size: [3, 3], value: 920, def: 9, rarity: "rare" },

  // Przedmioty wydobywcze i narzędzia specjalne
  mining_glove: { name: "Głębinowy Chwytak Plazmowy", type: "tool", size: [2, 1], value: 650, uses: 5, rarity: "rare" },
  ore_titanium: { name: "Czysta Ruda Tytana", type: "junk", size: [1, 1], stack: 5, value: 280, rarity: "rare" },
  helium3: { name: "Izotop Hel-3 (Kriogeniczny)", type: "junk", size: [1, 1], stack: 3, value: 450, rarity: "rare" },
  xenonite_crystal: { name: "Kryształ Xenonitu", type: "junk", size: [1, 1], stack: 2, value: 850, rarity: "rare" },

  gas_mask: { name: "Maska filtrująca", type: "tool", size: [2, 1], value: 260, rarity: "rare" },

  // Ultra-rzadkie kosztowności (Valuable / Quests)
  relic_old_earth: { name: "Starożytny Relikt Ziemi", type: "valuable", size: [2, 1], value: 1800, rarity: "rare" },
  quantum_core: { name: "Kwantowy Rdzeń Szyfrujący", type: "valuable", size: [1, 2], value: 2200, rarity: "rare" },
  gold_ingot: { name: "Sztabka Złota Kolonialnego", type: "valuable", size: [1, 1], stack: 3, value: 1500, rarity: "rare" },
  titan_diamond: { name: "Diament Krystaliczny Tytana", type: "valuable", size: [1, 1], value: 3000, rarity: "rare" },
  sapphire_tesla: { name: "Szafir Tesli", type: "valuable", size: [1, 1], value: 1300, rarity: "rare" },
  lunar_pearl: { name: "Perła Księżycowa", type: "valuable", size: [1, 1], value: 1100, rarity: "rare" },
  golden_chalice: { name: "Złoty Kielich Kolonistów", type: "valuable", size: [2, 2], value: 1900, rarity: "rare" },
  platinum_wire: { name: "Platynowy drut mikroprocesorowy", type: "valuable", size: [1, 1], stack: 2, value: 1000, rarity: "rare" },
  ancient_tablet: { name: "Kamienna tablica Ziemi", type: "valuable", size: [2, 2], value: 2500, rarity: "rare" },
  artifact_orb: { name: "Kula Artefaktu Wega", type: "valuable", size: [1, 1], value: 1700, rarity: "rare" },
  holo_portrait: { name: "Hologram rodzinny z Ziemi", type: "valuable", size: [1, 2], value: 800, rarity: "rare" },
  emerald_xenon: { name: "Szmaragd Xenonowy", type: "valuable", size: [1, 1], value: 1400, rarity: "rare" },
  pocket_watch: { name: "Kieszonkowy zegarek z Ziemi", type: "valuable", size: [1, 1], value: 1200, rarity: "rare" },
  meteor_iron: { name: "Meteoryt żelazny", type: "valuable", size: [2, 1], stack: 2, value: 950, rarity: "rare" },

  // Surowce i złom
  scrap: { name: "Złom", type: "junk", size: [1, 1], stack: 5, value: 15 },
  wires: { name: "Przewody", type: "junk", size: [1, 1], stack: 5, value: 20 },
  circuit: { name: "Układ scalony", type: "junk", size: [1, 1], stack: 3, value: 60 },
  fuel_cell: { name: "Ogniwo paliwowe", type: "junk", size: [2, 2], value: 140 },
  data_chip: { name: "Chip danych", type: "junk", size: [1, 1], value: 220, rarity: "rare" },
  titan_filter: { name: "Filtr atmosferyczny kopuły", type: "junk", size: [1, 2], stack: 2, value: 180 },
  resonance_module: { name: "Rezonansowy Moduł Sygnału", type: "junk", size: [2, 2], value: 1400, rarity: "rare" },
  titan_fusion_core: { name: "Rdzeń fuzyjny Tytana", type: "junk", size: [2, 2], value: 350, rarity: "rare" },

  // Dropy biologiczne (Kopuła Tytana)
  infected_tissue: { name: "Tkanka mózgowa zarażonego", type: "junk", size: [1, 1], stack: 5, value: 75 },
  toxic_bile: { name: "Fiolka żrącej żółci", type: "junk", size: [1, 1], stack: 4, value: 95 },
  infected_tendon: { name: "Zmutowane ścięgno biegacza", type: "junk", size: [1, 1], stack: 6, value: 60 },
  pathogen_clot: { name: "Skrzep patogenu Tytana", type: "junk", size: [1, 1], stack: 3, value: 160, rarity: "rare" },

  // Przedmioty fabularne
  manual: { name: "Instrukcja serwisowa", type: "quest", quest: true, size: [1, 1], value: 0, read: "repair" },
  part_injector: { name: "Wtryskiwacz plazmowy", type: "quest", quest: true, size: [1, 2], value: 0 },
  part_coil: { name: "Cewka zapłonowa", type: "quest", quest: true, size: [2, 1], value: 0 },
  part_gasket: { name: "Uszczelka komory", type: "quest", quest: true, size: [2, 1], value: 0 },
  titan_med_key: { name: "Karta dostępu do szpitala", type: "quest", quest: true, size: [1, 1], value: 0 },
  // === v43: nowe przedmioty i bronie wysokiego tieru ===
  nanite_serum: { name: "Serum nanitów", type: "consumable", size: [1, 1], value: 210, heal: 30, cures: ["krwawienie", "mocne_krwawienie", "podraznienie"], rarity: "rare", tone: "heal", use: "Nanoboty łatają tkankę: leczy 30 HP i zatrzymuje mocne krwawienie oraz podrażnienie." },
  adrenal_patch: { name: "Plaster adrenalinowy", type: "consumable", size: [1, 1], value: 140, buff: "adrenalina", buffDuration: 6, tone: "combat", use: "Przykleja się do skóry: +25% obrażeń przez 6 tur." },
  titan_ration: { name: "Koncentrat Tytana", type: "consumable", size: [1, 1], value: 65, buff: "sytosc", buffDuration: 10, tone: "food", use: "Gęsty posiłek z hydroponiki: pasywnie +15 HP co turę przez 10 tur." },
  antitoksyna: { name: "Antytoksyna Szeptu", type: "consumable", size: [1, 1], value: 180, heal: 10, cures: ["szept", "podraznienie"], tone: "virus", use: "Neutralizuje Szept w krwiobiegu i łagodzi podrażnienia. Leczy +10 HP." },
  bandaz_zbiorczy: { name: "Bandaż zbiorczy", type: "consumable", size: [1, 2], value: 90, heal: 20, cures: ["krwawienie", "mocne_krwawienie"], tone: "clamp", use: "Gruby opatrunek: +20 HP i zatrzymuje obydwa rodzaje krwawienia." },
  racja_wojskowa: { name: "Racja wojskowa", type: "consumable", size: [1, 1], value: 55, hunger: 45, thirst: 10, tone: "food", use: "Pełnowartościowy posiłek: uzupełnia głód (+45%) i trochę pragnienie (+10%)." },
  kompres_chlodzacy: { name: "Kompres chłodzący", type: "consumable", size: [1, 1], value: 40, heal: 5, cures: ["siniak", "podraznienie"], tone: "heal", use: "Chłodzi stłuczenia i podrażnienia. +5 HP." },
  shield_gel: { name: "Żel ochronny", type: "consumable", size: [1, 2], value: 95, cures: ["siniak", "podraznienie"], tone: "heal", use: "Chłodzi stłuczenia i podrażnienia. Nie leczy HP." },
  titan_plate: { name: "Płyta tytanowa", type: "armor", size: [3, 3], value: 1500, def: 10, rarity: "rare" },
  neural_chip: { name: "Neuroprocesor", type: "valuable", size: [1, 1], value: 700 },
  plasma_cannon: { name: "Działo plazmowe Helios", type: "weapon", caliber: "plazma", size: [4, 2], value: 2100, dmg: [36, 52], acc: 0.93, ammo: "ammo_plasma", rarity: "rare", category: "heavy" },
  rail_gauss: { name: "Karabin szynowy Caelum-X", type: "weapon", caliber: "7,62 mm", size: [4, 1], value: 2600, dmg: [48, 70], acc: 0.97, ammo: "ammo762", rarity: "rare", category: "heavy" },
  warden_blade: { name: "Ostrze Strażnika Sygnału", type: "weapon", caliber: "—", size: [1, 3], value: 1500, dmg: [44, 60], acc: 0.98, rarity: "rare", category: "melee_long", uses: 40, stunChance: 0.2, stunTurns: 2, desc: "Ostrze z nadajnika, bardzo celne. Każde trafienie ma 20% szansy ogłuszyć wroga na 2 tury. Wytrzymuje 40 zamachów." },
  void_blade: { name: "Ostrze Próżni Tytana", type: "weapon", caliber: "—", size: [1, 3], value: 2300, dmg: [30, 46], acc: 0.98, rarity: "rare", category: "melee_long" },
  // === v1.67.0: kontenery magazynowe ===
  // size = wymiar zewnętrzny (zajmuje miejsce w magazynie), container.inner = wnętrze [w,h].
  // Filtr: ids (lista przedmiotów) albo types (typy przedmiotów). Kontenery nie mieszczą się w kontenerach.
  medicine_case: { name: "Medicine Case", type: "container", size: [3, 3], value: 3000, price: 4500, container: { inner: [5, 6], label: "leki i medykamenty", ids: ["bandage", "tourniquet", "hemostatic", "ointment", "splint", "medkit", "morphine", "stim_adrenal", "stim_bleedstop", "decontam_kit", "nanite_serum", "adrenal_patch", "shield_gel"] } },
  weapon_case: { name: "Weapon Case", type: "container", size: [2, 4], value: 4000, price: 6000, container: { inner: [7, 6], label: "broń", types: ["weapon"] } },
  ammo_case: { name: "Ammo Case", type: "container", size: [2, 2], value: 800, container: { inner: [5, 5], label: "amunicja", types: ["ammo"] } },
  cardboard_box: { name: "Cardboard Box", type: "container", size: [3, 3], value: 300, container: { inner: [7, 7], label: "zwykłe przedmioty (junk, wartościowe, narzędzia)", types: ["junk", "valuable", "tool"] } },
  rifle_orbit: { name: "Karabin szturmowy Orbit", type: "weapon", caliber: "5,56 mm", size: [3, 2], value: 780, dmg: [14, 22], acc: 0.78, ammo: "ammo556", rarity: "rare", category: "rifle" },
  knife_throw: { name: "Nóż do rzucania", type: "weapon", caliber: "—", size: [1, 1], value: 60, dmg: [5, 9], acc: 0.85, category: "melee_short" },
  sledge_heavy: { name: "Młot kowalski", type: "weapon", caliber: "—", size: [2, 3], value: 230, dmg: [13, 19], acc: 0.7, category: "melee_long" },
  helmet_night: { name: "Hełm nocny z noktowizorem", type: "helmet", size: [2, 2], value: 380, helmetStat: { dodgeChance: 8 }, tint: "#38bdf8", use: "Hełm: +8% szansy na unik (cios wroga może zniknąć).", rarity: "rare" },
  armor_light_mesh: { name: "Lekka kolczuga", type: "armor", size: [2, 2], value: 130, def: 2 },
  vest_civil: { name: "Kamizelka Cywilna", type: "armor", size: [2, 2], value: 170, def: 2 },
  plate_heavy: { name: "Płyta ciężka Titan", type: "armor", size: [3, 3], value: 900, def: 9, rarity: "rare" },
  multitool: { name: "Multitool wielofunkcyjny", type: "tool", size: [1, 1], value: 85, uses: 8 },
  geiger: { name: "Licznik Geigera", type: "tool", size: [1, 1], value: 210 },
  lockpick_set: { name: "Zestaw wytrychów", type: "tool", size: [1, 1], value: 140, uses: 6 },
  diagnostic_scanner: { name: "Skaner diagnostyczny", type: "tool", size: [1, 2], value: 320 },
  mining_drill: { name: "Wiertarka górnicza", type: "tool", size: [2, 2], value: 480, uses: 10, rarity: "rare" },
  hack_deck: { name: "Deck hakerski", type: "tool", size: [2, 1], value: 720, uses: 6, rarity: "rare" },
  flashlight_uv: { name: "Latarka UV", type: "tool", size: [1, 1], value: 60 },
  ancient_coin: { name: "Starożytna moneta", type: "valuable", size: [1, 1], value: 300 },
  ruby_shard: { name: "Odłamek rubinu", type: "valuable", size: [1, 1], value: 480, rarity: "rare" },
  diamond_ring: { name: "Pierścień z diamentem", type: "valuable", size: [1, 1], value: 1600, rarity: "rare" },
  broken_drone: { name: "Uszkodzony dron", type: "junk", size: [2, 2], value: 120 },
  old_phone: { name: "Stary telefon", type: "junk", size: [1, 1], value: 45 },
  card_dome: { name: "Karta dostępu: Kopuła Tytana", type: "tool", size: [1, 1], value: 900, keyFor: "dome", rarity: "rare", use: "Otwiera zamknięte pomieszczenie w Kopule Tytana. Karta znika po otwarciu." },
  card_vega: { name: "Karta dostępu: Wega-7", type: "tool", size: [1, 1], value: 900, keyFor: "vega", rarity: "rare", use: "Otwiera zamknięte pomieszczenie na Wedze-7. Karta znika po otwarciu." },
  card_helix: { name: "Karta dostępu: Fabryka Helix", type: "tool", size: [1, 1], value: 900, keyFor: "helix", rarity: "rare", use: "Otwiera zamknięte pomieszczenie w Ruinach Helix. Karta znika po otwarciu." },
  access_code: { name: "Kod dostępu", type: "valuable", size: [1, 1], value: 1500, rarity: "rare" },
  rail_cannon: { name: "Działo szynowe Ares", type: "weapon", caliber: "40 mm szynowe", size: [4, 2], value: 4200, dmg: [38, 55], acc: 0.86, ammo: "ammo_rail", category: "heavy", rarity: "rare" },
  armor_singularity: { name: "Pancerz Osobliwości", type: "armor", size: [3, 3], value: 4500, def: 12, rarity: "rare" },
  doc_skill: { name: "Dokumentacja umiejętności", type: "consumable", size: [1, 1], value: 2500, skillDoc: 3, rarity: "rare", tone: "heal", use: "Po przeczytaniu dodaje 3 pełne poziomy losowej umiejętności, która nie jest jeszcze na maksimum." },
  ammo_crate: { name: "Skrzynia z amunicją", type: "consumable", size: [2, 2], value: 320, unpackAmmo: true, tone: "heal", use: "Otwierasz skrzynię: w środku trzy różne rodzaje amunicji (60–100% pełnego stosu)." },
  pm_034x: { tint: "#22c55e", name: "Magazyn Przenośny PM-034X", type: "backpack", size: [3, 3], value: 533, bagRows: 8, use: "Założony w slocie Plecak: zestaw na rajd rośnie do 8 wierszy." },
  pm_g33: { tint: "#3b82f6", name: "Powiększony magazyn przenośny PM-G33", type: "backpack", size: [3, 3], value: 966, bagRows: 10, use: "Założony w slocie Plecak: zestaw na rajd rośnie do 10 wierszy." },
  pm_military_x23: { tint: "#a855f7", name: "Militarny magazyn przenośny PM-MILITARY_X23", type: "backpack", size: [3, 3], value: 1800, bagRows: 12, rarity: "rare", use: "Założony w slocie Plecak: zestaw na rajd rośnie do 12 wierszy." },
  helmet_recon: { name: "Hełm zwiadowcy", type: "helmet", size: [2, 2], value: 900, helmetStat: { dodgeChance: 12 }, tint: "#a855f7", rarity: "rare", use: "Hełm: +12% szansy na unik (cios wroga może zniknąć)." },
  helmet_ammo: { name: "Hełm oszczędnego strzelca", type: "helmet", size: [2, 2], value: 900, helmetStat: { ammoSaveChance: 10 }, tint: "#22c55e", rarity: "rare", use: "Hełm: +10% szansy, że strzał nie zużyje amunicji." },
  helmet_heavy: { name: "Hełm ciężki", type: "helmet", size: [2, 2], value: 1100, def: 7, tint: "#eab308", rarity: "rare", use: "Hełm ciężki: pancerz +7." },
  helmet_sniper: { name: "Hełm snajperski", type: "helmet", size: [2, 2], value: 1100, helmetStat: { critChance: 14 }, tint: "#ef4444", rarity: "rare", use: "Hełm: +14% szansy na krytyka." },
};

// === SEKCJA: ZESTAWY STARTOWE ===
const KITS = {
  "Lekki Frachtowiec": [
    ["wrench", 1],
    ["ration", 3],
    ["bandage", 2],
    ["ointment", 1],
    ["medkit", 1],
  ],
  "Myśliwiec Zwiadowczy": [
    ["pistol", 1],
    ["ammo9", 12],
    ["armor_damaged", 1],
    ["tourniquet", 1],
    ["saturn_cola", 1],
  ],
};

// === SEKCJA: RECEPTURY MODUŁÓW ===
const RECIPES = [
  { id: "r_glove", module: "Crafting", minLevel: 1, name: "Głębinowy Chwytak Plazmowy (Rękawica)", in: [["scrap", 3], ["wires", 2], ["fuel_cell", 1]], out: ["mining_glove", 1] },
  { id: "r_ammo", module: "Crafting", minLevel: 1, name: "Amunicja 9mm x8", in: [["scrap", 2], ["wires", 1]], out: ["ammo9", 8] },
  { id: "r_ammo12", module: "Crafting", minLevel: 1, name: "Amunicja śrutowa 12G x6", in: [["scrap", 2], ["wires", 1]], out: ["ammo12", 6] },
  { id: "r_ammo556", module: "Crafting", minLevel: 2, name: "Amunicja 5.56mm x10", in: [["scrap", 3], ["wires", 2], ["circuit", 1]], out: ["ammo556", 10] },
  { id: "r_knife", module: "Crafting", minLevel: 1, name: "Nóż bojowy Tanto", in: [["scrap", 3], ["cloth", 2]], out: ["combat_knife", 1] },
  { id: "r_splint", module: "Crafting", minLevel: 1, name: "Szyna usztywniająca", in: [["scrap", 2], ["cloth", 2]], out: ["splint", 1] },
  { id: "r_shotgun", module: "Crafting", minLevel: 2, name: "Strzelba bojowa Striker", in: [["scrap", 8], ["wires", 3], ["circuit", 1]], out: ["shotgun", 1] },
  { id: "r_vest", module: "Crafting", minLevel: 2, name: "Kamizelka kompozytowa", in: [["armor_damaged", 1], ["scrap", 4], ["circuit", 1]], out: ["armor_vest", 1] },
  { id: "r_smg", module: "Crafting", minLevel: 3, name: "Pistolet maszynowy Vex", in: [["pistol", 1], ["scrap", 6], ["circuit", 2]], out: ["smg", 1] },
  { id: "r_bandage", module: "Medstation", minLevel: 1, name: "Bandaż", in: [["cloth", 2]], out: ["bandage", 1] },
  { id: "r_tourniquet", module: "Medstation", minLevel: 1, name: "Bandaż uciskowy", in: [["cloth", 3], ["wires", 1]], out: ["tourniquet", 1] },
  { id: "r_ointment", module: "Medstation", minLevel: 1, name: "Maść regeneracyjna", in: [["ration", 1], ["cloth", 1]], out: ["ointment", 1] },
  { id: "r_hemostatic", module: "Medstation", minLevel: 1, name: "Opatrunek hemostatyczny", in: [["cloth", 3], ["bandage", 1]], out: ["hemostatic", 1] },
  { id: "r_medkit", module: "Medstation", minLevel: 1, name: "Apteczka", in: [["bandage", 2], ["circuit", 1]], out: ["medkit", 1] },
  { id: "r_stim", module: "Medstation", minLevel: 2, name: "Stymulator bojowy Adrenal-X", in: [["morphine", 1], ["fuel_cell", 1], ["pathogen_clot", 1]], out: ["stim_adrenal", 1] },
  { id: "r_stim_bleedstop", module: "Medstation", minLevel: 2, name: "Stymulant BleedStop", in: [["hemostatic", 1], ["fuel_cell", 1]], out: ["stim_bleedstop", 1] },
  { id: "r_titan_plate", module: "Crafting", minLevel: 3, name: "Płyta tytanowa", in: [["armor_vest", 1], ["ore_titanium", 3], ["circuit", 2]], out: ["titan_plate", 1] },
  { id: "r_plasma_cannon", module: "Crafting", minLevel: 3, name: "Działo plazmowe Helios", in: [["plasma_carbine", 1], ["xenonite_crystal", 2], ["circuit", 4], ["fuel_cell", 2]], out: ["plasma_cannon", 1] },
  { id: "r_rail_gauss", module: "Crafting", minLevel: 3, name: "Karabin szynowy Caelum-X", in: [["sniper_dragoon", 1], ["platinum_wire", 3], ["titan_filter", 1]], out: ["rail_gauss", 1] },
  { id: "r_void_blade", module: "Crafting", minLevel: 3, name: "Ostrze Próżni Tytana", in: [["combat_knife", 1], ["titan_diamond", 2], ["gold_ingot", 1]], out: ["void_blade", 1] },
  { id: "r_multitool", module: "Crafting", minLevel: 1, name: "Multitool wielofunkcyjny", in: [["scrap", 3], ["wires", 3], ["circuit", 1]], out: ["multitool", 1] },
  { id: "r_sledge", module: "Crafting", minLevel: 1, name: "Młot kowalski", in: [["scrap", 6], ["cloth", 2]], out: ["sledge_heavy", 1] },
  { id: "r_drill", module: "Crafting", minLevel: 2, name: "Wiertarka górnicza", in: [["fuel_cell", 1], ["scrap", 4], ["circuit", 2]], out: ["mining_drill", 1] },
  { id: "r_scanner", module: "Crafting", minLevel: 2, name: "Skaner diagnostyczny", in: [["circuit", 2], ["wires", 2], ["scrap", 2]], out: ["diagnostic_scanner", 1] },
  { id: "r_plate", module: "Crafting", minLevel: 3, name: "Płyta ciężka Titan", in: [["armor_vest", 1], ["scrap", 6], ["circuit", 2]], out: ["plate_heavy", 1] },
  { id: "r_hack", module: "Crafting", minLevel: 3, name: "Deck hakerski", in: [["neural_chip", 1], ["circuit", 3], ["wires", 2]], out: ["hack_deck", 1] },
  { id: "r_rifle_orbit", module: "Crafting", minLevel: 3, name: "Karabin szturmowy Orbit", in: [["smg", 1], ["scrap", 6], ["circuit", 3]], out: ["rifle_orbit", 1] },
  { id: "r_pm_military", module: "Crafting", minLevel: 3, name: "Militarny magazyn PM-MILITARY_X23", in: [["pm_g33", 2], ["scrap", 8], ["titan_diamond", 1], ["golden_chalice", 1]], out: ["pm_military_x23", 1] },
];

if (typeof window !== "undefined") {
  window.ITEMS = ITEMS;
  window.KITS = KITS;
  window.RECIPES = RECIPES;
}
if (typeof globalThis !== "undefined") {
  globalThis.ITEMS = ITEMS;
  globalThis.KITS = KITS;
  globalThis.RECIPES = RECIPES;
}

// === v1.65.0: kategorie broni ===
// Każda broń (type: "weapon") ma pole category wskazujące na jeden wpis z WEAPON_CATEGORIES.
// Kategorie służą do grupowania i opisu; kolory nie są jeszcze z nich wyprowadzane.
const WEAPON_CATEGORIES = {
  melee_short: { name: "Broń biała krótka", desc: "Ostrza i pałki do 2 pól długości." },
  melee_long:  { name: "Broń biała długa",  desc: "Łomy, maczety, topory i ostrza do 3 pól długości." },
  pistol:      { name: "Pistolet",          desc: "Broń palna jednoręczna." },
  smg:         { name: "Pistolet maszynowy", desc: "Szybkostrzelna broń palna na pistoletowy nabój." },
  shotgun:     { name: "Strzelba",          desc: "Duże obrażenia na krótki dystans, amunicja 12." },
  rifle:       { name: "Karabin szturmowy", desc: "Uniwersalna broń palna na średni dystans." },
  sniper:      { name: "Karabin snajperski", desc: "Precyzyjna broń palna na duży dystans." },
  plasma:      { name: "Broń plazmowa",     desc: "Broń energetyczna na amunicję plazmową." },
  heavy:       { name: "Broń ciężka",       desc: "Ciężkie działa i karabiny szynowe, zajmują dużo miejsca." },
  void:        { name: "Broń próżniowa",    desc: "Ostrza z energii Próżni." },
};

// Zwraca kategorię broni albo null dla przedmiotów innych niż broń.
function getWeaponCategory(itemId) {
  const it = ITEMS[itemId];
  if (!it || it.type !== "weapon" || !it.category) return null;
  return WEAPON_CATEGORIES[it.category] || null;
}

// Treść dokumentów (zakładka Dokumentacja w hubie). Klucz = docId z przedmiotu.
const DOCUMENTS = {
  odstepy: {
  "title": "Sprawdzić odstępy",
  "subtitle": "Ecru • kalka raportu Heleny Brzozy",
  "body": [
    "Ksawery, prosiłeś o nazwiska ludzi, którzy zachorowali na porannej zmianie w Helix. Wysyłam listę obecności. Dopisałam się na końcu. Wszystkich zbadano dwukrotnie. Rubryka „zakażeni” została pusta.",
    "O szóstej chłopak od pras przyniósł do portierni martwego szeptoszczura. Miał na łapie aluminiową obrączkę. Weterynarz zszedł w samych skarpetkach. Kiedy zobaczył numer, kazał mi zamknąć bramę.",
    "Znałam ten numer. Przez pół roku przepisywałam karty zwierząt, którym podawano kolejne wersje leku. Co osiem godzin wpisywałam temperaturę. Ostatniego dnia kazali nam oddać zeszyty i wrócić na linię kapsuł.",
    "W południe przywieźli taśmę z Neptuna. Na pudełku ktoś napisał „Sprawdzić odstępy”. Włączyłam zapis. Po trzecim sygnale odezwał się nasz weterynarz. Prosił o otwarcie bramy dla transportu z oddziału prób.",
    "Pokazałam mu kartę przewozu. Według niej transport wyjechał o szóstej. Wtedy siedział obok mnie w portierni. Na pytanie, kiedy nagrał tę prośbę, odpowiedział, że rok temu.",
    "Sprawdziłam odstępy. Ten sam zapis wracał co osiem godzin, przez jedenaście dni po zamknięciu oddziału. Nie wiem, co wtedy wyjeżdżało. Na odwrocie masz numery obrączek zebranych w zagrodach pod Ecru.",
    "Helena Brzoza • Dopisek na kalce. Oryginał oddałam Kantorowi. Gdyby zapytał, tę kopię spaliłam."
]
},
  nosna: {
  "title": "Po trzecim sygnale",
  "subtitle": "Przekaźnik Neptuna • taśma dyżurna 04",
  "body": [
    "02.11 • Wega-7 otwiera kanał ratunkowy. Trzy krótkie sygnały, potem mężczyzna prosi o otwarcie bramy dla transportu z oddziału prób. Pytam o numer śluzy. Cisza.",
    "02.14 • Technik rozpoznaje głos weterynarza z Helix na Tau Ceti e. Pracowali razem, zanim przenieśli go na Neptuna. Mówi, że w tle słychać prasę do kapsuł. Co czwarty obrót pękała im zawleczka.",
    "02.26 • Przeszukuję archiwum po numerze transportu. Jedenaście dni zgłoszeń. Przy każdym ten sam człowiek mówi „proszę otworzyć”, potem kaszle i przeprasza. Za każdym razem ktoś po drugiej stronie zatwierdza przejazd.",
    "02.40 • Na trzeciej taśmie słyszę w tle dziewczynę. Pyta, co wpisać w rubryce „wynik próby”. Mężczyzna odpowiada, żeby zostawiła wolne miejsce. Za czwartym razem już wiem, kiedy się odezwie.",
    "02.53 • Sprawdziłam nagłówek. Wega-7 przekazała nam kopię starego archiwum po awarii. Dyżurny chce skasować powtórki. Przecież potwierdzenia przejazdu mają różne numery.",
    "03.06 • Wysyłam Helenie Brzozie pełny zapis. Na pudełku piszę „Sprawdzić odstępy”. Heleno, liczyłam od pierwszego tonu do pierwszego tonu. Zobacz, czy te godziny pasują do waszych kart."
]
},
  projekt_most: {
  "title": "DOKUMENTACJA PROJEKT: MOST",
  "subtitle": "Architektura i Inżynieria Wrót (Projekt: Most Sol–Wega), 2278",
  "body": [
    "Rok 2278. Ludzkość po raz pierwszy osiągnęła prędkości przelotowe rzędu 40–60% prędkości światła. Napędy kwantowe, testowane na sondach i wahadłowcach, skróciły loty między planetami z dekad do miesięcy. Dzięki temu można było prowadzić znacznie więcej testów w kosmosie: ustawiać przekaźniki na orbitach, sprawdzać stabilność napędów w polach grawitacyjnych gwiazd i badać środowisko pasa planetoid bez czekania kilku lat na wynik.",
    "Choć prędkości były imponujące, odległości między układami pozostawały ogromne. Wega leżała wiele lat świetlnych od Słońca, a najkrótszy lot w jedną stronę wciąż zajmował całe miesiące. Inżynierowie od początku wiedzieli, że bez skrótu w przestrzeni nie da się prowadzić regularnej żeglugi. Odpowiedzią miał być projekt Most.",
    "1. Synteza i Ujarzmienie Materii Egzotycznej. Kluczem do stworzenia bezpiecznego tunelu było odejście od próby „rozrywania” przestrzeni na rzecz jej kontrolowanego zaginania. Naukowcy opanowali przemysłową produkcję tzw. stabilnego kondensatu Casimira – syntetycznej materii o ujemnej gęstości energii. Dzięki zamknięciu jej w polach magnetyczno-grawitacyjnych uzyskano materiał, który zamiast przyciągać, generuje precyzyjnie skalibrowane odpychanie grawitacyjne. Pozwoliło to utrzymać gardziel tunelu otwartą bez generowania fal pływowych, które mogłyby zaburzyć orbity planet w Układzie Słonecznym lub wokół Wegi.",
    "2. Ekstrakcja i Ekspansja Sferyczna. Proces inicjacji rozpoczął się w punkcie libracyjnym (L4 lub L5), z dala od studni grawitacyjnych planet, aby zminimalizować zakłócenia. Akceleratory kwantowe wyizolowały naturalną mikrofluktuację z piany kwantowej, a następnie wstrzyknęły w nią kondensat egzotyczny. Zamiast gwałtownej eksplozji pierścienie emiterów pola stopniowo „rozdmuchały” tunel przez kilka miesięcy, tworząc stabilną, trójwymiarową sferę o średnicy kilku kilometrów.",
    "3. Zero-Interferencyjna Brama (Neutralizacja Promieniowania). W klasycznej teorii tunel działa jak akcelerator, zamieniając zwykłe światło w zabójcze promieniowanie gamma. W tej technologii problem rozwiązano za pomocą buforów fazowych umieszczonych na obwodzie pierścieni stabilizujących. Zewnętrzna powłoka wrót działa jak filtr optyczno-grawitacyjny: wygasza i rozprasza wysokoenergetyczne fotony oraz cząstki wiatru słonecznego z obu gwiazd (Słońca i znacznie gorętszej, jaśniejszej Wegi), zanim te zdążą wpaść do gardzieli. Dzięki temu po obu stronach nie dochodzi do „wycieku” promieniowania, a warunki w obu układach pozostają całkowicie nienaruszone.",
    "4. Tranzyt Kotwicy (Faza Rozstawienia). Ponieważ tunel nie pozwala na natychmiastową teleportację bez uprzedniego połączenia obu końców, jeden wylot wrót pozostał zakotwiczony w Układzie Słonecznym, podczas gdy drugi, zamknięty w mobilnej klatce stabilizującej, został wysłany w stronę Wegi przez zautomatyzowaną flotę napędzaną silnikami fuzyjnymi i antymaterią. Lot trwał kilkadziesiąt lat z prędkością bliską światła. W momencie osiągnięcia docelowej orbity w systemie Wegi mobilna klatka rozwinęła pełną strukturę pierścieni, synchronizując oba końce.",
    "5. Wyrównanie Czasowe (Synchronizacja Relatywistyczna). Podróż wylotu do Wegi z prędkością bliską światła wywołała dylatację czasu: wylot w systemie Wegi był „młodszy” od ziemskiego o kilka lat. Aby uniknąć paradoksów czasowych, inżynierowie zastosowali procedurę korekty metrycznej. Po zakotwiczeniu wrót u celu przez kilka lat celowo utrzymywano ziemski koniec w silnym, sztucznie generowanym polu grawitacyjnym, spowalniając jego lokalny czas, aż oba końce idealnie się zsynchronizowały. Od tego momentu przelot z Ziemi do Wegi odbywa się w czasie rzeczywistym, bez przesunięć w przyszłość czy przeszłość.",
    "Jak to wygląda w praktyce (perspektywa obserwatora). Wrota nie są „dziurą”, lecz monumentalną, orbitalną megastrukturą złożoną z trzech koncentrycznych, powoli obracających się pierścieni z nadprzewodników i generatorów pola. W ich centrum unosi się idealnie gładka, cicha sfera o średnicy kilkuset metrów (lub kilku kilometrów, zależnie od skali statków). Przez nią, bez żadnych zniekształceń czy błysków, widać bezpośrednio błękitne światło Wegi i jej pas asteroid. Statki po prostu wlatują w sferę z prędkością manewrową, jakby przepływały przez niewidzialną taflę wody."
  ]
},
  kronika_ekspansji: {
    "title": "KRONIKA EKSPANSJI: OD PODBICIA WEGI IV DO UPADKU",
    "subtitle": "Kronika operacji na Wedze IV, 2278–2343",
    "body": [
      "## I. Przez cztery dekady",
      "Przez cztery dekady Wega IV była dla ludzkości wyłącznie surowcowym punktem na mapie. Temperatura powierzchni nie wzrastała powyżej -166°C. Metale kruszyły się jak szkło, pompy hydrauliczne pękały po kilku godzinach pracy, a każda awaria ogrzewania oznaczała śmierć całej załogi w ciągu doby. Pierwsze bazy naziemne zamykano jedna po drugiej, zanim zdążono je obsadzić na stałe.",
      "Rozwiązaniem stało się zejście pod ziemię, w pobliże ciepłego, aktywnego geologicznie jądra planety. Geolodzy z Wrót wskazali kilka miejsc, w których sejsmika pokazywała gorące kieszenie magmy pod warstwą metanowego lodu. Wybrano jedno z nich i nadano mu nazwę kodową: Głęboki Odwiert.",
      "## II. Operacja „Głęboki Odwiert” (2318)",
      "Aby przebić wielokilometrową skorupę zmrożonych skał i metanowego lodu, użyto zakazanej broni z czasów Wielkiej Wojny z 2105 roku: orbitalnych dział termolaserowych klasy „Shiva”. Była to technologia budząca powszechny strach. Pojedynczy strzał z takiej platformy na pełnej mocy zamienił w 2105 roku cały Półwysep Indyjski w szklany krater, kończąc konflikt jednym naciśnięciem spustu. Po wojnie traktaty zakazały ich użycia nad zamieszkanymi światami, a działa wycofano na orbity bez załogi i na długo o nich zapomniano.",
      "Na orbicie Wegi IV działa zyskały nowe przeznaczenie. Ich skupione wiązki odparowały kilometry wiecznej zmarzliny, wypalając w skorupie sieć potężnych pieczar i szybów. Pierwsze pomiary wykazały, że na dnie najgłębszego szybu panuje temperatura 340°C, co pozwoliło uruchomić reaktory geotermalne.",
      "Zanim na planecie stanął pierwszy człowiek, na dno kraterów zrzucono czterysta tonowe autonomiczne kolosy inżynieryjne. Te kroczące maszyny w ciągu kilkunastu miesięcy uszczelniły jaskinie, rozstawiły reaktory geotermalne i wzniosły hermetyczne moduły dla pierwszego kontyngentu naukowców. Osada przyjęła nazwę roboczą „Głębokie Wrota”; po dwóch latach zmieniono ją na Wega-7.",
      "Pierwszy kontyngent liczył dwieście dwanaście osób. Po roku zostało sto osiemdziesiąt dziewięć. Raporty z tamtego okresu mówią o „zimie w tunelach” i o załogach, które nie chciały wychodzić na powierzchnię nawet podczas przerw w pracy.",
      "## III. Znalezisko z Głębin (2331)",
      "W trzynastym roku funkcjonowania podziemnych kompleksów wiertła natrafiły głęboko pod linią odwiertów na kieszeń prastarego lodu. Wewnątrz odkryto uśpione od milionów lat mikroorganizmy: gigantyczny, nieznany nauce paleowirus sklasyfikowany jako Vega-4X. Przetrwał bez żywicieli, prawdopodobnie dzięki panspermii. Jego kapsydy musiały dotrzeć na Wegę IV wewnątrz mikroskopijnych meteorytów, które wbiły się w lodową skorupę z ogromną prędkością, tworząc izolowane mikroklimaty.",
      "Po rozmrożeniu w laboratoriach patogen wykazał niezwykłą agresję biologiczną. Wirus błyskawicznie infekował, rozrywał i niszczył każdą inną formę żywej materii: od ziemskich bakterii i konkurencyjnych wirusów po ludzkie komórki nowotworowe. Zespoły medyczne uznały, że po modyfikacji Vega-4X stanie się uniwersalnym, samoreplikującym się lekiem na raka i wszelkie choroby zakaźne. Pierwsze testy na hodowlach dały wyniki, które zarząd uznał za „zbyt dobre, by je odkładać”.",
      "Do laboratorium w Genewie wysłano przez Wrota trzy próbki. W zachowanej kopii manifestu widnieją dwa numery kontenerów. Trzeci dopisano ręcznie. Brakuje strony z podpisami osób zatwierdzających odprawę.",
      "## IV. Transport na Ziemię i początek Plagi (2343)",
      "Po dotarciu transportu na Ziemię doszło do rozszczelnienia. Komisja opisała warunki, w których patogen się uaktywnił. Nie udało się odtworzyć pełnego przebiegu odprawy.",
      "Szok termiczno-biologiczny. Na Wedze IV wirus przechowywano w temperaturze bliskiej -150°C, co utrzymywało jego strukturę białkową w stanie uśpienia. Gdy w genewskim laboratorium jeden z kontenerów rozszczelnił się podczas transferu, kontakt z temperaturą ludzkiego ciała (36,6°C) i bogatą w tlen atmosferą wybudził Vega-4X. Wirus wszedł w fazę hiper-mutacji, w kilka sekund tworząc wariant przenoszony drogą kropelkową, który błyskawicznie rozprzestrzenił się przez system wentylacji laboratorium.",
      "Zmiany w organizmie gospodarza. W ciepłym ludzkim organizmie patogen szybko przestał niszczyć komórki, ponieważ śmierć nosiciela odcinała mu możliwość replikacji. Zamiast tego Vega-4X zaczął działać jak agresywny wektor genetyczny. Wbudowywał swoje sekwencje bezpośrednio w ludzkie DNA, wyłączał blokady mięśniowe, podnosił poziom adrenaliny i przyspieszał regenerację tkanek. Zakażeni zyskiwali nadludzką siłę i odporność na ból.",
      "Mieszkańcy kolonii nazwali chorobę Szeptem, bo pierwszym objawem były ciche, powtarzające się głosy w głowie, zanim zakażony zaczynał się zmieniać. Oficjalnie pozostała nazwa Vega-4X, ale w raportach z Ziemi nikt jej nie używał.",
      "## V. O losie zakażonego",
      "O losie zakażonego decydowały dwa czynniki: miano wirusa (dawka) oraz tempo reakcji układu odpornościowego.",
      "Gwałtowna infekcja. Osoby, które wchłonęły ogromną dawkę patogenu naraz (pracownicy laboratoriów, mieszkańcy pierwszych stref skażenia), doznawały burzy cytokinowej i nieodwracalnego uszkodzenia płata czołowego. Wirus wypalał ich wyższe funkcje poznawcze, zostawiając jedynie najpierwotniejsze instynkty pnia mózgu: głód, ślepą agresję i przymus gryzienia lub drapania w celu przekazania patogenu. Tak powstawały bezmyślne, krwiożercze bestie, które dziś nazywa się zakażonymi.",
      "Powolna mutacja. U ludzi wystawionych na śladowe ilości zmutowanego wirusa proces trwał tygodniami. Układ odpornościowy spowolnił replikację na tyle, że kora mózgowa nie uległa zniszczeniu, lecz przystosowała się do nowej chemii mózgu. Tacy osobnicy zachowali wspomnienia, logikę i umiejętność używania broni, lecz ich empatię całkowicie wyłączyła wirusowa przebudowa neuroprzekaźników. Stali się zimnymi, wyrachowanymi drapieżnikami, wykorzystującymi ludzki spryt do polowań i dowodzenia stadami prymitywniejszych zakażonych.",
      "Raport z 2343 roku zaznacza, że pierwsze przypadki „inteligentnych” zakażonych wykryto dopiero trzy tygodnie po rozszczelnieniu kontenera. Do tego czasu epidemię uważano za zwykłą grypę kriogeniczną.",
      "## VI. Zamknięcie Wrót",
      "Gdy stało się jasne, że patogen rozprzestrzenia się szybciej, niż reagują służby, rząd Sol zdecydował o zamknięciu Wrót. Pierwszy rozkaz objął wszystkie statki w przelocie. Kolejne ogłoszono dla miast, a kwarantanny stawiano grodziami, zanim zdążono ewakuować ludność. Ostatni transport z Wegi przybył dwa dni przed decyzją i to on przywiózł na Ziemię drugi kontener zapasowy.",
      "Na Wedze IV kontakt z Ziemią urwał się. Stacja Wega-7 wysłała jeszcze trzy sygnały, a potem zapadła cisza.",
      "## VII. Uwaga dla każdej przyszłej ekipy",
      "Dokumentacja przewozowa z Genewy zaginęła, a laboratorium zamknięto grodziami w pierwszych godzinach fali. Jedyny zapis, który przetrwał, to kod dostępu do sektora izolacji. Ukryto go w tym raporcie tak, by odczytał go tylko ten, kto przeczyta go uważnie. Kod składa się z siedmiu znaków, a jego części są rozsiane po całym tekście."
    ]
  },
  chor_dziennik: {
    "title": "Do usłyszenia w szumie",
    "subtitle": "Od: Ksawery Morak, Dyrygent Szumu. Do: Helena Brzoza, Kantor Chóru. Wewnętrzne.",
    "body": [
      "Heleno,",
      "Dostałem twój meldunek z Ecru. Jeśli weterynarz potwierdzi numery obrączek, nakaż zamknąć zagrody. Ludzie w kaplicy słyszeli już, że cała poranna zmiana zachorowała. Odczytaj im wyniki badań, zanim zaczną wyciągać robotników z domów.",
      "Kazałem przepisać pieśni od nowa. Stare mają za dużo słów, a słowa się wysłuchuje, zwłaszcza jeśli ktoś szepcze w nich po swojemu. Szum ma być równy i gęsty, bez melodii, którą da się zapamiętać i nucić po drodze. Wyznawcy chcą refrenu. Nie dawaj im refrenu.",
      "Wiesz, że Chór jest tu dłużej niż cokolwiek innego. Od pierwszej nocy, kiedy ludzie zaczęli słyszeć szept, ktoś już śpiewał, żeby go zagłuszyć. Nie wiem, kto to zaczął i nie zamierzam się dowiadywać. Ważne, że ci, którzy umieją śpiewać głośniej, przeżyli. Dlatego nie pozwalam młodszym wyznawcom wychodzić po zmierzchu bez pieśni w ustach. Nikt, kto nuci, nie zniknął jeszcze w nocy.",
      "Przy bramie postaw dwóch Śpiewaków. Niech zapisują nazwiska tych, którzy opuszczają nabożeństwa. Od jutra w kuchni wydajemy racje według tej listy. Nie rób wyjątków, nawet dla rodzin ludzi z Helix.",
      "Pytają mnie też, skąd przyszliśmy. Mówię, że z ruin. To prawda, choć wolałbym, żeby nikt nie pytał dalej.",
      "Spal to, jak przeczytasz. Jeśli zostanie, niech zostanie tylko część o pieśniach.",
      "— Ksawery"
    ]
  },
};
