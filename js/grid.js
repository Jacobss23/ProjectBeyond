// === SEKCJA: KONTENERY & LOGIKA SIATKI EKWIPUNKU ===
const CELL = 44;

function uid() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function newContainer(w, h, grow = false) {
  return { w, h, grow, items: [] };
}

function baseSize(id) {
  if (typeof ITEMS === "undefined" || !ITEMS[id]) return [1, 1];
  return ITEMS[id].size || [1, 1];
}

function stackMax(id) {
  if (typeof ITEMS === "undefined" || !ITEMS[id]) return 1;
  return ITEMS[id].stack || 1;
}

function itemDims(inst) {
  const s = baseSize(inst.id);
  return inst.r ? [s[1], s[0]] : [s[0], s[1]];
}

function canPlace(cont, id, x, y, r, ignoreUid) {
  const s = baseSize(id);
  const [w, h] = r ? [s[1], s[0]] : s;
  if (x < 0 || y < 0 || x + w > cont.w || y + h > cont.h) return false;
  return !cont.items.some((o) => {
    if (o.uid === ignoreUid) return false;
    const [ow, oh] = itemDims(o);
    return x < o.x + ow && x + w > o.x && y < o.y + oh && y + h > o.y;
  });
}

// Wstawia GOTOWĄ instancję przedmiotu (razem z zawartością kontenera `inner`) do kontenera.
// Zwraca 0 gdy się udało, 1 gdy brak miejsca. Nie tworzy nowej instancji, więc zawartość nie ginie.
function placeInstance(cont, inst) {
  const spot = findSpot(cont, inst.id);
  if (!spot) return 1;
  inst.x = spot.x;
  inst.y = spot.y;
  inst.r = spot.r;
  cont.items.push(inst);
  return 0;
}

function findSpot(cont, id) {
  const s = baseSize(id);
  const rots = s[0] === s[1] ? [0] : [0, 1];
  for (let y = 0; y < cont.h; y++) {
    for (let x = 0; x < cont.w; x++) {
      for (const r of rots) {
        if (canPlace(cont, id, x, y, r)) return { x, y, r };
      }
    }
  }
  return null;
}

function addToContainer(cont, id, qty = 1, opts = {}) {
  let left = qty;
  const max = stackMax(id);
  if (max > 1) {
    for (const o of cont.items) {
      if (o.id !== id || o.qty >= max || left <= 0) continue;
      const t = Math.min(max - o.qty, left);
      o.qty += t;
      left -= t;
    }
  }
  const minDim = Math.min(...baseSize(id));
  while (left > 0) {
    const spot = findSpot(cont, id);
    if (!spot) {
      if (cont.grow && cont.h < 300 && minDim <= cont.w) {
        cont.h++;
        continue;
      }
      break;
    }
    const q = Math.min(max, left);
    const inst = { uid: uid(), id, x: spot.x, y: spot.y, r: spot.r, qty: q };
    // v.1.99.102: broń znaleziona (łup) dostaje poziom ulepszenia 1–3 (60/30/10%)
    if(ITEMS[id]?.keyFor&&ITEMS[id].uses)inst.uses=opts.uses??ITEMS[id].uses;
    if (ITEMS[id]?.type === "weapon") {
      if(opts.mods) inst.mods={...opts.mods};
      if (opts.up !== undefined) inst.up = opts.up;
      else if (opts.found) inst.up = rollWeaponUp();
    }
    if (ITEMS[id]?.container) inst.inner = newContainer(ITEMS[id].container.inner[0], ITEMS[id].container.inner[1], false);
    cont.items.push(inst);
    left -= q;
  }
  return left;
}

// Liczy też przedmioty wewnątrz kontenerów (zadania i crafting widzą zawartość).
function countItem(cont, id) {
  return cont.items.reduce((s, o) => s + (o.id === id ? o.qty : 0) + (o.inner ? countItem(o.inner, id) : 0), 0);
}

function removeById(cont, id, qty = 1) {
  if (countItem(cont, id) < qty) return false;
  removeFromTree(cont, id, qty);
  return true;
}

// Zdejmuje `left` sztuk przedmiotu najpierw z magazynu, potem z kontenerów. Zwraca, ile zostało.
function removeFromTree(cont, id, left) {
  const rows = cont.items.filter((o) => o.id === id).sort((a, b) => a.qty - b.qty);
  for (const o of rows) {
    if (left <= 0) break;
    const t = Math.min(o.qty, left);
    o.qty -= t;
    left -= t;
    if (o.qty <= 0) cont.items.splice(cont.items.indexOf(o), 1);
  }
  for (const o of [...cont.items]) {
    if (left > 0 && o.inner) left = removeFromTree(o.inner, id, left);
  }
  return left;
}

