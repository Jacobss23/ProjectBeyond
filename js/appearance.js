// === WYGLĄD POSTACI: opcje, zapis, rysowanie (gracz w 2D, kreator, ekran "Zmień wygląd") ===
const APPEARANCE_OPTIONS = {
  hair: { label: "Włosy", items: ["Krótkie wojskowe", "Długie związane", "Łysa", "Irokez", "Krótkie kręcone"] },
  face: { label: "Twarz", items: ["Blizna taktyczna", "Brak", "Maska gazowa", "Gogle", "Zarost"] },
  body: { label: "Ciało", items: ["Standardowe", "Szczupłe", "Masywne"] },
  suit: { label: "Kombinezon", items: ["EVA-MkII", "Pomarańczowy tytan", "Biały laboratorium", "Ciemny tunel", "Czerwony alarm"] },
  camo: { label: "Kamuflaż", items: ["Grafitowy", "Pustynny", "Lodowy", "Szary miejski", "Brak"] },
  insignia: { label: "Insygnia", items: ["Kolonia", "Brak", "Chór", "Syndykat", "Orbita"] },
};
const APP_SUIT_COLORS = ["#0284c7", "#ea580c", "#e2e8f0", "#1e293b", "#b91c1c"];
const APP_CAMO_COLORS = ["#334155", "#a16207", "#7dd3fc", "#64748b", null];
const APP_INSIGNIA_COLORS = ["#f59e0b", null, "#f472b6", "#ef4444", "#38bdf8"];
const APP_BODY_SCALE = [1, 0.92, 1.08];

function appDefault() { return { hair: 0, face: 0, body: 0, suit: 0, camo: 0, insignia: 0 }; }
// Uzupełnia brakujące pola i pilnuje zakresów (stare zapisy bez wyglądu też działają)
function appNorm(a) {
  const d = appDefault(), out = {};
  Object.keys(d).forEach((k) => {
    const n = a && Number.isInteger(a[k]) ? a[k] : d[k];
    out[k] = ((n % APPEARANCE_OPTIONS[k].items.length) + APPEARANCE_OPTIONS[k].items.length) % APPEARANCE_OPTIONS[k].items.length;
  });
  return out;
}
// Zapis wyglądu: w kreatorze w ccData, w grze w save (od razu na dysk)
function appCurrent() {
  if (typeof ccData !== "undefined" && document.getElementById("cc-step-1")) return appNorm(ccData.appearance);
  if (typeof save !== "undefined" && save) return appNorm(save.appearance);
  return appDefault();
}
function appCycle(key) {
  const cur = appCurrent();
  cur[key] = (cur[key] + 1) % APPEARANCE_OPTIONS[key].items.length;
  if (typeof ccData !== "undefined" && document.getElementById("cc-step-1")) {
    ccData.appearance = cur;
    renderCreatorAppearance();
  } else if (typeof save !== "undefined" && save) {
    save.appearance = cur;
    if (typeof writeSave === "function") writeSave(save);
  }
  return cur[key];
}
function appLabel(key, idx) { return `${APPEARANCE_OPTIONS[key].label}: ${APPEARANCE_OPTIONS[key].items[idx]}`; }
// Przyciski wyglądu w kreatorze (klik = następna opcja)
function renderCreatorAppearance() {
  const grid = document.getElementById("cc-appearance-grid");
  if (!grid) return;
  const cur = appCurrent();
  grid.innerHTML = "";
  Object.keys(APPEARANCE_OPTIONS).forEach((k) => {
    const b = document.createElement("button");
    b.className = "ph-btn";
    b.textContent = appLabel(k, cur[k]);
    b.onclick = () => appCycle(k) >= 0 && renderCreatorAppearance();
    grid.appendChild(b);
  });
}

