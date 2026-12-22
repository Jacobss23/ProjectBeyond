// === LOOT W 2D: przedmioty pokoju leżą w losowych meblach ===
// Ilość i miejsce lootu w pokojach bez zmian. Przy wejściu do pokoju loot jest losowany i rozdzielany na meble.
// X przy meblu z lootem: krótkie przeszukiwanie, potem okno z zawartością. Shift+R zabiera wszystko i zamyka okno.
// Odejście od mebla zamyka okno. Meble z lootem mają delikatną poświatę.
const V2L = { search: null, open: null, win: null, view: null };
const V2L_NO_CONT = ["krzesło", "taboret", "świecznik", "stojak kroplówki", "gaśnica", "przewrócone krzesła", "fortepian", "ławka", "pulpit dyrygenta", "ołtarz", "dziura", "kałuża"];
const V2L_DIST = 120;   // odległość od mebla, przy której okno się zamyka
const V2L_REACH = 36;   // odległość od mebla, przy której X go przeszukuje
const V2L_DUR = 1500;   // czas przeszukiwania mebla (ms)

function v2lKey(o) { return `${o.type}@${o.x},${o.y}`; }
function v2lStore(nodeId) { raid.v2dLoot = raid.v2dLoot || {}; return raid.v2dLoot[nodeId] || null; }

// === UKRYTY KONTENER (Percepcja): mebel, który normalnie nie jest przeszukiwalny, staje się nim.
// Szansa: 3,5% na pokój przy max Percepcji (15), liniowo mniej przy niższym poziomie.
// Zawartość: 25% jeden karabin 5,56 mm / snajperka; 25% jeden dobry pancerz (> 1000 kr, bez osobliwości);
// broń i pancerz nigdy razem; zawsze 1 wartościowy do 1500 kr, 10% 2 wartościowe, 4% 3 wartościowe.
const V2L_HIDDEN_CHANCE_MAX = 0.035;
const V2L_HIDDEN_WEAPONS = ["rifle_choir", "rifle_assault", "rifle_orbit", "sniper_dragoon"];
const V2L_HIDDEN_ARMOR = ["armor_choir", "titan_plate"];
function v2lPickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
function v2lPerceptionLevel() {
  return (save && save.skills && save.skills.percepcja && save.skills.percepcja.level) || 0;
}
function v2lHiddenChance() { return V2L_HIDDEN_CHANCE_MAX * (v2lPerceptionLevel() / 15); }
function rollHiddenContainerLoot() {
  const out = [];
  const u = Math.random();
  if (u < 0.25) out.push({ id: v2lPickOne(V2L_HIDDEN_WEAPONS), qty: 1 });
  else if (u < 0.5) out.push({ id: v2lPickOne(V2L_HIDDEN_ARMOR), qty: 1 });
  const r = Math.random();
  const nVal = r < 0.04 ? 3 : (r < 0.14 ? 2 : 1);
  for (let i = 0; i < nVal; i++) out.push({ id: pickEnemyValuable(), qty: 1 });
  return out;
}