// Dopina wnętrze kontenerom, które go nie mają (stare zapisy, nagrody, zakupy).
function ensureInner(cont) {
  cont.items.forEach((o) => {
    const cfg = ITEMS[o.id]?.container;
    if (!cfg) return;
    if (!o.inner) o.inner = newContainer(cfg.inner[0], cfg.inner[1], false);
    ensureInner(o.inner);
  });
  return cont;
}

// Czy kontener `containerId` przyjmie przedmiot `itemId`. Kontenery nigdy nie mieszczą się w kontenerach.
function containerAccepts(containerId, itemId) {
  const cfg = ITEMS[containerId]?.container;
  const it = ITEMS[itemId];
  if (!cfg || !it) return false;
  if (it.type === "container") return false;
  if (it.quest) return false;
  if (cfg.ids) return cfg.ids.includes(itemId);
  return cfg.types.includes(it.type);
}

function consumeInst(cont, inst, qty = 1) {
  inst.qty -= qty;
  if (inst.qty <= 0) cont.items.splice(cont.items.indexOf(inst), 1);
}

function usedCells(cont) {
  return cont.items.reduce((s, o) => {
    const [w, h] = itemDims(o);
    return s + w * h;
  }, 0);
}

function summarize(cont) {
  const map = {};
  cont.items.forEach((o) => (map[o.id] = (map[o.id] || 0) + o.qty));
  return Object.entries(map).map(([id, qty]) => ({ id, qty }));
}

function toContainer(x, w, h, grow) {
  if (x && Array.isArray(x.items)) {
    x.grow = grow;
    return ensureInner(x);
  }
  const c = newContainer(w, h, grow);
  if (Array.isArray(x)) {
    x.forEach((r) => {
      if (typeof ITEMS !== "undefined" && ITEMS[r.id]) {
        addToContainer(c, r.id, r.qty, { found: true });
      }
    });
  }
  return ensureInner(c);
}

function rarity49(it){
 const rank=it.grade49??Math.max(it.rarity==="rare"?4:0,[35,85,180,360,650].filter(v=>it.value>=v).length);
 return {rank,name:["Pospolity","Niepospolity","Specjalistyczny","Rzadki","Unikatowy","Reliktowy"][rank],color:["#a5afbe","#93dfb8","#69ceee","#afabff","#efa16b","#ffdc74"][rank]};
}
function itemStats(id) {
  if (typeof ITEMS === "undefined" || !ITEMS[id]) return [];
  const it = ITEMS[id];
  const lines = [it.quest?"Fabularny":"Rzadkość: "+rarity49(it).name, `Rozmiar: ${baseSize(id).join("x")}`];
  if (it.type === "weapon") {
    lines.push(`Kaliber: ${it.caliber || "—"}`);
    lines.push(`Obrażenia: ${it.dmg[0]}-${it.dmg[1]}, celność: ${Math.round(it.acc * 100)}%`);
    if (it.ammo && ITEMS[it.ammo]) lines.push(`Amunicja: ${ITEMS[it.ammo].name}`);
  }
  if (it.def) lines.push(`Ochrona +${it.def} · samodzielnie ${Math.round(100*resist26(it.def))}% przeciw pociskom`);
  if (it.heal) lines.push(`Leczenie: +${it.heal} HP`);
  if (it.use) lines.push(`Działanie: ${it.use}`);
  if (it.stack) lines.push(`Stos: do ${it.stack}`);
  if (it.container) lines.push(`Wnętrze: ${it.container.inner.join("x")}`, `Przyjmuje: ${it.container.label}`);
  if (it.quest) lines.push("Przedmiot zadaniowy");
  else lines.push(`Wartość: ${it.value} kr`);
  return lines;
}

// === SEKCJA: RENDEROWANIE SIATKI & OBSŁUGA INTERAKCJI ===
const gridViews = new Map();
let selected = null;
let drag = null;
let lastClickInfo = { uid: null, time: 0 };

function mountGrid(el, cont, opts = {}) {
  if (!el) return null;
  const view = { el, cont, opts };
  gridViews.set(el, view);
  el.classList.add("grid");
  if (!view.el.closest?.("#hub-inv:not(.active), #hub-trader:not(.active)")) renderGrid(view);
  return view;
}

function getSelected() {
  if (!selected) return null;
  const inst = selected.view.cont.items.find((o) => o.uid === selected.uid);
  if (!inst) {
    selected = null;
    return null;
  }
  return { view: selected.view, inst };
}