// Rysowanie postaci: ciało, kamuflaż, pancerz, hełm, plecak, włosy, twarz, insygnia
// c – kontekst, x/y – środek, pr – promień, face – wektor kierunku, opts: {appearance, equipped, ITEMS}
// Typ chwytu z aktualnej broni: ręce i widoczna broń zależą od kategorii
function gripOf() {
  let w = null;
  try { w = typeof getActiveWeaponObject === "function" ? getActiveWeaponObject() : null; } catch (e) { w = null; }
  if (!w || w.name === "Pięści" || (typeof FISTS !== "undefined" && w === FISTS)) return { kind: "none" };
  const cat = w.category;
  const map = {
    pistol: { kind: "one", len: 0.9, w: 0.12 },
    plasma: { kind: "one", len: 1.1, w: 0.14, col: "#38bdf8" },
    smg: { kind: "two", len: 1.3, w: 0.2 },
    rifle: { kind: "two", len: 2.0, w: 0.15 },
    heavy: { kind: "two", len: 1.8, w: 0.26 },
    shotgun: { kind: "two", len: 1.6, w: 0.24 },
    sniper: { kind: "two", len: 2.4, w: 0.11 },
    melee_short: { kind: "blade", len: 1.0, w: 0.08 },
    melee_long: { kind: "long", len: 1.6, w: 0.1 },
  };
  return map[cat] || { kind: "none" };
}

