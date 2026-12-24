// === SEKCJA: WROGOWIE ===
const ENEMIES = {
 unit48_9:{"name": "Zakażony tur bazaltowy", "strain": "furia", "hp": 76, "dmg": [11, 15], "acc": 0.76, "xp": 38, "loot": "zombie", "rolls": 2, "verb": "atakuje", "cue48": 9},
 unit48_8:{"name": "Zakażony ryś Helix", "strain": "pustka", "hp": 42, "dmg": [8, 12], "acc": 0.76, "xp": 21, "loot": "zombie", "rolls": 2, "verb": "atakuje", "cue48": 8},
 unit48_7:{"name": "Zakażony skoczek Ecru", "strain": "furia", "hp": 24, "dmg": [4, 8], "acc": 0.76, "xp": 12, "loot": "zombie", "rolls": 2, "verb": "atakuje", "cue48": 7},
 unit48_6:{"name": "Dezerter ochrony", "strain": "human", "hp": 58, "dmg": [5, 9], "acc": 0.76, "xp": 29, "loot": "raider", "rolls": 2, "verb": "strzela", "cue48": 6},
 unit48_5:{"name": "Strzelec konwoju", "strain": "human", "hp": 72, "dmg": [10, 14], "acc": 0.76, "xp": 36, "loot": "raider", "rolls": 2, "verb": "strzela", "cue48": 5},
 unit48_4:{"name": "Wolny ocalały", "strain": "human", "hp": 63, "dmg": [6, 10], "acc": 0.76, "xp": 31, "loot": "raider", "rolls": 2, "verb": "strzela", "cue48": 4},
 unit48_3:{"name": "Szept • Zrośnięty", "strain": "pustka", "hp": 65, "dmg": [10, 14], "acc": 0.76, "xp": 32, "loot": "zombie", "rolls": 2, "verb": "atakuje", "cue48": 3},
 unit48_2:{"name": "Szept • Nosiciel", "strain": "umysl", "hp": 47, "dmg": [7, 11], "acc": 0.76, "xp": 23, "loot": "zombie", "rolls": 2, "verb": "pluje", "cue48": 2},
 unit48_1:{"name": "Szept • Drżący", "strain": "furia", "hp": 32, "dmg": [5, 9], "acc": 0.76, "xp": 16, "loot": "zombie", "rolls": 2, "verb": "atakuje", "cue48": 1},
 unit48_0:{"name": "Komornik „Młot”", "strain": "human", "hp": 295, "dmg": [11, 15], "acc": 0.76, "xp": 165, "loot": "military", "rolls": 4, "verb": "strzela", "cue48": 0},
  // Podstawowe typy (Mars)
  zombie_walker: { name: "Pusty Szwendacz", strain: "pustka", hp: 32, dmg: [3, 6], acc: 0.6, xp: 12, loot: "zombie", rolls: 1, verb: "drapie i gryzie", statusOnHit: { type: "siniak", chance: 0.25 } },
  zombie_crawler: { name: "Pusty Pełzacz", strain: "pustka", hp: 20, dmg: [2, 5], acc: 0.7, xp: 9, loot: "zombie", rolls: 1, verb: "szarpie za nogi", statusOnHit: { type: "siniak", chance: 0.3 } },
  zombie_spitter: { name: "Pusty Pluj", strain: "pustka", hp: 28, dmg: [5, 9], acc: 0.65, xp: 18, loot: "zombie", rolls: 2, verb: "opluwa kwasem", statusOnHit: { type: "podraznienie", chance: 0.3 } },
  zombie_brute: { name: "Pusty Kolos", strain: "pustka", hp: 70, dmg: [8, 13], acc: 0.55, xp: 40, loot: "zombie", rolls: 3, verb: "miażdży potężną pięścią", statusOnHit: { type: "siniak", chance: 0.45 } },
  raider: { name: "Szabrownik Pustkowi", strain: "human", hp: 45, dmg: [6, 11], acc: 0.7, xp: 30, loot: "raider", rolls: 2, verb: "strzela z broni krótkiej", statusOnHit: { type: "krwawienie", chance: 0.15 } },

  // Typy dla Kopuły Nowy Ereb (Tytan)
  infected_runner: {
    name: "Wściekły Biegacz", strain: "furia",
    hp: 36,
    dmg: [7, 14],
    acc: 0.8,
    xp: 25,
    loot: "titan_infected",
    rolls: 2,
    verb: "rzuca się w dzikim szale z nadludzką prędkością",
    statusOnHit: { type: "siniak", chance: 0.35 },
  },
  infected_stalker: {
    name: "Myślący Tropiciel", strain: "umysl",
    hp: 30,
    dmg: [9, 16],
    acc: 0.84,
    xp: 32,
    loot: "titan_infected",
    rolls: 2,
    verb: "wyprowadza błyskawiczne cięcie z cienia",
    statusOnHit: { type: "krwawienie", chance: 0.22 },
  },
  infected_spitter_heavy: {
    name: "Nosiciel Żrącej Żółci", strain: "furia",
    hp: 45,
    dmg: [10, 18],
    acc: 0.72,
    xp: 38,
    loot: "titan_spitter",
    rolls: 3,
    verb: "wymiotuje strumieniem parzącego biokwasu",
    statusOnHit: { type: "podraznienie", chance: 0.4 },
  },
  infected_brute_miner: {
    name: "Zmutowany Górnik Kopuły", strain: "furia",
    hp: 44,
    dmg: [15, 24],
    acc: 0.65,
    xp: 75,
    loot: "miner45",
    rolls: 4,
    verb: "uderza zbrojonym świdrem przemysłowym",
    statusOnHit: { type: "zlamanie", chance: 0.2 },
  },
  titan_raider: {
    name: "Szabrownik Syndykatu Tytana", strain: "human",
    hp: 60,
    dmg: [11, 19],
    acc: 0.76,
    xp: 48,
    loot: "titan_military",
    rolls: 3,
    verb: "prowadzi bezlitosny ogień ze strzelby",
    statusOnHit: { type: "mocne_krwawienie", chance: 0.15 },
  },
  // === BOSS: Archiwum (faza 1: wyrzut kwasu co 3 tury; faza 2 przy 60% HP: szał) ===
  archive_mother: {
    name: "Matka Archiwum", strain: "umysl",
    hp: 180,
    dmg: [10, 16],
    acc: 0.75,
    xp: 300,
    loot: "boss_archive",
    rolls: 3,
    verb: "uderza odnóżami wbitymi w pancerz",
    statusOnHit: { type: "siniak", chance: 0.4 },
    boss: true,
  },
  // === BOSS: Nadajnik (długa walka z minigrami: dekodowanie sygnału i szybkie reakcje co turę) ===
  signal_warden: {
    name: "Strażnik Sygnału", strain: "umysl",
    hp: 340,
    dmg: [12, 18],
    acc: 0.78,
    xp: 520,
    loot: "boss_warden",
    rolls: 2,
    verb: "uderza wiązką zakłóceń",
    statusOnHit: { type: "siniak", chance: 0.35 },
    boss: true,
    minigameBoss: true,
  },
  // === TAU CETI E: zwierzęta zarażone Szeptem (fikcyjne gatunki) ===
  szeptoszczur: { name: "Szeptoszczur", strain: "pustka", hp: 18, dmg: [3, 7], acc: 0.75, xp: 10, loot: "zombie", rolls: 1, verb: "wgryza się w łydkę", statusOnHit: { type: "krwawienie", chance: 0.2 } },
  ecruwol: { name: "Ecruwół", strain: "pustka", hp: 42, dmg: [6, 11], acc: 0.7, xp: 22, loot: "zombie", rolls: 2, verb: "rzuca się z wyciem i szarpie", statusOnHit: { type: "siniak", chance: 0.3 } },
  kornik_szumowy: { name: "Kornik Szumowy", strain: "pustka", hp: 24, dmg: [4, 8], acc: 0.8, xp: 14, loot: "zombie", rolls: 1, verb: "osiada na skórze i wkłuwa jad", statusOnHit: { type: "podraznienie", chance: 0.35 } },
  drapowiec: { name: "Drapowiec", strain: "pustka", hp: 85, dmg: [9, 15], acc: 0.6, xp: 45, loot: "zombie", rolls: 3, verb: "tłucze ciężkim łbem, potem przygniata", statusOnHit: { type: "siniak", chance: 0.45 } },
  // Zjawa z Halucynacji karabinu: nie zadaje obrażeń, znika po 2 wymianach, bez łupu
  zjawa_chor: { name: "Zjawa Szumu", strain: "zjawa", hp: 999, dmg: [0, 0], acc: 0, xp: 0, loot: null, rolls: 0, verb: "wyciąga ku tobie przezroczystą dłoń", phantom: true },
  // === TAU CETI E: Chór Szumu (hierarchia; w terenie najczęściej Wyznawcy) ===
  // === WEGA-7: ludzie pilnujący działającego laboratorium ===
  vega_guard: { name: "Strażnik Laboratorium", strain: "human", hp: 60, dmg: [7, 12], acc: 0.7, xp: 34, loot: "military", rolls: 2, verb: "celuje z ciężkiej strzelby i krzyczy ostrzeżenia", statusOnHit: { type: "krwawienie", chance: 0.2 } },
  vega_soldier: { name: "Żołnierz Orbitalny", strain: "human", hp: 51, dmg: [6, 10], acc: 0.75, xp: 28, loot: "military", rolls: 2, verb: "prowadzi ogień serią z karabinu bojowego", statusOnHit: { type: "krwawienie", chance: 0.15 } },
  // Mini-boss: efekt długich badań. Tarcza 2/4 trafienia regeneruje się co 6 s (2D)
  vega_mini_boss: { name: "Eksperyment K-7", strain: "furia", hp: 300, dmg: [12, 18], acc: 0.75, xp: 260, loot: "vega_boss", rolls: 3, verb: "wyrywa się z kajdan komory i uderza", statusOnHit: { type: "zlamanie", chance: 0.2 }, boss: true, miniBoss: true },
  choir_glos: { name: "Głos Szumu", strain: "human", hp: 1000, dmg: [14, 24], acc: 0.8, xp: 500, loot: "choir_post", rolls: 3, verb: "uderza z całej siły i wyśpiewuje rozkazy", statusOnHit: { type: "krwawienie", chance: 0.3 }, boss: true, minigameBoss: true },
  choir_wyznawca: { name: "Wyznawca Chóru", strain: "human", hp: 36, dmg: [4, 8], acc: 0.65, xp: 14, loot: "raider", rolls: 1, verb: "szepcze modlitwy i rzuca się z nożem", statusOnHit: { type: "krwawienie", chance: 0.15 } },
  choir_spiewak: { name: "Śpiewak Szumu", strain: "human", hp: 52, dmg: [6, 11], acc: 0.7, xp: 26, loot: "raider", rolls: 2, verb: "wyśpiewuje rozkaz i strzela z karabinu", statusOnHit: { type: "krwawienie", chance: 0.2 } },
  choir_kantor: { name: "Kantor Chóru", strain: "human", hp: 72, dmg: [8, 13], acc: 0.75, xp: 42, loot: "raider", rolls: 2, verb: "wydaje komendy i strzela serią", statusOnHit: { type: "krwawienie", chance: 0.2 } },
  choir_dyrygent: { name: "Dyrygent Szumu", strain: "human", hp: 96, dmg: [10, 16], acc: 0.8, xp: 65, loot: "raider", rolls: 3, verb: "prowadzi chór ciosów i celnych strzałów", statusOnHit: { type: "krwawienie", chance: 0.25 } },
  // Wega IV – zarażeni związani z lodem i chłodem (Vega-4X w lodowcu)
  frost_shambler: { name: "Lodowy Szwendacz", strain: "pustka", hp: 40, dmg: [6, 11], acc: 0.7, xp: 22, loot: "zombie", rolls: 2, verb: "przykleja się i przemarza do kości; dotyk spowalnia", statusOnHit: { type: "podraznienie", chance: 0.25 } },
  frost_burrower: { name: "Szronowy Pełzacz", strain: "pustka", hp: 34, dmg: [9, 15], acc: 0.8, xp: 30, loot: "zombie", rolls: 2, verb: "wynurza się spod lodu i rzuca się z zasadzki" },
  frost_spitter: { name: "Krio-Pluj", strain: "pustka", hp: 42, dmg: [5, 9], acc: 0.65, xp: 28, loot: "zombie", rolls: 2, verb: "pluje lodowatą mazią, która spowalnia ruch" },
  frost_colossus: { name: "Kriokolos", strain: "pustka", hp: 150, dmg: [14, 22], acc: 0.6, xp: 70, loot: "titan_brute", rolls: 3, verb: "tłucze zamarzniętym pancerzem; mrozi grunt wokół siebie" },
  // Wega IV – ludzie z kroniki (Wrota, osada i Głębinowy Odwiert)
  wega_engineer: { name: "Inżynier Wrót", strain: "human", hp: 55, dmg: [7, 12], acc: 0.72, xp: 30, loot: "raider", rolls: 2, verb: "strzela z przemysłowego pistoletu do cięcia lodu" },
  wega_cryotech: { name: "Kriotechnik Osady", strain: "human", hp: 48, dmg: [6, 10], acc: 0.7, xp: 30, loot: "raider", rolls: 2, verb: "strzela kriogeniczną mgiełką, która spowalnia" },
  // Tau Ceti e – zarażone zwierzęta (wirus rozniesiony przez testy na zwierzętach)
  tau_raven: { name: "Zarażony Kruk Helix", strain: "pustka", hp: 22, dmg: [4, 9], acc: 0.75, xp: 14, loot: "zombie", rolls: 1, verb: "nurkuje z góry, drapiąc pazurami" },
  tau_fox: { name: "Zarażony Lis Szumowy", strain: "pustka", hp: 28, dmg: [5, 10], acc: 0.8, xp: 16, loot: "zombie", rolls: 1, verb: "rzuca się w szybkim zygzaku" },
};

if (typeof window !== "undefined") {
  window.ENEMIES = ENEMIES;
}
if (typeof globalThis !== "undefined") {
  globalThis.ENEMIES = ENEMIES;
}