// Rozdział lootu pokoju na losowe meble (wywoływane przy wejściu do pokoju)
function v2lEnsureRoom(nodeId, obs) {
  if (!raid || !MAP.nodes[nodeId] || !MAP.nodes[nodeId].loot) return;
  raid.v2dLoot = raid.v2dLoot || {};
  raid.v2dRolled = raid.v2dRolled || {};
  if (raid.v2dRolled[nodeId]) return;
  raid.v2dRolled[nodeId] = true;
  const store = (raid.v2dLoot[nodeId] = raid.v2dLoot[nodeId] || {});
  const found = rollRoomLoot(nodeId);
  const cands = (obs || []).filter((o) => !o.wall && !V2L_NO_CONT.includes(o.type));
  // Ukryty kontener z Percepcji (mebel z listy niedostępnych)
  const hidCands = (obs || []).filter((o) => !o.decal && V2L_NO_CONT.includes(o.type));
  if (hidCands.length && Math.random() < v2lHiddenChance()) {
    const ho = hidCands[Math.floor(Math.random() * hidCands.length)];
    const hk = v2lKey(ho);
    store[hk] = { cont: newContainer(8, 2, true), o: { type: ho.type, x: ho.x, y: ho.y, w: ho.w, h: ho.h }, looted: false, hidden: true };
    rollHiddenContainerLoot().forEach((r) => addToContainer(store[hk].cont, r.id, r.qty, { found: true }));
  }
  raid.found = raid.found || {};
  found.forEach((r) => {
    raid.found[r.id] = (raid.found[r.id] || 0) + r.qty;
    if (!cands.length) { addGround(nodeId, [r]); return; }
    const o = cands[Math.floor(Math.random() * cands.length)];
    const key = v2lKey(o);
    if (!store[key]) store[key] = { cont: newContainer(8, 2, true), o: { type: o.type, x: o.x, y: o.y, w: o.w, h: o.h }, looted: false };
    addToContainer(store[key].cont, r.id, r.qty, { found: true });
  });
  r8Bonus(store,cands);
  raid.searched[nodeId] = true;
}

