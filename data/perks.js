// === SEKCJA: BAZA CECH I PERKÓW ORAZ NIEWIDZIALNE STATYSTYKI ===
const HIDDEN_STATS_DEF = {
  luck: {
    id: "luck",
    name: "Szczęście",
    desc: "Zwiększa szansę na znalezienie większej ilości i rzadszego lootu.",
    unit: "%",
    defaultVal: 0,
  },
  critChance: {
    id: "critChance",
    name: "Krytyczne uderzenia",
    desc: "Szansa na zadanie potężnego trafienia krytycznego w walce (1.75x dmg).",
    unit: "%",
    defaultVal: 5,
  },
  immunity: {
    id: "immunity",
    name: "Immunity (Odporność)",
    desc: "Odporność na toksyny, infekcje zombie i skażenie środowiskowe.",
    unit: "%",
    defaultVal: 0,
  },
  intuition: {
    id: "intuition",
    name: "Intuicja",
    desc: "Ostrzega przed zasadzkami i pozwala na wcześniejsze wykrycie wrogów.",
    unit: "%",
    defaultVal: 0,
  },
  stealth: {
    id: "stealth",
    name: "Stealth (Kamuflaż)",
    desc: "Zmniejsza ryzyko zainicjowania walki przez wrogów w lokacji.",
    unit: "%",
    defaultVal: 0,
  },
  scavenger: {
    id: "scavenger",
    name: "Scavenger (Zbieracz)",
    desc: "Szansa na zaoszczędzenie amunicji podczas wystrzału i dodatkowy złom.",
    unit: "%",
    defaultVal: 0,
  },
  adrenaline: {
    id: "adrenaline",
    name: "Adrenalina",
    desc: "Bonus do obrażeń i ucieczki, gdy poziom zdrowia spadnie poniżej 35%.",
    unit: "%",
    defaultVal: 0,
  },
  training:{id:"training",name:"Nauka",desc:"Tempo zdobywania XP umiejętności",unit:"%",defaultVal:10},
};

