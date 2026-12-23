// === CUTSCENKI RAJDU: wejście, śmierć, ewakuacja (bez napisów, tylko obraz) ===
// csPlay(kind, done, opts): pełnoekranowa nakładka z animacją; po zakończeniu wywołuje done() raz.
// opts.hold: nakładka zostaje czarna po scenie (do csReturnButton / csRemove).
// v1.99.92: sceny nie da się pominąć (brak przerwania klikiem). Nakładka blokuje myszkę, więc gra nie dostaje wejścia w trakcie.
let csRunning = null;

// Wygląd wejścia zależy od mapy. Planety mają własne barwy i detale, stacje mają wejście do doku.
const CS_THEMES = {
  generic: { type: "planet", sky: ["#010410", "#06101f"], body: ["#94a3b8", "#475569", "#1e293b"], glow: "148,163,184", features: [], trail: "rgba(186,230,253,0.35)", dust: "rgba(226,232,240,0.5)" },
  // Mars: pustynna planeta z wydmami (lądowanie awaryjne)
  mars: { type: "planet", sky: ["#1a0a04", "#2c1206"], body: ["#f97316", "#9a3412", "#3b1606"], glow: "249,115,22", features: ["dunes"], trail: "rgba(254,215,170,0.35)", dust: "rgba(253,186,116,0.45)" },
  // Ziemia: zniszczona po pierwszej fali Szeptu, dym, zgaszone miasta, bez czystego błękitu
  earth_ruin: { type: "planet", sky: ["#05060a", "#100d0b"], body: ["#78716c", "#44403c", "#1c1917"], glow: "234,88,12", features: ["smog", "ruins"], trail: "rgba(203,213,225,0.3)", dust: "rgba(120,113,108,0.55)" },
  // Tytan: księżyc Saturna, gęsta mgła metanowa; Saturn z pierścieniami w tle
  titan: { type: "planet", sky: ["#120a02", "#2b1a06"], body: ["#fbbf24", "#b45309", "#451a03"], glow: "251,191,36", features: ["haze"], bg: "saturn", trail: "rgba(254,243,199,0.35)", dust: "rgba(253,230,138,0.4)" },
  // Europa: lodowy księżyc Jowisza; Jowisz w tle
  europa: { type: "planet", sky: ["#0a0604", "#1c1208"], body: ["#f1f5f9", "#93c5fd", "#1e3a8a"], glow: "186,230,253", features: ["ice"], bg: "jupiter", trail: "rgba(224,242,254,0.35)", dust: "rgba(224,242,254,0.45)" },
  // Tau Ceti e: zielona równina z ruinami fabryki Helix
  tau_e: { type: "planet", sky: ["#04120f", "#0b2a22"], body: ["#34d399", "#065f46", "#022c22"], glow: "52,211,153", features: ["clouds"], trail: "rgba(167,243,208,0.35)", dust: "rgba(167,243,208,0.4)" },
  tau_e_colony: { type: "planet", sky: ["#04120f", "#0b2a22"], body: ["#6ee7b7", "#047857", "#022c22"], glow: "110,231,183", features: ["clouds", "moon"], trail: "rgba(167,243,208,0.35)", dust: "rgba(167,243,208,0.4)" },
  // Tau Ceti f: Bastion Kryształowy
  tau_f_crystal: { type: "planet", sky: ["#0b0416", "#1e0b33"], body: ["#c084fc", "#6d28d9", "#2e1065"], glow: "192,132,252", features: ["crystals"], trail: "rgba(233,213,255,0.35)", dust: "rgba(216,180,254,0.4)" },
  // Wega IV: lodowy glob z metanowym szronem
  ice: { type: "planet", sky: ["#06111c", "#0f2a3f"], body: ["#e0f2fe", "#7dd3fc", "#0c4a6e"], glow: "186,230,253", features: ["ice"], trail: "rgba(224,242,254,0.35)", dust: "rgba(224,242,254,0.5)" },
  // Stacje: wejście do doku, kolor świateł zależy od stacji
  station_research: { type: "station", light: "56,189,248" },   // Wega-7: laboratorium, zimne światło
  station_defense: { type: "station", light: "248,113,113" },   // Tau Ceti f: stacja obrony, czerwone alarmy
  station_relay: { type: "station", light: "125,211,252" },     // Neptun: stacja odbiorcza, lodowate światło
};

// Mapa -> wygląd wejścia
function csThemeFor(mapId) {
  const T = {
    tutorial: "mars", titan_dome: "titan", titan_archive: "titan", titan_mines: "titan",
    ziemia_clinic: "earth_ruin", neptun_relay: "station_relay", jowisz_depths: "europa",
    tau_e_factory: "tau_e", tau_e_colony: "tau_e_colony", tau_f_bastion: "tau_f_crystal",
    vega_iv_glacier: "ice", vega: "station_research", uran_armory: "station_defense",
  };
  return CS_THEMES[T[mapId]] || CS_THEMES.generic;
}

// v.1.99.76: ekran procedury ekstrakcji (cutscenka "brief" po wejściu na mapę)
const CS_TEMP = {
  // planety: powierzchnia zgodna z klimatem świata
  tutorial: "-60°C",            // Mars, lądowanie awaryjne
  titan_dome: "+14°C",          // miasto pod kopułą (podtrzymywane ogrzewanie)
  titan_archive: "+11°C",       // podziemne archiwum połączone z kopułą
  titan_mines: "+6°C",          // szyby wydobywcze połączone z kopułą, chłodniejsze niż miasto
  ziemia_clinic: "+21°C",       // budynek laboratorium na Ziemi
  jowisz_depths: "+18°C",       // podlodowy skarbiec z ogrzewaniem bazy
  tau_e_factory: "+18°C",       // ruiny fabryki na powierzchni Tau Ceti e
  tau_e_colony: "+22°C",        // posterunek kolonii
  tau_f_bastion: "-35°C",       // bastion na zimnej planecie
  vega_iv_glacier: "-78°C",     // Wega IV: lodowa planeta, zakład na zewnątrz lodu
  // stacje orbitalne: normalna temperatura wnętrza
  vega: "+23°C",                // Stacja Badawcza Wega-7
  uran_armory: "+22°C",         // Stacja Obrony Orbitalnej
  neptun_relay: "+23°C",        // Nadajnik na stacji odbiorczej
};
function csBriefInfo(key) {
  const m = (typeof MAPS !== "undefined" && MAPS[key]) || {};
  const tier = (typeof MAP_TIERS !== "undefined" && MAP_TIERS[key] !== undefined) ? MAP_TIERS[key] : 1;
  let hazard = "BRAK";
  if (key.startsWith("titan_")) hazard = key==="titan_mines"?"WYCIEK GAZU":"BURZA METANOWA";
  else if (["vega", "uran_armory", "tau_f_bastion"].includes(key)) hazard = "PLANOWANE WYŁĄCZENIE DOSTAWY TLENU";
  return {
    name: m.name || key,
    lever: !!(m.evac && m.evac.lever),
    danger: Math.max(1, Math.min(5, tier + 1)),
    temp: CS_TEMP[key] || "-120°C",
    hazard,
  };
}