// Poświata ukrytego kontenera: czerwono-szara, znika po opróżnieniu
function v2lDrawHiddenGlows(c) {
  const store = v2lStore(raid.node);
  if (!store) return;
  r8Targets().forEach((o) => {
    const e = store[v2lKey(o)];
    if (!e || !e.hidden || !e.cont.items.length) return;
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    const r = Math.max(o.w, o.h) * 0.9;
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, "rgba(190,70,70,0.55)");
    g.addColorStop(0.6, "rgba(120,100,100,0.25)");
    g.addColorStop(1, "rgba(60,60,70,0)");
    c.save();
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
}

// Przedmioty fabularne (questowe) w 2D trafiają do losowego kontenera pokoju, nie na ziemię
function v2lPlaceItems(nodeId, items) {
  const node = MAP.nodes[nodeId];
  if (!raid || !node) return false;
  const cands = v2dFurniture(nodeId, node).filter((o) => !o.decal && !o.wall && !V2L_NO_CONT.includes(o.type));
  if (!cands.length) return false;
  raid.v2dLoot = raid.v2dLoot || {};
  const store = (raid.v2dLoot[nodeId] = raid.v2dLoot[nodeId] || {});
  raid.found = raid.found || {};
  items.forEach((r) => {
    raid.found[r.id] = (raid.found[r.id] || 0) + r.qty;
    const o = cands[Math.floor(Math.random() * cands.length)];
    const key = v2lKey(o);
    if (!store[key]) store[key] = { cont: newContainer(8, 2, true), o: { type: o.type, x: o.x, y: o.y, w: o.w, h: o.h }, looted: false };
    addToContainer(store[key].cont, r.id, r.qty, { found: true });
  });
  return true;
}

// Najbliższy mebel z lootem w zasięgu X
function v2lNearest() {
  const store = v2lStore(raid.node);
  if (!store) return null;
  let best = null, bd = Infinity;
  r8Targets().forEach((o) => {
    const e = store[v2lKey(o)];
    if (!e || !e.cont.items.length || !r8Clear(V2D.x,V2D.y,o.x+o.w/2,o.y+o.h/2,0,o)) return;
    const dx = Math.max(o.x - V2D.x, 0, V2D.x - (o.x + o.w));
    const dy = Math.max(o.y - V2D.y, 0, V2D.y - (o.y + o.h));
    const d = Math.hypot(dx, dy);
    if (d <= V2L_REACH && d < bd) { bd = d; best = { key: v2lKey(o), o }; }
  });
  return best;
}

// X: zwraca true, gdy obsłużone w 2D (zastępuje dawne przeszukiwanie pokoju)
function v2lInteract() {
  if (!is2DActive()) return false;
  if (V2L.open || V2L.search) return true;
  const near = v2lNearest();
  if (!near) { log("Podejdź do mebla z poświatą, żeby go przeszukać.", "tip"); return true; }
  const e = v2lStore(raid.node)[near.key];
  if (!e.cont.items.length) { log("Ten mebel jest pusty.", "tip"); return true; }
  r8Search(e,near);
  return true;
}

function v2lCenter(o) { return { x: o.x + o.w / 2, y: o.y + o.h / 2 }; }

function v2lOpen(key) {
  const store = v2lStore(raid.node);
  const e = store && store[key];
  if (!e || !e.cont.items.length) return;
  if (!e.looted) { e.looted = true; if (typeof grantSkillXp === "function") grantSkillXp(save, "przeszukiwanie", 15); }
  V2L.open = { key, node: raid.node, o: e.o };
  if (!V2L.win) {
    const w = document.createElement("div");
    w.className = "v2l-win";
    w.innerHTML = '<div class="v2l-title"></div><div class="v2l-grid"></div><div class="v2l-hint">SHIFT+R – zabierz wszystko · odejdź, aby zamknąć</div>';
    document.body.appendChild(w);
    V2L.win = w;
  }
  V2L.win.querySelector(".v2l-title").textContent = ITEMS[e.o.type] ? ITEMS[e.o.type].name : e.o.type;
  V2L.win.hidden = false;
  V2L.view = mountGrid(V2L.win.querySelector(".v2l-grid"), e.cont, {
    fitRows: true,
    canMoveIn: () => false,
    onQuickMove: (inst) => {
      if (!canMoveItems()) return;
      if (!quickMove(V2L.view, bagView, inst)) log("Brak miejsca w plecaku.", "warn");
      render();
    },
    onSelect: renderInfo,
    onChange: () => { if (V2L.open) v2lCheckEmpty(); render(); },
  });
  render();
}

function v2lCheckEmpty() {
  if (!V2L.open) return;
  const store = v2lStore(V2L.open.node);
  const e = store && store[V2L.open.key];
  if (!e || !e.cont.items.length) v2lClose();
}

function v2lClose() {
  if (V2L.view && typeof gridViews !== "undefined") gridViews.delete(V2L.win.querySelector(".v2l-grid"));
  V2L.view = null;
  V2L.open = null;
  if (V2L.win) V2L.win.hidden = true;
}

// Shift+R: gdy okno mebla otwarte, bierze całą jego zawartość i zamyka okno
function v2lTakeAll() {
  if (!V2L.open || !V2L.view) return false;
  const store = v2lStore(V2L.open.node);
  const e = store && store[V2L.open.key];
  if (e) [...e.cont.items].forEach((inst) => quickMove(V2L.view, bagView, inst));
  const left = e ? e.cont.items.length : 0;
  if (left) log("Nie wszystko zmieściło się w plecaku.", "warn");
  v2lClose();
  render();
  return true;
}

// Co klatkę: koniec przeszukiwania, zamykanie przy odejściu
function v2lUpdate(dt) {
  if (V2L.search) {
    const s = V2L.search, c = v2lCenter(s.o);
    if (!is2DActive() || raid.node !== s.node || !r8Clear(V2D.x,V2D.y,c.x,c.y,0,s.o) || Math.hypot(V2D.x - c.x, V2D.y - c.y) > V2L_DIST) V2L.search = null;
    else r8Reveal(s,dt);
  }
  if (V2L.open) {
    const c = v2lCenter(V2L.open.o);
    if (!is2DActive() || raid.node !== V2L.open.node || Math.hypot(V2D.x - c.x, V2D.y - c.y) > V2L_DIST) v2lClose();
  }
}

// Poświata na meblach, w których coś zostało.
// Przedmiot questowy: mocniej i większa w kadrze; poza kadrem – słabszy znacznik przy krawędzi ekranu.
function v2lDrawGlow(c) {
  const store = v2lStore(raid.node);
  if (!store) return;
  const t = performance.now() / 1000;
  const W = V2D.W || 720, H = V2D.H || 420;
  const ox = V2FX.ox || 0, oy = V2FX.oy || 0;
  const camX = V2D.camX || 0, camY = V2D.camY || 0;
  c.save();
  c.globalCompositeOperation = "lighter";
  r8Targets().forEach((o) => {
    const e = store[v2lKey(o)];
    if (!e || !e.cont.items.length) return;
    const ct = v2lCenter(o);
    const pulse = Math.sin(t * 2.2 + o.x);
    const quest = e.cont.items.some((inst) => ITEMS[inst.id] && ITEMS[inst.id].quest);
    const base = 0.33 + 0.12 * pulse;
    const col = quest
      ? (() => { const k = (pulse + 1) / 2; const m = (x, y) => Math.round(x + (y - x) * k);
          return `${m(74, 240)},${m(222, 171)},${m(128, 252)}`; })()
      : "251,191,36";
    // pozycja na ekranie
    const sx = ct.x - camX + ox, sy = ct.y - camY + oy;
    const inView = sx >= 0 && sx <= W && sy >= 0 && sy <= H;
    let px = ct.x, py = ct.y, a, r;
    if (quest && inView) {
      a = Math.min(1, 3 * base); r = Math.max(o.w, o.h) * 1.3;
    } else if (quest) {
      // poza kadrem: znacznik przy krawędzi, słabszy niż w kadrze
      const m = 16;
      const cx = Math.min(W - m, Math.max(m, sx)), cy = Math.min(H - m, Math.max(m, sy));
      px = cx - ox + camX; py = cy - oy + camY;
      a = Math.min(0.7, 1.6 * base); r = 34;
    } else {
      // v.1.99.72: żółta poświata +33% jasności i mienienia się
      a = Math.min(1, 0.44 + 0.16 * pulse); r = Math.max(o.w, o.h) * 1.0; // v.1.99.74: promień +25%
    }
    const g = c.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
    // Questowy przedmiot: co 5 s krótki błysk-gwiazdka (widoczny też poza kadrem, przy krawędzi)
    if (quest) {
      const ph = (t + o.x * 0.013) % 5;
      if (ph < 0.7) {
        const k = ph / 0.7, sz = (inView ? 14 : 10) * (1 - Math.abs(k - 0.5) * 1.2);
        const sa = Math.max(0, 1 - Math.abs(k - 0.5) * 2);
        c.save();
        c.globalAlpha = Math.min(1, sa * (inView ? 1 : 0.7));
        c.strokeStyle = `rgb(${col})`; c.lineWidth = 2; c.lineCap = "round";
        c.shadowColor = `rgb(${col})`; c.shadowBlur = 10;
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const ang = i * Math.PI / 2;
          c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * sz, py + Math.sin(ang) * sz);
        }
        c.stroke();
        c.restore();
      }
    }
  });
  // v.1.99.73: podpowiedzi dla nowego gracza – przy meblu w zasięgu etykieta z klawiszem X,
  // po przeszukaniu mebel jest wyraźnie oznaczony jako pusty, a pierwszy łup dostaje jednorazową wskazówkę
  const near = v2lNearest();
  r8Targets().forEach((o) => {
    const e = store[v2lKey(o)];
    if (!e) return;
    const ct = v2lCenter(o);
    const empty = !e.cont.items.length;
    const isNear = near && near.key === v2lKey(o);
    if (empty && !e.looted) return;
    c.save();
    c.globalCompositeOperation = "source-over";
    c.textAlign = "center"; c.textBaseline = "bottom";
    if (empty) {
      c.font = "bold 10px monospace"; c.fillStyle = "rgba(148,163,184,0.85)";
      c.fillText("pusty", ct.x, o.y - 4);
    } else if (isNear) {
      const n = e.cont.items.reduce((s, inst) => s + (inst.qty || 1), 0);
      const pulse = 0.75 + 0.25 * Math.sin(t * 6);
      const label = `[X] przeszukaj · ${n} szt.`;
      c.font = "bold 12px monospace";
      const tw = c.measureText(label).width + 12;
      c.globalAlpha = pulse;
      c.fillStyle = "rgba(8,12,24,0.85)";
      c.fillRect(ct.x - tw / 2, o.y - 24, tw, 18);
      c.strokeStyle = "#facc15"; c.lineWidth = 1;
      c.strokeRect(ct.x - tw / 2, o.y - 24, tw, 18);
      c.fillStyle = "#fde68a";
      c.textBaseline = "middle";
      c.fillText(label, ct.x, o.y - 15);
    }
    c.restore();
  });
  // v.1.99.75: subtelne łuki przy postaci – po jednym dla każdej skrzynki z łupem w pokoju, poza zasięgiem X (o 20% mniejsze)
  if (!near) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    c.save();
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = `rgba(251,191,36,${(0.12 + 0.13 * pulse).toFixed(3)})`;
    c.lineWidth = 2; c.lineCap = "round";
    r8Targets().forEach((o) => {
      const e = store[v2lKey(o)];
      if (!e || !e.cont.items.length) return;
      const ct = v2lCenter(o);
      const ang = Math.atan2(ct.y - V2D.y, ct.x - V2D.x);
      c.beginPath(); c.arc(V2D.x, V2D.y, 24, ang - 0.22, ang + 0.22); c.stroke();
    });
    c.restore();
  }
  if (!localStorage.getItem("v2lHintSeen") && (V2D.obs || []).some((o) => store[v2lKey(o)] && store[v2lKey(o)].cont.items.length)) {
    localStorage.setItem("v2lHintSeen", "1");
    if (typeof log === "function") log("Żółta poświata = łup w meblu. Podejdź blisko i naciśnij X, żeby przeszukać.", "tip");
  }
  c.restore();
}

