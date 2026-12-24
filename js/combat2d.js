// === WALKA W WIDOKU 2D ===
// Wrogowie na żywo w pokojach (tylko tryb 2D). Strzelanie: SPACJA (przytrzymaj = ogień), celowanie:
// Auto (najbliższy wróg w zasięgu) albo Mysz (celownik za kursorem, LPM = ogień). Każda broń ma inną mechanikę.

const V2C = {
  held: false, queued: false, cool: 0, recoil: 0, charge: 0, burst: 0, burstT: 0,
  bullets: [], flashes: [], mouse: null, rooms: {}, fx: [], piles: {},
};

// Zachowanie wroga: rush (biegnie i gryzie), patrol (patroluje, potem biegnie), shooter (trzyma dystans i strzela)
// Mechanika każdego wroga w 2D: zachowanie + parametry (prędkość, zasięg, cooldown, seria, czas stania)
const V2C_MECH = {
 unit48_9:{"beh": "heavy", "speed": 44, "radius": 76, "windup": 1.5, "cd": 3},
 unit48_8:{"beh": "stalker", "speed": 98, "cool": 1, "cd": 2},
 unit48_7:{"beh": "runner", "speed": 165, "cool": 0.95},
 unit48_6:{"beh": "shooter", "range": 265, "shots": 3, "cool": 1.9},
 unit48_5:{"beh": "shooter", "range": 475, "shots": 1, "cool": 2.1},
 unit48_4:{"beh": "shooter", "range": 345, "shots": 2, "cool": 1.5},
 unit48_3:{"beh": "heavy", "speed": 39, "radius": 81, "windup": 1.25, "cd": 2.7},
 unit48_2:{"beh": "spitter", "range": 220, "stand": 1.4},
 unit48_1:{"beh": "runner", "speed": 136, "cool": 0.85},
 unit48_0:{"beh": "shooter", "range": 465, "shots": 4, "cool": 2.3},
  zombie_walker: { beh: "rush", speed: 40, cool: 1.2 },
  zombie_crawler: { beh: "rush", speed: 52, cool: 0.9 },
  zombie_spitter: { beh: "spitter", range: 170, stand: 1.2 },
  zombie_brute: { beh: "heavy", speed: 34, radius: 72, windup: 1.4, cd: 2.6 },
  raider: { beh: "shooter", range: 360, cool: 1.6 },
  infected_runner: { beh: "runner", speed: 150, cool: 0.7 },
  infected_stalker: { beh: "stalker", speed: 95, cd: 2.2, cool: 0.9 },
  infected_spitter_heavy: { beh: "spitter", range: 150, stand: 2 },
  infected_brute_miner: { beh: "heavy", speed: 38, radius: 78, windup: 1.2, cd: 2.4 },
  titan_raider: { beh: "shooter", range: 380, cool: 2.0, shots: 3 },
  archive_mother: { beh: "boss", r: 26, speed: 50 },
  vega_guard: { beh: "shooter", speed: 34 },
  vega_soldier: { beh: "shooter", speed: 40 },
  vega_mini_boss: { beh: "heavy", speed: 30, radius: 84, windup: 1.6, cd: 3.2 },
  signal_warden: { beh: "boss", r: 26, speed: 46, warden: true },
  szeptoszczur: { beh: "rush", speed: 95, cool: 0.8 },
  ecruwol: { beh: "pounce" },
  kornik_szumowy: { beh: "rush", speed: 70, cool: 0.7 },
  drapowiec: { beh: "drapowiec", speed: 30 }, // hak przyciąga gracza, potem koło (patrz DRAP)
  zjawa_chor: { beh: "phantom", speed: 24 },
  choir_glos: { beh: "boss", speed: 44 }, // boss AI (faza: idzie na środek, minigra, nieśmiertelność); wcześniej "heavy" omijał fazy i gonił gracza
  choir_wyznawca: { beh: "rush", speed: 73, cool: 0.9 }, // -15% prędkości (było 86); po uderzeniu zygzakuje wokół gracza 3 s
  choir_spiewak: { beh: "shooter", range: 360, cool: 1.4 },
  choir_kantor: { beh: "shooter", range: 340, cool: 2.0, shots: 3 },
  choir_dyrygent: { beh: "shooter", range: 400, cool: 1.2 },
  // Wega IV: zarażeni lodu
  frost_shambler: { beh: "rush", speed: 58, cool: 0.9, chillSlow: 1.5 },          // po trafieniu gracz zwalnia na 1.5 s
  frost_burrower: { beh: "stalker", speed: 95, cd: 2.2, cool: 0.9 },              // wychodzi z zasadzki
  frost_spitter: { beh: "shooter", range: 170, cool: 1.4, shots: 2, slow: true }, // pociski spowalniają
  frost_colossus: { beh: "heavy", speed: 30, radius: 78, windup: 1.5, cd: 2.8, shieldN: 3, freezeZone: true }, // tarcza 3, mrozi strefę
  // Wega IV: ludzie
  wega_engineer: { beh: "shooter", range: 350, cool: 1.6 },
  wega_cryotech: { beh: "shooter", range: 330, cool: 1.8, slow: true },
  // Tau Ceti: zarażone zwierzęta
  tau_raven: { beh: "pounce" },
  tau_fox: { beh: "rush", speed: 110, cool: 0.8 },
};
const V2C_BEHAVIOUR = Object.fromEntries(Object.entries(V2C_MECH).map(([k, v]) => [k, v.beh]));
// Tura w trybie 2D = sekundy (licznik burzy, ewakuacji)
const V2D_TURN_S = 9;
const V2C_COLOR = { rush: "#f87171", patrol: "#fb923c", shooter: "#c084fc" };
// Wrogowie zaczynają "odwróceni" (nie zauważyli). Budzą się z bliska, po strzale albo przeszukiwaniu pokoju.
const V2C_AGGRO = 110;
function v2cBossAlive() { const r = V2C.rooms[raid.node]; return !!(r && r.enemies.some((e) => e.boss && e.alive)); }
function v2cAlertRoom() { const r = V2C.rooms[raid.node]; if (r) r.alerted = true; }

// Mechanika strzału według kategorii broni
const V2C_WEAPON = {
  pistol: { cool: 0.42, range: 330, spread: 2, auto: false, dmgMul: 1 },
  smg: { cool: 0.085, range: 300, spread: 6, auto: true, dmgMul: 0.8 },
  rifle: { cool: 0.15, range: 400, spread: 1, auto: true, recoil: 1.2, recoilMax: 9, dmgMul: 1 },
  heavy: { cool: 0.6, range: 360, spread: 3, auto: false, burst: 3, dmgMul: 1.2 },
  plasma: { cool: 0.25, range: 380, spread: 1, auto: true, dmgMul: 1.1 },
  shotgun: { cool: 0.8, range: 220, spread: 2.2, pellets: 6, auto: false, pelletMul: 0.45 }, // rozrzut śrutu -70% (było 17)
  sniper: { cool: 0.3, range: 640, spread: 0, auto: false, charge: 1.1, dmgMul: 2.2 },
  melee_short: { melee: true, reach: 54, arc: 70, cool: 0.45, dmgMul: 1 },
  melee_long: { melee: true, reach: 82, arc: 60, cool: 0.7, dmgMul: 1 },
  fists: { melee: true, reach: 50, arc: 80, cool: 0.38, dmgMul: 0.7 },
};

// Styl zwarcia per broń: czas zamachu (dur), zasięg, łuk, cooldown, kolor, rodzaj ruchu
// style: swing (poziomy zamach), chop (uderzenie z góry), stab (dźgnięcie), jab (seria dźgnięć pięściami)
const V2C_MELEE_STYLE = {
  wrench:       { style: "swing", reach: 60, arc: 90,  cool: 0.5,  dur: 0.22, col: "148,163,184" },
  crowbar:      { style: "swing", reach: 66, arc: 80,  cool: 0.6,  dur: 0.30, col: "203,213,225" },
  machete:      { style: "swing", reach: 84, arc: 100, cool: 0.6,  dur: 0.28, col: "163,230,53" },
  axe_fire:     { style: "chop",  reach: 78, arc: 110, cool: 0.95, dur: 0.45, col: "249,115,22" },
  sledge_heavy: { style: "chop",  reach: 76, arc: 100, cool: 1.1,  dur: 0.50, col: "251,191,36" },
  stun_baton:   { style: "swing", reach: 58, arc: 60,  cool: 0.45, dur: 0.18, col: "56,189,248" },
  combat_knife: { style: "stab",  reach: 50, arc: 24,  cool: 0.32, dur: 0.16, col: "226,232,240" },
  knife_throw:  { style: "stab",  reach: 48, arc: 24,  cool: 0.32, dur: 0.16, col: "226,232,240" },
  choir_blade:  { style: "swing", reach: 80, arc: 90,  cool: 0.6,  dur: 0.26, col: "167,139,250" },
  choir_maul:   { style: "chop",  reach: 84, arc: 110, cool: 1.0,  dur: 0.50, col: "192,132,252" },
  warden_blade: { style: "swing", reach: 90, arc: 70,  cool: 0.5,  dur: 0.22, col: "240,171,252" },
  void_blade:   { style: "swing", reach: 92, arc: 80,  cool: 0.5,  dur: 0.22, col: "124,58,237" },
  fists:        { style: "jab",   reach: 46, arc: 50,  cool: 0.5,  dur: 0.10, col: "156,163,175", jabs: 2, jabDmg: 12 },
};
function v2cMeleeMerge(spec, w) {
  // Obiekt broni z ITEMS nie zawsze ma pole id: szukamy klucza po referencji
  const id = w && (w.id || Object.keys(ITEMS).find((k) => ITEMS[k] === w));
  const fb = spec.reach >= 70 ? { style: "swing", dur: 0.3, col: "203,213,225" } : { style: "swing", dur: 0.2, col: "226,232,240" };
  // Noże (kategoria melee_short) zawsze dźgają, nigdy nie robią zamachu
  const knifeFb = { style: "stab", reach: 48, arc: 24, cool: 0.32, dur: 0.16, col: "226,232,240" };
  const st = (id && V2C_MELEE_STYLE[id]) || (w && w.name === "Pięści" ? V2C_MELEE_STYLE.fists : null)
    || (w && w.category === "melee_short" ? knifeFb : null) || fb;
  const merged = Object.assign({}, spec, st);
  if (merged.reach) merged.reach = Math.round(merged.reach * 1.1); // postać +10%: zasięg zwarcia też +10%
  return merged;
}

// === EFEKTY: iskry, rozbłyski, pierścienie, liczby obrażeń ===
function fxSpark(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 180;
    V2C.fx.push({ k: "p", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.25 + Math.random() * 0.25, max: 0.5, color, size: 1.5 + Math.random() * 2 });
  }
}
function fxRing(x, y, color, r) { V2C.fx.push({ k: "r", x, y, color, r, life: 0.3, max: 0.3 }); }
// color w formacie "r,g,b" (do gradientu)
function fxLight(x, y, color, r, life) { V2C.fx.push({ k: "l", x, y, color, r, life, max: life }); }
function fxNum(x, y, n, color, big) { V2C.fx.push({ k: "n", x, y, text: String(n), color, life: 0.7, max: 0.7, big: !!big }); }
function v2cGroundCount(g) { return g.items.reduce((s, o) => s + o.qty, 0); }

function getAimMode() {
  try { return localStorage.getItem("aimMode") === "auto" ? "auto" : "mouse"; } catch (e) { return "mouse"; } // domyślnie celowanie myszą
}
function toggleAimMode() {
  try { localStorage.setItem("aimMode", getAimMode() === "mouse" ? "auto" : "mouse"); } catch (e) {}
  refreshAimModeButton();
}
function refreshAimModeButton() {
  const b = document.getElementById("btn-aim-mode");
  if (b) b.textContent = getAimMode() === "mouse" ? "Celowanie: Mysz" : "Celowanie: Auto (SPACJA)";
}

function v2cSpec() {
  const w = getActiveWeaponObject();
  // Pięści (brak broni palnej) i broń biała zawsze idą ścieżką zwarcia, nie jako pocisk
  if (w === FISTS || w.name === "Pięści") return { w, spec: V2C_WEAPON.fists };
  if (!w.ammo && V2C_WEAPON[w.category]) return { w, spec: V2C_WEAPON[w.category] };
  return { w, spec: V2C_WEAPON[w.category] || V2C_WEAPON.rifle };
}
function v2cArr(a, fallback) {
  if (Array.isArray(a)) { const r = randInt(a[0], a[1]); return Number.isFinite(r) ? r : fallback; }
  return typeof a === "number" && Number.isFinite(a) ? a : fallback;
}
// Statystyki z cech/perków/umiejętności (st = playerStats) działające w 2D
function v2dStat(k) { return (st && st[k]) || 0; }
function v2cRollDmg(w, spec, pellet) {
  const statMul = spec.melee ? (st && st.meleeMult ? st.meleeMult : 1) : (st && st.rangedDmgMult ? st.rangedDmgMult : 1);
  const adr = raid.hp < save.maxHp * 0.35 ? 1 + v2dStat("adrenaline") / 100 : 1; // Adrenalina: bonus przy HP < 35%
  const crit = Math.random() * 100 < (st && st.critChance ? st.critChance : 0) ? 1.75 : 1; // Krytyczne uderzenie x1.75
  const acc = activeAccelerator(w), accMul = acc && acc.dmgBonus ? 1 + acc.dmgBonus + 0.035 * acc.tier : 1; // Akcelerator AX: +10/20/30% + 3,5% za tier
  const accFlat = acc ? [2, 3, 4][(acc.tier || 1) - 1] : 0; // Akcelerator AX: stałe +2/+3/+4 obrażeń
  const upM = upDmgMul(upOfWeapon(w)); // v.1.99.102: poziom ulepszenia broni
  // Przy oddychaniu na postoju precyzyjne strzały mają stabilne obrażenia.
  const roll=!spec.melee && Array.isArray(w.dmg)
    ? Math.round(w.dmg[0]+(w.dmg[1]-w.dmg[0])*(.38+.24*gunFX.steady))
    : v2cArr(w.dmg,6);
  const v = Math.round(roll * 1.5 * upM * (spec.dmgMul || 1) * (pellet ? (spec.pelletMul || 1) : 1) * (save.globalBuffs?.nebula > 0 ? 1.1 : 1) * statMul * adr * crit * accMul) + accFlat;
  V2C.lastCrit = crit > 1; // znacznik krytyka dla ostatniego rzutu obrażeń
  return Number.isFinite(v) ? Math.max(1, v) : 1;
}
// Stałe obrażenia zwarcia (np. pięści) z mnożnikami cech: siła, adrenalina, krytyk
function v2dMeleeMod(n) {
  const adr = raid.hp < save.maxHp * 0.35 ? 1 + v2dStat("adrenaline") / 100 : 1;
  const crit = Math.random() * 100 < (st && st.critChance ? st.critChance : 0) ? 1.75 : 1;
  V2C.lastCrit = crit > 1;
  return Math.max(1, Math.round(n * (st && st.meleeMult ? st.meleeMult : 1) * adr * crit));
}
// Unik (helm/cechy): losowe odbicie ciosu lub pocisku wroga
function v2dDodge() {
  if (Math.random() * 100 < v2dStat("dodgeChance")) { fxNum(V2D.x, V2D.y - 18, "UNIK", "#67e8f9"); return true; }
  return false;
}
// Odporność na toksyny (Odporność): zmniejsza obrażenia żółci i kwasu
function v2dToxic(n) { return Math.max(1, Math.round(n * (1 - Math.min(0.9, (st && st.resist ? st.resist.toxic : 0) || 0)))); }
function v2cRoomEnemies() {
  const room = V2C.rooms[raid.node];
  return room ? room.enemies : [];
}
function v2cBlocked(x, y, pad = 13) {
  return (V2D.obs || []).some((o) => x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad);
}

// Wywoływane z startCombat (raid.js) w trybie 2D: zamiast turowej walki wrogowie pojawiają się w pokoju
// Wariant wroga (rzadki): 1% + 0,033%/poziom na każdego zwykłego wroga
// Szansa na wypaczonego: 1% na poziomie 1, +0,033% za każdy kolejny poziom gracza
function v2dVariantChance() {
  const L = Math.max(1, (save && save.level) || 1);
  return 0.01 + 0.00033 * (L - 1);
}
const V2D_VARIANT_PREFIX = "Wypaczony";

// Losowa liczba wrogów zależna od wielkości pokoju (puste pokoje są możliwe)
function v2dRollCount(big) {
  const pick = (pairs) => {
    const tot = pairs.reduce((a, [, w]) => a + w, 0);
    let r = Math.random() * tot;
    for (const [n, w] of pairs) { r -= w; if (r < 0) return n; }
    return pairs[pairs.length - 1][0];
  };
  if (big) {
    // duży pokój: 2-4 wrogów – 3 w 55%, 2 w 25%, 4 w 20%
    return pick([[2, 25], [3, 55], [4, 20]]);
  }
  // mniejszy pokój: 0-4, najczęściej 1-2
  return pick([[0, 14], [1, 26], [2, 26], [3, 20], [4, 14]]);
}

// Pula typów wrogów mapy: zlecony wróg ma największą wagę, reszta mapy mniejszą
function v2dEnemyPool(listedId) {
  listedId=local28(raidMapKey(),listedId);

  const pool = new Map();
  pool.set(listedId, 6);
  const cur = typeof raid !== "undefined" && raid ? MAP.nodes[raid.node] : null;
  if (cur && cur.poolOnly) return [...pool.entries()]; // pokój z własnym składem wrogów (np. laboratorium Wegi-7)
  // dodatkowa pula mapy (np. Wega IV, Tau Ceti): wrogowie spoza węzłów
  if (MAP.enemyPool) for (const [eid, w] of MAP.enemyPool) if (ENEMIES[eid] && !pool.has(eid)) pool.set(eid, w);
  for (const id of Object.keys(MAP.nodes || {})) {
    const n = MAP.nodes[id];
    if (!n || !n.enemy || n.enemy.boss || n.poolOnly) continue; // zamknięte laboratoria (poolOnly) nie zasilają puli korytarzy
    const eid = n.enemy.id;
    if (!ENEMIES[eid] || ENEMIES[eid].phantom || eid === "zjawa_chor") continue;
    if (!pool.has(eid)) pool.set(eid, 1);
  }
  const m=raidMapKey();
  if(!MAP.tutorial&&m!=="test_arena"&&m!=="tau_e_colony"){
    const ids=m.startsWith("tau_")?[7,8,9]:ENEMIES[listedId]?.strain==="human"?[4,5,6]:[1,2,3];
    for(const i of ids)pool.set("unit48_"+i,i===4?4:2);
  }
  return pool28(m,listedId,[...pool.entries()]);
}

function v2dTryLive(enemyId) {
  enemyId=local28(raidMapKey(),enemyId);
  if (getViewMode() !== "2d" || typeof raid === "undefined" || !raid || raid.over) return false;
  const e = ENEMIES[enemyId];
  if (!e || e.phantom || enemyId === "zjawa_chor") return false;
  if (V2C.rooms[raid.node]) return true;
  const node = MAP.nodes[raid.node];
  if (typeof v2dApplyRoomSize === "function") v2dApplyRoomSize();
  const furn = v2dFurniture(raid.node,node),obs=furn.filter(o=>!o.decal);
  let k = 1; try { k = Number(diffMultFor(MAP.tier != null ? MAP.tier : 1)) || 1; } catch (e) { k = 1; } // raid.js jeszcze się nie wczytał (TDZ przy starcie)
  // Mnożnik liczby wrogów per mapa (min i max skalowane razem): tutorial -45%, Kopuła Tytana -30%
  const mapKey = (typeof params !== "undefined" && params.get("map")) || "tutorial";
  const mapMult = { tutorial: 0.55, titan_dome: 0.7, tau_e_factory: 1.25 }[mapKey] ?? 1;
  // Wega-7: max 2 przeciwników w małym pokoju, max 4 w dużym
  const vegaCap = mapKey === "vega" ? (node && node.big ? 4 : 2) : Infinity;
  let count = e.boss ? 1 : Math.min(vegaCap, Math.round(v2dRollCount(!!(node && node.big)) * mapMult));
  const state23=variant23(raid.node);
  if(!e.boss&&state23==="Posterunek")count=Math.min(vegaCap,count+1);
  if(!e.boss&&state23==="Opuszczony"&&!node.poolOnly)count=Math.max(0,count-2);
  const eligible48=!e.boss&&!node.poolOnly&&!MAP.tutorial&&mapKey!=="test_arena"&&!mapKey.startsWith("tau_");
  const sol48=["ziemia_clinic","jowisz_depths","uran_armory","neptun_relay"].includes(mapKey);
  const hunter48=eligible48&&sol48&&!raid.hunterRolled48;
  if(hunter48)raid.hunterRolled48=true;
  const mini48=hunter48&&Math.random()<.05;
  const clash48=eligible48&&e.strain!=="human"&&(mini48||Math.random()<.29);
  if(clash48)count=Math.max(2,count);else if(mini48)count=Math.max(1,count);
  const sides=clash48?[mini48?"unit48_0":"unit48_4",enemyId]:sides28(mapKey);
  const duel23=clash48||!mini48&&sides&&e.strain==="human"&&count>=2&&!e.boss&&!node.poolOnly&&regular23(raid.node)&&(V2D.RW>=1400&&V2D.RW!==1512)&&Math.random()<.22;
  const pool = e.boss ? null : v2dEnemyPool(enemyId);
  const poolTot = pool ? pool.reduce((a, [, w]) => a + w, 0) : 0;
  const drawId = () => {
    if (!pool) return enemyId;
    let r = Math.random() * poolTot;
    for (const [id, w] of pool) { r -= w; if (r < 0) return id; }
    return enemyId;
  };
  const W = V2D.RW, H = V2D.RH;
  const spawns = [[W / 2, 60], [60, H / 2], [W / 2, H - 60], [W - 60, H / 2]];
  const list = [];
  for (let i = 0; i < count; i++) {
    let p = null;
    const seal=obs.find(o=>o.seal28),shop=furn.find(o=>o.label&&(!seal||o.x!==seal.zone.x||o.y!==seal.zone.y));
    if(i===0&&!duel23&&shop&&!e.boss&&Math.random()<.54)p={x:shop.x+shop.w/2,y:shop.y+shop.h/2};
    for (let t = 0; t < 80 && !p; t++) {
      const x = 60 + Math.random() * (W - 120);
      const y = 60 + Math.random() * (H - 120);
      if(seal&&r8Overlap(seal.zone,{x,y,w:1,h:1},15))continue;
      if (spawns.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < 160)) continue;
      if (obs.some((o) => x > o.x - 18 && x < o.x + o.w + 18 && y > o.y - 18 && y < o.y + o.h + 18)) continue;
      if (list.some((o) => Math.hypot(o.x - x, o.y - y) < 44)) continue;
      if(duel23&&i===1&&list.length&&t<65){const d=Math.hypot(x-list[0].x,y-list[0].y);if(d<160||d>350||obs.some(o=>{const ix=1/(x-list[0].x||1e-8),iy=1/(y-list[0].y||1e-8),a=(o.x-list[0].x)*ix,b=a+o.w*ix,c=(o.y-list[0].y)*iy,f=c+o.h*iy;return Math.max(0,Math.min(a,b),Math.min(c,f))<Math.min(1,Math.max(a,b),Math.max(c,f))}))continue;}
      p = { x, y };
    }
    if (!p) continue;
    const eid = mini48&&i===0?"unit48_0":duel23&&i<2?sides[i]:drawId();
    const ed = ENEMIES[eid] || e;
    const melee = !(["shooter", "spitter", "phantom"].includes(V2C_BEHAVIOUR[eid] || "rush"));
    const hp0 = ed.boss ? v2dBossHp(eid) : Math.round(Math.max(12, Math.round(ed.hp * k * 0.5)) * (melee ? 2 : 1) * 1.15 * (eid === "infected_brute_miner" ? 1.1 : 1) * v2dLevelHpMult()); // HP zwykłych wrogów skaluje się do poziomu postaci (v2dLevelMult) // zwykli wrogowie +15% HP (bossy bez zmian); Górnik +10%
    const variant = !ed.boss && ed.strain !== "human" && Math.random() < v2dVariantChance(); // wariant: większy, szybszy (nie biegacz), mocniejszy
    const sh = eid==="unit48_0"?3:eid==="infected_brute_miner"?2:variant ? (Math.random() < 0.5 ? 3 : 5) : 0; // tarcza: liczba trafień (nie HP)
    const mech = { ...(V2C_MECH[eid] || {}) };
    const beh = V2C_BEHAVIOUR[eid] || "rush";
    let hp = hp0, dmg = v2dScaleDmg(Array.isArray(ed.dmg) ? ed.dmg.map((v) => Math.round(v * k)) : ed.dmg);
    if (variant) {
      hp = Math.round(hp0 * 2.86);
      dmg = Array.isArray(dmg) ? dmg.map((v) => Math.round(v * 1.75)) : Math.round(dmg * 1.75);
      if (mech.speed && beh !== "runner") mech.speed = mech.speed * 1.15;
    }
    list.push({
      duel23:duel23&&i<2?5:0,lamp23:!ed.boss&&ed.strain==="human"&&Math.random()<.35,boss: !!ed.boss, r: ed.boss ? 26 : (variant ? 18 : 0), warden: eid === "signal_warden", variant,
      shield: eid === "vega_mini_boss" ? 2 : (eid === "frost_colossus" ? 3 : sh), shieldMax: eid === "vega_mini_boss" ? 4 : (eid === "frost_colossus" ? 3 : sh), regenShield: eid === "vega_mini_boss", miniBoss: eid === "vega_mini_boss", smokeT: 1 + Math.random() * 2,
      id: eid, name: variant ? `${V2D_VARIANT_PREFIX} ${ed.name}` : ed.name, x: p.x, y: p.y, hp, maxHp: hp,
      dmg,
      acc: ed.acc || 0.6, behaviour: beh, mech,
      aware: false, spotted: Math.random() * 100 < v2dStat("intuition"), human: (ed || {}).strain === "human", cool: 0.4 + Math.random(), attack: 0, dir: Math.random() < 0.5 ? 1 : -1, travel: 0, alive: true,
    });
  }
  // Wezwany Głos Szumu (sekwencja klawiszy) czeka w Sali Zebrań, aż gracz tam wejdzie
  if (raid.node === V2C_GLOS_ROOM && raid.glosSummoned && !raid.glosKilled && !list.some((x) => x.boss)) { list.push(v2dMakeGlos()); }
  V2C.rooms[raid.node] = { enemies: list, cleared: list.length === 0 };
  if (list.length === 0) return true; // pusty pokój
  if (list.some((x) => x.boss)) V2FX.bossWarn = 2.5;
  const names = [...new Set(list.map((x) => x.name))].join(", ");
  log(`[WALKA] W pomieszczeniu: ${list.length}× (${names}). SPACJA strzela.`, "danger");
  return true;
}

