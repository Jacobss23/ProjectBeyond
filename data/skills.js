// === SEKCJA: DRZEWKO UMIEJĘTNOŚCI & STATYSTYKI (0-30) ===
const SKILLS = {
  sila: {
    id: "sila",
    name: "Siła",
    desc: "+3% obrażeń w walce wręcz na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 60 * (lvl + 1),
    statBonus: (lvl) => ({ meleeMult: 1 + lvl * 0.03 })
  },
  wytrzymalosc: {
    id: "wytrzymalosc",
    name: "Wytrzymałość",
    desc: "+0,6% prędkości ruchu w 2D i +2 p.p. szansy ucieczki na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 60 * (lvl + 1),
    statBonus: (lvl) => ({ fleeMod: lvl * 0.02 })
  },
  witalnosc: {
    id: "witalnosc",
    name: "Witalność",
    desc: "+3 maks. HP w rajdzie 2D na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 70 * (lvl + 1),
    statBonus: (lvl) => ({ maxHp: lvl * 3 })
  },
  przeszukiwanie: {
    id: "przeszukiwanie",
    name: "Przeszukiwanie",
    desc: "+2,5% wagi rzadkich łupów i krótsze przeszukiwanie na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 55 * (lvl + 1),
    statBonus: (lvl) => ({ rareMult: 1 + lvl * 0.025 })
  },
  percepcja: {
    id: "percepcja",
    name: "Percepcja",
    desc: "Do 3,5% szansy na ukrytą skrytkę. Od poz. 9 także dodatkowe skrytki.",
    maxLevel: 30,
    xpFormula: (lvl) => 60 * (lvl + 1),
    statBonus: (lvl) => ({ hiddenChance: lvl * .035/30 })
  },
  bronPalna: {
    id: "bronPalna",
    name: "Broń Palna",
    desc: "+2% obrażeń, +1,5% celności, większy zasięg i mniejszy odrzut na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 65 * (lvl + 1),
    statBonus: (lvl) => ({ rangedAcc: 1 + lvl * 0.015, rangedDmg: 1 + lvl * 0.02 })
  },
  medycyna: {
    id: "medycyna",
    name: "Medycyna",
    desc: "+4% leczenia na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 60 * (lvl + 1),
    statBonus: (lvl) => ({ healMult: 1 + lvl * 0.04 })
  },
  inzynieria: {
    id: "inzynieria",
    name: "Inżynieria",
    desc: "+1,5 p.p. szansy na dodatkową partię na poziom (poza kluczami).",
    maxLevel: 30,
    xpFormula: (lvl) => 70 * (lvl + 1),
    statBonus: (lvl) => ({ doubleCraftChance: lvl * 0.015 })
  },
  metabolizm: {
    id: "metabolizm",
    name: "Metabolizm",
    desc: "+3% wartości odżywczej jedzenia i napojów na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 50 * (lvl + 1),
    statBonus: (lvl) => ({ nutriMult: 1 + lvl * 0.03 })
  },
  przetrwanie: {
    id: "przetrwanie",
    name: "Przetrwanie",
    desc: "+1,5 p.p. odporności na mróz, promieniowanie i toksyny na poziom.",
    maxLevel: 30,
    xpFormula: (lvl) => 70 * (lvl + 1),
    statBonus: (lvl) => ({ hazardResist: lvl * 0.015 })
  }
};
