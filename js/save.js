// === SEKCJA: ZAPIS GRY & NADPISYWANIE DANYCH ===
const clone = (o) => JSON.parse(JSON.stringify(o));
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

// Aktualizacja nazw w zapamiętanych rozmowach i danych ze starszych edytorów.
function refreshCrewNames(text) {
  return text.replace(/Nadi([aiąę])/g,(_,v)=>({a:"Lucia",i:"Lucii",ą:"Lucią",ę:"Lucię"})[v]+" Wolfstein")
    .replace(/Dr Jan Vane/g,"Dr Jana Vane").replace(/Vane'a/g,"Vane");
}
// Załaduj ewentualne nadpisania z panelu admina
(function loadOverrides() {
  try {
    const raw = localStorage.getItem("gameData_overrides");
    if (!raw) return;
    const ov = JSON.parse(refreshCrewNames(raw));
    // Scalaj pola zamiast podmieniać cały wpis: stary zapis z panelu admina nie zna pól dodanych w kodzie (tone, category)
    if (ov.items && typeof ITEMS !== "undefined") Object.keys(ov.items).forEach((k) => { ITEMS[k] = { ...(ITEMS[k] || {}), ...ov.items[k] }; });
    if (ov.enemies && typeof ENEMIES !== "undefined") Object.assign(ENEMIES, ov.enemies);
    if (ov.traders && typeof TRADERS !== "undefined") {
      // Stary zapis z panelu admina nie zna nowych przedmiotów w asortymencie (np. Kamizelka Cywilna u Dr Jany):
      // do stocku z zapisu dokładamy brakujące pozycje z kodu, reszta nadpisania zostaje.
      const codeById = Object.fromEntries(TRADERS.map((t) => [t.id, t]));
      TRADERS.length = 0;
      ov.traders.forEach((t) => {
        const c = codeById[t.id];
        if (c && c.stock && typeof c.stock === "object" && !Array.isArray(c.stock) && t.stock && typeof t.stock === "object" && !Array.isArray(t.stock)) {
          Object.keys(c.stock).forEach((tier) => {
            t.stock[tier] = t.stock[tier] || [];
            (c.stock[tier] || []).forEach((id) => {
              if (!t.stock[tier].includes(id) && !Object.values(t.stock).some((arr) => Array.isArray(arr) && arr.includes(id))) t.stock[tier].push(id);
            });
          });
        }
        if (c && c.fixedPrices) t.fixedPrices = { ...c.fixedPrices, ...(t.fixedPrices || {}) };
        TRADERS.push(t);
      });
    }
    // Mapy scalamy, a nie podmieniamy: stary zapis z panelu admina nie ma nowych pól i węzłów z kodu
    // (wtedy mapa się nie rysowała). Pola i węzły z kodu zostają, nadpisania tylko zmieniają to, co zapisane.
    if (ov.maps && typeof MAPS !== "undefined") {
      Object.keys(ov.maps).forEach((k) => {
        const o = ov.maps[k];
        const code = MAPS[k];
        if (!code) { MAPS[k] = o; return; }
        const nodes = { ...(code.nodes || {}) };
        Object.keys((o && o.nodes) || {}).forEach((nid) => {
          nodes[nid] = { ...(code.nodes || {})[nid], ...o.nodes[nid] };
        });
        MAPS[k] = { ...code, ...o, nodes };
      });
      // Po scaleniu przelicz siatkę: zapisany w overrides "coords" i "exits" potrafią nie zgadzać się ze sobą.
      // Wtedy kierunki klawiszy (exits) i pozycje na minimapie (coords) rozjeżdżają się.
      if (typeof layoutMapGrid === "function") Object.values(MAPS).forEach(layoutMapGrid);
    }
    if (ov.skills && typeof SKILLS !== "undefined") {
      // JSON z panelu admina NIE zawiera funkcji (xpFormula, statBonus) - scalamy pola, zachowując funkcje z data/skills.js
      Object.keys(ov.skills).forEach((k) => {
        SKILLS[k] = { ...(SKILLS[k] || {}), ...ov.skills[k] };
      });
    }
    if (ov.perks && typeof PERKS !== "undefined") Object.assign(PERKS, ov.perks);
    if (ov.quests && typeof QUESTS !== "undefined") {
      const story=QUESTS.filter(q=>q.isMain);
      const mains=new Set(story.map(q=>q.id));
      const custom=new Map(ov.quests.map(q=>[q.id,q]));
      QUESTS.splice(0,QUESTS.length,...story.map(q=>({...q,...custom.get(q.id),isMain:true,traderId:q.traderId})),...ov.quests.filter(q=>!mains.has(q.id)));
      if (typeof applyQuestExtras === "function") applyQuestExtras();
    }
    if (ov.loot && typeof LOOT !== "undefined") {
      Object.keys(LOOT).forEach((k) => delete LOOT[k]);
      Object.assign(LOOT, ov.loot);
    }
  } catch (e) {
    console.error("Błąd ładowania modyfikacji bazy:", e);
  }
})();
// Typ przedmiotu wynika z jego id: helmet_* to hełmy, armor_* to pancerze, backpack_* to plecaki.
// Nadpisanie z panelu admina (lub stary zapis) nie może przestawić hełmu na pancerz – wtedy nie da się go założyć na slot Hełm.
(function enforceSlotTypes() {
  if (typeof ITEMS === "undefined") return;
  const want = { helmet_: "helmet", armor_: "armor", backpack_: "backpack" };
  Object.keys(ITEMS).forEach((id) => {
    Object.keys(want).forEach((pre) => { if (id.startsWith(pre) && ITEMS[id] && ITEMS[id].type !== want[pre]) ITEMS[id].type = want[pre]; });
  });
})();
// Dodatki zadań (przedmioty fabularne, cele): po wczytaniu map i danych zadań, idempotentnie (flaga quest.ext)
if (typeof applyQuestExtras === "function") applyQuestExtras();

if(typeof bindStoryItems41==="function" && typeof MAPS!=="undefined")bindStoryItems41();

function getSlot() {
  return localStorage.getItem("currentSlot") || "1";
}

function pocketSizeForLevel(lvl) {
  if (lvl >= 30) return [3, 4];
  if (lvl >= 20) return [3, 3];
  if (lvl >= 10) return [2, 3];
  return [2, 2];
}

function stashSizeForLevel(lvl) {
  switch (lvl) {
    case 1: return [10, 12];
    case 2: return [10, 15];
    case 3: return [12, 16];
    case 4: return [12, 20];
    case 5: return [14, 24];
    default: return [10, 12];
  }
}

function findPerkDef(traitName) {
  if (typeof PERKS === "undefined") return null;
  if (PERKS[traitName]) return PERKS[traitName];
  return Object.values(PERKS).find(
    (p) => p.name === traitName || p.id === traitName
  );
}

function normalizeSave(s) {
  if(s?.questCarry && typeof ITEMS!=="undefined"){
    for(const [id,it] of Object.entries(ITEMS)){
      if(!it.legacy41)continue;
      const row=s.questCarry[it.owner41];
      if(row?.[it.legacy41]>0){
        row[id]=Math.min(it.stack,Math.max(row[id]||0,row[it.legacy41]));
        delete row[it.legacy41];
      }
    }
  }
  if(s?.lastTraderDialog)s.lastTraderDialog=JSON.parse(refreshCrewNames(JSON.stringify(s.lastTraderDialog)));
  s.appearance = Object.assign({ hair: 0, face: 0, body: 0, suit: 0, camo: 0, insignia: 0 }, s.appearance || {});
  s.traits = s.traits || [];
  s.maxHp = s.maxHp || 100;
  s.hp = s.hp ?? s.maxHp;
  s.credits = s.credits ?? 500;
  s.hunger = s.hunger ?? 100;
  s.thirst = s.thirst ?? 100;
  s.level = Math.max(1,Math.min(50,Math.floor(+s.level||1)));
  s.xp = s.level===50?0:Math.max(0,+s.xp||0);
  s.raids = s.raids || 0;
  s.deaths = s.deaths || 0;
  s.tutorialDone = s.tutorialDone == null ? !!(s.raids>0||s.level>1||s.totalKills>0) : !!s.tutorialDone;
  s.quests = s.quests || {};
  if(typeof QUESTS!=="undefined"){

    const done=new Set(Array.isArray(s.completedQuests)?s.completedQuests:[]);
    for(const q of QUESTS)if(q.isMain){
      const state=s.quests[q.id];
      if(done.has(q.id)||["completed","done","finished"].includes(state))s.quests[q.id]="completed";
      else if(["active","accepted","in_progress"].includes(state))s.quests[q.id]="active";
      else s.quests[q.id]="available";
    }
  }
  s.completedQuests = s.completedQuests || [];
  s.traderRep = s.traderRep || {};
  if (typeof TRADERS !== "undefined") {
    TRADERS.forEach((t) => {
      s.traderRep[t.id] = s.traderRep[t.id] || 0;
    });
  }
  if(!s.repAdjusted16 && typeof QUESTS!=="undefined" && QUESTS.some(q=>q.repDelta16)){
    for(const q of QUESTS)if(q.repDelta16&&s.quests[q.id]==="completed")
      s.traderRep[q.traderId]=(s.traderRep[q.traderId]||0)+q.repDelta16;
    s.repAdjusted16=true;
  }
  if (typeof initSaveBody === "function") initSaveBody(s);

  // Obliczenie limitu poziomu umiejętności (maxSkillCap)
  s.maxSkillCap = 30;
  // Inicjalizacja 7 modułów schronu
  s.ship = s.ship || { modules: {} };
  const allModules = ["Crafting", "Medstation", "Stash", "Silniki", "Komunikacja", "Hydroponika", "Safe system"];
  allModules.forEach((mId) => {
    const cur = s.ship.modules[mId] || {};
    let defActive = mId === s.module || mId === "Stash" || mId === "Komunikacja" || mId === "Hydroponika";
    let defLevel = mId === "Stash" || mId === "Hydroponika" ? 1 : (mId === s.module ? 1 : 0);
    s.ship.modules[mId] = {
      active: cur.active ?? defActive,
      level: cur.level ?? defLevel
    };
  });

  // Kompatybilność z dawnymi nazwami "Warsztat" i "Medyczny"
  if (s.module === "Warsztat" && s.ship.modules.Crafting.level === 0) {
    s.ship.modules.Crafting.level = 1;
    s.ship.modules.Crafting.active = true;
  }
  if (s.module === "Medyczny" && s.ship.modules.Medstation.level === 0) {
    s.ship.modules.Medstation.level = 1;
    s.ship.modules.Medstation.active = true;
  }

  // Inicjalizacja skilli
  s.skills = s.skills || {};
  if (typeof SKILLS !== "undefined") {
    Object.keys(SKILLS).forEach((k) => {
      const old=s.skills[k];
      const skill=old&&typeof old==="object"?old:{level:Number(old)||0};
      skill.level=Math.max(0,Math.min(s.maxSkillCap||30,Math.floor(Number(skill.level)||0)));
      skill.xp=skill.level>=30?0:Math.max(0,Number(skill.xp)||0);
      s.skills[k]=skill;
    });
  }

  // Nadanie startowych poziomów umiejętności z perków (tylko raz przy tworzeniu)
  if (!s.traitBonusesApplied) {
    s.traits.forEach((traitName) => {
      const p = findPerkDef(traitName);
      if (p && p.stats) {
        p.stats.forEach((st) => {
          if (st.stat === "skillBonus" && st.skill && s.skills[st.skill]) {
            const add = parseInt(st.val, 10) || 0;
            s.skills[st.skill].level = Math.min(s.maxSkillCap, s.skills[st.skill].level + add);
          }
        });
      }
    });
    s.traitBonusesApplied = true;
  }

  // Inicjalizacja 3 slotów wyposażenia
  s.equipped = s.equipped || {
    armor: null,
    ranged: null,
    ranged2: null,
    melee: null,
    activeWeapon: "ranged"
  };

  // Samonaprawa slotów: nieznany id albo przedmiot złego typu w slocie (np. hełm w Pancerzu) wraca do magazynu
  const SLOT_TYPES = { armor: "armor", helmet: "helmet", backpack: "backpack", ranged: "weapon", ranged2: "weapon", melee: "weapon", mod: "mod" };
  Object.keys(SLOT_TYPES).forEach((slot) => {
    const v = s.equipped[slot];
    if (!v) return;
    const id = typeof v === "string" ? v : v.id;
    const it = ITEMS[id];
    const okType = it && it.type === SLOT_TYPES[slot] && (slot !== "melee" || !it.ammo) && ((slot !== "ranged" && slot !== "ranged2") || it.ammo);
    if (okType) { s.equipped[slot] = id; return; }
    s.equipped[slot] = null;
    if (!it) return; // nieznany przedmiot: po prostu czyścimy slot
    // hełm/pancerz/itp. trafia do właściwego slotu, jeśli jest wolny, inaczej do magazynu
    const home = Object.keys(SLOT_TYPES).find((k) => SLOT_TYPES[k] === it.type && !s.equipped[k] && (k !== "ranged2" || it.ammo));
    if (home && (home === "helmet" || home === "armor" || home === "backpack" || home === "mod")) s.equipped[home] = id;
    else if (s.stash) addToContainer(s.stash, id, 1);
  });

  // Migracja: przedmiot nie będący pancerzem w slocie Pancerz (stare zapisy) wraca na właściwy slot albo do magazynu
  if (s.equipped.armor) {
    const aid = typeof s.equipped.armor === "string" ? s.equipped.armor : s.equipped.armor.id;
    if (ITEMS[aid] && ITEMS[aid].type !== "armor") {
      s.equipped.armor = null;
      if (ITEMS[aid].type === "helmet" && !s.equipped.helmet) s.equipped.helmet = aid;
      else if (s.stash) addToContainer(s.stash, aid, 1);
    }
  }

  // Inicjalizacja hydroponiki
  s.hydroponics = s.hydroponics || {
    lastCheck: Date.now(),
    food: 1,
    water: 1
  };

  const st = playerStats(s);
  const stashDim = stashSizeForLevel(s.ship.modules.Stash.level);
  s.stash = toContainer(s.stash, stashDim[0], stashDim[1], true);
  s.stash.w = stashDim[0];
  s.stash.h = stashDim[1];

  s.loadout = toContainer(s.loadout, 8, st.bagRows, false);
  // Pocket safe: rośnie z poziomem postaci (2x2 -> 2x3 na 10 -> 3x3 na 20 i 30), przedmioty przeżywają śmierć
  const pk = pocketSizeForLevel(s.level || 1);
  s.pocket = toContainer(s.pocket, pk[0], pk[1], false);
  s.pocket.w = pk[0];
  s.pocket.h = pk[1];
  s.loadout.w = Math.max(s.loadout.w, 8);
  s.loadout.h = Math.max(s.loadout.h, st.bagRows);
  applyBackpackSize(s);

  if (!s.kitGiven) {
    (KITS[s.kit] || []).forEach(([id, qty]) => addToContainer(s.loadout, id, qty));
    // Startowy zestaw od razu wyposażony: broń, pancerz, hełm, plecak
    s.equipped = s.equipped || { armor: null, ranged: null, ranged2: null, melee: null, backpack: null, helmet: null, activeWeapon: "ranged" };
    (KITS[s.kit] || []).forEach(([id]) => {
      const it = ITEMS[id];
      if (!it || countItem(s.loadout, id) < 1) return;
      let slot = null;
      if (it.type === "weapon") slot = it.ammo ? (s.equipped.ranged ? null : "ranged") : (s.equipped.melee ? null : "melee");
      else if (it.type === "armor") slot = s.equipped.armor ? null : "armor";
      else if (it.type === "helmet") slot = s.equipped.helmet ? null : "helmet";
      else if (it.type === "backpack") slot = s.equipped.backpack ? null : "backpack";
      if (slot) equipItem(s, id, slot);
    });
    s.lastLoadout = summarize(s.loadout);
    s.kitGiven = true;
  }
  s.lastLoadout = s.lastLoadout || [];

  return s;
}

function loadSave() {
  const key = `saveSlot_${getSlot()}`;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return normalizeSave(JSON.parse(raw));
  } catch (err) {
    // Uszkodzony zapis: nie wywalamy gry, a surowe dane zostają w kopii zapasowej
    console.warn("Uszkodzony zapis, tworzę kopię:", err);
    try {
      localStorage.setItem(key + "_backup", raw);
    } catch (e) {
      /* brak miejsca w pamięci przeglądarki - trudno, zapis i tak jest nieczytelny */
    }
    return null;
  }
}

