// === TRYB WIDOKU: UPROSZCZONY (tekst) / 2D (z góry) ===
// Uproszczony = obecny widok rajdu. 2D = pokój widziany z góry, gracz jako kółko, ruch WASD.
// Strony pokoju: 0 góra (W), 1 lewo (A), 2 dół (S), 3 prawo (D) - tak jak exits i MM_DIRS w raid.js.

const V2D = {
  W: 847, H: 494, BW: 1080, BH: 630, RW: 1008, RH: 588, /* widok kamery 720x420 oddalony o 15% (÷0,85); mały pokój 720x420 powiększony o 40% (×1,4) */ camX: 0, camY: 0, WALL: 14, R: 13.2, /* postać +10% (12 → 13.2) */ SPEED: 190, DOOR: 96,
  keys: {}, nodeId: null, x: 0, y: 0, lock: -1, obs: [], face: { x: 1, y: 0 },
  canvas: null, ctx: null, hint: null, loopOn: false, last: 0,
};
const V2D_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD"];
const V2D_LABELS = ["W", "A", "S", "D"];

// Meble: wymiary (długi bok, krótki bok), ustawiane przy ścianach. free = stoi na środku, floor = przewrócony na podłodze
const V2D_KIND = {
  "łóżko": { long: 84, short: 46 },
  "łóżko piętrowe": { long: 84, short: 46 },
  "lodowy blok": { long: 40, short: 30 },
  "kriokapsuła": { long: 62, short: 34 },
  "kriosłup": { long: 22, short: 22, free: true },
  "łóżko polowe": { long: 70, short: 40 },
  "stolik nocny": { long: 26, short: 26 },
  "biurko": { long: 72, short: 36 },
  "krzesło": { long: 20, short: 20 },
  "fotel": { long: 30, short: 30 },
  "taboret": { long: 18, short: 18 },
  "kabinet na dokumenty": { long: 42, short: 24 },
  "szafa": { long: 64, short: 28 },
  "szafa serwerowa": { long: 70, short: 26 },
  "regał": { long: 84, short: 24 },
  "szafka": { long: 46, short: 24 },
  "szafka narzędziowa": { long: 60, short: 26 },
  "skrzynia": { long: 38, short: 32 },
  "skrzynka amunicji": { long: 30, short: 22 },
  "kontener": { long: 80, short: 44 },
  "beczka": { long: 26, short: 26 },
  "kosz": { long: 18, short: 18 },
  "konsola": { long: 50, short: 24 },
  "terminal": { long: 36, short: 22 },
  "gablota": { long: 50, short: 28 },
  "stojak na broń": { long: 60, short: 20 },
  "stojak kroplówki": { long: 14, short: 14 },
  "lodówka": { long: 30, short: 30 },
  "kuchenka": { long: 48, short: 30 },
  "zlew": { long: 40, short: 26 },
  "piec": { long: 36, short: 36 },
  "wanna": { long: 60, short: 30 },
  "kanapa": { long: 80, short: 34 },
  "wieszak": { long: 60, short: 16 },
  "generator": { long: 52, short: 40 },
  "gaśnica": { long: 14, short: 14 },
  "świecznik": { long: 14, short: 14, free: true },
  "stół operacyjny": { long: 70, short: 36, free: true },
  "stół": { long: 56, short: 40, free: true },
  "stół konferencyjny": { long: 96, short: 48, free: true },
  "ołtarz": { long: 84, short: 40 },
  "ławka": { long: 72, short: 22, free: true },
  "pulpit dyrygenta": { long: 40, short: 30, free: true },
  "fortepian": { long: 64, short: 40, free: true },
  "przewrócony regał": { long: 84, short: 24, floor: true },
  "przewrócona szafa": { long: 64, short: 28, floor: true },
  "przewrócona skrzynia": { long: 38, short: 32, floor: true },
  "przewrócony stół": { long: 56, short: 40, floor: true },
  "przewrócone krzesła": { long: 22, short: 22, floor: true },
  "koryto hydroponiczne": { long: 80, short: 30 },
  "zbiornik wody": { long: 40, short: 40 },
  "rury": { long: 70, short: 12 },
  "roślina": { long: 26, short: 26 },
  "drzewko": { long: 30, short: 30 },
  "lampa UV": { long: 50, short: 12 },
  "stoisko": { long: 70, short: 40 },
  "przewrócone stoisko": { long: 70, short: 40, floor: true },
  "lada": { long: 60, short: 26 },
  "dziura": { long: 34, short: 26, free: true, decal: true },
  "kałuża": { long: 40, short: 26, free: true, decal: true },
};
// Rzadkość: szansa, że dany mebel w ogóle się pojawi w pokoju (rzadkie rzeczy są rzadko na mapie)
const V2D_RARITY = { "zbiornik wody": 0.6, "drzewko": 0.5, "lampa UV": 0.7, "stoisko": 0.8, "lada": 0.6, "fortepian": 0.05, "ołtarz": 0.12, "pulpit dyrygenta": 0.12, "stół operacyjny": 0.25, "szafa serwerowa": 0.35,
  "wanna": 0.15, "kanapa": 0.3, "lodówka": 0.35, "piec": 0.3, "kontener": 0.5, "łóżko piętrowe": 0.4, "łóżko polowe": 0.5,
  "ławka": 0.4, "gablota": 0.5, "generator": 0.5, "kuchenka": 0.5, "zlew": 0.5, "wieszak": 0.6, "świecznik": 0.6, "stojak kroplówki": 0.7 };
// Meble ustawiane w rzędach przy jednej ścianie (łóżka, szafy, regały)
const V2D_ROW = new Set(["łóżko", "łóżko piętrowe", "łóżko polowe", "szafka", "szafa", "szafa serwerowa", "regał", "kabinet na dokumenty",
  "szafka narzędziowa", "kontener", "skrzynia", "skrzynka amunicji", "stojak na broń", "lodówka", "zlew", "kuchenka"]);
// Zestawy zależne od typu pomieszczenia: [mebel, min, max]. Min 0 = czasem go nie ma, więc pokoje się różnią.
const V2D_SETS = {
  ice: [["lodowy blok", 2, 3], ["kriokapsuła", 1, 2], ["kriosłup", 1, 2], ["skrzynia", 1, 2], ["generator", 0, 1], ["konsola", 0, 1], ["stojak kroplówki", 0, 1]],
  medical: [["łóżko", 2, 3], ["łóżko polowe", 0, 2], ["łóżko piętrowe", 0, 1], ["szafka", 1, 2], ["konsola", 0, 1], ["skrzynia", 0, 1],
    ["stół operacyjny", 0, 1], ["stojak kroplówki", 1, 2], ["lodówka", 0, 1], ["wanna", 0, 1], ["stolik nocny", 0, 2], ["kosz", 0, 1], ["gaśnica", 0, 1]],
  office: [["biurko", 1, 2], ["kabinet na dokumenty", 1, 2], ["regał", 0, 1], ["przewrócony regał", 0, 1], ["stół konferencyjny", 0, 1],
    ["krzesło", 0, 2], ["fotel", 0, 1], ["gablota", 0, 1], ["terminal", 0, 2], ["szafa serwerowa", 0, 1], ["kosz", 0, 1], ["gaśnica", 0, 1], ["stół", 0, 1]],
  home: [["łóżko", 1, 1], ["szafa", 1, 1], ["przewrócona szafa", 0, 1], ["kanapa", 0, 1], ["fotel", 0, 1], ["stół", 0, 1], ["taboret", 0, 2],
    ["kuchenka", 0, 1], ["zlew", 0, 1], ["lodówka", 0, 1], ["wieszak", 0, 1], ["kosz", 0, 1], ["beczka", 0, 1], ["świecznik", 0, 2], ["łóżko polowe", 0, 1], ["przewrócone krzesła", 0, 1]],
  kitchen: [["stół", 1, 1], ["taboret", 2, 4], ["kuchenka", 1, 1], ["zlew", 1, 1], ["lodówka", 0, 1], ["piec", 0, 1], ["szafka", 0, 1], ["kosz", 0, 1],
    ["beczka", 0, 1], ["stół konferencyjny", 0, 1], ["wieszak", 0, 1], ["przewrócony stół", 0, 1]],
  storage: [["skrzynia", 2, 3], ["kontener", 0, 2], ["skrzynka amunicji", 1, 3], ["stojak na broń", 0, 1], ["regał", 0, 1], ["przewrócona skrzynia", 0, 1],
    ["beczka", 0, 2], ["generator", 0, 1], ["szafka narzędziowa", 0, 1], ["gaśnica", 0, 1], ["kosz", 0, 1]],
  security: [["stojak na broń", 1, 1], ["gablota", 0, 1], ["fotel", 0, 1], ["szafka", 0, 1], ["generator", 0, 1], ["gaśnica", 0, 2], ["beczka", 0, 1],
    ["konsola", 0, 1], ["skrzynka amunicji", 0, 1], ["kontener", 0, 1], ["terminal", 0, 1], ["stół", 0, 1], ["taboret", 0, 2]],
  chapel: [["ołtarz", 1, 1], ["ławka", 2, 4], ["pulpit dyrygenta", 0, 1], ["fortepian", 0, 1], ["świecznik", 2, 4], ["krzesło", 0, 2],
    ["przewrócone krzesła", 0, 1], ["gablota", 0, 1]],
  lab: [["stół operacyjny", 0, 1], ["stół", 1, 1], ["gablota", 1, 2], ["terminal", 1, 2], ["zlew", 0, 1], ["lodówka", 0, 1],
    ["szafa serwerowa", 0, 1], ["kabinet na dokumenty", 0, 1], ["kosz", 0, 1]],
  server: [["szafa serwerowa", 2, 4], ["terminal", 1, 2], ["kontener", 0, 1], ["generator", 0, 1], ["kabinet na dokumenty", 0, 1], ["konsola", 0, 1], ["krzesło", 0, 1]],
  garden: [["koryto hydroponiczne", 2, 3], ["zbiornik wody", 1, 2], ["rury", 1, 2], ["roślina", 3, 5], ["drzewko", 1, 2], ["lampa UV", 1, 2],
    ["skrzynka amunicji", 0, 1], ["kosz", 0, 1], ["taboret", 0, 1], ["beczka", 0, 1]],
  market: [["stoisko", 3, 4], ["przewrócone stoisko", 1, 2], ["lada", 1, 2], ["skrzynia", 1, 2], ["kosz", 0, 2], ["beczka", 0, 1],
    ["przewrócony stół", 0, 1], ["kontener", 0, 1], ["generator", 0, 1], ["gaśnica", 0, 1]],
  industrial: [["skrzynia", 1, 2], ["regał", 0, 1], ["szafka", 0, 1], ["konsola", 0, 1], ["przewrócona skrzynia", 0, 1], ["generator", 0, 1], ["kontener", 0, 2],
    ["beczka", 0, 2], ["szafka narzędziowa", 0, 1], ["piec", 0, 1], ["gaśnica", 0, 1], ["stojak na broń", 0, 1], ["skrzynka amunicji", 0, 1], ["stół", 0, 1]],
};