// Nagroda za zabitego wroga: korzystamy z istniejącej logiki winCombat
function v2cKill(en) {
  en.alive = false;
  if(en.guard28){en.dying=.45;v2cPhantomKilled();return}
  if(en.human){const mate=v2cRoomEnemies().find(a=>a.alive&&a.human&&a.aware);if(mate)voice28(mate,"loss")}
  if (en.id === "choir_glos") raid.glosKilled = true;
  if (en.boss) { V2FX.hitstop = 0.25; R10.boss={node:raid.node,t:R8.t,x:en.x,y:en.y,name:en.name}; }
  V2FX.decals = (V2FX.decals || []).concat([{ x: en.x, y: en.y, r: en.r || 10, t: 0 }]).slice(-40); // ślad po wrogu
  fxRing(en.x, en.y, "#f97316", 28);
  const xp = (ENEMIES[en.id] || {}).xp; if (xp) fxNum(en.x, en.y - 42, "+" + xp + " XP", "#fde68a"); // wyżej, żeby nie zasłaniać liczby obrażeń (zadanych przy śmierci)
  fxSpark(en.x, en.y, "#ef4444", 22);
  fxSpark(en.x, en.y, "#78716c", 10); // kurz po śmierci
  fxRing(en.x, en.y, "#f87171", 30);
  const def = ENEMIES[en.id];
  log(`Pokonano: ${en.name}.`, "tip");
  raid.enemy = { id: en.id, ...def, hp: 0, maxHp: en.maxHp, dmg: en.dmg, variant: !!en.variant, carriesKey: !!en.carriesKey };
  en.dying = en.boss ? 2.2 : 0.45;
  if (en.boss) { V2FX.shake = 12; V2FX.flash = 0.6; }
  fxSpark(en.x, en.y, "#f87171", 22);
  fxSpark(en.x, en.y, "#4ade80", 8);
  fxRing(en.x, en.y, "#f87171", 40);
  fxLight(en.x, en.y, "248,113,113", 36, 0.3);
  const g = groundOf(raid.node);
  const before = v2cGroundCount(g);
  R8.corpse=r8Corpse(en);
  try { winCombat(); } finally { R8.corpse=null; raid.enemy = null; }
  if (v2cGroundCount(groundOf(raid.node)) > before) {
    (V2C.piles[raid.node] = V2C.piles[raid.node] || []).push({ x: en.x, y: en.y });
  }
  const room = V2C.rooms[raid.node];
  if (room && !room.enemies.some((x) => x.alive)) {
    room.cleared = true;
    log("Pomieszczenie oczyszczone.", "tip");
  }
  if (typeof render === "function") render();
}

function v2cApplyHit(en, dmg, crit) {
  if (!en.alive) return;
  if (en.dummy) { // manekin testowy: nieśmiertelny, zapisuje obrażenia (ostatni, 4 s, DPS)
    const d = Number.isFinite(dmg) ? Math.round(dmg) : 1, now = performance.now() / 1000;
    gunImpact(en,crit);
    en.lastDmg = d; en.hits = (en.hits || []).filter((h) => now - h.t <= 4).concat([{ t: now, dmg: d }]);
    en.hp = en.maxHp; en.flash = 0.12; en.squash = 0.12;
    if (crit) fxNum(en.x, en.y - 18, d + "!", "#f97316", true); else fxNum(en.x, en.y - 18, d, "#fde68a"); // krytyk też na manekinie
    return;
  }
  if (en.invuln) { fxNum(en.x, en.y - 18, "0", "#94a3b8"); return; }
  if (en.shield > 0 && (en.shieldIFrame || 0) > 0) { fxNum(en.x, en.y - 18, "0", "#9ca3af"); return; } // kolejny punkt tarczy: nietykalny 0,35 s po zbiciu poprzedniego
  if (en.shield > 0) { en.aware=true; gunImpact(en,false,true); en.shield -= 1;
  if(en.id==="unit48_0"&&!en.shield){
    en.mech.shots=2;en.mech.cool=1.1;en.cool=1.8;en.shotsLeft=0;en.lockOn=null;
    fxNum(en.x,en.y-43,"OSŁONA ZNISZCZONA","#ffb65c");
  }
  if(en.miniBoss&&!en.shield){en.regenT=6;en.open21=1.6;} if (en.shield > 0 && en.id!=="infected_brute_miner") en.shieldIFrame = en.boss?.35:.055; en.flash = 0.12; fxRing(en.x, en.y, en.shieldIFrame ? "#9ca3af" : "#67e8f9", 20); fxNum(en.x, en.y - 18, "TARCZA", "#67e8f9"); if (en.phantom) for (let i = 0; i < 6; i++) V2C.wisps.push(v2cWisp(en.x, en.y, "#9ca3af")); return; }
  if (!Number.isFinite(dmg)) dmg = 1;
  if ((V2D.spaczT || 0) > 0) dmg = dmg * 0.75; // Spaczenie: -25% zadawanych obrażeń
  if (!en.aware && en.spotted) { dmg = Math.round(dmg * 1.5); fxNum(en.x, en.y - 22, "ZASKOCZENIE", "#fde68a"); } // Intuicja: cios w nieświadomego wroga x1.5
  if(en.boss&&en.open21>0)dmg=Math.round(dmg*1.25);
  en.hp = (Number.isFinite(en.hp) ? en.hp : 0) - dmg;
  en.flash = 0.12;
  gunImpact(en,crit);
  if(en.human&&!en.boss&&!en.dummy&&en.hp>0&&en.hp<=en.maxHp*.26&&en.retreat23===undefined){
    en.retreat23=1.6;en.lockOn=null;en.shotsLeft=0;en.cool=.4;
    fxNum(en.x,en.y-22,"RANNY","#ffac82");
  }
  hurt43(en,dmg);en.squash = 0.16; // ścisk przy trafieniu
  fxSpark(en.x, en.y, "#86efac", 4); // zielonkawa krew
  en.aware = true;
  if (en.boss && !en.miniBoss) v2cBossPhaseCheck(en); // mini-boss nie ma faz
  if (en.boss) V2FX.hitstop = Math.max(V2FX.hitstop, 0.06);
  if(large29())hear29(200,en.x,en.y);else v2cAlertRoom();
  // Odrzut wroga od gracza
  const kd = Math.hypot(en.x - V2D.x, en.y - V2D.y) || 1;
  en.kbx = (en.x - V2D.x) / kd * 120; en.kby = (en.y - V2D.y) / kd * 120;
  if(en.drill44)en.kbx=en.kby=0;
  fxSpark(en.x, en.y, "#fbbf24", 14);
  fxSpark(en.x, en.y, "#dc2626", 8); // krwawy rozbryzg
  fxRing(en.x, en.y, "#fde68a", 16);
  fxLight(en.x, en.y, "251,191,36", 26, 0.12);
  if (crit) fxNum(en.x, en.y - 18, dmg + "!", "#f97316", true); // krytyk: pomarańczowy, z wykrzyknikiem, większa czcionka
  else fxNum(en.x, en.y - 18, dmg, "#fde68a");
  if (!(en.hp > 0)) { if (en.phantom) { v2cPhantomDissolve(en, true); v2cPhantomKilled(); } else v2cKill(en); }
}

// Kierunek celowania: mysz (tryb Mysz) albo najbliższy wróg w zasięgu (tryb Auto), w razie braku - kierunek patrzenia
// Zasięg broni palnej z umiejętności Broń Palna (+12% na 15)
function armActiveSlot(){
 const choice=raid.autoFighting?raid.autoWeaponChoice:raid.activeWeaponChoice||save.equipped?.activeWeapon;
 return choice==="ranged2"?"ranged2":"ranged";
}
function raidMods(){return save.equipped?.[armActiveSlot()+"Mods"]||{}}
function v2cRangeOf(spec){return spec.range*((st&&st.rangedRangeMul)||1)*(raidMods().barrel==="long"?1.2:1)}
function v2cAimDir(spec) {
  if (getAimMode() === "mouse" && V2C.mouse) {
    const dx = V2C.mouse.x + (V2D.camX || 0) - V2D.x, dy = V2C.mouse.y + (V2D.camY || 0) - V2D.y, d = Math.hypot(dx, dy) || 1;
    return { x: dx / d, y: dy / d };
  }
  const range = spec.melee ? spec.reach * 1.3 : v2cRangeOf(spec);
  let best = null, bd = Infinity;
  v2cRoomEnemies().forEach((en) => {
    if (!en.alive) return;
    // Auto-celowanie tylko w widoczny kadr (POV), nie w przeciwników poza ekranem
    const cx = V2D.camX || 0, cy = V2D.camY || 0, m = 12;
    if (V2D.W && (en.x < cx + m || en.x > cx + V2D.W - m || en.y < cy + m || en.y > cy + V2D.H - m)) return;
    if (typeof v2dEnemyVisible === "function" && !v2dEnemyVisible(en.x, en.y)) return; // tylko wrogowie w polu widzenia (stożek postaci)
    const d = Math.hypot(en.x - V2D.x, en.y - V2D.y);
    if (d < range && d < bd) { bd = d; best = en; }
  });
  if (best) { const d = bd || 1; return { x: (best.x - V2D.x) / d, y: (best.y - V2D.y) / d }; }
  return V2D.face || { x: 1, y: 0 };
}

// Odległość środka celu od najbliższego punktu wycinka koła.
function meleeContact(f){
 if(f.node!==raid.node || !f.hit)return;
 const reach=f.reach+(V2D.R||14)*1.15;
 for(const en of v2cRoomEnemies()){
  if(!en.alive||f.hit.has(en))continue;
  const x=en.x-f.x,y=en.y-f.y,r=en.r||14,d=Math.hypot(x,y);
  if(d>reach+r)continue;
  const angle=Math.atan2(y,x)-f.a;
  const diff=Math.max(0,Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))-f.arc/2);
  const along=d*Math.cos(diff);
  if(Math.hypot(d*Math.sin(diff),along-Math.max(0,Math.min(reach,along)))>r+1e-6||!r8Clear(en.x,en.y,f.x,f.y))continue;
  f.hit.add(en);
  const md=f.spec.jabDmg?v2dMeleeMod(f.spec.jabDmg):v2cRollDmg(f.w,f.spec,false);
  const protectedHit=en.invuln||en.shield>0;
  if(!raid.testMode&&!en.phantom)grantSkillXp(save,"sila",8);
  v2cApplyHit(en,md,V2C.lastCrit);
  if(protectedHit)continue;
  if(v2cIsRanged(en)){en.meleeSlowT=1.5;en.lockOn=null;en.shotsLeft=0;en.cool=Math.max(en.cool||0,.48)}
  const heavy=f.style==="chop";
  if(heavy&&!en.boss&&!en.dummy){en.kbx*=1.6;en.kby*=1.6;}
  fxRing(en.x,en.y,heavy?"#ffb358":"#b9fff4",heavy?24:13);
  if(f.hit.size===1){gunSound(heavy?79:145,.12,.1,en.x,950);V2FX.hitstop=Math.max(V2FX.hitstop||0,heavy?.047:.022)}
 }
}
function v2cMelee(spec, w) {
  if(large29())hear29(145);
  const dir = v2cAimDir(spec);
  const base = Math.atan2(dir.y, dir.x);
  const jabs=spec.jabs||1,dur=Math.max(.12,spec.dur||spec.cool*.4);
  const reverse=V2C.reverse=!V2C.reverse;
  gunSound(spec.style==="chop"?95:220,.14,.045,V2D.x,1350);
  for(let j=0;j<jabs;j++){
    const f={melee:true,node:raid.node,style:spec.style||"swing",col:spec.col||"226,232,240",
      wait:j*.13,x:V2D.x,y:V2D.y,a:base,reach:spec.reach,arc:spec.arc*Math.PI/180,t:dur,dur,
      reverse,spec,w,hit:new Set()};
    V2C.flashes.push(f);
    if(!j)meleeContact(f);
  }
  // Nóż do rzucania: dodatkowy mały odłamek leci w kierunku ataku (3–8 obrażeń, krótki zasięg)
  if (w && v2cItemId(w) === "knife_throw") {
    const sp = 420;
    V2C.bullets.push({ x: V2D.x, y: V2D.y, vx: dir.x * sp, vy: dir.y * sp, from: "p", col: "#e2e8f0", tiny: true, life: 0.3, dmg: 3 + Math.floor(Math.random() * 6), acc: 0.85, src: "nóż" });
  }
  fxSpark(V2D.x + Math.cos(base) * spec.reach * 0.8, V2D.y + Math.sin(base) * spec.reach * 0.8, "#e2e8f0", 6);
}

// Najbliższy żywy wróg w pokoju (do decyzji o zwarciu)
function v2cNearest() {
  let best = null, bd = Infinity;
  v2cRoomEnemies().forEach((en) => {
    if (!en.alive) return;
    const d = Math.hypot(en.x - V2D.x, en.y - V2D.y);
    if (d < bd) { bd = d; best = en; }
  });
  return best ? { en: best, d: bd } : null;
}
// Broń biała do zwarcia: wybrana w slocie białej, a bez niej pięści
function v2cMeleeWeapon() {
  const save0 = typeof save !== "undefined" ? save : null;
  const id = save0 && save0.equipped && save0.equipped.melee;
  const w = id && ITEMS[id] ? ITEMS[id] : FISTS;
  const spec = w === FISTS ? V2C_WEAPON.fists : (V2C_WEAPON[w.category] || V2C_WEAPON.melee_short);
  return { w, spec };
}

function v2cSwing(spec, w) {
  if(!large29())v2cAlertRoom();
  const s = v2cMeleeMerge(spec, w);
  v2cMelee(s, w);
  V2C.cool = s.cool;
}

// Definicje w ITEMS nie mają pola id: id broni bierzemy z klucza (po referencji), jak w v2cMeleeMerge
function v2cItemId(w) { return w ? (w.id || Object.keys(ITEMS).find((k) => ITEMS[k] === w)) : undefined; }

// Wygląd pocisku zależny od kalibru (broń z ładowaniem: pocisk plazmowy i szynowy mają ładującą się poświatę)
function v2cBulletLook(w) {
  if (v2cItemId(w) === "rifle_choir") return { col: "#8fa89a", bw: 2, tr: 0.14, rr: 2.5 }; // Karabin Chóru: szaro-zielony
  if (v2cItemId(w) === "rail_gauss") return { col: "#67e8f9", bw: 3, tr: 0.22, rr: 3.5 };
  const cal = (ITEMS[w.ammo] || {}).caliber || w.caliber || "";
  const L = {
    "9 mm": { col: "#fde047", bw: 1.6, tr: 0.08, rr: 2 },          // żółty
    "12G": { col: "#fb923c", bw: 2.4, tr: 0.05, rr: 3 },           // pomarańczowy (śrut)
    "5,56 mm": { col: "#e2e8f0", bw: 2, tr: 0.12, rr: 2.5 },       // białawy
    "7,62 mm": { col: "#fbbf24", bw: 2.6, tr: 0.16, rr: 3 },       // bursztynowy
    ".44 Magnum": { col: "#f87171", bw: 3, tr: 0.11, rr: 3.2 },    // czerwony
    "40 mm szynowe": { col: "#67e8f9", bw: 3, tr: 0.22, rr: 3.5 }, // cyjan
    "plazma": { col: "#c084fc", bw: 4, tr: 0.05, rr: 5 },          // fiolet
  };
  return L[cal] || { col: "#e879f9", bw: 2, tr: 0.09, rr: 2.5 };
}

function v2cShoot(spec, w) {
  if (typeof clearItemSelection === "function") clearItemSelection(); // strzał zamyka menu przedmiotu
  if (spec.melee) { const s = v2cMeleeMerge(spec, w); v2cMelee(s, w); V2C.cool = s.cool; return; }
  if (w.ammo) {
    if (countItem(raid.bag, w.ammo) < 1 && !raid.testAmmo) {
      log(`Brak amunicji (${ITEMS[w.ammo]?.name || w.ammo}). Przełącz na broń białą.`, "warn");
      V2C.cool = 0.6;
      return;
    }
    const acc = activeAccelerator(w);
    const accSave = acc && acc.ammoSave ? Math.random() < acc.ammoSave : false; // Akcelerator AX: szansa, że strzał nie zużyje amunicji
    const upW = upOfWeapon(w), upSave = typeof upW === "number" ? [0, 0.03, 0.04, 0.06][upW] : 0; // v.1.99.102: zachowanie amunicji wg poziomu
    const upDouble = upW === "x" && Math.random() < 0.05; // ø: 5% na podwójne zużycie
    const counter=armActiveSlot()+"Feed";
    const free=raidMods().mag==="reserve" && (raid[counter]=((raid[counter]||0)+1)%6)===0;
    if (!free && !ammoSaved() && !accSave && !(Math.random() < upSave) && !raid.testAmmo) removeById(raid.bag, w.ammo, upDouble ? 2 : 1); // tryb testowy: nieskończona amunicja
  }
  const aim = v2cAimDir(spec);
  const base = Math.atan2(aim.y, aim.x);
  const chargeMul = spec.charge ? (0.4 + 0.6 * V2C.charge) : 1;
  V2C.charge = 0;
  const n = spec.pellets || 1;
  const spreadDeg = (R8.aim&&n===1?Math.min(3.2,gunSpread(spec,w)):gunSpread(spec,w))*(aim.x*V2D.vx+aim.y*V2D.vy < -75?1.08:1);
  const isOrbit = v2cItemId(w) === "rifle_orbit";
  const sp = (raidMods().barrel==="long"?1.15:1)*(n > 1 ? 590 : 850) * (v2cItemId(w) === "rifle_choir" ? 1.4 : 1) * (isOrbit ? 0.85 * 0.85 : 1); // Karabin Chóru: pociski +40%; Orbit: -15% prędkości (łącznie 2x -15%)
  for (let i = 0; i < n; i++) {
    const pattern=[0,.32,-.44,.59,-.76,.88,-.92,.48];
    if(!V2C.recoil&&Math.hypot(V2D.vx||0,V2D.vy||0)<=8)gunFX.step=0;
    const offset=n>1?2*i/(n-1)-1:pattern[(gunFX.step||0)%pattern.length];
    if(n===1)gunFX.step=(gunFX.step||0)+1;
    const a = base + offset * spreadDeg * Math.PI / 180;
    const dmg = Math.max(1, Math.round(v2cRollDmg(w, spec, n > 1) * chargeMul * (isOrbit ? 0.825 : 1))); // Orbit: -17,5% obrażeń
    const crit = V2C.lastCrit;
    const isPl = spec === V2C_WEAPON.plasma;
    if (v2cItemId(w) === "rifle_choir") for (let k = 0; k < 4; k++) V2C.wisps.push(v2cWisp(V2D.x + Math.cos(a) * 18, V2D.y + Math.sin(a) * 18, "#9ca3af"));
    const lk = v2cBulletLook(w);
    V2C.bullets.push({ x: V2D.x, y: V2D.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, from: "p", col: lk.col, bw: lk.bw, tr: lk.tr, rr: lk.rr, plasma: isPl, wait: isPl ? 0.12 : 0, chargeT: 0.12, life: v2cRangeOf(spec) / sp, dmg, crit });
  }
  if (isOrbit) {
    V2C.orbitShots = (V2C.orbitShots || 0) + 1;
    if (V2C.orbitShots % 30 === 10 || V2C.orbitShots % 30 === 0) { // strzały 10, 30, 40, 60, 70, 90…
      V2C.orbs = V2C.orbs || [];
      const od = Math.max(1, Math.round(v2cRollDmg(w, spec, false) * 0.825));
      const ocrit = V2C.lastCrit;
      for (let k = 0; k < 3; k++) V2C.orbs.push({ ang: k * 2 * Math.PI / 3, dmg: od, crit: ocrit, t: 2.5, age: 0, sc: 0, cd: new Map() });
    }
  }
  // Karabin Chóru: 5% szans na zjawę (bez tarczy) przy każdym strzale w 2D
  if (v2cItemId(w) === "rifle_choir" && Math.random() < 0.05) V2C.phantomQueue = (V2C.phantomQueue || 0) + 1;
  const mx = V2D.x + Math.cos(base) * (V2D.R + 8), my = V2D.y + Math.sin(base) * (V2D.R + 8);
  fxLight(mx, my, "253,230,138", 40, 0.1);
  fxSpark(mx, my, "#fde68a", 6);
  fxSpark(mx, my, "#ffffff", 3);
  fxSpark(V2D.x + (Math.random() - 0.5) * 8, V2D.y + 4, "#facc15", 2); // łuska
  const [kick,hz,tail,filter] = ({
    smg:[.72,205,.14,4100], pistol:[1.4,184,.2,3300], heavy:[1.6,112,.3,1800],
    shotgun:[3,95,.43,2400], sniper:[3.5,128,.48,4600], plasma:[.6,980,.27,900]
  })[w.category] || [1.25,148,.24,3100];
  gunSound(w.sound48?.[0]??hz,tail,.15,V2D.x,w.sound48?.[1]??filter);
  gunFX.delay=.11;
  gunFX.steady=0;
  V2C.recoil=Math.min(spec.recoilMax||6,V2C.recoil+kick*(raidMods().muzzle==="brake"?.75:1)*r8Arms()*(R8.aim?.72:1)*(st?.rangedRecoilMul||1));
  V2C.cool = (raidMods().mag==="feed"?.88:1)*(spec.auto ? spec.cool : Math.max(spec.cool, 0.3)) * (v2cItemId(w) === "rifle_orbit" ? 1.25 : 1); // Orbit: przerwa między strzałami +25% // broń półautomatyczna/bolt: min. 0.3 s między strzałami
  V2D.face = aim;
  if (typeof v2dOnShot === "function") v2dOnShot(aim, kick);
}