function writeSave(s) {
  if(window.rankCheck53)try{window.rankCheck53(s)}catch(e){console.warn(e)}
  applyBackpackSize(s);
  localStorage.setItem(`saveSlot_${getSlot()}`, JSON.stringify(s));
}

function moduleActive(s, id) {
  return !!s.ship.modules[id]?.active && (s.ship.modules[id]?.level > 0);
}

function moduleLevel(s, id) {
  return s.ship.modules[id]?.level || 0;
}

// === SEKCJA: STATYSTYKI POSTACI & NIEWIDZIALNE STATYSTYKI ===
function playerStats(s) {
  const t = s.traits || [];
  const sk = s.skills || {};

  const lvlSila = sk.sila?.level || 0;
  const lvlWytrzymalosc = sk.wytrzymalosc?.level || 0;
  const lvlWitalnosc = sk.witalnosc?.level || 0;
  const lvlPrzeszukiwanie = sk.przeszukiwanie?.level || 0;
  const lvlPercepcja = sk.percepcja?.level || 0;
  const lvlBron = sk.bronPalna?.level || 0;
  const lvlMedycyna = sk.medycyna?.level || 0;
  const lvlInzynieria = sk.inzynieria?.level || 0;
  const lvlMetabolizm = sk.metabolizm?.level || 0;
  const lvlPrzetrwanie = sk.przetrwanie?.level || 0;

  // Niewidzialne statystyki bazowe
  let luck = 0;
  let critChance = 5; // bazowo 5%
  let immunity = 0;
  let intuition = 0;
  let stealth = 0;
  let scavenger = 0;
  let adrenaline = 0;
  let maxSkillCap = s.maxSkillCap || 30;

  // Zliczanie z wybranych perków
  t.forEach((traitName) => {
    const p = findPerkDef(traitName);
    if (!p || !p.stats) return;
    p.stats.forEach((m) => {
      const v = parseFloat(m.val) || 0;
      if (m.stat === "luck") luck += v;
      if (m.stat === "critChance") critChance += v;
      if (m.stat === "immunity") immunity += v;
      if (m.stat === "intuition") intuition += v;
      if (m.stat === "stealth") stealth += v;
      if (m.stat === "scavenger") scavenger += v;
      if (m.stat === "adrenaline") adrenaline += v;
      
    });
  });

  // Dodatkowy wpływ umiejętności na ukryte statystyki
  luck += lvlPrzeszukiwanie * 1.5;
  intuition += lvlPercepcja * 2.5;
  immunity += lvlPrzetrwanie * 2.0;
  stealth += lvlWytrzymalosc * 1.0;
  scavenger += lvlInzynieria * 2.0;

  const hasTrait = (name) => t.includes(name) || t.some((x) => {
    const p = findPerkDef(x);
    return p && (p.name === name || p.id === name);
  });

  return {
    // Niewidzialne statystyki
    luck,
    critChance: Math.max(1, critChance + helmetBonus(s, "critChance")),
    dodgeChance: helmetBonus(s, "dodgeChance"),
    ammoSaveChance: helmetBonus(s, "ammoSaveChance") + lvlBron * (2 / 30), // Broń Palna: 2% na poziomie 30
    immunity,
    intuition,
    stealth,
    scavenger,
    adrenaline,
    maxSkillCap,

    // Główne parametry
    bagRows: 5 + (hasTrait("Silny") ? 1 : 0) + (s.planet === "Kepler-452 b" ? 1 : 0),
    meleeMult: (hasTrait("Silny") ? 1.25 : 1) * (1 + lvlSila * 0.03),
    rangedAcc: (hasTrait("Krótkowidz") || hasTrait("Krotkowidz") ? 0.8 : 1) * (1 + lvlBron * 0.015),
    rangedDmgMult: 1 + lvlBron * 0.02,
    rangedRangeMul: 1 + lvlBron * 0.004, // Broń Palna: zasięg +12% na poziomie 30
    rangedRecoilMul: 1 - lvlBron * (0.35 / 30), // Broń Palna: odrzut do -35% na poziomie 30
    xpMult: hasTrait("Bystry") ? 1.25 : 1,
    fleeMod: (hasTrait("Astmatyk") ? -0.15 : 0) + (s.planet === "Kepler-452 b" ? -0.1 : 0) + lvlWytrzymalosc * 0.02 + stealth * 0.005,
    rareMult: (hasTrait("Pechowiec") ? 0.6 : 1) * (1 + lvlPrzeszukiwanie * 0.025) * (1 + Math.max(-0.5, luck * 0.01)),
    bonusLootChance: Math.max(0, luck * 0.01),
    healMult: 1 + lvlMedycyna * 0.04,
    bonusHp: lvlWitalnosc * 3,
    resist: {
      frost: (s.planet === "TRAPPIST-1 e" ? 0.1 : 0) + lvlPrzetrwanie * 0.015 + immunity * 0.005,
      radiation: (s.planet === "Ross-128 b" ? 0.15 : 0) + lvlPrzetrwanie * 0.015 + immunity * 0.005,
      toxic: Math.min(.85,Math.max(0, immunity * 0.01) + lvlPrzetrwanie * .015),
    },
  };
}