function drawPlayerFigure(c, x, y, pr, face, opts) {
  const a = appNorm(opts && opts.appearance);
  const eq = (opts && opts.equipped) || {};
  const IT = (opts && opts.ITEMS) || (typeof ITEMS !== "undefined" ? ITEMS : {});
  const idOf = (v) => (typeof v === "object" && v ? v.id : v);
  const fx = face && (face.x || face.y) ? face.x : 1, fy = face && (face.x || face.y) ? face.y : 0;
  const fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;   // kierunek patrzenia
  const px_ = -uy, py_ = ux;                                         // bok
  const S = pr * APP_BODY_SCALE[a.body];
  const wk = Math.min(1, (opts && opts.speedK) || 0);
  const wph = (opts && opts.walk) || 0;
  const swing = Math.sin(wph) * 0.2 * wk;           // ramiona/ręce naprzemiennie
  const sway = Math.sin(wph) * 0.05 * wk;           // kołysanie w bok
  const brth = 1 + Math.sin((opts && opts.clock || 0) * 2.4) * 0.015 * (1 - wk);
  const ang = Math.atan2(uy, ux);
  // punkt: fu wzdłuż kierunku patrzenia (w jednostkach S), fp w bok
  const P = (fu, fp) => [x + ux * S * fu * brth + px_ * S * (fp + sway), y + uy * S * fu * brth + py_ * S * (fp + sway)];
  const SUIT = APP_SUIT_COLORS[a.suit];
  const DK = "#0b192c";
  const SKIN = "#d9a77c";
  const hel = idOf(eq.helmet), ar = idOf(eq.armor), bp = idOf(eq.backpack);
  const shade = (col, k) => {
    const n = parseInt(col.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
  };
  const elli = (cx, cy, rxF, ryF, rot) => { c.beginPath(); c.ellipse(cx, cy, rxF, ryF, rot, 0, Math.PI * 2); };
  c.save();
  // cień
  c.fillStyle = "rgba(0,0,0,0.3)"; elli(x + 3, y + 4, S * 1.05, S * 0.95, ang); c.fill();

  // plecak: bryła za plecami + paski na barkach
  if (bp) {
    const col = (IT[bp] && IT[bp].tint) || "#78716c";
    const [bx, by] = P(-0.6, 0);
    c.fillStyle = col; c.strokeStyle = DK; c.lineWidth = 1.8;
    elli(bx, by, S * 0.5, S * 0.7, ang); c.fill(); c.stroke();
    c.fillStyle = shade(col, 0.7); elli(bx - ux * S * 0.12, by - uy * S * 0.12, S * 0.22, S * 0.36, ang); c.fill();
    c.strokeStyle = shade(col, 0.5); c.lineWidth = Math.max(1.5, S * 0.1);
    [1, -1].forEach((sg) => { const [s1, s2] = P(0.1, sg * 0.45), [e1, e2] = P(-0.5, sg * 0.35); c.beginPath(); c.moveTo(s1, s2); c.lineTo(e1, e2); c.stroke(); });
  }

  // nogi / biodra z tyłu (ciemniejsze)
  c.fillStyle = shade(SUIT, 0.55); c.strokeStyle = DK; c.lineWidth = 1.8;
  elli(...P(-0.5, 0), S * 0.42, S * 0.5, ang); c.fill(); c.stroke();

  // tułów: owal szeroki w barkach
  const [tx, ty] = P(0, 0);
  const tg = c.createRadialGradient(tx - px_ * S * 0.25, ty - py_ * S * 0.25, S * 0.1, tx, ty, S * 0.95);
  tg.addColorStop(0, shade(SUIT, 1.3)); tg.addColorStop(0.7, SUIT); tg.addColorStop(1, shade(SUIT, 0.6));
  c.fillStyle = tg; c.strokeStyle = DK; c.lineWidth = 2;
  elli(tx, ty, S * 0.62, S * 0.95, ang); c.fill(); c.stroke();

  // kamuflaż
  const camo = APP_CAMO_COLORS[a.camo];
  if (camo) {
    c.save(); elli(tx, ty, S * 0.62, S * 0.95, ang); c.clip();
    [[-0.1, 0.45, 0.34], [0.2, -0.5, 0.3], [-0.35, -0.2, 0.26], [0.25, 0.25, 0.2]].forEach(([du, dp, s]) => {
      const [bx, by] = P(du, dp), rr = S * s;
      const cg = c.createRadialGradient(bx, by, 0, bx, by, rr);
      cg.addColorStop(0, camo); cg.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = 0.45; c.fillStyle = cg; c.beginPath(); c.arc(bx, by, rr, 0, Math.PI * 2); c.fill();
    });
    c.restore(); c.globalAlpha = 1;
  }

  // pancerz na klatce lub szew + kieszeń
  if (ar) {
    const def = (IT[ar] && IT[ar].def) || 0;
    const col = def >= 9 ? "#eab308" : def >= 6 ? "#94a3b8" : "#64748b";
    const [px2, py2] = P(0.15, 0);
    c.save(); c.translate(px2, py2); c.rotate(ang);
    c.fillStyle = shade(col, 0.9); c.strokeStyle = DK; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect ? c.roundRect(-S * 0.3, -S * 0.55, S * 0.5, S * 1.1, S * 0.14) : c.rect(-S * 0.3, -S * 0.55, S * 0.5, S * 1.1);
    c.fill(); c.stroke();
    c.fillStyle = shade(col, 1.25); c.fillRect(-S * 0.22, -S * 0.44, S * 0.34, S * 0.1);
    c.restore();
  } else {
    const [s1, s2] = P(0.15, 0), [e1, e2] = P(0.6, 0);
    c.strokeStyle = "rgba(11,25,44,0.5)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s1, s2); c.lineTo(e1, e2); c.stroke();
  }

  // insygnia na lewym barku
  const ins = APP_INSIGNIA_COLORS[a.insignia];
  if (ins) {
    const [ix, iy] = P(0.1, -0.7);
    c.save(); c.translate(ix, iy); c.rotate(ang);
    c.fillStyle = ins; c.strokeStyle = DK; c.lineWidth = 1;
    c.beginPath(); c.rect(-S * 0.13, -S * 0.1, S * 0.26, S * 0.2); c.fill(); c.stroke();
    c.restore();
  }

  // ręce zależne od typu chwytu; broń widoczna jako cienka bryła
  const G = (opts && opts.grip) || gripOf();
  const armTo = (elbow, hand, sleeveW) => {
    c.lineCap = "round";
    c.strokeStyle = DK; c.lineWidth = S * (sleeveW + 0.1);
    c.beginPath(); c.moveTo(elbow[0], elbow[1]); c.lineTo(hand[0], hand[1]); c.stroke();
    c.strokeStyle = shade(SUIT, 0.95); c.lineWidth = S * sleeveW;
    c.beginPath(); c.moveTo(elbow[0], elbow[1]); c.lineTo(hand[0], hand[1]); c.stroke();
  };
  const hand = (h) => { c.fillStyle = "#1f2937"; c.strokeStyle = DK; c.lineWidth = 1.2; c.beginPath(); c.arc(h[0], h[1], S * 0.17, 0, Math.PI * 2); c.fill(); c.stroke(); };
  const shoulder = (sg) => { const [sx, sy] = P(0.15, sg * 0.82); c.fillStyle = shade(SUIT, 1.3); c.strokeStyle = DK; c.lineWidth = 1.4; c.beginPath(); c.arc(sx, sy, S * 0.22, 0, Math.PI * 2); c.fill(); c.stroke(); return [sx, sy]; };
  const barrel = (from, to, w, col) => {
    c.lineCap = "butt"; c.strokeStyle = DK; c.lineWidth = S * (w + 0.06);
    c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(to[0], to[1]); c.stroke();
    c.strokeStyle = col || "#4b5563"; c.lineWidth = S * w;
    c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(to[0], to[1]); c.stroke();
  };
  const sw = swing * 0.3; // w gotowości ruch ograniczony
  if (G.kind === "two") { // karabin/SMG/strzelba/snajper: obie ręce na broni, lufa na środku
    const hL = P(0.8 + sw, 0.2), hR = P(0.55 - sw, -0.25);
    const sL = shoulder(1), sR = shoulder(-1);
    armTo(P(0.4, 0.9), hL, 0.32); armTo(P(0.3, -0.9), hR, 0.32);
    barrel(P(0.5, 0), P(0.6 + G.len, 0), G.w, G.col);
    hand(hL); hand(hR);
  } else if (G.kind === "one") { // pistolet/plazma: jedna ręka wyciągnięta, druga przy klatce
    const hR = P(0.95 + sw, -0.1);
    shoulder(1); shoulder(-1);
    armTo(P(0.55, -0.6), hR, 0.32);
    armTo(P(0.25, 0.8), P(0.45, 0.25), 0.32);
    barrel(P(0.9, -0.1), P(0.9 + G.len, -0.1), G.w, G.col);
    hand(hR); hand(P(0.45, 0.25));
  } else if (G.kind === "blade") { // broń biała jednoręczna
    const hR = P(0.9 + sw, -0.15);
    shoulder(1); shoulder(-1);
    armTo(P(0.5, -0.6), hR, 0.32);
    armTo(P(0.25, 0.8), P(0.2, 0.5), 0.32);
    barrel(P(0.9, -0.15), P(0.9 + G.len, -0.15), G.w, "#cbd5e1");
    hand(hR);
  } else if (G.kind === "long") { // broń długa jednoręczna/dwuręczna, trzymana skośnie
    const hL = P(0.45, 0.35), hR = P(0.35, -0.35);
    shoulder(1); shoulder(-1);
    armTo(P(0.4, 0.9), hL, 0.32); armTo(P(0.25, -0.9), hR, 0.32);
    barrel(P(0.5, 0.2), P(0.5 + G.len * 0.85, -0.45), G.w, "#78716c");
    hand(hL); hand(hR);
  } else { // pięści: ręce z przodu w gotowości
    const hL = P(0.7 + sw, 0.5), hR = P(0.7 - sw, -0.5);
    shoulder(1); shoulder(-1);
    armTo(P(0.35, 0.95), hL, 0.32); armTo(P(0.35, -0.95), hR, 0.32);
    hand(hL); hand(hR);
  }

  // głowa: mniejsza, siedzi w przedniej części barków
  const HR = S * 0.3;
  const [hdx, hdy] = P(0.22, 0);
  c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(hdx - ux * HR * 0.2, hdy - uy * HR * 0.2, HR * 1.05, 0, Math.PI * 2); c.fill();
  c.fillStyle = SKIN; c.strokeStyle = DK; c.lineWidth = 1.5;
  c.beginPath(); c.arc(hdx, hdy, HR, 0, Math.PI * 2); c.fill(); c.stroke();

  const hair = a.hair;
  if (hel) {
    const hc = (IT[hel] && IT[hel].tint) || "#94a3b8";
    const hg = c.createRadialGradient(hdx - HR * 0.3, hdy - HR * 0.3, HR * 0.1, hdx, hdy, HR * 1.1);
    hg.addColorStop(0, shade(hc, 1.35)); hg.addColorStop(1, shade(hc, 0.7));
    c.fillStyle = hg; c.strokeStyle = DK; c.lineWidth = 1.4;
    c.beginPath(); c.arc(hdx, hdy, HR * 1.12, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "rgba(56,189,248,0.75)"; elli(hdx + ux * HR * 0.5, hdy + uy * HR * 0.5, HR * 0.2, HR * 0.6, ang + Math.PI / 2); c.fill();
  } else if (hair !== 2) {
    c.fillStyle = "#1c1917"; c.strokeStyle = "#0a0a0a"; c.lineWidth = 1;
    if (hair === 0) { c.beginPath(); c.arc(hdx, hdy, HR * 0.98, ang + 1.2, ang + 5.1); c.closePath(); c.fill(); }
    else if (hair === 1) { c.beginPath(); c.arc(hdx, hdy, HR * 0.98, ang + 1.0, ang + 5.3); c.closePath(); c.fill(); const [kx, ky] = P(-0.1, 0); elli(kx, ky, S * 0.16, S * 0.3, ang); c.fill(); }
    else if (hair === 3) { c.lineCap = "round"; c.strokeStyle = "#1c1917"; c.lineWidth = Math.max(2, HR * 0.5); c.beginPath(); c.moveTo(hdx - ux * HR * 0.9, hdy - uy * HR * 0.9); c.lineTo(hdx + ux * HR * 0.2, hdy + uy * HR * 0.2); c.stroke(); }
    else if (hair === 4) { c.fillStyle = "#1c1917"; for (let i = 0; i < 8; i++) { const an = ang + 1.2 + i * 0.55; c.beginPath(); c.arc(hdx + Math.cos(an) * HR * 0.7, hdy + Math.sin(an) * HR * 0.7, HR * 0.2, 0, Math.PI * 2); c.fill(); } }
  }

  // twarz (tylko gdy bez hełmu)
  if (!hel) {
    [1, -1].forEach((sg) => {
      const ex = hdx + ux * HR * 0.5 + px_ * sg * HR * 0.4, ey = hdy + uy * HR * 0.5 + py_ * sg * HR * 0.4;
      c.fillStyle = "#0f172a"; c.beginPath(); c.arc(ex, ey, Math.max(0.9, HR * 0.14), 0, Math.PI * 2); c.fill();
    });
  }
  if (a.face === 0) { c.strokeStyle = "rgba(170,60,60,0.9)"; c.lineWidth = Math.max(1, HR * 0.14); c.beginPath(); c.moveTo(hdx + px_ * HR * 0.6, hdy + py_ * HR * 0.6); c.lineTo(hdx + ux * HR * 0.6 - px_ * HR * 0.1, hdy + uy * HR * 0.6 - py_ * HR * 0.1); c.stroke(); }
  if (a.face === 2 && !hel) { c.fillStyle = "rgba(51,65,85,0.95)"; c.strokeStyle = DK; c.lineWidth = 1; elli(hdx + ux * HR * 0.5, hdy + uy * HR * 0.5, HR * 0.5, HR * 0.72, ang + Math.PI / 2); c.fill(); c.stroke(); }
  if (a.face === 3) { c.strokeStyle = DK; c.lineWidth = 1; c.fillStyle = "rgba(56,189,248,0.8)"; elli(hdx + ux * HR * 0.5, hdy + uy * HR * 0.5, HR * 0.2, HR * 0.62, ang + Math.PI / 2); c.fill(); c.stroke(); }
  if (a.face === 4) { c.strokeStyle = "rgba(28,25,23,0.8)"; c.lineWidth = Math.max(1.2, HR * 0.3); c.lineCap = "round"; c.beginPath(); c.arc(hdx + ux * HR * 0.1, hdy + uy * HR * 0.1, HR * 0.72, ang - 1.0, ang + 1.0); c.stroke(); }
  c.restore();
}

// Portret w schronie (.art.portrait): aktualny wygląd postaci z ekwipunkiem
function renderHubPortrait(){
 const box=document.querySelector("#hub-main .art.portrait");
 if(!box||typeof save==="undefined"||!save)return;
 const eq=save.equipped||{},a=appNorm(save.appearance);
 const id=k=>eq[k]?.id||eq[k];
 const slot=[eq.activeWeapon,"ranged","ranged2","melee"].find(k=>k&&ITEMS[id(k)]?.type==="weapon");
 const weapon=id(slot),mods=eq[slot+"Mods"]||{};
 const gear=["helmet","armor","backpack"].map(id);
 const key=JSON.stringify([gear,a,weapon,mods]);
 if(box.dataset?.renderKey===key)return;
 const names=[...gear,weapon].map(i=>ITEMS[i]?.name).filter(Boolean);
 box.title=names.join(" · ")||"Kombinezon pokładowy";
 box.setAttribute("role","img");
 box.setAttribute("aria-label","Portret postaci · "+box.title);
 const profile=weapon&&typeof armProfile==="function"?armProfile(weapon,mods)
   .replaceAll("wiSteel","hub39Steel").replaceAll("wiEdge","hub39Edge")
   .replaceAll('tabindex="0"','').replace("<svg ",'<svg x="4" y="115" width="172" height="58" '):"";
 box.innerHTML=crew39(a,...gear,profile);
 if(box.dataset)box.dataset.renderKey=key;
}

function crew39(a,helmet,armor,bag,profile){
 const h=ITEMS[helmet],b=ITEMS[bag],v=ITEMS[armor],plate=v?.def||0;
 const suit=APP_SUIT_COLORS[a.suit],trim=APP_CAMO_COLORS[a.camo],patch=APP_INSIGNIA_COLORS[a.insignia];
 const steel=armor==="armor_choir"?"#85689c":plate>=9?"#67849b":plate>=6?"#556575":"#60746e";
 const hair=[
 "M57 63L54 43L60 30L68 29L70 23L95 20L114 28L124 44L120 64L113 46L90 43L69 47Z",
 "M55 71Q44 21 86 19Q132 16 124 76L116 56L109 44L101 37Q89 48 65 51Z",
 "",
 "M78 42L77 25L82 26L84 12L89 16L96 9L101 22L105 22L100 44Z",
 "M56 59Q43 48 53 40Q46 28 62 27Q61 15 77 19Q87 8 99 18Q118 13 117 28Q137 30 124 45L122 62L113 48Q103 51 98 43Q87 51 76 44L64 51Z"
 ][a.hair];
 const pair=art=>art+'<g transform="translate(180 0) scale(-1 1)">'+art+'</g>';
 const packTop=92-(b?.bagRows||0)*2;
 return `<svg class="hub-portrait-cv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 170" aria-hidden="true">
 <defs>
 <linearGradient id="skin39" x2="1" y2=".35"><stop stop-color="#ffe2b7"/><stop offset=".51" stop-color="#dc9d79"/><stop offset="1" stop-color="#915851"/></linearGradient>
 <linearGradient id="visor39" x2=".24" y2="1"><stop stop-color="#80dae4"/><stop offset=".34" stop-color="#326582"/><stop offset="1" stop-color="#071829"/></linearGradient>
 </defs>
 <g fill="none" stroke="#7cd5ee" opacity=".29"><circle cx="90" cy="79" r="63"/><circle cx="90" cy="79" r="69" stroke-dasharray="1 7"/><path d="M5 74H33M147 74H175M90 2V12"/></g>
 <g stroke="#071626" stroke-width="2" stroke-linejoin="round">
 ${b?pair(`<g transform="translate(0 ${packTop})"><path d="M17 74V9L26 0H63V75" fill="#192c40"/><path d="M20 31V11L28 4H53L40 31Z" fill="${b.tint||'#7c9384'}"/><path d="M23 15H46M21 21H44M28 0V29" fill="none"/></g>`):""}
 <g transform="translate(90 0) scale(${APP_BODY_SCALE[a.body]} 1) translate(-90 0)">
 <path d="M-5 177L9 128L57 104L64 92H116L123 104L171 128L185 177" fill="${suit}"/>
 <path fill="#102037" d="M30 176L41 115L64 96L116 96L139 115L150 176"/>
 <path d="M70 81H110V112L90 126L70 112Z" fill="#905b4b"/>
 ${pair(`<path d="M37 118L61 98L90 124V136L59 123Z" fill="#40566b"/><path d="M7 139L12 129L36 118L30 140L1 157Z" fill="${trim||suit}"/><path d="M12 131L33 121" stroke="#bce9f5" opacity=".65"/>`)}
 ${v?`<path fill="${steel}" d="M39 124L90 137L141 124L137 175H43Z"/><path d="M46 133L90 146L134 133L122 163H58Z" fill="#23374a"/>${pair('<path d="M56 120L43 107L13 118L4 142L35 134Z" fill="'+steel+'"/><path d="M16 121L40 112" stroke="#bdced9"/>')}${plate>=9?pair('<path d="M1 151L9 136L34 130L31 146Z" fill="#40576c"/>'):""}${Array.from({length:Math.min(plate,12)},(_,i)=>'<path d="M'+(65+i*4)+' 151v5" stroke="#9ebed3"/>').join("")}`:""}
 ${b?pair('<path d="M43 111L52 107L70 174H56Z" fill="#142533"/><path d="M48 124L60 121L63 133L51 136Z" fill="#8397a7"/>'):""}
 ${patch?`<path d="M14 137L29 132L26 143L18 150L12 147Z" fill="${patch}"/><path d="M16 143L21 138L25 140" fill="none"/>`:""}
 </g>
 ${!h&&a.hair===1?'<path d="M67 47Q35 56 48 111L60 98L72 66" fill="#573b35"/>':""}
 <path d="M58 62Q48 56 54 74L62 79L67 91L81 104Q90 108 99 104L113 91L118 79L126 74Q132 56 122 62L121 45Q116 23 90 23Q63 23 59 45Z" fill="url(#skin39)"/>
 <path d="M90 47L114 45L119 60L112 84L96 101L84 102L100 90L105 75L93 70Z" fill="#65363e" opacity=".27" stroke="none"/>
 ${pair('<path d="M66 59L72 56L84 60L83 62L72 59Z" fill="#462e2c" stroke="none"/><path d="M68 65L74 63L83 66L74 68Z" fill="#fff3db" stroke="#542f32" stroke-width="1"/><circle cx="76" cy="65" r="2.2" fill="#233949" stroke="none"/>')}
 <path d="M89 67L85 78L92 79M81 88L91 87L99 88" fill="none" stroke="#723e3b" stroke-width="1.6"/>
 ${a.face===0?'<path d="M107 53L101 75" stroke="#a25143" stroke-width="1.4"/>':a.face===4?'<path d="M61 73L76 88Q90 78 104 88L118 73L111 92L97 104H82L68 92Z" fill="#38272b" stroke="none"/><path d="M83 89H98" stroke="#c88975"/>':""}
 ${h?`<path d="M51 67L50 44L58 25L76 16H104L122 25L130 44L129 67L115 54L90 50L65 54Z" fill="#30465b"/>
 <path d="M54 43L63 27L78 20H102L117 27L126 43L90 38Z" fill="#597488"/>
 <path d="M78 18H102L98 39H82Z" fill="${h.tint}"/>
 ${pair('<path d="M49 56L58 50L63 79L53 82L48 75Z" fill="#24374a"/><path d="M53 62V72" stroke="'+h.tint+'"/>')}
 <path d="M51 51L90 43L129 51L124 57L90 51L56 57Z" fill="#152538"/>
 ${helmet==="helmet_recon"?'<path d="M126 55L134 13" stroke="#9bc5db"/>':""}`:`<path d="${hair}" fill="#463231" stroke="#291f26"/>`}
 ${a.face===3||helmet==="helmet_heavy"||helmet==="helmet_night"||helmet==="helmet_sniper"?'<path d="M58 58Q90 50 122 58L117 73L99 76L90 69L81 76L63 73Z" fill="url(#visor39)"/><path d="M67 60L77 59L70 69H65Z" fill="#a5faff" opacity=".5" stroke="none"/>':""}
 ${helmet==="helmet_night"?pair('<circle cx="75" cy="65" r="9" fill="#19313c"/><circle cx="75" cy="65" r="5" fill="#75ffcd"/>'):""}
 ${a.face===2||helmet==="helmet_heavy"?'<path d="M63 84L90 71L117 84L103 105H77Z" fill="#263c50"/><path d="M81 87H99M81 92H99M84 97H96" stroke="#81bbce"/>'+pair('<circle cx="69" cy="89" r="9" fill="#456275"/>'):""}
 </g>
 <g transform="rotate(-17 90 144)">${profile}</g>
 </svg>`;
}

// Ekran "Zmień wygląd" w schronie (przycisk w Ekwipunku i Magazynie)
function openAppearanceModal() {
  if (document.getElementById("appearance-modal")) return;
  const wrap = document.createElement("div");
  wrap.id = "appearance-modal";
  wrap.style.cssText = "position:fixed;inset:0;background:rgba(2,6,12,0.85);z-index:9998;display:flex;align-items:center;justify-content:center;";
  wrap.innerHTML = `<div style="background:#0b1220;border:1px solid #38bdf8;border-radius:8px;padding:14px;min-width:420px;color:#e2e8f0;">
    <div style="font-weight:bold;color:#38bdf8;margin-bottom:8px;">ZMIEŃ WYGLĄD</div>
    <div style="display:flex;gap:14px;align-items:flex-start;">
      <canvas id="app-preview" width="200" height="200" style="background:#070d18;border:1px solid #1e293b;border-radius:6px;"></canvas>
      <div id="app-rows" style="display:grid;grid-template-columns:1fr;gap:6px;flex:1;"></div>
    </div>
    <div style="text-align:right;margin-top:10px;"><button id="app-close">Zamknij</button></div></div>`;
  document.body.appendChild(wrap);
  const rows = document.getElementById("app-rows");
  const redraw = () => {
    const cv = document.getElementById("app-preview"), cx = cv.getContext("2d");
    cx.clearRect(0, 0, cv.width, cv.height);
    const eq = (typeof save !== "undefined" && save && save.equipped) || {};
    drawPlayerFigure(cx, 100, 100, 60, { x: 1, y: 0 }, { appearance: appCurrent(), equipped: eq });
    renderHubPortrait();
    Object.keys(APPEARANCE_OPTIONS).forEach((k) => {
      const b = rows.querySelector(`[data-k="${k}"]`); if (b) b.textContent = appLabel(k, appCurrent()[k]);
    });
  };
  Object.keys(APPEARANCE_OPTIONS).forEach((k) => {
    const b = document.createElement("button");
    b.dataset.k = k; b.className = "sm";
    b.style.cssText = "text-align:left;";
    b.textContent = appLabel(k, appCurrent()[k]);
    b.onclick = () => { appCycle(k); redraw(); };
    rows.appendChild(b);
  });
  document.getElementById("app-close").onclick = () => wrap.remove();
  redraw();
}