function renderGrid(view) {
  const { el, cont } = view;
  el.style.width = `${cont.w * CELL}px`;
  // fitRows: siatka rośnie wraz z liczbą zajętych rzędów (plus 2 wolne do upuszczania), maks. do rozmiaru plecaka
  let shownRows = cont.h;
  if (view.opts.fitRows) {
    const used = cont.items.reduce((m, o) => Math.max(m, o.y + itemDims(o)[1]), 0);
    shownRows = Math.min(cont.h, Math.max(2, used + 2));
  }
  el.style.height = `${shownRows * CELL}px`;
  // Optymalizacja: nie przebudowujemy siatki, jeśli nic się w niej nie zmieniło (odświeżenie po każdym kliknięciu było głównym źródłem przycięć)
  const sig = `${cont.w}x${cont.h}|${shownRows}|` +
    cont.items.map((i) => `${i.uid}:${i.id}:${i.x}:${i.y}:${i.r}:${i.qty}:${i.uses??i.up??""}:${i.inner ? i.inner.items.length : ""}`).join(";");
  const mark=selected?.view===view?selected.uid:null;
  if (view.sig === sig && el.childElementCount === cont.items.length) {
    if(view.mark!==mark){
      el.querySelector(".item.selected")?.classList.remove("selected");
      if(mark!=null)el.children[cont.items.findIndex(i=>i.uid===mark)]?.classList.add("selected");
      view.mark=mark;
    }
    return;
  }
  view.mark=mark;
  view.sig = sig;
  el.innerHTML = "";

  cont.items.forEach((inst) => {
    const it = ITEMS[inst.id] || { name: inst.id, type: "junk" };
    const [w, h] = itemDims(inst);
    const d = document.createElement("div");
    const isSel = mark===inst.uid;
    d.dataset.item50=inst.id;
    d.className = `item it-${it.type}${it.tone ? ` it-tone-${it.tone}` : ""}${it.category ? ` it-cat-${it.category}` : ""}${isSel ? " selected" : ""}${it.quest ? " item-quest" : ""}${it.keyFor ? " it-key" : ""}${it.type === "helmet" ? " it-helm" : ""}`;
    d.style.cssText = `left:${inst.x * CELL}px;top:${inst.y * CELL}px;width:${w * CELL}px;height:${h * CELL}px;`;
    // ustawiane po cssText (ten nadpisuje cały style)
    if (it.tint) d.style.setProperty("--tint", it.tint);
    if(it.upgradeCard || it.keyFor || inst.id==="titan_med_key") d.classList.add("signal38");
    if(it.hunger || it.thirst)d.classList.add("provision38");
    if(it.type==="valuable" && it.rarity==="rare")d.classList.add("glint38");
    // Broń 1xN albo Nx1 (wąska lub niska): nazwa pokazuje się dopiero po najechaniu
    if (it.type === "weapon" && ((w === 1 && h > 1) || (h === 1 && w > 1))) d.classList.add("it-narrow");
    // Każdy przedmiot 1x1 oraz wąska/niska broń: nazwa tylko po najechaniu (pełna, nie przycięta)
    if (w * h === 1 || d.classList.contains("it-narrow")) d.classList.add("it-hovername");
    d.title = (it.quest ? `[PRZEDMIOT FABULARNY // QUEST] ${it.name}` : it.name) + (inst.inner ? ` (w środku: ${inst.inner.items.length})` : "");

    if(!it.quest){
      const g=rarity49(it);
      if(it.type==="junk" && g.rank>=2 && !it.keyFor && !it.upgradeCard)d.classList.add("component49");
      d.title+=" · "+g.name;
      const mark=document.createElement("span");
      mark.style.cssText="position:absolute;pointer-events:none;left:2px;top:3px;height:"+ (4+g.rank*2)+"px;width:3px;border-radius:1px;z-index:3;background:"+g.color;
      d.appendChild(mark);
    }
    if(it.keyFor&&it.uses){
      const counter=document.createElement("small");
      counter.style.cssText="position:absolute;bottom:1px;right:2px;color:white;background:#091322;font:bold 10px monospace;pointer-events:none;z-index:5";
      counter.textContent=(inst.uses??it.uses)+"/"+it.uses;d.title+=" · "+counter.textContent;d.appendChild(counter);
    }
    if(it.owner41 && typeof QUESTS!=="undefined")d.title+=" · "+(QUESTS.find(q=>q.id===it.owner41)?.title||it.owner41);
    const icon = typeof ITEM_ICONS !== "undefined" ? ITEM_ICONS[inst.id] : null;
    if (icon) {
      d.classList.add("it-has-icon");
      if (w * h === 1) d.classList.add("it-single");
      const ic = document.createElement("span");
      ic.className = "it-icon";
      ic.innerHTML = icon;
      d.appendChild(ic);
    }
    // v.1.100.1: poziom ulepszenia broni (kółka 1–3; ø = zniszczona). Brak poziomu = brak oznaczenia.
    const upSvg = it.type === "weapon" && inst.up != null ? upLevelSvg(inst.up) : null;
    const bigWeapon = w * h > 2; // 1x3 i większe: oznaczenie w rogu; 1x2 i mniejsze: w nazwie
    if (upSvg && bigWeapon) {
      d.classList.add("it-up-corner");
      const ub = document.createElement("span");
      ub.className = "it-up-badge";
      ub.innerHTML = upSvg;
      d.appendChild(ub);
    }
    const label = document.createElement("span");
    label.className = "it-label";
    if (upSvg && !bigWeapon) {
      const ui = document.createElement("span");
      ui.className = "it-up-inline";
      ui.innerHTML = upSvg;
      label.appendChild(ui);
    }
    label.appendChild(document.createTextNode(it.name));
    d.appendChild(label);

    if (it.quest) {
      const qb = document.createElement("span");
      qb.className = "quest-badge-tag";
      qb.style.position = "absolute";
      qb.style.top = "1px";
      qb.style.right = "1px";
      qb.style.fontSize = "0.55rem";
      qb.style.padding = "1px 3px";
      qb.textContent = "!";
      qb.title = "Przedmiot zadaniowy";
      d.appendChild(qb);
    }

    if (inst.qty > 1) {
      const q = document.createElement("em");
      q.className = "it-qty";
      q.textContent = inst.qty;
      d.appendChild(q);
    }

    // Pointer eventy dla stabilnego przeciągania i szybkiego przenoszenia
    d.addEventListener("pointerdown", (e) => onPointerDownItem(e, view, inst, d));

    // Podwójne kliknięcie (dodatkowe zabezpieczenie dla szybkiego przenoszenia)
    d.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      if (view.opts.canPick && !view.opts.canPick(inst, view)) return;
      if (view.opts.noDblQuick) return; // w rajdzie podwójne kliknięcie nie wyrzuca przedmiotu
      if (view.opts.onQuickMove) view.opts.onQuickMove(inst, view);
    });

    el.appendChild(d);
  });
}