const DEFAULT_PERKS = {
  "p50_Rozkojarzenie":{"id": "p50_Rozkojarzenie", "name": "Rozkojarzenie", "points": 2, "type": "neg", "desc": "Łatwo przeoczasz cenne znaleziska.", "stats": [{"stat": "luck", "val": -7}]},
  "p50_Kruchaodporność":{"id": "p50_Kruchaodporność", "name": "Krucha odporność", "points": 3, "type": "neg", "desc": "Gorzej znosisz mróz i promieniowanie.", "stats": [{"stat": "immunity", "val": -10}]},
  "p50_Ciężkichód":{"id": "p50_Ciężkichód", "name": "Ciężki chód", "points": 3, "type": "neg", "desc": "Hałas zdradza twoje położenie.", "stats": [{"stat": "stealth", "val": -10}]},
  "p50_Odzysk":{"id": "p50_Odzysk", "name": "Odzysk", "points": -4, "type": "pos", "desc": "Znasz skrytki ekip remontowych.", "stats": [{"stat": "skillBonus", "skill": "przeszukiwanie", "val": 2}, {"stat": "luck", "val": 4}]},
  "p50_Cichykrok":{"id": "p50_Cichykrok", "name": "Cichy krok", "points": -3, "type": "pos", "desc": "Miękko stawiasz stopy. Rzadziej wpadasz w zasadzkę.", "stats": [{"stat": "stealth", "val": 10}]},
  "p50_Kartograf":{"id": "p50_Kartograf", "name": "Kartograf", "points": -3, "type": "pos", "desc": "Czytasz ślady i dostrzegasz ukryte przejścia.", "stats": [{"stat": "skillBonus", "skill": "percepcja", "val": 2}, {"stat": "intuition", "val": 5}]},
  // === POZYTYWNE CECHY ===
  Silny: {
    id: "Silny",
    name: "Silny",
    type: "pos",
    points: -4,
    desc: "Większy udźwig (+1 rząd w plecaku) oraz +25% do obrażeń w walce wręcz.",
    stats: [
      { stat: "skillBonus", skill: "sila", val: 1 },
      { stat: "critChance", val: 5 },
    ],
  },
  Bystry: {
    id: "Bystry",
    name: "Bystry",
    type: "pos",
    points: -3,
    desc: "Szybsze zdobywanie punktów doświadczenia (+25% XP) i wyższa spostrzegawczość.",
    stats: [
      { stat: "intuition", val: 10 },
      { stat: "skillBonus", skill: "percepcja", val: 1 },
    ],
  },
  Szczesciarz: {
    id: "Szczesciarz",
    name: "Szczęściarz",
    type: "pos",
    points: -3,
    desc: "Natura ci sprzyja: +15% do szczęścia i +5% szansy na trafienie krytyczne.",
    stats: [
      { stat: "luck", val: 15 },
      { stat: "critChance", val: 5 },
      { stat: "scavenger", val: 10 },
    ],
  },
  SzostyZmysl: {
    id: "SzostyZmysl",
    name: "Szósty Zmysł",
    type: "pos",
    points: -3,
    desc: "Wyostrzona intuicja pozwala wyczuć zagrożenie i bezszelestnie przemierzać korytarze.",
    stats: [
      { stat: "intuition", val: 20 },
      { stat: "stealth", val: 15 },
    ],
  },
  ZelaznyOrganizm: {
    id: "ZelaznyOrganizm",
    name: "Żelazny Organizm",
    type: "pos",
    points: -3,
    desc: "Wysoka tolerancja na toksyny, mutacje i skażenie biologiczne (+25% immunity).",
    stats: [
      { stat: "immunity", val: 25 },
      { stat: "skillBonus", skill: "witalnosc", val: 1 },
    ],
  },
  WybitnyTalent: {
    id: "WybitnyTalent",
    name: "Wybitny Talent",
    type: "pos",
    points: -8,
    desc: "Szybciej przyswajasz techniki ocalałych. +25% XP umiejętności, +5 szczęścia.",
    stats: [
      { stat: "training", val: 25 },
      { stat: "luck", val: 5 },
    ],
  },

  // === NEGATYWNE CECHY ===
  Astmatyk: {
    id: "Astmatyk",
    name: "Astmatyk",
    type: "neg",
    points: 4,
    desc: "Niewydolność oddechowa: trudniej uciec z walki i szybciej się męczysz.",
    stats: [
      { stat: "stealth", val: -10 },
    ],
  },
  Krotkowidz: {
    id: "Krotkowidz",
    name: "Krótkowidz",
    type: "neg",
    points: 2,
    desc: "Mniejsza celność z broni palnej na dystansie i słabsza percepcja.",
    stats: [
      { stat: "intuition", val: -10 },
    ],
  },
  Watly: {
    id: "Watly",
    name: "Wątły",
    type: "neg",
    points: 3,
    desc: "Osłabiona bariera immunologiczna: -20% immunity, większe obrażenia od infekcji.",
    stats: [
      { stat: "immunity", val: -20 },
    ],
  },
  OgraniczonyPotencjal: {
    id: "OgraniczonyPotencjal",
    name: "Ograniczony Potencjał",
    type: "neg",
    points: 8,
    desc: "Trening wymaga więcej powtórzeń. −25% XP umiejętności.",
    stats: [
      { stat: "training", val: -25 },
    ],
  },
  // === v43: nowe cechy ===
  Zahartowany: {
    id: "Zahartowany",
    name: "Zahartowany",
    type: "pos",
    points: -3,
    desc: "Organizm przyzwyczajony do zarazy: +20% odporności i +1 poziom Witalności.",
    stats: [
      { stat: "immunity", val: 20 },
      { stat: "skillBonus", skill: "witalnosc", val: 1 },
    ],
  },
  Cichy: {
    id: "Cichy",
    name: "Cichy",
    type: "pos",
    points: -3,
    desc: "Stąpasz bezgłośnie: +15% kamuflażu i +5 intuicji.",
    stats: [
      { stat: "stealth", val: 15 },
      { stat: "intuition", val: 5 },
    ],
  },
  Pechowiec: {
    id: "Pechowiec",
    name: "Pechowiec",
    type: "neg",
    points: 3,
    desc: "Złe szczęście: -15% szczęścia i -5% szansy na krytyka.",
    stats: [
      { stat: "luck", val: -15 },
      { stat: "critChance", val: -5 },
    ],
  },
  Halasliwy: {
    id: "Halasliwy",
    name: "Hałaśliwy",
    type: "neg",
    points: 4,
    desc: "Każdy krok słychać: -15% kamuflażu, więc wrogowie częściej cię zauważają.",
    stats: [{ stat: "stealth", val: -15 }],
  },
  // Dodatkowe cechy: wyraźne specjalizacje z kosztami w istniejącym systemie punktów.
  MedykPolowy: {
    id: "MedykPolowy",
    name: "Medyk polowy",
    type: "pos",
    points: -4,
    desc: "Praktyka w ratowaniu rannych: szybciej rozwijasz medycynę i lepiej rozpoznajesz zagrożenia.",
    stats: [{ stat: "skillBonus", skill: "medycyna", val: 2 }],
  },
  Mechanik: {
    id: "Mechanik",
    name: "Mechanik",
    type: "pos",
    points: -3,
    desc: "Złota rączka. Zaczynasz z większą wiedzą techniczną i łatwiej rozwijasz inżynierię.",
    stats: [{ stat: "skillBonus", skill: "inzynieria", val: 2 }],
  },
  Strzelec: {
    id: "Strzelec",
    name: "Strzelec",
    type: "pos",
    points: -4,
    desc: "Opanowanie broni palnej: większa szansa na trafienie krytyczne.",
    stats: [{ stat: "critChance", val: 8 }, { stat: "skillBonus", skill: "bronPalna", val: 1 }],
  },
  KruchaKondycja: {
    id: "KruchaKondycja",
    name: "Krucha kondycja",
    type: "neg",
    points: 3,
    desc: "Słaba wytrzymałość fizyczna utrudnia długotrwały wysiłek.",
    stats: [{ stat: "adrenaline", val: -10 }],
  },
  DrzaceRece: {
    id: "DrzaceRece",
    name: "Drżące ręce",
    type: "neg",
    points: 3,
    desc: "Napięcie i mikrowstrząsy obniżają skuteczność w posługiwaniu się bronią.",
    stats: [{ stat: "critChance", val: -5 }],
  },
  Latwowierny: {
    id: "Latwowierny",
    name: "Łatwowierny",
    type: "neg",
    points: 2,
    desc: "Działasz impulsywnie i łatwiej przeoczasz sygnały ostrzegawcze.",
    stats: [{ stat: "intuition", val: -10 }],
  },
};

var PERKS = JSON.parse(JSON.stringify(DEFAULT_PERKS));
if (typeof window !== "undefined") {
  window.PERKS = PERKS;
  window.HIDDEN_STATS_DEF = HIDDEN_STATS_DEF;
  window.DEFAULT_PERKS = DEFAULT_PERKS;
}
if (typeof globalThis !== "undefined") {
  globalThis.PERKS = PERKS;
  globalThis.HIDDEN_STATS_DEF = HIDDEN_STATS_DEF;
  globalThis.DEFAULT_PERKS = DEFAULT_PERKS;
}