const FISTS = { name: "Pięści", dmg: [2, 4], acc: 0.9 };

function bestWeapon(cont) {
  let best = FISTS;
  let bestAvg = 3;
  cont.items.forEach((r) => {
    const it = ITEMS[r.id];
    if (!it || it.type !== "weapon") return;
    if (it.ammo && countItem(cont, it.ammo) < 1) return;
    const avg = (it.dmg[0] + it.dmg[1]) / 2;
    if (avg > bestAvg) {
      best = { ...it, id: r.id };
      bestAvg = avg;
    }
  });
  return best;
}

// Pancerz liczy się tylko z slotu Pancerz (nie z plecaka, nigdy hełm)
function bestArmor(cont) {
  const a = typeof save !== "undefined" && save && save.equipped ? save.equipped.armor : null;
  const id = a ? (typeof a === "string" ? a : a.id) : null;
  const it = id && ITEMS[id];
  return it && it.type === "armor" ? it : null;
}

// Akcelerator AX (slot Akcelerator): tylko do broni palnej o niskim tierze (wartość < 1500)
function axCompatible49(s){
 const slot=s?.equipped?.ranged;
 const w=ITEMS[slot?.id||slot];
 return !!w?.ammo && (w.value||0)<1500;
}
function activeAccelerator(w) {
  const m = typeof save !== "undefined" && save && save.equipped ? save.equipped.mod : null;
  const id = m ? (typeof m === "string" ? m : m.id) : null;
  const it = id && ITEMS[id];
  if (!it || it.type !== "mod" || !w || !w.ammo || (w.value || 0) >= 1500) return null;
  return it;
}

