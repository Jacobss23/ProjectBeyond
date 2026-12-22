// === SEKCJA: POMOCNICZE ===
const $ = (id) => document.getElementById(id);

// === SEKCJA: SYSTEM PRZEJŚĆ MIĘDZY EKRANAMI ===
let isAnimating = false;

function showScreen(screenId) {
  if (/^(hub-|cc-step-|main-menu$|saves-screen$|info-screen$|settings-screen$)/.test(screenId)) {
    const next = $(screenId);
    if (!next) return;
    const prev = document.querySelector(".screen.active");
    if (prev === next) return;
    prev?.classList.remove("active", "fade-out");
    next.classList.add("active");
    next.style.animation = "none";
    if (typeof next.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      next.animate([{opacity:.78},{opacity:1}], {duration:115,easing:"ease-out"});
    return;
  }
  if (isAnimating) return;
  isAnimating = true;

  const currentScreen = document.querySelector(".screen.active");
  const nextScreen = document.getElementById(screenId);
  const overlay = document.getElementById("transition-overlay");

  overlay.classList.add("overlay-active");

  if (currentScreen) {
    currentScreen.classList.add("fade-out");

    setTimeout(() => {
      currentScreen.classList.remove("active", "fade-out");
      nextScreen.classList.add("active");

      setTimeout(() => {
        overlay.classList.remove("overlay-active");
        isAnimating = false;
      }, 100);
    }, 400);
  } else {
    nextScreen.classList.add("active");
    isAnimating = false;
  }
}

// === SEKCJA: GLOW KRAWĘDZI EKRANU ===
// typy: search, loot, danger, hit, hurt, heal, extract, tech, level
function edgeGlow(type) {
  let el = document.getElementById("edge-glow");
  if (!el) {
    el = document.createElement("div");
    el.id = "edge-glow";
    document.body.appendChild(el);
  }
  el.className = "";
  void el.offsetWidth;
  el.classList.add(`glow-${type}`);
}

// === SEKCJA: TERMINAL ===
let typing = null;

function finishTyping() {
  if (!typing) return;
  clearTimeout(typing.timer);
  typing.p.textContent = typing.text;
  typing.p.classList.remove("typing");
  typing = null;
}

function termLog(text, cls = "") {
  const el = document.getElementById("log");
  if (!el) return;
  finishTyping();
  const p = document.createElement("p");
  p.className = `${cls} typing`;
  el.appendChild(p);
  while (el.children.length > 150) el.removeChild(el.firstChild);
  typing = { p, text: `> ${text}`, i: 0, timer: null };
  const step = () => {
    if (!typing || typing.p !== p) return;
    typing.i += 3;
    p.textContent = typing.text.slice(0, typing.i);
    el.scrollTop = el.scrollHeight;
    if (typing.i >= typing.text.length) return finishTyping();
    typing.timer = setTimeout(step, 14);
  };
  step();
}

// === SEKCJA: UNIWERSALNE RENDEROWANIE SLOTÓW WYPOSAŻENIA (HIDEOUT & RAJD) ===
function renderEquipmentSlotsUI(box, isCompact = false) {
  if (!box) return;
  box.innerHTML = "";

  const curSave = typeof save !== "undefined" && save ? save : (typeof loadSave === "function" ? loadSave() : null);
  if (!curSave) return;

  curSave.equipped = curSave.equipped || { armor: null, ranged: null, ranged2: null, melee: null, activeWeapon: "ranged" };
  const hasKabura = typeof hasHolster === "function" ? hasHolster(curSave) : false;

  const getItemId = (val) => (typeof val === "object" && val !== null ? val.id : val);

  const slots = [
    { id: "armor", label: "Pancerz", fullLabel: "Pancerz Ochronny", icon: "🛡️", item: getItemId(curSave.equipped.armor) },
    { id: "ranged", label: "Palna 1", fullLabel: "Broń Palna 1", icon: "🔫", item: getItemId(curSave.equipped.ranged) },
  ];

  if (hasKabura) {
    slots.push({ id: "ranged2", label: "Palna 2", fullLabel: "Broń Palna 2", icon: "🔫", item: getItemId(curSave.equipped.ranged2) });
  }

  slots.push({ id: "melee", label: "Biała", fullLabel: "Broń Biała", icon: "🗡️", item: getItemId(curSave.equipped.melee) });
  slots.push({ id: "helmet", label: "Hełm", fullLabel: "Hełm", icon: "⛑️", item: getItemId(curSave.equipped.helmet) });
  slots.push({ id: "backpack", label: "Plecak", fullLabel: "Plecak", icon: "🎒", item: getItemId(curSave.equipped.backpack) });

  box.className = isCompact ? "eq-slots-container eq-slots-raid" : "eq-slots-container";

  slots.forEach((s) => {
    const card = document.createElement("div");
    card.className = `eq-slot-card ${s.item ? "equipped" : "empty"}`;
    card.setAttribute("data-eq-slot", s.id);
    card.title = `Slot: ${s.fullLabel}. Przeciągnij tu przedmiot, aby założyć go na siebie.`;

    const titleRow = document.createElement("div");
    titleRow.className = "eq-slot-title";
    titleRow.style.fontSize = isCompact ? "0.72rem" : "0.82rem";
    titleRow.style.color = "#94a3b8";
    titleRow.style.fontWeight = "bold";
    titleRow.textContent = `${s.icon} ${isCompact ? s.label : s.fullLabel}`;

    const val = document.createElement("div");
    val.className = "eq-slot-item-name";
    val.style.fontSize = isCompact ? "0.82rem" : "0.92rem";
    val.style.fontWeight = "bold";
    val.style.margin = "2px 0";

    if (s.item && typeof ITEMS !== "undefined" && ITEMS[s.item]) {
      const it = ITEMS[s.item];
      val.style.color = it.quest ? "#f59e0b" : "#38bdf8";
      val.textContent = it.name;
    } else {
      val.style.color = "#64748b";
      val.textContent = s.id === "melee" ? "Pięści" : "Pusty slot";
    }

    const btnRow = document.createElement("div");
    btnRow.className = "btn-row";
    btnRow.style.marginTop = isCompact ? "2px" : "6px";

    if (s.item) {
      if (!isCompact && typeof inspectWeapon==="function" && ITEMS[s.item]?.type==="weapon"){
        const inspect=document.createElement("button");
        inspect.className="sm ghost";inspect.textContent="Inspekcja";
        inspect.onclick=e=>{e.stopPropagation();inspectWeapon(s.item,curSave.equipped[s.id+"Up"],curSave.equipped[s.id+"Mods"])};
        btnRow.style.flexWrap="wrap";btnRow.appendChild(inspect);
      }
      const unequipBtn = document.createElement("button");
      unequipBtn.className = "sm ghost";
      unequipBtn.style.padding = isCompact ? "2px 6px" : "4px 10px";
      unequipBtn.style.fontSize = isCompact ? "0.7rem" : "0.8rem";
      unequipBtn.textContent = "Zdejmij";
      unequipBtn.onclick = (e) => {
        e.stopPropagation();
        let dest = curSave.stash || curSave.loadout;
        if (typeof raid !== "undefined" && raid && raid.bag) {
          dest = raid.bag;
        }
        const ok = typeof unequipItem === "function" ? unequipItem(curSave, s.id, dest) : false;
        if (!ok) {
          const msg = s.id === "backpack" && backpackHasOverflow(curSave)
            ? "Nie zdejmiesz plecaka: w zestawie leżą przedmioty w jego rzędach. Przenieś je najpierw do magazynu."
            : "Brak wolnego miejsca na odłożenie zdjętego przedmiotu!";
          if (typeof termLog === "function") termLog(msg, "warn");
          else notifyUser(msg);
        } else {
          if (typeof writeSave === "function") writeSave(curSave);
          if (typeof persist === "function") persist();
          if (typeof renderAll === "function") renderAll();
          if (typeof render === "function") render();
        }
      };
      btnRow.appendChild(unequipBtn);
    } else {
      const hint = document.createElement("span");
      hint.style.fontSize = isCompact ? "0.65rem" : "0.75rem";
      hint.style.color = "#475569";
      hint.textContent = "Upuść tu";
      btnRow.appendChild(hint);
    }

    // Broń palna: pole 1x1 na akcelerator AX tuż nad przyciskiem Zdejmij
    let modCell = null;
    if (s.id === "ranged") {
      modCell = document.createElement("div");
      modCell.className = "eq-mod-cell";
      modCell.setAttribute("data-eq-slot", "mod");
      const cell = isCompact ? 30 : 40;
      const modId = getItemId(curSave.equipped.mod);
      const modIt = modId && ITEMS[modId];
      modCell.style.cssText = `width:${cell}px;height:${cell}px;margin:4px auto;display:flex;align-items:center;justify-content:center;border-radius:4px;background:rgba(15,23,42,0.7);border:1px dashed #334155;box-sizing:border-box;`;
      if (modIt) {
        modCell.style.border = `2px solid ${modIt.tint || "#38bdf8"}`;
        modCell.style.cursor = "pointer";
        modCell.title = `${modIt.name}: kliknij, aby zdjąć`;
        modCell.innerHTML = (typeof ITEM_ICONS !== "undefined" && ITEM_ICONS[modId]) || `<span style="font-size:0.6rem">AX</span>`;
        modCell.querySelector("svg") && (modCell.querySelector("svg").style.cssText = "width:80%;height:80%;color:" + (modIt.tint || "#38bdf8"));
        modCell.addEventListener("pointerdown", (e) => {
          if (e.button === 0 && typeof startEqDrag === "function") startEqDrag(e, "mod", modId, modCell);
        });
        modCell.onclick = (e) => {
          e.stopPropagation();
          let dest = curSave.stash || curSave.loadout;
          if (typeof raid !== "undefined" && raid && raid.bag) dest = raid.bag;
          const ok = typeof unequipItem === "function" ? unequipItem(curSave, "mod", dest) : false;
          if (!ok) { if (typeof termLog === "function") termLog("Brak wolnego miejsca na odłożenie akceleratora!", "warn"); }
          else {
            if (typeof writeSave === "function") writeSave(curSave);
            if (typeof persist === "function") persist();
            if (typeof renderAll === "function") renderAll();
          }
        };
      } else {
        modCell.title = "Akcelerator broni (AX1–AX3): przeciągnij tu";
        modCell.innerHTML = `<span style="font-size:0.6rem;color:#475569">AX</span>`;
      }
    }
    const parts = isCompact ? [titleRow, modCell, btnRow, val] : [titleRow, val, modCell, btnRow];
    card.append(...parts.filter(Boolean));
    box.appendChild(card);
  });
}

// Komunikat na stronie zamiast blokowanego alert() (w podglądzie AI Studio alert nie działa)
function notifyUser(msg, isErr = true) {
  let t = document.getElementById("ui-notice");
  if (!t) {
    t = document.createElement("div");
    t.id = "ui-notice";
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:90vw;padding:10px 16px;border-radius:6px;font-size:0.9rem;color:#fff;z-index:9999;pointer-events:none;transition:opacity .3s;";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.background = isErr ? "rgba(127,29,29,0.95)" : "rgba(6,78,59,0.95)";
  t.style.border = "1px solid " + (isErr ? "#ef4444" : "#22c55e");
  t.style.opacity = "1";
  clearTimeout(t._hide);
  t._hide = setTimeout(() => (t.style.opacity = "0"), 2600);
}

// v.1.99.54: po kliknięciu przycisku widok wraca na samą górę strony (nie zostaje na dole po poprzednim ekranie).
// Pomijane: okno kontenera i terminal, bo tam użytkownik przewija treść.
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("button") : null;
  if (!b || b.disabled) return;
  if (b.closest("#container-panel, #terminal, .term-input-row, [data-keepscroll]")) return;
  setTimeout(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const gc = document.getElementById("game-container");
    if (gc) gc.scrollTop = 0;
  }, 0);
}, true);