function refreshGrids() {
  gridViews.forEach((view) => {
    if (view.el && view.el.isConnected) {
      if (view.el.closest?.("#hub-inv:not(.active), #hub-trader:not(.active), #hub-trader.workshop17, #hub-trader:not(.selling23) #sell-grid")) return;
      renderGrid(view);
    }
  });
}

// Zamyka menu przedmiotu (szczegóły + Użyj/Obróć/Wyrzuć). Wołane po strzale, klawiszu i kliknięciu poza menu.
function clearItemSelection() {
  if (!selected) return;
  selected = null;
  refreshGrids();
  if (typeof renderInfo === "function") renderInfo();
}
window.addEventListener("keydown", (e) => {
  if (!selected) return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) return;
  if (selected.view.el.id==="sell-grid" && ["Shift","x","X"].includes(e.key)) return;
  if (e.key === "r" || e.key === "R") return; // R obraca wybrany przedmiot
  clearItemSelection();
});
window.addEventListener("mousedown", (e) => {
  if (!selected) return;
  if (e.target && e.target.closest && e.target.closest(".item, #item-info, #sell-info, .btn-row")) return; // klik w przedmiot lub w menu
  clearItemSelection();
});

function selectItem(view, inst) {
  selected = inst ? { view, uid: inst.uid } : null;
  refreshGrids();
  if (view.opts.onSelect) view.opts.onSelect(inst, view);
}

function rotateSelected() {
  const sel = getSelected();
  if (!sel) return false;
  const { view, inst } = sel;
  const newR = inst.r ? 0 : 1;
  if (!canPlace(view.cont, inst.id, inst.x, inst.y, newR, inst.uid)) return false;
  inst.r = newR;
  renderGrid(view);
  if (view.opts.onChange) view.opts.onChange();
  return true;
}

