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
  if(!shot51(w))gunSound(w.sound48?.[0]??hz,tail,.15,V2D.x,w.sound48?.[1]??filter);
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
      samples51.forEach((v,i)=>a.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer,b=>gunFX[i]=b,()=>{}));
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

function shot51(w){
 const id=v2cItemId(w);
 const i=id==='gun48_5'?2:/^rail_/.test(id)?1:w.category==='plasma'||w.ammo==='ammo_plasma'?0:-1;
 const a=gunFX.ctx;
 if(!gunFX[i]||!a||gunFX.muted||a.state!=='running')return false;
 const src=a.createBufferSource(),g=a.createGain();
 src.buffer=gunFX[i];g.gain.value=.34*R8.fx;
 src.connect(g);g.connect(gunFX.out);src.start();return true;
}
var samples51=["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+//1//X/+v/8//r/BAAKAAUACQASABAAEwAgACYAKAAxAC4AJwAmACkALAA5AEMATABTAFYAWQBgAF4AXQBZAFIAVgBdAFYAWABkAF0AWgBuAHcAbgBwAHwAgQB8AHMAdQB4AHYAfgCCAH0AfwB/AHgAegCAAHgAdwB+AH4AggCMAIsAiwCXAJwAmwCeAKAAmwCUAJAAkQCTAJcAnACdAJ4AogCjAKMApwCuALEAsQCyALYAuQC5ALoAvAC9AMAAxADFAMcAzQDQANMA1gDXANoA3wDiAOIA5ADnAOcA5QDmAOcA6ADpAOcA5ADkAOUA5wDnAOQA5gDvAPMA7gDuAPAA8ADwAO4A7ADpAOQA3gDaANoA4ADiAOEA4wDjAOAA4QDjAOIA5ADfANcA2QDYANEAzADOANIA0QDPANIA0wDQANMA2ADZANcA1wDWANYA1gDUANQA0gDOAMkAxwDGAMEAvQDAAMMAwQC/ALwAtgCxAK4AqQCkAKAAmwCUAI4AkgCLAIgAiwCKAIgAiQCKAIQAhwCIAIQAgwCCAH8AfQB7AHUAbwBrAGIAYgBcAFoAWwBVAFIAUABSAFIAUABNAEcAQQA3ADgAMQBAACEAJwD4/44AxgB+AJUAeQBvAF4AUAA/ADgANAAsACUAHQAgABoAFwAYABkAGAAbAB4AHQAcABgAFgAbABsAGQAZABQAEAAOABAADwAQABAADwAOAA0ADAAMAA0ADQANAAoABQAHAA0ADAAGAAYACgAMAAwADgASABYAFwAYABgAGAAYABkAGgAaABwAHwAfABoAHAAfABwAHwAjACYAKwAtACsAKwArACcAJAAiAB0AFwAVABMAFAAcACYAKAAnACwALgAqACkAKwApACMAIgAiACMAJgAnACYAJQAjACIAIQAhACUAJwAlACYAKgAoACUAHQAWABYAFwAQABIAHAAZABgAJQApACUAJAAoACsAJwAhACAAHwAdABwAHwAcABsAGwAYABcAGAAUAA8ADQAIAAQAAwAAAPv//v/+//j/7//y/+P/4v/a/9z/8P/H/8P/2f/g/+v/7v/v//D/7f/q/+j/5v/m/+j/6P/n/+j/6f/p/+f/5//l/+T/3//a/9X/0P/M/8n/x//H/8j/yP/G/8b/x//F/8H/wv/E/8D/vv/A/7//uv+2/7T/tv+1/7H/r/+w/7D/sf+y/7T/tf+2/7P/sP+w/7L/sf+w/7H/s/+x/7D/sf+x/7L/sP+w/7L/tf+y/6//sf+w/6z/qf+p/6j/p/+o/6n/q/+r/6r/q/+r/6v/rP+r/6r/qv+n/6b/p/+l/6P/pf+n/6f/pv+n/6b/pv+o/6n/qP+o/6j/pP+i/6T/pf+j/6b/p/+l/6f/qf+n/6r/rv+v/7P/tv+4/7j/uP+5/7v/u/+7/7z/uv+5/7n/uP+3/7n/uv+5/7r/u/+8/7//w//E/8H/wv/C/7//vf+9/77/vv/B/8P/xP/J/8r/x//H/8n/yP/H/8j/yf/I/8X/w//B/8H/wP/C/8X/x//E/8D/v/++/7z/vf+9/7v/uf+5/7z/vv++/7//xP/F/8T/xf/H/8j/yv/K/8b/xv/J/8n/xv/D/8L/v/+8/7f/tf+2/7H/sv+z/7L/sf+x/7D/rf+r/6j/pP+h/6P/pv+n/6n/q/+q/6v/rf+r/6z/qf+n/6j/rP+u/6z/rv+s/6z/rf+u/63/qf+p/6f/o/+g/5//oP+d/5z/l/+R/47/iP+D/3//ef95/3b/dv92/3P/XP9c/0X/kP/c/4j/LP9Y/xH/Bv/3/u/+/f72/gD/Av8C/w3/Gv8i/yT/J/8o/y7/Mf84/zn/Pf9E/0j/UP9Z/2L/Z/9p/27/b/9w/3T/cv9y/3L/dv91/3j/gf+G/4L/hv+L/4z/j/+T/5L/lP+Y/5v/nv+h/6T/pf+n/6j/p/+o/6r/rP+u/6//s/+3/7j/t/+6/73/v//B/8D/wP/A/8H/yP/M/87/0v/W/9v/3v/e/9//5v/r/+//9P/1//P/+P/9/wAAAgADAAIAAwADAAQACQANABIAFgAWABUAGQAdAB8AIQAlACkAKQApACoAKwAtAC8AMgA3AD0APwBAAEMAQwBAAEAAQgBBAEMARwBLAEwATQBOAFAATwBNAEwATABOAE4ATwBTAFgAWgBZAF0AYgBkAGUAZgBpAGwAbwBwAG8AcgBzAHAAcAB1AHQAcwB3AHgAdAByAHMAcQByAHYAdQByAHUAcwByAHUAdAB0AHUAeQB+AHQAawBuAGwAbwBuAG0AdQB0AHoAdQBzAHYAeQB1AHgAeAB4AHQAdQB2AHkAewB3AHsAgQCCAHwAegCCAIcAlACMAIQAfwB7AHQAcgBuAGsAagBoAGkAZgBhAF4AXABZAFoAWQBTAE0ATQBNAEoASABHAEUAQwBBAEAAPgA7ADsAPAA4ADUANAAyAC4ALAApACoAKgAoACgAJwAlACUAJwAmACUAJQAlACYAJQAjACQAIwAjACQAJQAlACMAIAAiACQAIQAjACUAIgAgACEAIgAiACMAHgAcACAAIgAeABwAHwAgAB0AHAAdAB4AHQAdAB4AHgAdAB0AHQAeACEAIwAjACQAJwAoACgAKgArACwAKgAmACMAJQAlACAAIgAnACQAIwArAC8ALAAsAC8AMQAvACsALAAsACsAKgApACkAKQArACsALgAyADEAMQAxADAAMQAxAC8ALQAuAC4ALAAqAC4ALgApACkAKgAmACYAKAAnACcAKAAoACgAKgApACcAKgArACsALAAsAC0ALQAsAC4ALwAvAC0ALwAvAC8ALwAtAC4AMAAwADIAMgAxADEAMgAzADIAMgA0ADUANAAzADUAMwAvADEAMgAyADEAMAAuAC0ALAAqACkAJwAiACIAHQAXABgAGQAXABcAGwAeAB8AHQAeAB8AHQAcABoAGgAZABUAFQAXABcAFAATABAADgANAA0ACgAKAAsADAAMAA0ADAAMAAYAAgD7//X/8f/8//r/6f/2//v/+//8//3/BgD+////+v/x//D/8P/q/+n/6f/o/+T/5P/k/93/3f/b/9X/1f/V/8//z//S/9b/2v/b/97/4P/e/93/3P/c/9z/3v/f/+D/5P/m/+f/6//u/+7/7//x//H/8P/v/+//7//v//D/7//u//D/8v/z//f/+//6//v////9//r/+f/4//n/+v/9/wAABAAHAAkACgAKAAoACAAJAAgACAALAA0ACgAIAAkADQAPABEAFAAVABMADwAPABAAEQATABUAFgAWABcAFwAXABYAFgAYABkAGQAaABsAGgAbABwAGgAYABgAGQAXABQAEgAOAA4ADgARABMAEwATABMAEwAUAA8ADgAOAAoABwAIAAgABgAHAAIA/f/9//3/9//3//b/9v/1//L/8//y//H/8P/x/+7/7f/t/+z/6//t/+//7f/t//D/8P/v//L/8//4//v/+f/9/wEABwACAAcADAANABAAFAAfABAAHAARACsAVgC7/3b/ov9s/4v/gf+a/5L/nf+h/6j/r/+x/7X/tf+6/7r/wP/F/8X/zP/R/9X/0v/Y/9r/1P/U/9j/0v/S/9b/0f/U/9f/1//X/9f/1v/V/9b/1v/V/9f/2f/a/9f/0//T/9X/1P/S/9X/1//Y/9r/2f/a/93/3v/h/+P/4//i/+b/5//l/+L/3//e/93/3f/g/+H/4f/m/+n/6f/o/+r/7P/s/+z/7v/y//X/+P/6//r/9//5//z/+v/3//X/8//w/+7/8P/y//P/9P/z//P/9P/0//X/+v/9//3///8AAP3//P///wAA/v8AAAMABQADAAIA///4//X/8f/v/+7/8f/y//D/8f/w/+7/7P/s/+3/7P/r/+r/6P/p/+r/5//n/+3/7v/t//D/8f/t/+3/7//u//D/8v/v/+//8v/z//X/9//4//b/8//x/+7/7v/v//H/8//0//X/9v/1//b/+P/5//n//P/8//r/+v/7//v/+v/7//v/+v/7//v/+P/6//z/+f/4//n/9//0//H/8P/y//L/8v/1//b/9v/4//n/+v/6//f/9//4//j//P////7//P/7//7//v/8//7/AQAAAPv/+f/3//P/8//x/+//7P/p/+n/6f/n/+j/5//o/+f/5f/k/+H/4v/i/9//3P/Z/9r/2//Y/9b/1v/U/9T/1f/U/9P/0//Q/9H/0//N/8f/yP/F/73/v/+//77/vv+6/7P/sv+y/6z/qP+M/9P/lP+v//3/CwD7/+H/4P/p/+r/6v/x//H/9f/5//r/+v/4//D/7P/j/+H/4f/e/9z/1P/U/9T/z//P/9H/zv/L/8//0P/L/8n/zP/P/8//zP/N/87/z//R/9T/1f/Z/93/4P/j/+f/6P/q/+z/7f/v//L/8//2//n/+//8//v/AAABAP3/AAAEAAMABQAIAAkACgAMAA4ADwARABAADwAQAA8ADwAQABMAFQAVABIAEAASABAADwATABUAGAAbABoAGwAcABoAGQAZABcAFgAWABYAFgAWABYAFgAVABYAFwAWABYAFwAYABcAFgAWABYAFgAWABYAGAAYABkAGgAaABoAGwAcABsAGwAbABwAHAAcAB0AHQAdAB0AHQAbABoAGQAXABYAEwASABEAEQAPAA8ADwAOAAwACwAMAAwACwAJAAkACAAGAAgABwAIAAkACAAGAAQABAADAAIAAwADAAMAAgABAAAA//8AAP3/+//8//z/+v/5//r/9//3//b/9P/2//b/8//y//L/8//0//P/9P/z//L/8P/v/+3/7f/u/+//7v/v//D/7//v/+7/7v/t/+7/7//v/+//8P/v/+7/7//v/+7/7//u/+z/7f/u/+3/7f/v//D/8P/w//H/8//0//T/9v/3//f/9//2//b/+P/3//f/+P/5//r//P/8//r/+//8//v/+v/6//r/+//8//3/////////AAD///////8AAAEAAgADAAQABQAGAAgACQALAAwADQAMAAwADQANAA8AEAASABUAFQAXABkAGQAZABkAGQAdACAAHQAfACEAIQAgACAAIQAfACAAHgAaAB0AIAAeAB8AIQAjACMAIgAlACcAJgAmACgAKgAqACoAKgArACwALQAvAC8AMQA0ADQANAA1ADUAMwAyADMAMwA1ADMANgA7ADoAOQA+AEAAPAA8AD8AQQA/AD0APQBBAEAAQgBHAEcASwBMAE4AUQBUAFUAVQBYAF8AbgBoAIQAggBCACEARQAmACkAIAAcABcAEwAOAA4ADwAKAAgABwADAAMAAQAAAP///f/8//7/+//6//z/+v/3//r/+f/3//X/9P/0//T/9f/y//H/8v/x//H/8v/x//D/8P/w//D/8f/y//L/8v/1//b/+P/5//r/+//6//n/+v/8//v//P/+/wAAAgAEAAUAAwAEAAYABgAFAAUABgAIAAkACwANAAwACgAJAAYAAwAEAAUABgAFAAUAAwACAAIAAAABAAEAAQAAAAIABAAFAAUABQAFAAUABgAHAAcACQAJAAgACAAHAAcABgAGAAYABgAGAAcABwAHAAcACAAGAAQABgAGAAQABAADAAAAAQAAAP7///////z//f/9//3//f//////AAAAAP///////wAAAgABAAEAAQABAAEAAAAAAP///f////7//P/9//3/+//6//r/+v/5//n/+P/1//T/9P/z//T/9P/1//b/9f/2//f/9//4//f/9//5//j/9v/3//f/9v/2//b/9v/2//b/9f/z//L/9P/0//P/8//0//T/9P/z//H/8f/v/+3/7f/s/+r/6v/q/+j/6P/n/+f/6P/p/+r/6v/s/+v/6f/o/+f/5v/m/+X/5f/m/+X/5P/m/+T/4//h/9//4P/h/+D/4P/i/+L/4f/g/+H/4P/g/97/3P/e/+D/3f/d/+D/4f/f/97/4f/g/97/3//f/97/3f/d/9//4P/h/+P/5P/k/+X/5f/j/+P/5P/k/+T/5P/j/+b/6P/m/+f/6//o/+j/7f/w/+z/7P/v/+//6f/i/9T/6v/u/+T/5P/q/+r/7P/s/+7/8f/z//T/9v/4//v//v8BAAMABQAHAAYABwAMAAwACwAMABAAEAARABYAFQAWABcAGAAaABsAHAAdAB4AHgAeAB0AHgAgAB8AIQAjACQAJQAkACYAJgAlACcAJgAlACcAJwAnACgAJwAmACYAJgAmACYAJQAjACMAJQAlACUAJwApACkAKgApACoAKgAoACcAJwAnACcAKAAnACYAJgAoACcAJwAnACcAKAAnACgAJwAnACgAKgApACgAJwAnACUAJAAjACMAJAAjACMAJAAjACIAIAAgAB8AHgAdABwAGwAbABsAHAAbABsAGwAaABkAGQAYABYAFQAWABUAFQAXABYAFgAWABUAEwAQABAADwAMAA0ADQALAAwADQAMAA0ADQANAA0ADQANAA0ADAANAA4ADQANAA4ADgAOAA8ADwAPAA4ADgAMAAsADAAIAAkAAAAKAOv/CAAlABsAGAAYABYAEQAMAAgAAwAAAP3/+//6//n/9//2//b/8//y//L/8f/v/+7/7v/s/+r/6f/q/+r/5//n/+j/6P/o/+j/5v/m/+j/6f/n/+f/5v/l/+T/4//i/+P/4f/h/+L/4v/h/+L/4//i/+P/4v/i/+X/5f/m/+j/6f/o/+f/6P/q/+v/6//r/+z/7P/s/+//8P/x//L/8P/u/+//7//u/+//7v/s/+r/5//m/+X/5v/n/+j/7P/t/+r/5//n/+b/5P/j/+X/5f/k/+P/5f/l/+T/5f/m/+j/6//s/+3/7f/t/+3/6v/p/+n/5//n/+f/6P/q/+3/7f/t//H/8P/v//P/9f/x//H/8v/z//L/8P/w//H/8f/w//D/7v/v//D/8P/y//T/9P/0//T/9P/z//b/9v/1//b/9v/1//T/9//4//f/9//4//f/9v/5//r/+v/5//v//f/0////8P/6//n/3v/g/xMAGQAmADEAMwA7ADsAPAA8AD0APwA/AD4APgBAAEAAPQA8ADsAOwA7ADkAOgA6ADoAOQA5ADoAOQA5ADkAOAA3ADYANQA2ADUANQA1ADMAMwAzADIAMAAwADEAMwAzADMAMgAzADMAMwAzADMANAAzADUANgA1ADYANgA1ADUANQA2ADcANwA2ADYANgA1ADQANAA0ADQANQA0ADMAMgAyADEAMAAyADIAMQAwAC8ALwAuACwALAAsACsALAArACkAKAAnACUAIgAhAB8AHAAbABoAGAAYABgAGAAaABoAGgAaABkAGAAWABUAFQAUABMAEgATABMAFQAWABUAFQAWABYAFwAWABYAFQAUABUAFQAUABQAFAATABIAEQAQAA4ADQANAAwADQANAAsACwAKAAoACQAJAAoACAAHAAYABQAEAAUABAADAAIAAgACAP///v/9//3//v/9//z//P/9//7//f/+//7//f/9//3//f/+//////8BAAIAAgACAAMAAwADAAIABAAGAAYABQAHAAcABgAFAAUABQAFAAQAAwAFAAYABgAIAAkACQAJAAgABwAHAAcABwAHAAcABgAEAAMAAgABAAAA/////wIABAACAAEABAAFAAQABQAGAAUABAACAAIAAgACAAMABAAGAAYABwAHAAcACAAJAAcABwAGAAQAAwACAAEAAgADAAIAAwAEAAIAAQAEAAUAAgAAAAIAAgAAAP7///8BAAEAAgACAAEAAAABAAAAAAACAAEA//8AAAAAAAAAAAAA/v/9//3/+v/6//7////8//7////9//7///////3//v///wAAAQAAAP3//v/+//r/+v/9//z//f/7//v/+//6//n/+P/4//n/+f/7//n/+//+//3//f/+/wEA///8//3/6f8dABwACwAHAP//+//3//f/9P/1//b/+P/6//z//v////3//f/7//v/+//6//v//P/7//r/+v/6//n/+//7//v//P/+//3//f///////v/+//z//v/+//7//v8AAAIAAgAEAAQABQAGAAYABwAHAAcACQALAAwADgAQABAAEAARABMAEwAUABcAGAAZABoAGgAZABkAGQAaABkAGgAbABkAGQAaABgAGgAaABkAGgAbABoAGwAdAB4AHgAgACAAIAAhACEAIAAgACAAHwAfAB8AIQAhACIAIgAkACQAIwAmACUAJAAlACUAJAAjACIAIgAhACEAIQAiACIAIwAiACIAIgAhACIAIwAjACMAJAAkACIAIgAiACAAHgAeAB0AHAAZABgAGQAZABkAGAAXABYAFQAVABMAEgAQAA4ACwALAAYACAADAP3/9P/Q/+L/7v/s//X/+//+/wIABAAFAAQABgAHAAcABgAIAAYABgAEAAMAAwADAAMAAQAAAP///v/8//v//P/9//z//P/5//j/9//2//b/9v/1//L/8v/0//T/8f/w//L/9P/z//P/9P/0//L/8f/y//P/8//y//L/8v/y//P/8//z//X/9//3//j/+//8//z//P/6//n/+v/5//n/+v/6//n//f////3//f///wEAAAD//wAAAAAAAAEAAQAAAAEAAQACAAIAAgADAAIAAwAFAAQABQAFAAQABAAFAAMAAwAEAAQAAwAEAAQABAAFAAUABgAGAAcACQAJAAoACgAJAAoACgAKAAoACwALAAsACwAKAAsADAALAAwADQANAA0ADgAOAA4ADwAOAA4ADwAQAA8AEAAPABAAEAAPAA8ADwAPAA8ADwAOAA4ADwAPAA8ADwAPABAADwAPAA8ADgAOAA4ADgAOAA4ADgAOAA0ADQANAA0ADQANAA0ADQANAA0ADAANAAwADAALAAsACgAKAAkACQAJAAgACAAHAAYABwAHAAYABgAFAAQABAAEAAMAAwADAAMAAgADAAIAAQACAAIAAQACAAEAAAD///7//f/8//z/+//6//n/+v/4//j/9//2//f/+P/3//f/9//2//X/9f/1//T/9P/y//L/8v/x//H/8P/x//H/8f/x//D/8P/w/+//7//w/+//7//v/+//7v/t/+3/7P/s/+v/6v/q/+r/6v/q/+v/6v/r/+v/7P/r/+v/6//r/+v/6//q/+r/6v/r/+r/6v/r/+z/7P/s/+3/7v/u/+7/7v/u/+7/7v/u/+//8P/w//D/8v/x//H/8f/z//T/9v/4//n/+//8//7/BQD7/wYAEQASAA4AEQAQAA8ADwAOAA4ADQAOAA8ADwAOAA4ADgANAA4ADgAOAA0ADAAMAA0ADAALAAwADAALAAsACwALAAwADAANAA0ADgAOAA4ADgAOAA0ADAANAA4ADgANAA4ADgAOAA4ADwAPABAAEQARABMAFAAUABQAFAAVABUAFQAVABYAFwAYABoAGwAaABkAGwAdABwAGwAcABwAGwAaABkAGAAXABYAFQAUABQAFQAVABUAFwAXABcAFwAWABYAFQAUABQAFAATABEAEQAQAA8ADwAQABEAEAAQABEAEQAQAA8ADQANAA0ACgAKAAkABwAHAAYABQAFAAQAAQD///7//f/8//v/+f/4//j/9//2//X/9P/z//L/8f/x//H/8P/w//D/7//v/+//7f/u/+3/7f/t/+z/7P/s/+r/6//r/+r/6v/q/+r/6v/q/+n/5//r/+v/6//t/+//8P/x//T/9//3//r/+/8AAAQACgAJAAMA7//5/wAA7P/r/+T/3f/b/9r/3P/c/93/3P/d/9z/2//a/9r/2f/Z/9n/2//a/9j/2P/X/9b/1//Y/9j/2P/Y/9n/2v/a/9v/3P/c/93/3f/e/9//4P/i/+T/5P/o/+r/6//s/+7/7//w//L/8//1//f/+P/5//r//P/9//3//v8AAAAAAAAAAAIAAwADAAUABgAGAAYABgAGAAUABgAGAAUABQAFAAQABQAHAAcABwAIAAgACgAJAAkACgAKAAsACwALAAwADQAMAAwADgAPAA8AEAARABEAEgATABMAFAAUABQAEwASABMAEQAQABEAEQAQABIAEgASABIAEwATABMAFAAUABMAEwASABIAEwASABIAEQARABAADgANAAwACwALAAsACgAJAAkACAAIAAgABwAIAAcABgAGAAUAAwADAAIAAAAAAAEAAQABAAEAAgACAAEAAgACAAIAAgABAAIAAwADAAIAAQACAAIAAQACAAEAAQABAAAAAAABAAEAAQD////////////////+//7//v/+/////v/+/wAAAQD////////////////+//7//v/+//7/////////////////AAAAAP//AAAAAAAAAQABAAEAAAAAAAAA////////AAAAAAAAAQABAAIAAgACAAIAAgADAAMABAAEAAMABAAEAAQABAAEAAQABAAFAAUABQAGAAYABgAGAAYABwAHAAcACAAIAAkACQAIAAkACQAJAAkACgAKAAoACgALAAsACwALAAsADAAMAAwADAAMAAwADAAMAAwADAAMAAwADQANAA0ADQAOAA0ADQAOAA4ADgAOAA4ADgAOAA4ADgANAA0ADQANAA4ADgAOAA0ADAANAA0ADQANAA0ADgAOAA0ADQANAA4ADQANAA0ADQANAA4ADgAOAA4ADgAOAA4ADwAPAA8ADwAPAA8ADwAPAA8AEAAQAA8ADwAPAA4AEAAPAA8ADwAPAA4ADgANAA0ADQANAA0ADQANAA0ADAANAA0ADAAMAAwADAAMAAwADAAMAAsACwALAAsACgAKAAoACgAKAAoACgAJAAoACgAKAAoACwALAAsACgAKAAkACQAJAAgACQAIAAgABwAGAAYABgAGAAYABgAGAAYABQAFAAYABQAFAAUABQAFAAYABgAFAAYABQAGAAYABgAGAAYABQAGAAYABgAGAAYABgAGAAUABQAFAAUABQAFAAUABAAEAAMAAwADAAMAAwADAAMAAwADAAIAAgADAAIAAgABAAEAAQAAAAAAAAAAAAAA/////wAA//////////8AAP////////////////////////7//v//////AAAAAAAAAAABAAEAAAAAAAAAAAAAAAAAAQAAAAAAAQADAAIAAwAFAAYABQAGAAYABwAIAAkABwAIAAgACAAHAAcACAAHAAgABwAGAAYABgAHAAcABgAFAAYABAAEAAQAAwACAAAA//////7//v/9//3//f/9//z//P/8//z/+//7//v/+//8//3//v///wAAAgADAAMABAAIAA4AFwAsAC4AEQApACMAIwAiAB8AHQAaABgAFAAUABQAEwASABEADwAMAA0ADAAKAAwACgAJAAkACQAIAAcABwAGAAUABgAFAAYABgAGAAcACAAIAAcACAAIAAcACAAIAAgACAAJAAoACgALAAsADAANAA4ADwAPABAAEQARABEAEgATABMAFAAUABMAFAATABQAFQAWABYAFgAXABcAFgAWABcAFwAXABcAFgAVABQAFQAVABUAFgAXABcAFwAXABgAFwAXABgAFwAWABcAGAAWABYAFgAWABUAFgAWABUAFgAWABYAFgAXABcAFwAXABcAFgAWABYAFQAVABUAFQAVABYAFQAWABYAFgAWABYAFgAXABcAFwAYABoAGQAZABoAGgAZABgAFwAXABYAFgAVABQAEwASABEAEAAQAA8ADwAPAA4ADgANAA0ADQAMAAsACwAKAAsACwAKAAoACgAKAAoACgAMAA0ADgAPAA8ADwAQABEAFAAVABIADAASABEADgANAA0ADQANAAwADAALAAsACgAJAAkABwAHAAgABgAGAAYABgAFAAUABQAEAAQAAwACAAIAAwADAAIAAwAEAAMABAAEAAQABAAFAAMABAAFAAUABQAFAAYABgAFAAUABQAEAAUABgAGAAcACAAIAAgACAAIAAgACAAJAAgACAAIAAkACQAIAAcACQAKAAkACAAJAAkACQAJAAkACQAJAAkACQAKAAoACgAKAAoACQAKAAoACgAKAAsACwAKAAoADAALAAoACwAKAAkACgAKAAkACgAKAAoACwAKAAsACwALAAsACwALAAsACgALAAsACwALAAsACwALAAsACwAMAA0ADQANAA4ADgAOAA0ADQANAA0ADQAMAAsACwALAAoACgALAAsACgALAAsACwAKAAsACwAKAAkACQAIAAgACAAIAAcACAAIAAcABwAHAAgACAAIAAgABwAHAAYABwAFAAcABgAFAAIA/v/0//3/AwD6/wAAAQAFAAcABwAHAAgACgALAA0ADgAPABAAEQASABIAEwATABIAEwATABIAEwASABIAEgARABEAEAARABEAEAAPABAADwAPABAADwAPAA8ADgAOAA0ADAAMAAwACwALAAsACgAKAAoACQAIAAgACAAIAAgABwAIAAcACAAIAAgACAAIAAgACAAIAAgACAAJAAgABwAIAAcABgAHAAcABwAHAAcABwAHAAYABwAIAAgACAAIAAcABwAHAAYABgAGAAUABAAEAAMABAAEAAQABAADAAIAAgACAAIAAgABAAEAAQABAAEAAAAAAAEAAgACAAIAAwADAAQABAAFAAQABQD//wIABQD///n/+//6//n/+//8//z//v///wAAAgADAAQABQAFAAUABwAIAAgACQAKAAsACwAKAAsACwALAAsADAAMAA0ADQANAA0ADgAOAA0ADQANAAwACwALAAsACwALAAsADAALAAwACwALAAsACwAMAAwADQAMAA0ADQAOAA4ADwAPABAAEAAQABAADwAPABAAEAAPABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEQASABIAEgARABEAEQARABEAEQARABEAEQARABIAEQAQABEAEQAQABEAEQAQABAAEAAQABAAEAAQAA8ADwAPABAADwAPAA8ADwAPAA8ADwAOAA4ADgANAA0ADQANAA0ADQANAA0ADgANAA0ADQANAA0ADQAMAA0ADQANAA0ADQANAA0ADgAOAA4ADgANAA4ADgANAA0ADQAMAAwADAAMAAwADQAMAAwADQANAA0ADQANAA0ADQANAA0ADAANAA0ADQANAAwADAAMAAwADAANAAwADAANAA0ADAAMAAwADAAMAAwADAAMAAsACwALAAwACwAKAAoACwAKAAoACgAKAAoACgAKAAoACQAJAAkACQAJAAkACQAJAAgACQAIAAgACAAIAAcACAAHAAcACAAIAAcACAAIAAcABwAHAAcABwAHAAcABwAHAAcABgAGAAcABgAHAAYABgAGAAYABwAGAAYABgAHAAYABgAGAAYABgAGAAYABgAGAAYABgAFAAUABQAEAAQAAwADAAMAAwADAAMAAwACAAMAAwADAAMAAwADAAMAAwACAAIAAgABAAEAAQABAAEAAQABAAEAAQABAAIAAgACAAIAAwADAAMAAwAEAAQABAAFAAUABgAGAAcABwAIAAkACQAKAAsADQAMAA4ACwAAAAYACgAEAAgABwAJAAkACwALAAsADAAMAA0ADQANAA4ADgAOAA4ADwAOAA8ADgAOAA4ADQAMAAwADAAMAAwADAAMAAsADAAMAAsACwALAAsACwALAAsACgAKAAsACwAKAAoACwAKAAoACwAKAAoACgAKAAoACgAKAAoACQAKAAoACgAKAAkACQAKAAoACgAKAAoACgAJAAkACQAJAAkACQAIAAgACAAJAAkACQAIAAgACAAIAAgACAAIAAgACAAIAAgABwAHAAgABwAHAAcABwAIAAcABwAHAAcABwAHAAcABwAHAAYABgAGAAYABgAGAAYABgAGAAYABgAFAAUABQAFAAUABQAFAAUABQAFAAUABAAFAAQABAAEAAQABAAEAAQAAwADAAMAAwADAAMAAwACAAMAAgACAAMAAwACAAIAAgABAAEAAQABAAAAAAAAAP/////////////////////+//7//v/+//7//v/+//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//v/9//3//f/+//7//v/+//7//v/+////////////AAAAAAAAAAABAAEAAQABAAEAAQACAAIAAgACAAIAAgADAAMAAwADAAQABAAEAAUABQAFAAUABQAGAAUABgAGAAYABwAHAAcABwAIAAgACAAIAAgACAAIAAkACQAJAAkACQAJAAoACgAKAAoACgAKAAsACwALAAsADAALAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAsACwALAAsACwALAAsACwALAAsACwALAAoACgAKAAoACQAJAAoACgAJAAkACQAJAAkACQAJAAkACAAIAAgACAAIAAgACAAHAAcABwAHAAYABgAGAAYABQAFAAUABQAFAAQABAAEAAQAAwADAAMAAwADAAMAAgACAAIAAgACAAIAAgACAAIAAQACAAIAAgABAAEAAQABAAEAAQABAAEAAgACAAIAAgABAAIAAgACAAIAAgACAAIAAgACAAIAAgADAAMAAwADAAMAAwAEAAQABAAEAAQABAAFAAUABQAFAAYABgAGAAYABgAGAAcABwAHAAcABwAIAAgACAAIAAkACQAJAAoACgAKAAoACwALAAoACwALAAsACwAMAAwADAAMAAwADAAMAA0ADQANAA0ADAAMAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAAwADAAMAAwADAAMAAwADAALAAsACwALAAoACgAKAAoACQAJAAkACAAJAAgACAAIAAgABwAHAAgABwAHAAYABgADAAQABgACAAEAAgACAAIAAgABAAEAAQAAAAAAAAAAAAAAAAD///////////7//v/+//7//f/9//3//P/9//3//P/9//3//f/9//3//f/9//3//f/9//3//v/+//7//v/+//7///////////////////8AAAAAAQABAAEAAQABAAIAAgADAAMAAwADAAMABAAEAAUABQAFAAUABQAGAAYABgAHAAcACAAIAAgACAAIAAkACQAJAAkACgAKAAoACgALAAsACwAMAAwADAAMAAwADAAMAAwADQANAA0ADgAOAA4ADgAPAA8ADgAPAA8ADwAPAA8ADwAPAA8ADwAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAADwAQABAADwAPAA8ADwAPAA8ADwAPAA4ADgANAA0ADgAOAA0ADQANAA0ADAANAAwACwALAAsACwALAAsACwAKAAoACgAJAAkACQAIAAgACAAHAAcABwAGAAYABgAFAAUABQAFAAQABAAEAAQAAwADAAMAAwADAAIAAgACAAIAAgABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAA////////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAABAAEAAQABAAEAAQACAAIAAgACAAIAAgADAAMAAwADAAQABAAEAAQABAAFAAUABQAGAAYABgAGAAYABgAHAAcABwAIAAgACAAIAAkACQAJAAkACgAKAAoACgAKAAsACwALAAsACwAMAAwADAAMAAwADAAMAA0ADQANAA0ADQAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADwAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADQANAA0ADQANAA0ADQANAAwADAAMAAwADAALAAsACwALAAsACgAKAAoACgAKAAkACQAJAAkACQAIAAgACAAIAAgABwAHAAcABwAGAAYABgAGAAYABQAFAAUABQAFAAQABAAEAAQABAAEAAMAAwADAAMAAwACAAIAAgACAAIAAgABAAEAAQABAAEAAQABAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAEAAQABAAEAAQACAAEAAgACAAIAAgACAAIAAgADAAMAAwADAAMAAwAEAAQABAAEAAQABAAEAAUABQAFAAUABgAGAAYABgAGAAYABwAHAAcABwAHAAgACAAIAAgACAAJAAkACQAJAAkACQAJAAkACgAKAAoACgAKAAoACgAKAAsACwALAAsACwALAAsACwALAAsACwAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAsACwALAAsACwALAAsACwALAAsACwAKAAsACgAKAAoACgAKAAoACQAJAAkACQAJAAkACQAIAAgACAAIAAgACAAIAAcABwAHAAcABwAGAAYABgAGAAYABgAGAAYABQAFAAUABQAFAAUABQAEAAQABAAEAAQABAAEAAQABAAEAAQAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAgADAAIAAwACAAMAAgACAAMAAgACAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMABAAEAAQABAAEAAQABAAEAAQABQAFAAUABQAFAAUABQAFAAYABQAGAAYABgAGAAYABgAGAAYABwAHAAcABwAHAAcABwAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACAAIAAgACAAIAAgACAAIAAgACAAIAAgABwAIAAcABwAHAAcABwAHAAcABwAGAAYABgAGAAYABgAGAAYABgAGAAYABgAFAAUABQAFAAUABQAFAAQABQAFAAQABAAEAAQABAAEAAQABAAEAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABQAFAAUABQAFAAUABQAFAAUABQAGAAYABgAGAAYABgAGAAYABgAHAAcABwAHAAcABwAHAAcABwAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABgAGAAYABgAGAAYABgAGAAUABQAFAAUABQAFAAUABQAFAAQABQAFAAQABAAEAAQABAAEAAQABAAEAAMABAADAAMAAwADAAMAAwADAAMAAwADAAMAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAUABQAFAAUABQAFAAUABQAGAAYABgAGAAYABgAGAAYABwAHAAcABwAHAAcABwAHAAcABwAHAAgABwAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAIAAgACAAIAAgACAAIAAgACAAIAAgACAAHAAcABwAHAAcABwAHAAcABwAHAAcABgAGAAYABgAGAAYABgAGAAYABgAGAAUABQAFAAUABQAFAAUABQAFAAQABAAEAAQABAAEAAQABAAEAAQAAwAEAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAwADAAMAAwADAAIAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABgAHAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACAAMAAwADAAMAAwADAAIAAgACAAIAAgACAAIAAwACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgADAAIAAgACAAIAAgACAAIAAgACAAIAAwADAAMAAwADAAMAAwADAAMAAwADAAIAAwADAAIAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMABAADAAQABAAEAAMABAADAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAwAEAAQAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAIAAwADAAMAAwADAAMAAwACAAMAAgACAAIAAgACAAIAAgACAAMAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAwADAAMAAwADAAMAAwADAAMAAgADAAIAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACAAMAAgACAAIAAgACAAIAAgADAAIAAgACAAMAAgACAAMAAgADAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAEAAgACAAIAAQACAAIAAQABAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgABAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAQACAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQACAAIAAgACAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAEAAQABAAAAAQABAAAAAQAAAAAAAAABAAAAAQABAAEAAQABAAEAAQABAAEAAQAAAAEAAQABAAAAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAEAAQABAAAAAAAAAAAAAAABAAAAAAAAAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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kQIXAroBmQGSAXUBMQHkAKYAhgClAPYAOAFTAWIBYwE+ARUBIAE+ASgB5gDFAPsAVAFqARgBgwDt/23/A//L/s/+/f5X/9T/OQBcAG4AwwBtAUYCGQPJA0sEjgSRBGsENAT+A94D0wPHA7MDpQOZA3sDVgMdA7cCQQLZAYQBZQGPAewBVQKIAkICmgHuAHkAMgANAAwAIQAlABIAAgD6//j/DgA6AFkATgBDAIIADgGsAS8CagJRAiUCNQJ5ArEC7wJzAykEtgTpBP4ELAVaBWwFYQU9BQsF8wQCBQ8FAAXfBK4EZwQTBNEDuwO8A38D3QIoAp8BLQHKAJsAswAHAW4BpwGdAYQBggGYAb8B+gFYAtECTQPDAyAESwRpBKYE3wTxBP8EOgWPBbAFbAXVBA4EMAN4AjUCbQLgAkQDfAOYA7cD+ANJBGoEVQRMBGwEggRyBFgEWgR+BLEE6wQqBVsFZgU9BQQF5QTIBKcEoASdBHIEPgQdBNcDPgN0AsMBcAGBAccBEQIrAukBcAEwAUEBZQGFAZsBlgF7AXkBqgHhAQoCPQJ/AsIC8gILAzIDbgOQA2wDEAOzApMCvQIQA10DiwObA4wDSgPXAmMCIQIKAgECBQIYAh8C+QGxAXgBXwFOATgBLgE9AW0BywFDAqsC4ALkAtkC3QL7AiIDLgMWA/8CGANRA1MDCQO+Ap8ChQJXAiYC+wHXAbMBewEnAc4AngCmANYAHgFsAZIBbQEpAQoBJgFUAWYBbgGiAQ4CeQKaAmICAwLFAdUBEAI/AlcCQQL2AbUBtwH3AVICkwKlAsICEwNVA0oDIAMbA00DnQPuAygELAToA34DFgPYAt0CBwMdAx4DGQMIA+YCrAJSAvcBswGCAW4BbwFnAVEBUwGXARoCpgIiA5cD/gM7BEwESgRIBE4EUgQ0BO4DqQN0A0oDLgMvA1sDnAPCA8ADtAOzA6ADUwPiAmkC8gGcAXEBXQFRAVYBcAGMAZABhQGYAd0BMgJ6ArMC2ALYArkCrQLTAhUDVQN2A2EDIAPVAo8CSwIUAhICOQJGAhECvgF6AVkBaQGlAfIBRQKpAhADSQNHAyoDFwMNA/UC1ALJAuICDgMtAxsD0wJxAhwC6AG8AXwBNQEHAQ4BQgF2AYwBnwHQAQYCKwJGAk8CPwIiAvoBtwFhASkBLQFVAWcBSAEYAekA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x//d/+T/3v/S/8v/zf/X/+D/5P/q//T///8BAPr/8P/p/+j/6P/l/+D/4f/r//n/BwASABkAHQAjACgAJwAjAB4AHgAjACcAKQAsADIANgA1ADAAKAAiAB4AHgAkAC8AOgA8ADcALwApACgALwBBAFoAdQCLAJoAoQChAKIAogCdAJQAjQCMAIsAiQCEAIIAhQCHAIUAgwCGAI8AnACqALEArgCjAJUAjgCTAKEAswDEANAA1QDOAL4AsQCwAL4A0wDfANwAzwDEAMIAxgDIAMYAvwC4AK8ApACZAJUAmACeAKIAngCVAIwAigCVAKIAqwCsAKsAqQCrAK8AtgC/AMYAxAC6ALAArQC0AMIA0QDaANwA2gDbAOEA5wDmANoAzwDHAMMAwQC/ALwAuwC5ALMApwCbAJQAkwCYAJ0AngCdAJ4AoQCiAJ0AkwCHAHwAcwBrAGIAVwBLAD4ANAAtACwALwA6AEgAVQBbAFUARwA3ADEAOwBOAGIAawBnAFoAUgBTAF0AagB0AH0AhQCKAIkAgQB0AGgAYgBiAGMAXwBTAEUAPQA9AD8APAAyACQAGAAOAAMA9//r/+X/5//z/wMADQATABUAEwAMAAEA9//z//n/BwAYACYALQAvAC4AKgAqADEAOwBEAEYAQAA2AC8AKgApACgAJQAhAB0AGQATAA8ADgARABUAGQAbABoAFwAUABAADAAIAAcACgAQABgAHAAeAB8AHwAeAB8AIgAoAC8AOABEAFMAWwBbAFQASAA9ADUALQAkACEAIgAlACYAIgAgACYANABFAE4ASgA/ADYANAA3ADkAMwApAB4AFgAUABkAJQA3AEsAWABaAFEARwBFAE0AXQBwAHwAfwB5AGwAXgBVAFUAWwBnAHYAfQB3AGoAXQBXAFYAUQBGAD0APgBIAFUAXgBfAFkAUABFADgAKwAjACUALgA3ADsAPwBKAFkAZgBpAGMAXQBaAFMASgBCAEIAUABjAHIAdQBuAGMAXwBgAGIAYQBfAF8AXQBXAE4ARQA/AD0APwBDAEgATABQAFUAWwBdAFYASQA7ADAAKwAqACkAKgAwADkARQBIAD0AJgAMAPf/6v/m/+r/9/8KABkAHgAYAAoA/f/6//z/AAAEAAYABwAKAAwACgACAPX/4P/M/8P/yv/f//X/BAAKAAcA/v/u/9z/0P/M/8z/yP+9/6//pP+h/6X/q/+u/63/rf+t/7D/tv+8/77/uv+y/63/rf+v/7H/sf+w/6//q/+g/5L/hf9//4D/gv+E/4T/gv99/3T/af9i/2H/Yv9f/1T/Rf85/zP/NP84/z7/S/9c/2r/cP9r/2H/V/9Q/0v/R/8//zT/KP8g/yD/JP8m/yX/I/8i/yX/Kv8w/zj/Q/9N/1P/Vf9V/1T/Uv9M/0X/P/8+/0P/S/9O/0v/Qf84/zL/NP89/0r/WP9l/3D/eP97/3f/bv9k/1v/Vv9X/1n/XP9e/2H/Zv9v/3f/fv9+/3v/ef92/3T/cf9q/2P/Yf9m/3D/d/94/3P/a/9m/2X/Zf9p/3X/jP+k/7T/tf+o/5b/jP+N/5j/pf+v/7T/s/+t/6H/lP+K/4f/if+K/4f/hf+L/5r/rf++/8f/xv/D/8X/zP/V/9v/3P/b/9n/1P/H/7j/sf+3/8b/0//T/8v/xP/E/8z/1f/Z/9j/0//O/87/1v/k//P/+//+/wEABwALAAoAAgD6//v/AgANABYAHAAiACQAJAAlACEAGgAVABcAIgAyADwAOwAyACgAJAAlACoALwA0ADUANAAwACQAEwAGAAAABwAVACYAOABEAEkARAA6ADEALwA4AEgAWABjAGYAXwBTAEcAPwA+AEEASgBVAGEAbQB3AHoAeQB7AH4AgAB6AG4AYwBdAFcATAA/ADUAMAAwADIAMQAvAC4ALQAqACYAJAAlACkALgAwADAAMAAzADkAPgBHAE8AUgBPAEcAPQA2ADcAQABKAE4ASwBGAEYATQBUAFUATQA/ADAAJgAkACsANwBGAFQAYQBoAGkAYwBdAFkAVwBbAGEAaABtAGoAXgBOAEIAPwBEAEsAUQBVAFYAVQBMADwAKgAgACIAKwA3AEAAQwBBADkALgAgABcAFwAhAC4AOQA6ADMAKAAhACEAJQAqAC0AMAA0ADcANgAxACsAJgAjAB0AFAAKAAcADQAaACsANwA+AEEAQwBDAEIAQQBCAEgAUgBdAGMAYgBXAEYAMgAgABYAFwAfACsANgA2ACwAGgAHAPv/+f8CABMAJgA0ADwAOgAyACsAKAArADMAPQBJAFQAXABgAF4AWABUAFMAUQBPAEwATQBRAFgAXABdAF0AXABaAFkAVwBWAFgAXABiAGgAbABtAG0AcwB7AIMAhgCAAHYAcABxAHYAewB6AHcAdgBzAG8AaQBkAGUAbQB3AH4AfwB5AHAAagBoAGoAcAB5AIYAlQClALEAtgCyAKgAowClAK8AugC/AMAAvwDAAMIAwAC7ALcAuQC9AMIAxQDDAL8AuQCzAK0ApACbAJYAkwCXAJ8AqACyALgAvAC9ALsAuAC0ALIAswC0ALMAsQCwALEAtgC4ALgAtgC2ALgAugC6ALoAuwC9AMAAwQDBAMEAxADJAMsAxgC5AKoAnwCaAJoAmACWAJUAkwCSAI4AiACCAIEAiACWAKUArQCsAKUAmwCUAJAAjACNAJMAnQCmAKgAoQCaAJcAmgCcAJgAjwCMAI8AlwCaAJQAigCAAHsAewB7AHkAcwBsAGYAZABoAG0AcgBzAHEAbQBqAGgAaQBrAHEAfACGAIkAgABvAF0AUwBPAE0ASwBGAEYASwBSAFYAUgBJAD8AOgA6ADwAOwA5ADkAPwBKAFIAUwBOAEUAPQA3ADIAKQAhABsAGQAXABAABgD+//v///8GAAoACAADAP///f/9//3//f///wUADgATABYAGAAcACMAKAAoACEAFwAPAAkABgAFAAMABAAEAAQA///0/+f/3P/X/9n/3//l/+X/4v/c/9f/0v/M/8j/x//L/9P/2//h/+H/2//S/8n/xf/E/8f/zv/X/+H/6f/r/+f/3v/W/9X/1//b/97/3f/b/9j/0v/L/8T/vf+6/7v/vv/C/8X/xv/I/8r/y//I/8T/wP+9/7j/sf+s/6n/qf+s/67/rv+r/6j/qP+q/67/sf+0/7f/u/++/8H/wP+8/7n/uP+5/7v/vf/B/8f/zP/O/8v/xf+//7z/vP++/8D/wf/D/8L/wP+7/7f/tP+0/7T/tP+x/7H/s/+5/73/vP+6/7b/tP+x/6//rf+s/67/sv+3/7v/vf++/8D/xP/L/9P/2f/c/93/2v/T/8r/vv+3/7T/tv+6/7z/vv+//8D/wv/C/8H/vf+6/7j/uf+9/8T/y//P/8//zf/K/8b/xf/H/8r/zv/P/87/yv/G/8b/yv/Q/9f/3f/f/93/2//Z/9b/0P/L/8n/yf/M/8//0f/R/9D/0P/O/8z/yv/I/8v/0P/W/9n/2v/W/9H/zf/I/8P/wv/F/8v/0f/W/9n/2f/X/9b/1P/S/9H/0f/S/9P/1P/W/9j/2f/a/9r/2//d/+D/5P/m/+b/5P/h/93/2f/Y/9f/2P/a/9v/2//a/9j/1f/Q/87/y//L/83/zf/N/8//0P/S/9P/1P/V/9X/1f/U/9T/1P/X/9r/3P/e/+H/4v/j/+H/3v/Z/9X/1P/U/9X/1//Z/9j/1v/T/8//zP/L/83/zv/O/87/zP/K/8v/zv/R/9L/1P/U/9L/z//M/8r/yf/K/8z/zv/S/9b/2v/d/+D/4f/g/9//3f/b/9j/1f/T/9H/0P/R/9P/1v/Z/9r/1//V/9L/z//O/8//0P/R/9H/0f/T/9T/1f/X/9j/2//d/9z/2//a/9n/2f/a/9n/2v/c/+D/5P/p/+z/7f/u/+//8P/v/+7/7v/v//D/8P/w/+//7v/t/+7/7//x//P/9f/3//X/8//v/+3/6//r/+3/7//v//D/8P/w/+//7//v/+//8P/w/+//7//w//L/9P/2//j/+v/8////AgAEAAUABgAEAAMAAwACAAMAAwADAAMAAwADAAQABAAEAAQABAAGAAcABwAHAAcABgAFAAQABAADAAMABAAFAAYABgAFAAQAAgABAAIAAwAEAAcACgALAAwACwAKAAkACgAKAAkACAAHAAUABAACAAEAAAD+//7///8BAAIABAAFAAYABgAGAAQAAwACAAMABQAHAAkACgAMAAwADQANAA0ADQAMAAwADAAMAAwADAALAAwADQAOAA8AEAASABMAEwAUABQAEwATABIAEgASABIAEwATABMAEwATABMAFAAUABQAFQAWABYAFgAXABYAFgAWABYAFgAXABgAFwAXABcAFwAXABgAGAAYABkAGgAbABsAGwAcAB0AHAAbABsAGgAaABgAGQAYABgAGAAZABkAGAAYABgAGAAXABcAFwAWABcAFwAXABcAGAAYABgAFwAXABgAGAAYABkAGgAaABoAGgAbABsAGwAbABsAGwAbABwAHQAdAB0AHQAeAB4AHgAfAB4AHwAfAB4AHgAeAB0AHgAdAB0AHQAeAB0AHQAdAB0AHAAcABsAGwAaABoAGgAbABoAGgAaABoAGgAZABkAGQAZABkAGQAZABgAGAAYABgAGAAYABgAGAAYABgAGQAYABgAGAAXABgAGAAXABgAFwAYABcAFwAYABcAFwAYABcAGAAXABcAFwAWABcAFgAWABcAFgAWABYAFQAVABUAFgAWABYAFgAWABYAFgAVABUAFQAVABUAFgAVABUAFQAVABUAFQAUABUAFAAVABUAFAAUABUAFAAUABQAFAAUABQAFAATABQAEwASABIAEgASABIAEwATABIAEgASABMAEgARABEAEQARABEAEQAQABEAEAAQABAAEAARABAAEAAQAA8ADwAPABAADwAPAA8ADwAOAA4ADgANAA4ADQAOAA0ADQANAA4ADQANAA4ADQAOAA0ADQANAA0ADgANAAwADAAMAAwADAAMAAsADAAMAAsADAALAAwACwALAAsACwALAAsACwAKAAoACwAKAAsACwAKAAoACgAKAAoACgAJAAkACQAJAAkACQAJAAgACQAIAAgACAAJAAgACAAIAAgACAAIAAgABwAIAAcACAAIAAgACQAIAAgACAAIAAgACAAHAAcACAAHAAcABwAHAAcABwAHAAcABwAHAAYABgAHAAcABgAHAAcABwAHAAYABwAGAAcABwAHAAcABwAGAAcABwAHAAcACAAHAAcABwAHAAcACAAHAAcACAAHAAcACAAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAkACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAHAAgABwAIAAcACAAIAAgACAAIAAgABwAIAAgACAAHAAcABwAHAAcABwAHAAYABgAGAAYABgAFAAYABQAGAAUABQAFAAUABAAEAAUABAAEAAQABAADAAQAAwADAAMAAwADAAMAAwADAAMAAgADAAMAAgACAAIAAgACAAIAAQACAAIAAgACAAEAAgABAAIAAgACAAIAAQACAAIAAQABAAIAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQABAAEAAAABAAEAAQABAAEAAQAAAAEAAQABAAEAAQABAAEAAgABAAEAAgACAAIAAgACAAIAAwACAAMAAgACAAMAAgADAAMAAwADAAMAAwADAAMAAwAEAAMABAAEAAMABAADAAQABAADAAQAAwADAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAMABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABQAEAAUABAAFAAQABQAFAAUABQAFAAYABQAGAAUABgAFAAYABQAFAAUABgAFAAUABgAGAAYABgAGAAcABgAHAAYABwAGAAcABwAHAAcABwAHAAcABwAHAAcABwAIAAcACAAIAAcACAAHAAgABwAIAAgACAAIAAgABwAIAAcACAAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAcACAAIAAgACAAIAAgACAAIAAgACQAIAAkACQAIAAgACAAIAAkACAAJAAgACAAIAAgACQAJAAkACQAJAAkACQAIAAkACAAJAAgACQAIAAkACAAJAAgACQAIAAkACQAJAAkACQAJAAkACQAKAAkACgAJAAoACQAKAAkACgAKAAoACQAJAAoACQAKAAoACgAKAAoACgAKAAkACgAKAAoACgAKAAoACgAJAAkACgAJAAoACQAKAAkACQAJAAoACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAgACQAIAAkACAAIAAkACAAJAAgACQAIAAgACAAIAAgACAAJAAgACQAIAAgACAAIAAgACAAIAAgACQAIAAgACQAIAAgACAAJAAkACAAJAAkACAAIAAkACAAJAAgACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAgACQAIAAkACAAIAAkACAAJAAgACQAIAAkACAAIAAgACAAJAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAkACAAJAAgACQAIAAkACAAJAAgACQAJAAgACQAIAAgACQAIAAkACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAkACAAJAAgACAAJAAgACQAIAAgACQAJAAkACQAIAAkACQAJAAgACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAgACQAJAAgACAAIAAgACAAIAAgACAAJAAgACAAJAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJAAgACQAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAHAAgABwAIAAgABwAIAAcACAAHAAgACAAHAAgABwAIAAcACAAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgABwAIAAgABwAHAAcABwAHAAcACAAIAAgACAAHAAgABwAIAAgABwAIAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAGAAcABwAHAAYABwAHAAcABgAHAAYABwAGAAcABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAFAAYABQAGAAUABgAGAAYABgAFAAYABQAGAAUABgAFAAUABQAGAAUABQAFAAYABQAFAAUABgAFAAUABgAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAYABQAGAAUABgAGAAUABgAGAAUABgAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAQABQAFAAUABAAFAAQABAAFAAQABQAFAAQABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAQABQAFAAUABQAFAAUABQAFAAUABQAFAAUABAAFAAQABQAEAAUABAAFAAQABQAEAAUABAAFAAQABQAFAAQABQAEAAQABAAFAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAFAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAwAEAAMABAAEAAMABAADAAQAAwADAAQAAwAEAAMABAADAAQAAwAEAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACAAMAAgADAAIAAwACAAMAAgADAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAEAAgABAAIAAgACAAIAAQACAAIAAQACAAIAAgACAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgACAAEAAgABAAIAAQACAAEAAgABAAIAAgABAAIAAQACAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAIAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQACAAEAAgACAAEAAgABAAIAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AAAAAP//AAD//wAA//8AAP////8AAP//AAD//wAA//8AAP//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAAAAAAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAAAAAAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAAAAAAD//wAA/////wAA//8AAP//AAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AAAAAAAA//8AAAAAAAD//wAAAAAAAAAAAAAAAAAA//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAP//AAAAAAAA//8AAP//AAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAAAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAAAAAAAAAABAAAAAAABAAEAAAAAAAAAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAAAAAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAAAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAAAAAAAAQAAAAEAAAAAAAEAAAAAAAAAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAAAAAEAAAAAAAAAAAABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAEAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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W/5i/mv+df6C/pL+pP63/sz+4v72/gz/I/84/03/Y/94/47/pf+8/9L/6f/+/xMAJwA7AE4AYQBzAIYAmACpALoAygDaAOkA+AAFARMBHwEpATMBOwFBAUYBSwFOAVIBVAFWAVcBVgFVAVMBUAFNAUkBRQFAATwBOAEzAS4BKQEkAR8BGgEUAQ8BCgEFAf8A+gD0AO4A5wDhANoA0wDNAMYAwQC7ALUAsQCsAKcAowCfAJoAlQCRAIwAhwCBAH0AeABzAG4AaQBlAF8AWABTAE0ARwBBADsANgAwACkAIQAaABIACgABAPn/8f/o/+D/1//O/8b/vf+1/67/pv+f/5j/kf+L/4X/f/95/3T/bv9r/2j/Zf9j/2L/Yf9h/2H/Y/9k/2b/av9t/3H/dv97/4H/h/+N/5T/mv+h/6j/sP+2/7z/w//K/9H/1v/d/+L/5//t//H/9f/6//7/AQAEAAcACAAKAAwADgAPABAAEQASABIAEwATABMAFQAUABUAFgAVABYAFgAVABUAFQAUABIAEQAPAA4ADAALAAgABgAEAAMAAQD///3/+//6//j/9//2//X/9P/y//L/8v/x//D/8P/v//D/8P/v/+//7//u/+3/7P/r/+n/6P/m/+X/5P/h/+D/3f/b/9n/2P/V/9P/0f/O/8z/yv/I/8X/w//A/77/vP+6/7b/tP+z/7H/sP+u/63/rP+r/6r/q/+q/6n/qP+n/6j/qP+o/6j/qP+p/6r/q/+s/63/r/+x/7L/tP+2/7j/uv+8/7//wf/E/8b/yf/L/83/0f/T/9X/2P/a/9z/3//h/+P/5f/o/+r/6//t/+//8P/y//P/9f/2//f/+P/6//v//P/9//7//////wEAAgACAAMABAAEAAUABgAGAAcABwAIAAgACQAJAAoACwAMAAwADQANAA4ADgAPABAAEAARABEAEgASABMAEwAUABUAFQAVABYAFgAWABcAFwAYABcAGAAXABgAFwAYABcAGAAXABcAFwAWABcAFgAWABUAFAAVABQAFAAUABMAFAATABIAEgARABIAEQASABEAEQARABAAEAARABEAEAARABAAEAARABAAEQARABEAEQARABEAEQARABIAEgASABIAEgASABIAEgASABIAEwASABMAEwASABMAEgASABIAEQARABEAEQAQABEAEAAPABAADwAPAA4ADwAOAA0ADAANAAwADQAMAA0ADAAMAAwACwAMAAsADAALAAwADAAMAAwADAANAAwADQAMAA0ADgANAA4ADgAOAA4ADQAOAA0ADgAOAA4ADQANAA0ADQANAAwADAAMAAwADAALAAsACgALAAoACwAKAAkACQAJAAkACQAIAAgACAAIAAcACAAHAAcABwAHAAcACAAHAAgABwAHAAcABwAGAAcABwAIAAcABwAHAAcACAAHAAgACAAHAAcABwAHAAcABwAHAAcABgAHAAYABwAGAAcABgAHAAYABQAFAAUABQAFAAUABQAFAAQABQAEAAUABAAFAAQAAwAEAAQABAADAAMAAwADAAMABAAEAAQABAADAAQAAwAEAAMABAADAAQAAwAEAAMABAADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMABAADAAQAAwAEAAMABAADAAQAAwAEAAMABAADAAQAAwAEAAQAAwAEAAMABAAEAAMABAAEAAQAAwAEAAQABAADAAQABAAEAAMABAAEAAMAAwAEAAQAAwAEAAMABAADAAQAAwAEAAMABAAEAAMABAADAAQAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAEAAMABAADAAQAAwAEAAMABAADAAQAAwAEAAMABAAEAAMAAwADAAMABAADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAIAAwADAAIAAwACAAMAAgADAAIAAwACAAIAAwACAAMAAgADAAIAAgACAAIAAgACAAIAAgACAAIAAwADAAIAAwACAAMAAgADAAIAAwACAAMAAgADAAIAAwACAAIAAgABAAIAAgACAAIAAgACAAMAAgACAAIAAgABAAIAAQACAAEAAgABAAIAAQABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAgACAAIAAQACAAEAAgABAAIAAQACAAEAAgABAAIAAQACAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAAAAAEAAAAAAAAAAAABAAEAAAAAAAEAAQAAAAAAAAAAAAAAAAABAAEAAAAAAAAAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAAAAAAAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAAAAAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAABAAEAAAABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAQABAAAAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAQAAAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAQABAAAAAAABAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAQAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAEAAAAAAAEAAAABAAAAAAABAAAAAAABAAAAAQAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAABAAAAAAABAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAEAAAAAAAEAAAAAAAEAAQAAAAAAAQABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAAABAAAAAQAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAQAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAABAAAAAAABAAEAAAAAAAEAAQAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="];