// === SEKCJA: DOŚWIADCZENIE I ROZWÓJ SKILLI ===
function xpForLevel(l) {
  return Math.round(100 + 72*l + 1.6*l*l);
}

function grantXp(s, amount) {
  s.xp += amount;
  let ups = 0;
  while (s.level<50 && s.xp >= xpForLevel(s.level)) {
    s.xp -= xpForLevel(s.level);
    s.level++;
    // Maks. HP rośnie z poziomu tylko co 5 poziomów (+10). Resztę daje Witalność.
    if (s.level % 5 === 0) {
      s.maxHp += 10;
      s.hp = Math.min(s.maxHp, s.hp + 10);
    }
    ups++;
  }
  if(s.level>=50)s.xp=0;
  return ups;
}

// Koszt XP do następnego poziomu umiejętności (odporny na brak xpFormula, np. po edycji w panelu admina)
function skillXpReq(def, lvl) {
  return typeof def?.xpFormula === "function" ? def.xpFormula(lvl) : 60 * (lvl + 1);
}

function grantSkillXp(s, skillId, amount) {
  s.skills = s.skills || {};
  const sk = s.skills[skillId] || { level: 0, xp: 0 };
  s.skills[skillId] = sk;
  const maxCap = s.maxSkillCap || 30;
  if (sk.level >= maxCap) return 0;

  const bonus=(s.traits||[]).flatMap(name=>findPerkDef(name)?.stats||[]).reduce((sum,m)=>sum+(m.stat==="training"?Number(m.val):0),0);
  sk.xp = (Number(sk.xp)||0) + amount*(1+bonus/100);
  let ups = 0;
  const def = typeof SKILLS !== "undefined" ? SKILLS[skillId] : null;
  const formula = (lvl) => skillXpReq(def, lvl);

  while (sk.level < maxCap && sk.xp >= formula(sk.level)) {
    sk.xp -= formula(sk.level);
    sk.level++;if(sk.level===maxCap)sk.xp=0;
    ups++;
  }
  return ups;
}