function quickMove(from, to, inst) {
  if (!from || !to || !inst) return 0;
  if (to.opts.canMoveIn && !to.opts.canMoveIn(inst, from)) return 0;
  // Kontener przenosimy jako całość, żeby nie stracił zawartości
  if (inst.inner) {
    const spot = findSpot(to.cont, inst.id);
    if (!spot) return 0;
    from.cont.items.splice(from.cont.items.indexOf(inst), 1);
    placeInstance(to.cont, inst);
    if (selected && selected.uid === inst.uid) selected = null;
    if (to.opts.onMoveIn) to.opts.onMoveIn({ id: inst.id, qty: 1 }, from);
    if (from.opts.onChange) from.opts.onChange();
    if (to.opts.onChange) to.opts.onChange();
    refreshGrids();
    return 1;
  }
  const before = inst.qty;
  const left = addToContainer(to.cont, inst.id, before, { uses:inst.uses, up: inst.up, mods: inst.mods });
  const placed = before - left;
  if (!placed) return 0;
  consumeInst(from.cont, inst, placed);
  if (selected && selected.uid === inst.uid) selected = null;
  if (to.opts.onMoveIn) to.opts.onMoveIn({ id: inst.id, qty: placed }, from);
  if (from.opts.onChange) from.opts.onChange();
  if (to.opts.onChange) to.opts.onChange();
  refreshGrids();
  return placed;
}

// Sprawdzenie, nad którą WIDOCZNĄ siatką znajduje się kursor
function viewAtPoint(x, y) {
  for (const [el, view] of gridViews.entries()) {
    if (!el || !el.isConnected) continue;
    // Pomiń siatki w ukrytych zakładkach
    if (el.offsetParent === null) continue;
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      return view;
    }
  }
  return null;
}

function clearEqSlotHover() {
  document.querySelectorAll("[data-eq-slot]").forEach((el) => {
    el.classList.remove("eq-slot-hover-ok", "eq-slot-hover-bad", "hover-ok", "hover-bad");
  });
}

function clearHint() {
  document.querySelectorAll(".drop-hint").forEach((h) => h.remove());
  clearEqSlotHover();
}

// === SEKCJA: DRAG & DROP OBSŁUGA ===
function onPointerDownItem(e, view, inst, node) {
  if (e.button === 2) {
    // Prawy przycisk myszy - obrót w miejscu jeśli nie przeciągamy
    e.preventDefault();
    selectItem(view, inst);
    rotateSelected();
    return;
  }
  if (e.button !== 0) return;
  // Opcja canPick: przedmiot można tylko podejrzeć (onSelect), nie złapać ani przenieść
  if (view.opts.canPick && !view.opts.canPick(inst, view)) {
    selectItem(view, inst);
    return;
  }

  const now = Date.now();
  // Obsługa podwójnego kliknięcia lub Shift+Klik do natychmiastowego przerzucania
  if (e.shiftKey || (!view.opts.noDblQuick && lastClickInfo.uid === inst.uid && now - lastClickInfo.time < 350)) {
    lastClickInfo = { uid: null, time: 0 };
    if (view.opts.onQuickMove) {
      view.opts.onQuickMove(inst, view);
      return;
    }
  }
  lastClickInfo = { uid: inst.uid, time: now };

  const rect = node.getBoundingClientRect();
  drag = {
    view,
    inst,
    node,
    sx: e.clientX,
    sy: e.clientY,
    lx: e.clientX,
    ly: e.clientY,
    offX: e.clientX - rect.left,
    offY: e.clientY - rect.top,
    r: inst.r || 0,
    moved: false,
    ghost: null,
    target: null,
    res: null,
  };

  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onDragEnd);
}

function ghostSize() {
  if (!drag) return [1, 1];
  const s = baseSize(drag.inst.id);
  return drag.r ? [s[1], s[0]] : [s[0], s[1]];
}

// Przeciąganie przedmiotu z pola wyposażenia (np. akcelerator AX) do plecaka/magazynu, żeby go zdjąć
function startEqDrag(e, slot, itemId, node) {
  if (drag || !itemId || !ITEMS[itemId]) return;
  const inst = { id: itemId, uid: "eq-" + slot, r: 0, qty: 1, x: 0, y: 0 };
  const rect = node.getBoundingClientRect();
  drag = {
    view: null, inst, node, eqSource: slot,
    sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY,
    offX: e.clientX - rect.left, offY: e.clientY - rect.top,
    r: 0, moved: false, ghost: null, target: null, res: null,
  };
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onDragEnd);
}

function onDragMove(e) {
  if (!drag) return;
  drag.lx = e.clientX;
  drag.ly = e.clientY;

  if (!drag.moved) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
    drag.moved = true;

    // Tworzenie ducha przeciąganego elementu
    const g = document.createElement("div");
    g.className = `item it-${ITEMS[drag.inst.id]?.type || "junk"}${ITEMS[drag.inst.id]?.category ? ` it-cat-${ITEMS[drag.inst.id].category}` : ""} drag-ghost`;
    const [w, h] = ghostSize();
    g.style.width = `${w * CELL}px`;
    g.style.height = `${h * CELL}px`;
    g.style.position = "fixed";
    g.style.pointerEvents = "none";
    g.style.zIndex = "9999";
    g.style.opacity = "0.85";
    g.style.boxShadow = "0 0 20px rgba(56, 189, 248, 0.6)";

    const label = document.createElement("span");
    label.className = "it-label";
    label.textContent = ITEMS[drag.inst.id]?.name || drag.inst.id;
    g.appendChild(label);

    document.body.appendChild(g);
    drag.ghost = g;
    drag.node.classList.add("dragging");
  }

  updateDrag();
}