// Pasek przeszukiwania mebla nad postacią
function v2lDrawHud(c) {
  return; // jeden licznik przeszukiwania: pierścień wokół mebla (view2d.js)
  if (!V2L.search) return;
  const f = Math.min(1, (performance.now() - V2L.search.start) / V2L_DUR);
  const x = V2D.x - 30, y = V2D.y - 34;
  c.save();
  c.fillStyle = "rgba(2,6,12,0.75)"; c.fillRect(x, y, 60, 6);
  c.fillStyle = "#fbbf24"; c.fillRect(x, y, 60 * f, 6);
  c.restore();
}

// === ZIEMIA W 2D: rozwijanie w CSS (:hover, 0,4 s). JS tylko: zwija po ruchu gracza o 80 px od miejsca najechania; trzyma otwarte, gdy niesiemy przedmiot ===
const V2G = { inside: false, anchor: null, ready: false };
const V2G_MOVE_PX = 80;
function v2gPanel() { return document.getElementById("ground-panel"); }
function v2gHolding() { return typeof drag !== "undefined" && !!drag && !!drag.moved; }
function v2gInit() {
  if (V2G.ready) return;
  V2G.ready = true;
  document.addEventListener("mousemove", (e) => { V2G.mx = e.clientX; V2G.my = e.clientY; }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { V2G.mx = -1; V2G.my = -1; } });
}
function v2gUpdate() {
  const p = v2gPanel();
  if (!p || !p.classList.contains("ground-2d")) return;
  v2gInit();
  const r = p.getBoundingClientRect();
  const now = V2G.mx >= r.left && V2G.mx <= r.right && V2G.my >= r.top && V2G.my <= r.bottom;
  if (now && !V2G.inside) { V2G.inside = true; V2G.anchor = { x: V2D.x, y: V2D.y }; p.classList.remove("ground-closed"); }
  else if (!now && V2G.inside) { V2G.inside = false; }
  const hold = v2gHolding(); // zapis klasy tylko przy zmianie stanu (nie co klatkę)
  if (p.classList.contains("ground-hold") !== hold) p.classList.toggle("ground-hold", hold);
  if (V2G.inside && V2G.anchor && !v2gHolding() && Math.hypot(V2D.x - V2G.anchor.x, V2D.y - V2G.anchor.y) > V2G_MOVE_PX) {
    p.classList.add("ground-closed"); // po ruchu gracza lista zamyka się, dopóki kursor nie wejdzie ponownie
  }
}