// Skrzynia z amunicją: 3 różne rodzaje amunicji, każdy stos to 60–100% pełnego stosu.
function unpackAmmoCrate() {
  const ids = Object.keys(ITEMS).filter((k) => ITEMS[k].type === "ammo");
  const picked = [];
  while (picked.length < 3 && ids.length) picked.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]);
  return picked.map((id) => ({ id, qty: Math.max(1, Math.round(ITEMS[id].stack * (0.6 + Math.random() * 0.4))) }));
}

// Dokumentacja umiejętności: +n pełnych poziomów losowej umiejętności, która nie jest na maksimum. Zwraca id umiejętności.
function applySkillDoc(s, n) {
  s.skills = s.skills || {};
  const cap = s.maxSkillCap || 30;
  const keys = Object.keys(typeof SKILLS !== "undefined" ? SKILLS : {});
  const pool = keys.filter((k) => ((s.skills[k] || {}).level || 0) < cap);
  if (!pool.length) return null;
  const id = pool[Math.floor(Math.random() * pool.length)];
  const sk = s.skills[id] || { level: 0, xp: 0 };
  s.skills[id] = sk;
  sk.level = Math.min(cap, sk.level + n);
  sk.xp = 0;
  return id;
}

// === SEKCJA: DEDYKOWANE SLOTY WYPOSAŻENIA (PANCERZ, PALNA, BIAŁA) ===
function hasHolster(s) {
  if (!s) return false;
  return (
    countItem(s.stash, "holster") > 0 ||
    countItem(s.loadout, "holster") > 0 ||
    (s.equipped && (s.equipped.holster === "holster" || s.equipped.ranged2)) ||
    (s.traits && s.traits.some((t) => t.toLowerCase().includes("kabura")))
  );
}