const TUT_ORIG_DUR = 9.5; // długość samouczka przed wydłużeniem
function csPlay(kind, done, opts) {
  const hold = !!(opts && opts.hold);
  if (opts && opts.theme === undefined && opts.map) opts.theme = csThemeFor(opts.map);
  if (csRunning) csRunning.stop();
  document.querySelectorAll("#cs-overlay").forEach((el) => el.remove()); // zostawiona nakładka nie może zostać pod nową
  const dur = { enter: 3.0, death: 3.6, extract: 3.4, tutorial_intro: 15, brief: 12 }[kind] || 3; // samouczek: 15 s całości (animacje rozciągnięte, patrz TUT_ORIG_DUR)
  const ov = document.createElement("div");
  ov.id = "cs-overlay";
  ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:#000;cursor:pointer;";
  const cv = document.createElement("canvas");
  cv.style.cssText = "width:100%;height:100%;display:block;";
  ov.appendChild(cv);
  document.body.appendChild(ov);
  const c = cv.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = () => {
    cv.width = Math.max(320, Math.floor(window.innerWidth * dpr));
    cv.height = Math.max(180, Math.floor(window.innerHeight * dpr));
  };
  size();
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const stars = Array.from({ length: 140 }, () => ({ x: rnd(), y: rnd() * 0.75, r: 0.35 + rnd() * 1.5, s: rnd(), z: 0.3 + rnd() * 0.7 }));
  const dust = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 2.2, v: 0.2 + rnd() * 0.8 }));
  const t0 = performance.now();
  let raf = 0, finished = false;

  const stop = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    if (!hold) ov.remove();
    window.removeEventListener("resize", size);
    if (csRunning === ctl) csRunning = null;
    if (done) done();
  };
  const ctl = { stop, overlay: ov };
  csRunning = ctl;

  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => x * x * (3 - 2 * x);
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeIn = (x) => Math.pow(clamp(x), 3);
  const seg = (p, a, b) => clamp((p - a) / (b - a));

  // --- wspólne elementy: pasy kina, ziarno, winieta ---
  function letterbox(p, w, h, k) {
    const bar = h * 0.085 * k;
    c.fillStyle = "#000"; c.fillRect(0, 0, w, bar); c.fillRect(0, h - bar, w, bar);
  }
  function vignette(w, h, k) {
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.95);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${(0.7 * k).toFixed(3)})`);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  function grain(w, h, amt) {
    if (amt <= 0) return;
    c.fillStyle = `rgba(255,255,255,${amt.toFixed(3)})`;
    for (let i = 0; i < 140; i++) c.fillRect(rnd() * w, rnd() * h, dpr, dpr);
  }
  function starField(w, h, p, drift) {
    stars.forEach((s) => {
      const x = ((s.x - drift * s.z + 1) % 1) * w, y = s.y * h;
      const tw = 0.55 + 0.45 * Math.sin(p * 9 + s.s * 20);
      c.globalAlpha = (0.35 + 0.65 * s.s) * tw;
      c.fillStyle = s.s > 0.85 ? "#bae6fd" : "#e2e8f0";
      c.beginPath(); c.arc(x, y, s.r * s.z * dpr, 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
  }
  function planet(w, h, cx, cy, rad, glow, th) {
    const gl = c.createRadialGradient(cx, cy, rad * 0.95, cx, cy, rad * 1.35);
    gl.addColorStop(0, `rgba(${th.glow},${(0.35 * glow).toFixed(3)})`); gl.addColorStop(1, `rgba(${th.glow},0)`);
    c.fillStyle = gl; c.beginPath(); c.arc(cx, cy, rad * 1.35, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(cx - rad * 0.3, cy - rad * 0.4, rad * 0.1, cx, cy, rad);
    g.addColorStop(0, th.body[0]); g.addColorStop(0.55, th.body[1]); g.addColorStop(1, th.body[2]);
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.clip();
    const f = th.features;
    if (f.includes("bands")) { // pasy atmosfery gazowego giganta
      for (let i = 0; i < 7; i++) { c.globalAlpha = 0.18 + 0.1 * (i % 2); c.fillStyle = i % 2 ? th.body[2] : th.body[0]; c.fillRect(cx - rad, cy - rad * 0.9 + i * rad * 0.28, rad * 2, rad * 0.12); }
    }
    if (f.includes("dunes")) { // wydmy na horyzoncie
      c.globalAlpha = 0.5; c.fillStyle = th.body[2];
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - rad, cy + rad * (0.25 + i * 0.2)); c.quadraticCurveTo(cx, cy + rad * (0.05 + i * 0.2), cx + rad, cy + rad * (0.3 + i * 0.2)); c.lineTo(cx + rad, cy + rad); c.lineTo(cx - rad, cy + rad); c.closePath(); c.fill(); }
    }
    if (f.includes("clouds")) { // obłoki przesuwające się po planecie
      c.globalAlpha = 0.35; c.fillStyle = "#f8fafc";
      for (let i = 0; i < 5; i++) { const ox = cx - rad + ((i * 0.37 + glow * 0.2) % 1) * rad * 2; c.beginPath(); c.ellipse(ox, cy - rad * 0.3 + i * rad * 0.22, rad * 0.45, rad * 0.07, 0.2, 0, Math.PI * 2); c.fill(); }
    }
    if (f.includes("smog")) { // dym i pył nad zniszczoną Ziemią
      c.globalAlpha = 0.45; c.fillStyle = "#292524";
      for (let i = 0; i < 6; i++) { const oy = cy - rad * 0.6 + i * rad * 0.22; c.beginPath(); c.ellipse(cx + Math.sin(i * 2.1 + glow) * rad * 0.2, oy, rad * (0.7 + 0.1 * (i % 3)), rad * 0.09, 0.05 * i, 0, Math.PI * 2); c.fill(); }
    }
    if (f.includes("ruins")) { // zgaszone miasta, nielicznie świecące pożary po nocnej stronie
      c.globalAlpha = 0.85; c.fillStyle = "#fb923c";
      for (let i = 0; i < 14; i++) { const x = cx + Math.cos(i * 2.7) * rad * 0.55, y = cy + rad * 0.3 + Math.sin(i * 1.9) * rad * 0.35; c.fillRect(x, y, 2 * dpr, 2 * dpr); }
    }
    if (f.includes("haze")) { // gęsta mgła metanowa
      c.globalAlpha = 0.25; c.fillStyle = "#fde68a"; c.fillRect(cx - rad, cy - rad * 0.2, rad * 2, rad * 0.5);
    }
    if (f.includes("ice")) { // pęknięcia lodu
      c.globalAlpha = 0.55; c.strokeStyle = "#0c4a6e"; c.lineWidth = Math.max(1, rad * 0.02);
      for (let i = 0; i < 6; i++) { const a0 = i * 1.1; c.beginPath(); c.moveTo(cx + Math.cos(a0) * rad * 0.2, cy + Math.sin(a0) * rad * 0.2); c.lineTo(cx + Math.cos(a0 + 0.5) * rad * 0.7, cy + Math.sin(a0 + 0.5) * rad * 0.7); c.lineTo(cx + Math.cos(a0 + 0.9) * rad * 0.95, cy + Math.sin(a0 + 0.9) * rad * 0.95); c.stroke(); }
    }
    if (f.includes("crystals")) { // kryształowe błyski na powierzchni
      c.globalAlpha = 0.7; c.fillStyle = "#f5d0fe";
      for (let i = 0; i < 9; i++) { const x = cx + Math.cos(i * 2.3) * rad * 0.6, y = cy + Math.sin(i * 1.7) * rad * 0.5; c.beginPath(); c.moveTo(x, y - 6 * dpr); c.lineTo(x + 3 * dpr, y); c.lineTo(x, y + 6 * dpr); c.lineTo(x - 3 * dpr, y); c.closePath(); c.fill(); }
    }
    c.restore(); c.globalAlpha = 1;
    if (f.includes("moon")) { // mały księżyc przy planecie
      const mx = cx + rad * 1.05, my = cy - rad * 0.7, mr = rad * 0.16;
      c.fillStyle = "#cbd5e1"; c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    }
  }
  // statek sci-fi: smukły kadłub z klinem, skrzydła i gondole silników z plazmą, kabina z szybą
  // lokalne jednostki: nos w prawo (+x), ~40 jednostek długości; podwozie sięga y=+20
  // ft: czas do migotania płomienia, th: moc silników 0..1, gear: wysunięcie podwozia 0..1
  function ship(x, y, s, rot, ft, th, gear) {
    th = th === undefined ? 1 : th; gear = gear || 0;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    // płomień z dwóch dysz (za gondolami)
    const flick = 0.8 + 0.2 * Math.sin(ft * 60);
    if (th > 0.02) {
      [-5, 5].forEach((yy) => {
        const L = (10 + 16 * th) * flick;
        const fg = c.createLinearGradient(-24, 0, -24 - L, 0);
        fg.addColorStop(0, `rgba(224,242,254,${(0.95 * th).toFixed(3)})`); fg.addColorStop(0.35, `rgba(56,189,248,${(0.6 * th).toFixed(3)})`); fg.addColorStop(1, "rgba(56,189,248,0)");
        c.fillStyle = fg; c.beginPath(); c.moveTo(-24, yy - 2.6); c.lineTo(-24 - L, yy); c.lineTo(-24, yy + 2.6); c.closePath(); c.fill();
      });
    }
    // skrzydła (delta) pod kadłubem
    c.fillStyle = "#334155";
    c.beginPath(); c.moveTo(4, -3); c.lineTo(-7, -15); c.lineTo(-13, -15); c.lineTo(-10, -3); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(4, 3); c.lineTo(-7, 15); c.lineTo(-13, 15); c.lineTo(-10, 3); c.closePath(); c.fill();
    c.strokeStyle = "rgba(125,211,252,0.55)"; c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(4, -3); c.lineTo(-7, -15); c.moveTo(4, 3); c.lineTo(-7, 15); c.stroke();
    // gondole silników z dyszami
    [-1, 1].forEach((sg) => {
      c.fillStyle = "#1e293b"; c.fillRect(-23, sg * 6 - 2.5, 11, 5);
      c.fillStyle = "#0f172a"; c.beginPath(); c.ellipse(-23, sg * 5, 1.6, 3, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#38bdf8"; c.lineWidth = 0.5; c.beginPath(); c.ellipse(-23, sg * 5, 1.6, 3, 0, 0, Math.PI * 2); c.stroke();
    });
    // kadłub: klin z ostrym nosem
    const hg = c.createLinearGradient(0, -5, 0, 5);
    hg.addColorStop(0, "#cbd5e1"); hg.addColorStop(0.5, "#64748b"); hg.addColorStop(1, "#1e293b");
    c.fillStyle = hg;
    c.beginPath(); c.moveTo(26, 0); c.lineTo(14, -2.8); c.lineTo(-4, -5); c.lineTo(-18, -4.5); c.lineTo(-19, 0); c.lineTo(-18, 4.5); c.lineTo(-4, 5); c.lineTo(14, 2.8); c.closePath(); c.fill();
    c.strokeStyle = "#0b1220"; c.lineWidth = 0.5; c.stroke();
    // linie paneli i pas świateł
    c.strokeStyle = "rgba(15,23,42,0.6)"; c.lineWidth = 0.4;
    c.beginPath(); c.moveTo(12, -1.2); c.lineTo(-12, -1.2); c.moveTo(12, 1.2); c.lineTo(-12, 1.2); c.stroke();
    c.fillStyle = "#38bdf8"; c.fillRect(-2, 2.2, 14, 0.7);
    // kabina: szyba z poświatą
    const cg = c.createLinearGradient(2, -4, 9, -1);
    cg.addColorStop(0, "#e0f2fe"); cg.addColorStop(0.5, "#0ea5e9"); cg.addColorStop(1, "#0c4a6e");
    c.fillStyle = cg; c.beginPath(); c.moveTo(4, -1.2); c.quadraticCurveTo(8, -5.2, 14, -2.4); c.lineTo(12, -1.2); c.closePath(); c.fill();
    // światła nawigacyjne na końcach skrzydeł
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(-13, -15, 0.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#22c55e"; c.beginPath(); c.arc(-13, 15, 0.9, 0, Math.PI * 2); c.fill();
    // podwozie (wysuwane przy lądowaniu)
    if (gear > 0) {
      c.strokeStyle = "#475569"; c.lineWidth = 1.2;
      [[-4, -4], [6, -2]].forEach(([lx, lx2]) => { c.beginPath(); c.moveTo(lx, 4); c.lineTo(lx2, 4 + 16 * gear); c.stroke(); });
      c.fillStyle = "#0f172a"; c.fillRect(-6 + 0, 19 * gear, 6, 1.2 * gear + 0.1);
    }
    c.restore();
  }
  // lekki bloom: rozmyty poblask
  function bloom(x, y, r, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(186,230,253,${a.toFixed(3)})`); g.addColorStop(1, "rgba(186,230,253,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }

  // --- WEJŚCIE: zależy od mapy (planeta: własny wygląd; stacja: wejście do doku) ---
  function drawEnter(p, w, h) {
    const th = (opts && opts.theme) || CS_THEMES.generic;
    if (th.type === "station") return drawDock(p, w, h, th);
    return drawPlanetEnter(p, w, h, th);
  }

  function drawPlanetEnter(p, w, h, th) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.sky[1]);
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    starField(w, h, p, 0.02 * p);
    if (th.bg === "saturn") { // Saturn z pierścieniami w tle (Tytan to jego księżyc)
      const sx0 = w * 0.84, sy0 = h * 0.2, sr = h * 0.16;
      c.save(); c.strokeStyle = "rgba(254,243,199,0.5)"; c.lineWidth = 5 * dpr;
      c.beginPath(); c.ellipse(sx0, sy0, sr * 2, sr * 0.45, -0.2, Math.PI, 0); c.stroke();
      c.restore();
      const sg = c.createRadialGradient(sx0 - sr * 0.3, sy0 - sr * 0.3, sr * 0.1, sx0, sy0, sr);
      sg.addColorStop(0, "#fef3c7"); sg.addColorStop(1, "#a16207");
      c.fillStyle = sg; c.beginPath(); c.arc(sx0, sy0, sr, 0, Math.PI * 2); c.fill();
      c.save(); c.strokeStyle = "rgba(254,243,199,0.6)"; c.lineWidth = 6 * dpr;
      c.beginPath(); c.ellipse(sx0, sy0, sr * 2, sr * 0.45, -0.2, 0, Math.PI); c.stroke(); c.restore();
    }
    if (th.bg === "jupiter") { // Jowisz z pasami w tle (Europa to jego księżyc)
      const jx = w * 0.82, jy = h * 0.18, jr = h * 0.42;
      const jg = c.createRadialGradient(jx - jr * 0.3, jy - jr * 0.3, jr * 0.1, jx, jy, jr);
      jg.addColorStop(0, "#fde68a"); jg.addColorStop(1, "#78350f");
      c.fillStyle = jg; c.beginPath(); c.arc(jx, jy, jr, 0, Math.PI * 2); c.fill();
      c.save(); c.beginPath(); c.arc(jx, jy, jr, 0, Math.PI * 2); c.clip();
      for (let i = 0; i < 6; i++) { c.globalAlpha = 0.25; c.fillStyle = i % 2 ? "#92400e" : "#fef3c7"; c.fillRect(jx - jr, jy - jr * 0.8 + i * jr * 0.3, jr * 2, jr * 0.12); }
      c.restore(); c.globalAlpha = 1;
    }
    if (th.moon) { // księżyc w tle
      const mx = w * 0.16, my = h * 0.22;
      const mg = c.createRadialGradient(mx - 4 * dpr, my - 4 * dpr, 2 * dpr, mx, my, 26 * dpr);
      mg.addColorStop(0, "#e2e8f0"); mg.addColorStop(1, "#475569");
      c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 26 * dpr, 0, Math.PI * 2); c.fill();
    }
    // planeta wsuwa się od dołu
    const pr = h * (0.9 + 0.1 * easeOut(seg(p, 0, 0.6)));
    const pcx = w * 0.5, pcy = h * 1.45 - h * 0.45 * easeOut(seg(p, 0, 0.5));
    const rings = th.features.includes("rings");
    if (rings) { // pierścienie za planetą (tylno-górna połowa)
      c.save(); c.strokeStyle = "rgba(254,243,199,0.35)"; c.lineWidth = 6 * dpr;
      c.beginPath(); c.ellipse(pcx, pcy, pr * 1.55, pr * 0.32, -0.12, Math.PI, 0); c.stroke(); c.restore();
    }
    planet(w, h, pcx, pcy, pr, 0.6 + 0.4 * seg(p, 0.5, 0.8), th);
    if (rings) { // pierścienie przed planetą (dolna połowa)
      c.save(); c.strokeStyle = "rgba(254,243,199,0.45)"; c.lineWidth = 7 * dpr;
      c.beginPath(); c.ellipse(pcx, pcy, pr * 1.55, pr * 0.32, -0.12, 0, Math.PI); c.stroke(); c.restore();
    }
    // lot statku: schodzi z góry w prawo, zwalnia
    const k = easeOut(seg(p, 0.05, 0.75));
    const sx = w * (0.78 - 0.42 * k), sy = h * (0.05 + 0.4 * k), rot = 0.35 - 0.25 * k;
    const shake = seg(p, 0.6, 0.85) * (1 - seg(p, 0.85, 1));
    c.save(); c.translate((rnd() - 0.5) * shake * 8 * dpr, (rnd() - 0.5) * shake * 8 * dpr);
    const tr = c.createLinearGradient(sx, sy, sx + w * 0.22, sy - h * 0.1);
    tr.addColorStop(0, th.trail); tr.addColorStop(1, "rgba(0,0,0,0)");
    c.strokeStyle = tr; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(sx - 10 * dpr, sy - 2 * dpr); c.lineTo(sx + w * 0.22, sy - h * 0.1); c.stroke();
    ship(sx, sy, dpr * 2.6, rot, p * 10);
    c.restore();
    // cząsteczki atmosfery przelatujące w poprzek
    c.fillStyle = th.dust;
    dust.forEach((d) => { const x = ((d.x - p * d.v * 1.2) % 1 + 1) % 1 * w, y = d.y * h; c.beginPath(); c.arc(x, y, d.r * dpr * (0.5 + d.v), 0, Math.PI * 2); c.fill(); });
    const flash = seg(p, 0.86, 0.93) * (1 - seg(p, 0.93, 1));
    c.fillStyle = `rgba(255,255,255,${(flash * 0.8).toFixed(3)})`; c.fillRect(0, 0, w, h);
    letterbox(p, w, h, 1);
    vignette(w, h, 0.9);
    grain(w, h, 0.05);
  }

  // Stacja / statek: statek zbliża się do dużej bramy doku, wrota się rozsuwają, wlatuje, wrota się zamykają
  function drawDock(p, w, h, th) {
    c.fillStyle = "#020309"; c.fillRect(0, 0, w, h);
    starField(w, h, p, 0.01 * p);
    // kadłub stacji po prawej
    const hx = w * 0.56, hw = w * 0.5;
    const hull = c.createLinearGradient(hx, 0, w, 0);
    hull.addColorStop(0, "#1e293b"); hull.addColorStop(1, "#0f172a");
    c.fillStyle = hull; c.fillRect(hx, 0, hw, h);
    // pasy na kadłubie
    c.fillStyle = "rgba(148,163,184,0.12)";
    for (let i = 0; i < 9; i++) c.fillRect(hx + hw * 0.1, h * (0.08 + i * 0.1), hw * 0.8, 2 * dpr);
    // brama doku: dwa skrzydła rozsuwają się
    const gx = w * 0.62, gy = h * 0.22, gw = w * 0.2, gh = h * 0.56;
    const open = easeOut(seg(p, 0.2, 0.55)) * (1 - easeIn(seg(p, 0.85, 1)));
    c.fillStyle = "#020617"; c.fillRect(gx, gy, gw, gh);
    // wnętrze doku: ciepłe światło i wiązka
    const inner = c.createLinearGradient(gx, 0, gx + gw, 0);
    inner.addColorStop(0, `rgba(${th.light},${(0.25 + 0.5 * open).toFixed(3)})`); inner.addColorStop(1, "rgba(15,23,42,0.9)");
    c.fillStyle = inner; c.fillRect(gx + gw * 0.05, gy + gh * 0.05, gw * 0.9, gh * 0.9);
    const half = gw * 0.5 * (1 - open);
    c.fillStyle = "#334155";
    c.fillRect(gx, gy, half, gh); c.fillRect(gx + gw - half, gy, half, gh);
    c.fillStyle = "#64748b"; c.fillRect(gx + half - 3 * dpr, gy, 3 * dpr, gh); c.fillRect(gx + gw - half, gy, 3 * dpr, gh);
    // migające lampy ostrzegawcze nad bramą
    const blink = (Math.sin(p * 30) > 0) ? 1 : 0.2;
    c.fillStyle = `rgba(251,146,60,${(0.9 * blink).toFixed(3)})`;
    c.beginPath(); c.arc(gx + gw * 0.1, gy - 10 * dpr, 4 * dpr, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(gx + gw * 0.9, gy - 10 * dpr, 4 * dpr, 0, Math.PI * 2); c.fill();
    // wiązka ze środka doku na zewnątrz
    const beam = c.createLinearGradient(gx, 0, w * 0.2, 0);
    beam.addColorStop(0, `rgba(${th.light},${(0.25 * open).toFixed(3)})`); beam.addColorStop(1, "rgba(186,230,253,0)");
    c.fillStyle = beam; c.beginPath(); c.moveTo(gx, gy + gh * 0.3); c.lineTo(w * 0.2, gy + gh * 0.1); c.lineTo(w * 0.2, gy + gh * 0.9); c.lineTo(gx, gy + gh * 0.7); c.closePath(); c.fill();
    // statek: wlatuje z lewej, zmniejsza się (perspektywa) i znika w bramie
    const t = easeIn(seg(p, 0.1, 0.8));
    const sx = w * (0.18 + 0.44 * t), sy = h * (0.5 + 0.02 * Math.sin(p * 6)), sc = dpr * (2.6 - 1.2 * t);
    if (seg(p, 0.1, 0.78) < 1) ship(sx, sy, sc, 0, p * 12);
    // po wejściu: wnętrze doku rozświetla się, pasy wrót zamykają obraz
    const inside = seg(p, 0.82, 0.95);
    c.fillStyle = `rgba(186,230,253,${(inside * 0.25).toFixed(3)})`; c.fillRect(0, 0, w, h);
    letterbox(p, w, h, 1);
    vignette(w, h, 0.8);
    grain(w, h, 0.05);
  }

  // --- ŚMIERĆ: ciemność z czerwonym pulsem, zniekształcenie, zoom, potem EKG i płaska linia ---
  function drawDeath(p, w, h) {
    c.fillStyle = "#030000"; c.fillRect(0, 0, w, h);
    const beat = 0.5 + 0.5 * Math.sin(p * 2 * Math.PI * 3.2) ** 8; // ciężkie tętno
    const fade = 1 - easeIn(seg(p, 0.55, 0.85));
    // czerwona poświata (oddech/tętno), gaśnie
    const gr = c.createRadialGradient(w / 2, h / 2, h * 0.05, w / 2, h / 2, h * (0.7 + 0.2 * beat));
    gr.addColorStop(0, `rgba(185,28,28,${(0.45 * beat * fade).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    // zniekształcone pasy obrazu (glitch) w pierwszej części
    const glitch = seg(p, 0, 0.35) * (1 - seg(p, 0.35, 0.55));
    if (glitch > 0) {
      for (let i = 0; i < 6; i++) {
        const y = rnd() * h, hh = (4 + rnd() * 18) * dpr, dx = (rnd() - 0.5) * 60 * glitch * dpr;
        c.fillStyle = `rgba(248,113,113,${(0.25 * glitch).toFixed(3)})`;
        c.fillRect(dx, y, w, hh);
      }
    }
    // ciemność
    c.fillStyle = `rgba(0,0,0,${(1 - fade).toFixed(3)})`; c.fillRect(0, 0, w, h);
    // EKG: rysuje się po zaniku, na końcu płaska linia
    const ekgP = seg(p, 0.7, 0.95);
    if (ekgP > 0) {
      const y0 = h * 0.5, x0 = w * 0.2, span = w * 0.6;
      const xEnd = x0 + span * ekgP;
      const flat = seg(p, 0.92, 1);
      c.strokeStyle = "rgba(74,222,128,0.9)"; c.lineWidth = 2 * dpr; c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath();
      const pts = [[0, 0], [0.08, 0], [0.12, -0.12], [0.16, 0.1], [0.2, -0.5], [0.24, 0.35], [0.28, 0], [0.4, 0], [0.45, -0.1], [0.5, 0], [1, 0]];
      c.moveTo(x0, y0);
      pts.forEach(([u, v]) => {
        const x = x0 + span * u;
        if (x <= xEnd) c.lineTo(x, y0 - h * v * 0.35);
      });
      c.lineTo(xEnd, y0 - (flat > 0 ? 0 : 0));
      c.stroke();
      // kropka na końcu linii
      c.fillStyle = "rgba(134,239,172,0.95)"; c.beginPath(); c.arc(xEnd, y0, 3 * dpr, 0, Math.PI * 2); c.fill();
    }
    letterbox(p, w, h, 1);
    vignette(w, h, 1);
    grain(w, h, 0.07);
  }

  // --- EWAKUACJA: statek startuje z lądowiska, wiązka światła, pył, kamera za statkiem, biały wypływ ---
  function drawExtract(p, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#010208"); sky.addColorStop(0.7, "#0b1322"); sky.addColorStop(1, "#1e293b");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    starField(w, h, p, 0.05 * p);
    // ziemia z pyłem
    c.fillStyle = "#0f172a"; c.fillRect(0, h * 0.86, w, h * 0.14);
    // wiązka
    const bk = easeOut(seg(p, 0, 0.35));
    const bx = w * 0.5, bw = (50 + 34 * bk) * dpr;
    const bg = c.createLinearGradient(0, h, 0, h * 0.05);
    bg.addColorStop(0, `rgba(186,230,253,${(0.85 * bk).toFixed(3)})`); bg.addColorStop(1, "rgba(186,230,253,0)");
    c.fillStyle = bg; c.beginPath(); c.moveTo(bx - bw, h); c.lineTo(bx - bw * 2.6, h * 0.05); c.lineTo(bx + bw * 2.6, h * 0.05); c.lineTo(bx + bw, h); c.closePath(); c.fill();
    // statek: przyspiesza w górę, lekko się chwieje
    const lift = easeIn(seg(p, 0.2, 0.8));
    const sy = h * (0.84 - 0.78 * lift), sx = bx + Math.sin(p * 9) * 3 * dpr * lift;
    // ślad spalin pod statkiem
    const tg = c.createLinearGradient(sx, sy, sx, sy + h * 0.35 * (0.3 + lift));
    tg.addColorStop(0, "rgba(251,146,60,0.55)"); tg.addColorStop(1, "rgba(251,146,60,0)");
    c.fillStyle = tg; c.beginPath(); c.moveTo(sx - 7 * dpr, sy); c.lineTo(sx + 7 * dpr, sy); c.lineTo(sx + 2 * dpr, sy + h * 0.35 * (0.3 + lift)); c.lineTo(sx - 2 * dpr, sy + h * 0.35 * (0.3 + lift)); c.closePath(); c.fill();
    ship(sx, sy, dpr * 3, -Math.PI / 2, p * 14);
    // iskry i pył w wiązce
    c.fillStyle = "rgba(226,232,240,0.7)";
    for (let i = 0; i < 40; i++) {
      const yy = h - ((p * 1100 * (0.4 + (i % 5) * 0.2) + i * 47) % (h * 0.95));
      const xx = bx + Math.sin(i * 1.7 + p * 5) * (bw * 1.4) * (1 - yy / h);
      c.beginPath(); c.arc(xx, yy, (1 + (i % 3)) * dpr, 0, Math.PI * 2); c.fill();
    }
    // poblask nad statkiem
    bloom(sx, sy, h * 0.18, 0.35 * lift);
    // biały wypływ światła na końcu
    const white = easeIn(seg(p, 0.84, 1));
    c.fillStyle = `rgba(255,255,255,${white.toFixed(3)})`; c.fillRect(0, 0, w, h);
    letterbox(p, w, h, 1);
    vignette(w, h, 0.8 * (1 - white));
    grain(w, h, 0.05);
  }

  // --- SAMOUCZEK (v.1.97.9): jedno ciągłe ujęcie od lotu do lądowania + kabina.
  // Sekwencja: lot (0-2.6 s) -> wybuch (2.6-3.2) -> spadanie i lądowanie w jednym ujęciu (3.2-6.6) -> kabina (6.6-9.5)
  const hsh = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const rrPath = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };

  function drawTutorialIntro(p, w, h) {
    const T = p * TUT_ORIG_DUR; // oryginalna oś czasu (9,5 s) rozciągnięta na 15 s: każdy etap trwa proporcjonalnie dłużej
    if (T < 2.6) drawCruise(T, w, h);
    else if (T < 3.2) drawBlast(T - 2.6, w, h);
    else if (T < 6.6) drawDescent(T - 3.2, w, h);
    else drawCockpit(T - 6.6, w, h);
    letterbox(p, w, h, 1);
    vignette(w, h, 0.9);
    grain(w, h, 0.06);
  }

  // 1) LOT: statek bujając się leci, pył i smugi mkną obok, z dysz ciągnie się długa plazma
  function drawCruise(T, w, h) {
    const sp = easeIn(clamp(T / 2.6));
    const cx0 = w * 0.5, cy0 = h * 0.5;
    const sc = dpr * 3.4;
    const shake = (0.3 + sp) * 3 * dpr;
    c.save();
    c.translate((hsh(Math.floor(T * 40)) - 0.5) * shake, (hsh(Math.floor(T * 40) + 9) - 0.5) * shake);
    c.fillStyle = "#02030a"; c.fillRect(-20, -20, w + 40, h + 40);
    // gwiazdy-smugi (dalekie, szybkie)
    c.lineCap = "round";
    stars.forEach((s) => {
      const u = (s.x + T * 0.35 * (0.3 + sp) * s.z) % 1;
      const r0 = u * u * w * 0.8, r1 = r0 + (6 + 110 * sp * s.z) * dpr;
      const a = s.y * Math.PI * 2;
      c.strokeStyle = `rgba(226,232,240,${(0.25 + 0.6 * s.s).toFixed(3)})`; c.lineWidth = (0.8 + s.z) * dpr;
      c.beginPath(); c.moveTo(cx0 + Math.cos(a) * r0, cy0 + Math.sin(a) * r0 * 0.6); c.lineTo(cx0 + Math.cos(a) * r1, cy0 + Math.sin(a) * r1 * 0.6); c.stroke();
    });
    // pył blisko kamery, poziomo, bardzo szybko
    for (let i = 0; i < 70; i++) {
      const f = hsh(i + 2) + T * (1.2 + sp * 3) * (0.5 + hsh(i + 4));
      const x = (1 - (f % 1)) * w, y = hsh(i + 9) * h;
      const len = (8 + 70 * sp * (0.3 + hsh(i + 1))) * dpr;
      c.strokeStyle = `rgba(186,230,253,${(0.15 + 0.3 * hsh(i + 5)).toFixed(3)})`; c.lineWidth = (0.6 + hsh(i + 6)) * dpr;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
    }
    // statek: bujanie, przechył, lekkie przesunięcia
    const bob = Math.sin(T * 2.3) * 7 * dpr, sx = cx0 + Math.sin(T * 0.9) * 10 * dpr;
    const pitch = Math.sin(T * 2.3) * 0.07;
    const tx = sx - 24 * sc * Math.cos(pitch), ty = cy0 + bob;
    const L = w * (0.22 + 0.5 * sp);
    [-5, 5].forEach((yy) => {
      const y0 = ty + yy * sc * 0.9, tail = c.createLinearGradient(tx, 0, tx - L, 0);
      tail.addColorStop(0, `rgba(224,242,254,${(0.9 * (0.4 + 0.6 * sp)).toFixed(3)})`);
      tail.addColorStop(0.25, "rgba(56,189,248,0.45)"); tail.addColorStop(1, "rgba(56,189,248,0)");
      c.fillStyle = tail; c.beginPath();
      c.moveTo(tx, y0 - 2.2 * sc); c.lineTo(tx - L, y0 - 0.5 * sc * (1 + sp)); c.lineTo(tx - L, y0 + 0.5 * sc * (1 + sp)); c.lineTo(tx, y0 + 2.2 * sc); c.closePath(); c.fill();
    });
    ship(sx, cy0 + bob, sc, pitch, T * 18, 0.7 + 0.3 * sp);
    c.restore();
  }

  // 2) WYBUCH: statek trafiony w rufę, odpada kawałkami, błysk
  function drawBlast(Tb, w, h) {
    const k = clamp(Tb / 0.6);
    const cx0 = w * 0.5, cy0 = h * 0.5, sc = dpr * 3.4;
    const sh = (1 - k) * 18 * dpr;
    c.save(); c.translate((rnd() - 0.5) * sh, (rnd() - 0.5) * sh);
    c.fillStyle = "#02030a"; c.fillRect(-30, -30, w + 60, h + 60);
    if (k < 0.5) ship(cx0, cy0, sc, 0, Tb * 40, 0.2 * (1 - k * 2));
    const ex = cx0 - 20 * sc, ey = cy0;
    const fr = h * (0.1 + 0.25 * smooth(k)), fg2 = c.createRadialGradient(ex, ey, 0, ex, ey, fr);
    fg2.addColorStop(0, `rgba(254,243,199,${(0.95 * (1 - k)).toFixed(3)})`); fg2.addColorStop(0.5, `rgba(251,146,60,${(0.6 * (1 - k)).toFixed(3)})`); fg2.addColorStop(1, "rgba(251,146,60,0)");
    c.fillStyle = fg2; c.beginPath(); c.arc(ex, ey, fr, 0, Math.PI * 2); c.fill();
    c.strokeStyle = `rgba(253,186,116,${(1 - k).toFixed(3)})`; c.lineWidth = 6 * dpr;
    c.beginPath(); c.arc(ex, ey, smooth(k) * h * 0.7, 0, Math.PI * 2); c.stroke();
    // odłamki kadłuba
    for (let i = 0; i < 9; i++) {
      const a = hsh(i) * Math.PI * 2 - 0.5 * Math.PI * 0.4, d = smooth(k) * (0.3 + hsh(i + 9)) * w * 0.4;
      c.save(); c.translate(cx0 + Math.cos(a) * d * 1.3, cy0 + Math.sin(a) * d * 0.6); c.rotate(k * (2 + hsh(i + 3) * 4) + i);
      c.fillStyle = `rgba(148,163,184,${(1 - k * 0.6).toFixed(3)})`;
      const s = (5 + hsh(i + 7) * 8) * dpr; c.beginPath(); c.moveTo(-s, -s * 0.3); c.lineTo(s, 0); c.lineTo(-s * 0.4, s * 0.5); c.closePath(); c.fill();
      c.restore();
    }
    for (let i = 0; i < 30; i++) {
      const a = hsh(i + 40) * Math.PI * 2, v = 0.4 + hsh(i + 90) * 0.9, d = smooth(k) * v * w * 0.45;
      c.fillStyle = i % 3 ? `rgba(251,146,60,${(1 - k).toFixed(3)})` : `rgba(254,243,199,${(1 - k).toFixed(3)})`;
      c.beginPath(); c.arc(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.6, (2 + hsh(i + 7) * 3) * dpr, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    const flash = Math.max(0, 1 - k * 2.2);
    c.fillStyle = `rgba(255,255,255,${(flash * 0.9).toFixed(3)})`; c.fillRect(0, 0, w, h);
  }

  // 3) SPADANIE I LĄDOWANIE: jedno ujęcie. Planeta rośnie od dołu, statek koziołkuje, wyhamowuje i dotyka gruntu
  function drawDescent(Td, w, h) {
    const k = clamp(Td / 3.4);
    const cx0 = w * 0.5, mars = CS_THEMES.mars;
    const sc = dpr * 3.4, sL = sc * 0.9;
    // przestrzeń gaśnie, atmosfera Marsa wchodzi ciągle
    c.fillStyle = "#02030a"; c.fillRect(-20, -20, w + 40, h + 40);
    c.globalAlpha = clamp(1 - k * 1.3);
    stars.forEach((s) => { c.fillStyle = "#e2e8f0"; c.beginPath(); c.arc(s.x * w, s.y * h, s.r * dpr, 0, Math.PI * 2); c.fill(); });
    c.globalAlpha = 1;
    const air = smooth(k * 1.2) * 0.85;
    const haze = c.createLinearGradient(0, 0, 0, h);
    haze.addColorStop(0, `rgba(124,45,18,${(air * 0.5).toFixed(3)})`); haze.addColorStop(1, `rgba(234,88,12,${(air * 0.7).toFixed(3)})`);
    c.fillStyle = haze; c.fillRect(-20, -20, w + 40, h + 40);
    // planeta: horyzont unosi się od dołu, aż do poziomu lądowania (0.7 h)
    const rad = h * 1.0, cyP = h * (2.7 - 2.0 * smooth(k));
    planet(w, h, cx0, cyP, rad, 0.6 + 0.4 * k, mars);
    const hz = h * 0.7, landY = hz - 20 * sL;
    // statek: koziołkuje, potem się wyrównuje; podwozie wychodzi przy końcu
    const sy = lerp2(h * 0.26, landY, smooth((k - 0.3) / 0.7));
    const rot = Math.sin(Td * 4.2) * 0.9 * clamp(1 - k * 1.7);
    const sx = cx0 + Math.sin(Td * 2) * 10 * dpr * (1 - k);
    const shake = (1 - k) * 4 * dpr + (k > 0.9 ? (k - 0.9) * 200 * dpr : 0);
    c.save(); c.translate((hsh(Math.floor(Td * 40)) - 0.5) * shake, (hsh(Math.floor(Td * 40) + 4) - 0.5) * shake);
    // smuga dymu w górę, za statkiem
    for (let i = 0; i < 24; i++) {
      const age = i / 24;
      const px = sx - age * w * 0.22 + (hsh(i) - 0.5) * 20 * dpr, py = sy - age * h * 0.3 + (hsh(i + 3) - 0.5) * 20 * dpr;
      c.fillStyle = `rgba(120,113,108,${(0.4 * (1 - age) * clamp(Td / 0.4)).toFixed(3)})`;
      c.beginPath(); c.arc(px, py, (6 + age * 22) * dpr, 0, Math.PI * 2); c.fill();
    }
    // iskry z uszkodzonej rufy
    c.fillStyle = "rgba(253,224,71,0.9)";
    for (let i = 0; i < 10; i++) { const f = (hsh(i) + Td * 2.5) % 1; c.beginPath(); c.arc(sx - f * w * 0.07, sy - f * h * 0.08 + (hsh(i + 5) - 0.5) * 10 * dpr, 1.6 * dpr, 0, Math.PI * 2); c.fill(); }
    ship(sx, sy, sL, rot, Td * 14, lerp2(0.6, 0.12, k), smooth((k - 0.7) / 0.25));
    // pył przy dotknięciu gruntu
    if (k > 0.9) {
      const a = clamp((k - 0.9) / 0.1);
      for (let i = 0; i < 28; i++) {
        const dx = (hsh(i) - 0.5) * w * 0.45 * a, dy = -hsh(i + 5) * h * 0.1 * a;
        c.fillStyle = `rgba(253,186,116,${(0.35 * (1 - a * 0.5)).toFixed(3)})`;
        c.beginPath(); c.arc(cx0 + dx, hz + dy, (8 + hsh(i + 9) * 20) * dpr * a, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  const lerp2 = (a, b, t) => a + (b - a) * t;

  // 4) KABINA: widok z wnętrza. Pilot próbuje odpalić silnik, przez szybę widać uszkodzoną gondolę na skrzydle
  function drawCockpit(T2, w, h) {
    const wx = w * 0.03, wy = h * 0.03, ww = w * 0.94, wh = h * 0.58, vh = wy + wh;
    const hy = wy + wh * 0.62;                      // horyzont w szybie
    // ----- czerwone oświetlenie wnętrza -----
    const inner = c.createLinearGradient(0, 0, 0, h);
    inner.addColorStop(0, "#0b0708"); inner.addColorStop(1, "#050508");
    c.fillStyle = inner; c.fillRect(0, 0, w, h);
    // sufit kabiny: belki nad szybą
    c.fillStyle = "#0a0e16"; c.fillRect(0, 0, w, wy + 4 * dpr);
    for (let i = 0; i < 5; i++) { c.fillStyle = "#1e293b"; c.fillRect(w * (0.1 + i * 0.2), 0, 6 * dpr, wy + 4 * dpr); }
    // ----- widok przez szybę -----
    c.save(); rrPath(wx, wy, ww, wh, 22 * dpr); c.clip();
    const sky = c.createLinearGradient(0, wy, 0, hy);
    sky.addColorStop(0, "#0d0403"); sky.addColorStop(0.55, "#5c1d0a"); sky.addColorStop(1, "#c2410c");
    c.fillStyle = sky; c.fillRect(wx, wy, ww, wh);
    // gwiazdy w ciemnej części nieba
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(226,232,240,${(0.2 + 0.5 * hsh(i)).toFixed(3)})`; c.beginPath(); c.arc(wx + hsh(i + 1) * ww, wy + hsh(i + 2) * wh * 0.4, (0.6 + hsh(i + 3)) * dpr, 0, Math.PI * 2); c.fill(); }
    // odległe góry
    c.fillStyle = "rgba(91,36,16,0.75)";
    c.beginPath(); c.moveTo(wx, hy);
    for (let i = 0; i <= 10; i++) c.lineTo(wx + ww * i / 10, hy - wh * (0.05 + 0.1 * hsh(i + 20)));
    c.lineTo(wx + ww, hy); c.closePath(); c.fill();
    // grunt Marsa z wydmami
    const gg = c.createLinearGradient(0, hy, 0, wy + wh);
    gg.addColorStop(0, "#b45309"); gg.addColorStop(0.4, "#7c2d12"); gg.addColorStop(1, "#2a0e04");
    c.fillStyle = gg; c.fillRect(wx, hy, ww, wh);
    c.fillStyle = "rgba(42,14,4,0.55)";
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(wx + ww * hsh(i + 30), hy + wh * (0.05 + 0.08 * i / 6), ww * (0.12 + 0.1 * hsh(i + 33)), wh * 0.02, 0, 0, Math.PI * 2); c.fill(); }
    // skrzydło statku z prawej: płat i gondola silnika
    c.fillStyle = "#334155";
    c.beginPath(); c.moveTo(wx + ww * 0.42, vh + wh * 0.1); c.lineTo(wx + ww * 0.62, wy + wh * 0.4); c.lineTo(wx + ww * 1.05, wy + wh * 0.3); c.lineTo(wx + ww * 1.05, vh + wh * 0.2); c.closePath(); c.fill();
    c.strokeStyle = "rgba(125,211,252,0.55)"; c.lineWidth = 2 * dpr;
    c.beginPath(); c.moveTo(wx + ww * 0.62, wy + wh * 0.4); c.lineTo(wx + ww * 1.05, wy + wh * 0.3); c.stroke();
    // gondola z popękaną obudową
    const px = wx + ww * 0.66, py = wy + wh * 0.46, pw = ww * 0.36, ph = wh * 0.2;
    const pg = c.createLinearGradient(px, py, px, py + ph);
    pg.addColorStop(0, "#64748b"); pg.addColorStop(1, "#1e293b");
    c.fillStyle = pg; rrPath(px, py, pw, ph, ph * 0.45); c.fill();
    c.strokeStyle = "#0b1220"; c.lineWidth = 1.5 * dpr;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(px + pw * i / 5, py + 2 * dpr); c.lineTo(px + pw * i / 5 + 4 * dpr, py + ph - 2 * dpr); c.stroke(); }
    // pęknięcia rozgrzane do czerwoni
    const crack = Math.min(1, T2 / 2.5);
    c.strokeStyle = `rgba(251,146,60,${(0.4 + 0.6 * crack).toFixed(3)})`; c.lineWidth = 1.5 * dpr;
    c.beginPath(); c.moveTo(px + pw * 0.22, py + ph * 0.2); c.lineTo(px + pw * 0.3, py + ph * 0.6); c.lineTo(px + pw * 0.27, py + ph * 0.9); c.stroke();
    c.beginPath(); c.moveTo(px + pw * 0.7, py + ph * 0.1); c.lineTo(px + pw * 0.64, py + ph * 0.5); c.stroke();
    // wylot dyszy po lewej stronie gondoli
    const ox = px + pw * 0.02, oy = py + ph * 0.5;
    c.fillStyle = "#0a0f18"; c.beginPath(); c.ellipse(ox, oy, ph * 0.2, ph * 0.46, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#f97316"; c.lineWidth = 2 * dpr; c.stroke();
    // strumienie plazmy z wylotu
    const jet = (t0, t1, power) => {
      if (T2 < t0 || T2 > t1) return 0;
      const u = (T2 - t0) / (t1 - t0), env = Math.sin(Math.PI * u);
      const L = power * ww * 0.9 * (0.4 + 0.6 * env), dx = -0.97, dy = 0.22;
      const g = c.createLinearGradient(ox, oy, ox + L * dx, oy + L * dy);
      g.addColorStop(0, `rgba(255,255,255,${(0.95 * env).toFixed(3)})`); g.addColorStop(0.3, `rgba(251,146,60,${(0.8 * env).toFixed(3)})`); g.addColorStop(1, "rgba(251,146,60,0)");
      c.fillStyle = g; c.beginPath();
      c.moveTo(ox, oy - ph * 0.4); c.lineTo(ox + L * dx, oy + L * dy - 3 * dpr); c.lineTo(ox + L * dx, oy + L * dy + 3 * dpr); c.lineTo(ox, oy + ph * 0.4); c.closePath(); c.fill();
      for (let i = 0; i < 18; i++) {
        const f = (hsh(i + t0 * 9) + T2 * 2.2) % 1, sxp = ox + L * dx * f * env, syp = oy + L * dy * f * env + (hsh(i + 3) - 0.5) * 18 * dpr;
        c.fillStyle = `rgba(254,243,199,${(0.9 * env * (1 - f)).toFixed(3)})`; c.beginPath(); c.arc(sxp, syp, (1 + hsh(i) * 2) * dpr, 0, Math.PI * 2); c.fill();
      }
      return env * power;
    };
    const glare = Math.max(jet(1.2, 1.7, 0.3), jet(1.9, 2.4, 0.5), jet(2.5, 2.95, 0.8));
    c.restore();
    // odbicie plazmy w szybie
    if (glare > 0) { c.save(); rrPath(wx, wy, ww, wh, 22 * dpr); c.clip(); c.fillStyle = `rgba(251,146,60,${(0.2 * glare).toFixed(3)})`; c.fillRect(wx, wy, ww, wh); c.restore(); }
    // ----- rama i stelaże szyby -----
    c.strokeStyle = "#111827"; c.lineWidth = 16 * dpr; rrPath(wx, wy, ww, wh, 22 * dpr); c.stroke();
    c.strokeStyle = "#1f2937"; c.lineWidth = 4 * dpr;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(wx + ww * i / 4, wy); c.lineTo(wx + ww * i / 4 - ww * 0.06, wy + wh); c.stroke(); }
    c.strokeStyle = "rgba(148,163,184,0.12)"; c.lineWidth = 10 * dpr; c.beginPath(); c.moveTo(wx + ww * 0.1, wy + wh * 0.1); c.lineTo(wx + ww * 0.3, wy + wh * 0.02); c.stroke();
    // ----- konsola -----
    const cg = c.createLinearGradient(0, vh, 0, h);
    cg.addColorStop(0, "#131a26"); cg.addColorStop(0.3, "#0a0f18"); cg.addColorStop(1, "#030407");
    c.fillStyle = cg; c.fillRect(0, vh, w, h - vh);
    c.strokeStyle = "#334155"; c.lineWidth = 3 * dpr; c.beginPath(); c.moveTo(0, vh + 2 * dpr); c.lineTo(w, vh + 2 * dpr); c.stroke();
    const powerOn = T2 > 0.35 && T2 < 2.75;
    const surge = glare;
    // ekrany: lewy (systemy), środek (temperatura silnika), prawy (horyzont)
    const scr = (x0, x1, y0, y1) => { c.fillStyle = "#050a10"; rrPath(x0, y0, x1 - x0, y1 - y0, 8 * dpr); c.fill(); c.strokeStyle = "#1e3a5f"; c.lineWidth = 2 * dpr; c.stroke(); };
    const y0s = vh + h * 0.05, y1s = vh + h * 0.3;
    scr(w * 0.06, w * 0.3, y0s, y1s); scr(w * 0.36, w * 0.64, y0s, y1s); scr(w * 0.7, w * 0.94, y0s, y1s);
    // lewy: słupki
    for (let i = 0; i < 7; i++) {
      const hgt = powerOn ? (0.25 + 0.6 * hsh(i + Math.floor(T2 * 3) * 0.7)) : 0.05;
      c.fillStyle = i === 3 ? `rgba(248,113,113,${(0.5 + 0.5 * surge).toFixed(3)})` : "rgba(56,189,248,0.7)";
      c.fillRect(w * 0.08 + i * w * 0.031, y1s - h * 0.03 - (y1s - y0s - h * 0.08) * hgt, w * 0.02, (y1s - y0s - h * 0.08) * hgt);
    }
    // środek: łuk temperatury silnika rośnie przy każdej próbie
    const temp = powerOn ? clamp(0.15 + 0.3 * smooth(T2 / 1.2) + surge * 0.4 + (T2 > 2.5 ? 0.2 : 0)) : 0;
    const gcx = w * 0.5, gcy = y1s - h * 0.03, gr = h * 0.14;
    c.strokeStyle = "#1e293b"; c.lineWidth = 8 * dpr; c.beginPath(); c.arc(gcx, gcy, gr, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.strokeStyle = temp > 0.7 ? "#ef4444" : temp > 0.45 ? "#f59e0b" : "#22c55e"; c.lineWidth = 8 * dpr;
    c.beginPath(); c.arc(gcx, gcy, gr, Math.PI * 1.15, Math.PI * (1.15 + 0.7 * temp)); c.stroke();
    c.strokeStyle = "#e2e8f0"; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(gcx, gcy); c.lineTo(gcx + Math.cos(Math.PI * (1.15 + 0.7 * temp)) * gr * 0.9, gcy + Math.sin(Math.PI * (1.15 + 0.7 * temp)) * gr * 0.9); c.stroke();
    c.fillStyle = "#94a3b8"; c.font = `${Math.round(9 * dpr)}px monospace`; c.fillText("TEMP", gcx - 12 * dpr, gcy + 10 * dpr);
    // prawy: linia horyzontu przechyla się w turbulencji
    c.save(); c.beginPath(); c.rect(w * 0.7, y0s, w * 0.24, y1s - y0s); c.clip();
    const tilt = powerOn ? Math.sin(T2 * 9) * 0.06 * (0.3 + surge) : 0;
    c.translate(w * 0.82, (y0s + y1s) / 2); c.rotate(tilt);
    c.fillStyle = "rgba(180,83,9,0.6)"; c.fillRect(-w * 0.14, 0, w * 0.28, h * 0.2);
    c.fillStyle = "rgba(30,41,59,0.8)"; c.fillRect(-w * 0.14, -h * 0.2, w * 0.28, h * 0.2);
    c.restore();
    // treść ekranów: rzędy "tekstu" i wykres, świecą się po włączeniu
    [[w * 0.06, w * 0.3], [w * 0.36, w * 0.64], [w * 0.7, w * 0.94]].forEach(([x0, x1], si) => {
      for (let r = 0; r < 6; r++) {
        const yy = y0s + (y1s - y0s) * (0.12 + r * 0.14);
        c.fillStyle = `rgba(56,189,248,${(powerOn ? 0.25 + 0.25 * hsh(si * 10 + r + Math.floor(T2 * 4)) : 0.04).toFixed(3)})`;
        c.fillRect(x0 + (x1 - x0) * 0.08, yy, (x1 - x0) * (0.3 + 0.5 * hsh(si * 7 + r)), 3 * dpr);
      }
      c.strokeStyle = `rgba(56,189,248,${(powerOn ? 0.6 : 0.05).toFixed(3)})`; c.lineWidth = 1.5 * dpr; c.beginPath();
      for (let i = 0; i <= 12; i++) { const xx = x0 + (x1 - x0) * i / 12, yy = y1s - (y1s - y0s) * (0.15 + 0.5 * Math.abs(Math.sin(i * 0.9 + si + T2 * 2))); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
      // linie skanujące
      c.fillStyle = "rgba(0,0,0,0.18)"; for (let y = y0s; y < y1s; y += 4 * dpr) c.fillRect(x0, y, x1 - x0, 1.5 * dpr);
    });
    // panele przełączników po bokach konsoli
    for (let side = 0; side < 2; side++) {
      const bx = side ? w * 0.95 : w * 0.02;
      for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) {
        const yy = vh + h * (0.05 + r * 0.07), xx = bx + q * w * 0.025;
        c.fillStyle = "#0b1220"; rrPath(xx, yy, w * 0.018, h * 0.035, 3 * dpr); c.fill();
        const on = powerOn && hsh(side * 40 + r * 4 + q + Math.floor(T2 * 2)) > 0.5;
        c.fillStyle = on ? "rgba(74,222,128,0.85)" : "#1f2937"; c.beginPath(); c.arc(xx + w * 0.009, yy + h * 0.008, 2.2 * dpr, 0, Math.PI * 2); c.fill();
      }
    }
    // lampki ostrzegawcze
    const warn = T2 > 0.9 ? (Math.sin(T2 * 12) > 0 ? 1 : 0.2) : 0.12;
    for (let i = 0; i < 8; i++) {
      const lit = i < 3 ? warn : (powerOn && hsh(i + 50) > 0.5 ? 0.8 : 0.12);
      c.fillStyle = i % 2 ? `rgba(248,113,113,${lit.toFixed(3)})` : `rgba(251,191,36,${lit.toFixed(3)})`;
      c.beginPath(); c.arc(w * (0.08 + i * 0.12), vh + h * 0.37, 4 * dpr, 0, Math.PI * 2); c.fill();
    }
    // dźwignia przepustnicy (lewa część konsoli)
    c.fillStyle = "#0b1220"; rrPath(w * 0.1, vh + h * 0.42, w * 0.03, h * 0.12, 4 * dpr); c.fill();
    const thr = smooth((T2 - 0.5) / 0.5);
    c.fillStyle = "#475569"; rrPath(w * 0.095, vh + h * 0.42 + (h * 0.12) * (1 - thr) - 6 * dpr, w * 0.04, 12 * dpr, 3 * dpr); c.fill();
    // przycisk zapłonu (środek konsoli), świeci się przy wciśnięciu
    const pressed = (T2 > 1.0 && T2 < 1.3) || (T2 > 1.9 && T2 < 2.2) || (T2 > 2.5 && T2 < 2.8);
    c.fillStyle = pressed ? "rgba(239,68,68,0.95)" : "#3b0d0d";
    c.beginPath(); c.arc(w * 0.5, vh + h * 0.46, 14 * dpr, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#7f1d1d"; c.lineWidth = 2 * dpr; c.stroke();
    // ----- ręce pilota -----
    const reachR = smooth((T2 - 0.3) / 0.6);
    const rhx = lerp2(w * 0.86, w * 0.5, reachR), rhy = lerp2(h * 1.05, vh + h * 0.46, reachR);
    const lhx = lerp2(w * 0.14, w * 0.11, thr), lhy = lerp2(h * 1.05, vh + h * 0.42 + h * 0.07, thr);
    c.strokeStyle = "#334155"; c.lineWidth = 26 * dpr; c.lineCap = "round";
    c.beginPath(); c.moveTo(w * 0.86, h * 1.1); c.lineTo(rhx, rhy); c.stroke();
    c.beginPath(); c.moveTo(w * 0.14, h * 1.1); c.lineTo(lhx, lhy); c.stroke();
    c.fillStyle = "#475569"; c.beginPath(); c.arc(rhx, rhy, 14 * dpr, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(lhx, lhy, 14 * dpr, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#0b1220"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(rhx, rhy, 14 * dpr, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(lhx, lhy, 14 * dpr, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "rgba(125,211,252,0.25)"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(rhx, rhy, 14 * dpr, Math.PI * 1.1, Math.PI * 1.8); c.stroke();
    // ----- pilot z tyłu: ramiona i hełm -----
    c.fillStyle = "#0f172a";
    c.beginPath(); c.moveTo(w * 0.28, h * 1.1); c.quadraticCurveTo(w * 0.32, h * 0.8, w * 0.42, h * 0.76); c.lineTo(w * 0.58, h * 0.76); c.quadraticCurveTo(w * 0.68, h * 0.8, w * 0.72, h * 1.1); c.closePath(); c.fill();
    const hr = h * 0.13, hgx = w * 0.5, hgy = h * 0.8;
    const hg = c.createRadialGradient(hgx - hr * 0.3, hgy - hr * 0.3, hr * 0.2, hgx, hgy, hr);
    hg.addColorStop(0, "#334155"); hg.addColorStop(1, "#0b1220");
    c.fillStyle = hg; c.beginPath(); c.arc(hgx, hgy, hr, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(125,211,252,0.35)"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(hgx, hgy, hr, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    // odbicie ekranów na wizjerze
    c.fillStyle = `rgba(56,189,248,${(0.12 + 0.2 * surge).toFixed(3)})`; c.beginPath(); c.ellipse(hgx + hr * 0.25, hgy + hr * 0.25, hr * 0.5, hr * 0.22, 0.2, 0, Math.PI * 2); c.fill();
    // ----- ciemnienie na końcu -----
    const fade = clamp((T2 - 2.65) / 0.3);
    c.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`; c.fillRect(0, 0, w, h);
  }


  // v.1.99.79: bluszcz – punkty przygotowane raz (deterministycznie), żeby nie migotał między klatkami
  const briefIvy = [];
  for (let v = 0; v < 3; v++) for (let i = 0; i < 46; i++) briefIvy.push({ v, t: i / 46, a: (Math.sin(i * 12.9898 + v * 78.233) * 43758.5453) % 1, side: i % 2 ? 1 : -1 });
  const briefVine = (v, t) => ({ x: 0.99 - 0.07 * v - 0.05 * t * t + Math.sin(t * 9 + v * 2) * 0.012, y: 1.02 - 0.98 * t }); // współrzędne 0..1 ekranu
  // POV z własnego statku – postać przy włazie patrzy na ekran z procedurą (12 s, bez ruchu)
  function drawBrief(p, w, h) {
    const T = p * 12;
    const info = csBriefInfo(opts && opts.map ? opts.map : "");
    c.fillStyle = "#03060a"; c.fillRect(0, 0, w, h);
    const wg = c.createLinearGradient(0, 0, 0, h);
    wg.addColorStop(0, "#0c131c"); wg.addColorStop(1, "#040609");
    c.fillStyle = wg; c.fillRect(0, 0, w, h);
    const sway = Math.sin(T * 0.8) * w * 0.0015, bob = Math.sin(T * 1.6) * h * 0.0015;
    c.save(); c.translate(sway, bob);
    // ściana statku: żebra i nity
    c.strokeStyle = "rgba(148,163,184,0.07)"; c.lineWidth = 2 * dpr;
    for (let x = 0; x <= w; x += w / 9) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = "rgba(56,189,248,0.06)"; c.fillRect(w * 0.1, 0, w * 0.8, h * 0.04);
    // wiatrak pod sufitem: zawieszenie, obudowa i wirujące łopaty
    const fx = w * 0.6, fy = h * 0.1, fr = h * 0.07;
    c.strokeStyle = "#0b1017"; c.lineWidth = 3 * dpr; c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx, fy - fr * 0.4); c.stroke();
    c.fillStyle = "#1e293b"; c.beginPath(); c.arc(fx, fy, fr * 0.35, 0, Math.PI * 2); c.fill();
    const ang = T * 14;
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2, cosA = Math.cos(a);
      c.save(); c.translate(fx, fy); c.rotate(-0.25);
      c.fillStyle = `rgba(71,85,105,${(0.55 + 0.25 * Math.abs(cosA)).toFixed(3)})`;
      c.beginPath(); c.ellipse(Math.cos(a) * fr * 0.7, Math.sin(a) * fr * 0.2, fr * 0.75 * Math.abs(cosA) + 2 * dpr, fr * 0.14, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.strokeStyle = "rgba(15,23,42,0.9)"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(fx, fy, fr * 1.02, 0, Math.PI * 2); c.stroke();
    // bluszcz: pnącze wspina się po prawej ścianie, liście lekko oświetlone ekranem
    briefIvy.forEach((L) => {
      const q = briefVine(L.v, L.t);
      const x = q.x * w, y = q.y * h;
      const sz = h * (0.014 + 0.01 * L.a);
      const ang2 = L.side * (0.9 + L.a * 0.8) + Math.sin(T * 0.6 + L.t * 5) * 0.08;
      c.save(); c.translate(x, y); c.rotate(ang2);
      c.fillStyle = L.v === 1 ? "#14532d" : "#166534";
      c.globalAlpha = 0.85;
      c.beginPath(); c.ellipse(sz * 0.5, 0, sz * 0.7, sz * 0.36, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    });
    c.strokeStyle = "#0f2a1b"; c.lineWidth = 3 * dpr;
    for (let v = 0; v < 3; v++) { c.beginPath(); for (let i = 0; i <= 30; i++) { const q = briefVine(v, i / 30); const x = q.x * w, y = q.y * h; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.globalAlpha = 1;
    // właz po lewej: pierścień z żółtym obrysem i szprychami
    const hx = w * 0.14, hy = h * 0.5, hr = h * 0.34;
    c.fillStyle = "#11181f"; c.beginPath(); c.arc(hx, hy, hr * 1.12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = `rgba(251,191,36,${(0.35 + 0.15 * Math.sin(T * 3)).toFixed(3)})`; c.lineWidth = 4 * dpr;
    c.beginPath(); c.arc(hx, hy, hr * 1.02, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#070a10"; c.beginPath(); c.arc(hx, hy, hr * 0.9, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(100,116,139,0.3)"; c.lineWidth = 3 * dpr;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + T * 0.02; c.beginPath(); c.moveTo(hx + Math.cos(a) * hr * 0.2, hy + Math.sin(a) * hr * 0.2); c.lineTo(hx + Math.cos(a) * hr * 0.85, hy + Math.sin(a) * hr * 0.85); c.stroke(); }
    // stojak z jedną pionową bronią: płyty mocujące, zaciski i karabin z dodatkami
    const wx = w * 0.85, wy0 = h * 0.14, wy1 = h * 0.86;
    c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(wx - 46 * dpr + 8 * dpr, wy0 + 10 * dpr, 92 * dpr, wy1 - wy0); // cień stojaka
    c.fillStyle = "#0a0e14"; c.fillRect(wx - 46 * dpr, wy0, 92 * dpr, wy1 - wy0); // płyta montażowa: prawie tło, jak na referencji
    c.strokeStyle = "rgba(0,0,0,0)"; c.lineWidth = 0; // brak obrysu płyty
    [[wx - 38, wy0 + 8], [wx + 38, wy0 + 8], [wx - 38, wy1 - 8], [wx + 38, wy1 - 8]].forEach(([x, y]) => { c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(x * dpr, y * dpr, 3 * dpr, 0, Math.PI * 2); c.fill(); });
    // karabin ustawiony pionowo (układ jak w referencji): tłumik u góry, celownik z prawej, magazynek i chwyty z lewej, kolba na dole
    // dx: + w prawo, - w lewo; f: % długości od góry
    // karabin rysowany w układzie lokalnym i rozciągnięty w poziomie (x1.7), żeby był czytelny na tle stojaka
    // === karabin pionowy (v.1.99.88): odtworzony wg referencji (współrzędne z pikseli referencji, skala 1:1) ===
    // Współrzędne podajemy w pikselach referencji (x: 265 = oś odbiornika, y: 40 = wylot tłumika)
    const gyA = h * 80 / 767; // góra karabinu jak na referencji (80 px z 767)
    c.save(); c.translate(wx, 0); c.scale(1.7, 1);
    const L = h * 575 / 767, u = L / 100, gx = 0, gy = gyA; // długość jak na referencji (575 px z 767)
    const DX = (x) => (x - 265) * 0.0511, FY = (y) => (y - 40) / 11.5;
    const P = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([dx, f], i) => { const X = gx + dx * u, Y = gy + f * u; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath(); c.fill(); };
    const Q = (pts, col) => P(pts.map(([x, y]) => [DX(x), FY(y)]), col);
    const LN = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w * u; c.beginPath(); c.moveTo(gx + DX(x0) * u, gy + FY(y0) * u); c.lineTo(gx + DX(x1) * u, gy + FY(y1) * u); c.stroke(); };
    // tłumik: tan, z kołnierzem i końcówką wylotu
    Q([[282, 58], [292, 40], [322, 40], [332, 58], [332, 212], [282, 212]], "#a89878");
    Q([[293, 40], [321, 40], [321, 50], [293, 50]], "#8c8068");
    Q([[280, 212], [334, 212], [334, 242], [280, 242]], "#6f6a58");
    // lufa (ciemny pręt)
    Q([[297, 242], [317, 242], [317, 282], [297, 282]], "#15171b");
    // latarka na szynie po lewej: cylinder z białą soczewką
    Q([[232, 258], [275, 258], [275, 410], [232, 410]], "#9ba1a7");
    Q([[236, 240], [271, 240], [271, 258], [236, 258]], "#eef3f6");
    Q([[232, 330], [275, 330], [275, 338], [232, 338]], "#5f666d");
    // osłona przednia (free-float): oliwkowo-tan, z gniazdami M-LOK po prawej i szyną
    Q([[270, 280], [352, 280], [352, 690], [270, 690]], "#8b8467");
    Q([[344, 280], [352, 280], [352, 690], [344, 690]], "#5c5843");
    for (let y = 300; y < 680; y += 24) Q([[300, y], [340, y], [340, y + 12], [300, y + 12]], "#2b2a22");
    // przedni chwyt (tan, skośny, na lewo od osłony)
    Q([[272, 520], [232, 528], [182, 596], [178, 624], [204, 634], [262, 582]], "#7a7256");
    for (let i = 0; i < 4; i++) LN(214 - i * 9, 560 + i * 12, 206 - i * 9, 566 + i * 12, "rgba(0,0,0,0.35)", 1.2);
    // celownik optyczny po prawej: podstawka, tuba (bordowa), pierścienie i tubus
    Q([[350, 650], [384, 650], [384, 702], [350, 702]], "#25272c");
    Q([[384, 592], [424, 592], [424, 660], [384, 660]], "#5b3029");
    Q([[376, 660], [440, 660], [440, 920], [376, 920]], "#6b3a31");
    Q([[374, 698], [442, 698], [442, 716], [374, 716]], "#1c1a1a");
    Q([[374, 786], [442, 786], [442, 800], [374, 800]], "#1c1a1a");
    Q([[380, 812], [438, 812], [438, 920], [380, 920]], "#5a3a30");
    for (let y = 822; y < 920; y += 10) LN(382, y, 436, y, "rgba(0,0,0,0.35)", 1.1);
    Q([[346, 818], [378, 818], [378, 872], [346, 872]], "#25272c");
    // odbiornik: ciemnoszary, z jaśniejszą górą
    Q([[214, 700], [322, 700], [322, 950], [214, 950]], "#3d434c");
    Q([[230, 700], [300, 700], [300, 760], [230, 760]], "#4a5059");
    // magazynek: wystaje w lewo na wysokości odbiornika, z żebrami i okienkiem
    Q([[216, 702], [70, 702], [54, 716], [52, 786], [68, 800], [216, 800]], "#8e8d7c"); // prostokątny magazynek
    for (let x = 84; x <= 200; x += 18) LN(x, 710, x, 792, "rgba(40,40,36,0.5)", 1.2);
    Q([[98, 770], [196, 770], [196, 778], [98, 778]], "#1d1d1a");
    // osłona spustu (czarna pętla) i chwyt pistoletowy (tan)
    Q([[200, 800], [246, 800], [246, 862], [238, 862], [238, 808], [200, 808]], "#1e2025");
    Q([[244, 862], [204, 870], [124, 926], [104, 952], [120, 972], [172, 958], [246, 914]], "#8f7d5c");
    for (let i = 0; i < 4; i++) LN(190 - i * 14, 886 + i * 14, 178 - i * 14, 890 + i * 14, "rgba(0,0,0,0.35)", 1.1);
    // kolba: tuleja (kremowa), rama składanej kolby (oliwkowa) i płyta (tan)
    Q([[296, 950], [340, 950], [340, 1060], [296, 1060]], "#cfc6aa");
    Q([[300, 1058], [318, 1058], [322, 1140], [262, 1190], [168, 1190], [164, 1170], [232, 1150], [296, 1100]], "#6d6a50");
    Q([[165, 1152], [262, 1152], [262, 1190], [165, 1190]], "#b3a58a");
    // czerwony akcent na tylnej części odbiornika
    Q([[312, 958], [320, 958], [320, 972], [312, 972]], "#c0392b");
    c.restore();
    // zaciski na stojaku
    c.fillStyle = "#9a8160"; c.fillRect(wx - 26 * u, gyA + 38.5 * u, 52 * u, 2.6 * u); c.fillRect(wx - 26 * u, gyA + 88 * u, 52 * u, 3.4 * u);
    c.fillStyle = "#b8aa92"; [-22, 22].forEach((dx) => { c.beginPath(); c.arc(wx + dx * u, gyA + 39.8 * u, 1.2 * u, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(wx + dx * u, gyA + 89.7 * u, 1.2 * u, 0, Math.PI * 2); c.fill(); });
    // konsola po prawej: diody (poniżej stojaka)
    for (let i = 0; i < 4; i++) {
      const on = Math.sin(T * 2 + i * 1.3) > -0.2;
      c.fillStyle = on ? (i % 2 === 0 ? "#f87171" : "#38bdf8") : "#1e293b";
      c.beginPath(); c.arc(w * 0.95, h * 0.84 + i * h * 0.025, 3.5 * dpr, 0, Math.PI * 2); c.fill();
    }
    // monitor: cofnięty w głąb ściany (mniejszy, przesunięty w prawo), z grubą obramówką
    const mx = w * 0.47, my = h * 0.3, mw = w * 0.25, mh = h * 0.37;
    // wnęka w ścianie (cień pod monitorem)
    c.fillStyle = "#070b10"; c.fillRect(mx - 34 * dpr, my - 34 * dpr, mw + 68 * dpr, mh + 68 * dpr);
    // ramię montażowe od sufitu do obudowy
    const armX = mx + mw * 0.5;
    c.fillStyle = "#0f1620"; c.fillRect(armX - 9 * dpr, 0, 18 * dpr, my - 26 * dpr);
    c.fillStyle = "#273449"; c.fillRect(armX - 14 * dpr, my - 40 * dpr, 28 * dpr, 14 * dpr); // płytka przy suficie
    c.fillStyle = "#475569"; [armX - 8 * dpr, armX + 8 * dpr].forEach((x) => { c.beginPath(); c.arc(x, my - 33 * dpr, 2.5 * dpr, 0, Math.PI * 2); c.fill(); });
    // obudowa 3D: grubość (ściana boczna i dolna) + przód z gradientem światła
    const bx = mx - 22 * dpr, by = my - 22 * dpr, bw = mw + 44 * dpr, bh = mh + 44 * dpr, dz = 12 * dpr;
    c.fillStyle = "#06090d"; c.beginPath(); c.moveTo(bx + bw, by); c.lineTo(bx + bw + dz, by + dz); c.lineTo(bx + bw + dz, by + bh + dz); c.lineTo(bx + bw, by + bh); c.closePath(); c.fill(); // bok
    c.beginPath(); c.moveTo(bx, by + bh); c.lineTo(bx + dz, by + bh + dz); c.lineTo(bx + bw + dz, by + bh + dz); c.lineTo(bx + bw, by + bh); c.closePath(); c.fill(); // spód
    const bg = c.createLinearGradient(bx, by, bx + bw, by + bh);
    bg.addColorStop(0, "#4b5a6e"); bg.addColorStop(0.5, "#243040"); bg.addColorStop(1, "#131b26");
    c.fillStyle = bg; c.fillRect(bx, by, bw, bh);
    c.strokeStyle = "rgba(203,213,225,0.35)"; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(bx + 3 * dpr, by + bh - 3 * dpr); c.lineTo(bx + 3 * dpr, by + 3 * dpr); c.lineTo(bx + bw - 3 * dpr, by + 3 * dpr); c.stroke(); // jasna krawędź
    c.strokeStyle = "rgba(0,0,0,0.6)"; c.beginPath(); c.moveTo(bx + bw - 3 * dpr, by + 3 * dpr); c.lineTo(bx + bw - 3 * dpr, by + bh - 3 * dpr); c.lineTo(bx + 3 * dpr, by + bh - 3 * dpr); c.stroke(); // cień krawędzi
    // wewnętrzny rant ekranu
    c.fillStyle = "#0a0f16"; c.fillRect(mx - 12 * dpr, my - 12 * dpr, mw + 24 * dpr, mh + 24 * dpr);
    c.strokeStyle = "#1e293b"; c.lineWidth = 2 * dpr; c.strokeRect(mx - 12 * dpr, my - 12 * dpr, mw + 24 * dpr, mh + 24 * dpr);
    // przykręcone zaciski w rogach (łeb śruby z nacięciem) i wspornik spodni
    [[bx + 8 * dpr, by + 8 * dpr], [bx + bw - 8 * dpr, by + 8 * dpr], [bx + 8 * dpr, by + bh - 8 * dpr], [bx + bw - 8 * dpr, by + bh - 8 * dpr]].forEach(([x, y]) => {
      c.fillStyle = "#64748b"; c.beginPath(); c.arc(x, y, 4 * dpr, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#1e293b"; c.lineWidth = 1.2 * dpr; c.beginPath(); c.moveTo(x - 3 * dpr, y); c.lineTo(x + 3 * dpr, y); c.stroke();
    });
    c.fillStyle = "#334155"; c.fillRect(armX - 26 * dpr, by + bh - 2 * dpr, 52 * dpr, 10 * dpr); // stopka mocująca na dole
    c.fillStyle = "#64748b"; [armX - 20 * dpr, armX + 20 * dpr].forEach((x) => { c.beginPath(); c.arc(x, by + bh + 3 * dpr, 2.5 * dpr, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(bx + 6 * dpr, by + bh + dz, bw, 6 * dpr); // cień na ścianie
    c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(mx - 10 * dpr, my + mh + 26 * dpr, mw + 20 * dpr, 8 * dpr);
    c.strokeStyle = "#0b1017"; c.lineWidth = 5 * dpr; c.beginPath(); c.moveTo(mx + mw * 0.5, my + mh + 26 * dpr);
    c.bezierCurveTo(mx + mw * 0.5, h * 0.9, mx + mw * 0.44, h * 0.92, mx + mw * 0.38, h); c.stroke(); // kabel do podłogi
    const on = T < 0.5 ? 0 : (T < 0.95 ? (Math.sin(T * 60) > 0 ? 0.9 : 0.25) : 1);
    const off = clamp((T - 10.7) / 0.8);
    const lum = on * (1 - off);
    const sg = c.createRadialGradient(mx + mw / 2, my + mh / 2, mh * 0.1, mx + mw / 2, my + mh / 2, mh * 0.8);
    sg.addColorStop(0, `rgba(6,40,30,${lum.toFixed(3)})`); sg.addColorStop(1, `rgba(2,14,10,${lum.toFixed(3)})`);
    c.fillStyle = sg; c.fillRect(mx, my, mw, mh);
    // poświata ekranu odbija się na ścianie
    const spill = c.createRadialGradient(mx + mw / 2, my + mh / 2, mh * 0.3, mx + mw / 2, my + mh / 2, mh * 1.2);
    spill.addColorStop(0, `rgba(34,197,94,${(0.06 * (1 - off) * (on || 0)).toFixed(3)})`); spill.addColorStop(1, "rgba(34,197,94,0)");
    c.fillStyle = spill; c.fillRect(0, 0, w, h);
    if (lum > 0.05) {
      const innerW = mw * 0.88, left = mx + mw * 0.06;
      const lines = [
        { at: 1.4, txt: info.name, title: true, col: "#67e8f9" },
        { at: 2.8, txt: "PROCEDURA EKSTRAKCJI:", col: "#94a3b8" },
      ];
      let tAt = 3.9;
      if (info.lever) { lines.push({ at: tAt, txt: "> ZNAJDŹ MECHANIZM ZWOLNIENIA BLOKADY", col: "#86efac" }); tAt += 1.1; }
      lines.push({ at: tAt, txt: "> ZNAJDŹ MIEJSCE EKSTRAKCJI", col: "#86efac" }); tAt += 1.3;
      lines.push({ at: tAt, txt: `TEMPERATURA: ${info.temp}`, col: "#7dd3fc" }); tAt += 1.1;
      lines.push({ at: tAt, txt: "ZAGROŻENIE: " + "●".repeat(info.danger) + "○".repeat(5 - info.danger), col: "#fbbf24", dots: true }); tAt += 1.2;
      lines.push({ at: tAt, txt: "DODATKOWE ZAGROŻENIA:", col: "#94a3b8" }); tAt += 0.9;
      lines.push({ at: tAt, txt: "> " + info.hazard, col: info.hazard === "BRAK" ? "#86efac" : "#fca5a5" });
      let y = my + mh * 0.1;
      const longest = Math.max(...lines.filter((ln) => !ln.title).map((ln) => ln.txt.length));
      const bodyFs = Math.min(h * 0.03, innerW / (longest * 0.62));
      lines.forEach((ln) => {
        const fs = ln.title ? Math.min(h * 0.045, innerW / (ln.txt.length * 0.62)) : bodyFs;
        const shown = Math.max(0, Math.min(ln.txt.length, Math.floor((T - ln.at) * (ln.title ? 16 : 30))));
        c.font = `${ln.title ? "bold " : ""}${fs.toFixed(1)}px monospace`;
        c.textAlign = "left"; c.textBaseline = "top";
        c.globalAlpha = lum;
        c.fillStyle = ln.col;
        if (shown > 0) c.fillText(ln.txt.slice(0, shown), left, y);
        y += fs * (ln.title ? 2.2 : 1.9);
        if (ln.title) { c.fillStyle = "rgba(103,232,249,0.4)"; c.fillRect(left, y - fs * 0.6, innerW * 0.9, 2 * dpr); y += fs * 0.4; }
      });
      const typing = lines.some((ln) => T >= ln.at && T - ln.at < ln.txt.length / 30);
      if (T < 10.7 && Math.floor(T * 2.5) % 2 === 0 && !typing) { c.globalAlpha = lum; c.fillStyle = "#86efac"; c.fillRect(left, y, 14 * dpr, 4 * dpr); }
      c.globalAlpha = 1;
    }
    if (lum > 0.05) { c.fillStyle = "rgba(0,0,0,0.18)"; for (let y = my; y < my + mh; y += 4 * dpr) c.fillRect(mx, y, mw, 2 * dpr); }
    // głębia: monitor stoi w cieniu, więc lekko przyciemniony
    c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(mx - 20 * dpr, my - 20 * dpr, mw + 40 * dpr, mh + 40 * dpr);
    c.restore();
    // ręce i ramię w tle (bez ruchu): ciemne kształty przy dolnej krawędzi
    c.fillStyle = "#070a0f";
    c.beginPath(); c.moveTo(0, h); c.quadraticCurveTo(w * 0.06, h * 0.72, w * 0.18, h * 0.8); c.lineTo(w * 0.24, h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w, h); c.quadraticCurveTo(w * 0.93, h * 0.78, w * 0.8, h * 0.84); c.lineTo(w * 0.74, h); c.closePath(); c.fill();
    vignette(w, h, 1);
    grain(w, h, 0.05);
    const fade = Math.max(clamp(1 - T / 0.8), clamp((T - 11.4) / 0.6));
    if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`; c.fillRect(0, 0, w, h); }
  }

  const draw = { enter: drawEnter, death: drawDeath, extract: drawExtract, tutorial_intro: drawTutorialIntro, brief: drawBrief }[kind] || drawEnter;
  function frame(now) {
    if (finished) return;
    const t = (now - t0) / 1000;
    const p = clamp(t / dur);
    const w = cv.width, h = cv.height;
    c.setTransform(1, 0, 0, 1, 0, 0);
    draw(p, w, h);
    if (p >= 1) { stop(); return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  window.addEventListener("resize", size);
  return ctl;
}

// Usuwa nakładkę cutscenki (także trzymaną po śmierci)
function csRemove() {
  const ov = document.getElementById("cs-overlay");
  if (ov) ov.remove();
  csRunning = null;
}

// Po scenie śmierci: sam przycisk na czarnym tle, bez UI gry
function csReturnButton(label, onClick) {
  const ov = document.getElementById("cs-overlay");
  if (!ov) return;
  const b = document.createElement("button");
  b.textContent = label;
  b.style.cssText = "position:absolute;left:50%;top:62%;transform:translate(-50%,-50%);font:inherit;font-size:18px;padding:12px 26px;background:#0b1220;color:#e2e8f0;border:1px solid #38bdf8;border-radius:6px;cursor:pointer;";
  b.onclick = (e) => { e.stopPropagation(); onClick(); };
  ov.appendChild(b);
}