// Ogień gracza: broń automatyczna strzela, póki SPACJA/LPM wciśnięte; półautomatyczna raz na wciśnięcie
function v2cFireUpdate(dt) {
  V2C.cool -= dt;
  if(R8.shock>.26){V2C.queued=false;return;}
  V2C.tap=Math.max(0,(V2C.tap||0)-dt);
  if ((V2C.mHeld||V2C.tap>0) && V2C.cool <= 0 && is2DActive()) { V2C.tap=0; const mel = v2cMeleeWeapon(); v2cSwing(mel.spec, mel.w); } // LPM przytrzymany: zamach wręcz
  gunFX.mark=Math.max(0,gunFX.mark-dt);
  gunFX.lock=(gunFX.lock||0)-dt;
  const recovery=Math.max(0,dt-gunFX.delay);
  gunFX.delay=Math.max(0,gunFX.delay-dt);
  V2C.recoil=Math.max(0,V2C.recoil-(raidMods().stock==="brace"?13.5:10)*recovery);
  gunFX.steady=V2C.recoil || Math.hypot(V2D.vx||0,V2D.vy||0)>8 ? 0 : Math.min(1,gunFX.steady+dt*2.8);
  const { w, spec } = v2cSpec();
  if(gunFX.weapon!==w||gunFX.slot!==armActiveSlot()){
    V2C.charge=0;V2C.burst=0;gunFX.step=0;gunFX.weapon=w;gunFX.slot=armActiveSlot();
  }
  if (spec.charge && V2C.held) V2C.charge = Math.min(1, V2C.charge + dt / spec.charge);
  // Zwarcie: wróg w okręgu FOV zawsze dostaje zamach białą bronią (bez czekania na klik)
  if (!spec.melee) {
    const mel = v2cMeleeWeapon();
    // Brak amunicji: zamiast strzału - zamach białą bronią
    if (w.ammo && countItem(raid.bag, w.ammo) < 1 && !raid.testAmmo) {
      if ((V2C.held || V2C.queued) && V2C.cool <= 0) { V2C.queued = false; v2cSwing(mel.spec, mel.w); }
      return;
    }
  }
  if (V2C.burst > 0) {
    // Seria (ciężki karabin): kolejne pociski co 0.1 s, bez czekania na odnowienie
    V2C.burstT -= dt;
    if (V2C.burstT <= 0) { V2C.burst--; V2C.burstT = 0.1; v2cShoot(spec, w); }
    return;
  }
  if(spec.charge&&V2C.held)return; // Dragoon strzela dopiero przy puszczeniu
  const want = spec.auto ? V2C.held||V2C.queued : V2C.queued;
  if (want && V2C.cool <= 0) {
    V2C.queued = false;
    if (spec.burst) { V2C.burst = spec.burst - 1; V2C.burstT = 0.1; }
    v2cShoot(spec, w);
  }
}

// Pociski: gracza trafiają wrogów, wrogów trafiają w gracza; ściany i meble je zatrzymują
function v2cBulletsUpdate(dt) {
  const W = V2D.RW, H = V2D.RH, WL = V2D.WALL;
  V2C.bullets = V2C.bullets.filter((b) => {
    if (b.wait > 0) { b.wait -= dt; return true; } // ładowanie plazmy przy lufie
    // Badamy tor co najwyżej co 5 px, również ostatni fragment zasięgu.
    const travel=Math.min(dt,b.life);
    b.life-=dt;
    const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*travel/5));
    for(let i=0;i<steps;i++) {
      if (!v2cBulletStep(b,travel/steps,W,H,WL)) return false;
    }
    return b.life>0;
  });
}
function v2cBulletStep(b,dt,W,H,WL) {
    const x0=b.x,y0=b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < WL || b.x > W - WL || b.y < WL || b.y > H - WL) { fxSpark(b.x, b.y, "#94a3b8", 4); return false; }
    const obstacle=V2D.obs.find(o=>b.x>o.x&&b.x<o.x+o.w&&b.y>o.y&&b.y<o.y+o.h);
    if(obstacle && obstacle!==b.pass)return r8Impact(b,obstacle,dt);
    if(!obstacle)b.pass=null;
    if (b.from === "p") {
      if (v2cPadHit(b.x, b.y)) return false;
      // Pierwsze przecięcie odcinka z obrysem celu. Celność wpływa na kierunek strzału.
      const dx=b.x-x0,dy=b.y-y0,len2=dx*dx+dy*dy;
      let first=null,entry=Infinity;
      for (const en of v2cRoomEnemies()) {
        if (!en.alive) continue;
        const x=en.x-x0,y=en.y-y0,r=(en.r||10)+4;
        const c=x*x+y*y-r*r;
        let t=0;
        if(c>0){
          const dot=x*dx+y*dy,disc=dot*dot-len2*c;
          if(dot<=0 || disc<0) continue;
          t=(dot-Math.sqrt(disc))/len2;
        }
        if(t<=1 && t<entry){entry=t;first=en;}
      }
      if(first){
        b.x=x0+entry*dx;b.y=y0+entry*dy;
        if(!raid.testMode&&!first.phantom)grantSkillXp(save,"bronPalna",3);
        v2cApplyHit(first,b.dmg,b.crit);
        return false;
      }
      return true;
    }
    const dist=Math.hypot(V2D.x-b.x,V2D.y-b.y);
    if (!b.whizz && !b.smoke && dist<48 && dist>V2D.R+2 && (b.x-V2D.x)*b.vx+(b.y-V2D.y)*b.vy>0) {
      b.whizz=true;
      gunSound(1650,.12,.026,b.x,4400);
    }
    if (dist < V2D.R + 2) {
      if (b.smoke) { // dymna kula: zawsze trafia, zadaje 11% maks. HP; 30% szans na Spaczenie
        damage(Math.max(1, Math.ceil(raidMaxHp() * 0.11)), b.src || "dymna kula","hurt",{x:V2D.x-b.vx,y:V2D.y-b.vy});
        fxSpark(V2D.x, V2D.y, "#a855f7", 9);
        if (Math.random() < 0.3) v2cApplySpaczenie();
        return false;
      }
      if(b.boss||b.eid)b.dmg=Math.max(1,Math.round(b.dmg*(1-Math.min(.8,v2dStat("dodgeChance")/100))));
      if (b.slow && (b.eid || Math.random() < b.acc)) {
        b.dmg=impact26(b.dmg);
        damage(b.dmg, b.src || "pocisk","hurt",{x:V2D.x-b.vx,y:V2D.y-b.vy});
        const sl = Math.hypot(b.vx, b.vy) || 1;
        V2D.x = Math.min(V2D.RW - V2D.R, Math.max(V2D.R, V2D.x + (b.vx / sl) * 40));
        V2D.y = Math.min(V2D.RH - V2D.R, Math.max(V2D.R, V2D.y + (b.vy / sl) * 40));
        V2D.slowT = 1.5;
        fxSpark(V2D.x, V2D.y, "#67e8f9", 8);
        return false;
      }
      if (b.boss || b.eid || (Math.random() < b.acc && !v2dDodge())) {
        b.dmg=impact26(b.dmg);
        damage(b.dmg, b.src || "pocisk","hurt",{x:V2D.x-b.vx,y:V2D.y-b.vy});
        if (b.eid) v2dHitBody(b.dmg, { id: b.eid });
        fxSpark(V2D.x, V2D.y, "#f87171", 7);
        fxNum(V2D.x, V2D.y - 18, b.dmg, "#f87171");
      }
      return false;
    }
    return true;
}