// Hełm (slot Hełm): jeden hełm = jedna statystyka (helmetStat) albo pancerz (def).
function equippedHelmetItem(s) {
  const eq = s && s.equipped && s.equipped.helmet;
  const id = eq ? (typeof eq === "string" ? eq : eq.id) : null;
  return id && ITEMS[id] ? ITEMS[id] : null;
}
function helmetBonus(s, key) {
  const it = equippedHelmetItem(s);
  return it && it.helmetStat && it.helmetStat[key] ? it.helmetStat[key] : 0;
}
function equippedHelmetDef(s) {
  const it = equippedHelmetItem(s);
  return it && it.def ? it.def : 0;
}

// Plecak (slot Plecak): wysokość zestawu na rajd zależy od założonego plecaka.
// Bazowo: cechy/planeta (playerStats). Przedmioty, które wypadają poza nowy rozmiar, wracają do magazynu.
function backpackRowsFor(s) {
  const eq = s.equipped && s.equipped.backpack;
  const id = eq ? (typeof eq === "string" ? eq : eq.id) : null;
  if (id && ITEMS[id] && ITEMS[id].bagRows) return ITEMS[id].bagRows;
  return playerStats(s).bagRows;
}

function applyBackpackSize(s) {
  if (!s || !s.loadout) return;
  const rows = backpackRowsFor(s);
  s.loadout.w = Math.max(s.loadout.w || 8, 8);
  s.loadout.h = rows;
  if (!s.loadout.items) return;
  const keep = [];
  s.loadout.items.forEach((o) => {
    const sz = ITEMS[o.id] ? ITEMS[o.id].size : [1, 1];
    const hh = o.r ? sz[0] : sz[1];
    if ((o.y || 0) + hh <= rows) {
      keep.push(o);
    } else if (o.inner) {
      placeInstance(s.stash, o);
    } else {
      addToContainer(s.stash, o.id, o.qty || 1, { uses:o.uses, up: o.up, mods: o.mods });
    }
  });
  s.loadout.items = keep;
}