// Skala ekranu (CSS zoom): ile ekranowych px ma jedna komórka siatki
function gridScale(el) {
  const base = parseFloat(el && el.style ? el.style.width : "");
  const r = el ? el.getBoundingClientRect() : null;
  return base > 0 && r && r.width > 0 ? r.width / base : 1;
}

function updateDrag() {
  if (!drag || !drag.ghost) return;
  const [w, h] = ghostSize();
  const g = drag.ghost;
  const ref = drag.target ? drag.target.el : (drag.node && drag.node.parentElement);
  const sc = gridScale(ref);
  const cs = CELL * sc; // rozmiar komórki w ekranowych px
  g.style.width = `${w * cs}px`;
  g.style.height = `${h * cs}px`;

  // Bezpieczne przesunięcie kursora
  const posX = drag.lx - Math.min(drag.offX, w * cs - 6);
  const posY = drag.ly - Math.min(drag.offY, h * cs - 6);
  g.style.left = `${posX}px`;
  g.style.top = `${posY}px`;

  clearHint();

  // Sprawdzenie czy kursor unosi się nad slotem wyposażenia
  if (drag.eqSource) { // z wyposażenia: celem jest tylko widok siatki (plecak, magazyn)
    drag.target = viewAtPoint(drag.lx, drag.ly);
    drag.res = null;
    return;
  }
  const hoveredEl = document.elementFromPoint(drag.lx, drag.ly);
  const eqSlotEl = hoveredEl ? hoveredEl.closest("[data-eq-slot]") : null;

  if (eqSlotEl) {
    const slotId = eqSlotEl.dataset.eqSlot;
    const curSave = typeof save !== "undefined" && save ? save : (typeof loadSave === "function" ? loadSave() : null);
    const it = typeof ITEMS !== "undefined" ? ITEMS[drag.inst.id] : null;
    let valid = false;
    if (it && curSave) {
      if (slotId === "armor" && it.type === "armor") valid = true;
      if (slotId === "ranged" && it.type === "weapon" && it.ammo) valid = true;
      if (slotId === "ranged2" && it.type === "weapon" && it.ammo && typeof hasHolster === "function" && hasHolster(curSave)) valid = true;
      if (slotId === "melee" && it.type === "weapon" && !it.ammo) valid = true;
      if (slotId === "backpack" && it.type === "backpack") valid = true;
      if (slotId === "helmet" && it.type === "helmet") valid = true;
      if (slotId === "mod" && it.type === "mod") valid = axCompatible49(curSave);
    }
    eqSlotEl.classList.add(valid ? "hover-ok" : "hover-bad");
    drag.targetEqSlot = { slotId, valid, el: eqSlotEl };
    drag.target = null;
    drag.res = null;
    return;
  } else {
    drag.targetEqSlot = null;
  }

  drag.target = viewAtPoint(drag.lx, drag.ly);
  drag.res = null;
  if (!drag.target) return;

  const gr = drag.target.el.getBoundingClientRect();
  const rawX = (posX - gr.left) / (CELL * gridScale(drag.target.el));
  const rawY = (posY - gr.top) / (CELL * gridScale(drag.target.el));
  const x = Math.round(rawX);
  const y = Math.round(rawY);

  drag.res = dropCheck(drag.target, x, y);

  const hint = document.createElement("div");
  hint.className = `drop-hint ${drag.res.ok ? "ok" : "bad"}`;
  // Wrzucanie do kontenera: podświetlamy cały kontener, nie duszka
  const hb = drag.res.intoBox || drag.res.refusedBox;
  if (hb) {
    const [bw, bh] = itemDims(hb);
    hint.style.cssText = `left:${hb.x * CELL}px;top:${hb.y * CELL}px;width:${bw * CELL}px;height:${bh * CELL}px;position:absolute;z-index:5;pointer-events:none;`;
  } else {
    hint.style.cssText = `left:${x * CELL}px;top:${y * CELL}px;width:${w * CELL}px;height:${h * CELL}px;position:absolute;z-index:5;pointer-events:none;`;
  }
  drag.target.el.appendChild(hint);
}