// Deterministyczny generator (mulberry32 z ziarnem z id pokoju)
function v2dRng(seedStr) {
  let h = 2166136261;
  for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return function () {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Meble przy ścianach (strona 0 góra, 1 lewo, 2 dół, 3 prawo); leżące przewrócone - na podłodze.
// Łóżko dostaje stolik nocny, biurko krzesło przed sobą. Omijają start, drzwi i napis na dole.
// Rozmiar pokoju: duże pokoje (node.big) są 2x szersze i wyższe, reszta jak dotąd
// Duży pokój = 2× ekranu, chyba że node.bigScale mówi inaczej (Serce Sygnału: 1.5×)
// Bazowy rozmiar pokoju 720x420: mały pokój ×1,4 (kamera śledzi postać), duży pokój ×1,2 względem dawnego rozmiaru (bigScale)
function v2dRoomSize(node){const size=baseSize44(node);const small=size[0]===1008&&size[1]===588&&!node?.big;return size.map(v=>Math.round(v*(small?1.5:1.2)))}
function baseSize44(node) { if(hub43(node))return [1880,1100]; if(node?.enemy&&!node.big&&!node.poolOnly&&ENEMIES[node.enemy.id]?.strain==="human"&&!ENEMIES[node.enemy.id]?.boss&&sides28(raidMapKey())&&node.name!=="Aleja Handlowa")return [1540,900]; if(node?.name==="Aleja Handlowa")return [2160,1190]; if(r8Large(node)&&!node.big)return [1480,850]; if (!node || !node.big) return [Math.round(720 * 1.4), Math.round(420 * 1.4)]; const s = (node.bigScale || 2) * 1.2; return [Math.round(720 * s), Math.round(420 * s)]; }
function v2dApplyRoomSize() { const [w, h] = v2dRoomSize(MAP.nodes[raid.node]); V2D.RW = w; V2D.RH = h; }
function v2dFurniture(id, node) {
  const name = (node && node.name) || id;
  // Kolejność ma znaczenie: pierwsze dopasowanie wygrywa
  const SET_RULES = [
    ["ice", /lodow|lodu|krio|pole lodowe|lód/i],
    ["medical", /szpital|chorych|kostnic|aptek|oddzia|kwarantann|izolat|medyczn|ambulans|kriogen|sanitar/i],
    ["server", /serwer|bank danych|deck|kwantow|hakersk|komputer|rdzeń|rdze/i],
    ["garden", /ogród|ogrod|biosfer|hydropon|szklarn|uprawy|zieleni/i],
    ["lab", /laborator|badawcz/i],
    ["chapel", /kaplic|krypt|sanktuar|chór|dormitorium|modlitw/i],
    ["kitchen", /kuchn|stołów|jadaln|kantyn|obozow/i],
    ["security", /barak|wartown|posterun|straż|grod|bram|kontrol|stanowisk|ochron/i],
    ["market", /aleja handl|handlow|targ|bazar|stoisk|sklep|kram/i],
    ["office", /biur|posteru|kancel|dokument|dyspozyt|archiwum|katalog|administr|dowódc/i],
    ["home", /mieszkal|dom|kwater|kabin|osad|wiosk|hab|załog|archiwisty/i],
    ["storage", /hala|hangar|skład|magazyn|skarb|piwnic|dok|ładown|baza|zbrojow|arsena|sortowni|pomp/i],
  ];
  const rule = SET_RULES.find(([, re]) => re.test(name));
  const setKey = raidMapKey()==="titan_mines" ? (/baza|sortown/i.test(name)?"storage":"industrial") : rule ? rule[0] : "industrial";
  const rnd = v2dRng(id);
  const [W, H] = v2dRoomSize(node);
  const out=[];
  if(node!==MAPS.test_arena.nodes[id])return layout43(id,node,W,H,layout23(id,r8Plan(id,node,W,H,out,setKey,rnd),W,H));
  const big = !!(node && node.big);
  const WL = V2D.WALL, D = V2D.DOOR, hd = D / 2, cx = W / 2, cy = H / 2;
  const e = node.exits || [];
  const avoid = [];
  [[cx, 60], [60, cy], [cx, H - 60], [W - 60, cy]].forEach(([x, y]) => avoid.push({ x: x - 70, y: y - 70, w: 140, h: 140 }));
  if (e[0]) avoid.push({ x: cx - hd - 30, y: 0, w: D + 60, h: 120 });
  if (e[2]) avoid.push({ x: cx - hd - 30, y: H - 120, w: D + 60, h: 120 });
  if (e[1]) avoid.push({ x: 0, y: cy - hd - 30, w: 120, h: D + 60 });
  if (e[3]) avoid.push({ x: W - 120, y: cy - hd - 30, w: 120, h: D + 60 });
  avoid.push({ x: cx - 130, y: H - WL - 44, w: 260, h: 44 });
  avoid.push({ x: cx - 130, y: cy - 130, w: 260, h: 260 }); // środek pokoju zawsze wolny (miejsce startu gracza)
  // dźwignia ewakuacji (v2dLeverPos: RW/2+100, RH/2-100) zawsze w wolnym miejscu, nie zasłonięta przez mebel
  if (typeof MAP !== "undefined" && MAP.evac && MAP.evac.lever && MAP.evac.lever.node === id) {
    avoid.push({ x: cx + 100 - 90, y: cy - 100 - 90, w: 180, h: 180 });
  }
  const hit = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
  /* out initialized above */
  const fits = (r, margin = 10) => r.x >= WL && r.y >= WL && r.x + r.w <= W - WL && r.y + r.h <= H - WL
    && !avoid.some((a) => hit(r, a)) && !out.some((o) => hit(r, o, margin));
  const dims = (type, side) => {
    const k = V2D_KIND[type];
    return (side === 0 || side === 2) ? { w: k.long, h: k.short } : { w: k.short, h: k.long };
  };
  const place = (type, side) => {
    const k = V2D_KIND[type];
    if (k.free) {
      const { w, h } = dims(type, 0);
      const r = { x: Math.round(WL + 30 + rnd() * (W - 2 * WL - 60 - w)), y: Math.round(WL + 30 + rnd() * (H - 2 * WL - 60 - h)), w, h, type, side: 0 };
      return fits(r, 12) ? r : null;
    }
    if (k.floor) {
      const { w, h } = dims(type, 0);
      const r = { x: Math.round(WL + 30 + rnd() * (W - 2 * WL - 60 - w)), y: Math.round(WL + 30 + rnd() * (H - 2 * WL - 60 - h)), w, h, type, side: 0, floor: true };
      return fits(r) ? r : null;
    }
    const { w, h } = dims(type, side);
    let x, y;
    if (side === 0) { x = WL + 4 + rnd() * (W - 2 * WL - 8 - w); y = WL + 4; }
    else if (side === 2) { x = WL + 4 + rnd() * (W - 2 * WL - 8 - w); y = H - WL - 4 - h; }
    else if (side === 1) { x = WL + 4; y = WL + 4 + rnd() * (H - 2 * WL - 8 - h); }
    else { x = W - WL - 4 - w; y = WL + 4 + rnd() * (H - 2 * WL - 8 - h); }
    const r = { x: Math.round(x), y: Math.round(y), w, h, type, side };
    return fits(r) ? r : null;
  };
  const addWith = (type, side) => {
    const r = place(type, side);
    if (!r) return null;
    r.broken = rnd() < 0.3;
    out.push(r);
    return r;
  };
  const sideOf = () => Math.floor(rnd() * 4);
  // Rzędy: wybrana ściana, meble ustawiane obok siebie od rogu
  const rowSide = Math.floor(rnd() * 4);
  const rowCursor = [WL + 8, WL + 8, WL + 8, WL + 8];
  const rowPlace = (type) => {
    const { w, h } = dims(type, rowSide);
    const along = (rowSide === 0 || rowSide === 2) ? w : h;
    const pos = rowCursor[rowSide];
    let x, y;
    if (rowSide === 0 || rowSide === 2) { x = pos; y = rowSide === 0 ? WL + 4 : H - WL - 4 - h; }
    else { y = pos; x = rowSide === 1 ? WL + 4 : W - WL - 4 - w; }
    const r = { x: Math.round(x), y: Math.round(y), w, h, type, side: rowSide, broken: rnd() < 0.3 };
    if (!fits(r, 8)) return null;
    out.push(r);
    rowCursor[rowSide] = pos + along + 8 + Math.floor(rnd() * 14);
    return r;
  };

  (V2D_SETS[setKey] || V2D_SETS.industrial).forEach(([type, min, max]) => {
    const count = (big ? 4 : 2) * (min + Math.floor(rnd() * (max - min + 1))); // duży pokój: więcej mebli
    for (let n = 0; n < count; n++) {
      if (rnd() > (V2D_RARITY[type] ?? 1)) continue;
      for (let tries = 0; tries < 30; tries++) {
        let side = V2D_KIND[type].floor ? 0 : sideOf();
        let r = null;
        if (V2D_ROW.has(type) && rnd() < 0.8) r = rowPlace(type);
        if (r) side = r.side; else r = addWith(type, side);
        if (!r) continue;
        // Dodatki: stolik nocny przy łóżku, krzesło przed biurkiem
        if (type === "łóżko") {
          const sx = [r.x + r.w + 6, r.x - 32];
          const sy = [r.y + r.h + 6, r.y - 32];
          const cands = (side === 0 || side === 2)
            ? sx.map((x) => ({ x, y: r.y, w: 26, h: 26, type: "stolik nocny", side }))
            : sy.map((y) => ({ x: r.x, y, w: 26, h: 26, type: "stolik nocny", side }));
          const ok = cands.find((c) => fits(c));
          if (ok) out.push(ok);
        }
        if (type === "biurko") {
          const c = side === 0 ? { x: r.x + r.w / 2 - 10, y: r.y + r.h + 6 }
            : side === 2 ? { x: r.x + r.w / 2 - 10, y: r.y - 26 }
            : side === 1 ? { x: r.x + r.w + 6, y: r.y + r.h / 2 - 10 }
            : { x: r.x - 26, y: r.y + r.h / 2 - 10 };
          const chair = { x: Math.round(c.x), y: Math.round(c.y), w: 20, h: 20, type: "krzesło", side };
          if (fits(chair, 2)) out.push(chair);
        }
        break;
      }
    }
  });
  // Minimum 6 przedmiotów w pokoju: dopełnienie z puli zestawu
  const pool = V2D_SETS[setKey] || V2D_SETS.industrial;
  for (let tries = 0; out.length < 6 && tries < 120; tries++) {
    const [type] = pool[Math.floor(rnd() * pool.length)];
    addWith(type, sideOf());
    if (V2D_KIND[type] && (V2D_KIND[type].free || V2D_KIND[type].floor)) continue;
  }
  // Dziury i kałuże na podłodze: można po nich chodzić (decal = nie blokuje)
  [["dziura", 0.45], ["kałuża", 0.4]].forEach(([type, pr]) => {
    if (rnd() < pr) { const r = place(type, 0); if (r) { r.decal = true; out.push(r); } }
  });
  return layout43(id,node,W,H,layout23(id,out,W,H));
}

// Rysunek mebla w stylu top-down pixel-art: cień, obrys, jasna krawędź, detale. Bez napisów.
function v2dDrawObj(c, o) {
  if(o.wall||o.label)return r8Object(c,o);
  const { type, side } = o;
  const BASE = { "przewrócony regał": "regał", "przewrócona szafa": "szafa", "przewrócona skrzynia": "skrzynia", "przewrócony stół": "stół", "przewrócone krzesła": "krzesło" };
  // Rok 2500: drewniane meble mają polimerowe/metalowe odpowiedniki (poza kaplicą z kamiennymi salami)
  const SCI = { "biurko": "konsola biurowa", "krzesło": "fotel polimerowy", "stół": "stół modułowy", "stół konferencyjny": "stół holo",
    "taboret": "stołek modułowy", "ławka": "ławka kompozytowa", "szafa": "szafa modułowa", "łóżko": "kapsuła snu", "łóżko polowe": "koja polowa",
    "stolik nocny": "szafka nocna", "pulpit dyrygenta": "pulpit holo", "świecznik": "lampa LED", "wieszak": "wieszak modułowy",
    "kanapa": "kanapa modułowa", "skrzynia": "skrzynia transportowa" };
  const base = BASE[type] || type;
  const stoneRoom = v2dFloorKind((MAP.nodes[raid.node] || {}).name) === "stone";
  const kind = !stoneRoom && SCI[base] ? SCI[base] : base;
  let x = o.x, y = o.y;
  const w = o.w, h = o.h;
  c.save();
  if (o.floor) {
    const ang = (((o.x * 13 + o.y * 7) % 31) - 15) * Math.PI / 180;
    c.translate(x + w / 2, y + h / 2);
    c.rotate(ang);
    x = -w / 2; y = -h / 2;
  }
  const rr = (rx, ry, rw, rh, r = 4) => {
    c.beginPath();
    if (c.roundRect) c.roundRect(rx, ry, rw, rh, r); else c.rect(rx, ry, rw, rh);
  };
  const box = (fill, edge, r = 4) => {
    c.fillStyle = "rgba(0,0,0,0.35)";
    rr(x + 3, y + 4, w, h, r); c.fill();
    c.fillStyle = fill;
    rr(x, y, w, h, r); c.fill();
    c.strokeStyle = edge; c.lineWidth = 2;
    rr(x + 1, y + 1, w - 2, h - 2, r); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 4, y + h - 4); c.lineTo(x + 4, y + 4); c.lineTo(x + w - 4, y + 4); c.stroke();
  };
  const pil = (px, py, pw, ph) => { rr(px, py, pw, ph, 3); c.fillStyle = "#f5f5f4"; c.fill(); c.strokeStyle = "#a8a29e"; c.lineWidth = 1; c.stroke(); };
  const line = (x1, y1, x2, y2, col, lw = 1.5) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const disc = (cx, cy, rad, fill, edge) => {
    c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); }
  };
  const long = w >= h;
  switch (kind) {
    case "łóżko": {
      box("#c8842c", "#4a2a0f", 5);
      rr(x + 5, y + 5, w - 10, h - 10, 3); c.fillStyle = "#e7e5e4"; c.fill();
      c.strokeStyle = "#78716c"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#ffffff"; c.strokeStyle = "#a8a29e";
      if (side === 0) rr(x + 9, y + 8, w - 18, 14, 4);
      else if (side === 2) rr(x + 9, y + h - 22, w - 18, 14, 4);
      else if (side === 1) rr(x + 8, y + 9, 14, h - 18, 4);
      else rr(x + w - 22, y + 9, 14, h - 18, 4);
      c.fill(); c.stroke();
      break;
    }
    case "stolik nocny":
      box("#a16207", "#422006", 3);
      disc(x + w / 2, y + h / 2, 7, "#fde68a", "#78350f");
      disc(x + w / 2, y + h / 2, 3, "#fffbeb");
      break;
    case "biurko":
      box("#b45309", "#451a03", 3);
      rr(x + 4, y + 4, w - 8, h - 8, 3); c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 1; c.stroke();
      disc(x + w * 0.35, y + h / 2, Math.min(w, h) * 0.17, "#1f2937", "#030712");
      disc(x + w * 0.68, y + h / 2, 4.5, "#d1d5db", "#6b7280");
      break;
    case "krzesło":
      c.fillStyle = "rgba(0,0,0,0.35)";
      [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]].forEach(([lx, ly]) => { c.fillRect(lx + 2, ly + 2, 3, 3); });
      box("#a16207", "#422006", 5);
      line(x + 4, y + 4, x + w - 4, y + 4, "#78350f", 4);
      break;
    case "kabinet na dokumenty":
      box("#8a8f98", "#27272a", 2);
      line(x + w / 3, y + 3, x + w / 3, y + h - 3, "#52525b");
      line(x + 2 * w / 3, y + 3, x + 2 * w / 3, y + h - 3, "#52525b");
      rr(x + w / 2 - 4, y + h / 2 - 2, 8, 4, 1); c.fillStyle = "#d4d4d8"; c.fill();
      break;
    case "szafa":
      box("#7c4a24", "#2a1608", 3);
      line(x + w / 2, y + 3, x + w / 2, y + h - 3, "#2a1608", 2);
      disc(x + w / 2 - 4, y + h / 2, 2, "#e7c27a");
      disc(x + w / 2 + 4, y + h / 2, 2, "#e7c27a");
      break;
    case "regał":
      box("#6b7280", "#1f2937", 2);
      for (let i = 1; i < 3; i++) line(x + 3, y + (h * i) / 3, x + w - 3, y + (h * i) / 3, "#9ca3af", 2);
      for (let i = 0; i < 4; i++) { c.fillStyle = "#a16207"; c.fillRect(x + 6 + i * (w - 16) / 4, y + 5, 8, 5); }
      break;
    case "skrzynia":
      box("#b7791f", "#451a03", 2);
      line(x + 3, y + h / 3, x + w - 3, y + h / 3, "#78350f", 2);
      line(x + 3, y + 2 * h / 3, x + w - 3, y + 2 * h / 3, "#78350f", 2);
      break;
    case "szafka":
      box("#6b7280", "#1f2937", 2);
      c.fillStyle = "#f59e0b"; c.fillRect(x + 4, y + 4, w - 8, 6);
      line(x + w / 2, y + 12, x + w / 2, y + h - 3, "#374151");
      break;
    case "konsola":
      box("#374151", "#0f172a", 3);
      rr(x + 6, y + 5, w - 12, h - 10, 2); c.fillStyle = "#0e7490"; c.fill();
      line(x + 9, y + 9, x + w - 9, y + 9, "rgba(34,211,238,0.7)", 2);
      break;
    case "koryto hydroponiczne":
      box("#475569", "#1e293b", 3);
      rr(x + 4, y + 4, w - 8, h - 8, 2); c.fillStyle = "#0e7490"; c.fill();
      for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#4ade80" : "#22c55e"; c.beginPath(); c.arc(x + 8 + i * (w - 16) / 8, y + h / 2 + (i % 2 ? 3 : -3), 3.2, 0, Math.PI * 2); c.fill(); }
      break;
    case "zbiornik wody":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#1e3a8a", "#0f172a");
      disc(x + w / 2, y + h / 2, w / 2 - 6, "#38bdf8");
      disc(x + w / 2 - 6, y + h / 2 - 6, 4, "rgba(255,255,255,0.5)");
      break;
    case "rury":
      box("#64748b", "#1e293b", 6);
      for (let i = 1; i < 4; i++) line(x + 4, y + (h * i) / 4, x + w - 4, y + (h * i) / 4, "rgba(15,23,42,0.6)", 1);
      disc(x + 6, y + h / 2, 3, "#fbbf24");
      break;
    case "roślina":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#14532d", "#052e16");
      for (let i = 0; i < 5; i++) { const an = i * 1.25; disc(x + w / 2 + Math.cos(an) * (w / 4), y + h / 2 + Math.sin(an) * (h / 4), 4, "#4ade80"); }
      break;
    case "drzewko":
      disc(x + w / 2, y + h / 2 + 3, w / 4, "#78350f", "#451a03");
      disc(x + w / 2, y + h / 2 - 2, w / 2 - 2, "#166534", "#052e16");
      disc(x + w / 2 - 5, y + h / 2 - 6, 4, "#86efac");
      break;
    case "lampa UV":
      box("#1e1b4b", "#312e81", 3);
      c.save(); c.shadowColor = "#c084fc"; c.shadowBlur = 10; c.fillStyle = "rgba(192,132,252,0.85)";
      c.fillRect(x + 4, y + h / 2 - 2, w - 8, 4); c.restore();
      break;
    case "stoisko":
    case "przewrócone stoisko": {
      const broken = type === "przewrócone stoisko";
      box("#7c4a1e", "#3f2410", 3);
      // markiza w pasy (na długim boku)
      const aw = long ? "x" : "y";
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#f8fafc" : "#dc2626";
        if (long) c.fillRect(x + (w * i) / 8, y + 2, w / 8, h * 0.32);
        else c.fillRect(x + 2, y + (h * i) / 8, w * 0.32, h / 8);
      }
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x + 3, y + h * 0.36, w - 6, 2);
      for (let i = 0; i < 4; i++) disc(x + 8 + i * (w - 16) / 3, y + h * 0.7, 3, ["#facc15", "#22c55e", "#60a5fa", "#f97316"][i]);
      if (broken) { line(x + w * 0.2, y + 4, x + w * 0.5, y + h - 4, "#1c1008", 2); line(x + w * 0.7, y + 6, x + w * 0.9, y + h * 0.6, "#fca5a5", 2); }
      break;
    }
    case "lada":
      box("#6b3d17", "#331a08", 3);
      rr(x + 4, y + 4, w - 8, 8, 2); c.fillStyle = "#a16207"; c.fill();
      disc(x + w * 0.3, y + h * 0.65, 3, "#e5e7eb"); disc(x + w * 0.7, y + h * 0.65, 3, "#fbbf24");
      break;
    case "konsola biurowa":
      box("#475569", "#0f172a", 3);
      rr(x + 5, y + 4, w - 10, h * 0.45, 2); c.fillStyle = "rgba(34,211,238,0.55)"; c.fill();
      disc(x + w * 0.7, y + h * 0.72, 3, "#cbd5e1");
      break;
    case "fotel polimerowy":
      box("#e2e8f0", "#475569", 8);
      rr(x + 6, y + 6, w - 12, h - 12, 6); c.fillStyle = "#94a3b8"; c.fill();
      break;
    case "stół modułowy":
      box("#cbd5e1", "#64748b", 4);
      line(x + 6, y + h / 2, x + w - 6, y + h / 2, "#94a3b8", 2);
      break;
    case "stół holo":
      box("#0f172a", "#22d3ee", 4);
      line(x + 5, y + h / 2, x + w - 5, y + h / 2, "rgba(34,211,238,0.7)", 2);
      break;
    case "stołek modułowy":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#94a3b8", "#334155");
      disc(x + w / 2, y + h / 2, w / 2 - 5, "#cbd5e1");
      break;
    case "ławka kompozytowa":
      box("#64748b", "#1e293b", 3);
      for (let i = 1; i < 4; i++) line(x + 4, y + (h * i) / 4, x + w - 4, y + (h * i) / 4, "#334155", 1.5);
      break;
    case "szafa modułowa":
      box("#64748b", "#1e293b", 2);
      line(x + w / 2, y + 3, x + w / 2, y + h - 3, "#1e293b", 2);
      disc(x + w / 2 - 4, y + h / 2, 1.8, "#e2e8f0"); disc(x + w / 2 + 4, y + h / 2, 1.8, "#e2e8f0");
      break;
    case "kapsuła snu":
      box("#e2e8f0", "#475569", 10);
      rr(x + 8, y + 8, w - 16, h - 16, 8); c.fillStyle = "rgba(56,189,248,0.35)"; c.fill();
      break;
    case "koja polowa":
      box("#94a3b8", "#334155", 3);
      line(x + 4, y + h / 2, x + w - 4, y + h / 2, "#64748b", 2);
      break;
    case "szafka nocna":
      box("#64748b", "#1e293b", 3);
      disc(x + w / 2, y + h / 2, 4, "#7dd3fc", "#0c4a6e");
      break;
    case "pulpit holo":
      box("#0f172a", "#22d3ee", 3);
      rr(x + 5, y + 4, w - 10, h - 8, 2); c.fillStyle = "rgba(34,211,238,0.35)"; c.fill();
      break;
    case "lampa LED":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#e0f2fe", "#38bdf8");
      disc(x + w / 2, y + h / 2, 3, "#ffffff");
      break;
    case "wieszak modułowy":
      line(x + 2, y + h / 2, x + w - 2, y + h / 2, "#64748b", 3);
      for (let i = 0; i < 5; i++) disc(x + 6 + (i * (w - 12)) / 4, y + h / 2, 2.5, "#7dd3fc");
      break;
    case "kanapa modułowa":
      box("#475569", "#1e293b", 6);
      rr(x + 6, y + 6, w - 12, h / 2 - 8, 4); rr(x + 6, y + h / 2 + 2, w - 12, h / 2 - 8, 4); c.fillStyle = "#64748b"; c.fill();
      break;
    case "skrzynia transportowa":
      box("#d97706", "#78350f", 2);
      line(x + 3, y + h / 2, x + w - 3, y + h / 2, "#78350f", 2);
      break;
    case "lodowy blok":
      box("rgba(186,230,253,0.85)", "#38bdf8", 4);
      line(x + 5, y + 5, x + w * 0.5, y + 5, "rgba(255,255,255,0.8)", 2);
      break;
    case "kriokapsuła":
      box("#e0f2fe", "#0369a1", 12);
      rr(x + 6, y + 8, w - 12, h - 16, 8); c.fillStyle = "rgba(56,189,248,0.5)"; c.fill();
      break;
    case "kriosłup":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "rgba(125,211,252,0.6)", "#38bdf8");
      disc(x + w / 2, y + h / 2, 3, "#ffffff");
      break;
    case "łóżko piętrowe": {
      box("#8b5a2b", "#3b1d08", 4);
      if (long) { line(x + 4, y + h / 2, x + w - 4, y + h / 2, "#3b1d08", 2); pil(x + 6, y + 5, 14, h - 10); pil(x + w - 20, y + 5, 14, h - 10); }
      else { line(x + w / 2, y + 4, x + w / 2, y + h - 4, "#3b1d08", 2); pil(x + 5, y + 6, w - 10, 14); pil(x + 5, y + h - 20, w - 10, 14); }
      break;
    }
    case "łóżko polowe":
      box("#78716c", "#292524", 3);
      if (long) pil(x + 5, y + 5, 14, h - 10); else pil(x + 5, y + 5, w - 10, 14);
      line(x + w * 0.4, y + 3, x + w * 0.4, y + h - 3, "#57534e", 2);
      break;
    case "szafa serwerowa":
      box("#111827", "#030712", 2);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "#22c55e" : "#ef4444"; c.fillRect(x + 5, y + 4 + i * (h - 8) / 5, 3, 3); }
      line(x + w / 2, y + 3, x + w / 2, y + h - 3, "#374151", 1.5);
      break;
    case "szafka narzędziowa":
      box("#b91c1c", "#450a0a", 2);
      for (let i = 1; i < 3; i++) line(long ? x + (w * i) / 3 : x + 3, long ? y + 3 : y + (h * i) / 3, long ? x + (w * i) / 3 : x + w - 3, long ? y + h - 3 : y + (h * i) / 3, "#7f1d1d", 2);
      rr(x + w / 2 - 3, y + h / 2 - 2, 6, 4, 1); c.fillStyle = "#e5e7eb"; c.fill();
      break;
    case "skrzynka amunicji":
      box("#4d5b3a", "#1c2414", 2);
      c.fillStyle = "#d4a017"; c.fillRect(x + 4, y + h / 2 - 2, w - 8, 4);
      break;
    case "kontener":
      box("#475569", "#0f172a", 2);
      for (let i = 1; i < 8; i++) { if (long) line(x + (w * i) / 8, y + 3, x + (w * i) / 8, y + h - 3, "rgba(255,255,255,0.15)", 1.5); else line(x + 3, y + (h * i) / 8, x + w - 3, y + (h * i) / 8, "rgba(255,255,255,0.15)", 1.5); }
      break;
    case "beczka":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#92400e", "#451a03");
      disc(x + w / 2, y + h / 2, w / 2 - 6, "#b45309");
      disc(x + w / 2, y + h / 2, 3, "#451a03");
      break;
    case "kosz":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#52525b", "#18181b");
      disc(x + w / 2, y + h / 2, w / 2 - 5, "#27272a");
      break;
    case "terminal":
      box("#1f2937", "#030712", 2);
      rr(x + 4, y + 4, w - 8, h - 8, 2); c.fillStyle = "#0c4a6e"; c.fill();
      line(x + 7, y + 8, x + w - 7, y + 8, "#7dd3fc", 1.5);
      line(x + 7, y + 13, x + w - 12, y + 13, "#7dd3fc", 1.5);
      line(x + 7, y + 18, x + w - 16, y + 18, "#7dd3fc", 1.5);
      break;
    case "gablota":
      box("#a8a29e", "#44403c", 2);
      rr(x + 5, y + 5, w - 10, h - 10, 2); c.fillStyle = "rgba(186,230,253,0.35)"; c.fill();
      disc(x + w / 2, y + h / 2, 4, "#fbbf24");
      break;
    case "stojak na broń":
      box("#57534e", "#1c1917", 2);
      for (let i = 0; i < 4; i++) { c.fillStyle = "#0c0a09"; if (long) c.fillRect(x + 8 + i * (w - 16) / 3, y + 4, 4, h - 8); else c.fillRect(x + 4, y + 8 + i * (h - 16) / 3, w - 8, 3); }
      break;
    case "stojak kroplówki":
      disc(x + w / 2, y + h / 2, w / 2 - 2, "rgba(0,0,0,0)", "#94a3b8");
      disc(x + w / 2, y + h / 2, 2, "#38bdf8");
      break;
    case "lodówka":
      box("#e5e7eb", "#6b7280", 2);
      line(x + 3, y + h * 0.35, x + w - 3, y + h * 0.35, "#9ca3af", 2);
      c.fillStyle = "#6b7280"; c.fillRect(x + w - 7, y + 6, 2, 10);
      break;
    case "kuchenka":
      box("#374151", "#111827", 2);
      [[0.3, 0.35], [0.7, 0.35], [0.3, 0.7], [0.7, 0.7]].forEach(([px, py]) => disc(x + w * px, y + h * py, 4, "#111827", "#f97316"));
      break;
    case "zlew":
      box("#cbd5e1", "#475569", 3);
      rr(x + 6, y + 6, w - 12, h - 12, 6); c.fillStyle = "#64748b"; c.fill();
      break;
    case "piec":
      disc(x + w / 2, y + h / 2, w / 2 - 2, "#57534e", "#1c1917");
      disc(x + w / 2, y + h / 2, w / 4, "#f97316");
      disc(x + w / 2, y + h / 2, w / 8, "#fde68a");
      break;
    case "wanna":
      box("#f8fafc", "#94a3b8", 14);
      rr(x + 6, y + 6, w - 12, h - 12, 12); c.fillStyle = "#e0f2fe"; c.fill(); c.strokeStyle = "#7dd3fc"; c.stroke();
      break;
    case "kanapa":
      box("#7c2d12", "#431407", 6);
      if (long) { rr(x + 6, y + 6, w / 2 - 8, h - 12, 4); rr(x + w / 2 + 2, y + 6, w / 2 - 8, h - 12, 4); }
      else { rr(x + 6, y + 6, w - 12, h / 2 - 8, 4); rr(x + 6, y + h / 2 + 2, w - 12, h / 2 - 8, 4); }
      c.fillStyle = "#9a3412"; c.fill(); c.strokeStyle = "#431407"; c.lineWidth = 1.5; c.stroke();
      break;
    case "fotel":
      box("#4b5563", "#1f2937", 10);
      rr(x + 6, y + 6, w - 12, h - 12, 8); c.fillStyle = "#6b7280"; c.fill();
      break;
    case "taboret":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#a16207", "#422006");
      disc(x + w / 2, y + h / 2, w / 2 - 5, "#ca8a04");
      break;
    case "wieszak":
      line(x + 2, y + h / 2, x + w - 2, y + h / 2, "#78350f", 3);
      for (let i = 0; i < 5; i++) disc(x + 6 + (i * (w - 12)) / 4, y + h / 2, 2.5, "#fde68a");
      break;
    case "generator":
      box("#eab308", "#713f12", 3);
      for (let i = 0; i < 4; i++) line(x + 6, y + 8 + (i * (h - 16)) / 3, x + w - 6, y + 8 + (i * (h - 16)) / 3, "#422006", 2);
      break;
    case "gaśnica":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#dc2626", "#7f1d1d");
      disc(x + w / 2, y + h / 2, 3, "#fca5a5");
      break;
    case "świecznik":
      disc(x + w / 2, y + h / 2, w / 2 - 1, "#fef3c7", "#a16207");
      disc(x + w / 2, y + h / 2, 3, "#f97316");
      break;
    case "stół operacyjny":
      box("#cbd5e1", "#64748b", 3);
      line(x + 4, y + h / 2, x + w - 4, y + h / 2, "#94a3b8", 2);
      disc(x + w / 2, y + h / 2, 5, "#f8fafc");
      break;
    case "stół":
      box("#92400e", "#451a03", 4);
      [[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]].forEach(([lx, ly]) => disc(x + lx, y + ly, 3, "#451a03"));
      break;
    case "stół konferencyjny":
      box("#78350f", "#451a03", 4);
      for (let i = 0; i < 4; i++) { disc(x + (w * (i + 1)) / 5, y + 5, 3, "#a16207"); disc(x + (w * (i + 1)) / 5, y + h - 5, 3, "#a16207"); }
      break;
    case "ołtarz":
      box("#e7e5e4", "#a8a29e", 3);
      rr(x + w / 2 - 10, y + 6, 20, h - 12, 2); c.fillStyle = "#facc15"; c.fill(); c.strokeStyle = "#a16207"; c.stroke();
      break;
    case "ławka":
      box("#78350f", "#431407", 2);
      line(x + 3, y + h / 2, x + w - 3, y + h / 2, "#451a03", 2);
      break;
    case "pulpit dyrygenta":
      box("#4a3520", "#1c1208", 3);
      rr(x + 6, y + 5, w - 12, h - 10, 2); c.fillStyle = "#fef3c7"; c.fill();
      break;
    case "fortepian":
      box("#0a0a0a", "#000000", 12);
      rr(x + w * 0.5, y + h * 0.35, w * 0.45, h * 0.3, 2); c.fillStyle = "#f8fafc"; c.fill();
      break;
    case "dziura": {
      c.translate(x + w / 2, y + h / 2);
      c.fillStyle = "rgba(0,0,0,0.5)";
      c.beginPath(); c.ellipse(0, 2, w / 2 + 2, h / 2 + 1, 0, 0, Math.PI * 2); c.fill();
      const g = c.createRadialGradient(0, 0, 2, 0, 0, w / 2);
      g.addColorStop(0, "#020617"); g.addColorStop(1, "#334155");
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#475569"; c.lineWidth = 1.5; c.stroke();
      c.translate(-(x + w / 2), -(y + h / 2));
      break;
    }
    case "kałuża": {
      // Nieregularny plusk: wielokąt z drganiem brzegu, ciemna woda, smuga odbicia, pierścienie fal
      const cx0 = x + w / 2, cy0 = y + h / 2, pts = 12;
      c.beginPath();
      for (let i = 0; i <= pts; i++) {
        const an = (i / pts) * Math.PI * 2;
        const k = 0.78 + 0.22 * Math.sin(an * 3 + o.x * 0.7) * Math.cos(an * 2 + o.y * 0.3);
        const px = cx0 + Math.cos(an) * (w / 2) * k, py = cy0 + Math.sin(an) * (h / 2) * k;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath();
      const wg = c.createRadialGradient(cx0 - 4, cy0 - 3, 2, cx0, cy0, Math.max(w, h) / 2);
      wg.addColorStop(0, "rgba(56,120,160,0.85)"); wg.addColorStop(1, "rgba(15,40,60,0.9)");
      c.fillStyle = wg; c.fill();
      c.strokeStyle = "rgba(8,20,32,0.9)"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "rgba(186,230,253,0.35)";
      c.beginPath(); c.ellipse(cx0 - w * 0.14, cy0 - h * 0.12, w * 0.16, h * 0.05, -0.35, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(186,230,253,0.25)"; c.lineWidth = 1;
      c.beginPath(); c.ellipse(cx0 + w * 0.1, cy0 + h * 0.1, w * 0.22, h * 0.16, 0.2, 0, Math.PI * 2); c.stroke();
      break;
    }
    default:
      box("#334155", "#0b1120", 3);
  }
  if (o.broken) {
    // Zniszczenie: wyszczerbiony róg, pęknięcia, odłamki
    c.fillStyle = "#0b192c";
    c.beginPath(); c.moveTo(x + w - 9, y + h); c.lineTo(x + w, y + h - 9); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    c.strokeStyle = "rgba(15,23,42,0.85)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x + w * 0.25, y); c.lineTo(x + w * 0.35, y + h * 0.4); c.lineTo(x + w * 0.3, y + h * 0.6); c.lineTo(x + w * 0.45, y + h); c.stroke();
    c.fillStyle = "rgba(120,53,15,0.8)";
    c.fillRect(x + w * 0.7, y + h * 0.2, 3, 2); c.fillRect(x + w * 0.2, y + h * 0.75, 2, 2);
    c.fillStyle = "rgba(15,23,42,0.5)"; c.beginPath(); c.arc(x + w * 0.6, y + h * 0.5, 3, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// Kolizja kółka gracza z meblami (meble powiększone o promień)
function v2dBlocked(x, y) {
  const r = V2D.R;
  return V2D.obs.some((o) => x > o.x - r && x < o.x + o.w + r && y > o.y - r && y < o.y + o.h + r);
}

function getViewMode() {
  try { return localStorage.getItem("viewMode") === "simple" ? "simple" : "2d"; } catch (e) { return "2d"; } // domyślnie 2D
}

function toggleViewMode() {
  try { localStorage.setItem("viewMode", getViewMode() === "2d" ? "simple" : "2d"); } catch (e) {}
  refreshViewModeButton();
}

function refreshViewModeButton() {
  const b = document.getElementById("btn-view-mode");
  if (b) b.textContent = getViewMode() === "2d" ? "Tryb widoku: 2D (z góry)" : "Tryb widoku: Uproszczony";
}

// 2D działa tylko w czasie eksploracji (nie w walce, skradaniu, wyborze ani po końcu rajdu)
function is2DActive() {
  return getViewMode() === "2d" && typeof raid !== "undefined" && !!raid && !raid.over && !raid.enemy && !raid.stealthMode && !raid.choice;
}

function v2dSpawn() {
  v2dApplyRoomSize();
  V2D.vx = 0; V2D.vy = 0; V2D.dust = [];
  const node = MAP.nodes[raid.node];
  const j = node && node.exits ? node.exits.indexOf(raid.from) : -1;
  const m = 60, cx = V2D.RW / 2, cy = V2D.RH / 2;
  // Wchodzimy przez drzwi prowadzące z powrotem do poprzedniego pokoju
  const spots = [[cx, m], [m, cy], [cx, V2D.RH - m], [V2D.RW - m, cy]];
  [V2D.x, V2D.y] = j >= 0 ? spots[j] : [cx, cy];
  v2dUpdateCamera();
  V2D.nodeId = raid.node;
  V2D.lock = -1;
  const allFurn = v2dFurniture(raid.node, MAP.nodes[raid.node]);
  V2D.obs = allFurn.filter((o) => !o.decal);
  if(hub43(node)&&v2dBlocked(V2D.x,V2D.y)){V2D.x=cx;V2D.y=cy+195;v2dUpdateCamera()}
  r8Enter();enter28();R8.seal28=V2D.obs.find(o=>o.seal28);
  placeStation22();placeVent23(cx,cy);
  V2D.decals = allFurn.filter((o) => o.decal);
  if (typeof v2lEnsureRoom === "function") v2lEnsureRoom(raid.node, V2D.obs);
  if (typeof V2C !== "undefined") V2C.bullets = [];
}

function v2dAtWall(side) {
  const r = V2D.R + 0.5;
  if (side === 0) return V2D.y <= r;
  if (side === 2) return V2D.y >= V2D.RH - r;
  if (side === 1) return V2D.x <= r;
  return V2D.x >= V2D.RW - r;
}

function v2dInSpan(side) {
  const half = V2D.DOOR / 2 - 6;
  if (side % 2 === 0) return Math.abs(V2D.x - V2D.RW / 2) <= half;
  return Math.abs(V2D.y - V2D.RH / 2) <= half;
}

// Czas w trybie 2D (sekundy): burza = liczba pokoi × 11 s, -25 s za każde 10 odwiedzonych pokoi
function v2dStormUpdate(dt) {
  if (!raid || raid.over) return;
  if (raid.testMode) return; // devTestPlace: burza wyłączona na stałe
  // Burza (Tytan) przychodzi 2x później niż dotąd; tlen na statkach bez zmian
  const stormMul = ["gas","storm"].includes(raidEventKind()) ? 2 : 1;
  if (raid.stormT === undefined) {
    raid.stormT = Object.keys(MAP.nodes || {}).length * 11 * stormMul;
    raid.stormVisited = {};
    raid.stormMilestone = 0;
    raid.elapsed2d = 0;
  }
  raid.elapsed2d += dt;
  raid.stormVisited[raid.node] = true;
  const ms = Math.floor(Object.keys(raid.stormVisited).length / 10);
  while (raid.stormMilestone < ms) {
    raid.stormMilestone++;
    raid.stormT -= 25 * stormMul;
    log(raidEventKind()==="gas"?"Spada ciśnienie w rurociągu. Wyciek nastąpi 50 s wcześniej.":"Dziesięć pokoi za tobą: burza przyspiesza (-50 s).", "warn");
  }
  const kind = raidEventKind();
  if (kind === null) return; // bez burzy i tlenu
  if (raid.stormT > 0) { raid.stormT -= dt; return; }
  if (kind === "oxygen") { raid.oxyT = (raid.oxyT || 0) + dt; oxyUpdate(); return; }
  raid.stormHit = (raid.stormHit || 0) - dt;
  // Burza w 2D (tylko Tytan): 3 HP co 6 s
  if (raid.stormHit <= 0) { raid.stormHit = 6; if(kind==="gas"){damage(v2dToxic(3),"wyciek gazu","danger");gunSound(112,.6,.05,V2D.x,1600)}else damage(3, "burza", "danger"); }
}
// === Efekty 2D: wstrząs, czerwony błysk, burza, pasek przeszukiwania ===
const V2FX = { ox: 0, oy: 0, shake: 0, flash: 0, fade: 0, hitstop: 0, bossWarn: 0, bubbles: [], motes: [], decals: [], rain: [], lightT: 0, lightCd: 4, casings: [], blood: [], steps: [], stepT: 0, wind: [], bolt: null, prevSearch: null, pulse: 0, muzzle: null };
// Krople krwi gracza przy trafieniu
function v2dSpawnBlood(n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90;
    V2FX.blood.push({ x: V2D.x, y: V2D.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.55 + Math.random() * 0.3 });
  }
}
// Łuska wyrzucona z broni: odbija się z grawitacją
function v2dOnShot(aim, kick=1.25) {
  r8Fire(aim,kick);
  const side = Math.random() < 0.5 ? -1 : 1;
  V2FX.casings.push({ x: V2D.x - aim.y * 6 * side, y: V2D.y + aim.x * 6 * side, vx: -aim.y * side * (50 + Math.random() * 30), vy: -60 - Math.random() * 40, t: 0, life: 3.4, floorY: V2D.y+12 });
  V2FX.muzzle = { x: V2D.x + aim.x * (V2D.R + 6), y: V2D.y + aim.y * (V2D.R + 6), ang: Math.atan2(aim.y, aim.x), t: 0 };
  const impulse=1+1.6*kick;
  V2FX.kx = -aim.x * impulse; V2FX.ky = -aim.y * impulse; // odrzut: kadr szarpnie w przeciwną stronę
}
// Błyskawica: ostra linia od góry do losowego punktu
function v2dMakeBolt() {
  const x0 = Math.random() * V2D.W, pts = [[x0, 0]];
  let x = x0, y = 0;
  while (y < V2D.H * 0.75) { y += 22 + Math.random() * 18; x += (Math.random() - 0.5) * 40; pts.push([x, y]); }
  return pts;
}
function v2dOnDamage(n) {
  fxRing(V2D.x, V2D.y, "#f87171", 26); // uderzenie wokół postaci
  V2FX.shake = Math.min(10, V2FX.shake + 3 + (Number(n) || 0) * 0.4);
  V2FX.flash = Math.min(1, V2FX.flash + 0.5);
  v2dSpawnBlood(6);
}
function v2dFxUpdate(dt) {
  V2FX.pulse += dt;
  // Łuski: lot z grawitacją, po zatrzymaniu znikają
  if (V2FX.muzzle && (V2FX.muzzle.t += dt) > 0.08) V2FX.muzzle = null;
  V2FX.casings = V2FX.casings.filter((k) => (k.t += dt) < k.life);
  V2FX.casings.forEach((k) => { k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 360 * dt; if (k.y > k.floorY) { k.y = k.floorY; k.vy *= -0.4; k.vx *= 0.6; } });
  V2FX.blood = V2FX.blood.filter((d) => (d.t += dt) < d.life);
  V2FX.decals = (V2FX.decals || []).filter((d) => (d.t += dt) < 25); // ślady znikają po 25 s
  if (V2FX.motes.length < 26) V2FX.motes.push({ x: Math.random() * V2D.W, y: Math.random() * V2D.H, r: 0.6 + Math.random() * 1.2, ph: Math.random() * 6 });
  V2FX.motes.forEach((m) => { m.x += (Math.sin(m.ph + V2FX.pulse) * 6 + 4) * dt; m.y -= 3 * dt; if (m.y < -4) m.y = V2D.H + 4; });
  V2FX.blood.forEach((d) => { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.9; d.vy *= 0.9; });
  // Ślady kroków: rozchodzący się pierścień co 0.25 s przy chodzeniu
  V2FX.steps = V2FX.steps.filter((s) => (s.t += dt) < 0.45);
  if ((V2D.speedK || 0) > 0.4) { V2FX.stepT -= dt; if (V2FX.stepT <= 0) { V2FX.stepT = 0.25; V2FX.steps.push({ x: V2D.x, y: V2D.y + V2D.R * 0.9, t: 0 }); } }
  // Koniec przeszukiwania: iskry przy meblu
  if (V2L && V2L.search) V2FX.prevSearch = V2L.search;
  else if (V2FX.prevSearch) {
    const s = V2FX.prevSearch; V2FX.prevSearch = null;
    if (s.node === raid.node && s.o) for (let i = 0; i < 14; i++) fxSpark(s.o.x + s.o.w / 2, s.o.y + s.o.h / 2, i % 2 ? "#fde68a" : "#ffffff", 1);
  }
  V2FX.shake = Math.max(0, V2FX.shake - 40 * dt);
  V2FX.flash = Math.max(0, V2FX.flash - 2.2 * dt);
  V2FX.ox = V2FX.shake > 0.1 ? (Math.random() - 0.5) * V2FX.shake : 0;
  V2FX.oy = V2FX.shake > 0.1 ? (Math.random() - 0.5) * V2FX.shake : 0;
  V2FX.kx = (V2FX.kx || 0) * Math.exp(-14 * dt); V2FX.ky = (V2FX.ky || 0) * Math.exp(-14 * dt);
  V2FX.ox += V2FX.kx; V2FX.oy += V2FX.ky;
  V2FX.hitDirs = (V2FX.hitDirs || []).map((h) => ({ ...h, t: h.t - dt })).filter((h) => h.t > 0);
  const storm = v2dStormLevel();if(raidEventKind()==="gas"){V2FX.lightT=0;return}
  if (raidEventKind() === "oxygen") { // tlen: zamiast deszczu pęcherzyki unoszące się w górę, bez błyskawic
    V2FX.rain = []; V2FX.wind = []; V2FX.lightT = 0;
    if (storm > 0 && V2FX.bubbles.length < 40) V2FX.bubbles.push({ x: Math.random() * V2D.W, y: V2D.H + 10, v: 30 + Math.random() * 40, ph: Math.random() * 6 });
    V2FX.bubbles.forEach((b) => { b.y -= b.v * dt; b.x += Math.sin(b.ph + performance.now() / 400) * 0.4; });
    V2FX.bubbles = V2FX.bubbles.filter((b) => b.y > -10);
    return;
  }
  V2FX.bubbles = [];
  if (storm > 0) {
    if (V2FX.rain.length < 90) V2FX.rain.push({ x: Math.random() * (V2D.W + 80) - 40, y: Math.random() * V2D.H, v: 420 + Math.random() * 260 });
    V2FX.rain.forEach((d) => { d.y += d.v * dt; d.x -= d.v * 0.35 * dt; });
    V2FX.rain = V2FX.rain.filter((d) => d.y < V2D.H + 10 && d.x > -40);
    V2FX.lightCd -= dt;
    if (V2FX.lightCd <= 0) { V2FX.lightCd = 4 + Math.random() * 5; V2FX.lightT = 0.16; V2FX.bolt = v2dMakeBolt(); V2FX.shake = Math.min(10, V2FX.shake + 2.5); }
    V2FX.lightT = Math.max(0, V2FX.lightT - dt);
  } else { V2FX.rain = []; V2FX.lightT = 0; V2FX.wind = []; }
  if (storm > 0 && V2FX.wind.length < 14) V2FX.wind.push({ x: Math.random() * V2D.W, y: Math.random() * V2D.H, len: 30 + Math.random() * 50 });
  V2FX.wind.forEach((w) => { w.x += 120 * dt; if (w.x > V2D.W + 60) { w.x = -60; w.y = Math.random() * V2D.H; } });
}
// Poziom burzy 0..1: 0 przed burzą, rośnie w ostatnich 30 s i w czasie burzy
function v2dStormLevel() {
  if (!raid || raid.stormT === undefined) return 0;
  if (raid.stormT <= 0) return 1;
  return raid.stormT < 30 ? 1 - raid.stormT / 30 : 0;
}
// Tlen: ciemna winieta (w przerwie czerwona) i unoszące się pęcherzyki
function v2dDrawOxyFx(c, W, H, s) {
  const out = raid.stormT <= 0, t = performance.now() / 1000;
  c.save();
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, out ? "rgba(69,10,10,0.6)" : "rgba(8,47,73,0.45)");
  c.globalAlpha = Math.max(0.35, s); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (out) { c.globalAlpha = 1; c.fillStyle = `rgba(248,113,113,${(0.05 + 0.05 * Math.sin(t * 3)).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  c.globalAlpha = 1; c.strokeStyle = "rgba(186,230,253,0.55)"; c.lineWidth = 1.5; c.beginPath();
  V2FX.bubbles.forEach((b) => { c.moveTo(b.x + 3 + (b.ph % 2), b.y); c.arc(b.x, b.y, 3 + (b.ph % 2), 0, Math.PI * 2); });
  c.stroke();
  c.restore();
}
// Efekty dodatkowe: przyciemnienie przy zmianie pokoju, czerwona winieta przy niskim HP, ostrzeżenie o bossie
function v2dDrawExtraFx(c, W, H) {
  if ((V2D.spaczT || 0) > 0) { // Spaczenie: fioletowe zaciemnienie ekranu
    c.save(); c.fillStyle = `rgba(30,0,40,${(0.35 + 0.1 * Math.sin(performance.now() / 150)).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore();
  }
  const t = performance.now() / 1000;
  c.save();
  c.fillStyle = "rgba(186,230,253,0.35)"; V2FX.motes.forEach((m) => { c.beginPath(); c.arc(m.x, m.y, m.r, 0, Math.PI * 2); c.fill(); }); // drobinki w powietrzu
  const roomE = V2C.rooms && V2C.rooms[raid.node]; // wrogowie poza ekranem: czerwony znacznik na krawędzi
  if (roomE) roomE.enemies.forEach((en) => {
    if (!en.alive || !en.aware || en.dying) return;
    const sx = en.x - (V2D.camX || 0) + (V2FX.ox || 0), sy = en.y - (V2D.camY || 0) + (V2FX.oy || 0);
    if (sx >= 4 && sx <= W - 4 && sy >= 4 && sy <= H - 4) return;
    const ex = Math.min(W - 14, Math.max(14, sx)), ey = Math.min(H - 14, Math.max(14, sy)), a = Math.atan2(sy - ey, sx - ex);
    c.fillStyle = "rgba(248,113,113,0.85)"; c.beginPath();
    c.moveTo(ex + Math.cos(a) * 9, ey + Math.sin(a) * 9); c.lineTo(ex + Math.cos(a + 2.5) * 6, ey + Math.sin(a + 2.5) * 6); c.lineTo(ex + Math.cos(a - 2.5) * 6, ey + Math.sin(a - 2.5) * 6);
    c.closePath(); c.fill();
  });
  // Linia celowania: przerywana, od postaci w kierunku patrzenia
  if (V2D.face) {
    const px = V2D.x - (V2D.camX || 0) + (V2FX.ox || 0), py = V2D.y - (V2D.camY || 0) + (V2FX.oy || 0);
    const fl = Math.hypot(V2D.face.x, V2D.face.y) || 1;
    c.setLineDash([3, 5]); c.strokeStyle = "rgba(186,230,253,0.25)"; c.lineWidth = 1; c.beginPath();
    c.moveTo(px + (V2D.face.x / fl) * V2D.R * 1.15, py + (V2D.face.y / fl) * V2D.R * 1.15);
    // Długość linii = faktyczny zasięg aktywnej broni białej (lub pięści)
    const mel = typeof v2cMeleeWeapon === "function" ? v2cMeleeWeapon() : null;
    const reach = mel && typeof v2cMeleeMerge === "function" ? v2cMeleeMerge(mel.spec, mel.w).reach : 80;
    c.lineTo(px + (V2D.face.x / fl) * (V2D.R * 1.15 + reach), py + (V2D.face.y / fl) * (V2D.R * 1.15 + reach)); c.stroke(); c.setLineDash([]);
    // Wycinek zasięgu zwarcia (zasięg x kąt łuku) – widoczny w kadrze
    if (mel) {
      const arcR = v2cMeleeMerge(mel.spec, mel.w).arc * Math.PI / 180;
      const base = Math.atan2(V2D.face.y, V2D.face.x);
      c.save();
      const ip = V2D.R * 1.15, rr = ip + reach; // wycinek startuje na krawędzi postaci, koniec = zasięg trafienia
      c.fillStyle = "rgba(186,230,253,0.096)"; c.strokeStyle = "rgba(186,230,253,0.36)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(px, py, ip, base - arcR / 2, base + arcR / 2);
      c.arc(px, py, rr, base + arcR / 2, base - arcR / 2, true); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }
  // Pokój wyczyszczony: zielony błysk krawędzi (1,5 s)
  const rc = V2C.rooms && V2C.rooms[raid.node];
  if (rc && rc.cleared) {
    if (rc.clearAt === undefined) rc.clearAt = performance.now();
    const left = 1 - (performance.now() - rc.clearAt) / 1500;
    if (left > 0) { c.globalAlpha = left * 0.6; c.strokeStyle = "#4ade80"; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); }
  }
  if (V2FX.hitDirs && V2FX.hitDirs.length) { // klin wskazuje, skąd przyszło trafienie
    const px = V2D.x - (V2D.camX || 0) + (V2FX.ox || 0), py = V2D.y - (V2D.camY || 0) + (V2FX.oy || 0);
    V2FX.hitDirs.forEach((h) => {
      const a = Math.atan2(h.y - V2D.y, h.x - V2D.x), d = 46;
      c.globalAlpha = Math.min(1, h.t / 0.5); c.fillStyle = "#f87171"; c.beginPath();
      c.moveTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
      c.lineTo(px + Math.cos(a + 0.5) * (d + 16), py + Math.sin(a + 0.5) * (d + 16));
      c.lineTo(px + Math.cos(a - 0.5) * (d + 16), py + Math.sin(a - 0.5) * (d + 16));
      c.closePath(); c.fill();
    });
    c.globalAlpha = 1;
  }
  if (V2FX.fade > 0) { c.globalAlpha = Math.min(1, V2FX.fade / 0.35); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); }
  const mx = typeof raidMaxHp === "function" ? raidMaxHp() : 100, frac = mx > 0 ? raid.hp / mx : 1;
  if (raid.hp > 0 && frac < 0.3) {
    const a = ((0.3 - frac) / 0.3) * (0.45 + 0.25 * Math.sin(t * 6));
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(220,38,38,${a.toFixed(3)})`);
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (V2FX.bossWarn > 0) {
    c.globalAlpha = Math.min(1, V2FX.bossWarn);
    c.fillStyle = "rgba(127,29,29,0.85)"; c.fillRect(W / 2 - 170, H * 0.38, 340, 36);
    c.fillStyle = "#fecaca"; c.font = "bold 16px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("BOSS W POMIESZCZENIU", W / 2, H * 0.38 + 18);
  }
  c.restore();
}
function v2dDrawStormFx(c, W, H) {
  v2dDrawExtraFx(c, W, H);
  const s = v2dStormLevel();if(raidEventKind()==="gas"){if(s>0)gas44(c,W,H,s);return}
  if (raidEventKind() === "oxygen") { if (s > 0) v2dDrawOxyFx(c, W, H, s); return; }
  if (s <= 0) return;
  c.save();
  c.fillStyle = `rgba(15,23,42,${(0.22 * s).toFixed(3)})`; c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(147,197,253,0.45)"; c.lineWidth = 1.2; c.beginPath();
  V2FX.rain.forEach((d) => { c.moveTo(d.x, d.y); c.lineTo(d.x - 6, d.y - 14); });
  c.stroke();
  c.strokeStyle = "rgba(186,230,253,0.18)"; c.lineWidth = 1; c.beginPath();
  V2FX.wind.forEach((w) => { c.moveTo(w.x, w.y); c.lineTo(w.x - w.len, w.y + 3); });
  c.stroke();
  if (V2FX.lightT > 0) {
    c.fillStyle = `rgba(224,242,254,${(V2FX.lightT / 0.16 * 0.3).toFixed(3)})`; c.fillRect(0, 0, W, H);
    if (V2FX.bolt) {
      const a = V2FX.lightT / 0.16;
      c.strokeStyle = `rgba(224,242,254,${a.toFixed(3)})`; c.lineWidth = 2.5; c.shadowColor = "#bae6fd"; c.shadowBlur = 14;
      c.beginPath(); V2FX.bolt.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    }
  }
  c.restore();
}
// Pasek postępu przeszukiwania przy meblu (pierścień wokół mebla)
function v2dDrawSearchFx(c) {
  const s = V2L && V2L.search;
  if (!s || s.node !== raid.node || !s.o) return;
  const f = Math.min(1, s.elapsed/s.duration);
  const cx = s.o.x + s.o.w / 2, cy = s.o.y + s.o.h / 2, r = Math.max(s.o.w, s.o.h) / 2 + 9;
  c.save();
  c.strokeStyle = "rgba(15,23,42,0.7)"; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = "#fde68a"; c.lineWidth = 3; c.lineCap = "round";
  c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); c.stroke();
  c.fillStyle = "rgba(253,230,138,0.9)";
  const a = performance.now() / 120;
  c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2, 0, Math.PI * 2); c.fill();
  c.restore();
}

// Sytość w 2D: +15 HP co 3 s, a bufory odliczają się co turę (9 s)
function v2dFoodUpdate(dt) {
  if (!raid || raid.over) return;
  raid.drainT = (raid.drainT || 0) + dt;
  if (raid.drainT >= 5) { raid.drainT -= 5; nutrDrainStep(); }
  raid.bodyT = (raid.bodyT || 0) + dt;
  if (raid.bodyT >= V2D_TURN_S) { raid.bodyT -= V2D_TURN_S; if (typeof bodyEffectsTick === "function" && !bodyEffectsTick()) return; } // rany i zarażenie co turę 2D
  if (!save.globalBuffs) return;
  raid.buffTurnT = (raid.buffTurnT || 0) + dt;
  if (raid.buffTurnT >= V2D_TURN_S) { raid.buffTurnT -= V2D_TURN_S; buffTurnTick(); }
  if (save.globalBuffs.sytosc > 0 && raid.hp < raidMaxHp()) {
    raid.foodT = (raid.foodT || 0) + dt;
    if (raid.foodT >= 3) { raid.foodT = 0; raid.hp = Math.min(raidMaxHp(), raid.hp + 15); }
  }
}
function v2dStormLabel() {
  if (raid.stormT === undefined || raidEventKind() === null) return "";
  if (raidEventKind() === "oxygen") return raid.stormT > 0 ? `Przerwa w tlenie za: ${Math.ceil(raid.stormT)} s` : `Tlen: max HP ${raidMaxPct()}%`;
  if(raidEventKind()==="gas")return raid.stormT>0?"Wyciek gazu za "+Math.ceil(raid.stormT)+" s":"WYCIEK GAZU";
  return raid.stormT > 0 ? `Burza za: ${Math.ceil(raid.stormT)} s` : "BURZA";
}
// Ewakuacja w 2D: minimalny czas w sekundach (minTurns × 9 s)
function v2dEvacLeft() {
  return Math.max(0, Math.ceil(MAP.evac.minTurns * V2D_TURN_S - (raid.elapsed2d || 0)));
}

// Odświeża HUD na żywo w 2D (licznik burzy, ewakuacja w panelu akcji), bez czekania na wyjście z pokoju
function v2dHudTick(dt) {
  V2D.hudT = (V2D.hudT || 0) + dt;
  if (V2D.hudT < 0.2) return;
  V2D.hudT = 0;
  const st = document.getElementById("storm-text");
  if (st) {
    const t = typeof v2dStormLabel === "function" ? v2dStormLabel() : "";
    if (st.textContent !== t) st.textContent = t;
  }
  if (typeof evacStatus === "function" && typeof renderActions === "function" && MAP && MAP.nodes && MAP.nodes[raid.node]) {
    const sig = raid.node + "|" + raid.evacOpen + "|" + evacStatus().text + "|" + !!(MAP.nodes[raid.node].extract);
    if (sig !== V2D.hudSig) { V2D.hudSig = sig; renderActions(); }
  }
}
// v.1.99.76: stage 2D rozciąga się na cały ekran na czas scenki dźwigni (FLIP: płynne wejście i wyjście)
const V2S_EASE = "transform 0.7s cubic-bezier(.4,0,.2,1)";
function v2dStageFull(on) {
  const st = document.getElementById("stage2d"); if (!st) return;
  if (on) {
    if (st.classList.contains("stage-full")) return;
    const r0 = st.getBoundingClientRect();
    V2FX.stageRect0 = r0;
    st.classList.add("stage-full");
    const r1 = st.getBoundingClientRect();
    st.style.transition = "none"; st.style.transformOrigin = "0 0";
    st.style.transform = `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})`;
    void st.offsetWidth;
    st.style.transition = V2S_EASE; st.style.transform = "";
  } else {
    const r0 = V2FX.stageRect0;
    if (!r0 || !st.classList.contains("stage-full")) return;
    const r1 = st.getBoundingClientRect();
    st.style.transition = V2S_EASE; st.style.transformOrigin = "0 0";
    void st.offsetWidth;
    st.style.transform = `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})`;
    const end = () => { st.classList.remove("stage-full"); st.style.transition = ""; st.style.transform = ""; st.style.transformOrigin = ""; };
    st.addEventListener("transitionend", function h(ev) { if (ev.target === st) { st.removeEventListener("transitionend", h); end(); } });
    setTimeout(() => { if (st.classList.contains("stage-full") && st.style.transform !== "") end(); }, 900);
  }
}
// Najazd kamery na postać podczas scenki dźwigni (k: 0 = brak, 1 = pełny najazd)
function v2dLeverCam(k) {
  const cv = V2D.canvas; if (!cv || !V2D.W || !V2D.H) return;
  cv.style.transition = "transform 0.25s ease-out";
  const px = (V2D.x - (V2D.camX || 0) + (V2FX.ox || 0)) / V2D.W * 100;
  const py = (V2D.y - (V2D.camY || 0) + (V2FX.oy || 0)) / V2D.H * 100;
  cv.style.transformOrigin = px.toFixed(1) + "% " + py.toFixed(1) + "%";
  cv.style.transform = k > 0 ? `scale(${(1 + 0.6 * k).toFixed(3)})` : "";
}
function v2dUpdate(dt) {
  if (!is2DActive() || qteActive || raid.terminal) return; // QTE i minigry zamrażają ruch
  if ((V2FX.leverT || 0) > 0) { // scenka dźwigni: postać stoi, ruch zablokowany
    V2FX.leverT -= dt; V2D.vx = 0; V2D.vy = 0;
    v2dLeverCam(Math.min(1, (1 - V2FX.leverT / 2.4) * 2.2)); // najazd kamery na postać
    if (V2FX.leverT <= 0) { V2FX.leverT = 0; if (typeof v2dLeverDone === "function") v2dLeverDone(); }
    return;
  }
  if (V2D.nodeId !== raid.node) v2dSpawn();
  r8Tick(dt);
  v2dStormUpdate(dt);
  v2dFoodUpdate(dt);
  v2dFxUpdate(dt);
  v2dHudTick(dt);
  const k = V2D.keys;
  let dx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
  let dy = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0);
  if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
  if (dx || dy) V2D.face = { x: dx, y: dy };
  // Bezwładność: postać przyspiesza i hamuje zamiast zatrzymywać się w miejscu
  const r = V2D.R;
  // Kolizja z wrogiem melee: 0.5 s spowolnienia (połowa prędkości)
  const slow = Math.min(((V2D.slowT || 0) > 0 || (V2D.spaczT || 0) > 0) ? 0.5 : 1, typeof v2dWindupSlow === "function" ? v2dWindupSlow() : 1, (V2D.ringSlowT || 0) > 0 ? 0.4 : 1);
  V2D.slowT = Math.max(0, (V2D.slowT || 0) - dt);
  V2D.ringSlowT = Math.max(0, (V2D.ringSlowT || 0) - dt);
  V2D.drapPoisonT = Math.max(0, (V2D.drapPoisonT || 0) - dt);
  V2D.spaczT = Math.max(0, (V2D.spaczT || 0) - dt);
  const sm = (water23()?.82:1)*(R8.rush>0?Math.max(1,v2dSpeedMult()):v2dSpeedMult())*(R8.flash>0?.73:1)*(R8.shock>0?.36:1);
  const tvx = dx * V2D.SPEED * slow * sm, tvy = dy * V2D.SPEED * slow * sm;
  const f = 1 - Math.exp(-(R8.gravity28>R8.t?(dx||dy?6:2.6):(dx || dy ? 14 : 9)) * dt);
  V2D.vx = (V2D.vx || 0) + (tvx - (V2D.vx || 0)) * f;
  V2D.vy = (V2D.vy || 0) + (tvy - (V2D.vy || 0)) * f;
  if (Math.abs(V2D.vx) < 0.5) V2D.vx = 0;
  if (Math.abs(V2D.vy) < 0.5) V2D.vy = 0;
  const nx = Math.min(V2D.RW - r, Math.max(r, V2D.x + V2D.vx * dt));
  if (!v2dBlocked(nx, V2D.y)) V2D.x = nx; else V2D.vx = 0;
  const ny = Math.min(V2D.RH - r, Math.max(r, V2D.y + V2D.vy * dt));
  if (!v2dBlocked(V2D.x, ny)) V2D.y = ny; else V2D.vy = 0;
  // Życie ruchu: krok (faza), pył z kroków, oddech w bezruchu
  const sp = Math.hypot(V2D.vx, V2D.vy);
  V2D.clock = (V2D.clock || 0) + dt;
  V2D.walk = (V2D.walk || 0) + sp * dt * (Math.PI / 26);
  V2D.speedK = sp / V2D.SPEED;
  v2dUpdateCamera();
  V2D.dust = (V2D.dust || []).filter((d) => (d.t += dt) < d.life);
  V2D.stepT = (V2D.stepT || 0) - dt;
  if (sp > 70 && V2D.stepT <= 0) {
    V2D.stepT = 0.2; r8Step(V2D.x,V2D.y,.042);
    if(large29())hear29((sp>155?210:120)*Math.max(.4,1-v2dStat("stealth")/100));
    for (let i = 0; i < (sp>155?4:2); i++) V2D.dust.push({ x: V2D.x + (Math.random() - 0.5) * 10, y: V2D.y + r * 0.9, r: 2 + Math.random() * 2.5, t: 0, life: 0.5 + Math.random() * 0.2 });
  }

  // Zablokowane, dopóki gracz nie odejdzie od drzwi (nieudane przejście nie powtarza się w kółko)
  if (V2D.lock >= 0 && !v2dAtWall(V2D.lock)) V2D.lock = -1;
  if (V2D.lock >= 0) return;

  const node = MAP.nodes[raid.node];
  for (let side = 0; side < 4; side++) {
    if (node.exits && node.exits[side] && v2dAtWall(side) && v2dInSpan(side)) {
      const target = MAP.nodes[node.exits[side]];
      if (target && typeof roomLocked === "function" && roomLocked(target)) continue;
      V2D.lock = side;
      move(node.exits[side]);
      return;
    }
  }
}

// === PODŁOGA ZALEŻNA OD POKOJU ===
function v2dFloorKind(name) {
  const n = (name || "").toLowerCase();
  if (/lodow|lodu|krio|pole lodowe|lód/.test(n)) return "ice";
  if (/szpital|kostnic|izolac|skrzydło medyczne|laborator|medyczn|kwarant|aptek|oddział/.test(n)) return "medical";
  if (/serwer|deck|kwantow|komputer|bank danych/.test(n)) return "server";
  if (/kaplic|krypt|chór|sanktuar|sala matki|dormitor|wyznaw|ołtarz|strych kaplic/.test(n)) return "stone";
  if (/kuchn|jadaln|kantyn|stołów/.test(n)) return "checker";
  if (/ogród|ogrod|biosfer|hydropon|szklarn|uprawy|zieleni/.test(n)) return "garden";
  if (/aleja|handlow|targ|stoisk|sklep/.test(n)) return "market";
  if (/wydm|wąwóz|mars|lądowan|lądowisk|platforma|wrak sondy|pustyn|dolin|jezior|teren/.test(n)) return "earth";
  if (/grodź|grodz|śluz/.test(n)) return "steel";
  if (/biur|administr|kancel|posteru|dokument|dyspozyt|dowódc|mieszkal|kwater|hab|dom|załog|kabin|archiw|katalog|strażn/.test(n)) return "wood";
  return "steel";
}
function v2dPaintFloor(c, W, H, WL) {
  // Margines na wstrząsy kamery. Indeksy q i r pozostają w układzie świata.
  const left=(V2D.camX||0)-64,top=(V2D.camY||0)-64;
  const right=left+V2D.W+128,bottom=top+V2D.H+128;
  const node = MAP.nodes[raid.node];
  const kind = v2dFloorKind(node && node.name);
  const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7 + raid.node.length * 17.3) * 43758.5453; return x - Math.floor(x); };
  const v = Math.floor(hsh(77) * 3); // wariant podłogi wybierany dla pokoju (0..2)
  const x0 = WL, y0 = WL, fw = W - 2 * WL, fh = H - 2 * WL;
  const fill = (col) => { c.fillStyle = col; c.fillRect(x0, y0, fw, fh); };
  const blob = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  c.save();
  c.beginPath(); c.rect(x0, y0, fw, fh); c.clip();

  if (kind === "ice") {
    fill("#bfe0ee");
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(255,255,255,${(0.15 + hsh(i) * 0.3).toFixed(3)})`;
      c.beginPath(); c.ellipse(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 10 + hsh(i + 13) * 26, 4 + hsh(i + 17) * 8, hsh(i) * 3, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = "rgba(56,113,140,0.35)"; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 18; i++) {
      let px = x0 + hsh(i + 40) * fw, py = y0 + hsh(i + 60) * fh; c.moveTo(px, py);
      for (let s = 0; s < 4; s++) { px += (hsh(i * 7 + s) - 0.5) * 60; py += (hsh(i * 5 + s + 3) - 0.5) * 40; c.lineTo(px, py); }
    }
    c.stroke();
  } else if (kind === "medical") {
    if (v === 1) { // linoleum z pasem
      fill("#cfd9e3");
      for (let tx = x0; tx < x0 + fw; tx += 24) { c.fillStyle = "rgba(100,116,139,0.10)"; c.fillRect(tx, y0, 1, fh); }
      c.fillStyle = "rgba(59,130,246,0.12)"; c.fillRect(x0, y0 + fh / 2 - 20, fw, 40);
      for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(100,116,139,${0.05 + hsh(i) * 0.08})`; c.fillRect(x0 + hsh(i + 50) * fw, y0 + hsh(i + 90) * fh, 14, 1); }
    } else if (v === 2) { // kafle z brudem i plamami
      fill("#c9d3de");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 30, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 30, q++) {
        if(ty+30<top || tx+30<left)continue;
        c.fillStyle = `rgba(255,255,255,${0.1 + hsh(q * 13 + r) * 0.25})`; c.fillRect(tx + 1, ty + 1, 28, 28);
        c.strokeStyle = "rgba(71,85,105,0.5)"; c.strokeRect(tx + 0.5, ty + 0.5, 29, 29);
        if (hsh(q * 7 + r * 3) > 0.9) blob(tx + 15, ty + 15, 6 + hsh(q + r) * 5, 4 + hsh(q + r + 1) * 4, "rgba(120,53,15,0.18)");
      }
    } else { // białe kafle
      fill("#dbe4ee");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 40, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 40, q++) {
        if(ty+40<top || tx+40<left)continue;
        c.fillStyle = (q + r) % 2 ? "rgba(255,255,255,0.35)" : "rgba(148,163,184,0.10)";
        c.fillRect(tx + 1, ty + 1, 38, 38);
        c.strokeStyle = "rgba(100,116,139,0.45)"; c.lineWidth = 1; c.strokeRect(tx + 0.5, ty + 0.5, 39, 39);
      }
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(148,163,184,${0.05 + hsh(i) * 0.1})`; c.fillRect(x0 + hsh(i + 50) * fw, y0 + hsh(i + 90) * fh, 3, 1); }
    }
  } else if (kind === "checker") {
    if (v === 1) {
      fill("#d1d5db");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 24, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 24, q++) {
        if(ty+24<top || tx+24<left)continue;
        if ((q + r) % 2) { c.fillStyle = "#374151"; c.fillRect(tx, ty, 24, 24); }
      }
    } else {
      fill("#e5e7eb");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 32, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 32, q++) {
        if(ty+32<top || tx+32<left)continue;
        if ((q + r) % 2) { c.fillStyle = "#1f2937"; c.fillRect(tx, ty, 32, 32); }
      }
      if (v === 2) { c.fillStyle = "rgba(22,101,52,0.55)"; c.fillRect(x0, y0, fw, 6); c.fillRect(x0, y0 + fh - 6, fw, 6); }
    }
  } else if (kind === "earth") {
    if (v === 1) { // żwir
      fill("#5b554d");
      for (let i = 0; i < 220; i++) {
        const g = 70 + Math.round(hsh(i) * 60);
        blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 1.5 + hsh(i + 13) * 2.5, 1 + hsh(i + 17) * 1.6, `rgba(${g},${g - 4},${g - 10},0.8)`);
      }
    } else if (v === 2) { // błoto i kałuże
      fill("#2f2a22");
      for (let i = 0; i < 120; i++) blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 11) * fh, 4 + hsh(i + 13) * 9, 2 + hsh(i + 17) * 4, `rgba(${hsh(i) > 0.5 ? "70,60,42" : "18,14,10"},0.35)`);
      for (let i = 0; i < 5; i++) blob(x0 + hsh(i + 60) * fw, y0 + hsh(i + 70) * fh, 30 + hsh(i) * 20, 10 + hsh(i + 2) * 8, "rgba(30,58,80,0.5)");
      c.strokeStyle = "rgba(15,12,8,0.4)"; c.lineWidth = 3;
      for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(x0, y0 + fh * (0.3 + k * 0.4)); c.bezierCurveTo(x0 + fw * 0.3, y0 + fh * (0.25 + k * 0.4), x0 + fw * 0.6, y0 + fh * (0.45 + k * 0.4), x0 + fw, y0 + fh * (0.35 + k * 0.4)); c.stroke(); }
    } else { // ziemia z kamieniami
      fill("#4a3d2b");
      for (let i = 0; i < 140; i++) {
        c.fillStyle = `rgba(${hsh(i) > 0.5 ? "120,100,70" : "30,24,16"},${0.12 + hsh(i + 7) * 0.2})`;
        c.beginPath(); c.ellipse(x0 + hsh(i + 3) * fw, y0 + hsh(i + 11) * fh, 6 + hsh(i + 13) * 14, 3 + hsh(i + 17) * 6, hsh(i) * 3, 0, Math.PI * 2); c.fill();
      }
      for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(160,140,100,${0.2 + hsh(i + 21) * 0.2})`; c.beginPath(); c.arc(x0 + hsh(i + 23) * fw, y0 + hsh(i + 29) * fh, 1 + hsh(i + 31) * 1.8, 0, Math.PI * 2); c.fill(); }
    }
  } else if (kind === "wood") {
    if (v === 1) { // parkiet
      fill("#5a3b22");
      for (let ry = y0, r = 0; ry < y0 + fh; ry += 16, r++) {
        for (let bx = x0 - (r % 2) * 20; bx < x0 + fw; bx += 40) {
          const tone = 0.8 + hsh(r * 31 + bx) * 0.4;
          c.fillStyle = `rgb(${Math.round(100 * tone)},${Math.round(66 * tone)},${Math.round(40 * tone)})`;
          c.fillRect(Math.max(x0, bx) + 1, ry + 1, 38, 14);
        }
        c.fillStyle = "rgba(20,10,4,0.45)"; c.fillRect(x0, ry + 15, fw, 1);
      }
    } else { // deski
      fill("#5a3b22");
      for (let ry = y0, r = 0; ry < y0 + fh; ry += 22, r++) {
        const tone = 0.85 + hsh(r) * 0.3;
        c.fillStyle = `rgb(${Math.round(90 * tone)},${Math.round(60 * tone)},${Math.round(36 * tone)})`;
        c.fillRect(x0, ry, fw, 21);
        c.fillStyle = "rgba(20,10,4,0.5)"; c.fillRect(x0, ry + 21, fw, 1);
        for (let jx = x0 + hsh(r + 40) * 80; jx < x0 + fw; jx += 90 + hsh(r + jx) * 60) { c.fillRect(jx, ry, 1, 21); }
        if (hsh(r + 90) > 0.7) blob(x0 + hsh(r + 95) * fw, ry + 10, 3, 2, "rgba(20,10,4,0.45)"); // sęk
      }
      if (v === 2) { // dywan
        const rx = x0 + fw * 0.22, ry = y0 + fh * 0.22, rw = fw * 0.56, rh = fh * 0.56;
        c.fillStyle = "rgba(120,30,36,0.85)"; c.fillRect(rx, ry, rw, rh);
        c.strokeStyle = "rgba(202,160,70,0.7)"; c.lineWidth = 3; c.strokeRect(rx + 5, ry + 5, rw - 10, rh - 10);
        c.strokeStyle = "rgba(202,160,70,0.35)"; c.lineWidth = 1; c.strokeRect(rx + 12, ry + 12, rw - 24, rh - 24);
      }
    }
  } else if (kind === "stone") {
    if (v === 1) { // kocie łby
      fill("#34343c");
      for (let i = 0; i < 150; i++) {
        const g = 60 + Math.round(hsh(i) * 40);
        blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 6 + hsh(i + 13) * 4, 5 + hsh(i + 17) * 3, `rgba(${g},${g},${g + 8},0.9)`);
      }
    } else if (v === 2) { // duże płyty z mchem
      fill("#3b3b44");
      for (let i = 0; i < 16; i++) {
        const sx = x0 + (i % 4) * 90 + (Math.floor(i / 4) % 2) * 45 - 20, sy = y0 + Math.floor(i / 4) * 60 - 10;
        c.fillStyle = `rgba(${80 + Math.round(hsh(i) * 25)},${80 + Math.round(hsh(i + 5) * 25)},${90 + Math.round(hsh(i + 9) * 20)},0.85)`;
        c.fillRect(sx + 2, sy + 2, 86, 56);
        c.strokeStyle = "rgba(10,10,14,0.8)"; c.lineWidth = 2; c.strokeRect(sx + 1, sy + 1, 88, 58);
      }
      for (let i = 0; i < 25; i++) blob(x0 + hsh(i + 40) * fw, y0 + hsh(i + 50) * fh, 5 + hsh(i) * 8, 3 + hsh(i + 2) * 5, "rgba(60,110,60,0.25)");
    } else { // kamienne cegły
      fill("#3b3b44");
      for (let i = 0; i < 26; i++) {
        const sx = x0 + (i % 6) * 60 + (Math.floor(i / 6) % 2) * 30, sy = y0 + Math.floor(i / 6) * 44;
        c.fillStyle = `rgba(${70 + Math.round(hsh(i) * 30)},${70 + Math.round(hsh(i + 5) * 30)},${80 + Math.round(hsh(i + 9) * 25)},0.85)`;
        c.fillRect(sx + 2, sy + 2, 56, 40);
        c.strokeStyle = "rgba(10,10,14,0.8)"; c.lineWidth = 2; c.strokeRect(sx + 1, sy + 1, 58, 42);
      }
    }
  } else if (kind === "server") {
    if (v === 1) { // siatka heksagonalna (ukośne linie)
      fill("#080f1c");
      c.strokeStyle = "rgba(34,211,238,0.10)"; c.lineWidth = 1; c.beginPath();
      for (let x = x0 - fh; x < x0 + fw; x += 34) { c.moveTo(x, y0 + fh); c.lineTo(x + fh, y0); }
      c.stroke();
    } else if (v === 2) { // kanały kablowe
      fill("#0a1220");
      for (let x = x0; x < x0 + fw; x += 60) { c.fillStyle = "rgba(15,23,42,1)"; c.fillRect(x, y0, 14, fh); c.fillStyle = "rgba(34,211,238,0.18)"; c.fillRect(x + 6, y0, 1, fh); }
    } else {
      fill("#070d18");
      c.strokeStyle = "rgba(34,211,238,0.14)"; c.lineWidth = 1;
      c.beginPath();
      for (let x = x0; x <= x0 + fw; x += 40) { c.moveTo(x, y0); c.lineTo(x, y0 + fh); }
      for (let y = y0; y <= y0 + fh; y += 40) { c.moveTo(x0, y); c.lineTo(x0 + fw, y); }
      c.stroke();
      for (let i = 0; i < 30; i++) { c.fillStyle = hsh(i) > 0.5 ? "rgba(34,211,238,0.6)" : "rgba(74,222,128,0.5)"; c.fillRect(x0 + Math.floor(hsh(i + 2) * fw / 40) * 40 + 19, y0 + Math.floor(hsh(i + 4) * fh / 40) * 40 + 19, 2, 2); }
    }
  } else if (kind === "garden") {
    if (v === 1) { // przycięty trawnik w pasy
      for (let y = y0, r = 0; y < y0 + fh; y += 24, r++) { c.fillStyle = r % 2 ? "#3f6b2c" : "#46733a"; c.fillRect(x0, y, fw, 24); }
      for (let i = 0; i < 60; i++) blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 2 + hsh(i + 13) * 3, 2, "rgba(34,80,30,0.35)");
    } else if (v === 2) { // trawa z żwirową ścieżką
      fill("#3d4f2a");
      c.fillStyle = "#7a6a4f"; c.fillRect(x0 + fw / 2 - 45, y0, 90, fh);
      for (let i = 0; i < 90; i++) blob(x0 + fw / 2 + (hsh(i) - 0.5) * 80, y0 + hsh(i + 9) * fh, 1.5, 1, `rgba(${hsh(i + 2) > 0.5 ? "170,160,140" : "90,80,60"},0.8)`);
      for (let i = 0; i < 80; i++) blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 11) * fh, 3 + hsh(i + 13) * 4, 2 + hsh(i + 17) * 3, "rgba(74,140,60,0.3)");
    } else {
      fill("#3d4f2a");
      for (let i = 0; i < 160; i++) {
        c.fillStyle = `rgba(${hsh(i) > 0.4 ? "74,140,60" : "34,80,30"},${0.25 + hsh(i + 5) * 0.25})`;
        c.beginPath(); c.arc(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 3 + hsh(i + 13) * 6, 0, Math.PI * 2); c.fill();
      }
      for (let i = 0; i < 6; i++) blob(x0 + hsh(i + 60) * fw, y0 + hsh(i + 70) * fh, 40 + hsh(i) * 30, 14 + hsh(i + 2) * 10, "rgba(30,64,80,0.45)");
    }
  } else if (kind === "market") {
    if (v === 1) { // bruk z kamieni
      fill("#4b4a46");
      for (let i = 0; i < 130; i++) { const g = 80 + Math.round(hsh(i) * 50); blob(x0 + hsh(i + 3) * fw, y0 + hsh(i + 9) * fh, 7 + hsh(i + 13) * 4, 5 + hsh(i + 17) * 3, `rgba(${g},${g - 2},${g - 10},0.9)`); }
    } else if (v === 2) { // deski targowe
      fill("#5c4a32");
      for (let x = x0, q = 0; x < x0 + fw; x += 40, q++) {
        const tone = 0.85 + hsh(q * 5) * 0.3;
        c.fillStyle = `rgb(${Math.round(92 * tone)},${Math.round(74 * tone)},${Math.round(50 * tone)})`; c.fillRect(x, y0, 38, fh);
        c.fillStyle = "rgba(20,12,4,0.5)"; c.fillRect(x + 38, y0, 2, fh);
      }
    } else {
      fill("#4b4a46");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 24, r++) for (let tx = x0 + (r % 2) * 16, q = 0; tx < Math.min(x0 + fw,right); tx += 32, q++) {
        if(ty+24<top || tx+32<left)continue;
        c.fillStyle = `rgba(${90 + Math.round(hsh(q * 7 + r) * 40)},${88 + Math.round(hsh(q * 3 + r) * 36)},${80 + Math.round(hsh(q + r * 5) * 30)},0.85)`;
        c.fillRect(tx + 1, ty + 1, 30, 22);
      }
    }
  } else { // steel: 3 warianty + pojedyncze panele wyróżnione
    if (v === 1) { // blacha ryflowana (tread plate)
      fill("#262e39");
      c.strokeStyle = "rgba(148,163,184,0.13)"; c.lineWidth = 2; c.beginPath();
      for (let d = -fh; d < fw; d += 12) { c.moveTo(x0 + d, y0); c.lineTo(x0 + d + fh, y0 + fh); }
      c.stroke();
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 96, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 96, q++) {
        if(ty+96<top || tx+96<left)continue;
        c.strokeStyle = "rgba(10,14,22,0.7)"; c.lineWidth = 1.5; c.strokeRect(tx + 0.5, ty + 0.5, 95, 95);
        if (hsh(q * 9 + r * 4) > 0.85) { c.fillStyle = "rgba(202,138,4,0.45)"; c.beginPath(); c.moveTo(tx + 4, ty + 4); c.lineTo(tx + 22, ty + 4); c.lineTo(tx + 4, ty + 22); c.fill(); }
      }
    } else if (v === 2) { // krata (kratownica) z łatami
      fill("#151b24");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 64, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 64, q++) {
        if(ty+64<top || tx+64<left)continue;
        if (hsh(q * 5 + r * 11) > 0.8) { // pełna łata
          c.fillStyle = "#2b3440"; c.fillRect(tx + 2, ty + 2, 60, 60);
          c.strokeStyle = "rgba(10,14,22,0.7)"; c.lineWidth = 1.5; c.strokeRect(tx + 2.5, ty + 2.5, 59, 59);
          c.fillStyle = "rgba(203,213,225,0.3)"; c.beginPath(); c.arc(tx + 8, ty + 8, 1.4, 0, Math.PI * 2); c.fill();
        } else {
          c.fillStyle = "#3a4553";
          for (let bx = tx; bx <= tx + 64; bx += 16) c.fillRect(bx, ty, 3, 64);
          for (let by = ty; by <= ty + 64; by += 16) c.fillRect(tx, by, 64, 3);
        }
      }
    } else { // riveted panele; co kilka paneli inna historia: rdza, łata, ślad
      fill("#2b3440");
      for (let ty = y0, r = 0; ty < Math.min(y0 + fh,bottom); ty += 80, r++) for (let tx = x0, q = 0; tx < Math.min(x0 + fw,right); tx += 80, q++) {
        if(ty+80<top || tx+80<left)continue;
        c.fillStyle = `rgba(148,163,184,${0.03 + ((q + r) % 2) * 0.04})`; c.fillRect(tx + 2, ty + 2, 76, 76);
        c.strokeStyle = "rgba(10,14,22,0.7)"; c.lineWidth = 1.5; c.strokeRect(tx + 1, ty + 1, 78, 78);
        c.fillStyle = "rgba(203,213,225,0.35)";
        [[6, 6], [74, 6], [6, 74], [74, 74]].forEach(([px, py]) => { c.beginPath(); c.arc(tx + px, ty + py, 1.6, 0, Math.PI * 2); c.fill(); });
        const p = hsh(q * 17 + r * 29);
        if (p > 0.86) blob(tx + 20 + hsh(q + 3) * 40, ty + 20 + hsh(r + 5) * 40, 10 + hsh(q) * 8, 7 + hsh(r) * 6, "rgba(154,71,28,0.22)"); // rdza
        else if (p < 0.1) { c.fillStyle = "rgba(203,213,225,0.07)"; c.fillRect(tx + 14, ty + 14, 52, 52); c.setLineDash([3, 3]); c.strokeStyle = "rgba(203,213,225,0.25)"; c.strokeRect(tx + 14.5, ty + 14.5, 51, 51); c.setLineDash([]); } // łata
        else if (p > 0.72 && p < 0.78) { c.strokeStyle = "rgba(10,14,22,0.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(tx + 8, ty + 40); c.lineTo(tx + 72, ty + 40); c.stroke(); } // właz/spoina
      }
    }
  }
  c.restore();
}

// Zwraca zamknięte drzwi, do których gracz właśnie podchodzi.
function v2dNearbyLockedDoor(node = MAP.nodes[raid.node]) {
  const exits = (node && node.exits) || [];
  const cx = V2D.RW / 2, cy = V2D.RH / 2;
  for (let side = 0; side < 4; side++) {
    const target = exits[side] && MAP.nodes[exits[side]];
    if (!target || !target.keyLock || typeof roomLocked !== "function" || !roomLocked(target)) continue;
    const doorX = side === 1 ? 0 : side === 3 ? V2D.RW : cx;
    const doorY = side === 0 ? 0 : side === 2 ? V2D.RH : cy;
    const distance = Math.hypot(V2D.x - doorX, V2D.y - doorY);
    // Komunikat płynnie pojawia się w promieniu 190 px; E działa tylko przy samych drzwiach.
    if (distance <= 190) return { side, target, distance, alpha: Math.max(0, Math.min(1, (190 - distance) / 115)) };
  }
  return null;
}

// Widoczne drzwi na środku ścian z wyjściem: pulsująca rama i strzałka w stronę przejścia
function v2dDrawExits(c, W, H, WL, node) {
  const exits = (node && node.exits) || [];
  const D = V2D.DOOR, cx = W / 2, cy = H / 2;
  const pulse = 0.55 + 0.25 * Math.sin(performance.now() / 300);
  // [x, y, w, h, kąt strzałki] dla stron: 0 góra, 1 lewo, 2 dół, 3 prawo
  const rects = {
    0: [cx - D / 2, 0, D, WL + 3, -Math.PI / 2],
    1: [0, cy - D / 2, WL + 3, D, Math.PI],
    2: [cx - D / 2, H - WL - 3, D, WL + 3, Math.PI / 2],
    3: [W - WL - 3, cy - D / 2, WL + 3, D, 0],
  };
  [0, 1, 2, 3].forEach((side) => {
    if (!exits[side] || !rects[side]) return;
    const [x, y, w, h, ang] = rects[side];
    c.save();
    const target = MAP.nodes[exits[side]];
    const locked = !!(target && target.keyLock && typeof roomLocked === "function" && roomLocked(target));
    c.fillStyle = locked ? "#7f1d1d" : "rgba(8,47,73,0.92)";
    c.fillRect(x, y, w, h);
    c.strokeStyle = locked ? `rgba(248,68,68,${0.75 + 0.2 * pulse})` : `rgba(34,211,238,${pulse})`; c.lineWidth = locked ? 3 : 2;
    c.shadowColor = locked ? "#ef4444" : "#22d3ee"; c.shadowBlur = locked ? 13 : 10;
    c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    const mx = x + w / 2, my = y + h / 2;door43(c,mx,my,ang,D,target,locked);
    if (locked) {
      // Mała kłódka SVG w miejscu strzałki (zachowuje wspólny rozmiar oznaczeń drzwi).
      c.shadowBlur = 0;
      const lockSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="18" viewBox="0 0 16 18"><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="#fecaca" stroke-width="2" stroke-linecap="round"/><rect x="2" y="8" width="12" height="9" rx="2" fill="#fecaca" stroke="#7f1d1d" stroke-width="1"/><circle cx="8" cy="12" r="1.25" fill="#7f1d1d"/><path d="M8 13v1" stroke="#7f1d1d" stroke-width="1.2"/></svg>';
      if (!V2D.lockSvgImage) {
        V2D.lockSvgImage = new Image();
        V2D.lockSvgImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(lockSvg);
      }
      if (V2D.lockSvgImage.complete && V2D.lockSvgImage.naturalWidth) c.drawImage(V2D.lockSvgImage, mx - 8, my - 9, 16, 18);
    } else {
      c.translate(mx, my); c.rotate(ang);
      c.fillStyle = `rgba(165,243,252,${0.6 + 0.4 * pulse})`;
      c.beginPath(); c.moveTo(6, 0); c.lineTo(-4, -5); c.lineTo(-4, 5); c.closePath(); c.fill();
    }
    c.restore();
  });
}

function v2dDrawScene(c) {
  const W = V2D.RW, H = V2D.RH, WL = V2D.WALL;
  const node = MAP.nodes[raid.node];
  c.fillStyle = "#050b14";
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.9;
  c.fillStyle = MAP.tint || "#1e3a52";
  c.fillRect(WL, WL, W - 2 * WL, H - 2 * WL);
  c.globalAlpha = 1;

  // 1) Podłoga zależna od typu pokoju (biała kafelka, ziemia, stal, drewno, kamień...)
  const theme46=Sol46.get();if(theme46)Sol46.floor(c,W,H,theme46);else if(raidMapKey()==="titan_mines")mineFloor45(c,W,H,WL,node);else v2dPaintFloor(c, W, H, WL);

  // 2) Wewnętrzny cień ścian: głębia
  const shade = (x0, y0, x1, y1, gx0, gy0, gx1, gy1) => {
    const g = c.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, "rgba(0,0,0,0.38)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  shade(WL, WL, W - WL, WL + 14, 0, WL, 0, WL + 14);
  shade(WL, H - WL - 14, W - WL, H - WL, 0, H - WL, 0, H - WL - 14);
  shade(WL, WL, WL + 14, H - WL, WL, 0, WL + 14, 0);
  shade(W - WL - 14, WL, W - WL, H - WL, W - WL, 0, W - WL - 14, 0);

  // 3) Cienie mebli na podłodze
  c.fillStyle = "rgba(0,0,0,0.32)";
  const ROUND = ["beczka", "kosz", "gaśnica", "piec", "świecznik", "taboret", "stojak kroplówki"];
  V2D.obs.forEach((o) => {
    if (o.decal) return;
    c.beginPath();
    if (ROUND.includes(o.type)) c.ellipse(o.x + o.w / 2 + 4, o.y + o.h / 2 + 6, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    else c.roundRect ? c.roundRect(o.x + 4, o.y + 6, o.w, o.h, 4) : c.rect(o.x + 4, o.y + 6, o.w, o.h);
    c.fill();
  });

  // Przejścia do sąsiednich pokoi: tylko na ścianach, gdzie faktycznie jest wyjście
  v2dDrawExits(c, W, H, WL, node);

  // Meble: rysunki zależne od typu, bez napisów
  const x=(V2D.camX||0)-96,y=(V2D.camY||0)-96;
  const drawVisible=o=>{
    if(o.x+o.w<x||o.y+o.h<y||o.x>x+V2D.W+192||o.y>y+V2D.H+192)return;
    if(o.kind43)object43(c,o);else if(theme46){if(!Sol46.prop(c,o,theme46))v2dDrawObj(c,o)}else if(raidMapKey()!=="titan_mines"||!mineProp45(c,o,node))v2dDrawObj(c,o);
  };
  (V2D.decals||[]).forEach(drawVisible);
  V2D.obs.forEach(drawVisible);
  r8Floor(c);water23(c);draw28(c);environment43(c,node,W,H);
  drawStation22(c);
  if (typeof v2lDrawHiddenGlows === "function") v2lDrawHiddenGlows(c);
  if (typeof v2cDrawDrap === "function") v2cDrawDrap(c);
  if (typeof v2cDrawNpcs === "function") v2cDrawNpcs(c);
  if (typeof v2lDrawGlow === "function") v2lDrawGlow(c);
  if (typeof v2dDrawLive === "function") v2dDrawLive(c);
}

// Pole widzenia: stożek przed postacią + małe koło wokół niej
const V2D_FOV = { half: 0.95 + 0.2618, range: 740, near: 46 }; // +15° i zasięg na całą szerokość pokoju
function v2dFovPath(c) {
  const a = Math.atan2(V2D.face.y, V2D.face.x);
  c.beginPath();
  c.moveTo(V2D.x, V2D.y);
  c.arc(V2D.x, V2D.y, V2D_FOV.range, a - V2D_FOV.half, a + V2D_FOV.half);
  c.closePath();
  c.moveTo(V2D.x + V2D_FOV.near, V2D.y);
  c.arc(V2D.x, V2D.y, V2D_FOV.near, 0, Math.PI * 2);
}
function v2dFovEdge(c) {
  const a = Math.atan2(V2D.face.y, V2D.face.x);
  c.save();
  // 5) Miękki, ciepły gradient światła zamiast twardej krawędzi
  const lg = c.createRadialGradient(V2D.x, V2D.y, 10, V2D.x, V2D.y, V2D_FOV.range);
  lg.addColorStop(0, "rgba(253,230,138,0.10)");
  lg.addColorStop(1, "rgba(253,230,138,0)");
  v2dFovPath(c);
  c.fillStyle = lg; c.fill();
  c.strokeStyle = "rgba(125,211,252,0.18)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(V2D.x, V2D.y);
  c.lineTo(V2D.x + Math.cos(a - V2D_FOV.half) * V2D_FOV.range, V2D.y + Math.sin(a - V2D_FOV.half) * V2D_FOV.range);
  c.moveTo(V2D.x, V2D.y);
  c.lineTo(V2D.x + Math.cos(a + V2D_FOV.half) * V2D_FOV.range, V2D.y + Math.sin(a + V2D_FOV.half) * V2D_FOV.range);
  c.stroke();
  c.restore();
}
// Czy wróg jest widoczny: w polu widzenia albo bardzo blisko
function v2dEnemyVisible(x, y) {
  if (!r8Clear(x,y))return false;
  if((V2L.search||V2L.open)&&Math.hypot(x-V2D.x,y-V2D.y)>190)return false;
  const d = Math.hypot(x - V2D.x, y - V2D.y);
  if (d < 70) return true;
  if ((V2D.spaczT || 0) > 0 && d > 150) return false; // Spaczenie: zawężone widzenie
  if (d > V2D_FOV.range) return false;
  const a = Math.atan2(y - V2D.y, x - V2D.x), f = Math.atan2(V2D.face.y, V2D.face.x);
  return Math.abs(Math.atan2(Math.sin(a - f), Math.cos(a - f))) < V2D_FOV.half;
}

function v2dDraw() {
  if (!Number.isFinite(V2D.x) || !Number.isFinite(V2D.y)) { if (typeof v2dSpawn === "function" && raid && !raid.over) v2dSpawn(); } // zabezpieczenie: brak pozycji = brak rysowania postaci
  const c = V2D.ctx, W = V2D.W, H = V2D.H, WL = V2D.WALL;
  const node = MAP.nodes[raid.node];
  if (!c || !node) return;
  let kk = 1;
  // Ostrość: bufor canvasa w rozdzielczości wyświetlania (x DPR), żeby tekst nie był rozmazany
  const cv = V2D.canvas;
  if (cv) {
    const r = cv.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H) || 1;
    const k = Math.min(3, Math.max(1, s * (window.devicePixelRatio || 1)));
    const bw = Math.round(W * k), bh = Math.round(H * k);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    kk = k;
  }
  // Kamera: widok 720x420 podąża za postacią po pokoju (1440x840)
  const camX = V2D.camX || 0, camY = V2D.camY || 0;
  const setWorld = () => c.setTransform(kk, 0, 0, kk, (V2FX.ox - camX) * kk, (V2FX.oy - camY) * kk);
  const setScreen = () => c.setTransform(kk, 0, 0, kk, V2FX.ox * kk, V2FX.oy * kk);
  setWorld();
  // Pole widzenia: poza nim pokój przygaszony, wrogowie widoczni dopiero z bliska
  v2dDrawScene(c);
  c.save();
  c.fillStyle = "rgba(2,6,12,0.7)";
  c.fillRect(camX, camY, W, H);
  v2dFovPath(c);
  c.clip();
  v2dDrawScene(c);
  c.restore();
  v2dFovEdge(c); r8Light(c);r8Smoke(c);
  setScreen();

  const cx = W / 2;
  setWorld();
  draw23(c);
  // Pył z kroków (pod postacią)
  (V2D.dust || []).forEach((d) => {
    const a = (1 - d.t / d.life) * 0.35;
    c.beginPath(); c.arc(d.x, d.y, d.r * (1 + d.t * 2.2), 0, Math.PI * 2);
    c.fillStyle = `rgba(214,200,170,${a.toFixed(3)})`; c.fill();
  });
  // 4) Postać: cień, gradient, obrys i „nos” pokazujący kierunek patrzenia.
  // Podskok przy chodzie (bob), oddech w bezruchu, cień zmniejsza się w podskoku
  const sk = V2D.speedK || 0;
  const bob = 0; // bez podskoków: chód pokazują ramiona i lekkie kołysanie w drawPlayerFigure
  const breath = sk < 0.15 ? Math.sin((V2D.clock || 0) * 2.4) * 0.03 : 0;
  const pr = V2D.R * (1 + breath) * 1.15; // postać +15%
  const py = V2D.y;
  const shS = 1;
  c.beginPath(); c.ellipse(V2D.x + 3, V2D.y + 6, V2D.R * 0.95 * shS, V2D.R * 0.5 * shS, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(0,0,0,0.4)"; c.fill();
  c.beginPath(); c.arc(V2D.x, py, pr + 6, 0, Math.PI * 2);
  c.fillStyle = "rgba(125,211,252,0.15)"; c.fill();
  if (typeof drawPlayerFigure === "function") {
    const prep=prep22();
    drawPlayerFigure(c,V2D.x,py,pr*(1-.13*prep),V2D.face,{appearance:save?.appearance,equipped:prep?{}:save?.equipped,ITEMS,walk:V2D.walk||0,speedK:prep?0:sk,clock:V2D.clock||0});
    if(prep)drawProbe22(c,prep);
  } else {
    const pg = c.createRadialGradient(V2D.x - 4, py - 4, 2, V2D.x, py, pr);
    pg.addColorStop(0, "#e0f2fe"); pg.addColorStop(1, "#0284c7");
    c.beginPath(); c.arc(V2D.x, py, pr, 0, Math.PI * 2);
    c.fillStyle = pg; c.fill();
    c.lineWidth = 3; c.strokeStyle = "#0b192c"; c.stroke();
    const pa = Math.atan2(V2D.face.y, V2D.face.x);
    c.beginPath(); c.arc(V2D.x + Math.cos(pa) * (pr - 3), py + Math.sin(pa) * (pr - 3), 3.5, 0, Math.PI * 2);
    c.fillStyle = "#0b192c"; c.fill();
  }
  // Subtelny komunikat pod postacią; przezroczystość rośnie wraz ze zbliżaniem się do drzwi.
  const lockedDoorHint = v2dNearbyLockedDoor(node);
  if (lockedDoorHint && lockedDoorHint.alpha > 0) {
    const hasCard = raid.bag.items.some((i) => ITEMS[i.id] && ITEMS[i.id].keyFor === lockedDoorHint.target.keyLock);
    const hint = lockedDoorHint.target.reserve50?(hasCard?"Użyj klucza [E]":lockedDoorHint.target.keyLabel):hasCard ? "Otwórz korzystając z karty [E]" : `Brak karty dostępu: ${lockedDoorHint.target.keyLabel || "wymagana karta"}`;
    c.save();
    c.globalAlpha = lockedDoorHint.alpha;
    c.font = "500 9px 'Share Tech Mono', monospace";
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = hasCard ? "#fecaca" : "#fca5a5";
    c.shadowColor = "rgba(0,0,0,0.95)";
    c.shadowBlur = 4;
    c.fillText(hint, V2D.x, V2D.y + pr + 12);
    c.restore();
  }
  setScreen();
  // 6) Winieta: ciemniejsze rogi ekranu
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65);
  vg.addColorStop(0, "rgba(2,6,12,0)"); vg.addColorStop(1, "rgba(2,6,12,0.55)");
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  setWorld();
  if (typeof v2cBileHud === "function") v2cBileHud(c);
  // Efekty atmosfery: pasek przeszukiwania, burza (ciemnienie, deszcz, błyskawice), czerwony błysk obrażeń
  v2dDrawSearchFx(c);
  setScreen();
  v2dDrawStormFx(c, W, H);
  setWorld();
  // Ślady kroków, łuski, krew gracza
  V2FX.steps.forEach((s) => { const k = s.t / 0.45; c.strokeStyle = `rgba(148,163,184,${(0.5 * (1 - k)).toFixed(3)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(s.x, s.y, 4 + k * 10, 2 + k * 4, 0, 0, Math.PI * 2); c.stroke(); });
  V2FX.casings.forEach((k) => { c.fillStyle = `rgba(250,204,21,${(1 - k.t / k.life).toFixed(3)})`; c.fillRect(k.x, k.y, 4, 2); });
  if (V2FX.muzzle) { const m = V2FX.muzzle, k = 1 - m.t / 0.08; c.save(); c.translate(m.x, m.y); c.rotate(m.ang); c.fillStyle = `rgba(254,240,138,${k.toFixed(3)})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(14 * k + 6, -5); c.lineTo(20 * k + 4, 0); c.lineTo(14 * k + 6, 5); c.closePath(); c.fill(); c.fillStyle = `rgba(251,146,60,${(k * 0.8).toFixed(3)})`; c.beginPath(); c.arc(0, 0, 4 * k + 2, 0, Math.PI * 2); c.fill(); c.restore(); }
  (V2FX.decals || []).forEach((d) => { c.fillStyle = `rgba(40,12,16,${(0.55 * (1 - d.t / 25)).toFixed(3)})`; c.beginPath(); c.ellipse(d.x, d.y, d.r * 1.7, d.r * 0.9, 0.3, 0, Math.PI * 2); c.fill(); });
  V2FX.blood.forEach((d) => { const a = (1 - d.t / d.life).toFixed(3); c.fillStyle = `rgba(127,29,29,${a})`; c.beginPath(); c.arc(d.x, d.y, 3.2, 0, Math.PI * 2); c.fill(); c.fillStyle = `rgba(220,38,38,${a})`; c.beginPath(); c.arc(d.x - 0.6, d.y - 0.6, 1.6, 0, Math.PI * 2); c.fill(); });
  setScreen();transition43(c,W,H);
  if (typeof v2cBossBar === "function") v2cBossBar(c, W);
  // Krytyczne HP: czerwony puls wokół ekranu
  if (raid && raid.hp < save.maxHp * 0.3) {
    const p = 0.5 + 0.5 * Math.sin(V2FX.pulse * 6);
    c.strokeStyle = `rgba(220,38,38,${(0.25 + 0.35 * p).toFixed(3)})`; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
  }
  if (V2FX.flash > 0) { c.fillStyle = `rgba(239,68,68,${(V2FX.flash * 0.35).toFixed(3)})`; c.fillRect(-10, -10, W + 20, H + 20); }
  if (typeof v2lDrawHud === "function") v2lDrawHud(c);
  if (typeof v2cBossEdgeMarker === "function") v2cBossEdgeMarker(c, W, H);
  r8Hud(c,W,H);if(R8.push43>R8.t){c.save();c.fillStyle="#9fdfec";c.fillRect(W/2-26,H*.7,52*(1-(R8.push43-R8.t)/2.6),2);c.restore()}
  stationHint22(c,W,H);
  setWorld();gunSight(c);setScreen();
  if (typeof v2cControlHint === "function") v2cControlHint(c, W, H); // boss poza kadrem: znacznik na krawędzi (nad przyciemnieniem)
}

// Prędkość gracza w 2D: +15% w dużych pokojach, -15% za każdą złamaną nogę, -3% za każdy siniak (sumują się)
function v2dSpeedMult() {
  let m = 1+.006*(save.skills?.wytrzymalosc?.level||0);
  const node = MAP.nodes[raid.node];
  if (node && node.big) m *= 1.15;
  const b = save.body || {};
  const legs = ["left_leg", "right_leg"].filter((k) => ((b[k] && b[k].status) || []).includes("zlamanie")).length;
  m *= 1 - 0.15 * legs;
  let sin = 0;
  Object.keys(b).forEach((k) => { sin += (((b[k] && b[k].status) || []).filter((e) => e === "siniak")).length; });
  m -= 0.03 * sin;
  return Math.max(0.2, m);
}
// Kamera: centruje widok na postaci, nie wychodzi poza pokój
function v2dUpdateCamera(){
 const d=V2D,m=V2C.mouse,now=performance.now();
 const snap=d.camNode!==raid.node || !Number.isFinite(d.camX+d.camY);
 const blend=snap?1:1-Math.exp(-13*Math.min(.08,(now-(d.panTime??now))/1000));
 const tracking=m&&m.x>=0&&m.x<=d.W&&m.y>=0&&m.y<=d.H;
 function follow(axis,size,room,old){
   const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
   const u=tracking?m[axis]*2/size-1:0;
   const shift=Math.sign(u)*Math.max(0,Math.abs(u)-.06)*.23*size+r10Pan(axis);
   const center=d[axis]-size/2,limit=Math.max(0,room-size);
   const target=clamp(center+shift,0,limit);
   const next=snap?target:old+(target-old)*blend;
   return clamp(clamp(next,center-.22*size,center+.22*size),0,limit);
 }
 d.camX=follow('x',d.W,d.RW,d.camX);
 d.camY=follow('y',d.H,d.RH,d.camY);
 d.camNode=raid.node;d.panTime=now;
}
function v2dHudLive(ts) {
  if (!raid || raid.over || getViewMode() !== "2d") return;
  if (ts - (V2D.hudT || 0) < 150) return;
  V2D.hudT = ts;
  if (typeof v2qolUpdate === "function") v2qolUpdate(); // QoL: panel amunicji/efektów/ostrzeżeń
  // Zapis do DOM tylko przy zmianie wartości (mniej mutacji, mniej przeliczeń układu)
  const setTxt = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
  const hpEl = document.getElementById("hp-bar");
  if (hpEl) { const w = `${(raid.hp / raidMaxHp()) * 100}%`; if (hpEl.style.width !== w) hpEl.style.width = w; }
  setTxt(document.getElementById("hp-text"), `${raid.hp} / ${raidMaxHp()} HP`);
  setTxt(document.getElementById("bag-info"), `${usedCells(raid.bag)} / ${raid.bag.w * raid.bag.h}`);
  if (typeof renderNutritionHud === "function") renderNutritionHud();
  const anat = document.getElementById("anatomy-panel");
  if (anat && typeof renderAnatomyPanel === "function") {
    // przebudowa panelu tylko gdy zmienił się stan ciała lub efekty
    const sig = JSON.stringify([save && save.body, save && save.globalBuffs]);
    if (anat.dataset.sig !== sig) { anat.dataset.sig = sig; renderAnatomyPanel(anat, save); }
  }
  // siatki plecaka odświeżamy tylko przy zmianie zawartości plecaka
  if (typeof refreshGrids === "function" && !(typeof drag !== "undefined" && drag)) {
    const gsig = raid.bag.items.map((i) => `${i.id}:${i.x}:${i.y}:${i.r}:${i.qty || 1}`).join("|") + "#" + (typeof selected !== "undefined" && selected ? selected.uid : "");
    if (V2D.gridSig !== gsig) { V2D.gridSig = gsig; refreshGrids(); }
  }
}
// Ruch kursora: zakotwiczenie punktu; ruch >= 6 px od kotwicy go odnawia. Brak takiego ruchu przez 4 s = kursor „stoi”.
let v2dCursorAnchor = null;
window.addEventListener("mousemove", (e) => {
  const a = v2dCursorAnchor;
  if (!a || Math.hypot(e.clientX - a.x, e.clientY - a.y) >= 6) v2dCursorAnchor = { x: e.clientX, y: e.clientY, t: performance.now() };
}, { passive: true });
function cursorIdle() {
  const a = v2dCursorAnchor;
  return !a || performance.now() - a.t > 4000;
}
function v2dLoop(ts) {
  // Zabezpieczenie: po wznowieniu rajdu (F5) pozycja gracza może być niezdefiniowana – ustawiamy ją od nowa
  if (!isFinite(V2D.x) || !isFinite(V2D.y) || !isFinite(V2D.camX) || !isFinite(V2D.camY)) { if (raid && !raid.over) v2dSpawn(); }
  v2dHudLive(ts);
  let dt = Math.min(0.05, Math.max(0, (ts - (V2D.last || ts)) / 1000));
  V2D.last = ts;
  // Zatrzymanie kadru przy trafieniu bossa: świat stoi na chwilę, efekty dalej się rysują
  if (V2FX.hitstop > 0) { V2FX.hitstop -= dt; dt = 0; }
  if (typeof raidPaused !== "undefined" && raidPaused) dt = 0; // pauza: cały świat stoi
  V2FX.fade = Math.max(0, V2FX.fade - dt); V2FX.bossWarn = Math.max(0, V2FX.bossWarn - dt);
  try {
    v2dUpdate(dt);
    // Lista akcji śledzi, czy jesteśmy przy meblu do przeszukania
    if (getViewMode() === "2d" && raid && !raid.over && typeof v2lNearest === "function") {
      const nv = v2lNearest();
      const k = (nv ? nv.key : "")+(nearStation22()?"-panel":"");
      if (k !== V2D.nearKey) { V2D.nearKey = k; if (typeof renderActions === "function") renderActions(); }
    }
    // Postać patrzy w stronę kursora (w każdym trybie celowania), jeśli kursor jest nad planszą
    // Gdy kursor stoi przez 4 s, postać obraca się zgodnie z WASD (kierunek ustawiany w v2dUpdate)
    if (!raid?.terminal && V2C.mouse && !cursorIdle()) {
      const mx = V2C.mouse.x + (V2D.camX || 0) - V2D.x, my = V2C.mouse.y + (V2D.camY || 0) - V2D.y, md = Math.hypot(mx, my);
      if (md > 4) V2D.face = { x: mx / md, y: my / md };
    }
    if (typeof v2dCombatUpdate === "function") v2dCombatUpdate(dt);
    if (V2D.canvas && V2D.canvas.isConnected && getViewMode() === "2d" && raid && !raid.over) v2dDraw();
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(v2dLoop);
}

// Układ: w 2D obszar gry (#stage2d) zajmuje lewą kolumnę pod logiem, mapa i opcje to nakładki w obszarze gry,
// a Wyposażenie wjeżdża pod Plecak. W trybie uproszczonym wszystko wraca na dawne miejsca.
function v2dLayout() {
  const is2d = getViewMode() === "2d";
  const art = document.getElementById("art");
  const stage = document.getElementById("stage2d");
  const log = document.getElementById("log");
  const ground = document.getElementById("ground-panel");
  const bag = document.getElementById("bag-panel");
  const eq = document.getElementById("equipment-slots-panel");
  const mapPanel = document.getElementById("map-panel");
  const minimap = document.getElementById("minimap");
  const actions = document.getElementById("actions");
  const left = document.querySelector(".raid-left");
  if (!art || !stage || !left || !log) return;
  document.body.classList.toggle("mode-2d", is2d);
  if (is2d) {
    if (art.parentNode !== stage) stage.appendChild(art);
    if (stage.parentNode !== left) log.insertAdjacentElement("afterend", stage);
    const drawer=document.getElementById("telemetry25");
    if(drawer&&log.parentNode!==drawer)drawer.appendChild(log);
    stage.style.display = "";
    if (minimap && minimap.parentNode !== stage) stage.appendChild(minimap);
    if (actions && actions.parentNode !== stage) stage.appendChild(actions);
    if (mapPanel) mapPanel.style.display = "none";
    // Ziemia w 2D: panel przenoszony do obszaru gry (prawy dolny róg), zawsze widoczna lista tego, co leży w pokoju
    if (ground) {
      if (ground.parentNode !== stage) { stage.appendChild(ground); }
      ground.classList.add("ground-2d"); ground.style.display = "";
    }
    if (bag && eq && eq.parentNode !== bag) bag.appendChild(eq);
    if (eq) eq.classList.add("eq-drawer");
  } else {
    if (art.parentNode !== left) left.insertBefore(art, left.firstChild);
    if(log.parentNode!==left)left.insertBefore(log,stage);
    stage.style.display = "none";
    if (minimap && mapPanel && minimap.parentNode !== mapPanel) mapPanel.appendChild(minimap);
    if (actions && actions.parentNode !== left) log.insertAdjacentElement("afterend", actions);
    if (mapPanel) mapPanel.style.display = "";
    if (ground) { // poza 2D: Ziemia wraca na swoje miejsce obok plecaka
      const row = bag ? bag.parentNode : null;
      if (row && ground.parentNode !== row) row.insertBefore(ground, bag);
      ground.classList.remove("ground-2d", "ground-collapsed");
      ground.style.display = "";
    }
    if (eq) {
      eq.classList.remove("eq-drawer", "eq-open");
      if (eq.parentNode !== left) left.appendChild(eq);
    }
  }
}

// Wywoływane z render() w raid.js, po renderArt (które czyści #art)
function render2D(node) {
  const art = document.getElementById("art");
  if (!art) return;
  v2dLayout();
  if (!is2DActive() || !node) { art.classList.remove("art-2d"); return; }
  if (!V2D.canvas) {
    V2D.canvas = document.createElement("canvas");
    V2D.canvas.width = V2D.W;
    V2D.canvas.height = V2D.H;
    V2D.ctx = V2D.canvas.getContext("2d");
    if (typeof v2dBindCanvas === "function") v2dBindCanvas(V2D.canvas);
  }
  art.classList.add("art-2d");
  if (V2D.canvas.parentNode !== art) {
    art.textContent = "";
    art.appendChild(V2D.canvas);
  }
  if (V2D.nodeId !== raid.node) v2dSpawn();
  v2dObserveActions();
  v2dPostActions();
  if (!V2D.loopOn) { V2D.loopOn = true; requestAnimationFrame(v2dLoop); }
  v2dDraw();
}

// Strzałki: ↓ rozsuwa Wyposażenie pod Plecakiem, ↑ chowa je
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.code === "KeyE" && is2DActive()) {
    const door = v2dNearbyLockedDoor();
    if (door && door.distance <= 105) { e.preventDefault(); move(MAP.nodes[raid.node].exits[door.side]); return; }
  }
  const eq = document.getElementById("equipment-slots-panel");
  if (!eq || !eq.classList.contains("eq-drawer")) return;
  if (e.code === "ArrowDown") { e.preventDefault(); eq.classList.add("eq-open"); }
  else if (e.code === "ArrowUp") { e.preventDefault(); eq.classList.remove("eq-open"); }
});
document.addEventListener("click", (e) => {
  const eq = document.getElementById("equipment-slots-panel");
  if (!eq || !eq.classList.contains("eq-drawer")) return;
  if (e.target.closest && e.target.closest("#equipment-slots-panel h3")) eq.classList.toggle("eq-open");
});
window.addEventListener("keyup", (e) => {
  if (V2D_KEYS.includes(e.code)) V2D.keys[e.code] = false;
});
window.addEventListener("blur", () => { V2D.keys = {}; });
// === Lista działań w stylu RDR2 (tylko tryb 2D) ===
// Pokazuje wyłącznie dostępne teraz opcje, bez kierunków WASD (drzwi są na obszarze gry).
let v2dActObs = null;
function v2dObserveActions() {
  const box = document.getElementById("actions");
  if (!box || v2dActObs) return;
  v2dActObs = new MutationObserver(() => v2dPostActions());
  v2dActObs.observe(box, { childList: true, subtree: true });
}

function v2dPostActions() {
  const box = document.getElementById("actions");
  const stage = document.getElementById("stage2d");
  if (!box || !stage || box.parentNode !== stage || getViewMode() !== "2d") return;
  if (v2dActObs) v2dActObs.disconnect();
  box.querySelectorAll(".act-btn").forEach((b) => {
    if (b.disabled || /^\[(W|A|S|D)\]/.test(b.textContent)) { b.remove(); return; }
    if (b.dataset.v2d) return;
    const m = b.textContent.match(/^\[(.+?)\]\s*(.*)$/);
    const key = m ? m[1] : "";
    const label = m ? m[2] : b.textContent;
    b.dataset.v2d = "1";
    b.textContent = "";
    const l = document.createElement("span");
    l.className = "v2d-lbl";
    l.textContent = label;
    const k = document.createElement("span");
    k.className = "v2d-key";
    k.textContent = key;
    b.append(l, k);
    if (!key) k.style.display = "none";
  });
  if (v2dActObs) v2dActObs.observe(box, { childList: true, subtree: true });
}

document.addEventListener("DOMContentLoaded", refreshViewModeButton);

// Prometeusz. Jedna warstwa skał i torów na bieżący pokój, poza pętlą świateł.
let mineCache45;
function mineFloor45(c,w,h,b,node){
 if(mineCache45?.node!==node||mineCache45.cv.width!==w||mineCache45.cv.height!==h){
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const g=cv.getContext("2d"),rand=v2dRng("rock"+raid.node);
  const ice=node.mine?.type==="helium3",deep=node.mine?.type==="xenonite_crystal";
  g.fillStyle=ice?"#243339":deep?"#2c2434":"#302924";g.fillRect(b,b,w-2*b,h-2*b);
  function face(x,y,r,col){
   g.beginPath();for(let j=0;j<7;j++){
    const a=j*.898,k=r*(.55+rand()*.45);
    g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k*.69);
   }g.closePath();g.fillStyle=col;g.fill();
  }
  for(let i=0;i<w*h/680;i++)face(rand()*w,rand()*h,i%9?rand()*5:rand()*43,i%2?"#00000029":"#f8deb10d");
  // Stemple, odsłonięte przekroje skał, żyły rud i lampy robocze.
  for(let side=0;side<4;side++){
   g.save();g.translate([0,w,w,0][side],[0,0,h,h][side]);g.rotate(side*Math.PI/2);
   const length=side%2?h:w;
   for(let x=0;x<length;x+=21){
    if(Math.abs(x-length/2)<V2D.DOOR/2+45)continue;
    const y=rand()*14;
    face(x,y,48,"#100f11");face(x,y,37,ice?"#405963":"#55483e");face(x+4,y-4,29,"#242124");
    if(rand()<.24){
     g.strokeStyle=ore45(node);g.lineWidth=2;g.beginPath();g.moveTo(x-16,y+11);g.lineTo(x-5,y+18);g.lineTo(x+3,y+10);g.lineTo(x+16,y+13);g.stroke();
    }
    if(x%231===0){
     g.fillStyle="#151518";g.fillRect(x-9,0,18,40);g.fillStyle="#88633e";g.fillRect(x-6,1,12,34);
     g.shadowColor="#ffad40";g.shadowBlur=22;g.fillStyle="#ffcc72";g.fillRect(x-7,29,14,6);g.shadowBlur=0;
    }
   }g.restore();
  }
  function track(x,y,a,len){
   g.save();g.translate(x,y);g.rotate(a);
   g.fillStyle="#100e0e80";g.fillRect(0,-29,len,58);
   for(let i=0;i<len;i+=26){
    g.fillStyle="#584234";g.fillRect(i,-26,9,52);g.fillStyle="#271e19";g.fillRect(i+7,-25,2,50);
   }
   for(const j of [-17,17]){
    g.fillStyle="#171617";g.fillRect(0,j-4,len,9);g.fillStyle="#968674";g.fillRect(0,j-3,len,3);
    for(let i=0;i<len;i+=26){g.fillStyle="#4a423d";g.fillRect(i+3,j+1,4,4)}
   }g.restore();
  }
  const vertical=/wyciąg|śluz|grot|transit/i.test(node.name);
  if(vertical)track(w/2,0,Math.PI/2,h);else track(0,h/2,0,w);
  if(/hala|baza|wyciąg/i.test(node.name))track(w/2,h/2,-Math.PI/4,h*.69);
  mineCache45={node,cv};
 }
 c.drawImage(mineCache45.cv,0,0);
}
function ore45(n){return ({helium3:"#6ce8ff",xenonite_crystal:"#df8aff",ore_titanium:"#bed4e5"})[n.mine?.type]||"#df9958"}
function mineProp45(c,o,n){
 if(o.wall||o.decal||o.label||!["skrzynia","kontener","stół","generator","beczka","regał"].includes(o.type))return false;
 c.save();c.translate(o.x,o.y);c.scale(o.w/64,o.h/40);
 c.fillStyle="#101216";c.fillRect(0,0,64,40);
 if(o.type==="generator"||/kruszarek/i.test(n.name)&&o.type==="stół"){
  c.fillStyle="#b87329";c.fillRect(2,2,60,36);
  for(let i=0;i<2;i++){
   c.save();c.translate(18+i*28,20);c.rotate(R8.t*(i?1:-1)*.65);
   c.fillStyle="#35363a";for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.fillRect(-3,-15,6,12)}
   for(const [r,col] of [[11,"#777980"],[5,"#222124"]]){c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=col;c.fill()}c.restore();
  }
 }else{
  c.fillStyle="#97612d";c.fillRect(2,3,60,34);c.fillStyle="#211d1e";c.fillRect(6,7,52,26);
  for(let i=0;i<12;i++){
   const x=10+i*13%43,y=11+i*7%17;
   c.fillStyle=i%3?"#62564b":ore45(n);c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y-4);c.lineTo(x+10,y+3);c.lineTo(x+3,y+6);c.fill();
  }
  for(const x of [8,45])for(const y of [0,35]){c.fillStyle="#11151a";c.fillRect(x,y,12,5);c.fillStyle="#a9a197";c.fillRect(x+2,y,8,2)}
 }
 c.restore();return true;
}