// Zakładanie/zdejmowanie plecaka w raidzie: siatka rajdu (raid.bag) też musi przejąć nowy rozmiar
function syncRaidBag(s) {
  applyBackpackSize(s);
  if (typeof raid !== "undefined" && raid && raid.bag && s === save) {
    raid.bag.w = s.loadout.w;
    raid.bag.h = s.loadout.h;
    if (typeof renderGrid === "function" && typeof bagView !== "undefined" && bagView) renderGrid(bagView);
  }
}

function equipItem(s, itemId, slot, fromCont, inst) {
  if (!s || !ITEMS[itemId]) return false;
  s.equipped = s.equipped || { armor: null, ranged: null, ranged2: null, melee: null, backpack: null, helmet: null, activeWeapon: "ranged" };
  const it = ITEMS[itemId];

  let valid = false;
  if (slot === "armor" && it.type === "armor") valid = true;
  if (slot === "ranged" && it.type === "weapon" && it.ammo) valid = true;
  if (slot === "ranged2" && it.type === "weapon" && it.ammo && hasHolster(s)) valid = true;
  if (slot === "melee" && it.type === "weapon" && !it.ammo) valid = true;
  if (slot === "backpack" && it.type === "backpack") valid = true;
  if (slot === "helmet" && it.type === "helmet") valid = true;
  if (slot === "mod" && it.type === "mod") { // akcelerator tylko przy założonej broni palnej o niskim tierze
    valid = axCompatible49(s);
  }

  if (!valid) return false;

  // Jeśli slot jest zajęty, spróbuj odłożyć poprzedni przedmiot do siatki
  if (s.equipped[slot]) {
    const prevId = typeof s.equipped[slot] === "string" ? s.equipped[slot] : s.equipped[slot].id;
    const prevUp = s.equipped[slot + "Up"];
    const dest = fromCont || s.stash || s.loadout;
    const left = addToContainer(dest, prevId, 1, {mods:s.equipped[slot+"Mods"]});
    if (left > 0) {
      const altDest = dest === s.stash ? s.loadout : s.stash;
      const leftAlt = addToContainer(altDest, prevId, 1, {mods:s.equipped[slot+"Mods"]});
      if (leftAlt > 0) return false; // Brak miejsca na stary przedmiot
      setNewestUp(altDest, prevId, prevUp);
    } else setNewestUp(dest, prevId, prevUp);
  }

  // Usuń zakładany przedmiot z siatki źródłowej
  if (fromCont && inst) {
    consumeInst(fromCont, inst, 1);
  } else if (fromCont) {
    removeById(fromCont, itemId, 1);
  } else {
    if (countItem(s.loadout, itemId) > 0) removeById(s.loadout, itemId, 1);
    else if (countItem(s.stash, itemId) > 0) removeById(s.stash, itemId, 1);
  }

  s.equipped[slot] = itemId;
  s.equipped[slot+"Mods"]=inst?.mods?{...inst.mods}:null;
  s.equipped[slot + "Up"] = inst && inst.up !== undefined ? inst.up : null; // v.1.99.102: poziom ulepszenia zostaje przy broni
  if (slot === "backpack") syncRaidBag(s); // plecak od razu powiększa zestaw na rajd
  return true;
}