function dropCheck(target, x, y) {
  const inst = drag.inst;
  const same = target === drag.view;
  if (!same && target.opts.canMoveIn && !target.opts.canMoveIn(inst, drag.view)) {
    return { ok: false, x, y };
  }
  const max = stackMax(inst.id);
  if (max > 1) {
    const under = target.cont.items.find((o) => {
      if (o.uid === inst.uid || o.id !== inst.id || o.qty >= max) return false;
      const [ow, oh] = itemDims(o);
      return x >= o.x && x < o.x + ow && y >= o.y && y < o.y + oh;
    });
    if (under) return { ok: true, merge: under, x, y };
  }
  // Upuszczenie na zamknięty kontener w siatce: liczy komórka POD KURSOREM (dowolne z pól kontenera)
  const gr = target.el.getBoundingClientRect();
  const cx = Math.floor((drag.lx - gr.left) / CELL);
  const cy = Math.floor((drag.ly - gr.top) / CELL);
  const inBox = (o) => {
    const [ow, oh] = itemDims(o);
    return cx >= o.x && cx < o.x + ow && cy >= o.y && cy < o.y + oh;
  };
  const box = target.cont.items.find((o) => o.uid !== inst.uid && ITEMS[o.id]?.container && containerAccepts(o.id, inst.id) && inBox(o));
  if (box) return { ok: true, intoBox: box, x, y };
  const refused = target.cont.items.find((o) => o.uid !== inst.uid && ITEMS[o.id]?.container && inBox(o));
  if (refused) return { ok: false, refusedBox: refused, x, y };
  return { ok: canPlace(target.cont, inst.id, x, y, drag.r, same ? inst.uid : null), x, y };
}

function onDragEnd() {
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", onDragEnd);
  const d = drag;
  drag = null;
  if (!d) return;

  clearHint();

  if (!d.moved) {
    if (!d.eqSource) selectItem(d.view, d.inst);
    return;
  }

  if (d.ghost) d.ghost.remove();
  d.node.classList.remove("dragging");

  if (d.eqSource) { // zdejmowanie z wyposażenia: upuszczenie w widoku plecaka/magazynu
    const curSave = typeof save !== "undefined" && save ? save : (typeof loadSave === "function" ? loadSave() : null);
    const tgt = d.target;
    if (tgt && tgt.cont && curSave) {
      const ok = typeof unequipItem === "function" ? unequipItem(curSave, d.eqSource, tgt.cont) : false;
      if (ok) {
        if (typeof writeSave === "function") writeSave(curSave);
        if (typeof persist === "function") persist();
        if (typeof renderAll === "function") renderAll();
        if (typeof termLog === "function") termLog(`Zdjęto: ${ITEMS[d.inst.id]?.name || d.inst.id}.`, "hit");
      } else if (typeof termLog === "function") termLog("Brak miejsca w tym widoku na zdjęty przedmiot.", "warn");
    } else if (typeof termLog === "function") termLog("Przeciągnij akcelerator do plecaka lub magazynu, aby go zdjąć.", "warn");
    refreshGrids();
    return;
  }

  if (d.targetEqSlot) {
    // Walidacja świeża (equipItem sprawdza typ slotu), a nie z ostatniego ruchu myszy
    document.querySelectorAll("[data-eq-slot]").forEach((el) => el.classList.remove("hover-ok", "hover-bad"));
    const curSave = typeof save !== "undefined" && save ? save : (typeof loadSave === "function" ? loadSave() : null);
    if (curSave) {
      const ok = typeof equipItem === "function" ? equipItem(curSave, d.inst.id, d.targetEqSlot.slotId, d.view.cont, d.inst) : false;
      if (ok) {
        if (typeof writeSave === "function") writeSave(curSave);
        if (typeof persist === "function") persist();
        if (typeof renderAll === "function") renderAll();
        if (typeof render === "function") render();
        if (typeof termLog === "function") termLog(`Założono na siebie: ${ITEMS[d.inst.id]?.name || d.inst.id}.`, "hit");
        return;
      }
    }
    if (typeof termLog === "function") termLog("Nie można założyć tego przedmiotu w tym slocie!", "warn");
    refreshGrids();
    return;
  }

  const { target, res, inst } = d;

  // Bezpieczne cofnięcie jeśli upuszczono w złym miejscu lub poza siatką
  if (!target || !res || !res.ok) {
    if (typeof say === "function") {
      if (res && res.refusedBox) {
        say(`${ITEMS[res.refusedBox.id].name} nie przyjmuje: ${ITEMS[inst.id]?.name || inst.id}.`, "warn");
      } else if (target && target !== d.view && target.opts.canMoveIn && !target.opts.canMoveIn(inst, d.view)) {
        const cname = target.opts.containerName || "Kontener";
        say(`${cname} nie przyjmuje: ${ITEMS[inst.id]?.name || inst.id}.`, "warn");
      }
    }
    refreshGrids();
    return;
  }

  if (res.intoBox) {
    const box = res.intoBox;
    if (!box.inner) {
      const cfg = ITEMS[box.id].container;
      box.inner = newContainer(cfg.inner[0], cfg.inner[1], false);
    }
    const before = inst.qty;
    const left = addToContainer(box.inner, inst.id, before, { uses:inst.uses, up: inst.up, mods: inst.mods });
    const placed = before - left;
    const name = ITEMS[inst.id]?.name || inst.id;
    const bname = ITEMS[box.id].name;
    if (placed > 0) consumeInst(d.view.cont, inst, placed);
    if (typeof say === "function") {
      if (placed) say(`Wrzucono do ${bname}: ${name}${placed > 1 ? ` x${placed}` : ""}.`);
      else say(`Brak miejsca w ${bname}: ${name}.`, "warn");
    }
    if (d.view.opts.onChange) d.view.opts.onChange();
    refreshGrids();
    return;
  }

  if (res.merge) {
    const t = Math.min(stackMax(inst.id) - res.merge.qty, inst.qty);
    res.merge.qty += t;
    consumeInst(d.view.cont, inst, t);
    if (target !== d.view && target.opts.onMoveIn) {
      target.opts.onMoveIn({ id: inst.id, qty: t }, d.view);
    }
  } else if (target === d.view) {
    inst.x = res.x;
    inst.y = res.y;
    inst.r = d.r;
  } else {
    d.view.cont.items.splice(d.view.cont.items.indexOf(inst), 1);
    inst.x = res.x;
    inst.y = res.y;
    inst.r = d.r;
    target.cont.items.push(inst);
    if (target.opts.onMoveIn) target.opts.onMoveIn(inst, d.view);
  }

  selected = { view: target, uid: inst.uid };
  if (d.view.opts.onChange) d.view.opts.onChange();
  if (target !== d.view && target.opts.onChange) target.opts.onChange();
  refreshGrids();
}