// Wrogowie: ruch i ataki wynikają z mechaniki w V2C_MECH
// Kolizja z wrogiem melee: gracz zwalnia na 0.5 s, oboje odskakują od siebie o kawałek
function v2cCollide(en) {
  const dx = V2D.x - en.x, dy = V2D.y - en.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = dx / d, ny = dy / d;
  V2D.slowT = 0.5;
  const r = V2D.R;
  const px = V2D.x + nx * 36, py = V2D.y + ny * 36; // ~1.5 szerokości postaci
  if (!v2dBlocked(px, V2D.y)) V2D.x = Math.min(V2D.RW - r, Math.max(r, px));
  if (!v2dBlocked(V2D.x, py)) V2D.y = Math.min(V2D.RH - r, Math.max(r, py));
  const ex = en.x - nx * 36, ey = en.y - ny * 36;
  if (!v2cBlocked(ex, en.y)) en.x = Math.min(V2D.RW - 16, Math.max(16, ex));
  if (!v2cBlocked(en.x, ey)) en.y = Math.min(V2D.RH - 16, Math.max(16, ey));
  fxRing((V2D.x + en.x) / 2, (V2D.y + en.y) / 2, "#fbbf24", 18);
}
// Twarda separacja: wróg nie może wejść w postać (min. odległość = promień wroga + promień gracza)
function v2cSeparate() {
  const room = V2C.rooms[raid.node];
  if (!room) return;
  room.enemies.forEach((en) => {
    if (!en.alive || !en.aware) return;
    const rad = (en.r || (en.human ? 16 : 14)) + V2D.R;
    let dx = en.x - V2D.x, dy = en.y - V2D.y;
    let d = Math.hypot(dx, dy);
    if (d >= rad) return;
    if (d < 0.01) { dx = 1; dy = 0; d = 1; }
    const k = (rad - d) / d;
    const sx = en.x + dx * k, sy = en.y + dy * k;
    if (!v2cBlocked(sx, en.y)) en.x = Math.min(V2D.RW - 16, Math.max(16, sx));
    if (!v2cBlocked(en.x, sy)) en.y = Math.min(V2D.RH - 16, Math.max(16, sy));
  });
}
// Mnożnik obrażeń wrogów: poziom 1 = x1.00, poziom 20 = x1.55 (liniowo), potem +1% na poziom do 30
function v2dDmgMult() {
  const L = Math.max(1, (save && save.level) || 1);
  if (L <= 20) return 1 + 0.55 * (L - 1) / 19;
  return 1.55 + 0.01 * (Math.min(L, 30) - 20);
}
// Skalowanie wrogów do poziomu postaci (broń NIE zmienia się). Jedna krzywa dla HP i obrażeń zwykłych wrogów.
// Nowi wrogowie biorą poziom z chwili respawnu, więc zmiana poziomu w raidzie działa od następnego spawnu.
function v2dLevelMult() { return v2dDmgMult(); } // obrażenia wrogów
// HP wrogów: mocniej niż obrażenia, żeby broń z niższego poziomu przestała zabijać jednym strzałem
function v2dLevelHpMult() {
  const L = Math.max(1, (save && save.level) || 1);
  if (L <= 20) return 1 + (2.6 / 19) * (L - 1); // poz. 1 = x1, poz. 20 = x3,6
  return 3.6 + 0.16 * (Math.min(L, 30) - 20); // poz. 30 = x5,2
}
function v2dScaleDmg(dmg) {
  const m = v2dDmgMult();
  return Array.isArray(dmg) ? dmg.map((v) => Math.max(1, Math.round(v * m))) : Math.max(1, Math.round(dmg * m));
}
// HP bossów zależą od poziomu gracza: 5 → 1000, 10 → 1500, 20 → 2800 (poniżej 5 i powyżej 20 – ekstrapolacja)
function v2dBossHp(id) {
  if (id === "vega_mini_boss") return 300; // mini-boss Wegi-7: stałe 300 HP (LVL 1)
  const f = { signal_warden: 0.7, choir_glos: 0.85, archive_mother: 1 }[id] ?? 1; // Strażnik najmniej, potem Chór, Matka najwięcej
  return Math.round(v2dBossHpCurve() * f);
}
// Strefa ładowania ciężkiego uderzenia Górnika: w kole gracz zwalnia o 75%
function v2dWindupSlow() {
  const room = V2C.rooms[raid.node];
  if (!room) return 1;
  for (const en of room.enemies) {
    if (!en.alive || !(en.windupT > 0) || (en.id !== "infected_brute_miner" && !(en.mech && en.mech.freezeZone))) continue;
    const rad = (en.mech && en.mech.radius) || 78;
    if (Math.hypot(V2D.x - en.x, V2D.y - en.y) <= rad) return 0.25;
  }
  return 1;
}
function v2dBossHpCurve() {
  const L = Math.max(1, (save && save.level) || 1);
  if (L < 5) return 750;
  if (L <= 10) return 1000 + 100 * (L - 5);
  if (L <= 20) return 1500 + 130 * (L - 10);
  return 2800 + 130 * (L - 20);
}
// Kara za błąd w minigrze rytmu: boss leczy się 3%, gracz traci 5% aktualnego HP (minigra trwa dalej)
function v2dPhaseWrong(boss) {
  boss.hp = Math.min(boss.maxHp, boss.hp + Math.round(boss.maxHp * 0.03));
  fxNum(boss.x, boss.y - 30, "+3%", "#f87171");
  damage(Math.max(1, Math.ceil(raid.hp * 0.05)), "Minigra rytmu");
}
// Kara za nieukończenie minigry w czasie: boss leczy się 25%, gracz traci 35% aktualnego HP;
// poniżej 45% maks. HP – egzekucja. Minigra zaczyna się od nowa (wywołujący).
function v2dPhaseTimeout(boss) {
  boss.hp = Math.min(boss.maxHp, boss.hp + Math.round(boss.maxHp * 0.25));
  fxNum(boss.x, boss.y - 30, "+25%", "#f87171");
  if (raid.hp / raidMaxHp() < 0.45) { log("[EGZEKUCJA] Nie zdążyłeś, a masz mniej niż 45% HP.", "danger"); damage(raid.hp, "Egzekucja"); return; }
  damage(Math.max(1, Math.ceil(raid.hp * 0.35)), "Minigra rytmu (czas minął)");
}
// Trafiona kończyna (jak w OG) + efekt z ataku wroga (krwawienie, zarażenie itd.)
function v2dHitBody(dm, en) {
  if (typeof applyDamageToPart !== "function") return;
  const roll = Math.random();
  let limb = "torso";
  if (roll < 0.1) limb = "head";
  else if (roll < 0.55) limb = "torso";
  else if (roll < 0.75) limb = Math.random() < 0.5 ? "left_arm" : "right_arm";
  else limb = Math.random() < 0.5 ? "left_leg" : "right_leg";
  const eid = en && en.id;
  applyDamageToPart(save, limb, dm, (ENEMIES[eid] || {}).statusOnHit);
}
// === DRAPOWIEC: hak (raz na 10 s) przyciąga gracza; po przyciągnięciu ładuje się koło wokół niego:
// po załadowaniu 25 HP (lvl 0) każdemu stojącemu w środku, potem 5 s: -60% prędkości i 4 HP/s w kole. Skalowane v2dDmgMult().
const DRAP = { hookSpeed: 420, hookRange: 360, hookR: 18, pullSpeed: 380, pullMaxT: 0.5, hookCd: 10, chargeT: 2.0, ringR: 120, ringT: 5.0, burst: 25, dps: 4, poisonHitMul: 1.15, ringSlowFactor: 0.4 };
function v2cDrapFire(en, ux, uy) {
  const room = V2C.rooms[raid.node];
  if (!room) return;
  room.hooks = room.hooks || [];
  room.hooks.push({ x: en.x, y: en.y, dx: ux, dy: uy, dist: 0, src: en });
  en.hookCd = DRAP.hookCd;
}
function v2cDrapTick(dt, room) {
  room.hooks = room.hooks || [];
  room.rings = room.rings || [];
  // Hak: lecąc przez pokój, trafia gracza -> przyciąganie i ładowanie koła
  room.hooks = room.hooks.filter((h) => {
    const step = DRAP.hookSpeed * dt;
    h.x += h.dx * step; h.y += h.dy * step; h.dist += step;
    if (v2cBlocked(h.x, h.y) || h.dist > DRAP.hookRange) return false;
    if (!V2D.pull && Math.hypot(V2D.x - h.x, V2D.y - h.y) < DRAP.hookR + V2D.R) {
      V2D.pull = { src: h.src, t: 0 };
      h.src.ringCharge = DRAP.chargeT;
      return false;
    }
    return true;
  });
  // Przyciąganie gracza do wroga (aż do zasięgu zwarcia)
  if (V2D.pull) {
    const p = V2D.pull;
    p.t += dt;
    if (!room.enemies.includes(p.src) || !p.src.alive || p.t > DRAP.pullMaxT) { V2D.pull = null; }
    else {
      const dx = p.src.x - V2D.x, dy = p.src.y - V2D.y, d = Math.hypot(dx, dy) || 1;
      const stopD = v2cContactR(p.src);
      if (d <= stopD) { V2D.pull = null; }
      else {
        const s = Math.min(d - stopD, DRAP.pullSpeed * dt);
        const nx = V2D.x + dx / d * s, ny = V2D.y + dy / d * s;
        if (!v2dBlocked(nx, V2D.y)) V2D.x = nx;
        if (!v2dBlocked(V2D.x, ny)) V2D.y = ny;
      }
    }
  }
  // Ładowanie koła: gracz stojący w kole dostaje Zakażenie Wyziewem (4 HP/s, -60% prędkości).
  // Poza kołem nic nie działa. Wybuch po załadowaniu: 25 HP dla stojących w środku; zakażenie znika.
  let poisonedNow = false;
  room.enemies.forEach((en) => {
    if (en.id !== "drapowiec" || !en.alive || !(en.ringCharge > 0)) return;
    en.ringCharge -= dt;
    const inside = Math.hypot(V2D.x - en.x, V2D.y - en.y) < DRAP.ringR + V2D.R;
    if (en.ringCharge > 0) {
      if (inside) {
        poisonedNow = true;
        if (!V2D.drapLogged) { V2D.drapLogged = true; log("[ZAKAŻENIE] Wyziew Drapowca: 4 HP/s, -60% prędkości.", "warn"); }
        V2D.drapTickT = (V2D.drapTickT || 0) + dt;
        if (V2D.drapTickT >= 1) {
          V2D.drapTickT -= 1;
          V2D.drapAcc = (V2D.drapAcc || 0) + DRAP.dps * DRAP.poisonHitMul * v2dDmgMult();
          const n = Math.floor(V2D.drapAcc);
          V2D.drapAcc -= n;
          if (n > 0) damage(n, "Zakażenie Wyziewem");
        }
      }
    } else {
      en.ringCharge = 0;
      room.rings.push({ x: en.x, y: en.y, t: 0.4 }); // błysk wybuchu (tylko efekt)
      fxRing(en.x, en.y, "#f87171", DRAP.ringR);
      if (inside) {
        const dm = impact26(Math.round(DRAP.burst * v2dDmgMult()),true);
        damage(dm, en.name,"hurt",en);
        fxNum(V2D.x, V2D.y - 18, dm, "#f87171");
      }
      V2D.drapLogged = false;
    }
  });
  if (poisonedNow) {
    V2D.drapPoisonT = 0.05;
    V2D.ringSlowT = 0.05;
  } else {
    V2D.drapAcc = 0;
    V2D.drapTickT = 0;
  }
  room.rings = room.rings.filter((rg) => { rg.t -= dt; return rg.t > 0; });
}
// Naukowcy (NPC, nietykalni): stoją i drżą. Pozycje w node.npcs (współrzędne pokoju, 0..1 szerokości/wysokości).
function v2cDrawNpcs(c) {
  const node = MAP.nodes[raid.node];
  if (!node || !node.npcs || !node.npcs.length) return;
  const W = V2D.RW, H = V2D.RH, t = performance.now() / 1000;
  node.npcs.forEach((n, i) => {
    const x = n.fx * W + Math.sin(t * 19 + i) * 1.4, y = n.fy * H + Math.cos(t * 23 + i) * 0.8;
    const R = V2D.R; // ta sama wielkość i kształt co gracz i przeciwnicy
    c.save();
    c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.ellipse(x, y + R * 0.9, R * 0.9, R * 0.35, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(226,232,240,0.92)"; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fill(); // fartuch (koło)
    c.strokeStyle = "rgba(148,163,184,0.8)"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "rgba(56,189,248,0.8)"; c.beginPath(); c.arc(x, y - R * 0.2, R * 0.35, 0, Math.PI * 2); c.fill(); // gogle
    c.restore();
    c.save(); c.font = "10px Share Tech Mono, monospace"; c.textAlign = "center";
    c.fillStyle = "rgba(226,232,240,0.7)"; c.fillText(n.name || "Naukowiec", x, y - 20);
    c.restore();
  });
}
// Rysowanie haka, przyciągania, ładowania i koła (w świecie gry)
function v2cDrawDrap(c) {
  const room = V2C.rooms[raid.node];
  if (!room) return;
  if ((V2D.drapPoisonT || 0) > 0) {
    c.save(); c.font = "bold 11px Share Tech Mono, monospace"; c.textAlign = "center";
    c.fillStyle = "rgba(134,239,172,0.95)"; c.fillText("☣ Zakażenie Wyziewem", V2D.x, V2D.y - 30);
    c.restore();
  }
  (room.hooks || []).forEach((h) => {
    c.save(); c.strokeStyle = "rgba(226,232,240,0.85)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(h.src.x, h.src.y); c.lineTo(h.x, h.y); c.stroke();
    c.beginPath(); c.arc(h.x, h.y, DRAP.hookR, 0, Math.PI * 2); c.fillStyle = "rgba(148,163,184,0.9)"; c.fill();
    c.restore();
  });
  room.enemies.forEach((en) => {
    if (en.id !== "drapowiec" || !en.alive || !(en.ringCharge > 0)) return;
    const k = 1 - en.ringCharge / DRAP.chargeT;
    c.save(); c.strokeStyle = "rgba(248,113,113,0.8)"; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.arc(en.x, en.y, DRAP.ringR * k, 0, Math.PI * 2); c.stroke(); c.restore();
  });
  (room.rings || []).forEach((rg) => {
    const a = Math.min(1, rg.t);
    c.save(); c.fillStyle = `rgba(239,68,68,${(0.12 * a).toFixed(3)})`; c.strokeStyle = `rgba(248,113,113,${(0.7 * a).toFixed(3)})`; c.lineWidth = 2;
    c.beginPath(); c.arc(rg.x, rg.y, DRAP.ringR, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  });
}
// Zasięg zwarcia wroga: promień separacji (wróg + gracz) + 8 px. Separacja trzyma wroga poza progiem 26 px,
// więc przy stałym progu ludzie (Wyznawca) przytulali się do gracza bez trafienia.
function v2cContactR(en) { return (en.r || (en.human ? 16 : 14)) + V2D.R + 8; }
function v2cEnemyHit(en) {
  if(!r8Clear(en.x,en.y))return;
  en.attack = (en.mech && en.mech.cool) || 1.1;
  en.slash = 0.14;
  v2cCollide(en);
  if ((en.boss?r8Clear(en.x,en.y):Math.random() < en.acc && !v2dDodge())) {
    const dm = impact26(bossHit23(en,v2cArr(en.dmg, 4)),true);
    damage(dm, en.name,"hurt",en);
    v2dHitBody(dm, en);
    if (en.mech && en.mech.chillSlow) V2D.slowT = Math.max(V2D.slowT || 0, en.mech.chillSlow); // lodowy dotyk
    fxSpark(V2D.x, V2D.y, "#f87171", 6);
    fxNum(V2D.x, V2D.y - 18, dm, "#f87171");
    V2FX.hitDirs = (V2FX.hitDirs || []).concat([{ x: en.x, y: en.y, t: 0.5 }]);
  } else log(`${en.name} chybia.`, "tip");
}
function v2cEnemyShot(en, ux, uy) {
  if(!r8Clear(en.x,en.y))return;
  fxRing(en.x, en.y, "#c084fc", 14);
  gunSound(126,.2,.08/(1+Math.hypot(en.x-V2D.x,en.y-V2D.y)/300),en.x,2150);
  // Pocisk wroga ~15% wolniejszy niż pocisk z pistoletu gracza (640 px/s)
  V2C.bullets.push({ x: en.x, y: en.y, vx: ux * 544, vy: uy * 544, from: "e", dmg: Array.isArray(en.dmg)?Math.round((en.dmg[0]+en.dmg[1])/2):en.dmg||4, acc: en.acc, life: 2.6, src: en.name, eid: en.id, slow: !!(en.mech && en.mech.slow) });
}

// Kolor każdego wroga (identyfikacja po kimś, nie po zachowaniu)
const V2C_ENEMY_COLOR = {
 unit48_9:"#b79ae2",
 unit48_8:"#efa671",
 unit48_7:"#c1ef52",
 unit48_6:"#fcc15c",
 unit48_5:"#75baff",
 unit48_4:"#5eead4",
 unit48_3:"#d195fa",
 unit48_2:"#72f0bc",
 unit48_1:"#f790ac",
 unit48_0:"#ff6035",
  zombie_walker: "#84cc16", zombie_crawler: "#bef264", zombie_spitter: "#65a30d", zombie_brute: "#3f6212",
  raider: "#f59e0b", infected_runner: "#ec4899", infected_stalker: "#7c3aed", infected_spitter_heavy: "#14b8a6",
  infected_brute_miner: "#a16207", titan_raider: "#38bdf8", archive_mother: "#f97316", signal_warden: "#22d3ee", vega_guard: "#64748b", vega_soldier: "#e2e8f0", vega_mini_boss: "#fb923c",
  szeptoszczur: "#94a3b8", ecruwol: "#f0abfc", kornik_szumowy: "#fde047", drapowiec: "#b91c1c", zjawa_chor: "#e2e8f0",
  choir_glos: "#fbcfe8", choir_wyznawca: "#ef4444", choir_spiewak: "#c084fc", choir_kantor: "#818cf8", choir_dyrygent: "#facc15",
};
function v2cColorOf(en) { return V2C_ENEMY_COLOR[en.id] || V2C_COLOR[en.behaviour] || "#f87171"; }

// Boss: wzory pocisków z telegrafem (pierścień, wachlarz, szarża), faza 2 przy 60% HP
function v2cBossFire(en, kind, ux, uy) {
  const base = Math.atan2(uy, ux);
  const shoot = (a, sp) => V2C.bullets.push({ x: en.x, y: en.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, from: "e", boss: true, dmg: v2cArr(en.dmg, 6), acc: en.acc, life: 4, src: en.name });
  const ring = (n, sp, off) => { for (let i = 0; i < n; i++) shoot(base + off + (i / n) * Math.PI * 2, sp); };
  en.queue = en.queue || [];
  if (kind === "ring" || kind === "ring2") {
    ring(kind === "ring2" ? 24 : 16, 370, 0);
    if (kind === "ring2") en.waveT = 0.4;
    fxRing(en.x, en.y, "#fb7185", 60);
  } else if (kind === "ring3") { // trzy pierścienie, każdy obrócony
    ring(20, 340, 0);
    en.queue.push({ t: 0.45, fire: () => ring(20, 340, 0.15) }, { t: 0.9, fire: () => ring(20, 340, 0.3) });
    fxRing(en.x, en.y, "#fb7185", 60);
  } else if (kind === "fan") {
    for (let i = -3; i <= 3; i++) shoot(base + i * 0.18, 430);
    fxRing(en.x, en.y, "#fb7185", 30);
  } else if (kind === "spiral") { // spirala: 30 pocisków obracających się kątem
    for (let k = 0; k < 30; k++) en.queue.push({ t: k * 0.075, fire: () => shoot(base + k * 0.42, 400) });
    fxRing(en.x, en.y, "#fb7185", 40);
  } else if (kind === "volley") { // trzy salwy celowane w gracza
    for (let k = 0; k < 3; k++) en.queue.push({ t: k * 0.4, fire: () => { const a=base+(k===1?.09:0);for(let i=-3;i<=3;i++)shoot(a+i*.18,420); } });
    fxRing(en.x, en.y, "#fb7185", 40);
  } else if (kind === "charge") { // szarża, a po chwili drugi dash w stronę gracza
    en.dash = 0.5; en.dsx = ux; en.dsy = uy;
    if(en.hp<=en.maxHp*.6)en.queue.push({t:.6,fire:()=>{
      const dx=V2D.x-en.x,dy=V2D.y-en.y,len=Math.hypot(dx,dy)||1;
      en.tele={kind:"return",aimX:dx/len,aimY:dy/len,t:.62,total:.62};
    }});
    fxRing(en.x, en.y, "#fb7185", 40);
  }
}
// Szał Matki: nieprzewidywalne ruchy przed sprintem. Co jakiś czas wybiera:
//  - teleport: znika (0,2 s), pojawia się kawałek dalej (0,2 s) i od razu telegraf + sprint w gracza;
//  - zygzak: idzie w stronę gracza falą na boki, potem telegraf + sprint.
// Faza 2: szybciej i częściej. Po czasie fazy Matka znów przyjmuje obrażenia.
function v2cFrenzyStartDash(en, ux, uy, ph) {
  const tt = ph === 1 ? 0.3 : 0.2;
  en.dsx = ux; en.dsy = uy;
  en.tele = { t: tt, kind: "dash", aimX: ux, aimY: uy, total: tt };
  en.fz = null;
  en.fCd = ph === 1 ? 0.5 + Math.random() * 0.5 : 0.3 + Math.random() * 0.3;
}
function v2cFrenzyUpdate(en, d, ux, uy, dt) {
  const g = en.phaseGame, ph = en.phaseIdx || 1;
  g.left -= dt;
  if (g.left <= 0) {
    en.phaseGame = null; en.invuln = false; en.tele = null; en.dash = 0; en.bossCd = 1.4; en.fCd = undefined; en.fz = null; en.fadeA = 1;
    log("[FAZA] Matka opada z sił. Znów podatna na obrażenia.", "tip");
    fxRing(en.x, en.y, "#f97316", 90);
    return { mx: 0, my: 0 };
  }
  if (en.dash > 0) { en.dash -= dt; if (d < 34 && en.attack <= 0) v2cEnemyHit(en); return { mx: en.dsx * (ph === 1 ? 520 : 600), my: en.dsy * (ph === 1 ? 520 : 600) }; }
  if (en.tele) { en.tele.t -= dt; if (en.tele.t <= 0) { en.tele = null; en.dash = ph === 1 ? 0.45 : 0.55; } return { mx: 0, my: 0 }; }
  const z = en.fz;
  if (z) {
    if (z.kind === "tp_out") { // zanika; cel jest już widoczny (pierścień na mapie)
      z.t -= dt; en.fadeA = Math.max(0, z.t / 0.2);
      if (z.t <= 0) {
        fxSpark(en.x, en.y, "#f97316", 10);
        en.x = z.dx; en.y = z.dy;
        fxSpark(en.x, en.y, "#f97316", 10);
        en.fz = { kind: "tp_in", t: 0.2 };
      }
      return { mx: 0, my: 0 };
    }
    if (z.kind === "tp_in") { // pojawia się i od razu telegraf
      z.t -= dt; en.fadeA = Math.min(1, 1 - Math.max(0, z.t) / 0.2);
      if (z.t <= 0) { en.fadeA = 1; v2cFrenzyStartDash(en, ux, uy, ph); }
      return { mx: 0, my: 0 };
    }
    if (z.kind === "zig") { // zygzak w stronę gracza
      z.t -= dt; z.age = (z.age || 0) + dt;
      if (z.t <= 0 || d < 70) { v2cFrenzyStartDash(en, ux, uy, ph); return { mx: 0, my: 0 }; }
      const sp = ph === 1 ? 120 : 170, lat = Math.sin(z.age * 7) * (ph === 1 ? 90 : 110);
      return { mx: ux * sp + (-uy) * lat, my: uy * sp + ux * lat };
    }
  }
  en.fCd = (en.fCd === undefined ? 0.6 : en.fCd) - dt;
  if (en.fCd <= 0) {
    en.fCd = 0.5;
    if (Math.random() < 0.5) {
      const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 100;
      en.fz = { kind: "tp_out", t: 0.2,
        dx: Math.min(V2D.RW - 60, Math.max(60, en.x + Math.cos(a) * r)), dy: Math.min(V2D.RH - 60, Math.max(60, en.y + Math.sin(a) * r)) };
    } else en.fz = { kind: "zig", t: ph === 1 ? 0.8 : 0.6, age: 0 };
  }
  return { mx: 0, my: 0 };
}
function v2cBossUpdate(en, d, ux, uy, dt) {
  if (en.phaseGame && en.phaseIntro > 0) { // zapowiedź fazy: na środek pokoju, potem odliczanie
    const dx = V2D.RW / 2 - en.x, dy = V2D.RH / 2 - en.y, dd = Math.hypot(dx, dy) || 1;
    en.phaseWalk = (en.phaseWalk || 0) + dt; // limit marszu: meble mogą nie pozwolić dojść idealnie na środek
    if (dd > 26 && en.phaseWalk < 2.5) { const sp = Math.min(dd * 2.5, 140); return { mx: dx / dd * sp, my: dy / dd * sp }; }
    en.phaseIntro -= dt;
    if (en.phaseIntro <= 0) { en.phaseIntro = 0; if (en.phaseGame && en.phaseGame.mode === "phantoms") { en.phaseGame.left = 45; log("[FAZA] Start! Pokonaj obstawę Głosu.", "tip"); } else if (en.phaseGame && en.phaseGame.mode === "frenzy") { log("[FAZA] Szał! Unikaj sprintów.", "tip"); } else { v2cPhaseRow(en); log("[FAZA] Start! Stań na 5 niebieskich polach przed bossem.", "tip"); } }
    return { mx: 0, my: 0 };
  }
  if (en.phaseGame && en.phaseGame.mode === "frenzy") return v2cFrenzyUpdate(en, d, ux, uy, dt);
  if (en.invuln) return { mx: 0, my: 0 };
  const enraged = en.hp <= en.maxHp * 0.6;
  if (en.stunT > 0) { en.stunT -= dt; return { mx: 0, my: 0 }; }
  if (en.warden) {
    // Sekwencja rytmu: co kilka sekund 4 podkładki (w fazie 2 szybciej i 5 podkładek)
    en.seqCd = (en.seqCd === undefined ? 4 : en.seqCd) - dt;
    if (en.seqCd <= 0 && !en.tele && !en.dash && !en.invuln) {
      v2cPadSequence(en, enraged ? 5 : 4);
      en.seqCd = enraged ? 6 : 8;
    }
  }
  en.bossCd = (en.bossCd === undefined ? 1.6 : en.bossCd) - dt;
  if (en.waveT > 0) { en.waveT -= dt; if (en.waveT <= 0) for (let i = 0; i < 16; i++) V2C.bullets.push({ x: en.x, y: en.y, vx: Math.cos(i / 16 * Math.PI * 2 + 0.2) * 370, vy: Math.sin(i / 16 * Math.PI * 2 + 0.2) * 370, from: "e", boss: true, dmg: v2cArr(en.dmg, 6), acc: en.acc, life: 4, src: en.name }); }
  if (en.queue && en.queue.length) { // zaplanowane pociski i dashe
    en.queue.forEach((q) => { q.t -= dt; });
    const due = en.queue.filter((q) => q.t <= 0); en.queue = en.queue.filter((q) => q.t > 0);
    due.forEach((q) => q.fire());
  }
  if (en.dash > 0) {
    en.dash -= dt;
    if (d < 34 && en.attack <= 0) v2cEnemyHit(en);
    return { mx: en.dsx * 480, my: en.dsy * 480 };
  }
  if(en.tele){
    const t=en.tele;
    if(t.t>.48){t.aimX=ux;t.aimY=uy}
    t.t-=dt;
    if(t.t<=0){
      en.tele=null;
      if(t.kind==="return"){en.dash=.5;en.dsx=t.aimX;en.dsy=t.aimY}
      else v2cBossFire(en,t.kind,t.aimX,t.aimY);
      en.recover21=true;
    }
    return {mx:0,my:0};
  }
  if(en.queue?.length||en.waveT>0)return {mx:0,my:0};
  if(en.recover21){
    en.recover21=false;en.open21=enraged?.7:1;
    en.bossCd=en.open21+(enraged?.55:.85);
  }
  if(en.open21>0){en.open21-=dt;return {mx:0,my:0}}
  if(en.bossCd<=0){
    const pattern=en.warden?["fan","ring","volley",enraged?"ring2":"ring"]:
      en.id==="choir_glos"?["spiral","fan",enraged?"ring3":"ring","volley"]:
      ["charge","fan","charge",enraged?"ring2":"ring"];
    en.beat21=(en.beat21??-1)+1;
    const kind=pattern[en.beat21%pattern.length],total=kind.startsWith("ring")?1.1:.88;
    en.tele={kind,t:total,total,aimX:ux,aimY:uy};
    return {mx:0,my:0};
  }
  const want = 150, sp = enraged ? 70 : 55;
  if (d > want) return { mx: ux * sp, my: uy * sp };
  if (d < want * 0.7) return { mx: -ux * 45, my: -uy * 45 };
  const s = en.dir || 1;
  return { mx: -uy * 40 * s, my: ux * 40 * s };
}
// Telegraf ataku bossa (rysowany pod bossem)
function v2cBossTeleDraw(c, en) {
  const tl = en.tele; if (!tl) return;
  const total=tl.total||.7;
  const p = 1 - Math.max(0, tl.t) / total;
  c.save();
  if (tl.kind.startsWith("ring")) {
    c.strokeStyle = `rgba(251,113,133,${(0.3 + 0.5 * p).toFixed(3)})`; c.lineWidth = 3;
    c.beginPath(); c.arc(en.x, en.y, 30 + p * 90, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "rgba(251,113,133,0.1)"; c.fill();
  } else {
    const ang = Math.atan2(tl.aimY, tl.aimX), len = 240;
    if(tl.kind==="spiral"){
      c.strokeStyle="#f0abfc";c.lineWidth=3;c.beginPath();c.arc(en.x,en.y,52,ang,ang+5.6);c.stroke();
      c.beginPath();c.moveTo(en.x,en.y);c.lineTo(en.x+Math.cos(ang)*len,en.y+Math.sin(ang)*len);c.stroke();
    }
    else if (tl.kind === "dash") { c.globalAlpha = 0.25 + 0.4 * p; c.strokeStyle = "#f97316"; c.lineWidth = 14; c.beginPath(); c.moveTo(en.x, en.y); c.lineTo(en.x + Math.cos(ang) * 340, en.y + Math.sin(ang) * 340); c.stroke(); c.globalAlpha = 1; }
    else if (["charge","return"].includes(tl.kind)) { c.globalAlpha = 0.2 + 0.3 * p; c.strokeStyle = "#fb7185"; c.lineWidth = 18; c.beginPath(); c.moveTo(en.x, en.y); c.lineTo(en.x + Math.cos(ang) * len, en.y + Math.sin(ang) * len); c.stroke(); }
    else {
      c.strokeStyle = `rgba(251,113,133,${(0.3 + 0.5 * p).toFixed(3)})`; c.lineWidth = 2; c.setLineDash([6, 6]);
      for (let i = -3; i <= 3; i++) { const a = ang + i * 0.18; c.beginPath(); c.moveTo(en.x, en.y); c.lineTo(en.x + Math.cos(a) * len, en.y + Math.sin(a) * len); c.stroke(); }
      c.setLineDash([]);
    }
  }
  c.restore();
}
// Śmierć bossa: pierścienie, odłamki, powiększenie i blaknięcie, na końcu krwawa plama
function v2cBossDeathDraw(c, en) {
  const p = Math.min(1, 1 - en.dying / 2.2);
  if (en.id === "archive_mother") { // Matka: pancerz pęka na segmenty, odlatują z żarem, jądro gaśnie w błysku
    c.save();
    const br = en.r || 26;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.6, dist = p * (40 + i * 6);
      const sx = en.x + Math.cos(ang) * dist, sy = en.y + Math.sin(ang) * dist - p * 14;
      c.globalAlpha = Math.max(0, 1 - p * 1.15);
      c.fillStyle = i % 2 ? "#1c1917" : "#292524";
      c.beginPath(); c.ellipse(sx, sy, br * (0.7 - p * 0.25), br * (0.45 - p * 0.15), ang + p * 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#f97316"; c.lineWidth = 2; c.globalAlpha = Math.max(0, 1 - p); c.stroke();
    }
    if (p < 0.6) { // jądro: błysk i gaśnięcie
      const k = 1 - p / 0.6;
      c.globalAlpha = k;
      const g = c.createRadialGradient(en.x, en.y, 1, en.x, en.y, br * (1 + (1 - k) * 3));
      g.addColorStop(0, "#fff7ed"); g.addColorStop(0.4, "#f97316"); g.addColorStop(1, "rgba(249,115,22,0)");
      c.fillStyle = g; c.beginPath(); c.arc(en.x, en.y, br * (1 + (1 - k) * 3), 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 4; i++) { // żar unoszący się w górę
      const ph = (p * 2 + i * 0.25) % 1;
      c.globalAlpha = (1 - ph) * Math.max(0, 1 - p * 0.8);
      c.fillStyle = "#fb923c";
      c.beginPath(); c.arc(en.x + Math.sin(i * 2.1 + p * 6) * 22, en.y - ph * 90, 2.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    if (Math.random() < 0.6) fxSpark(en.x + (Math.random() - 0.5) * 40, en.y + (Math.random() - 0.5) * 40, "#f97316", 3);
    return;
  }
  c.save();
  for (let r = 0; r < 3; r++) {
    const rp = Math.min(1, Math.max(0, p * 1.4 - r * 0.2));
    if (rp <= 0) continue;
    c.strokeStyle = `rgba(253,224,71,${((1 - rp) * 0.8).toFixed(3)})`; c.lineWidth = 4 * (1 - rp) + 1;
    c.beginPath(); c.arc(en.x, en.y, 20 + rp * 220, 0, Math.PI * 2); c.stroke();
  }
  if (Math.random() < 0.9) fxSpark(en.x + (Math.random() - 0.5) * 50, en.y + (Math.random() - 0.5) * 50, Math.random() < 0.5 ? "#e11d48" : "#fde68a", 4);
  const s = 1 + p * 0.6;
  c.globalAlpha = Math.max(0, 1 - p * 1.1);
  c.fillStyle = p < 0.15 ? "#ffffff" : v2cColorOf(en);
  c.beginPath(); c.arc(en.x, en.y, (en.r || 26) * s, 0, Math.PI * 2); c.fill();
  c.restore();
  V2FX.shake = Math.max(V2FX.shake, 5 * (1 - p));
}
// Pasek HP bossa na górze ekranu: duch opóźnienia, progi faz, liczby
// Baner z instrukcją minigry fazy (ekran)
function v2cPhaseBanner(c, W, b) {
  const lines = b.phaseIntro > 0 ? [
    `FAZA ${(b.phaseIdx || 1) + 1} — Strażnik zbiera rytm…`,
    "Podchodzi na środek. Boss nie przyjmuje obrażeń do końca minigry.",
  ] : [
    "MINIGRA FAZY — boss nie przyjmuje obrażeń",
    b.phaseGame.mode === "frenzy" ? "Matka szaleje, sprinty bez ostrzeżenia. Zejdź z drogi." : b.phaseGame.mode === "phantoms" ? "Pokonaj sześciu strażników Głosu." : (b.phaseGame.mode === "order" ? "Stań na polach w kolejności 1 → 5. Zła kolejność = od nowa." : (b.phaseGame.show ? "Patrz: pola świecą w kolejności…" : "Powtórz kolejność świecących pól.")),
    `Zaliczone: ${b.phaseGame.ok}/${b.phaseGame.need || 5} · zostało ${Math.ceil(b.phaseGame.left || 0)} s`,
  ];
  const w = 300, h = 10 + lines.length * 14, x = 16, y = 70; // lewa strona, żeby nie zasłaniać minimapy
  // Baner minigry znika: po 6 s płynnie gaśnie w 2 s
  if (b.phaseIntro <= 0 && b.phaseGame) {
    if (!b.phaseGame.bannerT0) b.phaseGame.bannerT0 = performance.now();
    const age = (performance.now() - b.phaseGame.bannerT0) / 1000;
    if (age >= 8) return;
    var bannerAlpha = age < 6 ? 1 : 1 - (age - 6) / 2;
  } else var bannerAlpha = 1;
  c.save();
  c.globalAlpha = bannerAlpha;
  c.fillStyle = "rgba(2,6,12,0.88)"; c.strokeStyle = "#67e8f9"; c.lineWidth = 2;
  c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h);
  c.fillStyle = "#e2e8f0"; c.font = "9px sans-serif"; c.textAlign = "center";
  lines.forEach((ln, i) => c.fillText(ln, x + w / 2, y + 14 + i * 14));
  c.restore();
}
// Strażnik Sygnału: hybryda – mechaniczny szkielet z zarażoną, pulsującą tkanką w środku i szepczącymi cząsteczkami
// Wypaczony: wystrzeliwuje serię dymnych kul (2-5) w kierunku gracza
function v2cSmokeVolley(en) {
  const n = 2 + Math.floor(Math.random() * 4);
  const base = Math.atan2(V2D.y - en.y, V2D.x - en.x);
  fxRing(en.x, en.y, "#a855f7", 16);
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * 0.18;
    V2C.bullets.push({ x: en.x, y: en.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, from: "e", smoke: true, dmg: 0, acc: 1, life: 3, src: en.name });
  }
}

// Efekt Spaczenie na gracza: 4,5 s, -50% prędkości, zawężone widzenie, -25% zadawanych obrażeń
function v2cApplySpaczenie() {
  V2D.spaczT = 4.5;
  fxNum(V2D.x, V2D.y - 30, "SPACZENIE", "#d946ef");
  log("[SPACZENIE] Spowolnienie, zamglone widzenie i słabsze ciosy przez 4,5 s.", "danger");
}

// Tarcza wroga: niebieska obwódka + segmentowy pasek (liczba trafień)
function v2cShieldDraw(c, en, t) {
  const max = en.shieldMax || 0;
  if (!max) return;
  const iF = (en.shieldIFrame || 0) > 0; // nietykalność po zbiciu punktu: szary pasek
  if (en.shield > 0) {
    c.save();
    c.strokeStyle = iF ? "rgba(156,163,175,0.7)" : `rgba(103,232,249,${(0.55 + 0.25 * Math.sin(t * 6)).toFixed(2)})`;
    c.lineWidth = 2.5; c.shadowColor = "#67e8f9"; c.shadowBlur = 10;
    c.beginPath(); c.arc(en.x, en.y, (en.r || 14) + 6, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  const bw = 36, seg = bw / max, x0 = en.x - bw / 2, y0 = en.y - (en.r || 14) - 20;
  c.save();
  c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(x0 - 1, y0 - 1, bw + 2, 6);
  for (let i = 0; i < max; i++) {
    c.fillStyle = i < en.shield ? (iF ? "#9ca3af" : "#67e8f9") : "rgba(30,41,59,0.9)";
    c.fillRect(x0 + i * seg + 1, y0, seg - 2, 4);
  }
  c.restore();
}

// Wypaczony: neonowy czarny dym i cząsteczki wokół wroga
function v2cVariantAura(c, en, t) {
  const N = 16;
  c.save();
  // czarny dym: miękka, ciemna poświata
  const g = c.createRadialGradient(en.x, en.y - 4, 2, en.x, en.y - 4, (en.r || 14) * 2.2);
  g.addColorStop(0, "rgba(8,0,16,0.55)"); g.addColorStop(1, "rgba(8,0,16,0)");
  c.fillStyle = g; c.beginPath(); c.arc(en.x, en.y - 4, (en.r || 14) * 2.2, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < N; i++) {
    const seed = i * 12.9898;
    const p = (t * 0.7 + i / N) % 1;
    const drift = Math.sin(seed + t * 2) * (en.r || 14) * (0.5 + p);
    const x = en.x + drift, y = en.y - p * 36 + 4;
    const rad = 2.5 + 4 * (1 - p);
    const a = (1 - p) * 0.8;
    // dym
    c.fillStyle = `rgba(6,0,12,${(a * 0.7).toFixed(3)})`;
    c.beginPath(); c.arc(x, y, rad * 1.6, 0, Math.PI * 2); c.fill();
    // neonowa cząsteczka (fioletowa / cyjanowa)
    const neon = i % 2 ? "#22d3ee" : "#d946ef";
    c.shadowColor = neon; c.shadowBlur = 8;
    c.fillStyle = neon; c.globalAlpha = a * (en.alive ? 1 : 0);
    c.beginPath(); c.arc(x, y, Math.max(0.8, rad * 0.45), 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1; c.shadowBlur = 0;
  }
  c.restore();
}

function v2cDrawWarden(c, en, bob, k) {
  const t = performance.now() / 1000, r = en.r || 26, x = en.x, y = en.y + bob;
  const rage = en.hp <= en.maxHp * 0.6, minigame = !!en.phaseGame;
  c.save(); c.globalAlpha = k; c.lineCap = "round";
  if (minigame) { // halo fazy: miga cyjan/magenta
    const p = 0.5 + 0.5 * Math.sin(t * 8);
    c.strokeStyle = p > 0.5 ? "#67e8f9" : "#e879f9"; c.lineWidth = 3;
    c.globalAlpha = k * (0.5 + 0.4 * p); c.beginPath(); c.arc(x, y, r + 16 + p * 5, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = k;
  }
  // cztery mechaniczne nogi z kolanami, animowane krokiem
  c.strokeStyle = "#1e293b"; c.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, st = Math.sin(t * 6 + i * 1.6) * 3;
    const hx = x + Math.cos(a) * r * 0.85, hy = y + Math.sin(a) * r * 0.85;
    const kx = x + Math.cos(a) * (r + 10) + st, ky = y + Math.sin(a) * (r + 10) - Math.abs(st) * 0.4;
    const fx = x + Math.cos(a) * (r + 22), fy = y + Math.sin(a) * (r + 22) + 4 + Math.abs(st) * 0.5;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.fillStyle = "#67e8f9"; c.beginPath(); c.arc(kx, ky, 2.2, 0, Math.PI * 2); c.fill();
  }
  // stalowy korpus: sześciokąt z płytami i nitami
  c.fillStyle = "#334155"; c.strokeStyle = "#0f172a"; c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.92; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#94a3b8";
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.74, 1.6, 0, Math.PI * 2); c.fill(); }
  // zarażona tkanka w środku: pulsująca plama z mackami
  const pulse = rage ? 1.6 : 1;
  c.beginPath();
  for (let j = 0; j <= 28; j++) {
    const a = (j / 28) * Math.PI * 2, rr = r * 0.5 * (1 + 0.12 * Math.sin(a * 3 + t * 3 * pulse) + 0.06 * Math.sin(a * 5 - t * 4));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    j ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  const g = c.createRadialGradient(x, y, 1, x, y, r * 0.55);
  g.addColorStop(0, rage ? "#fecaca" : "#d9f99d"); g.addColorStop(0.5, rage ? "#be123c" : "#7e22ce"); g.addColorStop(1, "#2e1065");
  c.fillStyle = g; c.fill();
  c.strokeStyle = rage ? "#fb7185" : "#a3e635"; c.lineWidth = 1.6; c.shadowColor = c.strokeStyle; c.shadowBlur = 6;
  for (let i = 0; i < 5; i++) { // macki
    const a = (i / 5) * Math.PI * 2 + t * 0.3, len = r * (0.8 + 0.2 * Math.sin(t * 4 * pulse + i));
    const mx = x + Math.cos(a) * len * 0.5 + Math.sin(t * 5 + i) * 4, my = y + Math.sin(a) * len * 0.5 + Math.cos(t * 5 + i) * 4;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
  }
  c.shadowBlur = 0;
  // szept: cząsteczki krążące wokół ciała
  c.fillStyle = "rgba(192,132,252,0.8)";
  for (let i = 0; i < 6; i++) {
    const a = t * 1.2 + (i * Math.PI) / 3, d = r + 14 + 4 * Math.sin(t * 3 + i);
    c.globalAlpha = k * (0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 4 + i)));
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1.6, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = k;
  // antena z migającą, organiczną żarówką zamiast oczu
  c.strokeStyle = "#334155"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - r * 0.9); c.lineTo(x + 2, y - r * 0.9 - 14); c.stroke();
  const blink = 0.6 + 0.4 * Math.sin(t * 5);
  c.fillStyle = rage ? "#f43f5e" : "#a3e635"; c.shadowColor = c.fillStyle; c.shadowBlur = 10 * blink;
  c.globalAlpha = k * blink; c.beginPath(); c.arc(x + 2, y - r * 0.9 - 16, 3.2, 0, Math.PI * 2); c.fill();
  c.restore();
}
// Gdy wezwany Głos Szumu jest w sali, a jej pokój nie istnieje (np. wznowiony rajd), buduje go od razu
function v2dGlosEnsure() {
  if (!raid || raid.over || !raid.glosSummoned || raid.glosKilled || raid.node !== V2C_GLOS_ROOM || V2C.rooms[V2C_GLOS_ROOM]) return;
  const en = MAP.nodes[V2C_GLOS_ROOM] && MAP.nodes[V2C_GLOS_ROOM].enemy;
  if (en && getViewMode() === "2d") v2dTryLive(en.id);
}
function v2cBossEdgeMarker(c, W, H) {
  const room = V2C.rooms[raid.node];
  const b = room && room.enemies.find((e) => e.boss && e.alive);
  if (!b || b.phaseIntro > 0) return;
  const sx = b.x - (V2D.camX || 0) + (V2FX.ox || 0), sy = b.y - (V2D.camY || 0) + (V2FX.oy || 0);
  const attackingNow = !!(b.tele || b.dash > 0 || (b.fz && b.fz.dx !== undefined) || (b.fz && b.fz.kind === "tp_in"));
  // Atak zaczyna się: znacznik pokazuje się na 1,5 s, niezależnie od pola widzenia
  const now = performance.now();
  if (attackingNow && !b.atkWasOn) b.markUntil = now + 1500;
  b.atkWasOn = attackingNow;
  const flashing = (b.markUntil || 0) > now;
  const inRect = sx >= 8 && sx <= W - 8 && sy >= 8 && sy <= H - 8;
  const seen = inRect && v2dEnemyVisible(b.x, b.y);
  if (seen) return; // boss widoczny w polu widzenia: bez znacznika (także przy ataku)
  const attacking = attackingNow || flashing;
  let ex, ey, onEdge = !inRect;
  if (inRect) { ex = sx; ey = sy - (b.r || 26) - 16; } // w kadrze: nad bossem
  else {
    const cx = W / 2, cy = H / 2, dx = sx - cx, dy = sy - cy, m = 26;
    const t = Math.min((W / 2 - m) / Math.max(Math.abs(dx), 1e-6), (H / 2 - m) / Math.max(Math.abs(dy), 1e-6));
    ex = cx + dx * t; ey = cy + dy * t;
  }
  const t0 = now / 1000;
  const pulse = 0.5 + 0.5 * Math.sin(t0 * (attacking ? 14 : 4));
  const r = attacking ? 11 + 4 * pulse : 6 + 2 * pulse;
  const col = attacking ? "#fb7185" : "#f97316";
  c.save();
  c.globalAlpha = attacking ? 1 : 0.75;
  c.shadowColor = col; c.shadowBlur = attacking ? 18 : 10;
  const g = c.createRadialGradient(ex, ey, 1, ex, ey, r * 2.2);
  g.addColorStop(0, col); g.addColorStop(0.4, "rgba(249,115,22,0.45)"); g.addColorStop(1, "rgba(249,115,22,0)");
  c.fillStyle = g; c.beginPath(); c.arc(ex, ey, r * 2.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(ex, ey, r * 0.6, 0, Math.PI * 2); c.fill();
  c.restore();
  if (attacking) {
    c.save(); c.fillStyle = "#fecdd3"; c.font = "bold 14px sans-serif"; c.textAlign = "center";
    c.fillText("!", ex, ey - r - 6); c.restore();
  }
  c.save(); c.fillStyle = "#fdba74"; c.font = "bold 10px sans-serif"; c.textAlign = "center";
  if (onEdge) { c.fillText(b.name || "BOSS", ex, ey + (ey < H / 2 ? 20 : -12)); }
  c.restore();
}
function v2cBossBar(c, W) {
  v2dGlosEnsure();
  if (V2C.ammoMsgUntil && performance.now() < V2C.ammoMsgUntil) {
    c.save();
    c.fillStyle = "rgba(127,29,29,0.9)"; c.strokeStyle = "#fca5a5"; c.lineWidth = 2;
    c.fillRect(W / 2 - 200, 60, 400, 34); c.strokeRect(W / 2 - 200, 60, 400, 34);
    c.fillStyle = "#fee2e2"; c.font = "bold 14px sans-serif"; c.textAlign = "center";
    c.fillText("AMUNICJA · Wejdź na żółtą paczkę", W / 2, 82);
    c.restore();
  }
  const room = V2C.rooms[raid.node];
  const b = room && room.enemies.find((e) => e.boss && e.alive);
  if (!b) return;
  if (b.phaseIntro > 0 || b.phaseGame) v2cPhaseBanner(c, W, b);
  const bw = 430, x = 16, y = 24, h = 12; // z lewej, żeby nie zasłaniać minimapy
  const f = Math.max(0, b.hp / b.maxHp);
  b.ghost = b.ghost === undefined ? f : b.ghost + (f - b.ghost) * 0.06;
  c.save();
  c.font = "700 12px 'Share Tech Mono', monospace"; c.textAlign = "center"; c.fillStyle = "#fecdd3";
  c.textAlign = "left"; c.fillText(b.name.toUpperCase(), x, y - 7); c.textAlign = "center";
  c.fillStyle = "rgba(2,6,12,0.85)"; c.fillRect(x - 3, y - 3, bw + 6, h + 6);
  c.fillStyle = "#3f0d16"; c.fillRect(x, y, bw, h);
  c.fillStyle = "#fde68a"; c.fillRect(x, y, bw * b.ghost, h);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#fb7185"); g.addColorStop(1, "#9f1239");
  c.fillStyle = g; c.fillRect(x, y, bw * f, h);
  c.fillStyle = "rgba(255,255,255,0.75)"; [0.6, 0.3].forEach((t) => c.fillRect(x + bw * t - 1, y - 2, 2, h + 4));
  c.strokeStyle = "#fecdd3"; c.lineWidth = 1; c.strokeRect(x - 3, y - 3, bw + 6, h + 6);
  c.font = "600 11px 'Share Tech Mono', monospace"; c.fillStyle = "#fff1f2"; c.textAlign = "right";
  c.fillText(`${Math.max(0, Math.ceil(b.hp))} / ${b.maxHp}`, x + bw, y + h + 14);
  c.textAlign = "left";
  if (b.phaseGame) { c.fillStyle = "#67e8f9"; c.fillText(`MINIGRA FAZY: ${b.phaseGame.ok}/${b.phaseGame.need} · BOSS NIEŚMIERTELNY`, x, y + h + 14); }
  else if (f <= 0.6) { c.fillStyle = "#fb7185"; c.fillText(f <= 0.33 ? "FAZA 3 · SZAŁ" : "FAZA 2 · WŚCIEKŁA", x, y + h + 14); }
  c.restore();
}


// Strażnik Sygnału: sekwencja "rytmu". Podkładki pulsują i kurczą się do krawędzi; trzeba wejść na nią albo strzelić w nią
// dokładnie w oknie czasowym (pierścień na krawędzi). Dobrze: Strażnik traci HP i zostaje ogłuszony. Źle: wachlarz pocisków.
function v2cPadResolve(room, p, ok) {
  if (p.done) return;
  p.done = true;
  const boss = room.enemies.find((e) => e.boss && e.alive);
  fxRing(p.x, p.y, ok ? "#67e8f9" : "#f87171", 30);
  if (!boss) return;
  if (boss.phaseGame) {
    // Minigra fazy: trzeba zaliczyć `need` podkładek; porażka = wachlarz, bez obrażeń
    if (ok) { boss.phaseGame.ok++; log(`[FAZA] Rytm ${boss.phaseGame.ok}/${boss.phaseGame.need}.`, "tip"); }
    else { log("[FAZA] Pudło! Strażnik odpowiada wachlarzem.", "danger"); const ux = V2D.x - boss.x, uy = V2D.y - boss.y, d = Math.hypot(ux, uy) || 1; v2cBossFire(boss, "fan", ux / d, uy / d); }
    if (boss.phaseGame.ok >= boss.phaseGame.need) {
      boss.phaseGame = null; boss.invuln = false; room.pads = [];
      boss.tele = null; boss.bossCd = 1.4;
      log("[FAZA] Minigra zaliczona! Boss znów podatny na obrażenia.", "tip");
      fxRing(boss.x, boss.y, "#67e8f9", 90);
    }
    return;
  }
  if (ok) {
    boss.stunT = 1.2; boss.tele = null; boss.bossCd = Math.max(boss.bossCd || 0, 1.6);
    log("[SYGNAŁ] Trafienie w rytm! Strażnik ogłuszony.", "tip");
    boss.hp -= Math.round(boss.maxHp * 0.06);
    fxNum(boss.x, boss.y - 30, "-6%", "#67e8f9");
    if (boss.hp <= 0) v2cKill(boss);
  } else {
    log("[SYGNAŁ] Zły rytm! Strażnik odpowiada wachlarzem.", "danger");
    const ux = V2D.x - boss.x, uy = V2D.y - boss.y, d = Math.hypot(ux, uy) || 1;
    v2cBossFire(boss, "fan", ux / d, uy / d);
  }
}
function v2cPadsUpdate(dt) {
  const room = V2C.rooms[raid.node];
  if (!room || !room.pads || !room.pads.length) return;
  const boss = room.enemies.find((e) => e.boss && e.alive);
  if (!boss) { room.pads = []; return; }
  if (boss.phaseGame) { // minigra fazy: 5 pól, tryb "order" (kolejność z numerów) albo "memory" (powtórz błysk)
    const g = boss.phaseGame;
    room.pads.forEach((p, i) => { p.lit = g.litIdx === i; });
    if (g.show) { // memory: pokaz kolejnosci, pola zapalają się po kolei
      g.show.t -= dt;
      if (g.show.t <= 0) {
        g.show.i++; g.show.t = 0.7;
        if (g.show.i > g.seq.length) { g.show = null; g.litIdx = -1; log("[FAZA] Teraz powtórz kolejność!", "tip"); }
        else g.litIdx = g.seq[g.show.i - 1];
      }
    } else {
      const touched = room.pads.find((q) => !q.done && Math.hypot(V2D.x - q.x, V2D.y - q.y) < 24);
      if (touched) {
        const idx = room.pads.indexOf(touched);
        const good = g.mode === "order" ? touched.n === g.next : idx === g.seq[g.next];
        if (good) {
          touched.done = true; g.next++; g.ok++; fxRing(touched.x, touched.y, "#67e8f9", 30);
          log(`[FAZA] Dobrze ${g.ok}/${g.need}.`, "tip");
        } else {
          fxRing(touched.x, touched.y, "#f87171", 40);
          log(g.mode === "order" ? "[FAZA] Zła kolejność! Zaczynasz od 1." : "[FAZA] Źle! Pokażę kolejność jeszcze raz.", "danger");
          v2dPhaseWrong(boss);
          room.pads.forEach((q) => { q.done = false; });
          g.ok = 0;
          if (g.mode === "order") g.next = 1;
          else { g.next = 0; g.seq = v2cShuffle([0, 1, 2, 3, 4]); g.show = { i: 0, t: 1.0 }; }
        }
      }
    }
    if (g.ok >= g.need) {
      boss.phaseGame = null; boss.invuln = false; room.pads = []; boss.tele = null; boss.bossCd = 1.4;
      log("[FAZA] Minigra zaliczona! Boss znów podatny na obrażenia.", "tip");
      fxRing(boss.x, boss.y, "#67e8f9", 90);
      return;
    }
    if (!g.show) g.left -= dt;
    // Wolny pocisk co 3 s podczas rytmu: mało obrażeń, odpycha i spowalnia na 1,5 s
    boss.phShotCd = (boss.phShotCd === undefined ? 2 : boss.phShotCd) - dt;
    if (boss.phShotCd <= 0) {
      boss.phShotCd = 3;
      const dd = Math.hypot(V2D.x - boss.x, V2D.y - boss.y) || 1, spd = 110;
      V2C.bullets.push({ x: boss.x, y: boss.y, vx: (V2D.x - boss.x) / dd * spd, vy: (V2D.y - boss.y) / dd * spd, from: "e", slow: true, dmg: Math.max(2, Math.round(raidMaxHp() * 0.02)), acc: 1, life: 7, src: "Wolny pocisk Szumu" });
    }
    if (g.left <= 0) {
      log("[FAZA] Czas minął! Kara: boss się leczy, a Ty tracisz HP. Minigra zaczyna się od nowa.", "danger");
      v2dPhaseTimeout(boss);
      v2cPhaseRow(boss);
    }
    return;
  }
  room.pads.forEach((p) => {
    if (p.done) return;
    p.t += dt;
    if (p.t < 0) return; // jeszcze nie pojawiła się
    if (Math.hypot(V2D.x - p.x, V2D.y - p.y) < 22) v2cPadResolve(room, p, Math.abs(p.t - 1.2) <= 0.22);
    else if (p.t > 1.5) v2cPadResolve(room, p, false);
  });
  room.pads = room.pads.filter((p) => !p.done || p.t < 1.9);
}
// Strzał gracza w podkładkę: trafienie liczy się tylko w oknie
// Dystansowi = strzelcy i pluj (beh shooter/spitter)
function v2cIsRanged(en) { return ["shooter", "spitter"].includes((V2C_MECH[en.id] || {}).beh); }
function v2cPadHit(x, y) {
  const room = V2C.rooms[raid.node];
  if (!room || !room.pads) return false;
  const p = room.pads.find((q) => !q.done && !q.row && q.t >= 0 && Math.hypot(q.x - x, q.y - y) < 22);
  if (!p) return false;
  v2cPadResolve(room, p, Math.abs(p.t - 1.2) <= 0.22);
  return true;
}
// Minigra fazy: 5 pól w rzędzie przed bossem; tryb zależy od fazy (order / memory)
function v2cShuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function v2cPhaseRow(en) {
  const room = V2C.rooms[raid.node];
  if (!room || !en.phaseGame) return;
  const g = en.phaseGame, cx = V2D.RW / 2, cy = V2D.RH / 2;
  let y = cy + 130;
  if ([0, 1, 2, 3, 4].some((i) => v2cBlocked(cx + (i - 2) * 96, y, 24))) y = cy - 130;
  room.pads = [];
  for (let i = 0; i < 5; i++) room.pads.push({ x: cx + (i - 2) * 96, y, t: 0, done: false, row: true, n: 0, lit: false });
  g.ok = 0; g.left = 13;
  if (g.mode === "order") { const perm = v2cShuffle([1, 2, 3, 4, 5]); room.pads.forEach((p, i) => { p.n = perm[i]; }); g.next = 1; g.show = null; }
  else { g.seq = v2cShuffle([0, 1, 2, 3, 4]); g.show = { i: 0, t: 1.0 }; g.litIdx = -1; g.next = 0; }
}
// Przejście fazy bossa (66% i 33% HP): minigra rytmu, boss nieśmiertelny do jej zaliczenia
function v2cBossPhaseCheck(en) {
  const PH = [0.66, 0.33];
  if (en.phaseIdx === undefined) en.phaseIdx = 0;
  if (en.phaseIdx >= PH.length || !(en.hp <= en.maxHp * PH[en.phaseIdx])) return;
  en.phaseIdx++;
  en.invuln = true; en.tele = null; en.dash = 0; en.queue=[];en.waveT=0;en.open21=0;
  if (en.id === "archive_mother") { // Matka: szał sprintów, nieśmiertelna przez czas fazy; faza 2 dłuższa i szybsza
    en.phaseGame = { need: 1, ok: 0, left: en.phaseIdx === 1 ? 8 : 12, mode: "frenzy" };
    en.phaseIntro = 1.5;
    log(`[FAZA ${en.phaseIdx + 1}] Matka wpada w szał! Nie przewidzisz jej ruchów. Przetrwaj.`, "danger");
    fxRing(en.x, en.y, "#f97316", 80);
    return;
  }
  en.phaseGame = en.id === "choir_glos" ? { need: 6, ok: 0, left: 45, mode: "phantoms", spawnT: 0 } : { need: 5, ok: 0, left: 13, mode: en.phaseIdx === 1 ? "order" : "memory" };
  en.phaseIntro = 3; // najpierw idzie na środek i pulsuje 3 s, dopiero potem podkładki
  { const r = V2C.rooms[raid.node]; if (r) r.pads = []; }
  log(`[FAZA ${en.phaseIdx + 1}] ${en.id==="choir_glos"?"Pokonaj sześciu strażników, aby odsłonić Głos.":"Zapamiętaj kolejność i aktywuj pięć pól."}`, "danger");
  fxRing(en.x, en.y, "#e11d48", 80);
}
// Startuje sekwencję 4 podkładek (2D, Strażnik Sygnału)
function v2cPadSequence(en, n, phase) {
  const room = V2C.rooms[raid.node];
  if (!room) return;
  room.pads = phase ? [] : room.pads || [];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0;
    for (let t = 0; t < 60; t++) {
      x = 80 + Math.random() * (V2D.RW - 160); y = 80 + Math.random() * (V2D.RH - 160);
      if (!v2cBlocked(x, y, 24) && !room.pads.some((q) => !q.done && Math.hypot(q.x - x, q.y - y) < 170)) break;
    }
    room.pads.push({ x, y, t: -i * 2.4, done: false }); // co 2.4 s, tylko jedna podkładka aktywna naraz
  }
}

// Walka z bossem: gdy skończy się amunicja do broni palnej, spada po 1 sztuce co 3 s, aż będzie 6
function v2cEnemiesUpdate(dt) {
  v2cPhantomPhaseTick(dt);
  { const rm = V2C.rooms[raid.node]; if (rm) rm.enemies.forEach((x) => { if ((x.shieldIFrame || 0) > 0) x.shieldIFrame = Math.max(0, x.shieldIFrame - dt); }); }
  if ((V2C.phantomQueue || 0) > 0 && raid && !raid.over) { V2C.phantomQueue--; v2dSpawnPhantom(true); }
  const room = V2C.rooms[raid.node];
  if (!room || raid.over) return;
  v2cDrapTick(dt, room);
  v2cOrbsTick(dt, room);
  // manekin testowy stoi w miejscu (bez ruchu i odrzutu)
  room.enemies.forEach((e) => { if (e.dummy && e.homeX !== undefined) { e.x = e.homeX; e.y = e.homeY; e.travel = 0; e.vx = 0; e.vy = 0; } });
  // Tarcza mini-bossa wraca co 6 s (2 lub 4 trafienia)
  room.enemies.forEach((en) => {
    if (!en.alive || !en.regenShield) return;
    en.open21=Math.max(0,(en.open21||0)-dt);
    en.regenT = (en.regenT ?? 6) - dt;
    if (en.regenT <= 0) {
      en.regenT = 6;
      en.shield = en.hp>en.maxHp/2?2:4;
      en.shieldMax = Math.max(en.shieldMax || 0, en.shield);
      fxRing(en.x, en.y, "#67e8f9", 30);
      log("[TARCZA] Eksperyment K-7 odbudowuje tarczę.", "tip");
    }
  });
  room.enemies.forEach((en) => {
    if (!en.alive) return;
    if (en.placeNear) { const p = v2dGlosSpot(); en.x = p.x; en.y = p.y; en.placeNear = false; } // boss startuje w kadrze, obok gracza
    if (en.phantom) { v2cPhantomTick(en, dt); return; }
    const cue48=ENEMIES[en.id]?.cue48;
    if(cue48!=null&&!en.sound48&&Math.hypot(en.x-V2D.x,en.y-V2D.y)<410&&r8Clear(en.x,en.y)){
      en.sound48=true;
      const [f,n,d]=[[86,560,.55],[410,2400,.31],[165,1350,.5],[57,350,.63],[880,3900,.09],[560,2800,.17],[250,4100,.15],[670,3200,.12],[225,900,.44],[72,630,.47]][cue48];
      gunSound(f,d,.046,en.x,n);gunSound(f*1.52,d*.61,.021,en.x);
      if(!cue48)r8Notice("Łowca kontraktowy • Młot");
    }
    if(en.duel23>0&&!en.called28&&en.human){if(en.id==="unit48_4"||en.id==="unit48_0")en.speech28={text:en.id==="unit48_4"?"Cholera, jeszcze jeden!":"Cel namierzony.",at:R8.t};else voice28(en,"duel");en.called28=true}
    turn29(en,dt);
    if(combatEvent23(en,room,dt))return;
    if (!en.aware) {
      const aggroR = V2C_AGGRO * Math.min(1.3, Math.max(0.4, 1 - v2dStat("stealth") / 100)); // Stealth zawęża zasięg wykrycia
      if (room.alerted || (Math.hypot(V2D.x - en.x, V2D.y - en.y) < aggroR && r8Clear(en.x,en.y))) { en.aware = true; if(en.human)voice28(en,"contact");else fxNum(en.x, en.y - 26, "!", "#f87171"); }
      else {idle43(en,dt);return;}
    }
    en.cool -= dt;
    en.attack -= dt;
    if (en.variant) { en.smokeT = (en.smokeT ?? 4) - dt; if (en.smokeT <= 0) { en.smokeT = 4; v2cSmokeVolley(en); } }
    const m = en.mech || {};
    const dx = V2D.x - en.x, dy = V2D.y - en.y, d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    let mx = 0, my = 0;
    const beh = en.behaviour;

    if(!en.boss&&!en.dummy&&melee43(en,d,ux,uy,dt))return;
    if (beh === "shooter") {
      // Strzelec: trzyma dystans; seria (shots) wystrzelana co 0.12 s
      const range = m.range || 360;
      if (d > range * 0.6) { mx = ux * 40; my = uy * 40; }
      else if (d < range * 0.3) { mx = -ux * 40; my = -uy * 40; }
      en.evadeCD=Math.max(0,(en.evadeCD||0)-dt);
      if (en.evade>0) {
        en.evade-=dt;
        mx-=uy*en.side*46;
        my+=ux*en.side*46;
      }
      // Zapowiedź, zablokowany kierunek, seria, przerwa.
      if(en.lockOn){
        mx=my=0;
        const aim=en.lockOn;
        aim.time-=dt;
        if(!r8Clear(en.x,en.y)){en.lockOn=null;en.cool=.3;}
        else if(aim.time<=0){
          en.lockOn=null;en.cool=m.cool||1.6;
          en.shotsLeft=(m.shots||2)-1;en.shotT=.145;
          en.burstX=aim.x;en.burstY=aim.y;
          v2cEnemyShot(en,aim.x,aim.y);
        }
      }else if(en.shotsLeft>0){
        mx=my=0;en.shotT-=dt;
        if(en.shotT<=0){en.shotT=.145;en.shotsLeft--;v2cEnemyShot(en,en.burstX??ux,en.burstY??uy);}
      }else if(en.cool<=0&&d<range&&r8Clear(en.x,en.y)){
        const delay=.34+.22*(1-(en.acc||.6));
        en.lockOn={x:ux,y:uy,time:delay,duration:delay,dist:d};mx=my=0;
        gunSound(720,.075,.026,en.x,1800);
      }
    } else if (beh === "spitter") {
      // Plwacz: podchodzi do zasięgu, staje (stand s) i pluje kwasem, potem się odsuwa
      const range = m.range || 150;
      en.state = en.state || "approach";
      en.stateT = (en.stateT || 0) - dt;
      if (en.state === "approach") {
        if (d > range) { mx = ux * 58; my = uy * 58; }
        else { en.state = "spit"; en.stateT = m.stand || 2; en.spitCool = 0; }
      } else if (en.state === "spit") {
        en.spitCool = (en.spitCool || 0) - dt;
        if (en.spitCool <= 0) { en.spitCool = 0.5; v2cSpitAt(en); }
        if (en.stateT <= 0) { en.state = "rest"; en.stateT = 1.5; }

      } else {
        mx = -ux * 50; my = -uy * 50;
        if (en.stateT <= 0) en.state = "approach";
      }
    } else if (beh === "heavy") {
      // Ciężki: wolny, przed uderzeniem stoi i sygnalizuje (windup), potem uderzenie obszarowe
      const rad = m.radius || 72;
      if (en.id==="infected_brute_miner"){mx=ux*m.speed;my=uy*m.speed;} else if (en.windupT > 0) {
        en.windupT -= dt;
        if (en.windupT <= 0) {
          en.slamFx = 0.4;
          fxRing(en.x, en.y, "#f87171", rad);
          if (d < rad + V2D.R && r8Clear(en.x,en.y) && (en.boss?r8Clear(en.x,en.y):Math.random() < en.acc && !v2dDodge())) {
            const dm = impact26(bossHit23(en,v2cArr(en.dmg, 6)),true);
            damage(dm, en.name,"hurt",en);
            fxNum(V2D.x, V2D.y - 18, dm, "#f87171");
          }
          en.cool = m.cd || 2.5;
        }
      } else if (en.cool <= 0 && d < rad * 0.9) {
        en.windupT = m.windup || 1.2;
      } else {
        mx = ux * (m.speed || 36); my = uy * (m.speed || 36);
      }
    } else if (beh === "drapowiec") {
      // Drapowiec: stoi na dystansie, co 10 s wystrzeliwuje hak; podczas ładowania koła nie rusza się
      en.hookCd = (en.hookCd ?? 3) - dt;
      if (en.ringCharge > 0 || (V2D.pull && V2D.pull.src === en)) {
        mx = 0; my = 0;
      } else if (en.hookCd <= 0 && d >= 60 && d <= DRAP.hookRange) {
        v2cDrapFire(en, ux, uy); mx = 0; my = 0;
      } else if (d > 170) {
        mx = ux * (m.speed || 30); my = uy * (m.speed || 30);
      } else if (d < 120) {
        mx = -ux * (m.speed || 30); my = -uy * (m.speed || 30); // cofa się, żeby hak mógł znów trafić z dystansu
      }
    } else if (beh === "stalker"||beh==="pounce") {
      mx=ux*(m.speed||54);my=uy*(m.speed||54);
    } else if (beh === "boss") {
      const bm = v2cBossUpdate(en, d, ux, uy, dt);
      mx = bm.mx; my = bm.my;
    } else if (beh === "phantom") {
      // Zjawa: dryfuje ku graczowi, nie atakuje dotykiem
      mx = ux * (m.speed || 24); my = uy * (m.speed || 24);
    } else {
      // Rush / runner: idzie do gracza i bije w zwarciu
      const sp = m.speed || 58;
      if ((en.zigT || 0) > 0) {
        // Wyznawca po uderzeniu: 0,7 s cofa się, potem 2,3 s zygzakuje wokół gracza (~120 px), po 3 s wraca do ataku
        en.zigT -= dt;
        const side = Math.sign(Math.sin(en.zigT * Math.PI * 2 / 0.9)) || 1;
        const radial = en.zigT > 2.3 ? -1 : Math.max(-1, Math.min(1, (d - 120) / 40));
        mx = (-uy * side * 0.9 + ux * radial) * sp; my = (ux * side * 0.9 + uy * radial) * sp;
      } else {
        mx = ux * sp; my = uy * sp;

      }
    }
    if (en.human) {
      // Ludzie: szybsi i robią uniki (boczne uskoki w walce)
      mx *= 2.2; my *= 2.2;
      if (d < 320) { const side = Math.sin(performance.now() / 260 + en.x * 0.05); mx += -uy * 78 * side; my += ux * 78 * side; }
    }
    if(!en.boss&&d>105&&d<270&&room.enemies.find(a=>a.alive&&a.aware&&a!==en)&&room.enemies.find(a=>a.alive&&a.aware&&!a.boss)===en&&Math.sin(R8.t*1.6)>0&&!en.lockOn){
        mx-=uy*en.dir*31;my+=ux*en.dir*31;
    }
    const slowK = (en.meleeSlowT > 0 ? 0.5 : 1)*(en.pace43||1);
    if (en.meleeSlowT > 0) en.meleeSlowT = Math.max(0, en.meleeSlowT - dt);
    [mx,my]=en.lockOn||en.shotsLeft>0?[0,0]:r8Move(en,mx,my,ux,uy);
    const nx = en.x + mx * dt * slowK, ny = en.y + my * dt * slowK;
    if (!v2cBlocked(nx, en.y)) en.x = Math.min(V2D.RW - 16, Math.max(16, nx));
    if (!v2cBlocked(en.x, ny)) en.y = Math.min(V2D.RH - 16, Math.max(16, ny));
  });
}

// Plwocina: lot pocisku, kałuża kwasu pod celem, bezpośrednie trafienie daje efekt żółci (-HP przez kilka sekund)
function v2cSpitAt(en) {
  const room = V2C.rooms[raid.node];
  if (!room) return;
  room.blobs = room.blobs || [];
  const tx = V2D.x + (Math.random() - 0.5) * 16, ty = V2D.y + (Math.random() - 0.5) * 16;
  room.blobs.push({ x: en.x, y: en.y, tx, ty, t: 0, dur: 0.55, dmg: v2cArr(en.dmg, 6) });
  fxSpark(en.x, en.y, "#a3e635", 5);
}
function v2cBileUpdate(dt) {
  const room = V2C.rooms[raid.node];
  if (!room || raid.over) return;
  room.blobs = (room.blobs || []).filter((b) => {
    b.t += dt;
    if (b.t < b.dur) return true;
    room.acid = room.acid || [];
    room.acid.push({ x: b.tx, y: b.ty, r: 30, life: 5, dmg: Math.max(2, Math.round(b.dmg * 0.35)), tick: 0 });
    fxSpark(b.tx, b.ty, "#84cc16", 8);
    if (Math.hypot(V2D.x - b.tx, V2D.y - b.ty) < 22 + V2D.R * 0.5) {
      damage(v2dToxic(Math.max(1, Math.round(b.dmg * 0.4))), "żółć","hurt",b);
      fxNum(V2D.x, V2D.y - 18, "ŻÓŁĆ", "#a3e635");
      V2C.bileT = 5;
    }
    return false;
  });
  room.acid = (room.acid || []).filter((a) => {
    a.life -= dt; a.tick -= dt;
    if (Math.hypot(V2D.x - a.x, V2D.y - a.y) < a.r && a.tick <= 0) {
      a.tick = 0.5;
      damage(v2dToxic(a.dmg), "kwas","hurt",a);
      fxNum(V2D.x, V2D.y - 18, a.dmg, "#a3e635");
    }
    return a.life > 0;
  });
  if (V2C.bileT > 0) {
    V2C.bileT -= dt;
    V2C.bileTick = (V2C.bileTick || 0) - dt;
    if (V2C.bileTick <= 0) { V2C.bileTick = 1; damage(v2dToxic(2), "żółć"); fxNum(V2D.x, V2D.y - 26, 2, "#a3e635"); }
  }
}
function v2cBileHud(c) {
  if (!(V2C.bileT > 0)) return;
  c.save();
  c.font = "600 11px 'Share Tech Mono', monospace"; c.textAlign = "center";
  c.fillStyle = "#a3e635";
  c.fillText(`ŻÓŁĆ ${Math.ceil(V2C.bileT)} s`, V2D.x, V2D.y - V2D.R - 14);
  c.restore();
}

function v2cFxUpdate(dt) {
  V2C.fx = V2C.fx.filter((f) => {
    f.life -= dt;
    if (f.k === "p") { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.9; f.vy *= 0.9; }
    if (f.k === "n") f.y -= 40 * dt;
    return f.life > 0;
  });
  const room = V2C.rooms[raid.node];
  if (room) room.enemies.forEach((en) => {
    en.flash = Math.max(0, (en.flash || 0) - dt);
    en.squash = Math.max(0, (en.squash || 0) - dt);
    if (en.alertT !== undefined) en.alertT = Math.max(0, en.alertT - dt);
    en.slash = Math.max(0, (en.slash || 0) - dt);
    if (en.dying > 0) en.dying = Math.max(0, en.dying - dt);
  });
}

function v2dCombatUpdate(dt) {
  if(!dt||!raid||raid.over||getViewMode()!=="2d")return;
  if (typeof v2lUpdate === "function") v2lUpdate(dt);
  if (typeof v2gUpdate === "function") v2gUpdate();
  v2cFxUpdate(dt);
  // Odrzut wrogów: zanika po trafieniu
  const kr = V2C.rooms[raid.node];
  if (kr) kr.enemies.forEach((en) => {
    if (!en.alive || !(Math.abs(en.kbx || 0) + Math.abs(en.kby || 0) > 1)) return;
    const nx = en.x + en.kbx * dt, ny = en.y + en.kby * dt;
    if (!v2cBlocked(nx, en.y)) en.x = Math.min(V2D.RW - 16, Math.max(16, nx));
    if (!v2cBlocked(en.x, ny)) en.y = Math.min(V2D.RH - 16, Math.max(16, ny));
    en.kbx *= 0.8; en.kby *= 0.8;
  });
  if (!is2DActive() || qteActive || raid.terminal) return;
  v2cFireUpdate(dt);
  v2cEnemiesUpdate(dt);
  v2cSeparate();
  v2cBulletsUpdate(dt);
  v2cPadsUpdate(dt);
  v2cBossAmmoUpdate(dt);
  v2cBileUpdate(dt);
  V2C.flashes = V2C.flashes.filter((f) => { if (f.wait > 0) { f.wait -= dt; if(f.wait>0)return true; }
    if(f.melee){if(f.node!==raid.node)return false;f.x=V2D.x;f.y=V2D.y;if(f.t>=f.dur*.12)meleeContact(f);}
    f.t -= dt; return f.t > 0; });
}

// Rysowanie wrogów, pocisków i celownika
// === HALUCYNACJE (karabin Chóru) w 2D: zjawa dryfuje do gracza, wysysa głód/pragnienie, znika po 2 dotknięciach lub po czasie ===
V2C.phantomQueue = 0;
V2C.wisps = [];

// Zjawa pojawia się w pobliżu gracza z mgiełką (wejście z zanikania)
function v2dSpawnPhantom(noShield) {
  if(raidMapKey().startsWith("tau_"))return;
  if (!raid || raid.over) return;
  const W = V2D.RW, H = V2D.RH;
  const room = V2C.rooms[raid.node] || (V2C.rooms[raid.node] = { enemies: [], cleared: false });
  const a = Math.random() * Math.PI * 2;
  const x = Math.min(W - 60, Math.max(60, V2D.x + Math.cos(a) * 240));
  const y = Math.min(H - 60, Math.max(60, V2D.y + Math.sin(a) * 240));
  room.enemies.push({
    id: "zjawa_chor", name: "Zjawa Szumu", phantom: true, invuln: false, shield: noShield ? 0 : 2, shieldMax: noShield ? 0 : 2, aware: true, alive: true, boss: false, warden: false,
    x, y, r: 14, hp: 1, maxHp: 1, dmg: [0, 0], acc: 0, behaviour: "phantom", mech: {}, human: false,
    cool: 1, attack: 0, dir: 1, travel: 0, life: 12, touches: 0, touchCd: 0.6, fadeIn: 0, phantomGone: false,
  });
  room.cleared = false;
  fxRing(x, y, "#9ca3af", 30);
  log("Z cienia wyłania się zjawa.", "danger");
}

// Głos Szumu wzywa ludzką obstawę. Identyfikator fazy zachowany dla zapisu.
function v2cBossOf() { const room = V2C.rooms[raid.node]; return room && room.enemies.find((e) => e.boss && e.alive); }
function v2cPhantomKilled() {
  const boss = v2cBossOf();
  if (!boss || !boss.phaseGame || boss.phaseGame.mode !== "phantoms") return;
  const g = boss.phaseGame;
  g.ok++;
  log(`[FAZA] Strażnik pokonany ${g.ok}/${g.need}.`, "tip");
  if (g.ok >= g.need) v2cPhantomPhaseEnd(boss);
}
function v2cPhantomPhaseEnd(boss) {
  const room = V2C.rooms[raid.node];
  boss.phaseGame = null; boss.invuln = false; boss.tele = null; boss.bossCd = 1.4;
  if (room) { room.enemies.forEach((e) => { if(e.guard28&&e.alive)e.alive=false; }); room.pads = []; }
  log("[FAZA] Obstawa pokonana! Boss znów podatny na obrażenia.", "tip");
  fxRing(boss.x, boss.y, "#67e8f9", 90);
}
function v2cPhantomPhaseTick(dt) {
  const boss = v2cBossOf();
  if (!boss || !boss.phaseGame || boss.phaseGame.mode !== "phantoms" || boss.phaseIntro > 0) return;
  const g = boss.phaseGame, room = V2C.rooms[raid.node];
  g.left -= dt;
  if (g.left <= 0) { // czas minął: zjawy znikają, licznik od zera
    g.left = 45; g.ok = 0;
    room.enemies.forEach((e) => { if(e.guard28&&e.alive)e.alive=false; });
    const dd = Math.hypot(V2D.x - boss.x, V2D.y - boss.y) || 1;
    log("[FAZA] Czas minął! Kara: boss się leczy, a Ty tracisz HP. Nadciąga kolejna obstawa.", "danger");
    v2dPhaseTimeout(boss);
  }
  const alive=room.enemies.filter(e=>e.guard28&&e.alive).length;
  g.spawnT = (g.spawnT || 0) - dt;
  if(g.spawnT<=0&&alive<Math.min(3,g.need-g.ok)){g.spawnT=1.9;guard28(room)}
}

// Ruch zjawy: dryfuje ku graczowi, falująco
function v2cPhantomTick(en, dt) {
  en.life -= dt;
  en.fadeIn = Math.min(1, (en.fadeIn || 0) + dt * 1.2);
  en.touchCd = (en.touchCd || 0) - dt;
  const dx = V2D.x - en.x, dy = V2D.y - en.y, d = Math.hypot(dx, dy) || 1;
  const sp = 44 + 12 * Math.sin(performance.now() / 420);
  // Mocne uniki: co 1,4–2,2 s szybki skok w bok (w lewo lub w prawo) względem gracza
  en.dodgeCd = (en.dodgeCd === undefined ? 1.0 : en.dodgeCd) - dt;
  if (en.dodgeCd <= 0) {
    en.dodgeCd = 1.4 + Math.random() * 0.8;
    const side = Math.random() < 0.5 ? 1 : -1;
    en.dashT = 0.32; en.dashVx = (-dy / d) * side * 340; en.dashVy = (dx / d) * side * 340;
    fxRing(en.x, en.y, "#c4b5fd", 14);
  }
  if (en.dashT > 0) { en.dashT -= dt; en.x += en.dashVx * dt; en.y += en.dashVy * dt; }
  else if (d > 26) { en.x += (dx / d) * sp * dt; en.y += (dy / d) * sp * dt; }
  en.x = Math.min(V2D.RW - 16, Math.max(16, en.x)); en.y = Math.min(V2D.RH - 16, Math.max(16, en.y));
  // Jeden pocisk wypaczenia co 3 s
  en.shotCd = (en.shotCd === undefined ? 2.0 : en.shotCd) - dt;
  if (en.shotCd <= 0 && d < 420) {
    en.shotCd = 3;
    const a = Math.atan2(dy, dx), spd = 300;
    V2C.bullets.push({ x: en.x, y: en.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, from: "e", smoke: true, dmg: 0, acc: 1, life: 3, src: en.name }); // ta sama dymna kula co u Wypaczonych
    fxRing(en.x, en.y, "#a855f7", 10);
  }
  if (d < 34 && en.touchCd <= 0) { en.touchCd = 2.2; v2cPhantomTouch(en); }
  if (en.life <= 0 || en.touches >= 2) v2cPhantomDissolve(en);
}

// Dotknięcie: wysysa głód albo pragnienie 4-8% (jak w trybie turowym)
function v2cPhantomTouch(en) {
  en.touches = (en.touches || 0) + 1;
  const amt = 4 + Math.floor(Math.random() * 5);
  if (Math.random() < 0.5) {
    save.hunger = Math.max(0, (save.hunger || 0) - amt);
    log(`Zjawa wysysa twoje siły: głód -${amt}%.`, "warn");
    fxNum(V2D.x, V2D.y - 22, `-${amt}% głodu`, "#c4b5fd");
  } else {
    save.thirst = Math.max(0, (save.thirst || 0) - amt);
    log(`Zjawa wysysa twoje siły: pragnienie -${amt}%.`, "warn");
    fxNum(V2D.x, V2D.y - 22, `-${amt}% wody`, "#c4b5fd");
  }
  writeSave(save);
  for (let i = 0; i < 10; i++) V2C.wisps.push(v2cWisp(V2D.x, V2D.y, "#c4b5fd"));
  fxRing(V2D.x, V2D.y, "#c4b5fd", 22);
  if (typeof render === "function") render();
}

// Zniknięcie zjawy: rozpływa się w cząsteczki
function v2cPhantomDissolve(en, killed) {
  for (let i = 0; i < 16; i++) V2C.wisps.push(v2cWisp(en.x, en.y, "#9ca3af"));
  en.alive = false;
  en.phantomGone = true;
  const room = V2C.rooms[raid.node];
  if (room) {
    room.enemies = room.enemies.filter((e) => !e.phantomGone);
    if (!room.enemies.some((e) => e.alive)) room.cleared = true;
  }
  log("Zjawa rozpływa się w powietrzu. Nic po niej nie zostaje.", "tip");
}

function v2cWisp(x, y, col) {
  const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 50;
  return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, col, born: performance.now(), life: 0.9 + Math.random() * 0.5 };
}

// Cząsteczki po zjawie (gasną, unoszą się)
function v2cDrawWisps(c) {
  const now = performance.now();
  V2C.wisps = V2C.wisps.filter((w) => (now - w.born) / 1000 < w.life);
  c.save();
  V2C.wisps.forEach((w) => {
    const age = (now - w.born) / 1000, k = 1 - age / w.life;
    const x = w.x + w.vx * age, y = w.y + w.vy * age - age * 14;
    c.globalAlpha = Math.max(0, k) * 0.9;
    c.fillStyle = w.col; c.shadowColor = w.col; c.shadowBlur = 8;
    c.beginPath(); c.arc(x, y, 2 + 2.5 * k, 0, Math.PI * 2); c.fill();
  });
  c.restore();
}

// Rysowanie zjawy: półprzezroczysta sylwetka z mgłą, wyciągniętą dłonią i cząsteczkami
function v2cPhantomDraw(c, en, t) {
  const fade = en.fadeIn * Math.min(1, Math.max(0, (en.life) / 1.5));
  const bob = Math.sin(t * 3 + en.x) * 4;
  const x = en.x, y = en.y + bob;
  const dx = V2D.x - x, dy = V2D.y - y, d = Math.hypot(dx, dy) || 1;
  c.save();
  c.globalAlpha = fade * (0.55 + 0.1 * Math.sin(t * 5));
  // mgła (aura)
  const g = c.createRadialGradient(x, y, 2, x, y, 30);
  g.addColorStop(0, "rgba(209,213,219,0.45)"); g.addColorStop(1, "rgba(209,213,219,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2); c.fill();
  // sylwetka: głowa + zwężający się tułów z falującym dołem
  c.fillStyle = "rgba(229,231,235,0.85)";
  c.beginPath(); c.arc(x, y - 12, 7, 0, Math.PI * 2); c.fill();
  c.beginPath();
  c.moveTo(x - 8, y - 4); c.lineTo(x + 8, y - 4); c.lineTo(x + 5, y + 14);
  for (let i = 0; i < 4; i++) c.lineTo(x + 5 - (i + 1) * 3.3, y + 14 + (i % 2 ? 5 : 0) + Math.sin(t * 8 + i) * 1.5);
  c.lineTo(x - 5, y + 14); c.closePath(); c.fill();
  // wyciągnięta ręka w stronę gracza
  c.strokeStyle = "rgba(229,231,235,0.7)"; c.lineWidth = 3; c.lineCap = "round";
  c.beginPath(); c.moveTo(x + 6, y - 2); c.quadraticCurveTo(x + dx * 0.25 + Math.sin(t * 4) * 6, y + dy * 0.25 - 10, x + (dx / d) * 22, y + (dy / d) * 22); c.stroke();
  // iskry
  c.fillStyle = "#e5e7eb";
  for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6; c.globalAlpha = fade * 0.6; c.beginPath(); c.arc(x + Math.cos(a) * 18, y + Math.sin(a * 1.3) * 14, 1.6, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

// Dźwignia ewakuacji w pokoju (2D): stały punkt w centrum-prawo-górze (centrum pokoju jest zawsze wolne)
function v2dLeverPos() { return { x: V2D.RW / 2 + 100, y: V2D.RH / 2 - 100 }; }

// Rysowanie dźwigni: podczas scenki otwierania obraca się w górę i świeci na zielono
function v2dDrawLever(c) {
  const lv = MAP.evac && MAP.evac.lever;
  if (!lv || raid.node !== lv.node) return;
  const { x, y } = v2dLeverPos();
  const dur = 2.4, left = V2FX.leverT || 0;
  const busy = left > 0;
  const prog = busy ? 1 - left / dur : (raid.evacOpen ? 1 : 0);
  const t = performance.now() / 1000;
  const pulse = 0.5 + 0.5 * Math.sin(t * 14);
  c.save();
  if (busy) { // zielone światła podczas scenki
    c.shadowColor = "#4ade80"; c.shadowBlur = 16;
    c.fillStyle = `rgba(74,222,128,${(0.4 + 0.6 * pulse).toFixed(2)})`;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - 24 + i * 24, y - 34, 4, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = `rgba(74,222,128,${(0.3 + 0.5 * pulse).toFixed(2)})`; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.stroke();
  }
  c.shadowBlur = 0;
  c.fillStyle = "#334155"; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill();
  const ang = -1.3 + 2.2 * prog; // dźwignia: w dół (zamknięta) -> w górę (otwarta)
  c.strokeStyle = "#cbd5e1"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * 30, y + Math.sin(ang) * 30); c.stroke();
  if (raid.evacOpen && !busy) { c.fillStyle = "rgba(74,222,128,0.55)"; c.beginPath(); c.arc(x, y - 22, 4, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

function v2dDrawLive(c) {
  if (typeof v2cDrawDummy === "function") v2cDrawDummy(c); // manekin testowy: panel z obrażeniami
  if (typeof v2qolDrawRange === "function") v2qolDrawRange(c); // QoL: zasięg broni
  if (typeof v2cDrawOrbs === "function") v2cDrawOrbs(c);
  v2dDrawLever(c);
  v2cDrawWisps(c);
  const room = V2C.rooms[raid.node];
  // Żółć: lecąca plwocina i kałuże kwasu
  if (room) {
    (room.acid || []).forEach((a) => {
      const pulse = 0.85 + Math.sin(performance.now() / 180 + a.x) * 0.1;
      const fade = Math.min(1, a.life / 1.2);
      c.save(); c.globalAlpha = fade;
      c.fillStyle = "rgba(132,204,22,0.35)"; c.beginPath(); c.ellipse(a.x, a.y, a.r * pulse, a.r * 0.6 * pulse, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(190,242,100,0.5)"; c.beginPath(); c.ellipse(a.x - 4, a.y - 2, a.r * 0.45, a.r * 0.25, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    });
    room.enemies.forEach((en) => {
      if (!en.alive || !(en.windupT > 0)) return;
      const rad = (en.mech && en.mech.radius) || 72, k = 1 - en.windupT / ((en.mech && en.mech.windup) || 1.2);
      c.save(); c.globalAlpha = 0.25 + k * 0.4;
      c.fillStyle = "rgba(248,113,113,0.25)"; c.beginPath(); c.arc(en.x, en.y, rad * (0.4 + 0.6 * k), 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#f87171"; c.lineWidth = 2; c.beginPath(); c.arc(en.x, en.y, rad, 0, Math.PI * 2); c.stroke();
      c.restore();
    });
    (room.pads || []).forEach((p) => {
      if (p.done) return;
      if (p.row) { const pu = 0.5 + 0.5 * Math.sin(performance.now() / 160); c.save(); c.fillStyle = p.lit ? "rgba(253,230,138,0.95)" : `rgba(34,211,238,${(0.25 + 0.35 * pu).toFixed(2)})`; c.strokeStyle = p.lit ? "#fde68a" : "#67e8f9"; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 22, 0, Math.PI * 2); c.fill(); c.stroke(); if (p.n) { c.fillStyle = "#0b192c"; c.font = "bold 16px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(p.n), p.x, p.y + 1); } c.restore(); return; }
      if (p.t < 0) { c.save(); c.globalAlpha = 0.25; c.strokeStyle = "#22d3ee"; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, 20, 0, Math.PI * 2); c.stroke(); c.restore(); return; }
      const k = Math.min(1, p.t / 1.2), win = Math.abs(p.t - 1.2) <= 0.22;
      c.save();
      c.fillStyle = win ? "rgba(103,232,249,0.4)" : "rgba(34,211,238,0.15)";
      c.beginPath(); c.arc(p.x, p.y, 20, 0, Math.PI * 2); c.fill();
      c.strokeStyle = win ? "#67e8f9" : "rgba(34,211,238,0.6)"; c.lineWidth = win ? 4 : 2;
      c.beginPath(); c.arc(p.x, p.y, 20 + (1 - k) * 45, 0, Math.PI * 2); c.stroke();
      c.restore();
    });
    (room.blobs || []).forEach((b) => {
      const p = Math.min(1, b.t / b.dur);
      const x = b.x + (b.tx - b.x) * p, y = b.y + (b.ty - b.y) * p - Math.sin(p * Math.PI) * 26;
      c.fillStyle = "#a3e635"; c.shadowColor = "#a3e635"; c.shadowBlur = 8;
      c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    });
  }
  // Łupy leżące na ziemi (kupki w miejscach śmierci wrogów)
  const piles = V2C.piles[raid.node] || [];
  if (piles.length && v2cGroundCount(groundOf(raid.node)) > 0) {
    piles.forEach((p, i) => {
      const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 260 + i);
      c.save();
      c.globalAlpha = 0.35 * pulse;
      c.fillStyle = "#fde68a";
      c.beginPath(); c.arc(p.x, p.y, 15, 0, Math.PI * 2); c.fill();
      c.restore();
      c.fillStyle = "#78716c";
      c.fillRect(p.x - 7, p.y - 4, 14, 9);
      c.fillStyle = "#fbbf24";
      c.fillRect(p.x - 4, p.y - 2, 4, 3);
      c.fillRect(p.x + 1, p.y - 6, 3, 3);
    });
  }
  // Wrogowie: cień, animacja ruchu, błysk trafienia, pochylenie przy śmierci
  if (room) room.enemies.forEach((en) => {
    const dying = en.dying || 0;
    if (en.boss && !en.alive) {
      if (dying > 0) v2cBossDeathDraw(c, en);
      else { c.fillStyle = "rgba(127,29,29,0.7)"; c.beginPath(); c.ellipse(en.x, en.y + 4, 30, 12, 0, 0, Math.PI * 2); c.fill(); }
      return;
    }
    if (!en.alive && dying <= 0) return;
    if (en.boss && en.alive) v2cBossTeleDraw(c, en);
    if (!v2dEnemyVisible(en.x, en.y)) return;
    if(en.alive&&en.lockOn){
      const a=en.lockOn,k=1-a.time/a.duration;
      c.save();c.strokeStyle=k>.65?"#ff7059":"#ffd08a";c.lineWidth=1+k;
      c.setLineDash([5,6]);c.beginPath();c.moveTo(en.x,en.y);
      c.lineTo(en.x+a.x*a.dist,en.y+a.y*a.dist);c.stroke();
      c.setLineDash([]);c.beginPath();c.arc(en.x,en.y,(en.r||14)+6,-Math.PI/2,Math.PI*2*k-Math.PI/2);c.stroke();c.restore();
    }
    const t = performance.now() / 1000;
    if (en.phantom) { v2cPhantomDraw(c, en, t); if (en.shield > 0) v2cShieldDraw(c, en, t); return; }
    const bob = en.alive ? Math.sin(t * 9 + en.x) * 1.5 : 0;
    const k = en.alive ? 1 : Math.max(0, dying / 0.45);
    const col = v2cColorOf(en);
    c.save();
    c.globalAlpha = k;
    c.fillStyle = "rgba(0,0,0,0.35)";
    c.beginPath(); c.ellipse(en.x, en.y + 11, 11, 4, 0, 0, Math.PI * 2); c.fill();
    if(en.variant&&en.alive)v2cVariantAura(c,en,t);
    if (!en.alive) {
      fall28(c,en,k,col,t);
      c.fillStyle = "rgba(127,29,29,0.8)";
      c.beginPath(); c.ellipse(en.x, en.y + 4, 14 * (1.2 - k * 0.2), 6, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      return;
    }
    if (en.aware && en.alertT === undefined) en.alertT = 0.7; // pierwsze zauważenie gracza
    if ((en.alertT || 0) > 0 && !en.boss) { c.save(); c.fillStyle = "#fbbf24"; c.font = "bold 14px sans-serif"; c.textAlign = "center"; c.fillText("!", en.x, en.y - (en.r || 10) - 8 - Math.sin(t * 20) * 2); c.restore(); }
    c.fillStyle = (en.flash || 0) > 0 ? "#ffffff" : col;
    const br = en.r || 10;
    if (en.boss && !en.miniBoss && en.hp <= en.maxHp * 0.6) { c.globalAlpha = k * (0.3 + 0.25 * Math.sin(performance.now() / 120)); c.fillStyle = "#fb7185"; c.beginPath(); c.arc(en.x, en.y + bob, br + 8, 0, Math.PI * 2); c.fill(); c.globalAlpha = k; }
    if(en.boss) bossModel21(c,en,bob,k);
    else {
      c.save();
      if(en.retreat23>0){c.translate(0,en.y*.35);c.scale(1,.65)}
      pose43(c,en);r10Model(c,en,t,bob,br,col);c.restore();mark43(c,en);
    }
    if (en.fz && en.fz.dx !== undefined) { // teleport Matki: pokaż, dokąd się przeniesie
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 90);
      c.save();
      c.strokeStyle = `rgba(249,115,22,${(0.45 + 0.4 * pulse).toFixed(2)})`; c.lineWidth = 2; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(en.x, en.y); c.lineTo(en.fz.dx, en.fz.dy); c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.arc(en.fz.dx, en.fz.dy, 26 + 4 * pulse, 0, Math.PI * 2); c.stroke();
      c.fillStyle = `rgba(249,115,22,${(0.15 + 0.15 * pulse).toFixed(2)})`; c.fill();
      c.restore();
    }
    if ((en.slash || 0) > 0) { // łuk ataku przy zwarciu
      c.strokeStyle = "rgba(226,232,240,0.9)";
      c.lineWidth = 3;
      c.beginPath(); c.arc(en.x, en.y, 20, (en.face || 0) - 0.7, (en.face || 0) + 0.7); c.stroke();
    }
    if (en.hp < en.maxHp && !en.boss) { // pasek HP
      c.fillStyle = "rgba(0,0,0,0.6)";
      c.fillRect(en.x - 12, en.y - 19, 24, 3);
      c.fillStyle = "#4ade80";
      c.fillRect(en.x - 12, en.y - 19, 24 * Math.max(0, en.hp / en.maxHp), 3);
    }
    c.restore();
  });
  // Pociski
  // Ładowanie broni (np. snajperka): pierścień wokół postaci rośnie i domyka się, kolor wg kalibru
  if (V2C.held && V2C.charge > 0 && typeof v2cSpec === "function") {
    const lk = v2cBulletLook(v2cSpec().w);
    c.save(); c.strokeStyle = lk.col; c.lineWidth = 2.5; c.shadowColor = lk.col; c.shadowBlur = 10;
    c.globalAlpha = 0.5 + 0.5 * V2C.charge;
    c.beginPath(); c.arc(V2D.x, V2D.y, 14 + 8 * V2C.charge, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * V2C.charge); c.stroke();
    c.restore();
  }
  V2C.bullets.forEach((b) => {
    if (b.wait > 0) { // ładowanie plazmy: rosnąca kula przy lufie
      const k = 1 - b.wait / (b.chargeT || 0.12), rr = 1.5 + 5 * k;
      const ph = Math.floor(performance.now() / 60) % 2;
      c.save(); c.globalAlpha = 0.5 + 0.5 * k; c.shadowColor = ph ? "#facc15" : "#38bdf8"; c.shadowBlur = 12;
      c.fillStyle = ph ? "#facc15" : "#38bdf8"; c.beginPath(); c.arc(b.x, b.y, rr, 0, Math.PI * 2); c.fill(); c.restore();
      return;
    }
    if(!b.smoke&&!b.tiny){
      c.save();c.strokeStyle=b.from==="p"?"#ffe3a88a":"#ff663377";c.lineWidth=1.6;
      c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.052,b.y-b.vy*.052);c.stroke();c.restore();
    }
    if (b.plasma) { // pocisk plazmowy: okrągły, niebiesko-żółty, miga między kolorami
      const ph = Math.floor(performance.now() / 70) % 2;
      const pc = ph ? "#facc15" : "#38bdf8";
      c.save(); c.shadowColor = pc; c.shadowBlur = 12; c.fillStyle = pc;
      c.beginPath(); c.arc(b.x, b.y, 4.5, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 0.5; c.fillStyle = ph ? "#38bdf8" : "#facc15";
      c.beginPath(); c.arc(b.x, b.y, 2.2, 0, Math.PI * 2); c.fill();
      c.restore();
      return;
    }
    if (b.smoke) { // dymna kula: czarne jądro i neonowa obwódka
      c.save(); c.shadowColor = "#d946ef"; c.shadowBlur = 12;
      c.fillStyle = "rgba(8,0,16,0.9)"; c.beginPath(); c.arc(b.x, b.y, 7, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#e879f9"; c.lineWidth = 1.5; c.stroke(); c.restore();
      return;
    }
    c.save();
    const col = b.col || (b.from === "p" ? "#fde68a" : "#f87171");
    // Smuga: krótka, zanikająca (gradient od ogona do główki), zamiast cienkiej kreski
    const spd = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / spd, uy = b.vy / spd;
    const trRaw = b.tiny ? 0.02 : b.boss ? 0.1 : (b.tr != null ? b.tr : (b.from === "p" ? 0.09 : 0.04));
    const tl = Math.min(b.boss ? 26 : 12, trRaw * spd);
    const g = c.createLinearGradient(b.x - ux * tl, b.y - uy * tl, b.x, b.y);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, col);
    c.strokeStyle = g; c.lineCap = "round"; c.lineWidth = (b.boss ? 4 : (b.bw || 2)) * 1.4; c.globalAlpha = 0.85;
    c.beginPath(); c.moveTo(b.x - ux * tl, b.y - uy * tl); c.lineTo(b.x, b.y); c.stroke();
    // Główka: miękka poświata, nie ostra kropka
    const hr = b.boss ? 5.5 : (b.rr || 2.5) + 0.5;
    c.globalAlpha = 1; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14;
    c.beginPath(); c.arc(b.x, b.y, hr, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0; c.globalAlpha = 0.45; c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(b.x, b.y, hr * 0.45, 0, Math.PI * 2); c.fill();
    c.restore();
  });
  // Błyski wystrzałów i zamachy broni białej (styl zależny od broni)
  V2C.flashes.forEach((f) => {
    if (!f.melee || f.wait > 0) return;
    const p = Math.min(1, 1 - f.t / f.dur);
    const ox = f.x, oy = f.y;
    const ip = (V2D.R || 14) * 1.15; // krawędź postaci (promień figury)
    const col = f.col || "226,232,240";
    c.save();
    c.lineCap = "round";
    if(f.reverse){c.translate(ox,oy);c.rotate(2*f.a);c.scale(1,-1);c.translate(-ox,-oy)}
    c.fillStyle="rgba("+col+","+.12*(1-p)+")";
    c.beginPath();c.moveTo(ox,oy);c.arc(ox,oy,ip+f.reach,f.a-f.arc/2,f.a+f.arc/2);c.closePath();c.fill();
    if (f.style === "jab") {
      // pięść: szare przedramię i zaciśniona pięść z kłykciami
      const ext = f.reach * (0.3 + 0.7 * Math.sin(p * Math.PI));
      const x0 = ox + Math.cos(f.a) * ip, y0 = oy + Math.sin(f.a) * ip;
      const fx1 = ox + Math.cos(f.a) * (ip + ext), fy1 = oy + Math.sin(f.a) * (ip + ext);
      c.strokeStyle = `rgba(107,114,128,${0.9 * (1 - p * 0.5)})`;
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(fx1, fy1); c.stroke();
      c.globalAlpha = 1 - p * 0.4;
      c.fillStyle = `rgb(${col})`; c.strokeStyle = "#374151"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(fx1, fy1, 6.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = "#4b5563"; c.lineWidth = 1;
      const pa = f.a + Math.PI / 2;
      for (let k = -1; k <= 1; k++) { // kłykcie
        const kx = fx1 + Math.cos(f.a) * 3 + Math.cos(pa) * k * 2.8, ky = fy1 + Math.sin(f.a) * 3 + Math.sin(pa) * k * 2.8;
        c.beginPath(); c.arc(kx, ky, 1, 0, Math.PI * 2); c.stroke();
      }
    } else if (f.style === "stab") {
      // dźgnięcie: ostrze wyrzuca się w kierunku ataku i wraca
      const ext = f.reach * (0.25 + 0.75 * Math.sin(p * Math.PI));
      const x0 = ox + Math.cos(f.a) * ip, y0 = oy + Math.sin(f.a) * ip;
      const x1 = ox + Math.cos(f.a) * (ip + ext), y1 = oy + Math.sin(f.a) * (ip + ext);
      c.strokeStyle = `rgba(${col},${0.9 * (1 - p * 0.5)})`;
      c.lineWidth = f.style === "jab" ? 4 : 2.5;
      c.shadowColor = `rgb(${col})`; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.shadowBlur = 0;
      c.fillStyle = `rgba(${col},${0.6 * (1 - p)})`;
      c.beginPath(); c.arc(x1, y1, f.style === "jab" ? 4 : 3, 0, Math.PI * 2); c.fill();
    } else if (f.style === "chop") {
      // uderzenie z góry: wąski, szybki łuk o większym zasięgu, ciemniejsza smuga
      const sweepA = f.a - f.arc / 2 + f.arc * p;
      c.strokeStyle = `rgba(${col},${0.225 * (1 - p)})`;
      c.lineWidth = 14;
      c.beginPath(); c.arc(ox, oy, ip + f.reach, sweepA - f.arc * 0.35, sweepA); c.stroke();
      c.strokeStyle = `rgba(${col},${0.7125 * (1 - p * 0.5)})`;
      c.lineWidth = 4;
      c.shadowColor = `rgb(${col})`; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(ox + Math.cos(sweepA) * ip, oy + Math.sin(sweepA) * ip);
      c.lineTo(ox + Math.cos(sweepA) * (ip + f.reach), oy + Math.sin(sweepA) * (ip + f.reach)); c.stroke();
    } else {
      // zamach poziomy: szeroki łuk
      const sweepA = f.a - f.arc / 2 + f.arc * p;
      c.strokeStyle = `rgba(${col},${0.2625 * (1 - p)})`;
      c.lineWidth = 10;
      c.beginPath(); c.arc(ox, oy, ip + f.reach, sweepA - f.arc * 0.4, sweepA); c.stroke();
      c.strokeStyle = `rgba(${col},${0.675 * (1 - p * 0.6)})`;
      c.lineWidth = 3;
      c.shadowColor = `rgb(${col})`; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(ox + Math.cos(sweepA) * ip, oy + Math.sin(sweepA) * ip);
      c.lineTo(ox + Math.cos(sweepA) * (ip + f.reach), oy + Math.sin(sweepA) * (ip + f.reach)); c.stroke();
    }
    c.restore();
  });
  // Efekty: iskry, pierścienie, światła, liczby obrażeń
  V2C.fx.forEach((f) => {
    const a = Math.max(0, f.life / f.max);
    if (f.k === "p") {
      c.save(); c.globalAlpha = a; c.fillStyle = f.color;
      c.fillRect(f.x, f.y, f.size, f.size); c.restore();
    } else if (f.k === "r") {
      const rr = f.r * (1.2 - a);
      c.save(); c.globalAlpha = a; c.strokeStyle = f.color; c.lineWidth = 2;
      c.beginPath(); c.arc(f.x, f.y, rr, 0, Math.PI * 2); c.stroke(); c.restore();
    } else if (f.k === "l") {
      const rr = f.r * (1.2 - a * 0.6);
      const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
      g.addColorStop(0, `rgba(${f.color},${0.7 * a})`);
      g.addColorStop(1, `rgba(${f.color},0)`);
      c.save(); c.fillStyle = g;
      c.beginPath(); c.arc(f.x, f.y, rr, 0, Math.PI * 2); c.fill(); c.restore();
    } else if (f.k === "n") {
      c.save(); c.globalAlpha = a; c.fillStyle = f.color;
      c.font = f.big ? "bold 13.2px monospace" : "bold 12px monospace"; c.textAlign = "center";
      c.fillText(f.text, f.x, f.y); c.restore();
    }
  });

}
// Kursor śledzony na całym oknie (także poza planszą), żeby postać zawsze patrzyła za myszką
let v2dMouseBound = false;
function v2dBindMouse() {
  if (v2dMouseBound) return;
  v2dMouseBound = true;
  window.addEventListener("mousemove", (ev) => {
    const cv = V2D.canvas;
    if (!cv || !cv.isConnected) return;
    const r = cv.getBoundingClientRect();
    const s = Math.min(r.width / V2D.W, r.height / V2D.H) || 1;
    const ox = (r.width - V2D.W * s) / 2, oy = (r.height - V2D.H * s) / 2;
    V2C.mouse = { x: (ev.clientX - r.left - ox) / s, y: (ev.clientY - r.top - oy) / s };
  });
}
// Wejście na canvas: mysz celuje, LPM strzela (tryb Mysz)
function v2dBindCanvas(cv) {
  cv.addEventListener("pointerenter",()=>V2C.overUI26=false);
  cv.addEventListener("pointerleave",()=>V2C.overUI26=true);
  const pos = (ev) => {
    const r = cv.getBoundingClientRect();
    const s = Math.min(r.width / V2D.W, r.height / V2D.H);
    const ox = (r.width - V2D.W * s) / 2, oy = (r.height - V2D.H * s) / 2;
    return { x: (ev.clientX - r.left - ox) / s, y: (ev.clientY - r.top - oy) / s };
  };
  v2dBindMouse();
  // Przyciski działają w całym obszarze gry (także nad nakładkami HUD), o ile kliknięcie jest nad kanwą
  window.addEventListener("mousedown", (ev) => {
    if(ev.target.closest?.("#minimap,dialog,#telemetry25,.peek-tab"))return;
    if (typeof raidPaused !== "undefined" && raidPaused) return; // pauza: bez strzałów i ataków
    if (!is2DActive() || !cv || raid.terminal) return;
    if (getAimMode() !== "mouse" && ev.button !== 2) return; // PPM (zwarcie) działa też przy auto-celowaniu
    const rr = cv.getBoundingClientRect();
    if (ev.clientX < rr.left || ev.clientX > rr.right || ev.clientY < rr.top || ev.clientY > rr.bottom) return;
    // Klik w oknach UI (Ziemia, akcje, przyciski, pola) nie strzela
    if (ev.target && ev.target.closest && ev.target.closest(".v2l-win, .raid-right, #ground-panel, #actions, #test-panel, #bag-panel, #equipment-slots-panel, button, input, select, textarea, label")) return;
    if (ev.button === 2) ev.preventDefault();
    V2C.mouse = pos(ev);
    // LPM (jak Spacja): strzał z broni dystansowej; bez broni dystansowej – zamach wręcz
    // PPM: zawsze atak wręcz (przytrzymany, z cooldownem)
    if (ev.button === 0) { if (v2cHasRanged()) { V2C.held = true; V2C.queued = true; } else {V2C.tap=.16;V2C.mHeld=true;} return; }
    if (ev.button === 2) { V2C.tap=.16; V2C.mHeld = true; return; }
  });
}

function v2cRelease() {
  const held=V2C.held;
  V2C.held = false;
  const { spec } = v2cSpec();
  if (spec.charge&&held) V2C.queued = true;
}

window.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || e.target.tagName === "INPUT" || !is2DActive() || qteActive || raid.terminal || (typeof raidPaused !== "undefined" && raidPaused)) return;
  e.preventDefault();
  if (e.repeat) return;
  V2C.held = true;
  V2C.queued = true;
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") v2cRelease();
});
window.addEventListener("mouseup", (ev) => {
  if (ev.button === 0) V2C.mHeld = false;
  if (ev.button === 2) V2C.mHeld = false;
  if (ev.button === 0 && getAimMode() === "mouse") v2cRelease();
});
function v2cHasRanged() { return !!getActiveWeaponObject()?.ammo; }
document.addEventListener("DOMContentLoaded", refreshAimModeButton);

// === Wezwanie Głosu Szumu: sekwencja klawiszy "lkop" podczas rajdu w Posterunku Chóru (2D) ===
const V2C_GLOS_ROOM = "hall"; // Sala Zebrań Chóru – pomieszczenie bossa Chóru Szumu
const V2C_GLOS_SEQ = "lkop";
// Miejsce bossa: w sali, ale w zasięgu kadru od gracza (nie na odległym środku pokoju)
function v2dGlosSpot() {
  const W = V2D.RW, H = V2D.RH;
  const cx = W / 2, cy = H / 2;
  let dx = cx - V2D.x, dy = cy - V2D.y;
  const d = Math.hypot(dx, dy) || 1;
  const dist = Math.min(d, 190); // 190 px od gracza: w kadrze 720x420 (połowa: 360x210)
  const x = Math.min(W - 70, Math.max(70, V2D.x + dx / d * dist));
  const y = Math.min(H - 70, Math.max(70, V2D.y + dy / d * dist));
  return { x, y };
}
function v2dMakeGlos() {
  const ed = ENEMIES.choir_glos;
  let k = 1; try { k = Number(diffMultFor(MAP.tier != null ? MAP.tier : 1)) || 1; } catch (e) { k = 1; }
  const hp = v2dBossHp("choir_glos"); // HP bossa zależy od poziomu gracza
  return {
    boss: true, r: 26, warden: false, variant: false, shield: 0, shieldMax: 0, smokeT: 1,
    id: "choir_glos", name: ed.name, x: V2D.RW / 2, y: V2D.RH / 2, placeNear: true, hp, maxHp: hp,
    dmg: v2dScaleDmg(Array.isArray(ed.dmg) ? ed.dmg.map((v) => Math.round(v * k)) : ed.dmg),
    acc: ed.acc || 0.8, behaviour: "boss", mech: { ...(V2C_MECH.choir_glos || {}) },
    aware: true, spotted: false, human: ed.strain === "human", cool: 0.4 + Math.random(), attack: 0,
    dir: 1, travel: 0, alive: true,
  };
}
function v2dSummonGlos() {
  if (getViewMode() !== "2d" || typeof raid === "undefined" || !raid || raid.over) return;
  const mapKey = (typeof params !== "undefined" && params.get("map")) || "";
  if (mapKey !== "tau_e_colony") return;
  if (raid.glosKilled) { log("[ECHO] Głos Szumu już nie żyje.", "tip"); return; }
  if (raid.glosSummoned && (V2C.rooms[V2C_GLOS_ROOM] || {enemies: []}).enemies.some((e) => e.boss && e.alive)) {
    log("[ECHO] Głos Szumu już jest w Sali Zebrań.", "tip"); return;
  }
  raid.glosSummoned = true; // stan rajdu (zapisywany w snapshot): działa też po odświeżeniu strony
  // Sala mogła zostać oznaczona jako wyczyszczona (raid.cleared) – wezwany boss ma ją odblokować
  if (raid.cleared) raid.cleared[V2C_GLOS_ROOM] = false;
  const room = V2C.rooms[V2C_GLOS_ROOM];
  if (room) {
    if (!room.enemies.some((e) => e.boss && e.alive)) { room.enemies.push(v2dMakeGlos()); room.cleared = false; }
  } else if (raid.node === V2C_GLOS_ROOM) {
    // gracz już stoi w sali, a jej pokój nie został zbudowany (np. po wznowieniu rajdu): budujemy go teraz
    const en = MAP.nodes[V2C_GLOS_ROOM] && MAP.nodes[V2C_GLOS_ROOM].enemy;
    if (en) v2dTryLive(en.id);
    else { V2C.rooms[V2C_GLOS_ROOM] = { enemies: [v2dMakeGlos()], cleared: false }; }
  }
  log("[ECHO] Coś wzywa Głos Szumu. Sala Zebrań Chóru.", "danger");
}

// === Prawy przycisk myszy w rajdzie (2D): zamiast menu przeglądarki – atak wręcz (nawet z bronią palną) ===
window.addEventListener("contextmenu", (e) => {
  if (typeof raid !== "undefined" && raid && !raid.over && getViewMode() === "2d") e.preventDefault();
});
// Podpowiedź sterowania w prawym dolnym rogu (mała, szara)
function v2cControlHint(c, W, H) {
  if (typeof raid === "undefined" || !raid || raid.over || getViewMode() !== "2d") return;
  c.save();
  c.font="600 12px sans-serif";c.textAlign="right";
  c.fillStyle="#09121cd4";c.fillRect(W-115,H-29,109,23);
  c.fillStyle="#b4cbd7";c.fillText("B · Sterowanie",W-14,H-13);
  if(R8.keys20){
    const rows=[
      ["WASD    Ruch     ·     E    Drzwi"],
      ["LPM    Atak     ·     PPM    Wręcz"],
      ["C    Celowanie     ·     F    Latarka"],
      ["X    Przeszukaj / zamknij"],
      ["Shift+R    Zabierz wszystko"],
      ["H    Leczenie     ·     Z    Przerwij"],
      ["Shift+H    Pomóż rannemu"],
      ["J    Dziennik     ·     T    Przy panelu"],
      ["G    Dźwignia     ·     M    Wydobycie"],
      ["Zwykłe","#eff8ff"],["Leczenie","#58ef9c"],["Broń, amunicja, ochrona","#ff6469"],["Sejf, skrytka, zrzut lub rzadki łup","#ffd35b"],["Cel fabularny","#ff70ce"]
    ];
    const step=Math.min(21,(H-55)/rows.length),width=Math.min(W-16,280);
    c.translate((W-width)/2,(H-rows.length*step)/2);
    c.fillStyle="#05101af2";c.fillRect(0,-5,width,rows.length*step+12);
    c.textAlign="left";c.font="600 "+Math.min(13,step*.82)+"px sans-serif";
    rows.forEach(([text,col],i)=>{
      const y=(i+.8)*step;
      if(col){
        c.strokeStyle=col;c.lineWidth=2;c.strokeRect(14,y-9,11,9);
        if(i===rows.length-1){c.strokeStyle="#56bbff";c.strokeRect(20,y-9,6,9)}
      }
      c.fillStyle="#deedf1";c.fillText(text,col?36:14,y,width-42);
    });
  }
  c.restore();

}

// Orbit: 2 pociski krążą wokół gracza przez 3 s; wróg dotknięty dostaje obrażenia i odrzut
function v2cOrbsTick(dt, room) {
  if (!V2C.orbs || !V2C.orbs.length) return;
  const R0 = V2D.R * 4.8; // orbita 2x dalej niż wcześniej
  V2C.orbs = V2C.orbs.filter((o) => (o.t -= dt) > 0);
  V2C.orbs.forEach((o) => {
    o.age = (o.age || 0) + dt;
    const e = Math.min(1, o.age / 0.35); // animacja pojawiania: wyrasta z gracza
    o.sc = e * (1 - Math.max(0, (o.age - 2.1) / 0.4)); // zanika pod koniec
    o.ang += 3.5 * dt;
    const R = R0 * (0.2 + 0.8 * e);
    o.x = V2D.x + Math.cos(o.ang) * R; o.y = V2D.y + Math.sin(o.ang) * R;
    for (const [en, cd] of o.cd) o.cd.set(en, cd - dt);
    room.enemies.forEach((en) => {
      if (o.t <= 0 || !en.alive || (o.cd.get(en) || 0) > 0) return;
      if (Math.hypot(en.x - o.x, en.y - o.y) >= (en.r || 14) + 7) return;
      o.cd.set(en, 0.6);
      v2cApplyHit(en, o.dmg, o.crit);
      const d = Math.hypot(en.x - o.x, en.y - o.y) || 1;
      const nx = (en.x - o.x) / d * 16, ny = (en.y - o.y) / d * 16;
      if (!v2dBlocked(en.x + nx, en.y + ny)) { en.x += nx; en.y += ny; }
      fxSpark(o.x, o.y, "#67e8f9", 5);
      o.t = 0; // pocisk znika po trafieniu
    });
  });
}

function v2cDrawOrbs(c) {
  if (!V2C.orbs || !V2C.orbs.length) return;
  V2C.orbs.forEach((o) => {
    const k = Math.max(0, o.sc ?? 1);
    c.save();
    c.globalAlpha = Math.min(1, k * 1.5);
    c.shadowColor = "#67e8f9"; c.shadowBlur = 12;
    c.fillStyle = "#67e8f9"; c.beginPath(); c.arc(o.x, o.y, 6 * k, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e0f7ff"; c.beginPath(); c.arc(o.x, o.y, 2.5 * k, 0, Math.PI * 2); c.fill();
    c.restore();
  });
}

// Manekin testowy: panel obok z ostatnim atakiem, sumą z 4 s i DPS
function v2cDrawDummy(c) {
  const room = typeof V2C !== "undefined" && raid ? V2C.rooms[raid.node] : null;
  if (!room) return;
  const now = performance.now() / 1000;
  room.enemies.forEach((en) => {
    if (!en.dummy) return;
    if (en.homeX !== undefined) { en.x = en.homeX; en.y = en.homeY; }
    const last4 = (en.hits || []).filter((h) => now - h.t <= 4).reduce((a, h) => a + h.dmg, 0);
    const lines = [`Ostatni atak: ${en.lastDmg || 0} dmg`, `Ostatnie 4 sekundy: ${last4} dmg`, `DPS: ${(last4 / 4).toFixed(1)}`];
    const x = en.x + en.r + 26, y0 = en.y - 22;
    c.save();
    c.font = "bold 12px monospace"; c.textAlign = "left";
    c.fillStyle = "rgba(8,12,24,0.75)"; c.fillRect(x - 6, y0 - 14, 200, lines.length * 16 + 6);
    c.fillStyle = "#e2e8f0"; lines.forEach((t, i) => c.fillText(t, x, y0 + i * 16));
    c.restore();
  });
}

// QoL (1.99.36): panel z amunicją, czasem efektów, ostrzeżeniami; zasięg broni przy celowaniu; czerwony puls przy niskim HP
function v2qolEnsure() {
  if (!document.getElementById("qol-style")) {
  const st = document.createElement("style"); st.id = "qol-style";
  st.textContent = "#qol-hud{position:absolute;right:8px;top:8px;z-index:5;display:flex;flex-direction:column;gap:4px;pointer-events:none;font:bold 12px monospace;text-align:right}#qol-hud div{background:rgba(8,12,24,0.75);color:#e2e8f0;padding:3px 8px;border-radius:4px;border:1px solid rgba(103,232,249,0.25)}#qol-hud .sub{background:none;border:none;padding:0 2px;font:10px monospace;opacity:.5;color:#cbd5e1}#qol-hud .warn{color:#fbbf24;border-color:#fbbf24}#qol-hud .bad{color:#f87171;border-color:#f87171}#qol-lowhp{position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;box-shadow:inset 0 0 120px rgba(220,38,38,0.7);transition:opacity .3s}#qol-lowhp.on{opacity:1;animation:qolPulse 1.1s ease-in-out infinite}@keyframes qolPulse{0%,100%{opacity:.35}50%{opacity:1}}";
  document.head.appendChild(st);
  }
  if (!document.getElementById("qol-hud")) { const p = document.createElement("div"); p.id = "qol-hud"; document.body.appendChild(p); }
  if (!document.getElementById("qol-lowhp")) { const v = document.createElement("div"); v.id = "qol-lowhp"; document.body.appendChild(v); }
  // panel żyje w obszarze planszy 2D (nie na prawym panelu plecaka)
  const host = V2D.canvas && V2D.canvas.parentNode;
  const p = document.getElementById("qol-hud");
  if (host && p.parentNode !== host) { if (getComputedStyle(host).position === "static") host.style.position = "relative"; host.appendChild(p); }
}
function v2qolUpdate() {
  if (!raid || raid.over || getViewMode() !== "2d") return;
  v2qolEnsure();
  const lines = [];
  // czasy efektów trafiają do sekcji „EFEKTY & RANY” w panelu anatomii
  v2qolEffectRows();
  const used = usedCells(raid.bag), cap = raid.bag.w * raid.bag.h;
  if (cap && used / cap >= 0.95) lines.push(`<div class="warn">PLECAK PRAWIE PEŁNY (${used}/${cap})</div>`);
  // Czas rajdu i wrogowie pozostali w pokoju (małym drukiem)
  if (raid.qolStart === undefined) raid.qolStart = performance.now();
  const sec = Math.floor((performance.now() - raid.qolStart) / 1000);
  const room = V2C.rooms[raid.node];
  const left = room ? room.enemies.filter((e) => e.alive && !e.dummy).length : 0;
  lines.unshift(`<div class="sub">czas ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")} · wrogów ${left}</div>`);
  const html = lines.join("");
  const p = document.getElementById("qol-hud");
  if (p.dataset.sig !== html) { p.dataset.sig = html; p.innerHTML = html; }
  const low = raid.hp < raidMaxHp() * 0.3;
  document.getElementById("qol-lowhp").classList.toggle("on", low);
}
// Wiersze czasu efektów walki w sekcji „EFEKTY & RANY:” (odświeżane co klatkę HUD)
function v2qolEffectRows() {
  const anat = document.getElementById("anatomy-panel");
  if (!anat) return;
  const label = [...anat.querySelectorAll("div")].find((d) => d.textContent.trim() === "EFEKTY & RANY:");
  if (!label) return;
  const box = label.parentElement;
  box.querySelectorAll(".qol-timer").forEach((n) => n.remove());
  const timers = [["Spowolnienie", V2D.slowT], ["Spaczenie", V2D.spaczT], ["Spowolnienie ruchu", V2D.ringSlowT]];
  timers.forEach(([name, t]) => {
    if (!((t || 0) > 0.06)) return;
    const row = document.createElement("div");
    row.className = "qol-timer";
    row.style.cssText = "font-size:0.72rem; margin-bottom:4px; padding:3px 6px; background:rgba(15,23,42,0.8); border-left:3px solid #67e8f9; border-radius:2px;";
    row.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:#67e8f9;">${name}</strong><span style="color:#4ade80; font-size:0.68rem;">${t.toFixed(1)} s</span></div>`;
    box.appendChild(row);
  });
}
// Zasięg broni palnej: przerywany okrąg wokół postaci (rysowany w świecie)
function v2qolDrawRange(c) {
  if (!raid || raid.over) return;
  const { w, spec } = v2cSpec();
  if (!w || !w.ammo || spec.melee) return;
  const r = v2cRangeOf(spec);
  c.save();
  c.setLineDash([5, 6]); c.strokeStyle = "rgba(103,232,249,0.22)"; c.lineWidth = 1;
  c.beginPath(); c.arc(V2D.x, V2D.y, r, 0, Math.PI * 2); c.stroke();
  c.restore();
}

// v.1.99.102: mnożnik obrażeń wg poziomu ulepszenia; ø (zniszczona) -10%
function upDmgMul(up) { return up === "x" ? 0.9 : up === 1 ? 1.1 : up === 2 ? 1.15 : up === 3 ? 1.2 : 1; }
// Poziom ulepszenia aktywnej broni z wyposażenia (zapisany w slocie)
function upOfWeapon(w) {
  const e = save && save.equipped; if (!e || !w) return null;
  if(w===ITEMS[e[armActiveSlot()]])return e[armActiveSlot()+"Up"]??null;
  if (w === ITEMS[e.melee]) return e.meleeUp ?? null;
  if (w === ITEMS[e.ranged]) return e.rangedUp ?? null;
  if (w === ITEMS[e.ranged2]) return e.ranged2Up ?? null;
  return null;
}

// 1.106.7 — dźwięk przestrzenny i sprzężenie celownika z rozrzutem
const gunFX = { steady:0, delay:0, mark:0, color:"", muted:false };
try { gunFX.muted = localStorage.getItem("raidSilent") === "1"; } catch {}
function gunAudioStart() {
  if (gunFX.muted || !window.AudioContext) return;
  try {
    if (!gunFX.ctx) {
      const a = new AudioContext();
      const out = a.createDynamicsCompressor();
      out.connect(a.destination);
      const noise = a.createBuffer(1, Math.ceil(a.sampleRate * .5), a.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      Object.assign(gunFX,{ctx:a,out,noise});
    }
    if (gunFX.ctx.state==="suspended") gunFX.ctx.resume().catch(()=>{});
  } catch { gunFX.muted=true; }
}
window.addEventListener("pointerdown",gunAudioStart);
window.addEventListener("keydown",gunAudioStart);
function gunSound(freq, length, volume, x, noise=0,ambient=false) {
  volume*=ambient?R8.ambient:R8.fx;if(!volume||!Number.isFinite(x))return;
  const {ctx:a,out,muted}=gunFX;
  if (!a || muted || a.state!=="running") return;
  const t=a.currentTime, pan=a.createStereoPanner();
  pan.pan.value=Math.max(-1,Math.min(1,(x-V2D.x)/330));
  pan.connect(out);
  function envelope(src, level, duration) {
    const g=a.createGain();
    g.gain.setValueAtTime(level,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    src.connect(g).connect(pan);
  }
  const tone=a.createOscillator();
  tone.frequency.setValueAtTime(freq,t);
  tone.frequency.exponentialRampToValueAtTime(freq*.34,t+length*.55);
  envelope(tone,volume,length);
  tone.start(t); tone.stop(t+length);
  if (noise) {
    const n=a.createBufferSource(), f=a.createBiquadFilter();
    n.buffer=gunFX.noise;
    f.frequency.value=noise;
    n.connect(f);
    envelope(f,volume*2,length*.8);
    n.start(t); n.stop(t+length);
  }
}
function gunSpread(spec,w) {
  if (spec.melee) return 0;
  const price=Math.min(1,Math.max(.35,1-(w.value||0)/2000));
  const moving=Math.hypot(V2D.vx||0,V2D.vy||0)>8;
  const base=(spec.spread||0)+(spec.pellets ? .2 : .6)*price;
  const accuracy=(w.acc||.8)*((st&&st.rangedAcc)||1)+(save.globalBuffs?.nebula > 0 ? .12 : 0);
  const sight=raidMods().sight;
  const optic=((sight==="dot"&&moving)||(sight==="scope"&&R8.aim)) ? .7 : 1;
  return optic*(R8.aim?.56:1)*(base*(1-.7*gunFX.steady)+V2C.recoil)*(moving?1.65:1)*.8/Math.max(.1,accuracy);
}
function gunImpact(en,crit,shield=false) {
  const kill=!shield && en.hp<=0;
  gunFX.mark=kill ? .25 : .14;
  gunFX.color=kill?"#ff5252":shield?"#60eaff":crit?"#ffc14b":"#fff";
  if (kill || !(gunFX.lock>0)) {
    gunSound(kill?460:shield?1480:crit?960:690,kill ? .2 : .08,.065,en.x,1900);
    gunFX.lock=.045;
  }
  if (!shield && !en.boss && !en.dummy && !kill && !(en.evadeCD>0)) {
    en.evade=.38; en.evadeCD=1.6;
    en.side=Math.random()<.5?-1:1;
  }
}
function gunSight(c) {
  const ui=!!(raid?.terminal || raidPaused || qteActive || raid?.over);
  V2D.canvas?.classList?.toggle("ui26",ui);
  if(ui || V2C.overUI26)return;
  if (!is2DActive()) return;
  const mouse=getAimMode()==="mouse" && V2C.mouse;
  if(!mouse && V2D.face){
    c.save();c.fillStyle="#dcf7ff";c.beginPath();
    c.arc(V2D.x+V2D.face.x*36,V2D.y+V2D.face.y*36,2,0,Math.PI*2);c.fill();c.restore();
  }
  if (!mouse && !gunFX.mark) return;
  const x=mouse?mouse.x+(V2D.camX||0):V2D.x;
  const y=mouse?mouse.y+(V2D.camY||0):V2D.y-26;
  c.save(); c.translate(x,y);
  c.shadowColor="#020617"; c.shadowBlur=3;
  if (mouse) {
    const {w,spec}=v2cSpec();
    const gap=4+Math.min(32,Math.hypot(x-V2D.x,y-V2D.y)*Math.tan(Math.min(40,gunSpread(spec,w))*Math.PI/180));
    const far=w.ammo&&Math.hypot(x-V2D.x,y-V2D.y)>v2cRangeOf(spec);
    c.fillStyle=far?"#ff935b":gunFX.steady>.95?"#80ffdb":"#f8fafc";
    if(far){c.font="bold 11px monospace";c.textAlign="center";c.fillText("POZA ZASIĘGIEM",0,gap+22)}
    if(spec.charge&&V2C.held){
      c.strokeStyle=V2C.charge>=1?"#6effc5":"#e8b866";c.lineWidth=2;
      c.beginPath();c.arc(0,0,gap+11,-Math.PI/2,Math.PI*(2*V2C.charge-.5));c.stroke();
    }
    if(w.ammo&&raidMods().sight==="dot")c.fillRect(-2,-2,4,4);
    c.fillRect(-1,-1,2,2);
    for(let i=0;i<4;i++){c.fillRect(gap,-1,7,2);c.rotate(Math.PI/2);}
  }
  if (gunFX.mark>0) {
    c.rotate(Math.PI/4); c.fillStyle=gunFX.color;
    c.globalAlpha=Math.min(1,gunFX.mark*16);
    for(let i=0;i<4;i++){c.fillRect(4,-1,6+gunFX.mark*20,2);c.rotate(Math.PI/2);}
  }
  c.restore();
}

function bossModel21(c,e,bob,k){
 const t=performance.now()/1000,pi=Math.PI,glow=e.open21>0?"#71ffbf":e.invuln?"#fff":e.warden?"#67e8f9":e.id==="choir_glos"?"#efb3ff":"#ff9348";
 if(e.warden)v2cDrawWarden(c,e,bob,k);
 c.save();c.translate(e.x,e.y+bob);c.globalAlpha=k*(e.fadeA??1);c.lineJoin="round";
 function plate(color,points,edge="#09121d"){
   c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=1.6;c.stroke();
 }
 function arc(r,a,b,color,width){c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 if(e.warden){
   c.save();c.rotate(t*.65);
   for(let i=0;i<4;i++){c.rotate(pi/2);arc(33,0,1.08,"#122938",6);arc(33,0,1.08,glow,2);c.fillStyle=glow;c.fillRect(29,-2,8,4)}
   c.restore();
 }else if(e.id==="choir_glos"){
   for(let i=-3;i<=3;i++){
     const x=i*7,y=28-2*Math.abs(i)+4*Math.sin(t*3+i);
     plate(i%2?"#552866":"#341949",[[0,-19],[x-8,6],[x*1.45,y],[x+5,9]],"#935192");
   }
   arc(24,pi,2*pi,glow,2);
   for(let i=-3;i<=3;i++){c.save();c.rotate(i*.39);c.fillStyle=glow;c.fillRect(-1,-33,-2,6+Math.sin(t*5+i)*2);c.restore()}
   plate("#171224",[[-16,3],[-13,-16],[0,-24],[13,-16],[16,3],[0,17]]);
   plate("#f2dfcf",[[-10,-9],[0,-5],[10,-9],[7,2],[0,12],[-7,2]]);
   c.fillStyle="#3d203e";c.fillRect(-8,-4,16,3);c.fillRect(-2,1,4,7);
 }else{
   c.save();c.rotate(Math.atan2(V2D.y-e.y,V2D.x-e.x)+pi/2);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);
     if(e.miniBoss){
       plate("#526170",[[8,-18],[24,-15],[30,4],[22,19],[9,12]]);
       c.fillStyle="#edb852";for(let i=0;i<3;i++)c.fillRect(17,-9+i*5,9,2);
       arc(31,-.85,.85,"#78ddff",e.shield?3:.6);
     }else{
       for(let i=0;i<3;i++){
         c.save();c.rotate(i*.81-.8+.08*Math.sin(t*5+i));
         plate("#492933",[[5,-9],[29,-6],[37,8],[25,1],[9,8]],"#b65c39");c.restore()
       }
       plate("#30232b",[[0,-22],[16,-15],[21,4],[5,26],[0,18]],"#be673f");
       plate("#ffe0ae",[[4,-12],[14,-20],[6,-32],[8,-21]]);
     }
     c.restore();
   }
   plate(e.miniBoss?"#293f51":"#211826",[[-12,-14],[0,-21],[12,-14],[9,12],[0,19],[-9,12]]);
   c.fillStyle=glow;
   if(e.miniBoss)c.fillRect(-9,-12,18,5);
   else for(let i=-2;i<=2;i++){const w=7-Math.abs(i)*2;c.fillRect(-w,i*6,w*2,3)}
   c.restore();
 }
 const tele=e.tele;
 if(tele||e.open21>0||e.miniBoss){
   const ratio=tele?1-tele.t/(tele.total||1):e.open21>0?e.open21/(e.miniBoss?1.6:1):1-(e.regenT??6)/6;
   arc(39,-pi/2,-pi/2+2*pi*Math.max(.001,ratio),tele?"#ff9864":e.open21>0?glow:"#7dd3fc",2.5);
   const label=tele?({charge:"SZARŻA",return:"NAWRÓT",dash:"SPRINT",fan:"WACHLARZ",spiral:"SPIRALA",volley:"3 SALWY"}[tele.kind]||"FALA ×"+(tele.kind[4]||1)):e.open21>0?"+25% OBRAŻEŃ":"TARCZA "+Math.ceil(e.regenT??6)+" s";
   c.textAlign="center";c.font="bold 11px sans-serif";c.fillStyle="#08101ee8";c.fillRect(-52,-60,104,16);c.fillStyle="#fff";c.fillText(label,0,-48);
 }
 c.restore();
}

function impact26(raw, melee=false){
 const hit=mitigate26(raw,melee), blocked=raw-hit;
 if(blocked>0&&!raid.testGod)fxNum(V2D.x,V2D.y-39,"Blok "+blocked,"#76deff");
 return hit;
}

// [częstotliwość, sekundy, poziom, filtr szumu, opóźnienie ms]
const cues47={
 open:[[680,.09,.028,0,0],[1380,.07,.017,0,45]],
 close:[[490,.085,.023,0,0],[215,.08,.019,800,33]],
 latch:[[370,.045,.044,3600,0],[118,.16,.043,720,75]],
 fabric:[[46,.22,.016,4200,0],[64,.28,.014,2500,110]],
 glass:[[1900,.14,.018,0,0],[2670,.13,.012,0,78]],
 metal:[[780,.075,.026,5200,0],[225,.18,.04,1400,62],[540,.11,.015,0,121]],
 wood:[[130,.095,.044,840,0],[184,.14,.03,590,98]],
 electric:[[1580,.04,.019,0,0],[1180,.04,.021,0,56],[280,.22,.017,2700,80]],
 unlock:[[860,.095,.028,0,0],[115,.13,.043,1750,83]],
 empty:[[120,.08,.032,380,0],[118,.07,.02,380,96]],
 pack:[[200,.095,.027,3800,0],[320,.13,.02,5100,44],[94,.15,.035,900,130]],
 heal:[[109,.3,.014,5900,0],[290,.18,.018,2800,170],[126,.07,.036,1600,370]],
 attach:[[161,.105,.04,2500,0],[585,.08,.02,0,68],[1140,.12,.021,0,148]],
 success:[[740,.085,.025,0,0],[1480,.19,.021,0,90]],
 cancel:[[320,.14,.026,0,0],[142,.17,.028,820,84]],
 shove:[[64,.25,.04,510,0],[99,.13,.032,1200,48]],
 slide:[[83,.26,.034,1300,0],[46,.33,.041,460,60],[157,.08,.026,2280,218]],
 seal:[[60,.48,.034,620,0],[215,.13,.033,4500,117],[96,.15,.039,1100,299]],
 on:[[1800,.035,.02,5600,0],[408,.085,.025,0,26]],
 off:[[700,.044,.026,3200,0],[146,.068,.024,800,44]],
 engine:[[62,.68,.054,900,0],[98,.45,.042,1500,124],[177,.54,.026,670,303]]
};
const lastCue47=new Map();
function fx47(name){
 const now=performance.now();
 if(!cues47[name]||now-(lastCue47.get(name)??-Infinity)<130)return;
 lastCue47.set(name,now);
 for(const [hz,len,gain,noise,ms] of cues47[name])
 setTimeout(()=>gunSound(hz,len,gain,V2D.x,noise),ms);
}