// Czy w zestawie leżą przedmioty, które są w rzędach dodanych przez plecak (zdjęcie plecaka by je zgubiło)
function backpackHasOverflow(s) {
  if (!s || !s.loadout || !s.loadout.items) return false;
  const base = playerStats(s).bagRows;
  return s.loadout.items.some((o) => {
    const sz = ITEMS[o.id] ? ITEMS[o.id].size : [1, 1];
    const hh = o.r ? sz[0] : sz[1];
    return (o.y || 0) + hh > base;
  });
}

function unequipItem(s, slot, targetCont) {
  if (!s || !s.equipped || !s.equipped[slot]) return false;
  if (slot === "backpack" && backpackHasOverflow(s)) return false; // blokada: przedmioty w rzędach plecaka by zginęły
  if (slot === "backpack" && typeof raid !== "undefined" && raid && raid.bag && s === save) { // to samo w raidzie
    const base = playerStats(s).bagRows;
    const over = raid.bag.items.some((o) => { const sz = ITEMS[o.id] ? ITEMS[o.id].size : [1, 1]; return (o.y || 0) + (o.r ? sz[0] : sz[1]) > base; });
    if (over) return false;
  }
  const itemId = typeof s.equipped[slot] === "string" ? s.equipped[slot] : s.equipped[slot].id;
  const dest = targetCont || s.stash || s.loadout;

  const upVal = s.equipped[slot + "Up"];
  let left = addToContainer(dest, itemId, 1, {mods:s.equipped[slot+"Mods"]});
  if (left > 0) {
    const altDest = dest === s.stash ? s.loadout : s.stash;
    left = addToContainer(altDest, itemId, 1, {mods:s.equipped[slot+"Mods"]});
    if (left > 0) return false; // Brak miejsca na odłożenie przedmiotu
    setNewestUp(altDest, itemId, upVal);
  } else setNewestUp(dest, itemId, upVal);

  s.equipped[slot] = null;
  s.equipped[slot+"Mods"]=null;
  s.equipped[slot + "Up"] = null;
  if (slot === "backpack") syncRaidBag(s);
  return true;
}

// Progi reputacji na Tier. Tier 1 wymaga ukończenia całego Tieru 0 danego handlarza (210 pkt).
// Tier 2 wymaga ukończenia całego Tieru 1 (290 pkt). Zmieniając, sprawdź też nextTarget w hideout.js.
const TRADER_TIER_THRESHOLDS = { 1: 210, 2: 500, 3: 800 };
// Wyjątki progów dla konkretnych handlarzy (reszta korzysta z TRADER_TIER_THRESHOLDS)
const TRADER_TIER_OVERRIDES = { trader5: { 1: 180 } }; // Haker Val: Tier 1 z zadań Tier 0 (suma 210 rep)

function traderTierThreshold(traderId, tier) {
  const o = TRADER_TIER_OVERRIDES[traderId];
  return (o && o[tier]) || TRADER_TIER_THRESHOLDS[tier];
}

function getTraderTier(s, traderId) {
  if (!s || !s.traderRep) return 0;
  const rep = s.traderRep[traderId] || 0;
  if (rep >= traderTierThreshold(traderId, 3)) return 3;
  if (rep >= traderTierThreshold(traderId, 2)) return 2;
  if (rep >= traderTierThreshold(traderId, 1)) return 1;
  return 0;
}

function resist26(points, melee=false){
  return Math.min(.60,points/(points+18))*(melee?.75:1);
}
function armor26(){
  return (bestArmor()?.def||0)+equippedHelmetDef(save);
}
function mitigate26(raw, melee=false){
  if(raw<=0)return 0;
  return Math.max(1,Math.round(raw*(1-resist26(armor26(),melee))));
}