// Obracanie klawiszem R (bez Shift). Shift+R w rajdzie zbiera wszystko.
if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") {
      if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
      if (e.shiftKey) {
        return; // Shift+R obsługuje wyłącznie raid.js (zabierz wszystko) - tu nie robimy nic
      } else {
        if (drag && drag.moved) {
          e.preventDefault();
          drag.r = drag.r ? 0 : 1;
          updateDrag();
        } else {
          if (typeof rotateSelected === "function") {
            const ok = rotateSelected();
            if (ok) e.preventDefault();
          }
        }
      }
    }
  });

  // Obracanie prawym przyciskiem myszy podczas przeciągania
  document.addEventListener("contextmenu", (e) => {
    if (drag && drag.moved) {
      e.preventDefault();
      drag.r = drag.r ? 0 : 1;
      updateDrag();
    }
  });
}

// v.1.100.1: symbol poziomu ulepszenia (SVG): 3 kółka, wypełnione do poziomu; ø = czerwony przekreślony symbol
function upLevelSvg(up) {
  if (up === "x") return '<svg viewBox="0 0 24 12" width="24" height="12" aria-label="zniszczona"><circle cx="6" cy="6" r="5" fill="none" stroke="#f87171" stroke-width="1.6"/><line x1="2.5" y1="9.5" x2="9.5" y2="2.5" stroke="#f87171" stroke-width="1.6"/></svg>';
  const n = Math.max(0, Math.min(3, Number(up) || 0));
  let g = "";
  for (let i = 0; i < 3; i++) {
    const cx = 5 + i * 7;
    g += `<circle cx="${cx}" cy="6" r="2.6" fill="${i < n ? "#fbbf24" : "none"}" stroke="#fbbf24" stroke-width="1.1"/>`;
  }
  return `<svg viewBox="0 0 24 12" width="24" height="12" aria-label="poziom ${n}">${g}</svg>`;
}

// v.1.99.102: poziom ulepszenia broni (1–3 z łupu; ø = zniszczona; brak = bez oznaczenia)
function rollWeaponUp() { const r = Math.random(); return r < 0.6 ? 1 : r < 0.9 ? 2 : 3; }
// Ustawia poziom na ostatnio dodanym egzemplarzu danego przedmiotu (po przeniesieniu z wyposażenia)
function setNewestUp(cont, id, up) {
  if (up == null || !cont || !cont.items) return;
  for (let i = cont.items.length - 1; i >= 0; i--) {
    const o = cont.items[i];
    if (o.id === id && o.up === undefined) { o.up = up; return; }
  }
}
