// === SEKCJA: INICJALIZACJA ===
const save = loadSave();
applyFilterChoice(save);
const st = save ? playerStats(save) : null;
const say = termLog;

let curTrader = TRADERS[0].id;
let openModule = null;
let stashView = null;
let loadView = null;
let pocketView = null;
let sellView = null;


const trader = () => TRADERS.find((t) => t.id === curTrader) || TRADERS[0];

if (!save) {
  window.location.replace("index.html");
} else {
  document.addEventListener("DOMContentLoaded", init);
}

function init() {
  mountContainers();
  inbound28();
  if(!save.storyHelp19){
    const offered=QUESTS.filter(q=>q.isMain&&getQuestAvailability(q,save)==="available");
    if(offered.length){
      save.questNew??={};
      for(const q of offered)save.questNew[q.id]=true;
      save.storyHelp19=true;writeSave(save);
    }
  }
  if (typeof clearDayNight === "function") clearDayNight();
  renderAll();
  setTimeout(maybeRunBaseTour, 600);
  say("Terminal schronu aktywny. Wybierz opcję.", "intro");
  say(`Data: ${gameDateStr()}`, "intro");
}

// Zakładka Dokumentacja: lista zdobytych dokumentów z treścią
// Kody z dokumentacji: 7 różnych znaków (w tym cyfra), rozrzuconych po całym tekście dokumentu
const DOC_CODES = { projekt_most: "wega", kronika_ekspansji: "genewa" };
function codeMarksFor(docId) {
  const d = DOCUMENTS[docId];
  if (!d) return { marks: [], code: "" };
  const isAlnum = (ch) => /[0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/.test(ch);
  const all = [];
  d.body.forEach((t, pi) => {
    if (t.startsWith("## ")) return;
    for (let ci = 0; ci < t.length; ci++) {
      if (isAlnum(t[ci])) all.push({ pi, ci, key: t[ci].toLowerCase(), digit: /[0-9]/.test(t[ci]) });
    }
  });
  const picked = [];
  const used = new Set();
  for (let s = 0; s < 7; s++) {
    const from = Math.floor((s * all.length) / 7);
    const to = Math.floor(((s + 1) * all.length) / 7);
    const wantDigit = s === 3;
    const ok = (m) => !used.has(m.key) && (!wantDigit || m.digit);
    let pick = all.slice(from, to).find(ok);
    if (!pick) pick = all.find(ok);
    if (pick) {
      used.add(pick.key);
      picked.push(pick);
    }
  }
  const marks = picked.sort((a, b) => a.pi - b.pi || a.ci - b.ci);
  const code = marks.map((m) => d.body[m.pi][m.ci]).join("");
  return { marks, code };
}
function wegaCodeMarks() {
  return codeMarksFor("projekt_most");
}
// Zwraca bramkę (np. "wega"), jeśli wpisany tekst jest kodem z dokumentu
function docCodeGate(text) {
  const t = (text || "").trim().toLowerCase();
  if (!t) return null;
  for (const docId of Object.keys(DOC_CODES)) {
    const { code } = codeMarksFor(docId);
    if (code && code.length === 7 && t === code.toLowerCase()) return DOC_CODES[docId];
  }
  return null;
}
function hasCodeGate(gate) {
  return (save.codesUnlocked || []).includes(gate);
}
window.hasCodeGate = hasCodeGate;

// Nowe dokumenty: zdobyte, ale jeszcze nieotwarte w zakładce Dokumentacja
function unseenDocs() {
  const seen = save.docsSeen || [];
  return (save.documents || []).filter((id) => !seen.includes(id));
}

function renderDocs() {
  const list = document.getElementById("docs-list");
  if (!list) return;
  const ids = save.documents || [];
  // Otwarcie zakładki kasuje powiadomienie o nowych dokumentach
  if (unseenDocs().length) {
    save.docsSeen = [...ids]; writeSave(save);
    const db = $("btn-hub-docs"); if (db) { db.textContent = "Dokumentacja"; db.classList.remove("quest-alert"); }
  }
  if (!ids.length) {
    list.innerHTML = "<p>Nie znaleziono jeszcze żadnych dokumentów.</p>";
    return;
  }
  list.innerHTML = "";
  ids.forEach((id) => {
    const d = DOCUMENTS[id];
    if (!d) return;
    const det = document.createElement("details");
    det.className = "doc-entry";
    const sum = document.createElement("summary");
    sum.textContent = d.title;
    const sub = document.createElement("span");
    sub.className = "doc-sub";
    sub.textContent = d.subtitle;
    sum.appendChild(sub);
    det.appendChild(sum);
    const marks = DOC_CODES[id] ? codeMarksFor(id).marks : [];
    d.body.forEach((t, pi) => {
      if (t.startsWith("## ")) {
        const h = document.createElement("h4");
        h.textContent = t.slice(3);
        det.appendChild(h);
        return;
      }
      const p = document.createElement("p");
      let last = 0;
      marks.filter((m) => m.pi === pi).forEach((m) => {
        p.appendChild(document.createTextNode(t.slice(last, m.ci)));
        const hl = document.createElement("mark");
        hl.className = "doc-code-mark";
        hl.textContent = t[m.ci];
        p.appendChild(hl);
        last = m.ci + 1;
      });
      p.appendChild(document.createTextNode(t.slice(last)));
      det.appendChild(p);
    });
    list.appendChild(det);
  });
}

// Data gry: start 05-11-2446 (zapis: YYYY-MM-DD), każde zakończone zadanie główne dodaje 7 dni
function gameDateStr() {
  const [y, m, d] = (save.gameDate || "2446-11-05").split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${String(dt.getUTCDate()).padStart(2, "0")}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${dt.getUTCFullYear()}`;
}

function advanceGameDate(days) {
  const [y, m, d] = (save.gameDate || "2446-11-05").split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  save.gameDate = dt.toISOString().slice(0, 10);
}

function mountContainers() {
  const common = { onChange: persist };
  stashView = mountGrid($("stash-grid"), save.stash, {
    ...common,
    onSelect: () => renderInvInfo(),
    onQuickMove: (inst) => quickFromInventory(stashView, loadView, inst),
  });
  loadView = mountGrid($("load-grid"), save.loadout, {
    ...common,
    containerName: "Zestaw na rajd",
    // Kontenerów nie zabiera się na rajd (sprawdzane też przy starcie)
    canMoveIn: (inst) => !ITEMS[inst.id]?.container,
    onSelect: () => renderInvInfo(),
    onQuickMove: (inst) => quickFromInventory(loadView, stashView, inst),
  });
  pocketView = mountGrid($("pocket-grid"), save.pocket, {
    ...common,
    containerName: "Personalny Sejf",
    canMoveIn: (inst) => !ITEMS[inst.id]?.container && !ITEMS[inst.id]?.quest,
    onSelect: () => renderInvInfo(),
    onQuickMove: (inst) => quickFromInventory(pocketView, stashView, inst),
  });
  sellView = mountGrid($("sell-grid"), save.stash, {
    ...common,
    onSelect: () => renderSellInfo(),
    onQuickMove: (inst) => selectItem(sellView, inst),
  });
}

// === SEKCJA: PANEL KONTENERA (v1.67.0) ===
let openCont = null; // { view, inst, el, innerView }

function openContainer(view, inst) {
  const cfg = ITEMS[inst.id]?.container;
  if (!cfg) return;
  if (!inst.inner) inst.inner = newContainer(cfg.inner[0], cfg.inner[1], false);
  closeContainer();
  const el = $("container-grid");
  const innerView = mountGrid(el, inst.inner, {
    onChange: persist,
    containerName: ITEMS[inst.id].name,
    canMoveIn: (moved) => containerAccepts(inst.id, moved.id),
    onQuickMove: (moved) => moveBetween(innerView, stashView, moved),
    onSelect: () => {},
  });
  openCont = { view, inst, el, innerView };
  $("container-title").textContent = `${ITEMS[inst.id].name} (wnętrze ${cfg.inner[0]}x${cfg.inner[1]})`;
  $("container-accepts").textContent = `Przyjmuje: ${cfg.label}. Kontenerów nie wkładasz do kontenerów.`;
  $("container-panel").style.display = "";
  refreshGrids();
  $("container-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Podwójny klik w przedmiot z magazynu/zestawu: gdy kontener jest otwarty, wkłada go do kontenera
// (jeśli kontener go przyjmuje). Bez otwartego kontenera przenosi między magazynem a zestawem.
function quickFromInventory(from, other, inst) {
  // Podwójny klik w kontener otwiera jego panel (zamiast przenosić go gdzie indziej)
  if (ITEMS[inst.id]?.container) return openContainer(from, inst);
  if (!openCont) return moveBetween(from, other, inst);
  const name = ITEMS[inst.id].name;
  const cname = ITEMS[openCont.inst.id].name;
  if (!containerAccepts(openCont.inst.id, inst.id)) return say(`${cname} nie przyjmuje: ${name}.`, "warn");
  return moveBetween(from, openCont.innerView, inst);
}

function closeContainer() {
  if (openCont) {
    gridViews.delete(openCont.el);
    openCont.el.innerHTML = "";
  }
  openCont = null;
  const p = $("container-panel");
  if (p) p.style.display = "none";
}

// Zamyka panel, gdy kontener nie leży już w magazynie ani w zestawie (np. sprzedany).
function refreshContainerPanel() {
  if (!openCont) return;
  const inStash = stashView && stashView.cont.items.includes(openCont.inst);
  const inLoad = loadView && loadView.cont.items.includes(openCont.inst);
  if (!inStash && !inLoad) closeContainer();
}

function persist() {
  writeSave(save);
  renderAll();
  refreshContainerPanel();
}

function goTo(screenId) {
  markTour("visit_" + screenId);
  showScreen(screenId);
  if (screenId === "hub-raid") { renderRaidList(true); renderHubJournal(); }
  if (screenId === "hub-docs") renderDocs();
  if (screenId === "hub-log") renderLog();
  if (screenId !== "hub-main") hideBaseTourPopup();
  if (screenId !== "hub-raid") renderAll();
  if (screenId === "hub-main") setTimeout(maybeRunBaseTour, 500);
}

// Dziennik zadań zawsze widoczny przy wyborze rajdu (ten sam wygląd co [J] w rajdzie).
// Wiersze są tylko informacyjne: kliknięcie nie przenosi na planetę.
function renderHubJournal() {
  const body = $("hub-qj-body");
  if (!body || !save) return;
  const list = QUESTS.filter((q) => save.quests && save.quests[q.id] === "active");
  const mapName = (m) => (MAPS[m] && MAPS[m].name) || m;
  const itemName = (id) => (ITEMS[id] && ITEMS[id].name) || id;
  const html = list.length ? list.map((q, i) => {
    const tr = TRADERS.find((t) => t.id === q.traderId);
    const maps = questMapSet(q).map(mapName).join(", ");
    const tasks = [];
    (q.req || []).forEach((r) => {
      const have = questItemHeld(q,r);
      const target=contractRaidQty(q,r);if(target&&!ITEMS[r.id]?.quest){const got=save.questCarry?.[q.id]?.[r.id]||0;tasks.push({text:`Wyniesiono: ${itemName(r.id)}`,cur:Math.min(got,target),need:target,done:got>=target});}
      const qi = String(r.id).startsWith("qi_");
      const where = qi && q.questItems ? (q.questItems.find((x) => x.id === r.id) || {}).map : null;
      tasks.push({
        text: qi && (save.questGiven41?.[q.id]?.[r.id]||0)>=r.qty ? "Oddano · "+itemName(r.id) : qi ? `Znajdź: ${itemName(r.id)}${where ? " (" + mapName(where) + ")" : ""}` : `Oddaj: ${itemName(r.id)}`,
        cur: Math.min(have, r.qty), need: r.qty, done: have >= r.qty,
      });
    });
    if (q.mustExtract) {
      const done = !!(save.questExtract || {})[q.id];
      tasks.push({ text: `Wyjdź ewakuacją z: ${mapName(q.mustExtract)}`, cur: done ? 1 : 0, need: 1, done });
    }
    if (q.kill) {
      const done = !!(save.kills || {})[q.kill];
      tasks.push({ text: `Pokonaj: ${(ENEMIES[q.kill] && ENEMIES[q.kill].name) || q.kill}`, cur: done ? 1 : 0, need: 1, done });
    }
    return `
      <section class="qj-quest${questMapSet(q).some((m) => MAPS[m]) ? " clickable" : ""}" data-qid="${q.id}" style="animation-delay:${i * 70}ms">
        <div class="qj-qtitle">${q.title}</div>
        <div class="qj-qsrc">${tr ? tr.name : ""}${q.isMain ? " · GŁÓWNE" : ""}${maps ? " · " + maps : ""}</div>
        ${tasks.map((t) => `
          <div class="qj-task ${t.done ? "done" : ""}">
            <span class="qj-box">${t.done ? "✓" : ""}</span>
            <span class="qj-ttext">${t.text}</span>
            <span class="qj-prog">${t.need > 1 ? `${t.cur}/${t.need}` : ""}</span>
          </div>`).join("")}
      </section>`;
  }).join("") : '<div class="qj-empty">Brak aktywnych zadań.</div>';
  if (body.dataset.sig === html) return;
  body.dataset.sig = html;
  body.innerHTML = html;
}
// Priorytet ma dostępna mapa z niewykonanym celem
document.addEventListener("click", (e) => {
  const sec = e.target.closest && e.target.closest("#hub-qj .qj-quest[data-qid]");
  if (!sec) return;
  const q = QUESTS.find((x) => x.id === sec.dataset.qid);
  const maps = q ? questMapSet(q).filter((m) => MAPS[m]) : [];
  if (!maps.length) return;
  const pending=maps.filter(m=>
    (q.task?.map===m&&!save.taskDone?.[q.id]) ||
    (q.mustExtract===m&&!save.questExtract?.[q.id]) ||
    q.questItems?.some(i=>i.map===m && (save.questCarry?.[q.id]?.[i.id]||0)<i.qty) ||
    q.req.some(r=>CONTRACT_SUPPLY[r.id]?.[0]===m && (questItemHeld(q,r)<r.qty || (contractNeedsRaid(q,r)&&(save.questCarry?.[q.id]?.[r.id]||0)<contractRaidQty(q,r)))));
  rmapOpenMap(pending.find(m=>!mapLockReason(m))||pending[0]||maps[0]);
});

// Otwiera widok mapy wyboru rajdu prowadzący do mapy: galaktyka → układ → planeta (jeśli jest) → szczegóły mapy
function rmapOpenMap(mid) {
  const wrap = document.querySelector("#raid-list .rmap-view");
  const planetKey = Object.keys(PLANET_INFO).find((k) => (PLANET_INFO[k].maps || []).includes(mid));
  const sysId = planetKey && Object.keys(SYSTEM_PLANET_KEYS).find((s) => SYSTEM_PLANET_KEYS[s]().includes(planetKey));
  if (wrap && sysId) {
    showMilky(wrap);
    RMAP_GO[sysId](wrap);
    if (planetKey === "titan") RMAP_GO.titan(wrap);
    else showPlanetDetail(planetKey);
  }
  showMapDetail(mid);
}
function goToRaidScreen() {
  goTo("hub-raid");
}
window.goToRaidScreen = goToRaidScreen;

function btn(label, fn, cls = "", disabled = false) {
  const b = document.createElement("button");
  b.textContent = label;
  b.className = `sm ${cls}`;
  b.disabled = disabled;
  b.onclick = fn;
  return b;
}

function row(text, ...buttons) {
  const r = document.createElement("div");
  r.className = "row";
  const label = document.createElement("span");
  label.textContent = text;
  r.appendChild(label);
  const act = document.createElement("span");
  buttons.forEach((b) => act.appendChild(b));
  r.appendChild(act);
  return r;
}

function fill(id, rows, emptyText = "Pusto.") {
  const box = $(id);
  box.innerHTML = "";
  if (!rows.length) box.textContent = emptyText;
  rows.forEach((r) => box.appendChild(r));
}

// === SEKCJA: RENDER GŁÓWNY ===
function renderAll() {
  deckSync();
  const screen = document.querySelector(".screen.active")?.id || "hub-main";
  switch(screen){
    case "hub-main":
      cabin23();renderStatus();
      renderRaidStats();

      if (typeof renderHubPortrait === "function") renderHubPortrait();
      renderHydro();
      renderModule();
      break;
    case "hub-forge": forge21(); break;
    case "hub-inv":
      renderEquipmentSlots();
      renderInvInfo();
      $("stash-info").textContent = `${usedCells(save.stash)} / ${save.stash.w * save.stash.h}`;
      $("load-info").textContent = `${usedCells(save.loadout)} / ${save.loadout.w * save.loadout.h}`;
      refreshGrids();
      break;
    case "hub-trader": {
      const positions=[$("game-container"), $("sell-grid")?.parentElement, $("stock17")]
        .filter(Boolean).map(el=>[el,el.scrollTop,el.scrollLeft]);
      renderSellInfo();
      renderTrader();
      refreshGrids();
      for(const [el,y,x] of positions){if(y)el.scrollTop=y;if(x)el.scrollLeft=x;}
      break;
    }
    case "hub-skills": renderSkills(); break;
    case "hub-quests": renderQuests(); break;
    case "hub-raid": renderRaidList(); renderHubJournal(); break;
  }
}

function renderEquipmentSlots() {
  const box = $("eq-slots-container");
  if (box && typeof renderEquipmentSlotsUI === "function") {
    renderEquipmentSlotsUI(box, false);
  }
}

function showTraitsModal() {
  const modal = $("traits-modal");
  const listEl = $("traits-modal-list");
  if (!modal || !listEl) return;

  listEl.innerHTML = "";
  const traits = save.traits || [];

  if (!traits.length) {
    listEl.innerHTML = `<p class="hint" style="text-align:center; padding:16px;">Brak wybranych cech genetycznych dla tej postaci.</p>`;
  } else {
    traits.forEach((tName) => {
      const p = typeof findPerkDef === "function" ? findPerkDef(tName) : ((typeof PERKS !== "undefined" && PERKS[tName]) ? PERKS[tName] : null);
      const isNeg = p ? (p.points > 0 || p.type === "neg") : false;
      const card = document.createElement("div");
      card.style.background = isNeg ? "rgba(239, 68, 68, 0.08)" : "rgba(34, 197, 94, 0.08)";
      card.style.border = `1px solid ${isNeg ? "rgba(239, 68, 68, 0.4)" : "rgba(34, 197, 94, 0.4)"}`;
      card.style.borderRadius = "4px";
      card.style.padding = "10px 12px";

      const top = document.createElement("div");
      top.style.display = "flex";
      top.style.justifyContent = "space-between";
      top.style.alignItems = "center";
      top.style.marginBottom = "4px";

      const nameEl = document.createElement("strong");
      nameEl.style.color = isNeg ? "#f87171" : "#4ade80";
      nameEl.style.fontSize = "1rem";
      nameEl.textContent = p ? p.name : tName;

      const badge = document.createElement("span");
      badge.className = "term-badge";
      badge.style.fontSize = "0.75rem";
      badge.style.padding = "2px 6px";
      badge.style.borderColor = isNeg ? "#f87171" : "#4ade80";
      badge.style.color = isNeg ? "#f87171" : "#4ade80";
      badge.textContent = isNeg ? "[WADA / CECHA NEGATYWNA]" : "[ZALETA / CECHA POZYTYWNA]";

      top.append(nameEl, badge);

      const descEl = document.createElement("div");
      descEl.style.color = "#cbd5e1";
      descEl.style.fontSize = "0.85rem";
      descEl.style.lineHeight = "1.4";
      descEl.textContent = p?.desc || "Cecha genetyczna modyfikująca parametry postaci.";

      let statsEl = null;
      if (p && p.stats && p.stats.length) {
        statsEl = document.createElement("div");
        statsEl.style.marginTop = "6px";
        statsEl.style.fontSize = "0.8rem";
        statsEl.style.color = "#38bdf8";
        statsEl.style.fontFamily = "'Share Tech Mono', monospace";
        const statTexts = p.stats.map((st) => {
          if (st.stat === "skillBonus") {
            const sName = typeof SKILLS !== "undefined" && SKILLS[st.skill] ? SKILLS[st.skill].name : st.skill;
            return `+${st.val} do ${sName}`;
          }
          if (st.stat === "training") return "XP umiejętności "+st.val+"%";
          if (st.stat === "maxSkillCap") return `Maksymalny limit poziomu: ${st.val}`;
          const sDef = typeof HIDDEN_STATS_DEF !== "undefined" && HIDDEN_STATS_DEF[st.stat];
          const sLabel = sDef ? sDef.name : st.stat;
          const valSign = parseFloat(st.val) > 0 ? `+${st.val}` : `${st.val}`;
          const unit = sDef ? sDef.unit : "";
          return `${valSign}${unit} ${sLabel}`;
        });
        statsEl.textContent = `Efekty: ${statTexts.join(" | ")}`;
      }

      card.append(top, descEl);
      if (statsEl) card.append(statsEl);
      listEl.appendChild(card);
    });
  }

  modal.style.display = "flex";
  modal.classList.remove("hidden");
}

function hideTraitsModal() {
  const modal = $("traits-modal");
  if (!modal) return;
  modal.style.display = "none";
  modal.classList.add("hidden");
}

function renderRaidStats(box=null) {
  let el = $("raid-stats"); if (el) el.remove();
  el = document.createElement("div"); el.id = "raid-stats";
  el.style.cssText = "margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,.25);font-size:0.9rem;";
  box?.appendChild(el);
  const st = save.raidStats || { raids: 0, kills: 0, extractions: 0 }, lr = save.lastRaid;
  const rb = $("btn-hub-raid"); if (rb) rb.textContent = save.hp < save.maxHp * 0.5 ? "Wyrusz na rajd (niskie HP!)" : "Wyrusz na rajd";
  const db = $("btn-hub-docs"); if (db) { const nd = unseenDocs().length; db.textContent = nd ? `❗ Dokumentacja (${nd} nowe)` : "Dokumentacja"; db.classList.toggle("quest-alert", nd > 0); }
  const qb = $("btn-hub-quests"); if (qb) { const n = QUESTS.filter((q) => save.quests[q.id] === "active" && questReady(q)).length; qb.textContent = n ? `✓ Misje Handlarzy (${n} do oddania)` : "Misje Handlarzy"; qb.classList.toggle("quest-alert", n > 0); }
  if(qb){
    const fresh=QUESTS.filter(q=>q.isMain&&save.questNew?.[q.id]&&getQuestAvailability(q,save)==="available").length;
    if(fresh){qb.textContent+=" · Główne do przyjęcia ("+fresh+")";qb.classList.add("quest-alert")}
    if(QUESTS.some(partial42))mark42(qb);
  }
  el.innerHTML = `<b>Statystyki rajdów:</b> ${st.raids} rajdów · ${st.extractions} ewakuacji · ${st.kills} pokonanych wrogów`
    + (lr ? `<br><small>Ostatni rajd: ${lr.success ? "ewakuacja udana" : "nie przeżyłeś"}, wrogów: ${lr.kills}, XP: ${lr.xp}</small>` : "");
}
function renderStatus(details=null) {
  $("hub-title").textContent = `Schron - ${save.name}`+(deckState().active?"  ✦ "+deckState().active:"");

  // Bezpieczne wartości głodu i pragnienia (domyślnie 100/100, max 100)
  save.hunger = Math.max(0, Math.min(100, save.hunger ?? 100));
  save.thirst = Math.max(0, Math.min(100, save.thirst ?? 100));
  const foodPct = Math.round((save.hunger / 100) * 50); // 0-50% paska
  const waterPct = Math.round((save.thirst / 100) * 50); // 0-50% paska
  const totalCond = Math.round(((save.hunger + save.thirst) / 200) * 100);

  const hpRatio = (save.hp / save.maxHp) * 100;
  const hpColor = hpRatio > 65 ? "#4ade80" : hpRatio > 35 ? "#fbbf24" : "#ef4444";

  const lines = [
    {
      k: "Planeta",
      valHtml: `<span style="color:#38bdf8; font-weight:bold;">${save.planet}</span>`
    },
    {
      k: "Poziom",
      valHtml: `<span style="color:#a855f7; font-weight:bold;">${save.level}</span> <span style="color:#64748b; font-size:0.85rem;">(XP ${save.xp} / ${xpForLevel(save.level)})</span>`
    },
    {
      k: "HP",
      valHtml: `<span style="color:${hpColor}; font-weight:bold;">${save.hp}</span> / <span style="color:#94a3b8;">${save.maxHp}</span>`
    },
    {
      k: "Kondycja",
      isCondition: true,
      totalCond: totalCond,
      hunger: save.hunger,
      thirst: save.thirst,
      foodPct: foodPct,
      waterPct: waterPct
    },
    {
      k: "Kredyty",
      valHtml: `<span style="color:#fbbf24; font-weight:bold;">${save.credits} kr</span>`
    },
    {
      k: "Statek",
      valHtml: `<span style="color:#06b6d4;">${save.kit}</span>`
    },
    {
      k: "Aktywne stacje",
      valHtml: SHIP_MODULES.filter((m) => moduleActive(save, m.id))
        .map((m) => `<span style="color:#38bdf8;">${m.id}</span> <span style="color:#64748b;">(${moduleLevel(save, m.id)})</span>`)
        .join(", ") || `<span style="color:#64748b;">brak</span>`
    },
    {
      k: "Cechy",
      isTraits: true,
      traits: save.traits
    },
    {
      k: "Rajdy / zgony",
      valHtml: `<span style="color:#10b981; font-weight:bold;">${save.raids}</span> / <span style="color:#f87171; font-weight:bold;">${save.deaths}</span>`
    },
  ];

  const box = details||$("hub-status");
  if(!details){
    $("ship27").textContent="TWÓJ STATEK  /  "+gameDateStr();
    const food=Math.round(save.hunger),water=Math.round(save.thirst),avg=(food+water)/2,next=xpForLevel(save.level);
    const meter=(label,value,color,pct,cls="")=>`<div class="${cls}" style="--ink:${color}"><small>${label}</small><strong>${value}</strong>${pct==null?"":`<div class="meter27"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div>`}</div>`;
    box.innerHTML=meter("HP",save.hp+" / "+save.maxHp,hpColor,hpRatio)
      +meter("Kondycja · "+avg.toLocaleString("pl-PL")+"%","Jedzenie "+food+"% · Woda "+water+"%",avg<60?"#ffab84":"#91e1da",avg,"fuel27")
      +meter("Kredyty",save.credits.toLocaleString("pl-PL")+" kr","#ffd375")
      +meter("Poziom",save.level,"#c6acff")
      +meter("XP",save.level===50?"MAX":save.xp+" / "+next,"#aadfff",save.level===50?100:100*save.xp/next);
    box.querySelector(".fuel27").title="Średnia jedzenia i wody. Poniżej 60% tracisz HP w rajdzie.";
    return;
  }
  box.innerHTML = "";

  lines.forEach((item) => {
    const d = document.createElement("div");
    d.className = "stat-line";

    const label = document.createElement("span");
    label.className = "stat-line-label";
    label.textContent = item.k;

    if (item.isCondition) {
      d.style.flexDirection = "column";
      d.style.alignItems = "stretch";
      d.style.padding = "5px 0";

      const topRow = document.createElement("div");
      topRow.style.display = "flex";
      topRow.style.justifyContent = "space-between";
      topRow.style.alignItems = "center";
      topRow.style.width = "100%";

      const valTop = document.createElement("div");
      valTop.className = "stat-line-val";
      valTop.innerHTML = `
        <span style="color:#38bdf8; font-weight:bold;">${item.totalCond}%</span>
        <span style="color:#64748b; font-size:0.82rem; font-weight:normal;">
          (<span style="color:#22c55e;">Jedzenie: ${Math.round(item.hunger * 0.5)}/50%</span>, 
          <span style="color:#0ea5e9;">Picie: ${Math.round(item.thirst * 0.5)}/50%</span>)
        </span>
      `;

      topRow.append(label, valTop);

      // Pasek z gradientem zielono-niebieskim z mini przedziałkiem na środku
      const barContainer = document.createElement("div");
      barContainer.className = "cond-dual-bar";
      barContainer.title = `Kondycja: ${item.totalCond}% | Jedzenie: ${item.hunger}% | Picie: ${item.thirst}%`;

      const foodHalf = document.createElement("div");
      foodHalf.style.width = "50%";
      foodHalf.style.height = "100%";
      foodHalf.style.display = "flex";
      foodHalf.style.justifyContent = "flex-end";
      foodHalf.style.background = "rgba(16, 185, 129, 0.1)";

      const foodSeg = document.createElement("div");
      foodSeg.className = "cond-seg food";
      foodSeg.style.width = `${item.hunger}%`;
      foodHalf.appendChild(foodSeg);

      const divider = document.createElement("div");
      divider.className = "cond-divider";

      const waterHalf = document.createElement("div");
      waterHalf.style.width = "50%";
      waterHalf.style.height = "100%";
      waterHalf.style.display = "flex";
      waterHalf.style.justifyContent = "flex-start";
      waterHalf.style.background = "rgba(14, 165, 233, 0.1)";

      const waterSeg = document.createElement("div");
      waterSeg.className = "cond-seg water";
      waterSeg.style.width = `${item.thirst}%`;
      waterHalf.appendChild(waterSeg);

      barContainer.append(foodHalf, divider, waterHalf);
      d.append(topRow, barContainer);
    } else if (item.isTraits) {
      const val = document.createElement("div");
      val.className = "stat-line-val";
      val.style.display = "flex";
      val.style.alignItems = "center";
      val.style.gap = "6px";
      val.style.flexWrap = "wrap";
      val.style.justifyContent = "flex-end";

      if (item.traits && item.traits.length) {
        const preview = item.traits.slice(0, 2).map((t) => {
          const p = typeof findPerkDef === "function" ? findPerkDef(t) : null;
          const isNeg = p ? (p.points > 0 || p.type === "neg") : false;
          return `<span style="color:${isNeg ? '#f87171' : '#4ade80'};">${t}</span>`;
        }).join(", ");
        const moreCount = item.traits.length > 2 ? ` (+${item.traits.length - 2})` : "";

        const summaryText = document.createElement("span");
        summaryText.innerHTML = `${preview}${moreCount}`;
        summaryText.style.fontSize = "0.85rem";

        const btnEl = document.createElement("button");
        btnEl.className = "trait-chip-btn";
        btnEl.innerHTML = `<span>Szczegóły</span> <span style="font-size:0.7rem;">🔍</span>`;
        btnEl.onclick = (e) => {
          e.preventDefault();
          if(details) $("deck11").close();
          showTraitsModal();
        };

        val.append(summaryText, btnEl);
      } else {
        const noneEl = document.createElement("span");
        noneEl.style.color = "#64748b";
        noneEl.textContent = "brak";
        val.appendChild(noneEl);
      }

      d.append(label, val);
    } else {
      const val = document.createElement("span");
      val.className = "stat-line-val";
      val.innerHTML = item.valHtml;
      d.append(label, val);
    }

    box.appendChild(d);
  });
}

function infoInto(box, sel, buttons) {
  box.innerHTML = "";
  if (!sel) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = "Kliknij przedmiot, aby zobaczyć szczegóły. Przeciągaj, aby przenosić. R obraca. Dwuklik - szybki transfer.";
    box.appendChild(p);
    return;
  }
  const it = ITEMS[sel.inst.id];
  if (!it) return;
  const h = document.createElement("h3");
  h.textContent = `${it.name}${sel.inst.qty > 1 ? ` x${sel.inst.qty}` : ""}`;
  if (it.quest) {
    const qb = document.createElement("span");
    qb.className = "quest-badge-tag";
    qb.textContent = "PRZEDMIOT FABULARNY // QUEST";
    h.appendChild(qb);
  }
  box.appendChild(h);
  itemStats(sel.inst.id).forEach((t) => {
    const p = document.createElement("p");
    p.textContent = t;
    box.appendChild(p);
  });
  const r = document.createElement("div");
  r.className = "btn-row";
  r.style.marginTop = "8px";
  buttons.forEach((b) => r.appendChild(b));
  box.appendChild(r);
}

function renderInvInfo() {
  const sel = getSelected();
  const inLoad = sel && sel.view === loadView;
  const buttons = [];
  if (sel && (sel.view === stashView || sel.view === loadView || sel.view === pocketView)) {
    if(ITEMS[sel.inst.id]?.type==="weapon"){const {id,up}=sel.inst;buttons.push(btn("Inspekcja broni",()=>inspectWeapon(id,up,sel.inst.mods),"sm"));}
    buttons.push(btn("Obróć (R)", () => rotateSelected(), "ghost"));
    buttons.push(btn(inLoad ? "Do magazynu" : "Do zestawu", () => moveBetween(sel.view, inLoad ? stashView : loadView, sel.inst)));
    if (ITEMS[sel.inst.id]?.container) buttons.push(btn("Otwórz kontener", () => openContainer(sel.view, sel.inst), "primary-btn"));
    // Usuwanie: sama ikona śmietnika (tylko w schronie, w raidzie zostaje „Wyrzuć”)
    const trash = btn("", () => deleteSelected(sel), "ghost");
    trash.innerHTML = TRASH_ICON;
    trash.title = "Usuń przedmiot";
    trash.setAttribute("aria-label", "Usuń przedmiot");
    trash.classList.add("trash-btn");
    buttons.push(trash);

    if (sel.inst.id === "hash_codes") {
      buttons.push(btn("Zaimplementuj kody", () => startHashMinigame(sel.view, sel.inst), "primary-btn"));
    }

    const it = ITEMS[sel.inst.id];
    if (it) {
      // Sloty pancerza i broni
      if (it.type === "armor") {
        buttons.push(btn("Załóż Pancerz", () => {
          const ok = equipItem(save, sel.inst.id, "armor", sel.view.cont, sel.inst);
          if (ok) persist();
          else say("Nie można założyć pancerza.", "warn");
        }, "primary-btn"));
      } else if (it.type === "weapon" && it.ammo) {
        buttons.push(btn("Wyposaż: Palna 1", () => {
          const ok = equipItem(save, sel.inst.id, "ranged", sel.view.cont, sel.inst);
          if (ok) persist();
          else say("Nie można wyposażyć broni.", "warn");
        }, "primary-btn"));
        if (typeof hasHolster === "function" && hasHolster(save)) {
          buttons.push(btn("Wyposaż: Palna 2", () => {
            const ok = equipItem(save, sel.inst.id, "ranged2", sel.view.cont, sel.inst);
            if (ok) persist();
            else say("Nie można wyposażyć drugiej broni.", "warn");
          }, "ghost"));
        }
      } else if (it.type === "weapon" && !it.ammo) {
        buttons.push(btn("Wyposaż: Broń Biała", () => {
          const ok = equipItem(save, sel.inst.id, "melee", sel.view.cont, sel.inst);
          if (ok) persist();
          else say("Nie można wyposażyć broni białej.", "warn");
        }, "primary-btn"));
      }

      // Medykamenty i pożywienie
      const isMedicalOrUsable = it.heal || it.cures || it.buff || it.hunger || it.thirst || it.type === "medical" || ["ration", "bandage", "hemostatic", "bruise_ointment", "splint", "stim_bleedstop", "saturn_cola", "medkit", "morphine", "decontam_kit"].includes(sel.inst.id);
      if (isMedicalOrUsable) {
        buttons.push(btn(it.heal || it.cures || it.type === "medical" ? "Użyj (Leczenie)" : "Użyj", () => useMedicalInHideout(sel.inst, sel.view), "primary-btn"));
      }
      if (it.type === "helmet") {
        buttons.push(btn("Załóż hełm", () => {
          if (equipItem(save, sel.inst.id, "helmet", sel.view.cont, sel.inst)) {
            persist();
            mountContainers();
            renderAll();
          } else say("Nie można założyć hełmu (slot zajęty albo brak miejsca na stary).", "warn");
        }, "primary-btn"));
      }
      // Plecak: zakładany w slocie Plecak, zmienia rozmiar zestawu na rajd
      if (it.type === "backpack") {
        buttons.push(btn("Załóż plecak", () => {
          if (equipItem(save, sel.inst.id, "backpack", sel.view.cont, sel.inst)) {
            persist();
            mountContainers();
            renderAll();
          } else say("Nie można założyć plecaka (slot zajęty albo brak miejsca na stary).", "warn");
        }, "primary-btn"));
      }
      // Skrzynia z amunicją i dokumentacja umiejętności też otwierają się w schronie
      if (it.unpackAmmo || it.skillDoc) {
        buttons.push(btn(it.unpackAmmo ? "Otwórz skrzynię" : "Przeczytaj dokumentację", () => useMedicalInHideout(sel.inst, sel.view), "primary-btn"));
      }
    }
  }
  infoInto($("inv-info"), sel, buttons);
}

function useMedicalInHideout(inst, view) {
  const itemId = inst.id;
  const it = ITEMS[itemId];
  if (!it) return;

  let used = false;
  let logText = "";

  // 1. Uleczenie efektów ciała / podanie stymulanta
  if (typeof cureBodyEffect === "function") {
    const cureMsg = cureBodyEffect(save, itemId);
    if (cureMsg) {
      used = true;
      logText += cureMsg + ". ";
    }
  }

  // 2. Leczenie HP postaci
  if (it.heal && save.hp < save.maxHp) {
    const healVal = Math.ceil(it.heal * playerStats(save).healMult);
    save.hp = Math.min(save.maxHp, save.hp + healVal);
    used = true;
    logText += `Przywrócono +${healVal} HP (Stan: ${save.hp}/${save.maxHp}). `;
  }

  // 2a. Skrzynia z amunicją: rozpakowanie do magazynu
  if (it.unpackAmmo) {
    const drops = unpackAmmoCrate();
    drops.forEach((d) => addToContainer(save.stash, d.id, d.qty));
    used = true;
    logText += `Rozpakowano: ${drops.map((d) => `${ITEMS[d.id].name} x${d.qty}`).join(", ")}. `;
  }

  // 2b. Dokumentacja umiejętności: +poziomy losowej umiejętności
  if (it.skillDoc) {
    const sid = applySkillDoc(save, it.skillDoc);
    if (sid) {
      used = true;
      logText += `+${it.skillDoc} poziomy w umiejętności „${(SKILLS[sid] || {}).name || sid}”. `;
    } else {
      logText += "Nie ma już umiejętności do rozwinięcia. ";
    }
  }

  // 3. Pożywienie i picie: uzupełnia wskaźnik (0–100), tylko gdy jest poniżej 100
  if (it.hunger && save.hunger < 100) {
    const gain=Math.min(100-save.hunger,Math.round(it.hunger*(1+.03*(save.skills?.metabolizm?.level||0))));save.hunger+=gain;
    used = true;
    logText += `Głód +${gain}%. `;
  }
  if (it.thirst && save.thirst < 100) {
    const gain=Math.min(100-save.thirst,Math.round(it.thirst*(1+.03*(save.skills?.metabolizm?.level||0))));save.thirst+=gain;
    used = true;
    logText += `Pragnienie +${gain}%. `;
  }

  if (used) {
    if(it.heal||it.cures)grantSkillXp(save,"medycyna",15);
    if(it.hunger||it.thirst)grantSkillXp(save,"metabolizm",12);
    consumeInst(view.cont, inst, 1);
    say(logText || `Użyto: ${it.name}.`, "hit");
    edgeGlow("heal");
    persist();
  } else {
    say(`Brak potrzeby użycia ${it.name} (postać jest w pełni zdrowa).`, "warn");
  }
}

function renderSellInfo() {
  const current=getSelected(), sel=current?.view===sellView?current:null;
  const buttons = [];
  if (sel) {




      const it = ITEMS[sel.inst.id];
      if (it.quest || it.container) buttons.push(btn("Nie na sprzedaż", () => {}, "ghost", true));
      else {
        buttons.push(btn(`Sprzedaj 1 (${sellPrice(sel.inst.id)} kr) [X]`, () => sell(sel.inst, 1)));
        if (sel.inst.qty > 1) buttons.push(btn(`Cały stos (${quote23(sel.inst.id,sel.inst.qty)} kr) [Shift+X]`, () => sell(sel.inst, sel.inst.qty), "ghost"));
      }

  }
  if(!sel){$("sell-info").textContent="Wybierz przedmiot. X sprzedaje sztukę, Shift+X cały stos.";return;}
  infoInto($("sell-info"), sel, buttons);
}

// === SEKCJA: // === SEKCJA: HANDLARZE (ZALEŻNI OD KOMUNIKACJI & EKWIPUNEK GRID) ===
function availableTraders() {
  const commLvl = moduleLevel(save, "Komunikacja");
  return TRADERS.filter((t) => !traderGateReason(t.id));
}

// === SEKCJA: DRZEWO HANDLARZY ===
// Wymagania odblokowania handlarza (każdy poza Borysem i Lucią Wolfstein ma inny warunek):
//   tutorial (samouczek), kills (łączna liczba zabitych), skill+lvl (umiejętność), lvl (poziom postaci),
//   comm (poziom Komunikacji), kill (pokonany boss z zapisu save.kills)
const TRADER_TREE = [
  { id: "trader1", tutorial: true, short: "Lekarka i epidemiolożka. Leki, bandaże, próbki biologiczne." },
  { id: "trader2", kills: 5, short: "Rusznikarz. Broń, amunicja i modyfikacje taktyczne." },
  { id: "trader3", comm: 1, short: "Odzysk podzespołów instalacji podtrzymywania życia." },
  { id: "trader4", lvl: 8, short: "Pancerze i sprzęt ochronny wolnych kolonii." },
  { id: "trader5", lvl: 4, skill: "przeszukiwanie", skillLvl: 3, short: "Haker. Czarne skrzynki, chipy taktyczne i szyfry." },
  { id: "trader6", lvl: 6, kills: 20, short: "Dowódca straży. Zleca czyszczenie stref i polowania." },
  { id: "trader7", lvl: 8, skill: "inzynieria", skillLvl: 4, short: "Geolog głębinowy. Ruda, Xenonit, Hel-3, Rękawica." },
  { id: "trader8", lvl: 12, kill: "archive_mother", short: "Czarny rynek. Odkupuje ultra-rzadkie kosztowności." },
];

function traderGateReason(id) {
  const node = TRADER_TREE.find((n) => n.id === id);
  if (!node) return null;
  if (node.tutorial && !save.tutorialDone) return "Ukończ samouczek";
  if (node.kill && !(save.kills && save.kills[node.kill])) return "Po Archiwum: pokonaj Matkę Archiwum";
  if (node.lvl && (save.level || 1) < node.lvl) return "Poziom postaci " + node.lvl;
  if (node.comm != null && moduleLevel(save, "Komunikacja") < node.comm) return "Komunikacja poz. " + node.comm;
  if (node.kills && (save.totalKills || 0) < node.kills) {
    return `Pokonaj łącznie ${node.kills} przeciwników (${save.totalKills || 0}/${node.kills})`;
  }
  if (node.skill) {
    const cur = (save.skills && save.skills[node.skill] && save.skills[node.skill].level) || 0;
    if (cur < node.skillLvl) {
      const nm = (SKILLS[node.skill] && SKILLS[node.skill].name) || node.skill;
      return `Umiejętność ${nm} poz. ${node.skillLvl}`;
    }
  }
  return null;
}

// Otwiera drzewko handlarzy na ekranie hub-trader-tree; from = ekran, do którego wracamy
function openTraderTree(from) {
  window.traderTreeFrom = from || "hub-trader";
  showScreen("hub-trader-tree");
  showTraderTree($("trader-tree-wrap"), () => goTo(window.traderTreeFrom), "Wróć");
}

// Układ drzewka: każdy handlarz ma rodzica (warunek wstępny), linie idą od rodzica do dziecka
const TRADER_LAYOUT = {
  trader1: { x: 320, y: 55, parent: null },
  trader2: { x: 480, y: 165, parent: "trader1" },
  trader3: { x: 160, y: 165, parent: "trader1" },
  trader4: { x: 80, y: 280, parent: "trader3" },
  trader5: { x: 240, y: 280, parent: "trader3" },
  trader6: { x: 480, y: 280, parent: "trader2" },
  trader7: { x: 80, y: 395, parent: "trader4" },
  trader8: { x: 480, y: 395, parent: "trader6" },
};

function showTraderTree(wrap, backFn, backLabel) {
  const W = 150;
  const H = 58;
  const edges = TRADER_TREE.filter((n) => TRADER_LAYOUT[n.id] && TRADER_LAYOUT[n.id].parent)
    .map((n) => {
      const c = TRADER_LAYOUT[n.id];
      const p = TRADER_LAYOUT[c.parent];
      const lit = !traderGateReason(n.id) && !traderGateReason(c.parent);
      const y1 = p.y + H / 2;
      const y2 = c.y - H / 2;
      const my = (y1 + y2) / 2;
      return `<path class="tt-edge ${lit ? "lit" : ""}" d="M ${p.x} ${y1} C ${p.x} ${my}, ${c.x} ${my}, ${c.x} ${y2}"/>`;
    })
    .join("");
  const nodes = TRADER_TREE.map((n) => {
    const L = TRADER_LAYOUT[n.id];
    if (!L) return "";
    const tr = TRADERS.find((t) => t.id === n.id) || { name: n.id, color: "#38bdf8" };
    const lock = traderGateReason(n.id);
    const tier = getTraderTier(save, n.id);
    const short = tr.name.split(" - ")[0];
    const status = lock ? "🔒 zablokowany" : `Tier ${tier} · dostępny` + (QUESTS.some(q=>q.traderId===n.id&&partial42(q))?"  !":"");
    return `<g class="tt-node ${lock ? "locked" : "open"}" data-trader-node="${n.id}" tabindex="0" transform="translate(${L.x - W / 2},${L.y - H / 2})">
      <rect width="${W}" height="${H}" rx="6" style="stroke:${tr.color}"/>
      <text x="${W / 2}" y="22" text-anchor="middle" class="tt-name">${short}</text>
      <text x="${W / 2}" y="41" text-anchor="middle" class="tt-status">${status}</text></g>`;
  }).join("");
  const body = `<div class="tt-tree">
      <svg class="tt-svg" viewBox="0 0 640 450" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Drzewko handlarzy">
        ${edges}${nodes}
      </svg>
    </div>
    <div class="hint" style="text-align:center;">Linie prowadzą od warunku do handlarza. Kliknij węzeł, by zobaczyć, co trzeba zrobić.</div>`;
  rmapSetView(wrap, {
    title: "Drzewo Handlarzy",
    back: { label: backLabel || "Wróć", fn: backFn || (() => goTo("hub-trader")) },
    body,
    detail: "<p>Kliknij handlarza na drzewie.</p>",
  });
  wrap.querySelectorAll("[data-trader-node]").forEach((el) =>
    el.addEventListener("click", () => traderDetail(wrap, el.dataset.traderNode))
  );
}

function traderDetail(wrap, id) {
  const det = document.getElementById("rmap-detail");
  if (!det) return;
  const n = TRADER_TREE.find((x) => x.id === id);
  const tr = TRADERS.find((t) => t.id === id) || { name: id };
  const lock = traderGateReason(id);
  const tier = getTraderTier(save, id);
  const rep = (save.traderRep && save.traderRep[id]) || 0;
  const qs = QUESTS.filter((q) => q.traderId === id && !q.isMain);
  const countT = (t) => qs.filter((q) => q.tier === t).length;
  const finalT = (t) => qs.find((q) => q.tier === t && q.phase === "final");

  det.innerHTML = "";
  const h = document.createElement("h3");
  h.textContent = tr.name;
  const p = document.createElement("p");
  p.textContent = n ? n.short : "";
  const stat = document.createElement("p");
  stat.className = "hint";
  stat.textContent = lock ? `Stan: zablokowany. ${lock}.` : `Stan: dostępny. Tier ${tier}, reputacja ${rep}.`;
  const ul = document.createElement("ul");
  const add = (t) => {
    const li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  };
  if(tier<3)add("Do kolejnego poziomu brakuje "+Math.max(0,traderTierThreshold(id,tier+1)-rep)+" pkt reputacji.");
  for(const m of Object.values(MAPS))if(m.unlock?.trader===id){
    add(m.name+" · Tier "+m.unlock.tier+(m.viaTransit?" · przejście z kopalni":"")+(m.unlock.code?" · wymagany kod dokumentacji":""));
  }
  add("Pierwsze dwie misje główne dają po 105 pkt reputacji.");
  for(let n=0;n<3;n++)add(`Poziom ${n+1} · ${traderTierThreshold(id,n+1)} rep. · ${countT(n)} pobocznych · ${finalT(n)?.title||""}`);
  if (tier >= 3) add("Najwyższy poziom zaufania (Tier 3) osiągnięty.");
  det.append(h, p, stat, ul);
}

const TPC_PIN = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px;margin-right:4px;"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
function openTraderProfile() {
  $("trader-profile-modal").classList.add("open");
}
function closeTraderProfile() {
  const m = $("trader-profile-modal");
  if (m) m.classList.remove("open");
}
// Okno profilu handlarza (osobne, otwierane po kliknięciu; zawartość odświeżana przy każdym renderze)
function renderTraderProfile(tr, tLvl) {
  let m = $("trader-profile-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "trader-profile-modal";
    m.innerHTML = `<div class="tpm-box" role="dialog" aria-modal="true"><button class="tpm-close" type="button" aria-label="Zamknij">✕</button><div id="tpm-body"></div></div>`;
    m.addEventListener("click", (e) => { if (e.target === m) closeTraderProfile(); });
    m.querySelector(".tpm-close").onclick = closeTraderProfile;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTraderProfile(); });
    document.body.appendChild(m);
  }
  const body = $("tpm-body");
  const parts = (tr.name || "").split(" - ");
  const shortName = parts[0];
  const role = parts[1] || "";
  const initials = shortName.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const col = tr.color || "#38bdf8";
  const commLvl = moduleLevel(save, "Komunikacja");
  const discountText = commLvl >= 3 ? " [Czarne Łącze: -10% zniżki na zakupy!]" : "";
  const repVal = save.traderRep ? save.traderRep[tr.id] || 0 : 0;
  const nextTarget = traderTierThreshold(tr.id, tLvl + 1);
  const pct = tLvl < 3 && nextTarget ? Math.min(100, Math.round((repVal / nextTarget) * 100)) : 100;
  const mPct = Math.round(marketMult(tr.id) * 100 - 100);
  const lockedTraders = TRADERS.filter((t) => traderGateReason(t.id));
  body.innerHTML = `
    <div class="tpm-head" style="--tc:${col}">
      ${deckPortrait(tr.id)}
      <div>
        <div class="tpm-name">${shortName}</div>
        <div class="tpm-role">${role}</div>
      </div>
    </div>
    <div class="tpm-plate">${TPC_PIN}<span>${tr.location || "lokalizacja nieznana"}</span></div>
    <p class="tpm-desc">${tr.desc}${discountText}</p>
    <div class="tpm-stats">
      <div><span>Poziom</span><b>TIER ${tLvl}</b></div>
      <div><span>Reputacja</span><b>${repVal}${tLvl < 3 ? ` / ${nextTarget}` : " (MAX)"}</b></div>
      <div><span>Rynek dziś</span><b>${mPct >= 0 ? "+" : ""}${mPct}%</b></div>
    </div>
    ${tLvl < 3 ? `<div class="tpm-bar"><i style="width:${pct}%;background:${col}"></i></div><div class="tpm-hint">Do Tier ${tLvl + 1}: ${Math.max(0, nextTarget - repVal)} pkt</div>` : ""}
    <div class="tpm-actions"></div>
    ${lockedTraders.length ? `<div class="tpm-locked"><span>Zablokowani:</span> ${lockedTraders.map((t) => `${t.name.split(" - ")[0]} (${traderGateReason(t.id)})`).join("; ")}</div>` : ""}
    <div class="tpm-clinic"></div>`;
  const act = body.querySelector(".tpm-actions");
  act.appendChild(btn("Połącz się", () => { closeTraderProfile(); connectTrader(tr); }, "ghost"));
  act.appendChild(btn("Odtwórz ostatni dialog", () => { closeTraderProfile(); replayLastDialogue(tr); }, "ghost", !lastDialogOf(tr.id)));
  if (tr.id === "trader1") renderClinic(body.querySelector(".tpm-clinic"));
  else body.querySelector(".tpm-clinic").remove();
}

function modGate52(){
 return getTraderTier(save,"trader2")<1?"Karras · Tier 1":null;
}
function upgradeGate52(){
 return save.level<10?"Ulepszanie od poziomu 10":null;
}
function offerGate52(id){
 const stock=trader().stock;
 const tier=Array.isArray(stock)?0:Math.min(...Object.keys(stock).filter(k=>stock[k]?.includes(id)).map(Number));
 return [tier>getTraderTier(save,curTrader)?"Tier "+tier:"",shopLevel50(id)>save.level?"Poziom "+shopLevel50(id):""].filter(Boolean).join(" · ");
}
function renderTrader() {
  const list = availableTraders();

  if (!list.find((t) => t.id === curTrader)) curTrader = list[0]?.id;
  const tr = list.length?trader():null;

  const tabs = $("trader-tabs");
  tabs.innerHTML = "";
  TRADERS.forEach((t) => {
    const isCur = t.id === curTrader;
    const tLvl = typeof getTraderTier === "function" ? getTraderTier(save, t.id) : 0;
    const b = document.createElement("button");
    b.textContent=t.name.split(" - ")[0].replace(/^(Kwatermistrz|Sierżant|Inżynier|Kapitan|Szturmowiec|Profesor) /,"");b.title=t.name+" · Tier "+tLvl;
    b.className = `sm ${isCur ? "" : "ghost"}`;
    b.style.borderColor = t.color || "#38bdf8";
    if (isCur) {
      b.style.background = t.color || "#38bdf8";
      b.style.color = "#000";
      b.style.fontWeight = "bold";
    } else {
      b.style.color = t.color || "#38bdf8";
    }
    const gate=traderGateReason(t.id);
    if(gate){
      b.disabled=true;b.classList.add("locked52");b.title=t.name+" · "+gate;
      b.textContent="🔒 "+b.textContent;
      const hint=document.createElement("small");hint.textContent=gate;b.append(hint);
    }else if(QUESTS.some(q=>q.traderId===t.id&&partial42(q)))mark42(b);
    b.onclick = () => selectTrader(t.id);
    tabs.appendChild(b);
  });
  if(!tr){$("trader-desc").textContent="Spełnij wymagania kontaktu.";return}

  const commLvl = moduleLevel(save, "Komunikacja");
  const discountText = commLvl >= 3 ? " [Czarne Łącze: -10% zniżki na zakupy!]" : "";
  const tLvl = typeof getTraderTier === "function" ? getTraderTier(save, tr.id) : 0;
  renderTraderProfile(tr, tLvl);
  const descEl = $("trader-desc");
  const parts = (tr.name || "").split(" - ");
  const shortName = parts[0];
  const role = parts[1] || "";
  const initials = shortName.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const col = tr.color || "#38bdf8";
  descEl.removeAttribute("style");
  descEl.innerHTML = `
    <div class="tpc-card" style="--tc:${col}">
      ${booth23(tr.id)}
      <div class="tpc-meta">
        <div class="tpc-name">${shortName}</div>
        <div class="tpc-role">${role}</div>
        <div class="wanted23">${demandLeft23()?"Skup +50%":"Limit premii wyczerpany"} · ${ITEMS[demand23()].name} · ${quote23(demand23(),1)} kr/szt. · pozostało ${demandLeft23()}/6 · zmiana ${save.raids%2?"po rajdzie":"po 2 rajdach"}</div>
        <div class="tpc-loc">${TPC_PIN}${tr.location || "lokalizacja nieznana"}</div>
      </div>
      <button class="tpc-open" id="tpc-open" type="button">Profil</button>
    </div>`;
  $("tpc-open").onclick = () => openTraderProfile();
  $("trader-credits").textContent = `Kredyty: ${save.credits} kr`;



  let currentStock = [];
  if (Array.isArray(tr.stock)) {
    currentStock = tr.stock;
  } else if (typeof tr.stock === "object") {
    for (let i = 0; i <= tLvl; i++) {
      if (tr.stock[i]) currentStock.push(...tr.stock[i]);
    }
  }
















  // Renderuj zlecenia tego konkretnego handlarza w oknie handlu
  renderTraderQuestsInShop(tr);
  renderBarter(tr, tLvl);
  renderTraderPriceList(currentStock);
}

let shop17={};
let traderOnlyAffordable = false;
function toggleAffordable(v) { traderOnlyAffordable = !!v; renderTrader(); }
let traderSort = "price-asc";
let traderSearch = "";
let lastTraderStock = [];
function renderTraderPriceList(stock) {
  if(shop17.seller!==curTrader){shop17={seller:curTrader,kind:"all",qty:{}};traderSearch=""}
  lastTraderStock = stock;
  const box = $("stock17");




  // Szkielet (nagłówek z filtrami + tabela) budujemy raz, żeby wpisywanie w szukajkę nie traciło fokusu
  if (!$("trader-pl-body")) {
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">`
      + `<b id="trader-pl-title"></b>`
      + `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">`
      + `<select id="shop-kind" aria-label="Kategoria"><option value="all">Wszystko</option><option value="weapon">Broń</option><option value="ammo">Amunicja</option><option value="wear">Wyposażenie</option><option value="medical">Leczenie</option><option value="food">Prowiant</option><option value="electronics">Elektronika</option><option value="quest">Fabularne</option><option value="other">Pozostałe</option></select><input id="trader-search" type="search" placeholder="Szukaj…  /" style="width:130px;font-size:0.85rem;">`
      + `<select id="trader-sort" style="font-size:0.85rem;"><option value="price-asc">Cena ↑</option><option value="price-desc">Cena ↓</option><option value="name">Nazwa A–Z</option></select>`
      + `<label style="font-size:0.85rem;cursor:pointer;"><input type="checkbox" id="trader-affordable-chk"> tylko na co mnie stać</label></div></div>`
      + `<div id="trader-pl-body"></div>`;
    $("trader-search").oninput = (e) => { traderSearch = e.target.value; fillTraderPriceRows(); };
    $("trader-sort").onchange = (e) => { traderSort = e.target.value; fillTraderPriceRows(); };
  }
  $("shop-kind").value=shop17.kind;
  $("shop-kind").onchange=e=>{shop17.kind=e.target.value;fillTraderPriceRows()};

  const chk = $("trader-affordable-chk");
  chk.checked = traderOnlyAffordable;
  chk.onchange = () => toggleAffordable(chk.checked);
  $("trader-sort").value = traderSort;
  if ($("trader-search").value !== traderSearch) $("trader-search").value = traderSearch;
  fillTraderPriceRows();
}
function fillTraderPriceRows() {
  const stock = lastTraderStock;
  const body = $("trader-pl-body");
  if (!body) return;
  const uniq = [...new Set([...stock,...Object.values(trader().stock).flat()])].filter((id) => ITEMS[id]);
  $("trader-pl-title").textContent = `Oferta (${uniq.length})`;
  const q = traderSearch.trim().toLowerCase();
  let rows = uniq.filter(id=>{
    const k=shopCategory24(id);
    return shop17.kind==="all"||shop17.kind===k;
  }).map((id) => {
    const price = buyPrice(id), ok = save.credits >= price;
    return { id, name: ITEMS[id].name, price, ok, have: countItem(save.stash, id) + countItem(save.loadout, id) };
  }).filter((r) => (!traderOnlyAffordable || r.ok) && (!q || r.name.toLowerCase().includes(q)));
  if (traderSort === "price-desc") rows.sort((a, b) => b.price - a.price);
  else if (traderSort === "name") rows.sort((a, b) => a.name.localeCompare(b.name, "pl"));
  else rows.sort((a, b) => a.price - b.price);
  $("trader-pl-title").textContent="Oferta · "+rows.length+" / "+uniq.length;
  const expanded=new Set(Array.from(body.querySelectorAll(".offer17 details[open]"),d=>d.closest(".offer17").dataset.id));
  const offerTop=body.scrollTop;
  body.innerHTML = rows.map(({id,name,price,have})=>{
    const weapon=ITEMS[id].type==="weapon";
    const icon=ITEM_ICONS[id]||name.slice(0,2);
    return `<article class="offer17" data-id="${id}" data-kind="${shopCategory24(id)}">
      <div class="art17" aria-hidden="true">${icon}</div>
      <div><strong>${name}</strong><div class="unit17">${shopCategoryLabel24(id)} · ${price} kr / szt. · Masz ${have}</div>
      ${weapon?'<button class="sm ghost" data-inspect>Inspekcja</button>':''}</div>
      <div class="pay17">
        <button aria-label="Zmniejsz ilość" data-less>−</button>
        <input aria-label="Ilość – ${name}" type="number" step="1" min="1" value="${shop17.qty[id]||1}">
        <button aria-label="Zwiększ ilość" data-more>+</button>
        <button data-buy></button>
      </div>
      <details ${expanded.has(id)?"open":""}><summary>Parametry</summary>${itemStats(id).join("<br>")}</details>
    </article>`;
  }).join("")||"Brak ofert dla tych filtrów.";
  if(offerTop)body.scrollTop=offerTop;
  body.querySelectorAll(".offer17").forEach(row=>{
    const id=row.dataset.id, price=buyPrice(id);
    const get=s=>row.querySelector(s), field=get("input"), buy=get("[data-buy]");
    const less=get("[data-less]"), more=get("[data-more]");
    field.max=Math.min(999,Math.floor(save.credits/price));
    function update(){
      const n=Number(field.value), valid=Number.isInteger(n)&&n>=1&&n<=999;
      if(valid) shop17.qty[id]=n;
      less.disabled=n<=1;
      more.disabled=n>=Number(field.max);
      buy.disabled=true;buy.title="";
      const gate=offerGate52(id);
      if(gate){row.classList.add("locked52");row.title=buy.textContent=gate;field.disabled=less.disabled=more.disabled=true;}
      else if(!valid) buy.textContent="Wpisz 1–999";
      else if(n*price>save.credits) buy.textContent="Brak "+(n*price-save.credits)+" kr";
      else if(!fitsShop17(id,n)) buy.textContent="Brak miejsca";
      else {buy.disabled=false;buy.textContent="Kup · "+n*price+" kr";buy.title="Po zakupie zostanie "+(save.credits-n*price)+" kr"}
    }
    field.oninput=update;
    less.onclick=()=>{field.value=Math.max(1,Math.floor(+field.value)-1);update()};
    more.onclick=()=>{field.value=Math.max(1,Math.floor(+field.value)+1);update()};
    buy.onclick=()=>{update();if(!buy.disabled)buyFromTrader({id},Number(field.value))};
    if(get("[data-inspect]")) get("[data-inspect]").onclick=()=>inspectWeapon(id,null,{});
    update();
  });
}
function fitsShop17(id,n){
  const copy={...save.stash,items:save.stash.items.map(it=>({...it}))};
  return addToContainer(copy,id,n)===0;
}









// Wymiana (barter): oferty tradera na karty dostępu, płatne rzadkimi przedmiotami z magazynu/zestawu.
function renderBarter(tr, tLvl) {
  const host = $("stock17") && $("stock17").parentElement;
  if (!host) return;
  host.querySelectorAll(".barter-box").forEach((el) => el.remove());
  const offers = (tr.barter || []).filter((o) => tLvl >= o.tier);
  if (!offers.length) return;
  const box = document.createElement("div");
  box.className = "barter-box";
  box.style.marginTop = "10px";
  box.innerHTML = '<div style="color:#a78bfa; font-size:0.8rem; margin-bottom:4px;">WYMIANA (karta dostępu za rzadkie przedmioty)</div>';
  (tr.barter || []).forEach((o, idx) => {
    if (tLvl < o.tier) return;
    const cost = o.cost.map(([id, q]) => `${q}x ${ITEMS[id]?.name || id}`).join(", ");
    const can = o.cost.every(([id, q]) => countItem(save.stash, id) + countItem(save.loadout, id) >= q);
    const b = document.createElement("button");
    b.className = "sm";
    b.disabled = !can;
    b.textContent = `${ITEMS[o.give]?.name || o.give} za: ${cost}`;
    b.title = can ? "Wymień" : "Brakuje przedmiotów do wymiany";
    b.onclick = () => barterTrade(tr.id, idx);
    box.appendChild(b);
  });
  host.appendChild(box);
}

function barterTrade(trId, idx) {
  const tr = TRADERS.find((t) => t.id === trId);
  const o = tr && tr.barter && tr.barter[idx];
  if (!o) return;
  if (typeof getTraderTier === "function" && getTraderTier(save, trId) < o.tier) return say("Ta oferta jest jeszcze zablokowana.", "warn");
  if (!o.cost.every(([id, q]) => countItem(save.stash, id) + countItem(save.loadout, id) >= q)) return say("Brakuje przedmiotów do wymiany.", "warn");
  o.cost.forEach(([id, q]) => {
    const fromStash = Math.min(q, countItem(save.stash, id));
    if (fromStash) removeById(save.stash, id, fromStash);
    if (q - fromStash) removeById(save.loadout, id, q - fromStash);
  });
  addToContainer(save.stash, o.give, 1);
  say(`Wymieniono na: ${ITEMS[o.give]?.name || o.give}.`, "hit");
  persist();
  renderTrader();
}

let traderOffers40=false;
function renderTraderQuestsInShop(tr) {
  // Panel i dziennik korzystają z tych samych warunków dostępności.
  const box = document.querySelector("#hub-trader .trader-quests-list");
  const title = $("trader-quests-title");
  if (!box || !title) return;

  const tLvl = typeof getTraderTier === "function" ? getTraderTier(save, tr.id) : 0;
  title.textContent = `[ZLECENIA HANDLARZA: ${tr.name} // TIER ${tLvl}]`;
  title.style.color = tr.color || "#38bdf8";
  box.innerHTML = "";

  save.quests = save.quests || {};


  const topRow = document.createElement("div");
  topRow.className = "btn-row";
  topRow.style.marginBottom = "8px";
  const offers=btn("Gotowe do przyjęcia",()=>{
    traderOffers40=!traderOffers40;
    renderTraderQuestsInShop(tr);
  },traderOffers40?"sm":"sm ghost");
  offers.setAttribute("aria-pressed",String(traderOffers40));
  topRow.appendChild(offers);
  if(!traderOffers40)topRow.appendChild(makeCompletedToggle());
  box.appendChild(topRow);

  const visibleQuests = QUESTS.filter((q) => q.traderId === tr.id).filter((q) => {
    const st = save.quests[q.id] || "available";
    if(traderOffers40)return getQuestAvailability(q,save)==="available";
    if (st === "completed") return showCompletedQuests;
    return st === "active" || getQuestAvailability(q,save)==="available";
  });

  if (!visibleQuests.length) {
    box.insertAdjacentHTML("beforeend", `<p class="hint">Brak zleceń dla tego widoku (Tier ${tLvl}).</p>`);
    return;
  }

  board26(box,visibleQuests);
}

// Sortowanie magazynu: układa przedmioty od największych, po typie; łączy stacki.
// Szybkie wyposażenie: zakłada losowy sprzęt do pustych slotów, a do zestawu na rajd dokłada
// 3 losowe przedmioty leczące, 1 rację i 2 stosy amunicji do wybranej (lub założonej) broni palnej.
// Braki są uzupełniane tym, co jest dostępne.
function quickGear() {
  if (!save) return;
  const stash = save.stash;
  const eq = (save.equipped = save.equipped || {});
  const done = [];
  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Przenosi 1 sztukę z magazynu do zestawu; gdy zestaw nie ma miejsca, zostaje w magazynie
  const moveOneToLoadout = (id) => {
    if (countItem(stash, id) < 1) return false;
    if (ITEMS[id]?.type === "weapon") return moveStoredWeapon(id);
    removeById(stash, id, 1);
    if (addToContainer(save.loadout, id, 1) > 0) {
      addToContainer(stash, id, 1);
      return false;
    }
    return true;
  };

  // Wszystkie przedmioty w magazynie, także w kontenerach (Weapon Case, Medicine Case itd.), z kontenerem źródłowym
  const flat = [];
  const walk = (c) => c.items.forEach((o) => {
    if (!o.inner) flat.push({ inst: o, cont: c });
    else walk(o.inner);
  });
  walk(stash);
  // Sprzęt do założenia może leżeć także w zestawie na rajd
  const flatEquip = flat.slice();
  const walkLoad = (c) => c.items.forEach((o) => {
    if (!o.inner) flatEquip.push({ inst: o, cont: c });
    else walkLoad(o.inner);
  });
  walkLoad(save.loadout);

  // 1) Losowe wyposażenie do pustych slotów (bez podmieniania założonych przedmiotów)
  const slotDefs = [
    { slot: "armor", label: "Pancerz", ok: (it) => it.type === "armor" },
    { slot: "helmet", label: "Hełm", ok: (it) => it.type === "helmet" },
    { slot: "backpack", label: "Plecak", ok: (it) => it.type === "backpack" },
    { slot: "ranged", label: "Broń palna 1", ok: (it) => it.type === "weapon" && !!it.ammo },
    { slot: "melee", label: "Broń biała", ok: (it) => it.type === "weapon" && !it.ammo },
  ];
  slotDefs.forEach(({ slot, label, ok }) => {
    if (eq[slot]) return;
    const cands = flatEquip.filter((e) => ITEMS[e.inst.id] && !ITEMS[e.inst.id].quest && ok(ITEMS[e.inst.id]));
    if (!cands.length) return;
    const pick = pickRandom(cands);
    if (equipItem(save, pick.inst.id, slot, pick.cont, pick.inst)) done.push(`${label}: ${ITEMS[pick.inst.id].name}`);
  });

  // 2) Do zestawu na rajd: 3 losowe przedmioty leczące (po 1 sztuce każdego)
  const healIds = shuffle(
    [...new Set(flat.filter((e) => ITEMS[e.inst.id] && !ITEMS[e.inst.id].quest && ITEMS[e.inst.id].type === "consumable" && ITEMS[e.inst.id].heal > 0).map((e) => e.inst.id))]
  ).slice(0, 3);
  const healGot = healIds.filter((id) => moveOneToLoadout(id)).map((id) => ITEMS[id].name);
  if (healGot.length) done.push(`Leczenie: ${healGot.join(", ")}`);

  // 3) Jedna racja żywnościowa
  if (moveOneToLoadout("ration")) done.push("Racja żywnościowa x1");

  // 4) Amunicja do wybranej broni palnej: 2 stosy (albo tyle, ile jest)
  const selectedGear = typeof getSelected === "function" ? getSelected() : null;
  let weaponId = null;
  if (selectedGear && ITEMS[selectedGear.inst.id]?.type === "weapon" && ITEMS[selectedGear.inst.id].ammo) {
    weaponId = selectedGear.inst.id;
  } else if (eq.ranged) {
    weaponId = typeof eq.ranged === "string" ? eq.ranged : eq.ranged.id;
  }
  const ammoId = weaponId && ITEMS[weaponId] ? ITEMS[weaponId].ammo : null;
  if (ammoId && ITEMS[ammoId]) {
    const want = 2 * (ITEMS[ammoId].stack || 1);
    const have = countItem(stash, ammoId);
    const take = Math.min(want, have);
    if (take > 0) {
      removeById(stash, ammoId, take);
      const left = addToContainer(save.loadout, ammoId, take);
      if (left > 0) addToContainer(stash, ammoId, left);
      const moved = take - left;
      if (moved > 0) done.push(`Amunicja (${ITEMS[ammoId].name}) x${moved} do ${ITEMS[weaponId].name}`);
    }
  }

  persist();
  renderAll();
  if (!done.length) return say("Szybkie wyposażenie: nie ma czego dodać.", "warn");
  say(`Szybkie wyposażenie: ${done.join("; ")}.`, "hit");
}

function sortStash() {
  const st = save.stash;
  const tmp = newContainer(st.w, st.h, false);
  const typeOrder = { weapon: 0, armor: 1, container: 2, consumable: 2, ammo: 3, tool: 4, valuable: 5, junk: 6 };
  // Przenoś osobne egzemplarze z UID, ulepszeniem i zawartością. Sumuj tylko stosy.
  const entries=[], stacks=new Map();
  for(const inst of st.items){
    const id=inst.id;
    if(inst.inner || ITEMS[id]?.type==="weapon" || stackMax(id)===1 || inst.up!=null){
      entries.push({id,inst});
    }else stacks.set(id,(stacks.get(id)||0)+inst.qty);
  }
  for(const [id,qty] of stacks)entries.push({id,qty});
  entries.sort((a, b) => {
    const ta = typeOrder[ITEMS[a.id]?.type] ?? 9;
    const tb = typeOrder[ITEMS[b.id]?.type] ?? 9;
    if (ta !== tb) return ta - tb;
    const [aw, ah] = baseSize(a.id);
    const [bw, bh] = baseSize(b.id);
    return bw * bh - aw * ah || a.id.localeCompare(b.id);
  });
  for (const e of entries) {
    // kopia obiektu: przy nieudanym sortowaniu oryginalny magazyn nie zmienia się wcale
    const ok = e.inst ? placeInstance(tmp, { ...e.inst }) === 0 : addToContainer(tmp, e.id, e.qty) === 0;
    if (!ok) return say("Nie udało się posortować – przedmioty nie mieszczą się w ułożonym magazynie.", "warn");
  }
  st.items = tmp.items;
  writeSave(save);
  renderAll();
  say("Magazyn posortowany.", "hit");
}

















































































// Dynamiczny rynek: ceny zmieniają się z każdym rajdem (liczba zakończonych rajdów = "dzień")
function marketMult(trId) {
  const seed = trId + ":" + (save.raids || 0);
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 0.85 + (h % 36) / 100; // 0.85 - 1.20
}

const buyPrice = (id, seller=trader()) => {
  if (seller.fixedPrices && seller.fixedPrices[id]) return seller.fixedPrices[id];
  if (ITEMS[id].price) return ITEMS[id].price;
  const commLvl = moduleLevel(save, "Komunikacja");
  const mult = deckRate(seller.id) * seller.buyMult * marketMult(seller.id) * (commLvl >= 3 ? 0.9 : 1.0);
  return Math.ceil(ITEMS[id].value * mult);
};
const sellPrice = id=>quote23(id,1);

function selectTrader(id) {
  if(traderGateReason(id))return;
  curTrader = id;
  say(`Handlarz: ${trader().name}.`);
  renderTrader();
  renderSellInfo();
  refreshGrids();
}

function buyFromTrader(inst, qty = 1) {
  if (!inst||!lastTraderStock.includes(inst.id)||!Number.isInteger(qty)||qty<1) return;
  const id = inst.id;
  if(shopLevel50(inst.id)>save.level)return say("Wymagany poziom "+shopLevel50(inst.id),"warn");
  const unit = buyPrice(id), price = unit * qty;
  if (save.credits < price) return say(`Za mało kredytów: brakuje ${price - save.credits} kr (cena ${price} kr).`, "warn");
  if(qty>999||!fitsShop17(id,qty))return say("Brak miejsca na całą partię.", "warn");
  shop17.qty[id]=1;
  const left = addToContainer(save.stash, id, qty), bought = qty - left;
  if (bought <= 0) return say("Brak miejsca w magazynie.", "warn");
  const cost = unit * bought;
  save.credits -= cost;
  markTour("bought");
  say(`Kupiono: ${ITEMS[id].name}${bought > 1 ? ` x${bought}` : ""} (-${cost} kr). Saldo: ${save.credits} kr.${left ? ` Zabrakło miejsca na ${left} szt.` : ""}`, "hit");
  edgeGlow("loot");
  persist();
}

function sell(inst, qty) {
  // Kontenery i przedmioty fabularne nie są sprzedawane (także przy kliknięciu w przycisk)
  if (ITEMS[inst.id]?.quest || ITEMS[inst.id]?.container) return say("Tego przedmiotu nie da się sprzedać.", "warn");
  if (inst.inner && inst.inner.items.length) return say("Najpierw opróżnij kontener.", "warn");
  const id = inst.id;
  if(countItem(save.stash,id)-qty<deckHold(id))return say("Rezerwa modułu. Zwolnij ją na pokładzie.","warn");
  if(!save.stash.items.includes(inst)||!(qty>0&&qty<=inst.qty))return;
  const gain=quote23(id,qty);
  if(id===demand23()){
    const used=6-demandLeft23();
    (save.sale23??={})[curTrader]={period:Math.floor((save.raids||0)/2),qty:used+qty};
  }
  consumeInst(save.stash, inst, qty);
  save.credits += gain;
  say(`Sprzedano handlarzowi: ${ITEMS[id].name} x${qty} (+${gain} kr). Saldo: ${save.credits} kr.`, "hit");
  edgeGlow("heal");
  persist();
}

// === SEKCJA: 7 MODUŁÓW SCHRONU (ULEPSZANIE) ===
function upgradeModule(modId) {
  const m = SHIP_MODULES.find((x) => x.id === modId);
  if (!m) return;
  const curLvl = moduleLevel(save, m.id);
  if (curLvl >= m.maxLevel) return;
  const next = m.levels.find((l) => l.level === curLvl + 1);
  if (!next) return;

  if (save.credits < next.cost) return say("Za mało kredytów na ulepszenie.", "warn");
  const missingItem = next.items.find(([id, qty]) => countItem(save.stash, id)-deckHold(id,modId) < qty);
  if (missingItem) return say(`Brak wystarczającej ilości: ${ITEMS[missingItem[0]]?.name || missingItem[0]}.`, "warn");

  save.credits -= next.cost;
  next.items.forEach(([id, qty]) => removeById(save.stash, id, qty));

  save.ship.modules[modId].level = curLvl + 1;
  save.ship.modules[modId].active = true;

  if (modId === "Stash") {
    const dim = stashSizeForLevel(save.ship.modules.Stash.level);
    save.stash.w = dim[0];
    save.stash.h = dim[1];
    mountContainers();
  }

  grantSkillXp(save, "inzynieria", 35);
  say(`Ulepszono stację: ${m.name} -> Poziom ${curLvl + 1}! (+35 XP Inżynieria).`, "hit");
  edgeGlow("tech");
  persist();
}

// === SEKCJA: UMIEJĘTNOŚCI (0-30) ===
function renderSkills() {
  const box = $("skills-list");
  if (!box || typeof SKILLS === "undefined") return;
  box.innerHTML = "";

  Object.values(SKILLS).forEach((sk) => {
    const cur = save.skills[sk.id] || { level: 0, xp: 0 };
    const maxCap = save.maxSkillCap || 30;
    const isMax = cur.level >= maxCap;
    const req = skillXpReq(sk, cur.level);
    const pct = isMax ? 100 : Math.min(100, Math.floor((cur.xp / req) * 100));

    const p = document.createElement("div");
    p.className = "panel";
    p.style.textAlign = "left";

    const titleRow = document.createElement("div");
    titleRow.style.display = "flex";
    titleRow.style.justifyContent = "space-between";
    titleRow.style.alignItems = "center";
    titleRow.innerHTML = `<strong>${sk.name}</strong> <span style="color:var(--accent-glow)">Poz. ${cur.level}/${maxCap}</span>`;

    const desc = document.createElement("p");
    desc.className = "hint";
    desc.style.margin = "4px 0";
    const hints={
      sila:["Trafiaj w walce wręcz",3],wytrzymalosc:["Ewakuuj się",.6],witalnosc:["1 XP za każde 5 utraconych HP (do 14 XP na rajd, bez głodu i pragnienia). Leczący odpoczynek +2 XP raz między rajdami",3],
      przeszukiwanie:["Przeszukuj pojemniki",2.5],percepcja:["Odkrywaj zawartość nowych pojemników",3.5/30],
      bronPalna:["Trafiaj z broni palnej",2],medycyna:["Lecz obrażenia",4],inzynieria:["Wytwarzaj i rozwijaj moduły",1.5],
      metabolizm:["Jedz, pij lub zbieraj plony",3],przetrwanie:["Przetrwaj zagrożenia lub ewakuuj się",1.5]
    };
    const h=hints[sk.id];
    desc.textContent=sk.desc+(h?" · Teraz +"+Number((cur.level*h[1]).toFixed(2))+(sk.id==="witalnosc"?" HP":"%")+" · XP — "+h[0]:"");

    const barOuter = document.createElement("div");
    barOuter.style.background = "rgba(0,0,0,0.5)";
    barOuter.style.border = "1px solid var(--btn-border)";
    barOuter.style.borderRadius = "4px";
    barOuter.style.height = "12px";
    barOuter.style.overflow = "hidden";
    barOuter.style.position = "relative";
    barOuter.style.marginTop = "6px";

    const barInner = document.createElement("div");
    barInner.style.background = isMax ? "#22c55e" : "linear-gradient(90deg, #3b82f6, #8b5cf6)";
    barInner.style.height = "100%";
    barInner.style.width = `${pct}%`;
    barOuter.appendChild(barInner);

    const xpLabel = document.createElement("div");
    xpLabel.style.fontSize = "0.75rem";
    xpLabel.style.color = "#94a3b8";
    xpLabel.style.marginTop = "3px";
    xpLabel.textContent = isMax ? "MISTRZOSTWO (MAX)" : `Postęp: ${cur.xp} / ${req} XP (${pct}%)`;

    p.append(titleRow, desc, barOuter, xpLabel);
    box.appendChild(p);
  });
}

// === SEKCJA: HYDROPONIKA (FARMA ŻYWNOŚCI I WODA) ===
// Produkcja w tle: 1 cykl = 1 godzina rzeczywistego czasu; zapasy nie rosną ponad 3 cykle produkcji
const HYDRO_CYCLE_MS = 60 * 60 * 1000;
function hydroTick() {
  const h = save.hydroponics || (save.hydroponics = { lastCheck: Date.now(), food: 0, water: 0 });
  const lvl = moduleLevel(save, "Hydroponika");
  const now = Date.now();
  if (lvl === 0) {
    h.lastCheck = now;
    return;
  }
  const cycles = Math.floor((now - (h.lastCheck || now)) / HYDRO_CYCLE_MS);
  if (cycles <= 0) return;
  const prodFood = lvl;
  const prodWater = Math.ceil(lvl / 2);
  const capFood = Math.max(h.food ?? 0, lvl * 3);
  const capWater = Math.max(h.water ?? 0, prodWater * 3);
  h.food = Math.min(capFood, (h.food ?? 0) + cycles * prodFood);
  h.water = Math.min(capWater, (h.water ?? 0) + cycles * prodWater);
  h.lastCheck += cycles * HYDRO_CYCLE_MS;
}
function renderHydro() {
  const box = $("hydro-status");
  if (!box) return;
  hydroTick();
  const lvl = moduleLevel(save, "Hydroponika");

  if (lvl === 0) {
    box.innerHTML = `<p style="color:#f87171">Hydroponika jest nieaktywna (poziom 0). Ulepsz moduł w sekcji <em>Moduły bazy</em>, aby rozpocząć uprawę pożywienia i produkcję czystej wody.</p>`;
    return;
  }

  const productionRation = lvl;
  const productionWater = Math.ceil(lvl / 2);
  const curFood = save.hydroponics?.food ?? 1;
  const curWater = save.hydroponics?.water ?? 1;

  box.innerHTML = `
    <div style="display:flex; justify-content:space-around; align-items:center; margin-bottom:12px;">
      <div style="text-align:center;">
        <span class="term-badge" style="display:inline-block; margin-bottom:4px;">[ŻYWNOŚĆ]</span><br/>
        <strong>Gotowe racje:</strong> ${curFood} szt.
      </div>
      <div style="text-align:center;">
        <span class="term-badge" style="display:inline-block; margin-bottom:4px;">[WODA PITNA]</span><br/>
        <strong>Czysta woda:</strong> ${curWater} szt.
      </div>
      <div style="text-align:center;">
        <span class="term-badge" style="display:inline-block; margin-bottom:4px;">[WYDAJNOŚĆ]</span><br/>
        <strong>Produkcja:</strong> ${productionRation} racji / cykl
      </div>
    </div>
    <p class="hint">Farma działa w trybie zamkniętej biosfery. Zbieraj zapasy regularnie, aby zaopatrzyć się na wyprawy do stref skażonych.</p>
  `;
}

function harvestHydro() {
  const lvl = moduleLevel(save, "Hydroponika");
  if (lvl === 0) return say("Hydroponika nieaktywna. Najpierw ulepsz moduł.", "warn");
  hydroTick();

  const curFood = save.hydroponics?.food ?? 1;
  const curWater = save.hydroponics?.water ?? 1;

  if (curFood <= 0 && curWater <= 0) {
    return say("Brak plonów gotowych do zbioru. Odczekaj kolejny cykl.", "warn");
  }

  let gathered = 0;
  if (curFood > 0) {
    save.hydroponics.food=addToContainer(save.stash, "ration", curFood);
    gathered += curFood-save.hydroponics.food;
  }
  if (curWater > 0) {
    save.hydroponics.water=addToContainer(save.stash, "water", curWater);
    gathered += curWater-save.hydroponics.water;
  }

  if(!gathered)return 0;
  grantSkillXp(save, "metabolizm", 15);
  say(`Zebrano plony: ${gathered} zapasów przeniesiono do magazynu! (+15 XP Metabolizm).`, "hit");
  edgeGlow("loot");
  persist();
  return gathered;
}

// === SEKCJA: WNĘTRZE MODUŁU (CRAFTING & MEDSTATION) ===
function renderLog() {
  const list = (save.log || []).map((e) => {
    const m = (typeof MAPS !== "undefined" && MAPS[e.map]) || null;
    const name = m ? m.name : e.map;
    const res = e.ok ? '<span style="color:#86efac">Ewakuacja</span>' : '<span style="color:#fca5a5">Zginął</span>';
    return `<div class="panel" style="margin-bottom:6px;">
      <b>${name}</b> · ${res} <small class="muted">${e.d}</small><br>
      Zabójstwa: <b>${e.kills}</b> · XP: <b>+${e.xp}</b></div>`;
  });
  fill("log-list", list, "Brak wpisów. Pierwszy rajd zacznie dziennik.");
}

function renderModule() {
  const m = SHIP_MODULES.find((x) => x.id === openModule);
  if (!m || !$("module-recipes")) return;
  const curLvl = moduleLevel(save, m.id);
  const list = RECIPES.filter((r) => r.module === m.id || (m.id === "Crafting" && r.module === "Warsztat") || (m.id === "Medstation" && r.module === "Medyczny"));

  const rows = list.map((r) => {
    const minLvl = r.minLevel || 1;
    const lvlOk = curLvl >= minLvl;
    const needs = r.in.map(([id, q]) => {
      const have = Math.max(0,countItem(save.stash, id)-deckHold(id));
      return `<span style="color:${have >= q ? "#86efac" : "#fca5a5"}">${ITEMS[id]?.name || id} ${have}/${q}</span>`;
    }).join(" · ");
    const maxN = craftMax(r);
    const outName = `${ITEMS[r.out[0]]?.name || r.out[0]}${r.out[1] > 1 ? " ×" + r.out[1] : ""}`;
    const head = `<b>${r.name}</b> → ${outName}${!lvlOk ? ` <small class="muted">(wymaga poz. ${minLvl})</small>` : ""}<br><small>${needs}</small>`;
    const entry=row("",
      btn("×1", () => craftN(r.id, 1), "", !lvlOk || maxN < 1),
      btn("×5", () => craftN(r.id, 5), "", !lvlOk || maxN < 5),
      btn(`Maks (${maxN})`, () => craftN(r.id, maxN), "", !lvlOk || maxN < 1));
    if(!lvlOk)entry.classList.add("locked52");entry.firstElementChild.innerHTML=head;
    return entry;
  });

  fill("module-recipes", rows, "[Brak receptur dla tej stacji]");
}

// Ile razy można wytworzyć przepis z magazynu
function craftMax(r) {
  return Math.max(0, Math.min(...r.in.map(([id, q]) => Math.floor(Math.max(0,countItem(save.stash, id)-deckHold(id)) / q))));
}

// Wytwarza przepis n razy (ograniczone materiałami i poziomem stacji)
function craftN(recipeId, n) {
  const r = RECIPES.find((x) => x.id === recipeId);
  if (!r) return;
  const curLvl = moduleLevel(save, r.module === "Warsztat" ? "Crafting" : r.module === "Medyczny" ? "Medstation" : r.module);
  if (curLvl < (r.minLevel || 1)) return say(`Wymaga poziomu stacji ${r.minLevel || 1}.`, "warn");
  const times = Math.min(n, craftMax(r));
  if (times < 1) {
    const shortage = r.in
      .filter(([id, q]) => Math.max(0,countItem(save.stash, id)-deckHold(id)) < q)
      .map(([id, q]) => `${ITEMS[id]?.name || id} (brakuje ${q - Math.max(0,countItem(save.stash, id)-deckHold(id))})`);
    return say(`Brak materiałów w magazynie: ${shortage.join(", ")}.`, "warn");
  }
  const trial=clone(save.stash);
  r.in.forEach(([id,q])=>removeById(trial,id,q*times));
  const result=$("deck-result");
  let bonus=0;
  const chance=ITEMS[r.out[0]]?.keyFor?0:.015*(save.skills?.inzynieria?.level||0);
  for(let n=0;n<times;n++)if(Math.random()<chance)bonus++;
  if(addToContainer(trial,r.out[0],r.out[1]*(times+bonus))){
    if(result)result.textContent="Brak miejsca w magazynie.";
    return;
  }
  closeContainer();Object.assign(save.stash,trial);
  if(result)result.textContent="Wytworzono • "+r.name+" ×"+times+(bonus?" · Inżynieria +"+bonus+" partii":"");
  grantSkillXp(save, "inzynieria", 15 * times);
  say(`Wytworzono: ${r.name} ×${times} (+${15 * times} XP Inżynieria).`, "hit");
  edgeGlow("tech");
  persist();
  if(result && openModule){
    const y=$('deck11').scrollTop;
    deckOpen('Pokład',SHIP_MODULES.findIndex(m=>m.id===openModule));
    $('deck11').scrollTop=y;
    $('deck-result').textContent=result.textContent;
  }
}

function craft(recipeId) { craftN(recipeId, 1); }

// === SEKCJA: QUESTY NA MAPIE + OFERTA ORBITALNA ===
// Liczba aktywnych questów (i gotowych do oddania) na mapach danej planety
// Wszystkie mapy, na których zadanie coś wymaga: przedmioty fabularne, ewakuacja, mapa z zadania
function questMapSet(q) {
  const out = new Set();
  [q.map, q.mapPref, q.task && q.task.map, q.mustExtract].forEach((m) => { if (m) out.add(m); });
  (q.questItems || []).forEach((qi) => { if (qi.map) out.add(qi.map); });
  for(const r of q.req||[])if(CONTRACT_SUPPLY[r.id])out.add(CONTRACT_SUPPLY[r.id][0]);
  return [...out];
}

function planetQuestCounts(key) {
  const maps = (PLANET_INFO[key] && PLANET_INFO[key].maps) || [];
  let active = 0, ready = 0;
  QUESTS.forEach((q) => {
    if (save.quests[q.id] !== "active" || !questMapSet(q).some((m) => maps.includes(m))) return;
    active++;
    if (questReady(q)) ready++;
  });
  return { active, ready };
}

// Liczba aktywnych questów w całym układzie (suma planet układu)
function systemQuestCounts(keys) {
  const maps = keys.flatMap((k) => (PLANET_INFO[k] && PLANET_INFO[k].maps) || []);
  let active = 0, ready = 0; // każdy quest liczony raz, nawet gdy ma mapy na kilku planetach
  QUESTS.forEach((q) => {
    if (save.quests[q.id] !== "active" || !questMapSet(q).some((m) => maps.includes(m))) return;
    active++;
    if (questReady(q)) ready++;
  });
  return { active, ready };
}

// Znacznik z liczbą aktywnych questów: romb HUD (ciemne szkło, obwódka, obracający się pierścień, numer).
// Stan (aktywne / gotowe / brak) określa klasa CSS .qbadge.qb-*
function questCountBadge(c, dx, dy, r = 5.5) {
  // Bańka (koło) z liczbą questów; dx/dy to środek
  const st = c.ready ? "qb-ready" : c.active ? "qb-active" : "qb-empty";
  const R = r * 1.25, RI = R * 0.72;
  const x = dx.toFixed(1), y = dy.toFixed(1);
  return `<g class="qbadge ${st}" pointer-events="none">
    <circle class="qb-plate" cx="${x}" cy="${y}" r="${R.toFixed(2)}"/>
    <circle class="qb-inner" cx="${x}" cy="${y}" r="${RI.toFixed(2)}"/>
    <text class="qb-txt" x="${x}" y="${(dy + r * 0.28).toFixed(1)}" style="font-size:${(r * 0.88).toFixed(2)}px" text-anchor="middle">${String(c.active).padStart(2, "0")}</text>
  </g>`;
}
// Bańka po lewej stronie napisu (nazwy) planety / gwiazdy
function badgeBeside(c, name, fs, labelY, r) {
  const R = r * 1.25;
  const half = (String(name).length * 0.56 * fs) / 2;
  const dx = -half - R - 3;
  const dy = labelY - fs * 0.35;
  return questCountBadge(c, dx, dy, r);
}

// Odznaka na planecie (liczba aktywnych questów na jej mapach)
function questBadgeSvg(key, name, fs, labelY, r) {
  return badgeBeside(planetQuestCounts(key), name, fs, labelY, r);
}

// Odznaka na gwieździe układu (suma questów wszystkich planet układu)
const SYSTEM_PLANET_KEYS = {
  sol: () => SOL_PLANETS.map((p) => p.key).concat(["titan"]),
  vega: () => ["wega1", "wega2", "wega3", "wega4"],
  tau: () => ["tau_e", "tau_f", "tau_g", "tau_h"],
};
function systemBadgeSvg(sysId, name, labelY) {
  return badgeBeside(systemQuestCounts(SYSTEM_PLANET_KEYS[sysId]()), name, 17, labelY, 6.5);
}

// Oferta orbitalna (implant): od poziomu 5*(zakupy+1); cena 3000*(zakupy+1); nie da się odrzucić, czeka aż ją kupisz
function renderBigOffer(host) {
  document.querySelectorAll(".big-offer").forEach((n) => n.remove());

  const lvl = save.level || 1;
  const bought = save.bigOffersBought || 0;
  const need = 5 * (bought + 1);
  if(lvl<need){host.append("Następna transmisja od poziomu "+need+".");return;}
  const cost = 3000 * (bought + 1);
  const box = document.createElement("div");
  box.className = "big-offer";
  const t = document.createElement("p");
  t.innerHTML = `<b>⭐ Oferta orbitalna (poziom ${lvl}):</b> Implant regeneracji tkanki: <b>+10 maks. HP na stałe</b> za <b>${cost} kr.</b>`;
  const buy = document.createElement("button");
  buy.className = "sm primary-btn";
  buy.textContent = `Kup (${cost} kr.)`;
  buy.disabled = (save.credits || 0) < cost;
  buy.onclick = () => {
    if ((save.credits || 0) < cost) return;
    save.credits -= cost;
    save.maxHp = (save.maxHp || 0) + 10;
    save.hp = (save.hp || 0) + 10;
    save.bigOffersBought = bought + 1;
    writeSave(save);
    say("Implant regeneracji tkanki: +10 maks. HP na stałe.", "hit");
    renderAll(); deckOpen("Radio");
  };
  box.append(t, buy);
  host.appendChild(box);
}

// === SEKCJA: RAJDY & SAFE SYSTEM RADAR ===
// === SEKCJA: MAPA ROZRAIDU – NAWIGACJA: GALAKTYKI → UKŁADY → UKŁAD SŁONECZNY → TYTAN ===
const RAID_TITAN_NODES = [
  { id: "titan_dome", x: 330, y: 92, label: "Kopuła Nowy Ereb" },
  { id: "titan_mines", x: 470, y: 300, label: "Szyby Prometeusz" },
  { id: "titan_archive", x: 170, y: 306, label: "Archiwum" },
];

function shopLevel50(id){
 return ({gun48_2:5,gun48_3:7,smg:5,sniper_dragoon:12,gun48_4:16,gun48_5:20,plasma_carbine:18,rail_cannon:25})[id]||1;
}
function mapLevel53(id){
  const min=({titan_mines:3,tau_e_factory:4,tau_e_colony:6,ziemia_clinic:7,vega:9,vega_iv_glacier:10,uran_armory:12,neptun_relay:14,jowisz_depths:18,tau_f_bastion:22})[id];
  return min||1;
}
function mapLockReason(id, ignoreTransit) {
  const min=mapLevel53(id);
  if(min>save.level)return "Wymagany poziom postaci "+min+" · obecny "+save.level;
  const m = MAPS[id];
  if (["vega","vega_iv_glacier"].includes(id)&&!save.wegaUnlocked) return "Odczytaj dokument Projekt Most na Tytanie i wpisz kod w terminalu schronu.";
  if (id === "vega" && moduleLevel(save, "Silniki") < 1) return "Wymaga: Napęd Statku poz. 1";
  if (id === "vega" && countItem(save.stash, "fuel_cell") + countItem(save.loadout, "fuel_cell") < 1) return "Wymaga: 1x Ogniwo paliwowe (paliwo na lot)";
  if (m.requiresHash && !(save && save.hashImplemented)) {
    return "Wymaga: zaimplementowanych kodów Hash (system anty-statkowy)";
  }
  if (m.viaTransit && !ignoreTransit) {
    return "Przejście z lokacji "+MAPS[m.viaTransit].name+". "+(mapLockReason(id,true)||"Dostęp do przejścia odblokowany.");
  }
  if (m.unlock && getTraderTier(save, m.unlock.trader) < m.unlock.tier) {
    const tr = (TRADERS.find((t) => t.id === m.unlock.trader) || {}).name || m.unlock.trader;
    const idTr=m.unlock.trader,rep=save.traderRep?.[idTr]||0;
    return tr+" · Tier "+m.unlock.tier+" · reputacja "+rep+"/"+traderTierThreshold(idTr,m.unlock.tier)+". "+(traderGateReason(idTr)||"");
  }
  if (m.unlock && m.unlock.code && !hasCodeGate(m.unlock.code)) {
    return "Wymaga: kodu z dokumentacji";
  }
  return null;
}

// Wróć na ekranie rajdu: o jeden poziom mapy w górę (menu tylko z najwyższego poziomu)
function raidMapBack() {
  if (window.rmapBackFn) return window.rmapBackFn();
  goTo("hub-main");
}
window.raidMapBack = raidMapBack;

// Mapa galaktyki buduje się tylko przy wejściu na ekran rajdu (force), a nie przy każdym zapisie.
// Wcześniej renderAll przebudowywał ją w tle: klik mógł trafić w usunięty element albo cofnąć widok.
function renderRaidList(force) {
  const box = $("raid-list");
  if (!box) return;
  if (!force && box.querySelector(".rmap-view")) return;
  box.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "rmap-view";
  box.appendChild(wrap);
  showGalaxies(wrap);
}

// Wspólna rama widoku: tło gwiazd, nagłówek z „wstecz”, treść, panel szczegółów
function rmapSetView(wrap, opts) {
  window.rmapBackFn = opts.back ? opts.back.fn : null;
  const back = opts.back
    ? `<button class="sm ghost" data-back>← ${opts.back.label}</button>`
    : "<span></span>";
  wrap.innerHTML = `
    <div class="rmap-stars"></div>
    <div class="rmap-back">${back}<span class="rmap-title">${opts.title}</span></div>
    ${opts.body}
    <div class="rmap-detail" id="rmap-detail">${opts.detail || "<p>Wybierz cel na mapie.</p>"}</div>`;
  addRmapStars(wrap);
  wrap.classList.remove("rmap-enter");
  void wrap.offsetWidth;
  wrap.classList.add("rmap-enter");
  if (opts.back) wrap.querySelector("[data-back]").addEventListener("click", opts.back.fn);
  if (opts.tutorial && !save.tutorialDone) {
    // samouczek zawsze dostępny z pierwszego widoku, dopóki nie jest ukończony
  }
  wrap.querySelectorAll("[data-map]").forEach((el) => el.addEventListener("click", () => showMapDetail(el.dataset.map)));
  wrap.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => RMAP_GO[el.dataset.go](wrap)));
  wrap.querySelectorAll("[data-planet]").forEach((el) => el.addEventListener("click", () => showPlanetDetail(el.dataset.planet)));
}

function addRmapStars(wrap) {
  const field = wrap.querySelector(".rmap-stars");
  if (!field) return;
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
    s.style.width = s.style.height = (Math.random() < 0.2 ? 3 : 2) + "px";
    field.appendChild(s);
  }
}

// Spirala galaktyki (rzut ukośny)
function spiralD(cx, cy, arms, turns, rMax) {
  let d = "";
  for (let a = 0; a < arms; a++) {
    const off = (a * 2 * Math.PI) / arms;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const ang = off + t * turns * 2 * Math.PI;
      const r = rMax * t;
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang) * 0.5;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
  }
  return d;
}

function galaxyDots(cx, cy, rMax, n) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const r = rMax * Math.pow(Math.random(), 0.6);
    const a = Math.random() * Math.PI * 2;
    const x = (cx + r * Math.cos(a)).toFixed(1);
    const y = (cy + r * Math.sin(a) * 0.5).toFixed(1);
    s += `<circle cx="${x}" cy="${y}" r="${(Math.random() * 1.6 + 0.6).toFixed(1)}"/>`;
  }
  return s;
}

// --- Poziom 1: galaktyki ---
function showGalaxies(wrap) {
  rmapSetView(wrap, {
    title: "Galaktyki",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 300" role="img" aria-label="Galaktyki">
        <g class="galaxy" data-go="milky">
          <circle class="gal-hit" cx="170" cy="150" r="150"/>
          <g class="galaxy-spin" style="transform-origin:170px 150px">
            <path class="arm" d="${spiralD(170, 150, 2, 1.8, 130)}"/>
            <g class="dots">${galaxyDots(170, 150, 130, 140)}</g>
          </g>
          <circle class="gal-core" cx="170" cy="150" r="14"/>
          <text x="170" y="292">Droga Mleczna</text>
        </g>
        <g class="galaxy" data-go="whirl">
          <circle class="gal-hit" cx="470" cy="150" r="150"/>
          <g class="galaxy-spin reverse" style="transform-origin:470px 150px">
            <path class="arm red" d="${spiralD(470, 150, 2, 2.4, 110)}"/>
            <g class="dots red">${galaxyDots(470, 150, 110, 110)}</g>
          </g>
          <circle class="gal-core red" cx="470" cy="150" r="12"/>
          <text x="470" y="292">Wirlpool (M51)</text>
        </g>
      </svg>
      <div class="btn-row" style="justify-content:center;margin-top:6px;"><button class="sm primary-btn" data-go="progress">Progresja Map</button></div>`,
    detail: "<p>Wybierz galaktykę, aby zbliżyć się do jej układów gwiezdnych.</p>",
  });
  // samouczek pozostaje dostępny na pierwszym poziomie
  {
    const det = wrap.querySelector("#rmap-detail");
    det.insertAdjacentHTML("afterbegin", '<button class="sm ghost" data-map="tutorial" style="margin-bottom:8px;">Samouczek</button>');
    wrap.querySelector('[data-map="tutorial"]').addEventListener("click", () => showMapDetail("tutorial"));
  }
}

// --- Poziom 2: Droga Mleczna – układy gwiezdne ---
function showMilky(wrap) {
  rmapSetView(wrap, {
    back: { label: "Galaktyki", fn: () => showGalaxies(wrap) },
    title: "Droga Mleczna",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 320" role="img" aria-label="Droga Mleczna">
        <path class="arm faint" d="${spiralD(320, 160, 2, 1.4, 290)}"/>
        <g class="star" data-go="sol" transform="translate(250 150)">
          <circle class="star-hit" r="26"/><circle class="star-core yellow" r="10"/><text y="34">Sol</text>
          ${systemBadgeSvg("sol", "Sol", 34)}
        </g>
        <g class="star" data-go="vega" transform="translate(430 96)">
          <circle class="star-hit" r="26"/><circle class="star-core blue" r="9"/><text y="32">Wega</text>
          ${systemBadgeSvg("vega", "Wega", 32)}
        </g>
        <g class="star" data-go="tau" transform="translate(380 236)">
          <circle class="star-hit" r="26"/><circle class="star-core orange" r="9"/><text y="32">Tau Ceti</text>
          ${systemBadgeSvg("tau", "Tau Ceti", 32)}
        </g>
      </svg>`,
    detail: "<p>Trzy zbadane układy. Wybierz gwiazdę, aby wejść do jej układu.</p>",
  });
}

function showWhirl(wrap) {
  rmapSetView(wrap, {
    back: { label: "Galaktyki", fn: () => showGalaxies(wrap) },
    title: "Wirlpool (M51)",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 260" role="img" aria-label="Wirlpool">
        <g class="galaxy-spin reverse" style="transform-origin:320px 130px">
          <path class="arm faint red" d="${spiralD(320, 130, 2, 2.4, 230)}"/>
        </g>
      </svg>`,
    detail: "<h3>Brak danych</h3><p>Ta galaktyka nie została jeszcze zbadana. Układy gwiezdne są poza zasięgiem.</p>",
  });
}

// --- Poziom 3: układ słoneczny (Sol) – wszystkie planety; nazwy po najechaniu, grywalne zawsze ---
// Orbity spowolnione o 70% (prędkość 30%) – czasy trwania mnożone przez ORBIT_SLOW.
const ORBIT_SLOW = 1 / 0.3;

function ellipsePath(cx, cy, rx, ry) {
  return `M${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}`;
}

// Start orbity z różnego miejsca: ujemny begin = przesunięcie fazy
function orbitBegin(i, dur) {
  return `-${(((i * 0.618) % 1) * dur).toFixed(1)}s`;
}

// Opisy planet zgodne z lore (wirus Szept). "maps" = lokacje grywalne na planecie.
const PLANET_INFO = {
  merkury: { name: "Merkury", desc: "Spalona skała bez atmosfery. Stacje pomiarowe przy Słońcu zamilkły jako pierwsze. Nikt nie wraca tu po dane.", maps: [] },
  wenus: { name: "Wenus", desc: "Gęsta, kwasowa atmosfera. Kolonie orbitalne stoją puste, a w chmurach wciąż krążą stare sygnały z pierwszych zarażeń.", maps: [] },
  ziemia: { name: "Ziemia", desc: "Ojczysta planeta ludzkości, dziś pogrążona w ciszy. W 2343 roku transport z Wegi przywiózł tu Szept. Miasta spłonęły w pierwszej fali zarazy. Nocą w ruinach migają jeszcze światła, a ocaleni omijają je szerokim łukiem.", maps: ["ziemia_clinic"] },
  mars: { name: "Mars", desc: "Pierwszy świat, na który Szept przeskoczył z Ziemi. Kolonie na powierzchni zamieniły się w pustkowie pełne Pustych. Tu rozbił się twój statek.", maps: [] },
  jowisz: { name: "Jowisz", desc: "Gazowy olbrzym. Jego księżyce były zapleczem przemysłowym. Dziś tylko ciche automaty wciąż wysyłają zapytania o konserwację.", maps: ["jowisz_depths"] },
  saturn: { name: "Saturn", desc: "Pierścienie pełne szczątków zniszczonych statków. Na jego księżycu Tytanie leżało jedno z największych miast w galaktyce.", maps: [] },
  uran: { name: "Uran", desc: "Lodowy olbrzym na krańcu układu. Nadajniki obronne wciąż nadają ostrzeżenia, ale od lat nikt nie odpowiada.", maps: ["uran_armory"] },
  titan: { name: "Tytan", desc: "Księżyc Saturna. Kopuły, archiwa i kopalnie pod lodem. To tu zaczęła się walka o ostatnie zasoby kolonii.", maps: ["titan_dome", "titan_archive", "titan_mines"] },
  neptun: { name: "Neptun", desc: "Najdalsza planeta układu, ciemna i zimna. Zarejestrowano tu sygnały o nietypowej strukturze, których nie udało się rozszyfrować.", maps: ["neptun_relay"] },
  exodus: { name: "Exodus Prime", desc: "Statek-planeta zamieszkany przez kilka milionów ludzi, ostatnia szansa ludzkości na ucieczkę z zarażonych układów. Na razie nie ma tu żadnych lokacji.", maps: [] },
  wega1: { name: "Wega I", desc: "Rozgrzany do czerwoności glob najbliżej gwiazdy. Sondy odebrały tu sygnały, których nie da się wyjaśnić.", maps: ["vega"] },
  wega2: { name: "Wega II", desc: "Skalista, martwa planeta. W 2343 roku stąd wystartował transport, który przywiózł Szept na Ziemię. Na orbicie dryfują szczątki transportowców, które wracały z zarażonych kolonii.", maps: [] },
  wega3: { name: "Wega III", desc: "Wilgotny świat z dziwnie bujną zielenią. Badacze pracujący tu zauważyli zmiany w zachowaniu zwierząt.", maps: [] },
  wega4: { name: "Wega IV", desc: "Lodowy glob, pod którego powierzchnią pracuje stara fabryka syntezy paliw. Szept zakorzenił się tu w laboratorium Wegi-7, zanim w 2343 roku wysłano transport na Ziemię.", maps: ["vega_iv_glacier"] },
  tau_e: { name: "Tau Ceti e", desc: "Atmosfera zbliżona do ziemskiej, nieszkodliwa dla ludzi. Ruiny fabryki Helix i posterunek Chóru Szumu w dawnej osadzie Ecru. W Helix badano lek na Szept. Po przerwaniu badań zakażenia wykryto wśród dzikich zwierząt. Przypadki u ludzi są w układzie Tau Ceti wyjątkowo rzadkie.", maps: ["tau_e_factory", "tau_e_colony"] },
  tau_f: { name: "Tau Ceti f", desc: "Kryształowa planeta z bastionem anty-statkowym. Zestrzeliwuje każdą jednostkę wylatującą z zainfekowanych układów.", maps: ["tau_f_bastion"] },
  tau_g: { name: "Tau Ceti g", desc: "Gorący świat w gęstych chmurach. Sondy tracą łączność przy zejściu, więc nikt nie wie, co jest pod spodem.", maps: [] },
  tau_h: { name: "Tau Ceti h", desc: "Zimny, odległy świat na skraju układu. Jego orbitę zaśmiecają szczątki po zniszczonych statkach.", maps: [] },
};

const SOL_PLANETS = [
  { name: "Merkury", rx: 62, r: 2.5, key: "merkury", color: "#a8a29e", dur: 24 },
  { name: "Wenus", rx: 82, r: 3.5, key: "wenus", color: "#fde68a", dur: 34 },
  { name: "Ziemia", rx: 108, r: 4.2, key: "ziemia", ruined: true, dur: 46 },
  { name: "Mars", rx: 134, r: 3.2, key: "mars", color: "#f87171", dur: 60 },
  { name: "Jowisz", rx: 168, r: 9, key: "jowisz", color: "#fdba74", dur: 110 },
  { name: "Saturn", rx: 200, r: 7.5, key: "saturn", color: "#fde68a", dur: 140, rings: true, moon: true },
  { name: "Uran", rx: 230, r: 6, key: "uran", color: "#67e8f9", dur: 180 },
  { name: "Neptun", rx: 260, r: 6.5, key: "neptun", color: "#60a5fa", dur: 220 },
];

function ruinedEarthSvg() {
  return `<g class="ruined-earth">
    <circle r="4.8" class="earth-body"/>
    <path class="cracks" d="M-3 -2 L0 0 L-1.5 3 M1.5 -3.5 L2.5 -0.5 L1 1.5"/>
    <circle class="lights" cx="1.6" cy="-1.4" r="0.7"/>
    <ellipse class="debris" rx="9" ry="3"/>
  </g>`;
}

// Nazwa planety: po najechaniu (lub zawsze, gdy grywalna)
function planetName(text, y, always) {  // grywalne: zawsze; reszta: po najechaniu
  return `<text class="pname${always ? " always" : ""}" y="${y}">${text}</text>`;
}

// Wormhole: po kliknięciu otwiera inny układ (Sol – Wega – Tau Ceti)
let whUid = 0;
function wormholeSvg(x, y, target, label) {
  const gid = "whg" + ++whUid;
  return `<g class="wormhole" data-go="${target}" transform="translate(${x} ${y})" pointer-events="all">
    <defs>
      <radialGradient id="${gid}">
        <stop offset="0%" stop-color="#f5f3ff" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#7c3aed" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle class="wh-hit" r="18"/>
    <circle class="wh-glow" r="15" fill="url(#${gid})"/>
    <circle class="wh-ring" r="10"/>
    <circle class="wh-ring-in" r="6"/>
    <circle class="wh-core" r="2.5"/>
    <text y="-20" class="pname always">Wormhole → ${label}</text>
  </g>`;
}

function showSol(wrap) {
  const cx = 320;
  const cy = 190;
  const ex = { x: 60 + Math.random() * 520, y: 50 + Math.random() * 280 };
  const orbits = SOL_PLANETS.map((p) => `<ellipse class="orbit faint" cx="${cx}" cy="${cy}" rx="${p.rx}" ry="${p.rx * 0.5}"/>`).join("");
  const planets = SOL_PLANETS.map((p, i) => {
    const dur = (p.dur * ORBIT_SLOW).toFixed(0);
    const body = p.ruined ? ruinedEarthSvg() : `<circle r="${p.r}" fill="${p.color}" class="planet-dot"/>`;
    const rings = p.rings ? `<ellipse class="saturn-ring" rx="${(p.r * 2.4).toFixed(1)}" ry="${(p.r * 0.7).toFixed(1)}"/>` : "";
    const moon = p.moon
      ? `<g data-go="titan" class="moon" pointer-events="all">
            <animateMotion dur="${(22 * ORBIT_SLOW).toFixed(0)}s" repeatCount="indefinite" path="${ellipsePath(0, 0, 42, 42)}"/>
            <circle class="moon-hit" r="14" pointer-events="all"/>
            <circle class="moon-body" r="5"/>
            <text y="-12" class="pname always">Tytan</text>
            ${badgeBeside(planetQuestCounts("titan"), "Tytan", 15, -12, 5.5)}
          </g>`
      : "";
    return `<g class="pl" data-planet="${p.key}">
        <animateMotion dur="${dur}s" begin="${orbitBegin(i, Number(dur))}" repeatCount="indefinite" path="${ellipsePath(cx, cy, p.rx, p.rx * 0.5)}"/>
        <circle class="hit" r="${Math.max(9, p.r + 6)}" pointer-events="all"/>
        ${body}${rings}${moon}
        ${planetName(p.name, -(p.r + 8), !!(PLANET_INFO[p.key] && PLANET_INFO[p.key].maps && PLANET_INFO[p.key].maps.length))}
        ${questBadgeSvg(p.key, p.name, 16, -(p.r + 8), 5.5)}
      </g>`;
  }).join("");
  rmapSetView(wrap, {
    back: { label: "Droga Mleczna", fn: () => showMilky(wrap) },
    title: "Układ Słoneczny",
    body: `
      <svg class="rmap-svg sol" viewBox="0 0 640 380" role="img" aria-label="Układ Słoneczny">
        <defs>
          <radialGradient id="gSun" cx="50%" cy="50%" r="50%">
            <stop offset="0" stop-color="#fffbeb"/><stop offset="0.5" stop-color="#fde047"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${orbits}
        <circle class="sun-glow" cx="${cx}" cy="${cy}" r="46" fill="url(#gSun)"/>
        <circle class="sun" cx="${cx}" cy="${cy}" r="20"/>
        <text x="${cx}" y="${cy + 38}" class="sun-label">Sol</text>
        ${planets}
        ${wormholeSvg(590, 330, "vega", "Wega")}
        <g class="exodus" data-go="exodus" transform="translate(${ex.x.toFixed(0)} ${ex.y.toFixed(0)})">
          <circle class="exodus-hit" r="20"/>
          <circle class="exodus-pulse" r="14"/>
          <rect x="-9" y="-4" width="18" height="8" rx="2" class="exodus-body"/>
          <text y="-22" class="pname always">Exodus Prime</text>
        </g>
      </svg>`,
    detail: "<p>Osiem planet krąży wokół Słońca. Grywalne obiekty mają nazwę zawsze widoczną, reszta pokazuje się po najechaniu. Kliknij planetę, by poznać jej historię.</p>",
  });
}

// --- Poziom 3: układ Wega (stacja Wega-7 + planety z nazwami po najechaniu) ---
function showVega(wrap) {
  if (!save.wegaUnlocked) {
    rmapSetView(wrap, {
      title: "Układ Wega — zablokowany",
      back: { label: "Droga Mleczna", fn: () => showGalaxies(wrap) },
      body: `<div class="rmap-locked" style="padding:24px;text-align:center;">
        <p>Dostęp zablokowany. Odczytaj kod z dokumentacji „DOKUMENTACJA PROJEKT: MOST” i wpisz go w terminalu schronu.</p>
      </div>`,
      detail: "<p>Brak autoryzacji wejścia do układu.</p>",
    });
    return;
  }
  const cx = 320;
  const cy = 150;
  const specs = [
    { name: "Wega I", key: "wega1", rx: 70, r: 3, dur: 30 },
    { name: "Wega II", key: "wega2", rx: 110, r: 4.5, dur: 55 },
    { name: "Wega III", key: "wega3", rx: 150, r: 5.5, dur: 80 },
    { name: "Wega IV", key: "wega4", play: true, rx: 240, r: 8, dur: 120 },
  ];
  const orbits = specs.map((s) => `<ellipse class="orbit faint" cx="${cx}" cy="${cy}" rx="${s.rx}" ry="${s.rx * 0.5}"/>`).join("");
  const planets = specs
    .map((s, i) => {
      const dur = (s.dur * ORBIT_SLOW).toFixed(0);
      return `<g class="pl" data-planet="${s.key}">
        <animateMotion dur="${dur}s" begin="${orbitBegin(i, Number(dur))}" repeatCount="indefinite" path="${ellipsePath(cx, cy, s.rx, s.rx * 0.5)}"/>
        <circle class="hit" r="${Math.max(9, s.r + 6)}" pointer-events="all"/>
        <circle r="${s.r}" fill="#94a3b8" class="planet-dot"/>
        ${planetName(s.name, -(s.r + 8), !!s.play)}
        ${questBadgeSvg(s.key, s.name, 16, -(s.r + 8), 5.5)}
      </g>`;
    })
    .join("");
  rmapSetView(wrap, {
    back: { label: "Droga Mleczna", fn: () => showMilky(wrap) },
    title: "Układ Wegi",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 300" role="img" aria-label="Układ Wegi">
        ${wormholeSvg(40, 250, "sol", "Sol")}
        ${wormholeSvg(600, 250, "tau", "Tau Ceti")}
        <defs>
          <radialGradient id="gVega" cx="50%" cy="50%" r="50%">
            <stop offset="0" stop-color="#f0f9ff"/><stop offset="0.5" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0ea5e9" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${orbits}
        <circle class="sun-glow" cx="${cx}" cy="${cy}" r="60" fill="url(#gVega)"/>
        <circle class="sun" cx="${cx}" cy="${cy}" r="20" style="fill:#e0f2fe;stroke:#38bdf8"/>
        <text x="${cx}" y="${cy + 36}" class="sun-label">Wega</text>
        ${planets}
        <g pointer-events="none">
          <animateMotion dur="${(60 * ORBIT_SLOW).toFixed(0)}s" repeatCount="indefinite" path="${ellipsePath(cx, cy, 205, 102)}"/>
          <g data-map="vega" class="station" pointer-events="all">
            <circle class="ring" r="16"/><circle r="9" fill="#38bdf8"/><text y="28" class="pname always">Wega-7</text>
          </g>
        </g>
      </svg>`,
    detail: "<p>Wega-7 to wojskowa stacja badawcza na orbicie Wegi. Wega IV jest jedyną planetą tego układu, na której da się wylądować.</p>",
  });
}

// --- Poziom 3: układ Tau Ceti (planety z nazwami po najechaniu) ---
function showTau(wrap) {
  const cx = 320;
  const cy = 130;
  // Kolory planet układu Tau Ceti: każda planeta ma własną barwę
  const TAU_COLORS = { tau_e: "#38bdf8", tau_f: "#c084fc", tau_g: "#fb7185", tau_h: "#a8a29e" };
  const specs = [
    { name: "Tau Ceti e", key: "tau_e", play: true, rx: 60, r: 3, dur: 26 },
    { name: "Tau Ceti f", key: "tau_f", play: true, rx: 100, r: 4.5, dur: 40 },
    { name: "Tau Ceti g", key: "tau_g", rx: 140, r: 6, dur: 58 },
    { name: "Tau Ceti h", key: "tau_h", rx: 190, r: 4, dur: 84 },
  ];
  const orbits = specs.map((s) => `<ellipse class="orbit faint" cx="${cx}" cy="${cy}" rx="${s.rx}" ry="${(s.rx * 0.45).toFixed(1)}"/>`).join("");
  const planets = specs
    .map((s, i) => {
      const dur = (s.dur * ORBIT_SLOW).toFixed(0);
      const ry = (s.rx * 0.45).toFixed(1);
      return `<g class="pl" data-planet="${s.key}">
        <animateMotion dur="${dur}s" begin="${orbitBegin(i, Number(dur))}" repeatCount="indefinite" path="${ellipsePath(cx, cy, s.rx, ry)}"/>
        <circle class="hit" r="${Math.max(9, s.r + 6)}" pointer-events="all"/>
        <circle r="${s.r}" fill="${TAU_COLORS[s.key]}" class="planet-dot"/>
        ${planetName(s.name, -(s.r + 8), !!s.play)}
        ${questBadgeSvg(s.key, s.name, 16, -(s.r + 8), 5.5)}
      </g>`;
    })
    .join("");
  rmapSetView(wrap, {
    back: { label: "Droga Mleczna", fn: () => showMilky(wrap) },
    title: "Układ Tau Ceti",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 260" role="img" aria-label="Układ Tau Ceti">
        ${wormholeSvg(600, 215, "vega", "Wega")}
        ${orbits}
        <circle class="sun-glow" cx="${cx}" cy="${cy}" r="60" fill="#fdba74" style="opacity:.22"/>
        <circle class="sun" cx="${cx}" cy="${cy}" r="20" style="fill:#fdba74;stroke:#ea580c"/>
        <text x="${cx}" y="${cy + 36}" class="sun-label">Tau Ceti</text>
        ${planets}
      </svg>`,
    detail: "<p>Tau Ceti e ma normalną atmosferę i da się na nią zejść. Tau Ceti f strzeże bastion anty-statkowy. Pozostałe planety są poza zasięgiem.</p>",
  });
}

// --- Poziom 4: Tytan (schemat przekroju) ---
function showTitan(wrap) {
  rmapSetView(wrap, {
    back: { label: "Układ Słoneczny", fn: () => showSol(wrap) },
    title: "Schemat Tytana",
    body: `
      <svg class="rmap-svg" viewBox="0 0 640 380" role="img" aria-label="Schemat przekroju Tytana">
        <defs>
          <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#0c1a2e"/><stop offset="1" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="gCrust" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#78350f"/><stop offset="1" stop-color="#1c0f05"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="640" height="130" fill="url(#gSky)"/>
        <rect x="0" y="130" width="640" height="250" fill="url(#gCrust)"/>
        <path class="surface" d="M0 130 Q320 110 640 130"/>
        <path class="dome dome-glow" d="M250 124 Q330 18 410 124"/>
        <path class="link flow" d="M360 126 Q420 200 470 300"/>
        <path class="link flow" d="M300 126 Q220 220 170 306"/>
        <path class="link faint flow" d="M170 306 Q320 350 470 300"/>
        ${RAID_TITAN_NODES.map((n) => {
          const lock = mapLockReason(n.id);
          return `
          <g class="mnode${lock ? " locked" : ""}" data-map="${n.id}" transform="translate(${n.x} ${n.y})">
            <circle class="pulse" r="18"/>
            <circle class="core" r="9"/>
            <text y="32">${n.label}</text>
            ${lock ? '<text y="48" class="lock-tag">🔒</text>' : ""}
          </g>`;
        }).join("")}
      </svg>`,
    detail: "<p>Tytan, księżyc Saturna, i ostatnia wielka kopuła ludzi: Nowy Ereb. Szept przeszedł przez miasto jak pożar. Wściekli zarażeni biegają ulicami, a w archiwum myśli coś, co nauczyło się planować. Wybierz lokację na schemacie.</p>",
  });
}

// Panel planety: opis + przyciski do lokacji grywalnych na tej planecie
function showPlanetDetail(key) {
  const info = PLANET_INFO[key];
  const det = document.getElementById("rmap-detail");
  if (!info || !det) return;
  det.innerHTML = "";
  det.classList.remove("rmap-enter");
  void det.offsetWidth;
  det.classList.add("rmap-enter");

  const h = document.createElement("h3");
  h.textContent = info.name;
  const p = document.createElement("p");
  p.textContent = info.desc;
  if (key === "exodus") det.append(h, locationArtBox("exodus"), p);
  else det.append(h, p);

  if (info.maps && info.maps.length) {
    const row = document.createElement("div");
    row.className = "btn-row";
    info.maps.forEach((mid) => {
      const m = MAPS[mid];
      if (!m) return;
      const lock = mapLockReason(mid);
      row.appendChild(btn(`${m.name}${lock ? " (zablokowane)" : ""}`, () => showMapDetail(mid), lock ? "ghost" : "primary-btn"));
    });
    det.appendChild(row);
    info.maps.forEach((mid) => {
      const m = MAPS[mid];
      const lock = m && mapLockReason(mid);
      if (!lock) return;
      const need = document.createElement("p");
      need.className = "hint";
      need.textContent = `${m.name}: ${lock}`;
      det.appendChild(need);
    });
  } else {
    const none = document.createElement("p");
    none.className = "hint";
    none.textContent = "Brak dostępnych lokacji na tej planecie.";
    det.appendChild(none);
  }
}

function showExodus(wrap) {
  const det = wrap.querySelector("#rmap-detail");
  showPlanetDetail("exodus");
  det.classList.remove("rmap-enter");
  void det.offsetWidth;
  det.classList.add("rmap-enter");
}

const RMAP_GO = {
  milky: (w) => showMilky(w),
  whirl: (w) => showWhirl(w),
  sol: (w) => showSol(w),
  vega: (w) => showVega(w),
  tau: (w) => showTau(w),
  titan: (w) => showTitan(w),
  exodus: (w) => showExodus(w),
  progress: (w) => showProgression(w),
};

// Placeholder grafiki lokacji 1200x200 px. Ładuje assets/images/<id>.png; bez pliku zostaje podpis.
function locationArtBox(id) {
  const box = document.createElement("div");
  box.className = "loc-art-box";
  const label = document.createElement("span");
  label.textContent = `Grafika lokacji: ${id}.png`;
  box.appendChild(label);
  const img = new Image();
  img.alt = id;
  img.onload = () => {
    box.innerHTML = "";
    box.appendChild(img);
  };
  img.src = `assets/images/${id}.png`;
  return box;
}

function showMapDetail(id) {
  const det = document.getElementById("rmap-detail");
  if (!det || !MAPS[id]) return;
  const m = MAPS[id];
  const lock = mapLockReason(id);
  det.innerHTML = "";
  det.classList.remove("rmap-enter");
  void det.offsetWidth;
  det.classList.add("rmap-enter");

  const h = document.createElement("h3");
  h.textContent = m.name;
  const p = document.createElement("p");
  p.textContent = m.intro;
  const diff = document.createElement("p");
  diff.className = "hint";
  const t = m.tier != null ? m.tier : 1;
  const full = Math.floor(t);
  const half = t % 1 >= 0.5 ? 1 : 0;
  diff.textContent = "Trudność: " + "★".repeat(full) + (half ? "◐" : "") + "☆".repeat(Math.max(0, 4 - full - half)) + " (" + t + "/4)";
  det.append(h, locationArtBox(id), p, diff,btn("Atlas • porównaj lokacje",()=>deckOpen("Atlas")));

  const safeLvl = moduleLevel(save, "Safe system");
  if (safeLvl >= 1) {
    const nodes = Object.values(m.nodes || {});
    const withEnemy = nodes.filter((n) => n.enemy).length;
    const evac = nodes.filter((n) => n.extract).length;
    const lines = [`Safe System: pomieszczeń z wrogami ${withEnemy} z ${nodes.length}, punkty ewakuacji ${evac}.`];
    const locked = nodes.filter((n) => n.keyLock);
    if (locked.length) lines.push(`Zamknięte pomieszczenia: ${locked.map((n) => `${n.name} (${n.keyLabel || "karta dostępu"})`).join(", ")}.`);
    if (safeLvl >= 2) {
      const targets = QUESTS.filter((q) => q.task && q.task.map === id && save.quests[q.id] === "active").map((q) => (m.nodes[q.task.node] || {}).name || q.task.node);
      lines.push(targets.length ? `Cele zadań na mapie: ${[...new Set(targets)].join(", ")}.` : "Brak aktywnych celów zadań na tej mapie.");
      lines.push(`Pomieszczenia z łupem: ${nodes.filter((n) => n.loot).length}.`);
    }
    lines.forEach((t) => {
      const radar = document.createElement("p");
      radar.className = "radar";
      radar.textContent = t;
      det.appendChild(radar);
    });
  }

  det.appendChild(
    btn(lock ? `Zablokowane – ${lock}` : "Wyrusz na rajd", () => startRaid(id), lock ? "" : "primary-btn", !!lock)
  );

  document.querySelectorAll("[data-map]").forEach((el) => el.classList.toggle("sel", el.dataset.map === id));
}

// === SEKCJA: AKCJE OGÓLNE ===
// Ikona śmietnika (SVG, dziedziczy kolor tekstu)
const TRASH_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>`;
// Przedmioty questowe, które wolno usunąć: tylko te z tutorialu na Marsie
const MARS_QUEST_ITEMS = new Set(["manual", "part_injector", "part_coil", "part_gasket"]);

let pendingDeleteItem = null;

function hideItemDeleteModal() {
  const modal = $("item-delete-modal");
  if (modal) {
    modal.style.display = "none";
    modal.classList.add("hidden");
  }
  pendingDeleteItem = null;
}

function showItemDeleteModal(sel, it) {
  const modal = $("item-delete-modal");
  const textEl = $("item-delete-modal-text");
  const confirmBtn = $("btn-confirm-delete-item");
  if (!modal || !confirmBtn) return;

  pendingDeleteItem = sel;
  if (textEl) {
    const qtyText = sel.inst.qty > 1 ? ` (ilość: ${sel.inst.qty})` : "";
    textEl.innerHTML = `Czy na pewno chcesz bezpowrotnie usunąć <strong style="color:#ef4444;">${it.name}${qtyText}</strong> z magazynu?<br><span style="font-size:0.85rem; color:#94a3b8;">Tej operacji nie można cofnąć.</span>`;
  }

  confirmBtn.onclick = () => {
    confirmDeleteSelectedItem();
  };

  modal.style.display = "flex";
  modal.classList.remove("hidden");
}

function confirmDeleteSelectedItem() {
  if (!pendingDeleteItem) return hideItemDeleteModal();
  const { view, inst } = pendingDeleteItem;
  const it = ITEMS[inst.id];
  const idx = view.cont.items.indexOf(inst);
  if (idx >= 0) {
    view.cont.items.splice(idx, 1);
    selected = null;
    say(`Usunięto z magazynu: ${it?.name || inst.id}.`, "hit");
    persist();
  }
  hideItemDeleteModal();
}

// Usuwa zaznaczony przedmiot z magazynu lub zestawu. Zakazy: kontener z zawartością, quest spoza Marsa.
function deleteSelected(sel) {
  if (!sel || !sel.inst) return;
  const inst = sel.inst;
  const it = ITEMS[inst.id];
  if (!it) return;

  // Przedmioty questowe: zablokowane poza gwarantowanymi przedmiotami tutorialu z Marsa
  if (it.quest && !MARS_QUEST_ITEMS.has(inst.id)) {
    return say(`Przedmiotu fabularnego nie można usunąć: ${it.name}.`, "warn");
  }

  // Kontenery z zawartością nie mogą być usunięte
  if (it.container && inst.inner && inst.inner.items && inst.inner.items.length > 0) {
    return say(`Najpierw opróżnij kontener: ${it.name}.`, "warn");
  }

  showItemDeleteModal(sel, it);
}

function moveBetween(from, to, inst) {
  const name = ITEMS[inst.id].name;
  if (to.opts.canMoveIn && !to.opts.canMoveIn(inst, from)) return say(`${to.opts.containerName || "Cel"} nie przyjmuje: ${name}.`, "warn");
  if (!quickMove(from, to, inst)) return say(`Brak miejsca: ${name}.`, "warn");
  say(`Przeniesiono: ${name}.`);
}

function clearLoadout() {
  const left = [];
  [...save.loadout.items].forEach((o) => {
    if (o.inner) {
      if (placeInstance(save.stash, o)) left.push(o);
      return;
    }
    if (addToContainer(save.stash, o.id, o.qty, { uses:o.uses, up: o.up, mods: o.mods })) left.push(o);
  });
  save.loadout.items = left;
  say("Zestaw odłożony do magazynu.");
  persist();
}

function repeatLoadout() {
  clearLoadout();
  let skipped = false;
  save.lastLoadout.forEach((r) => {
    const n = Math.min(r.qty, countItem(save.stash, r.id));
    if (n < r.qty) skipped = true;
    if (!n) return;
    if (ITEMS[r.id]?.type === "weapon") {
      for (let i = 0; i < n; i++) if (!moveStoredWeapon(r.id)) { skipped = true; break; }
      return;
    }
    removeById(save.stash, r.id, n);
    const left = addToContainer(save.loadout, r.id, n);
    if (left) {
      skipped = true;
      addToContainer(save.stash, r.id, left);
    }
  });
  say(skipped ? "Część poprzedniego zestawu niedostępna lub nie mieści się w plecaku." : "Poprzedni zestaw załadowany.", skipped ? "warn" : "");
  persist();
}

function rest() {
  const beforeRest=save.hp;
  if (typeof naturalHealBody === "function") {
    naturalHealBody(save, 300);
  } else {
    const medLvl = moduleLevel(save, "Medstation");
    let target = Math.ceil(save.maxHp * 0.5);
    if (medLvl === 1) target = Math.ceil(save.maxHp * 0.85);
    if (medLvl >= 2) target = save.maxHp;
    save.hp = target;
  }

  save.hp=Math.min(save.maxHp,save.hp+Math.floor(save.maxHp*deckComfort()/500));
  if(save.hp>beforeRest && save.lastVitalRest27!==(save.raids||0)){
    save.lastVitalRest27=save.raids||0;grantSkillXp(save,"witalnosc",2);
  }
  // Odpoczynek naładowuje jedzenie i picie do 35/50 na pasku (= 70 w skali 0-100). Wyżej nie obniża.
  save.hunger = Math.max(save.hunger ?? 100, 70);
  save.thirst = Math.max(save.thirst ?? 100, 70);
  markTour("rested");
  rollChopinLine();
  say(`Odpoczywasz w schronie (5 minut). Regeneracja HP i leczenie obrażeń ciała (${save.hp} / ${save.maxHp} HP).`, "hit");
  edgeGlow("heal");
  persist();
}

function startRaid(mapId) {
  const reason=mapLockReason(mapId);if(reason)return notifyUser(reason,true);
  const eq=save.equipped||{};
  if(!["ranged","ranged2","melee"].some(k=>eq[k]&&eq[k+"Up"]!=="x") &&
     !confirm("Nie masz założonej sprawnej broni. Zestaw kupisz w ekwipunku. Wyruszyć mimo to?")) return;
  if (save.hp < save.maxHp * 0.5 && !confirm(`Masz tylko ${Math.round((save.hp / save.maxHp) * 100)}% HP. Na pewno wyruszyć na rajd?`)) return;
  if (save.loadout.items.some((o) => ITEMS[o.id]?.container)) {
    return say("Kontenerów nie zabierasz na rajd. Odłóż je do magazynu.", "warn");
  }
  if (mapId === "vega") {
    // Lot na Wegę-7 zużywa 1 ogniwo paliwowe (ze schronu lub z zestawu)
    const src = countItem(save.stash, "fuel_cell") > 0 ? save.stash : save.loadout;
    if (countItem(src, "fuel_cell") < 1) return notifyUser("Brak paliwa: potrzebujesz 1x Ogniwo paliwowe.", true);
    removeById(src, "fuel_cell", 1);
    writeSave(save);
  }
  // Oczekujący start: rajd zamieni go na activeRaid przy pierwszym wejściu na stronę rajdu
  save.raidStart = mapId;
  rollChopinLine();
  writeSave(save);
  try {
    sessionStorage.removeItem("raidSnap");
  } catch (e) {
    /* nic do czyszczenia */
  }
  window.location.replace(`raid.html?map=${mapId}`);
}

// === SEKCJA: SYSTEM MISJI I ZLECEŃ (FILTRY & MAIN QUEST NEON) ===
let questFilterStatus = "active";
let questLocFilter = "all";

// Lokacja zadania: mapa, na której trzeba wykonać minigrę (terminal, hack, pamięć, przewody)
function questLocation(q) {
  return (q.task && q.task.map) || null;
}

let questLocOpen = false;

// Własna rozwijana lista w stylu gry (zamiast natywnego <select>)
function renderQuestLocSelect() {
  const box = $("qfilter-loc");
  if (!box) return;
  // wszystkie mapy z gry (nie tylko te z aktywnych zleceń), plus lokacje zleceń
  const ids = [...new Set([...Object.keys(MAPS || {}), ...QUESTS.map(questLocation)].filter((x) => x && x !== "test_arena"))]
    .sort((a, b) => ((MAPS[a] || {}).name || a).localeCompare((MAPS[b] || {}).name || b, "pl"));
  if (questLocFilter !== "all" && !ids.includes(questLocFilter)) questLocFilter = "all";
  const opts = [["all", "Wszystkie lokacje"]].concat(ids.map((id) => [id, (MAPS[id] || {}).name || id]));
  const cur = opts.find((o) => o[0] === questLocFilter) || opts[0];

  box.innerHTML = "";
  box.classList.toggle("open", questLocOpen);
  const head = document.createElement("button");
  head.type = "button";
  head.className = "gdrop-btn";
  head.textContent = cur[1];
  head.onclick = (e) => {
    e.stopPropagation();
    questLocOpen = !questLocOpen;
    renderQuestLocSelect();
  };
  const menu = document.createElement("div");
  menu.className = "gdrop-menu";
  opts.forEach(([id, label]) => {
    const it = document.createElement("button");
    it.type = "button";
    it.className = "gdrop-item" + (id === questLocFilter ? " sel" : "");
    it.textContent = label;
    it.onclick = (e) => {
      e.stopPropagation();
      questLocFilter = id;
      questLocOpen = false;
      renderQuests();
    };
    menu.appendChild(it);
  });
  box.append(head, menu);
}

// Zamknij listę po kliknięciu poza nią
document.addEventListener("click", () => {
  if (!questLocOpen) return;
  questLocOpen = false;
  renderQuestLocSelect();
});
let showCompletedQuests = false;


// Ładny checkbox „Pokaż ukończone”
function makeCompletedToggle() {
  const lab = document.createElement("label");
  lab.className = "chk";
  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.checked = showCompletedQuests;
  cb.onchange = () => {
    showCompletedQuests = cb.checked;
    renderAll();
  };
  const box = document.createElement("span");
  box.className = "chk-box";
  lab.append(cb, box, document.createTextNode(" Pokaż ukończone"));
  return lab;
}

function getQuestAvailability(q, s) {
  s.quests = s.quests || {};

  // Sprawdź czy handlarz jest odblokowany (zależy od poziomu modułu Komunikacji)
  if (typeof availableTraders === "function") {
    const activeTraders = availableTraders();
    const isTraderUnlocked = activeTraders.some((t) => t.id === q.traderId);
    if (!isTraderUnlocked) {
      return "locked_trader";
    }
  }

  const status = s.quests[q.id] || "available";
  if (status === "completed") return "completed";
  if (status === "active") return "active";

  if(q.isMain)return storyOpen(q,s)?"available":"locked_main";
  // Sprawdź czy handlarz odblokował dany tier
  const traderLvl = typeof getTraderTier === "function" ? getTraderTier(s, q.traderId) : 0;
  if (q.tier !== undefined && q.tier !== null && traderLvl < q.tier+1) {
    return "locked_tier";
  }

  // Sprawdź progresję faz w obrębie danego tieru handlarza
  const sameTierQuests = QUESTS.filter((x) => x.traderId === q.traderId && x.tier === q.tier && !x.isMain);
  const phase1Quests = sameTierQuests.filter((x) => x.phase === 1);
  const phase2Quests = sameTierQuests.filter((x) => x.phase === 2);
  const baseQuests = [...phase1Quests, ...phase2Quests];

  const phase1DoneCount = phase1Quests.filter((x) => s.quests[x.id] === "completed").length;
  const baseDoneCount = baseQuests.filter((x) => s.quests[x.id] === "completed").length;

  if (q.phase === 1) {
    return "available";
  }
  if (q.phase === 2) {
    if (phase1DoneCount >= 1) return "available";
    return "locked_phase";
  }
  if (q.phase === "final") {
    if (baseDoneCount >= baseQuests.length) return "available";
    return "locked_final";
  }

  return "available";
}

function filterQuestStatus(status) {
  questFilterStatus = status;
  ["offers","ready", "active","main","side","running"].forEach((st) => {
    const b = $(`qfilter-${st}`);
    if (b) {
      b.setAttribute("aria-pressed",String(st===status));
      if (st === status) b.classList.remove("ghost");
      else b.classList.add("ghost");
    }
  });
  renderQuests();
}

function createQuestCard(q, tr, status) {
  if(save.contractDecisions?.[q.id])q={...q,reward:questPayout(q,save.contractDecisions[q.id])};
  const panel = document.createElement("div");
  panel.className = "panel" + (q.isMain ? " main-quest-card" : "");
  panel.style.borderLeft = `4px solid ${tr.color || "#38bdf8"}`;

  const top = document.createElement("div");
  top.style.display = "flex";
  top.style.justifyContent = "space-between";
  top.style.alignItems = "center";
  top.style.marginBottom = "6px";
  top.style.flexWrap="wrap";

  const titleH = document.createElement("h3");
  titleH.style.margin = "0";
  titleH.textContent = q.title;
  if(q.isMain){
    const chain=QUESTS.filter(x=>x.isMain&&x.traderId===q.traderId);
    titleH.textContent=(chain.findIndex(x=>x.id===q.id)+1)+" / "+chain.length+" · "+q.title;
  }

  if(partial42(q))mark42(titleH);
  const badge = document.createElement("span");
  badge.className = "term-badge";
  badge.style.borderColor = tr.color || "#38bdf8";
  badge.style.color = tr.color || "#38bdf8";

  let tierLabel = q.isMain ? "MISJA GŁÓWNA" : `POBOCZNA · TIER ${q.tier+1}`;
  if (q.phase === "final") tierLabel += " // OSTATECZNA";

  const statusLabel = status === "completed" ? "ZAKOŃCZONE" : status === "active" ? "W TRAKCIE" : "DOSTĘPNE";
  badge.textContent = `[${tierLabel}] // ${statusLabel}`;
  // Zadania wymagające konkretnej mapy (przedmioty fabularne, wyjście, zadanie w rajdzie): pod etykietą nazwa mapy
  // Każda mapa ma swoje cele (wyjście, przedmioty fabularne, zadanie w rajdzie). Gdy wszystkie cele z mapy są zrobione, nazwa się przekreśla.
  const carriedMap = (save.questCarry || {})[q.id] || {};
  const mapGoals = {};
  const addGoal = (mid, done) => {
    if (!mid || !MAPS[mid]) return;
    mapGoals[mid] = mapGoals[mid] === undefined ? done : mapGoals[mid] && done;
  };
  if (q.mustExtract) addGoal(q.mustExtract, !!(save.questExtract || {})[q.id]);
  const itemsByMap = {};
  (q.questItems || []).forEach((qi) => (itemsByMap[qi.map] = itemsByMap[qi.map] || []).push(qi));
  Object.keys(itemsByMap).forEach((mid) => addGoal(mid, itemsByMap[mid].every((qi) => (carriedMap[qi.id] || 0) >= qi.qty)));
  if (q.task && q.task.map) addGoal(q.task.map, !!(save.taskDone || {})[q.id]);
  for(const r of q.req){
    const src=CONTRACT_SUPPLY[r.id];
    if(src&&contractNeedsRaid(q,r))addGoal(src[0],questItemHeld(q,r)>=r.qty&&(!contractNeedsRaid(q,r)||(carriedMap[r.id]||0)>=contractRaidQty(q,r)));
  }
  const reqMaps = Object.keys(mapGoals);
  if (reqMaps.length) {
    const mapLine = document.createElement("div");
    mapLine.style.fontSize = "0.72rem";
    mapLine.style.textAlign = "right";
    mapLine.style.marginTop = "3px";
    mapLine.style.color = "#94a3b8";
    reqMaps.forEach((mid, i) => {
      if (i) mapLine.append(" / ");
      const sp = document.createElement("span");
      sp.textContent = `[${MAPS[mid].name}]`;
      if (mapGoals[mid]) {
        sp.style.textDecoration = "line-through";
        sp.style.opacity = "0.5";
      }
      mapLine.append(sp);
    });
    badge.append(document.createElement("br"), mapLine);
  }
  top.append(titleH, badge);

  const traderLine = document.createElement("div");
  traderLine.style.fontSize = "0.85rem";
  traderLine.style.color = tr.color || "#94a3b8";
  traderLine.style.fontWeight = "bold";
  traderLine.style.marginBottom = "6px";
  traderLine.textContent = `Zleceniodawca: ${tr.name}`;

  const desc = document.createElement("p");
  desc.style.margin = "4px 0 8px 0";
  desc.textContent = q.desc;
  if(!q.isMain){
    const voice=document.createElement("blockquote");
    voice.textContent="„"+sideLine(q)+"”";voice.className="sideVoice";desc.prepend(voice);
  }

  // Postęp wymaganych zasobów
  const reqBox = document.createElement("div");
  reqBox.style.fontSize = "0.88rem";
  reqBox.style.marginBottom = "8px";
  reqBox.style.padding = "6px 8px";
  reqBox.style.background = "rgba(15, 23, 42, 0.6)";
  reqBox.style.borderRadius = "4px";

  let allReqsMet = true;
  const heldAll = q.req.every((r) => questItemHeld(q, r) >= r.qty);
  if (!heldAll) allReqsMet = false;
  // Pochodzenie sprawdzamy tylko przy wskazanych celach.

  const carriedNow = (save.questCarry || {})[q.id] || {};
  const reqLines = q.req.map((r) => {
    if(status==="active"&&ITEMS[r.id]?.quest && ITEMS[r.id].owner41===q.id){
      const have=Math.min(r.qty,questItemHeld(q,r)),given=save.questGiven41?.[q.id]?.[r.id]||0;
      const pending=have-given;
      const label=given>=r.qty?"✓ Oddano":given?"Oddano "+given+"/"+r.qty+" · Wyniesiono":"Wyniesiono";
      return `<div class="handoff41"><span aria-hidden="true">${ITEM_ICONS[r.id]||""}</span><b>${ITEMS[r.id].name}</b><span>${label} ${have}/${r.qty}</span>${pending>0?'<button class="sm" data-give41="'+r.id+'">Oddaj'+(pending>1?' ×'+pending:'')+'</button>':''}</div>`;
    }
    const plainName = ITEMS[r.id]?.name || r.id;
    const itemName = ITEMS[r.id]?.quest ? `<span style="color:#f59e0b; font-weight:bold;">${plainName}</span>` : plainName;
    if (contractNeedsRaid(q,r)) {
      const target=contractRaidQty(q,r);
      const got = Math.min(target, carriedNow[r.id] || 0);
      const held=questItemHeld(q,r);
      const metC = got >= target;
      if (!metC || held<r.qty) allReqsMet = false;
      return `<span style="color:${metC ? '#4ade80' : '#f87171'}">${metC ? '[OK]' : '[BRAK]'} Wyniesiono · ${itemName} ${got}/${target}${ITEMS[r.id]?.quest?"":"</span><br><span style=\"color:"+(held>=r.qty?"#4ade80":"#f87171")+"\">Oddaj · "+itemName+" "+held+"/"+r.qty}</span>`;
    }
    const have = questItemHeld(q,r);
    const isMet = have >= r.qty;
    if (!isMet) allReqsMet = false;
    return `<span style="color:${isMet ? '#4ade80' : '#f87171'}">${isMet ? '[OK]' : '[BRAK]'} Oddaj · ${itemName}: ${have} / ${r.qty}</span>`;
  });
  if (q.needModule) {
    const lvl = moduleLevel(save, q.needModule.id);
    const okMod = lvl >= q.needModule.level;
    if (!okMod) allReqsMet = false;
    const modName = (SHIP_MODULES.find((m) => m.id === q.needModule.id) || {}).name || q.needModule.id;
    reqLines.push('<span style="color:' + (okMod ? "#4ade80" : "#f87171") + '">' + (okMod ? "[OK]" : "[BRAK]") + " Ulepsz: " + modName + " do poziomu " + q.needModule.level + " (teraz " + lvl + ")</span>");
  }
  if (q.mustExtract) {
    const exOk = !!(save.questExtract || {})[q.id];
    if (!exOk) allReqsMet = false;
    const exName = (MAPS[q.mustExtract] || {}).name || q.mustExtract;
    reqLines.push('<span style="color:' + (exOk ? "#4ade80" : "#f87171") + '">' + (exOk ? "[OK]" : "[BRAK]") + " Wyjdź ewakuacją z: " + exName + "</span>");
  }
  if (q.kill) {
    const killed = !!(save.kills || {})[q.kill];
    if (!killed) allReqsMet = false;
    const kName = (ENEMIES[q.kill] || {}).name || q.kill;
    reqLines.push('<span style="color:' + (killed ? "#4ade80" : "#f87171") + '">' + (killed ? "[OK]" : "[BRAK]") + " Pokonaj: " + kName + " (" + (killed ? 1 : 0) + "/1)</span>");
  }
  if (q.killsWithHelmet) {
    const have = Math.min(save.helmetKills || 0, q.killsWithHelmet.count);
    const hOk = have >= q.killsWithHelmet.count;
    if (!hOk) allReqsMet = false;
    reqLines.push('<span style="color:' + (hOk ? "#4ade80" : "#f87171") + '">' + (hOk ? "[OK]" : "[BRAK]") + " Pokonaj wrogów w hełmie balistycznym: " + have + "/" + q.killsWithHelmet.count + "</span>");
  }
  if (q.task) {
    const termDone = !!(save.taskDone || {})[q.id];
    if (!termDone) allReqsMet = false;
    reqLines.push(
      `<span style="color:${termDone ? '#4ade80' : '#22d3ee'}">${termDone ? '[OK]' : '[BRAK]'} ${q.task.label} · ${MAPS[q.task.map]?.name || q.task.map} · ${MAPS[q.task.map]?.nodes[q.task.node]?.name || q.task.node}</span>`
    );
  }
  for(const r of q.req){
    const src=CONTRACT_SUPPLY[r.id], qi=q.questItems?.find(i=>i.id===r.id);
    if(qi&&(save.questGiven41?.[q.id]?.[r.id]||0)>=r.qty)continue;
    if(!src&&!qi||!qi&&questItemHeld(q,r)>=r.qty&&!contractNeedsRaid(q,r))continue;
    const [mid,nid]=src||[qi.map,qi.node];
    reqLines.push((qi?"Cel · ":"Źródło · ")+ITEMS[r.id].name+" → "+MAPS[mid].name+" · "+MAPS[mid].nodes[nid].name);
  }
  for(const mid of reqMaps){
    const reason=mapLockReason(mid);
    if(reason&&!mapGoals[mid])reqLines.push(MAPS[mid].name+" · "+reason);
  }
  reqBox.innerHTML = `<strong>Wymagane zasoby:</strong><div style="display:flex; flex-direction:column; gap:3px; margin-top:4px;">` + reqLines.map((l) => `<div>${l}</div>`).join("") + `</div>`;

  reqBox.querySelectorAll("[data-give41]").forEach(b=>{
    b.onclick=()=>giveStory41(q.id,b.dataset.give41);
  });

  // Nagroda
  const rewardBox = document.createElement("div");
  rewardBox.style.fontSize = "0.85rem";
  rewardBox.style.color = "#38bdf8";
  rewardBox.style.marginBottom = "10px";
  const repReward = q.reward.rep || 30;
  let rewardText = `Nagroda: +${q.reward.credits} kr, +${q.reward.xp} XP, +${repReward} Reputacji`;
  if (q.reward.item && ITEMS[q.reward.item]) {
    rewardText += `, ${ITEMS[q.reward.item].name}${q.reward.itemQty > 1 ? ` x${q.reward.itemQty}` : ""}`;
  }
  if (q.reward.bonusItem && ITEMS[q.reward.bonusItem]) rewardText += `, ${ITEMS[q.reward.bonusItem].name}`;
  if(closingOffers[q.id]&&status!=="completed")rewardText+=" · Przy odbiorze wybierzesz dodatkowo 250 kr lub 75 XP";
  rewardBox.textContent = rewardText;

  // Przyciski akcji
  const actionRow = document.createElement("div");
  actionRow.className = "btn-row";

  if (status === "completed") {
    const doneLabel = document.createElement("span");
    doneLabel.style.color = "#10b981";
    doneLabel.style.fontWeight = "bold";
    doneLabel.textContent = "[ZLECENIE WYKONANE I ODEBRANE]";
    actionRow.appendChild(doneLabel);
  } else if (!q.isMain&&status==="available"){
    actionRow.appendChild(btn("Przyjmij zlecenie",()=>takeSide(q),"primary-btn"));
  } else if (q.isMain && status === "available") {
    actionRow.appendChild(btn("Porozmawiaj z handlarzem", () => playOfferDialogue(q), "primary-btn"));
  } else if (status === "active") {
    // Rozmowa z handlarzem dotyczy wyłącznie zleceń głównych; tierowe oddaje się bez dialogu
    if (q.isMain) {
      const ready = !mainBlocker(q);
      actionRow.appendChild(
        btn(
          ready ? "Porozmawiaj i oddaj zlecenie" : "Zbierz wymagane przedmioty...",
          () => playDoneDialogue(q),
          ready ? "primary-btn" : "ghost",
          !ready
        )
      );
    } else {
      actionRow.appendChild(
        btn(
          allReqsMet ? "Oddaj zlecenie i odbierz nagrodę" : "Zbierz wymagane przedmioty...",
          () => turnInQuest(q.id),
          allReqsMet ? "primary-btn" : "ghost",
          !allReqsMet
        )
      );
    }
  }

  // Nowe zlecenie mruga, dopóki nie najedziemy na nie myszką
  if (save.questNew && save.questNew[q.id]) {
    panel.classList.add("quest-new");
    panel.addEventListener(
      "mouseenter",
      () => {
        panel.classList.remove("quest-new");
        delete save.questNew[q.id];
        writeSave(save);
      },
      { once: true }
    );
  }

  panel.append(top, traderLine, desc, reqBox, rewardBox, actionRow);
  return panel;
}

function renderQuests() {
  const box = $("quests-list");
  if (!box || typeof QUESTS === "undefined") return;
  box.innerHTML = "";
  save.quests = save.quests || {};


  const slot = $("qchk-slot");
  if (slot) {
    slot.hidden=questFilterStatus==="offers";
    slot.innerHTML = "";
    slot.appendChild(makeCompletedToggle());
  }

  renderQuestLocSelect();
  const list = QUESTS.filter((q) => {
    if(questFilterStatus==="main"&&!q.isMain||questFilterStatus==="side"&&q.isMain||questFilterStatus==="running"&&save.quests[q.id]!=="active")return false;
    if (questLocFilter !== "all" && !questMapSet(q).includes(questLocFilter)) return false;
    const avail = getQuestAvailability(q, save);
    if (questFilterStatus==="offers") return avail==="available";
    if (avail.startsWith("locked")) return false;

    const status = save.quests[q.id] || "available";
    if (status === "completed") return showCompletedQuests;

    if (questFilterStatus === "ready") return status === "active" && questReady(q);
    if(status==="available")return true;
    return status === "active";
  });

  if (!list.length) {
    box.innerHTML='<p class="hint">'+(questFilterStatus==="side"?"Brak ofert dla tych filtrów. Sprawdź poziom reputacji i ukończ wcześniejsze etapy w drzewie handlarzy.":"Brak misji dla wybranych filtrów.")+'</p>';
    return;
  }

  list.sort((a,b)=>Number(!!b.isMain)-Number(!!a.isMain)||Number(save.quests[b.id]==="active")-Number(save.quests[a.id]==="active"));
  board26(box,list);
}

// Zabójstwa wymagane przez zlecenie: cel (q.kill) i/lub liczba zabójstw w hełmie (q.killsWithHelmet)
function killTargetLabel(q) {
  if (!q.kill && q.killsWithHelmet) return `wrogów w hełmie balistycznym (${q.killsWithHelmet.count})`;
  return (ENEMIES[q.kill] || {}).name || q.kill || "";
}

// Jedyne źródło prawdy o gotowości do oddania (zgodne z turnInQuest i mainBlocker)
function partial42(q){
  return save.quests?.[q.id]==="active" && q.req.some(r=>
    ITEMS[r.id]?.quest && ITEMS[r.id].owner41===q.id &&
    Math.min(r.qty,save.questCarry?.[q.id]?.[r.id]||0)>(save.questGiven41?.[q.id]?.[r.id]||0)
  ) && !questReady(q);
}
function mark42(el){
  const badge=document.createElement("span");
  badge.className="partial42";
  badge.textContent="!";
  badge.title="Możesz już oddać przedmiot fabularny. Pozostały inne cele misji.";
  badge.setAttribute("role","img");
  badge.setAttribute("aria-label",badge.title);
  el.appendChild(badge);
}

function questReady(q) {
  if (mainBlocker(q) !== null) return false;
  return true;
}

function questKillsDone(q) {
  if (q.kill && !(save.kills || {})[q.kill]) return false;
  if (q.killsWithHelmet && (save.helmetKills || 0) < q.killsWithHelmet.count) return false;
  return true;
}

// questCarry to łączna liczba wyniesionych sztuk. Pokwitowanie blokuje ich ponowne oddanie.
function giveStory41(questId,itemId){
  const q=QUESTS.find(x=>x.id===questId),it=ITEMS[itemId];
  if(!q||save.quests?.[questId]!=="active"||!it?.quest||it.owner41!==questId)return false;
  const r=q.req.find(x=>x.id===itemId);
  if(!r||!q.questItems?.some(x=>x.id===itemId))return false;
  const have=Math.min(r.qty,save.questCarry?.[questId]?.[itemId]||0);
  const old=save.questGiven41?.[questId]?.[itemId]||0;
  if(have<=old)return false;
  const row=(save.questGiven41??={})[questId]??={};
  row[itemId]=have;
  try{writeSave(save)}catch(e){
    row[itemId]=old;
    notifyUser("Nie udało się zapisać przekazania.",true);
    return false;
  }
  renderAll();
  notifyUser("Oddano · "+it.name+" ×"+(have-old),false);
  return true;
}

function turnInQuest(questId,result) {
  const base=QUESTS.find(x=>x.id===questId);
  if(!base||closingOffers[questId]&&!["pay","lesson"].includes(result))return;
  const q={...base,reward:questPayout(base,result)};
  if (save.quests[questId] !== "active") return;
  if (!questKillsDone(q)) return notifyUser(`Najpierw pokonaj: ${killTargetLabel(q)}.`, true);
  if (q.mustExtract && !(save.questExtract || {})[q.id]) {
    const mapName = (MAPS[q.mustExtract] || {}).name || q.mustExtract;
    return notifyUser(`Najpierw wyjdź ewakuacją z mapy: ${mapName}.`, true);
  }
  if (q.needModule && moduleLevel(save, q.needModule.id) < q.needModule.level) {
    return notifyUser("Najpierw ulepsz wymagany moduł bazy.", true);
  }
  if (q.task && !(save.taskDone || {})[q.id]) {
    return notifyUser(`Najpierw wykonaj zadanie w rajdzie (${q.task.label}).`, true);
  }

  const needsCarry = q.req.some(r=>contractNeedsRaid(q,r));
  if (needsCarry) {
    const carried = (save.questCarry || {})[q.id] || {};
    const okCarry = q.req.every((r) => !contractNeedsRaid(q,r)||(carried[r.id] || 0) >= contractRaidQty(q,r));
    if (!okCarry) {
      return notifyUser("Najpierw ewakuuj się z wymaganymi przedmiotami (zobacz wymagania zlecenia).", true);
    }
  }

  const canTurnIn = q.req.every((r) => questItemHeld(q, r) >= r.qty);

  if (!canTurnIn) return notifyUser("Nie posiadasz wszystkich wymaganych przedmiotów.", true);

  q.req.forEach((r) => {
    if (ITEMS[r.id]?.quest) {
      // Resztę fabularnych przekazujemy razem z misją. Poniżej usuwamy cały rejestr tej misji.
      return;
    }
    let needed = r.qty;
    const inLoad = countItem(save.loadout, r.id);
    if (inLoad > 0) {
      const take = Math.min(needed, inLoad);
      removeById(save.loadout, r.id, take);
      needed -= take;
    }
    if (needed > 0 && save.pocket) {
      const inPocket = countItem(save.pocket, r.id);
      if (inPocket > 0) {
        const takeP = Math.min(needed, inPocket);
        removeById(save.pocket, r.id, takeP);
        needed -= takeP;
      }
    }
    if (needed > 0) {
      removeById(save.stash, r.id, needed);
    }
  });

  save.credits += q.reward.credits;
  const ups = grantXp(save, q.reward.xp);
  if (q.reward.item && ITEMS[q.reward.item]) {
    addToContainer(save.stash, q.reward.item, q.reward.itemQty || 1);
  }
  if (q.reward.bonusItem && ITEMS[q.reward.bonusItem]) {
    addToContainer(save.stash, q.reward.bonusItem, 1);
  }

  if(result)(save.contractDecisions??={})[questId]=result;
  save.quests[questId] = "completed";
  if (q.isMain) advanceGameDate(7); // każde zakończone zadanie główne: +7 dni
  if (save.questCarry) delete save.questCarry[questId];
  if (save.questGiven41) delete save.questGiven41[questId];
  if (save.questExtract) delete save.questExtract[questId];
  save.completedQuests = save.completedQuests || [];
  if (!save.completedQuests.includes(questId)) save.completedQuests.push(questId);

  // Dodawanie reputacji u handlarza
  save.traderRep = save.traderRep || {};
  const prevTier = typeof getTraderTier === "function" ? getTraderTier(save, q.traderId) : 0;
  const repGain = q.reward.rep || 30;
  save.traderRep[q.traderId] = (save.traderRep[q.traderId] || 0) + repGain;
  const note=MAIN_DIALOGS[q.id]?.mail||deckVoices[Number(q.traderId.slice(-1))-1];
  const payout=[q.reward.credits+' kr',q.reward.xp+' XP','+'+repGain+' rep.'];
  if(ITEMS[q.reward.item])payout.push(ITEMS[q.reward.item].name+' ×'+(q.reward.itemQty||1));
  if(ITEMS[q.reward.bonusItem])payout.push(ITEMS[q.reward.bonusItem].name);
  deckMail(q.traderId,note+' • '+q.title+' · '+payout.join(' · '));
  const newTier = typeof getTraderTier === "function" ? getTraderTier(save, q.traderId) : 0;

  const trObj = TRADERS.find((t) => t.id === q.traderId);
  let repMsg = ` (+${repGain} Reputacji u ${trObj ? trObj.name : "handlarza"})`;
  if (newTier > prevTier) {
    repMsg += ` ➔ Awans do Tier ${newTier}.`;
    for(const m of Object.values(MAPS))if(m.unlock?.trader===q.traderId && m.unlock.tier>prevTier && m.unlock.tier<=newTier)
      repMsg+=" Spełniono wymóg reputacji dla "+m.name+".";
    edgeGlow("level");
  }

  say(`Zlecenie "${q.title}" zakończone sukcesem! Nagroda: +${q.reward.credits} kr, +${q.reward.xp} XP${repMsg}${ups ? ` (Awans na poziom ${save.level}!)` : ""}.`, "hit");
  edgeGlow("extract");
  persist();
}



// === SEKCJA: IMPLEMENTACJA KODÓW HASH (minigra "Protokół Hash") ===
// 3 rundy. Każda runda pokazuje ciąg znaków (3, 4, 5). Po chwili kod znika i trzeba
// kliknąć te znaki w siatce 4x4 w dobrej kolejności. Trzy życia; błąd resetuje rundę.
function startHashMinigame(view, inst) {
  if (!inst || inst.id !== "hash_codes") return;
  if (document.getElementById("hash-mg")) return;
  const HEX = "0123456789ABCDEF";
  const ROUNDS = 3;
  let round = 1;
  let lives = 3;
  let step = 0;
  let target = [];
  let cells = [];
  let clicked = new Set();
  let busy = true;

  const ov = document.createElement("div");
  ov.id = "hash-mg";
  ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.85);display:flex;align-items:center;justify-content:center;z-index:9999;";
  const box = document.createElement("div");
  box.className = "panel";
  box.style.cssText = "min-width:320px;max-width:420px;text-align:center;border:1px solid #38bdf8;padding:16px;";
  ov.appendChild(box);
  document.body.appendChild(ov);

  const onKey = (e) => {
    if (e.key === "Escape") close();
  };
  const close = () => {
    document.removeEventListener("keydown", onKey);
    ov.remove();
  };
  document.addEventListener("keydown", onKey);

  const rnd = () => HEX[Math.floor(Math.random() * HEX.length)];

  function newRound() {
    const len = 2 + round;
    target = Array.from({ length: len }, rnd);
    const pos = [...Array(16).keys()].sort(() => Math.random() - 0.5).slice(0, len);
    cells = Array.from({ length: 16 }, rnd);
    pos.forEach((p, i) => (cells[p] = target[i]));
    clicked = new Set();
    step = 0;
    showTarget();
  }

  function header(text) {
    const h = document.createElement("h3");
    h.textContent = "Protokół Hash - implementacja kodów";
    const info = document.createElement("p");
    info.className = "hint";
    info.textContent = `Runda ${round}/${ROUNDS} · Życia: ${"♥".repeat(lives)}${"·".repeat(3 - lives)}`;
    const msg = document.createElement("p");
    msg.style.minHeight = "1.4em";
    msg.textContent = text || "";
    box.replaceChildren(h, info, msg);
    return msg;
  }

  function showTarget() {
    busy = true;
    const msg = header("Zapamiętaj kod:");
    const code = document.createElement("div");
    code.style.cssText = "font-family:monospace;font-size:1.8rem;letter-spacing:.4em;color:#38bdf8;margin:14px 0;";
    code.textContent = target.join(" ");
    box.appendChild(code);
    setTimeout(() => {
      if (!ov.isConnected) return;
      code.textContent = "? ? ?";
      msg.textContent = "Kod ukryty. Znajdź znaki w siatce w dobrej kolejności.";
      showGrid();
    }, 2800 + round * 400);
  }

  function showGrid() {
    busy = false;
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px;";
    cells.forEach((ch, idx) => {
      const b = document.createElement("button");
      b.className = "sm ghost";
      b.style.fontFamily = "monospace";
      b.style.margin = "0";
      b.textContent = ch;
      b.dataset.idx = String(idx);
      b.onclick = () => pick(idx, b);
      grid.appendChild(b);
    });
    box.appendChild(grid);
  }

  function pick(idx, btnEl) {
    if (busy || clicked.has(idx)) return;
    const msgEl = box.querySelector("p:last-of-type") || null;
    if (cells[idx] === target[step]) {
      clicked.add(idx);
      btnEl.disabled = true;
      btnEl.classList.add("primary-btn");
      step++;
      if (step === target.length) {
        busy = true;
        if (round >= ROUNDS) return win();
        round++;
        const m = header("Kod przyjęty. Kolejna runda...");
        setTimeout(() => ov.isConnected && newRound(), 900);
        return m;
      }
    } else {
      lives--;
      if (lives <= 0) return lose();
      busy = true;
      const m = header(`Błąd protokołu! Pozostało prób: ${lives}. Runda startuje od nowa.`);
      setTimeout(() => ov.isConnected && showTarget(), 1400);
      return m;
    }
    return msgEl;
  }

  function win() {
    close();
    consumeInst(view.cont, inst, 1);
    save.hashImplemented = true;
    persist();
    say("[HASH] Kody zaimplementowane. System anty-statkowy na Tau Ceti f zaakceptuje statek.", "hit");
    edgeGlow("tech");
  }

  function lose() {
    close();
    say("[HASH] Protokół odrzucony. Kody nie zostały zaimplementowane. Spróbuj ponownie.", "warn");
  }

  newRound();
}


// === SEKCJA: POŁĄCZENIE Z HANDLARZEM ===
// Na razie tylko standardowa odpowiedź. Treści rozmów dojdą później (system dialogów w dialogue.js).
function ensureCharacters() {
  TRADERS.forEach((t) => {
    CHARACTERS[t.id] = CHARACTERS[t.id] || { name: t.name, portrait: null };
  });
  CHARACTERS.player = { name: (save && save.name) || "Ty", portrait: null };
  CHARACTERS.brief = {name:"Dziennik • cele misji",portrait:null};
  CHARACTERS.narrator = { name: "", portrait: null };
}

// Linie z danych: t = handlarz, n = narrator, p = gracz; wybory zostają jako choice
function crewBrief(q,pending=false){
  const lines=[], held=save.questCarry?.[q.id]||{};
  if(q.needModule&&(!pending||moduleLevel(save,q.needModule.id)<q.needModule.level))
    lines.push((SHIP_MODULES.find(m=>m.id===q.needModule.id)?.name||q.needModule.id)+' • poz. '+q.needModule.level);
  if(q.task&&(!pending||!save.taskDone?.[q.id])){
    const m=MAPS[q.task.map];
    lines.push(q.task.label+' • '+m.name+' / '+m.nodes[q.task.node].name);
  }
  if(q.kill&&(!pending||!save.kills?.[q.kill]))lines.push('Cel • '+ENEMIES[q.kill].name);
  if(q.killsWithHelmet){
    const n=q.killsWithHelmet.count-(pending?save.helmetKills||0:0);
    if(n>0)lines.push('Załóż '+ITEMS[q.killsWithHelmet.helmet].name+' i pokonaj wrogów • '+n);
  }
  const carry=[],deliver=[];
  for(const r of q.req){
    const n=r.qty-(pending?questItemHeld(q,r):0);
    const c=contractRaidQty(q,r)-(pending?(held[r.id]||0):0);
    if(c>0)carry.push(ITEMS[r.id].name+" ×"+c);
    if(n>0&&!ITEMS[r.id]?.quest)deliver.push(ITEMS[r.id].name+" ×"+n);
  }
  if(carry.length)lines.push('Do wyniesienia z rajdu • '+carry.join(', '));
  if(deliver.length)lines.push('Do oddania z dowolnego źródła • '+deliver.join(', '));
  if(q.mustExtract&&(!pending||!save.questExtract?.[q.id]))lines.push('Ewakuacja • '+MAPS[q.mustExtract].name);
  return lines;
}
function crewIntro(id){
  save.metTraders??={};
  if(save.metTraders[id])return [];
  save.metTraders[id]=true;
  return [{speaker:id,text:CREW_VOICE[id].intro}];
}
function mainDialogLines(q,part){
  const id=q.traderId,voice=CREW_VOICE[id],d=MAIN_DIALOGS[q.id];
  const t=text=>({speaker:id,text}),p=text=>({speaker:'player',text});
  if(!d)return [t(part==='offer'?q.desc:'Potwierdzam odbiór.')];
  const scene=scenes20[q.id];
  const extra=scene?[p(scene[0]),t(scene[1])]:[];
  if(part==="done")return settleLines(q,[t(d.end),p(d.follow),t(d.answer),...(scene?[p(scene[2]),t(scene[3])]:[])]);
  const goals=crewBrief(q);
  const items=goals.filter(x=>x.startsWith('Do wyniesienia'));
  const actions=goals.filter(x=>!items.includes(x));
  const choice=[
    {label:d.ask,text:d.ask,lines:[t(d.reply)]},
    {label:voice.ask,text:voice.ask,lines:[t(voice.reply),...[actions,items].filter(a=>a.length).map(a=>({speaker:'brief',text:a.join('\n')}))]}
  ];
  const past=save.contractDecisions||{};
  const reply={
    q1_titan_tissue:past.q0_supplies==="lesson"?"Ten szew z wczoraj trzyma. Pomarańcza ma się świetnie. Z pacjentem z Izolacji jest gorzej.":null,
    saga_trader2_1:past.mt_trader2_terminal==="lesson"?"Pamiętasz siódemkę na starej trójce? Widziałem dziś drugą taką, na kwicie z Tau.":null,
    saga_trader4_1:past.mt_trader4_terminal==="lesson"?"Dziewczyna z Hab-4 mówi, że przeszliście ten skrót suchą nogą. Nieźle. Mnie do dziś skrzypi lewy but.":null,
    saga_trader5_1:past.mt_trader5_terminal==="lesson"?"Znowu przydała się sztuczka z odbiciem. Tym razem złapałem w szybie numer nadajnika.":null
  }[q.id];
  const lines=[...crewIntro(id),...(reply?[t(reply)]:[]),t(d.start),...extra,{choice}];
  if(q.id==="q1_titan_filter")lines.push(t("Jeszcze jedno. Mógłbym puścić drugi obwód do kuchni. Masz miejsce na dwa przewody?"),{choice:[
    {label:"Wezmę przewody z rajdu.  ·  +2 przewody, +200 kr",text:"Dorzucę dwa przewody. Kuchnia też musi oddychać.",result:"wires",lines:[t("Dopisuję dwieście. Kucharz obiecał mi za to miesiąc zupy. Odważny człowiek.")]},
    {label:"Zostańmy przy filtrze.  ·  Bez zmian",text:"Borys, ledwo mieszczę filtr.",result:"standard",lines:[t("Jasne, nie upychaj go na siłę. Jak pęknie ramka, to po robocie.")]}
  ]});
  return lines;
}

// Co jeszcze blokuje oddanie głównej misji (null = gotowa do oddania)
// Przedmioty fabularne nie wracają do magazynu po rajdzie, więc liczy się to, co wyniesiono (questCarry).
function questItemHeld(q, r) {
  if (ITEMS[r.id]?.quest) return ((save.questCarry || {})[q.id] || {})[r.id] || 0;
  return countItem(save.stash, r.id) + countItem(save.loadout, r.id) + countItem(save.pocket || { items: [] }, r.id);
}

function mainBlocker(q) {
  if (!questKillsDone(q)) return `Pokonaj: ${killTargetLabel(q)}.`;
  if (q.needModule && moduleLevel(save, q.needModule.id) < q.needModule.level) return "Ulepsz wymagany moduł bazy.";
  if (q.task && !(save.taskDone || {})[q.id]) return `Wykonaj zadanie w rajdzie: ${q.task.label}.`;
  // Zlecenia tier 0 (poza głównymi) nie wymagają wyniesienia z rajdu, tak jak w turnInQuest()
  if(q.mustExtract&&!save.questExtract?.[q.id])return "Ewakuuj się z lokacji "+MAPS[q.mustExtract].name+".";
  if (q.req.some(r=>contractNeedsRaid(q,r))) {
    const carried = (save.questCarry || {})[q.id] || {};
    if (!q.req.every((r) => !contractNeedsRaid(q,r)||(carried[r.id] || 0) >= contractRaidQty(q,r))) return "Ewakuuj się z wymaganymi przedmiotami.";
  }
  if (!q.req.every((r) => questItemHeld(q, r) >= r.qty)) return "Zbierz wymagane przedmioty.";
  return null;
}

function acceptMainQuest(q) {
  if ((save.quests[q.id] || "available") !== "available") return;
  if (getQuestAvailability(q, save) !== "available") return;
  save.quests[q.id] = "active";
  save.questNew = save.questNew || {};
  delete save.questNew[q.id];
  say(`Przyjęto misję: ${q.title}.`, "hit");
  persist();
}

function playOfferDialogue(q) {
  ensureCharacters();
  DIALOGUES["main_offer_" + q.id] = mainDialogLines(q, "offer");
  playDialogue("main_offer_" + q.id, lines => {
    rememberDialog(q.traderId, lines.filter(l=>!l.choice));
    const option=lines.find(l=>l.result)?.result;
    if(q.id==="q1_titan_filter"&&option&&getQuestAvailability(q,save)==="available"){
      (save.contractDecisions??={})[q.id]=option;applyFilterChoice(save);
    }
    acceptMainQuest(q);
  });
}

function playDoneDialogue(q) {
  const blocker = mainBlocker(q);
  if (blocker) return say(blocker, "warn");
  ensureCharacters();
  DIALOGUES["main_done_" + q.id] = mainDialogLines(q, "done");
  playDialogue("main_done_"+q.id, lines=>{
    const result=lines.find(l=>l.result)?.result;
    if(closingOffers[q.id]&&!result)return;
    rememberDialog(q.traderId,lines.map(({speaker,text})=>({speaker,text})));
    turnInQuest(q.id,result);
  });
}

// „Połącz się”: oddanie aktywnej misji, przyjęcie nowej misji albo krótka rozmowa
function connectTrader(tr) {
  ensureCharacters();
  // 1. Sprawdź aktywne misje tego handlarza gotowe do oddania (główne lub tierowe z dialogiem)
  const myQuests = QUESTS.filter((q) => q.traderId === tr.id);
  const activeReady = myQuests.find((q) => {
    if (!q.isMain || save.quests[q.id] !== "active") return false;
    return !mainBlocker(q);
  });
  if (activeReady) {
    return playDoneDialogue(activeReady);
  }

  // 2. Jeśli jest dostępna misja główna - zaoferuj dialog
  const mains = myQuests.filter((q) => q.isMain);
  const nextMain = mains.find((q) => (save.quests[q.id] || "available") === "available" && getQuestAvailability(q, save) === "available");
  if (nextMain) return playOfferDialogue(nextMain);

  // 3. Aktywne główne zlecenie, którego gracz jeszcze nie skończył: przypomnienie bez nazwy zlecenia
  const blockedMain = myQuests.find((q) => q.isMain && save.quests[q.id] === "active" && mainBlocker(q));
  if (blockedMain) {
    const pending=crewBrief(blockedMain,true);
    return playIdleDialogue(tr,CREW_VOICE[tr.id].wait,pending);
  }

  const pool=CREW_VOICE[tr.id].idle;
  save.crewRecent??={};
  let bag=save.crewRecent[tr.id]??=[];
  if(!bag.length){
    bag.push(...pool);
    const last=lastDialogOf(tr.id)?.at(-1)?.text;
    if(bag.includes(last))bag.push(...bag.splice(bag.indexOf(last),1));
    const pick=Math.floor(Math.random()*(bag.length-(bag.at(-1)===last?1:0)));
    return playIdleDialogue(tr,bag.splice(pick,1)[0]);
  }
  playIdleDialogue(tr,bag.splice(Math.floor(Math.random()*bag.length),1)[0]);
}

// Ile z wymaganych przedmiotów gracz już ma (magazyn, zestaw lub wyniesione z rajdów)
function questProgress(q) {
  const carried = (save.questCarry || {})[q.id] || {};
  return q.req.reduce((sum, r) => {
    const have = Math.min(r.qty,questItemHeld(q,r));
    if(contractNeedsRaid(q,r)&&(carried[r.id]||0)<contractRaidQty(q,r))return sum+Math.min(have,r.qty-1);
    return sum + Math.min(r.qty, have);
  }, 0);
}

// Ostatni dialog każdego handlarza zapisany w save (sama rozmowa, bez przyjęcia/oddania zlecenia).
// Linie dialogów to same dane (teksty i wybory), więc da się je zapisać jako JSON.
function rememberDialog(traderId, lines) {
  try {
    save.lastTraderDialog = save.lastTraderDialog || {};
    save.lastTraderDialog[traderId] = JSON.parse(JSON.stringify(lines));
    persist();
  } catch (e) {}
}

function lastDialogOf(traderId) {
  return (save.lastTraderDialog && save.lastTraderDialog[traderId]) || null;
}

function replayLastDialogue(tr) {
  const lines = lastDialogOf(tr.id);
  if (!lines) return say("Ten handlarz jeszcze nic nie powiedział.", "warn");
  ensureCharacters();
  DIALOGUES["replay_" + tr.id] = lines;
  playDialogue("replay_" + tr.id);
}

function playIdleDialogue(tr, text, pending=[]) {
  ensureCharacters();
  DIALOGUES["connect_" + tr.id] = [...crewIntro(tr.id),{speaker:tr.id,text},...pending.map(text=>({speaker:'brief',text}))];
  rememberDialog(tr.id, DIALOGUES["connect_" + tr.id]);
  playDialogue("connect_" + tr.id);
}


// === SEKCJA: PRZEWODNIK PO BAZIE (zadaniowy tutorial menu schronu) ===
// Pokazuje się raz, po ukończeniu samouczka na Marsie. Każdy krok wymaga wykonania czynności
// i przechodzi dalej dopiero po jej zaliczeniu. Zawiesza się przy wejściu do innego ekranu.
function markTour(key) {
  if (!save) return;
  save.tour = save.tour || {};
  if (save.tour[key]) return;
  save.tour[key] = true;
  persist();
}

// Czy moduł da się teraz ulepszyć (poziom, kredyty i materiały w magazynie)
function moduleCanUpgradeNow(m) {
  const cur = moduleLevel(save, m.id);
  if (cur >= m.maxLevel) return false;
  const next = m.levels.find((l) => l.level === cur + 1);
  if (!next) return false;
  if (save.credits < next.cost) return false;
  return next.items.every(([id, qty]) => countItem(save.stash, id)-deckHold(id,m.id) >= qty);
}

function tourModuleSum() {
  return SHIP_MODULES.reduce((a, m) => a + moduleLevel(save, m.id), 0);
}

// intro: "Dalej". Pozostałe: zaliczają się same po wykonaniu czynności (check).
const BASE_TOUR_STEPS = [
  {
    target: "hub-status",
    text: "Witaj w schronie. Tu wracasz po rajdach. Na górze widzisz zdrowie, zapasy jedzenia i wody, kredyty oraz postęp poziomu. Więcej informacji znajdziesz w terminalu w zakładce Ocalały. Przejdź krótkie zadania, żeby poznać każdy dział.",
    task: null,
  },
  {
    target: "btn-hub-inv",
    text: "Załóż pancerz albo broń. Otwórz Ekwipunek & Magazyn i przeciągnij przedmiot na wolny slot.",
    task: "Załóż pancerz lub broń",
    check: () => {
      const e = save.equipped || {};
      return !!(e.armor || e.ranged || e.melee);
    },
  },
  {
    target: "btn-hub-quests",
    text: "Zajrzyj do Misji Handlarzy. Tu zobaczysz, czego potrzebują kolonie i jakie nagrody czekają.",
    task: "Otwórz Misje Handlarzy",
    check: () => !!(save.tour && save.tour["visit_hub-quests"]),
  },
  {
    target: "btn-hub-trader",
    text: "Kup dowolny przedmiot u handlarza. Wybierz towar i zatwierdź zakup.",
    task: "Kup przedmiot u handlarza",
    check: () => !!(save.tour && save.tour.bought),
  },
  {
    target: "deckBtn",
    text: "Otwórz Terminal i moduły. Wybierz stację na pokładzie i ulepsz ją.",
    task: "Ulepsz moduł bazy",
    check: () => !!(save.tour && save.tour.tourSum != null && tourModuleSum() > save.tour.tourSum),
    canSkip: () => !SHIP_MODULES.some((m) => moduleCanUpgradeNow(m)), // brak możliwego ulepszenia: nie blokuj przewodnika
    onStart: () => {
      save.tour = save.tour || {};
      if (save.tour.tourSum == null) {
        save.tour.tourSum = tourModuleSum();
        persist();
      }
    },
  },
  {
    target: "btn-hub-rest",
    text: "Odpocznij w schronie, żeby zregenerować siły przed kolejnym rajdem.",
    task: "Odpocznij",
    check: () => !!(save.tour && save.tour.rested),
  },
  {
    target: "btn-hub-skills",
    text: "Umiejętności rosną, gdy ich używasz na rajdach (walka, przeszukiwanie, zbieranie). Każdy poziom daje małe, stałe bonusy.",
    task: "Otwórz Umiejętności",
    check: () => !!(save.tour && save.tour["visit_hub-skills"]),
  },
  {
    target: "btn-hub-docs",
    text: "Dokumentacja zawiera opis każdego działu i sterowania. Tu znajdziesz też notatki z rajdów.",
    task: "Otwórz Dokumentację",
    check: () => !!(save.tour && save.tour["visit_hub-docs"]),
  },
  {
    target: "wiki-btn",
    text: "Przycisk W w lewym górnym rogu to wiki: wrogowie, przedmioty, mapy i zadania. Zajrzyj tam, gdy czegoś nie rozumiesz.",
    task: null,
  },
  {
    target: "btn-hub-raid",
    text: "Wyrusz na rajd. Wybierz mapę na galaktyce, a potem wejdź do lokacji.",
    task: "Otwórz ekran wyprawy",
    check: () => !!(save.tour && save.tour["visit_hub-raid"]),
  },
];

let baseTourIdx = 0;
let baseTourReplay = false; // „Poradnik” w hubie: pokazuje wszystkie kroki bez czekania na zadania
let baseTourPop = null;
let baseTourHl = null;
let baseTourTimer = null;

function ensureBaseTourStyle() {
  if (document.getElementById("tour-style")) return;
  const st = document.createElement("style");
  st.id = "tour-style";
  st.textContent = `
    .tour-hl { outline: 2px solid var(--accent-glow) !important; box-shadow: 0 0 18px rgba(139, 92, 246, 0.6) !important; position: relative; z-index: 8000; }
    #tour-pop { position: fixed; z-index: 9000; max-width: 320px; background: var(--btn-bg); color: var(--text-color); border: 1px solid var(--btn-border); box-shadow: 0 0 16px rgba(139, 92, 246, 0.3); padding: 12px 14px; font-family: "Karla", sans-serif; font-size: 0.95rem; line-height: 1.4; }
    #tour-pop .tour-step { font-family: "Share Tech Mono", monospace; font-size: 0.7rem; color: var(--accent-glow); margin-bottom: 6px; }
    #tour-pop .tour-task { margin-top: 8px; padding: 6px 8px; border: 1px dashed var(--btn-border); font-family: "Share Tech Mono", monospace; font-size: 0.8rem; }
    #tour-pop .tour-task.done { color: #4ade80; border-style: solid; }
    #tour-pop .tour-actions { display: flex; justify-content: space-between; gap: 8px; margin-top: 10px; }
  `;
  document.head.appendChild(st);
}

function hideBaseTourPopup() {
  if (baseTourTimer) clearInterval(baseTourTimer);
  baseTourTimer = null;
  if (baseTourPop) baseTourPop.remove();
  baseTourPop = null;
  if (baseTourHl) baseTourHl.classList.remove("tour-hl");
  baseTourHl = null;
}

function finishBaseTour() {
  hideBaseTourPopup();
  baseTourReplay = false;
  save.baseTourDone = true;
  persist();
}

// Przycisk „Poradnik” w hubie: odtwarza cały przewodnik od początku (czytanie, bez zadań)
function restartBaseTour() {
  hideBaseTourPopup();
  goTo("hub-main");
  ensureBaseTourStyle();
  baseTourReplay = true;
  showBaseTourStep(0);
}
window.restartBaseTour = restartBaseTour;

function maybeRunBaseTour() {
  if (!save || !save.tutorialDone || save.baseTourDone) return;
  const hub = document.getElementById("hub-main");
  if (!hub || !hub.classList.contains("active")) return;
  if (baseTourPop) return;
  ensureBaseTourStyle();
  showBaseTourStep(baseTourIdx);
}

function showBaseTourStep(idx) {
  if (idx >= BASE_TOUR_STEPS.length) return finishBaseTour();
  baseTourIdx = idx;
  const step0 = BASE_TOUR_STEPS[idx];
  const step = baseTourReplay ? { ...step0, task: null, check: null, canSkip: null } : step0;
  const el = document.getElementById(step.target);
  if (!el) return showBaseTourStep(idx + 1);
  hideBaseTourPopup();
  if (step.onStart) step.onStart();
  if (step.check && step.check()) return showBaseTourStep(idx + 1);
  if (step.canSkip && step.canSkip()) return showBaseTourStep(idx + 1);

  el.classList.add("tour-hl");
  baseTourHl = el;

  const pop = document.createElement("div");
  pop.id = "tour-pop";
  const info = document.createElement("div");
  info.className = "tour-step";
  info.textContent = `PRZEWODNIK ${idx + 1}/${BASE_TOUR_STEPS.length}`;
  const txt = document.createElement("div");
  txt.textContent = step.text;
  pop.append(info, txt);

  const taskEl = document.createElement("div");
  taskEl.className = "tour-task";
  const isIntro = !step.check;
  if (!isIntro) {
    taskEl.textContent = `Zadanie: ${step.task}`;
    pop.appendChild(taskEl);
  }

  const row = document.createElement("div");
  row.className = "tour-actions";
  const skip = btn("Pomiń przewodnik", finishBaseTour, "ghost");
  row.appendChild(skip);
  if (isIntro) {
    row.appendChild(btn("Dalej", () => showBaseTourStep(idx + 1), "primary-btn"));
  }
  pop.appendChild(row);
  document.body.appendChild(pop);
  baseTourPop = pop;

  if (!isIntro) {
    baseTourTimer = setInterval(() => {
      if (step.canSkip && step.canSkip() && !(step.check && step.check())) {
        clearInterval(baseTourTimer); baseTourTimer = null;
        return showBaseTourStep(idx + 1);
      }
      if (!step.check || !step.check()) return;
      clearInterval(baseTourTimer);
      baseTourTimer = null;
      taskEl.classList.add("done");
      taskEl.textContent = "Zrobione!";
      setTimeout(() => showBaseTourStep(idx + 1), 900);
    }, 400);
  }

  const r = el.getBoundingClientRect();
  const pw = pop.offsetWidth || 300;
  const ph = pop.offsetHeight || 120;
  let left = r.right + 14;
  if (left + pw > window.innerWidth - 8) left = Math.max(8, r.left - pw - 14);
  let top = r.top + r.height / 2 - ph / 2;
  top = Math.max(8, Math.min(top, window.innerHeight - ph - 8));
  pop.style.left = left + "px";
  pop.style.top = top + "px";
  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}


// === SEKCJA: KLINIKA MEDYCZNA (leczenie za kredyty) ===
// To, czego odpoczynek nie leczy (albo leczy tylko częściowo). Cena zależy od powagi.
const CLINIC_PRICES = { krwawienie: 150, mocne_krwawienie: 300, zlamanie: 500, szept: 1000 };

function clinicCure(effId) {
  const price = CLINIC_PRICES[effId];
  if (!price) return;
  if ((save.credits || 0) < price) return say("[KLINIKA] Za mało kredytów.", "warn");
  save.credits -= price;
  Object.values(save.body || {}).forEach((p) => {
    if (p && Array.isArray(p.status)) p.status = p.status.filter((x) => x !== effId);
  });
  persist();
  say(`[KLINIKA] Wyleczono: ${(BODY_EFFECTS[effId] || {}).name || effId} (-${price} kr).`, "hit");
  renderAll();
}

function renderClinic(parent) {
  const present = new Set();
  Object.values(save.body || {}).forEach((p) => {
    if (p && Array.isArray(p.status)) p.status.forEach((e) => { if (CLINIC_PRICES[e]) present.add(e); });
  });
  const box = document.createElement("div");
  box.className = "panel";
  box.style.marginTop = "10px";
  const h = document.createElement("div");
  h.style.fontWeight = "bold";
  h.textContent = "Klinika: leczenie za kredyty";
  box.appendChild(h);
  if (!present.size) {
    const none = document.createElement("div");
    none.className = "hint";
    none.textContent = "Nie masz żadnych ran do wyleczenia.";
    box.appendChild(none);
  } else {
    const row = document.createElement("div");
    row.className = "btn-row";
    present.forEach((eff) => {
      const price = CLINIC_PRICES[eff];
      row.appendChild(btn(`${(BODY_EFFECTS[eff] || {}).name || eff} (${price} kr)`, () => clinicCure(eff), "primary-btn", (save.credits || 0) < price));
    });
    box.appendChild(row);
  }
  parent.appendChild(box);
}


// === SEKCJA: PROGRESJA MAP (schemat drzew) ===
function showProgression(wrap){
 const routes=Object.entries(MAPS).filter(([id])=>id!=="test_arena").map(([id,m])=>{
  const origin=m.viaTransit;
  const reason=mapLockReason(id,true)||(origin&&mapLockReason(origin));
  return {id,m,origin,reason};
 }).sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||(a.m.tier||0)-(b.m.tier||0));
 const count=routes.filter(r=>!r.reason).length;
 rmapSetView(wrap,{title:`Progresja map · dostępne ${count}/${routes.length}`,back:{label:"Wróć",fn:()=>showGalaxies(wrap)},
 body:[...new Set(routes.map(rank26))].sort((a,b)=>a-b).map(n=>{
   const group=routes.filter(r=>rank26(r)===n);
   return `<section class="path26"><h3>${n?'Strefa '+n+' · trudność '+n+'/4':'Trening'} <small>${group.filter(r=>!r.reason).length} / ${group.length} dostępnych</small></h3><div class="grid21 routes21">${group.map(({id,m,origin,reason})=>`<button data-map="${origin||id}" class="${reason?'locked21':''}"><small>${reason?'Blokada':origin?'Tranzyt':'Dostępna'} · ${m.tutorial?'Trening':'Trudność '+(m.tier??1)+'/4'}${save.mapsDone?.[id]||m.tutorial&&save.tutorialDone?' · ✓':''}</small><strong>${m.name}</strong>${origin?'↳ Start · '+MAPS[origin].name+' → ':''}${reason||(!origin?'Bezpośredni lot':'')}</button>`).join("")}</div></section>`
 }).join(""),
 detail:"✓ Udana ewakuacja lub zaliczony trening. Wybierz kartę, by sprawdzić miejsce startu."});
 wrap.querySelectorAll("[data-map]").forEach(el=>el.addEventListener("click",()=>{$("rmap-detail").scrollIntoView({block:"nearest"})}));
}

// === SEKCJA: TERMINAL POKŁADOWY (wpisywanie komend) ===
// Terminal przyjmuje dowolny tekst, ale reaguje tylko na jedną komendę.
// Lista komend terminala (devlist0 wypisuje je wszystkie). Nowa komenda = nowy wpis tutaj.
const TERMINAL_COMMANDS = [
  { cmd: "devlist0", desc: "otwiera wszystkie komendy terminala i ich działanie" },
  { cmd: "cvc123", desc: "losowy plecak i hełm do magazynu" },
  { cmd: "devLore", desc: "odblokowuje wszystkie dokumenty i kody z dokumentacji" },
  { cmd: "dev8", desc: "ustawia poziom postaci na 10 (+10 max HP za progi 5 i 10)" },
  { cmd: "devtier", desc: "ustawia tier wszystkich handlarzy na 1, a lekarkę (Dr Jana Vane) na 2" },
  { cmd: "devJuice1", desc: "daje po 1 sztuce każdego z 5 nowych napojów" },
  { cmd: "devtest2312", desc: "daje działo szynowe, pancerz osobliwości, amunicję szynową i apteczki" },
  { cmd: "devKred1", desc: "daje 1200 kredytów (jednorazowo na zapis, potem nie działa)" },
  { cmd: "devFuel", desc: "daje 1 ogniwo paliwowe do schowka" },
  { cmd: "devGunAtt", desc: "daje po 1 sztuce akceleratorów AX1, AX2 i AX3 do schowka" },
  { cmd: "dev556", desc: "daje 120 sztuk amunicji 5.56mm NATO do magazynu" },
  { cmd: "devDed", desc: "odtwarza cutscenkę śmierci (bez skutków dla zapisu, statystyk i plecaka), potem przycisk powrotu do schronu" },
  { cmd: "devTutMov", desc: "odtwarza cutscenkę samouczka (lot, wybuch, lądowanie na Marsie) bez skutków dla zapisu" },
  { cmd: "devIntro1", desc: "odtwarza wejście na Tytan - Kopuła Nowy Ereb i ekran procedury ekstrakcji (bez skutków dla zapisu)" },
  { cmd: "devW1", desc: "odtwarza animację ulepszenia broni u rusznikarza (sukces); devW1x = animacja porażki (bez skutków dla zapisu)" },
  { cmd: "devEx", desc: "odtwarza cutscenkę ewakuacji (bez skutków dla zapisu, statystyk i plecaka)" },
  { cmd: "devTestPlace", desc: "uruchamia test raid w dużym pomieszczeniu (panel spawnu, nieśmiertelność, amunicja, poziom postaci). Opcjonalnie: devtestplace <poziom 1-50>. Wyjście: exxitt" },
  { cmd: "devchoir", desc: "daje Karabin Chóru i 120 sztuk amunicji 5.56mm NATO do magazynu" },
];

function terminalCommand(raw) {
  if(runDev50(String(raw||"").trim().toLowerCase()))return;
  const text = (raw || "").trim();
  if (!text) return;
  if (text.toLowerCase() === "devlist0") {
    setTimeout(devPanel50, 0);
    return;
  }
  const gate = docCodeGate(text);
  if (gate) {
    if (hasCodeGate(gate)) return say("Ten kod został już użyty.", "tip");
    save.codesUnlocked = [...(save.codesUnlocked || []), gate];
    if (gate === "wega") save.wegaUnlocked = true;
    persist();
    say(gate === "wega" ? "Dostęp do Układu Wega odblokowany." : "Dostęp do Laboratorium Genewa odblokowany.", "hit");
    return;
  }
  if (text.toLowerCase() === "devlore") {
    save.documents = Object.keys(DOCUMENTS);
    save.codesUnlocked = [...new Set([...(save.codesUnlocked || []), ...Object.values(DOC_CODES)])];
    save.wegaUnlocked = true;
    persist();
    say("devLore: wszystkie dokumenty i kody odblokowane.", "hit");
    return;
  }
  if (text.toLowerCase() === "cvc123") {
    const pool = (type) => Object.keys(ITEMS).filter((id) => ITEMS[id].type === type && !ITEMS[id].quest);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const gifts = [pick(pool("backpack")), pick(pool("helmet"))].filter(Boolean);
    const failed = [];
    const got = [];
    gifts.forEach((id) => {
      const left = addToContainer(save.stash, id, 1);
      (left ? failed : got).push(ITEMS[id].name);
    });
    persist();
    renderAll();
    say(failed.length ? `Dostarczono, ale brak miejsca na: ${failed.join(", ")}.` : `Losowy drop: ${got.join(", ")}.`, failed.length ? "warn" : "hit");
    return;
  }
  if (text.toLowerCase() === "dev8") {
    const before = save.level || 1;
    if (before >= 10) {
      say("Poziom 10 już masz.", "hit");
      return;
    }
    for (let L = before + 1; L <= 10; L++) {
      if (L % 5 === 0) {
        save.maxHp += 10;
        save.hp = Math.min(save.maxHp, save.hp + 10);
      }
    }
    save.level = 10;
    save.xp = 0;
    persist();
    renderAll();
    say("DEV: poziom postaci ustawiony na 10.", "hit");
    return;
  }
  if (text.toLowerCase() === "devkred1") {
    save.devOnce = save.devOnce || {};
    if (save.devOnce.devKred1) {
      say("DEV: devKred1 był już użyty w tym zapisie.", "tip");
      return;
    }
    save.devOnce.devKred1 = true;
    save.credits = (save.credits || 0) + 1200;
    persist();
    renderAll();
    say("DEV: +1200 kredytów. Ta komenda działa tylko raz w tym zapisie.", "hit");
    return;
  }
  if (text.toLowerCase() === "devgunatt") {
    const missing = ["ax1", "ax2", "ax3"].filter((id) => addToContainer(save.stash, id, 1)); // zwraca resztę, gdy brak miejsca
    persist();
    renderAll();
    if (missing.length) say("DEV: brak miejsca w schowku na: " + missing.join(", "), "warn");
    else say("DEV: +1 AX1, AX2, AX3 w schowku.", "hit");
    return;
  }
  if (text.toLowerCase() === "devfuel") {
    const left = addToContainer(save.stash, "fuel_cell", 1);
    persist();
    renderAll();
    if (left) say("DEV: brak miejsca w schowku na ogniwo paliwowe.", "warn");
    else say("DEV: +1 ogniwo paliwowe w schowku.", "hit");
    return;
  }
  if (text.toLowerCase() === "devtier") {
    save.traderRep = save.traderRep || {};
    TRADERS.forEach((t) => {
      const tier = t.id === "trader1" ? 2 : 1;
      save.traderRep[t.id] = Math.max(save.traderRep[t.id] || 0, traderTierThreshold(t.id, tier));
    });
    persist();
    renderAll();
    say("DEV: wszyscy handlarze na Tier 1, lekarka (Dr Jana Vane) na Tier 2.", "hit");
    return;
  }
  if (text.toLowerCase() === "devded") {
    csPlay("death", () => csReturnButton("Zamknij", () => csRemove()), { hold: true }); // tylko podgląd: nic nie zapisuje
    return;
  }
  if (text.toLowerCase() === "devtutmov") {
    csPlay("tutorial_intro", null, { hold: false, map: "tutorial" }); // tylko podgląd: nic nie zapisuje
    return;
  }
  if (text.toLowerCase() === "devintro1") {
    csPlay("enter", () => csPlay("brief", null, { hold: false, map: "titan_dome" }), { hold: false, map: "titan_dome" }); // tylko podgląd: nic nie zapisuje
    return;
  }
  if (text.toLowerCase() === "devw1" || text.toLowerCase() === "devw1x") {
    const okTest = text.toLowerCase() === "devw1"; // devW1 = sukces, devW1x = porażka (tylko podgląd animacji)
    playUpAnim(okTest ? "Test: poziom 1" : "Test: zniszczona (ø)", okTest, null, okTest ? 1 : "x");
    return;
  }
  if (text.toLowerCase() === "devex") {
    csPlay("extract", null);
    return;
  }
  const devTp = text.toLowerCase().match(/^devtestplace(?:\s+(\d+))?$/);
  if (devTp) {
    try { localStorage.setItem("testBackup", JSON.stringify(save)); } catch (e) {} // kopia zapisu – przywracana przy wyjściu
    if (devTp[1]) { save.level = Math.min(50, Math.max(1, Number(devTp[1]))); save.xp = 0; } // poziom postaci tylko na czas testu
    save.raidStart = "test_arena";
    writeSave(save);
    window.location.replace("raid.html?map=test_arena&test=1&node=arena");
    return;
  }
  if (text.toLowerCase() === "devchoir") {
    const leftW = addToContainer(save.stash, "rifle_choir", 1); // 0 = wszystko w magazynie
    const leftA = addToContainer(save.stash, "ammo556", 120);
    persist();
    renderAll();
    const bad = [leftW ? "karabin" : null, leftA ? `${leftA} szt. amunicji` : null].filter(Boolean);
    say(bad.length ? `DEV: brak miejsca w magazynie: ${bad.join(", ")}.` : "DEV: Karabin Chóru i 120 sztuk 5.56mm NATO w magazynie.", bad.length ? "warn" : "hit");
    return;
  }
  if (text.toLowerCase() === "dev556") {
    const left = addToContainer(save.stash, "ammo556", 120); // zwraca liczbę NIEumieszczonych sztuk (0 = wszystko w magazynie)
    persist();
    renderAll();
    say(left === 0 ? "DEV: 120 sztuk amunicji 5.56mm NATO w magazynie." : `DEV: w magazynie zabrakło miejsca na ${left} sztuk 5.56mm.`, left === 0 ? "hit" : "warn");
    return;
  }
  if (text.toLowerCase() === "devjuice1") {
    const ids = ["tytan_woda", "herbata_hydro", "sol_max", "nebula_fizz", "vitalis_orbit"];
    const failed = [];
    ids.forEach((id) => {
      if (addToContainer(save.stash, id, 1)) failed.push(ITEMS[id]?.name || id);
    });
    persist();
    renderAll();
    say(failed.length ? `Dostarczono, ale brak miejsca na: ${failed.join(", ")}.` : "DEV: po 1 sztuce każdego z 5 nowych napojów w magazynie.", failed.length ? "warn" : "hit");
    return;
  }
  if (text.toLowerCase() !== "devtest2312") {
    say(`Nieznana komenda: ${text}`, "warn");
    return;
  }
  const grants = [["rail_cannon", 1], ["armor_singularity", 1], ["ammo_rail", 10], ["ammo_rail", 10], ["ammo_rail", 10], ["ammo_rail", 10], ["medkit", 4]];
  const failed = [];
  grants.forEach(([id, qty]) => {
    const left = addToContainer(save.stash, id, qty);
    if (left) failed.push(`${ITEMS[id]?.name || id}${left > 1 ? ` x${left}` : ""}`);
  });
  persist();
  renderAll();
  say(failed.length ? `Dostarczono, ale brak miejsca na: ${failed.join(", ")}.` : "ACCESS GRANTED: działo szynowe, pancerz osobliwości, 4 stosy amunicji szynowej, 4 apteczki.", failed.length ? "warn" : "hit");
}

document.addEventListener("keydown", (e) => {
  if (e.target && e.target.id === "term-input" && e.key === "Enter") {
    terminalCommand(e.target.value);
    e.target.value = "";
  }
  // Sprzedaż w sklepie: X sprzedaje 1 sztukę zaznaczonego przedmiotu z magazynu, Shift+X cały stos
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.repeat || workshop17 || document.querySelector("dialog[open]") || !e.key || e.key.toLowerCase() !== "x" || e.ctrlKey || e.metaKey || e.altKey) return;
  const hub = document.getElementById("hub-trader");
  if (!hub || !hub.classList.contains("active")) return;
  const sel = typeof getSelected === "function" ? getSelected() : null;
  if (!$("hub-trader").classList.contains("selling23")||!sel || sel.view !== sellView) return;
  const it = ITEMS[sel.inst.id];
  if (!it || it.quest || it.container) return; // kontenery i przedmioty fabularne: brak sprzedaży
  e.preventDefault();
  if (e.shiftKey) {
    sell(sel.inst, sel.inst.qty);
  } else {
    sell(sel.inst, 1);
  }
});

// === v.1.93.106: aktywny ekran schronu mieści się w oknie (laptopy) bez przewijania ===
// Gdy treść ekranu jest wyższa niż okno, cały ekran jest proporcjonalnie zmniejszany (zoom).
// Prawdziwa dolna krawędź treści: elementy ucięte przez przewijany przodek się nie liczą
// Tani pomiar: dzieci do 6. poziomu, bez getComputedStyle (wcześniej każdy element = kosztowny odczyt stylu)
function fitHubScreen() {
 const scr=$("game-container");if(!scr)return;
 scr.style.zoom="1";scr.style.maxHeight="";scr.style.overflowY="";
}
window.addEventListener("resize",fitHubScreen,{passive:true});
fitHubScreen();


// v.1.99.102: Rusznikarz – ulepszanie broni (750 kr), naprawa zniszczonej (1000 kr), karta ulepszenia (darmowe ulepszenie)
const UP_CHANCE = [0.44, 0.28, 0.14]; // szansa na poziom 1, 2, 3 (z poziomu poprzedniego)
const UP_COST = 750, REPAIR_COST = 1000;
function gunsmithWeapons() {
  const out = [];
  const e = save.equipped || {};
  [["melee","Broń biała (założona)"], ["ranged", "Broń palna 1 (założona)"], ["ranged2", "Broń palna 2 (założona)"]].forEach(([slot, label]) => {
    if (!e[slot]) return;
    const id = typeof e[slot] === "string" ? e[slot] : e[slot].id;
    if (!ITEMS[id]) return;
    out.push({ name: ITEMS[id].name, label, id, owner:save.equipped, key:slot+"Mods", get: () => save.equipped[slot + "Up"] ?? null, set: (v) => { save.equipped[slot + "Up"] = v; } });
  });
  [["stash", save.stash], ["loadout", save.loadout]].forEach(([where, cont]) => {
    if (!cont || !cont.items) return;
    cont.items.forEach((inst) => {
      if (!ITEMS[inst.id] || ITEMS[inst.id].type !== "weapon") return;
      out.push({ name: ITEMS[inst.id].name, label: where === "stash" ? "Magazyn" : "Zestaw", id: inst.id, owner:inst, key:"mods", get: () => (inst.up === undefined ? null : inst.up), set: (v) => { inst.up = v; } });
    });
  });
  return out;
}
const UA_SVG = `
<defs>
<linearGradient id="uaScanG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fde68a" stop-opacity="0"/><stop offset=".5" stop-color="#fff7d1" stop-opacity=".9"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></linearGradient>
<linearGradient id="uaCoat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1c22"/><stop offset=".5" stop-color="#0a0b0e"/><stop offset="1" stop-color="#16181e"/></linearGradient>
<linearGradient id="uaWpn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3b2"/><stop offset="1" stop-color="#1f2329"/></linearGradient>
<linearGradient id="uaWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1019"/><stop offset="1" stop-color="#080a10"/></linearGradient>
<linearGradient id="uaFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171f"/><stop offset="1" stop-color="#07080c"/></linearGradient>
<radialGradient id="uaLampG" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fde68a" stop-opacity=".5"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
<radialGradient id="uaGlowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#22c55e" stop-opacity=".8"/><stop offset="1" stop-color="#22c55e" stop-opacity="0"/></radialGradient>
<filter id="uaBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<radialGradient id="uaVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
<pattern id="uaPeg" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#2a3142"/></pattern>
<linearGradient id="uaGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b1d08"/><stop offset=".45" stop-color="#b86b22"/><stop offset="1" stop-color="#4a2510"/></linearGradient>
</defs>
<rect width="600" height="400" fill="url(#uaWall)"/>
<ellipse class="wallsh" cx="282" cy="190" rx="78" ry="150" fill="#000" opacity=".38" filter="url(#uaBlur)"/>
<ellipse cx="60" cy="230" rx="70" ry="30" fill="#000" opacity=".3" filter="url(#uaBlur)"/>
<g stroke="#0f131c" stroke-width="2"><line x1="60" y1="0" x2="60" y2="268"/><line x1="300" y1="0" x2="300" y2="268" opacity=".4"/><line x1="560" y1="0" x2="560" y2="268"/></g>
<path d="M8,0 Q14,40 6,80 M18,0 Q26,60 14,120" stroke="#1e2433" stroke-width="3" fill="none"/>
<rect x="24" y="34" width="200" height="170" rx="4" fill="#141821" stroke="#262c3a"/>
<rect x="26" y="36" width="196" height="166" fill="url(#uaPeg)"/>
<path d="M50,58 L50,150" stroke="#94a3b8" stroke-width="5"/><rect x="45" y="46" width="10" height="20" rx="4" fill="#dc2626"/>
<path d="M80,66 L80,150" stroke="#cbd5e1" stroke-width="3"/><rect x="76" y="56" width="8" height="16" fill="#64748b"/>
<path d="M110,58 Q122,100 112,150 M126,58 Q114,100 124,150" stroke="#94a3b8" stroke-width="4" fill="none"/>
<g class="hang"><rect x="150" y="70" width="10" height="80" rx="3" fill="#94a3b8"/><circle cx="155" cy="66" r="11" fill="none" stroke="#94a3b8" stroke-width="6"/></g>
<path d="M170,60 L196,60 L192,84 L174,84 Z" fill="#475569"/><rect x="178" y="84" width="10" height="30" fill="#64748b"/>
<rect x="36" y="142" width="180" height="5" fill="#334155"/>
<rect x="50" y="118" width="22" height="24" fill="#3f4a5a"/><rect x="82" y="112" width="26" height="30" fill="#2c3443"/>
<circle cx="150" cy="128" r="9" fill="#1e3a4a" stroke="#38bdf8" stroke-width="1"/><rect x="164" y="118" width="34" height="24" fill="#3f4a5a"/>
<rect x="36" y="216" width="180" height="5" fill="#334155"/><circle cx="60" cy="204" r="9" fill="#7c2d12"/><rect x="80" y="196" width="18" height="20" fill="#475569"/><rect x="110" y="200" width="30" height="16" fill="#334155"/>
<rect x="250" y="44" width="92" height="72" fill="#0e1420" stroke="#334155" stroke-width="2"/>
<path d="M262,62 L330,62 M262,74 L316,74 M262,86 L332,86 M262,98 L300,98" stroke="#334155" stroke-width="2"/>
<circle cx="322" cy="98" r="6" fill="none" stroke="#22c55e" stroke-width="2"/>
<circle cx="560" cy="60" r="24" fill="#0e1218" stroke="#475569" stroke-width="3"/><g><line x1="560" y1="60" x2="560" y2="44" stroke="#cbd5e1" stroke-width="2"/><line x1="560" y1="60" x2="570" y2="66" stroke="#cbd5e1" stroke-width="2"/><line class="sec" x1="560" y1="66" x2="560" y2="40" stroke="#f87171" stroke-width="1"/></g>
<g class="lampg" style="transform-origin:480px 0px;transform-box:view-box"><line x1="480" y1="0" x2="480" y2="58" stroke="#475569" stroke-width="3"/>
<path d="M458,58 L502,58 L512,78 L448,78 Z" fill="#334155"/>
<polygon class="lamp" points="448,78 512,78 600,330 360,330" fill="url(#uaLampG)"/></g>
<circle cx="30" cy="20" r="6" fill="#fde68a" opacity=".6"/>
<rect x="0" y="352" width="600" height="48" fill="url(#uaFloor)"/>
<rect x="470" y="326" width="70" height="60" fill="#3b2a1d" stroke="#2a1d12" stroke-width="2"/><path d="M470,346 H540 M470,366 H540" stroke="#2a1d12" stroke-width="2"/>
<rect x="30" y="330" width="78" height="44" rx="3" fill="#7f1d1d"/><rect x="40" y="322" width="20" height="8" fill="#451a1a"/><rect x="46" y="344" width="58" height="4" fill="#991b1b"/>
<path d="M118,374 L126,352 L134,374 Z" fill="#374151"/>
<rect x="120" y="268" width="460" height="14" fill="#4a3322"/><rect x="120" y="282" width="460" height="6" fill="#2d1f14"/>
<rect x="140" y="288" width="12" height="100" fill="#2d1f14"/><rect x="548" y="288" width="12" height="100" fill="#2d1f14"/>
<rect x="430" y="256" width="40" height="10" fill="#1f2937"/><circle cx="436" cy="261" r="2.5" fill="#94a3b8"/><circle cx="446" cy="261" r="2.5" fill="#94a3b8"/><circle cx="456" cy="261" r="2.5" fill="#94a3b8"/><circle cx="464" cy="261" r="2.5" fill="#94a3b8"/>
<rect x="200" y="262" width="20" height="6" fill="#7c5e3a"/>
<rect class="jaw" x="278" y="236" width="14" height="34" fill="#3a3f48"/><rect x="262" y="262" width="50" height="8" fill="#3a3f48"/>
<rect x="150" y="266" width="8" height="4" fill="#94a3b8"/><rect x="392" y="263" width="6" height="3" fill="#94a3b8"/>
<g class="weapon">
<path d="M236,244 L270,242 L268,256 L236,256 Z" fill="#3b2a1d"/>
<path d="M262,243 L270,240 L300,240 L302,236 L372,236 L374,232 L430,232 L434,236 L438,244 L430,250 L376,250 L302,250 L296,254 L270,254 Z" fill="url(#uaWpn)"/>
<rect x="336" y="226" width="30" height="6" fill="#111827"/>
<path d="M350,250 L356,266 L366,266 L362,250 Z" fill="#1f2329"/>
<line x1="306" y1="238" x2="368" y2="238" stroke="#e2e8f0" stroke-width=".8" opacity=".6"/>
</g>
<ellipse cx="228" cy="392" rx="130" ry="9" fill="#000" opacity=".7" filter="url(#uaBlur)"/>
<rect x="120" y="296" width="460" height="12" fill="#000" opacity=".35" filter="url(#uaBlur)"/>
<rect x="150" y="262" width="170" height="10" fill="#000" opacity=".55" filter="url(#uaBlur)"/>
<g class="dust"><circle cx="545" cy="311" r="1.2" fill="#fde68a" style="--dx:11px;--dy:8px;animation-delay:3.05s"/><circle cx="580" cy="138" r="0.7" fill="#fde68a" style="--dx:14px;--dy:10px;animation-delay:3.78s"/><circle cx="477" cy="114" r="0.9" fill="#fde68a" style="--dx:1px;--dy:-11px;animation-delay:0.54s"/><circle cx="440" cy="242" r="0.9" fill="#fde68a" style="--dx:10px;--dy:19px;animation-delay:3.9s"/><circle cx="433" cy="302" r="1.2" fill="#fde68a" style="--dx:-14px;--dy:-17px;animation-delay:0.21s"/><circle cx="491" cy="243" r="0.7" fill="#fde68a" style="--dx:11px;--dy:0px;animation-delay:2.64s"/><circle cx="480" cy="222" r="0.7" fill="#fde68a" style="--dx:0px;--dy:11px;animation-delay:0.03s"/><circle cx="451" cy="207" r="1.2" fill="#fde68a" style="--dx:-1px;--dy:6px;animation-delay:5.99s"/><circle cx="451" cy="271" r="0.9" fill="#fde68a" style="--dx:2px;--dy:-6px;animation-delay:3.08s"/><circle cx="437" cy="107" r="1.2" fill="#fde68a" style="--dx:-12px;--dy:5px;animation-delay:0.65s"/><circle cx="504" cy="188" r="0.7" fill="#fde68a" style="--dx:-17px;--dy:-20px;animation-delay:1.28s"/><circle cx="443" cy="210" r="0.9" fill="#fde68a" style="--dx:7px;--dy:6px;animation-delay:0.44s"/><circle cx="480" cy="289" r="1.2" fill="#fde68a" style="--dx:-1px;--dy:1px;animation-delay:0.52s"/><circle cx="515" cy="93" r="0.9" fill="#fde68a" style="--dx:-11px;--dy:-12px;animation-delay:1.48s"/><circle cx="455" cy="92" r="0.7" fill="#fde68a" style="--dx:11px;--dy:11px;animation-delay:1.07s"/><circle cx="573" cy="138" r="0.9" fill="#fde68a" style="--dx:14px;--dy:-8px;animation-delay:5.91s"/><circle cx="463" cy="197" r="1.2" fill="#fde68a" style="--dx:6px;--dy:-13px;animation-delay:2.37s"/><circle cx="484" cy="90" r="0.9" fill="#fde68a" style="--dx:1px;--dy:-19px;animation-delay:1.26s"/><circle cx="530" cy="308" r="1.2" fill="#fde68a" style="--dx:18px;--dy:-14px;animation-delay:0.25s"/><circle cx="467" cy="144" r="0.9" fill="#fde68a" style="--dx:-2px;--dy:-20px;animation-delay:4.64s"/><circle cx="514" cy="302" r="0.9" fill="#fde68a" style="--dx:6px;--dy:-16px;animation-delay:0.45s"/><circle cx="483" cy="239" r="1.2" fill="#fde68a" style="--dx:-3px;--dy:-20px;animation-delay:3.61s"/><circle cx="525" cy="249" r="0.9" fill="#fde68a" style="--dx:-10px;--dy:17px;animation-delay:2.9s"/><circle cx="577" cy="124" r="0.9" fill="#fde68a" style="--dx:-7px;--dy:20px;animation-delay:0.92s"/><circle cx="488" cy="299" r="1.2" fill="#fde68a" style="--dx:-3px;--dy:-8px;animation-delay:0.95s"/><circle cx="571" cy="140" r="1.2" fill="#fde68a" style="--dx:6px;--dy:10px;animation-delay:3.62s"/></g>
<g class="bbottle" transform="translate(494,268)">
<g class="bottle">
<path d="M2,-6 L2,-44 Q2,-50 8,-52 L8,-64 L20,-64 L20,-52 Q26,-50 26,-44 L26,-6 Q26,0 20,0 L8,0 Q2,0 2,-6 Z" fill="url(#uaGlass)" stroke="#2a1405" stroke-width=".8"/>
<rect x="4" y="-36" width="20" height="18" fill="#efe3c4" stroke="#7c2d12" stroke-width=".6"/>
<path d="M7,-31 H21 M7,-27 H19" stroke="#7c2d12" stroke-width=".8"/>
<rect x="8" y="-68" width="12" height="5" fill="#1f2937"/>
<rect class="glint" x="5" y="-48" width="2.5" height="38" fill="#fde68a" opacity=".55"/>
<ellipse cx="14" cy="-22" rx="6" ry="4.5" fill="#3b4250"/>
</g></g>
<g class="crew"><g class="legs">
<rect x="174" y="300" width="42" height="84" fill="#171a21"/><rect x="236" y="300" width="42" height="84" fill="#171a21"/>
<path d="M195,304 L195,384 M257,304 L257,384" stroke="#23272f" stroke-width="2"/>
<rect x="170" y="382" width="50" height="14" rx="3" fill="#070707"/><rect x="232" y="382" width="50" height="14" rx="3" fill="#070707"/>
<rect x="170" y="380" width="50" height="3" fill="#1f2937"/><rect x="232" y="380" width="50" height="3" fill="#1f2937"/>
</g>
<path d="M270,172 L290,214" stroke="#0b0c0f" stroke-width="26" stroke-linecap="round"/>
<g class="arm-r" style="transform-origin:185px 170px;transform-box:view-box">
<path d="M185,170 L183,230" stroke="#0b0c0f" stroke-width="24" stroke-linecap="round"/>
<circle cx="183" cy="230" r="7" fill="#2a2f3a" stroke="#64748b"/><circle class="seam" cx="183" cy="230" r="2" fill="#38bdf8"/>
<g class="forearm" style="transform-origin:183px 230px;transform-box:view-box">
<line x1="183" y1="230" x2="186" y2="266" stroke="#0b0c0f" stroke-width="15" stroke-linecap="round"/>
<line class="seam" x1="182" y1="240" x2="184" y2="260" stroke="#1f4f63" stroke-width="1"/>
<rect x="181" y="266" width="10" height="6" fill="#1b1f27"/>
<rect x="180" y="272" width="12" height="8" rx="3" fill="#3b4250"/>
<rect x="181" y="280" width="10" height="5" rx="2" fill="#4a1d26"/>
<g class="drv" style="transform-origin:186px 292px;transform-box:view-box"><path d="M180,292 L192,292 M186,287 L186,297" stroke="#64748b" stroke-width="1.6"/></g>
</g>
</g>
<path d="M186,158 Q230,150 274,158 L300,330 L162,330 Z" fill="url(#uaCoat)" class="coat" style="transform-origin:230px 330px;transform-box:view-box"/>

<path d="M190,170 L176,300 M270,170 L284,300" stroke="#1f2229" stroke-width="1.5" opacity=".7"/>
<path d="M272,160 L298,330" stroke="#3b4352" stroke-width="1.5" opacity=".45"/>
<path d="M208,156 L230,186 L252,156 Z" fill="#0b0c0f" stroke="#262a33"/>
<path d="M230,190 L230,330" stroke="#1d2029" stroke-width="2"/>
<path d="M164,330 L162,336 L300,336 L298,330" fill="#0c0d10"/>
<rect x="164" y="268" width="134" height="6" fill="#111318"/>
<rect x="248" y="262" width="10" height="12" fill="#d4a017" opacity=".8"/>
<g class="head" style="transform-origin:230px 150px;transform-box:view-box"><g class="hin">
<rect x="216" y="132" width="28" height="30" rx="6" fill="#15171d"/>
<ellipse cx="206" cy="122" rx="5" ry="9" fill="#1f232b"/><ellipse cx="254" cy="122" rx="5" ry="9" fill="#1f232b"/>
<ellipse cx="230" cy="116" rx="25" ry="29" fill="#262a33"/>
<path d="M205,114 Q204,86 230,84 Q256,86 255,114 Q252,100 230,100 Q208,100 205,114 Z" fill="#2e333d"/>
<path d="M214,96 Q230,90 246,96 M212,108 Q230,102 248,108" stroke="#1d2027" stroke-width="1.2" fill="none" opacity=".8"/>
<ellipse cx="206" cy="104" rx="4" ry="8" fill="#6b7280" opacity=".25"/><ellipse cx="254" cy="104" rx="4" ry="8" fill="#6b7280" opacity=".25"/>
</g></g>
<g class="larm" style="transform-origin:276px 172px;transform-box:view-box">
<path d="M276,172 L298,212" stroke="#0b0c0f" stroke-width="22" stroke-linecap="round"/>
<circle cx="298" cy="212" r="6" fill="#2a2f3a" stroke="#64748b" stroke-width=".8"/>
<g class="lfore" style="transform-origin:298px 212px;transform-box:view-box">
<line x1="298" y1="212" x2="318" y2="244" stroke="#3b4250" stroke-width="8" stroke-linecap="round"/>
<line x1="304" y1="222" x2="312" y2="234" stroke="#1f4f63" stroke-width="1"/>
<ellipse cx="320" cy="246" rx="6" ry="5" fill="#4a505c"/>
<g transform="translate(306,246)"><g class="hbottle">
<path d="M2,-6 L2,-44 Q2,-50 8,-52 L8,-64 L20,-64 L20,-52 Q26,-50 26,-44 L26,-6 Q26,0 20,0 L8,0 Q2,0 2,-6 Z" fill="url(#uaGlass)" stroke="#2a1405" stroke-width=".8"/>
<rect x="4" y="-36" width="20" height="18" fill="#efe3c4" stroke="#7c2d12" stroke-width=".6"/>
<path d="M7,-31 H21 M7,-27 H19" stroke="#7c2d12" stroke-width=".8"/>
<rect x="8" y="-68" width="12" height="5" fill="#1f2937"/>
<rect class="glint" x="5" y="-48" width="2.5" height="38" fill="#fde68a" opacity=".55"/>
<ellipse cx="14" cy="-22" rx="6" ry="4.5" fill="#3b4250"/>
</g></g>
</g>
</g>
</g>
<ellipse cx="508" cy="269" rx="20" ry="3.5" fill="#000" opacity=".55"/>
<g class="fx">
<circle class="impact" cx="298" cy="248" r="8" fill="none" stroke="#fde68a" stroke-width="2"/>
<line class="streak" x1="298" y1="247" x2="297" y2="226" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.1s"/><line class="streak" x1="298" y1="247" x2="275" y2="222" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.04s"/><line class="streak" x1="298" y1="247" x2="317" y2="228" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.08s"/><line class="streak" x1="298" y1="247" x2="283" y2="225" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.23s"/><line class="streak" x1="298" y1="247" x2="323" y2="222" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.05s"/><line class="streak" x1="298" y1="247" x2="296" y2="225" stroke="#fde68a" stroke-width="1.4" style="animation-delay:0.33s"/>
<circle class="spark" cx="295" cy="246" r="1.6" fill="#fbbf24" style="--dx:-28px;--dy:-42px;animation-delay:0.41s"/><circle class="spark" cx="293" cy="247" r="2.2" fill="#fde68a" style="--dx:30px;--dy:-33px;animation-delay:0.02s"/><circle class="spark" cx="296" cy="248" r="1.2" fill="#fde68a" style="--dx:-23px;--dy:-11px;animation-delay:0.21s"/><circle class="spark" cx="299" cy="249" r="1.2" fill="#fde68a" style="--dx:-27px;--dy:-10px;animation-delay:0.29s"/><circle class="spark" cx="293" cy="246" r="1.2" fill="#fbbf24" style="--dx:-17px;--dy:-28px;animation-delay:0.21s"/><circle class="spark" cx="297" cy="245" r="2.2" fill="#fff7d1" style="--dx:-11px;--dy:-40px;animation-delay:0.29s"/><circle class="spark" cx="298" cy="246" r="1.6" fill="#fde68a" style="--dx:-26px;--dy:-10px;animation-delay:0.03s"/><circle class="spark" cx="294" cy="248" r="2.2" fill="#fbbf24" style="--dx:20px;--dy:-26px;animation-delay:0.23s"/><circle class="spark" cx="296" cy="247" r="1.6" fill="#fde68a" style="--dx:-11px;--dy:-31px;animation-delay:0.04s"/><circle class="spark" cx="295" cy="249" r="1.6" fill="#fff7d1" style="--dx:23px;--dy:-28px;animation-delay:0.3s"/><circle class="spark" cx="293" cy="245" r="2.2" fill="#fff7d1" style="--dx:-13px;--dy:-25px;animation-delay:0.08s"/><circle class="spark" cx="296" cy="248" r="1.2" fill="#fbbf24" style="--dx:-25px;--dy:-11px;animation-delay:0.29s"/><circle class="spark" cx="299" cy="247" r="1.6" fill="#fbbf24" style="--dx:10px;--dy:-8px;animation-delay:0.25s"/><circle class="spark" cx="299" cy="248" r="1.2" fill="#fde68a" style="--dx:0px;--dy:-16px;animation-delay:0.35s"/><circle class="spark" cx="293" cy="245" r="2.2" fill="#fbbf24" style="--dx:5px;--dy:-10px;animation-delay:0.5s"/><circle class="spark" cx="299" cy="248" r="1.6" fill="#fbbf24" style="--dx:15px;--dy:-24px;animation-delay:0.01s"/>
</g>
<g transform="translate(340,186)">
<rect class="holo-box" x="-30" y="-16" width="60" height="30" rx="4" fill="rgba(8,30,45,0.45)" stroke="#1e4a5c" stroke-width=".8"/>
<text id="ua-holo" x="0" y="8" text-anchor="middle" font-size="24" fill="#5eead4" font-family="monospace">ø</text>
</g>
<line class="lnk" x1="340" y1="202" x2="340" y2="232" stroke="#1e4a5c" stroke-width=".8" stroke-dasharray="2 3"/>
<ellipse class="glow" cx="300" cy="244" rx="60" ry="26" fill="url(#uaGlowG)"/>
<g class="smoke"><ellipse cx="350" cy="222" rx="18" ry="10" fill="#64748b"/><ellipse cx="366" cy="200" rx="14" ry="9" fill="#475569"/></g>
<rect x="210" y="384" width="180" height="3" rx="1.5" fill="#0b1020" opacity=".6"/>
<rect class="bar" x="210" y="384" width="180" height="3" rx="1.5" fill="#d97706" opacity=".85"/>
<text x="300" y="378" text-anchor="middle" font-size="8" fill="#475569" font-family="monospace" letter-spacing="2">ULEPSZANIE BRONI · RUSZNIKARZ</text>
<rect width="600" height="400" fill="url(#uaVig)"/>
<path class="wisp" d="M304,232 q-7,-9 0,-18 t0,-18" stroke="#d1fae5" stroke-width="1.4" fill="none" style="animation-delay:0s"/>
<path class="wisp" d="M322,232 q-7,-9 0,-18 t0,-18" stroke="#d1fae5" stroke-width="1.4" fill="none" style="animation-delay:0.8s"/>
<path class="wisp" d="M340,232 q-7,-9 0,-18 t0,-18" stroke="#d1fae5" stroke-width="1.4" fill="none" style="animation-delay:1.6s"/>
<rect class="scan" x="220" y="206" width="8" height="54" fill="url(#uaScanG)"/>
<g class="say"><rect x="254" y="94" width="284" height="46" rx="6" fill="rgba(5,8,16,0.9)" stroke="#4b5563" stroke-width="1"/><text x="266" y="112" font-size="13" fill="#9ca3af" font-family="monospace"><tspan x="266" dy="0">Kurwa...</tspan><tspan x="266" dy="17">Wybacz, ale coś poszło nie tak...</tspan></text></g>
<rect class="flash" width="600" height="400" fill="#fff"/>
`;

function playUpAnim(finalHtml, ok, done, lvl) {
  const level = lvl !== undefined ? lvl : (ok ? 1 : "x");
  const ov = document.createElement("div");
  ov.className = "up-anim lv-" + level;
  ov.innerHTML = '<div class="ua2"><svg viewBox="0 0 600 400" class="ua2-svg" xmlns="http://www.w3.org/2000/svg">' + UA_SVG + '</svg><div class="ua2-msg"></div></div>' +
    '<div class="ua-final"><div class="ua-lvl">' + (level === "x" ? "ø" : level) + '</div><div class="ua-lbl">' + finalHtml + '</div></div>';
  document.body.appendChild(ov);
  const root = ov.querySelector(".ua2"), msgEl = ov.querySelector(".ua2-msg"), holo = ov.querySelector("#ua-holo");
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("show")));
  root.classList.add("run"); // pasek kończy się z wynikiem (9.4 s)
  const X = ok ? 0 : 1500; // porażka: +1.5 s na tekst przed ruchem do butelki
  const T_RES = 9400, T_DONE = 10500 + X;
  const T_FIN = 10900 + X, T_END = T_FIN + 3000;
  at(0, () => { root.classList.add("at-work"); });            // praca
  at(5000, () => { root.classList.add("hold", "tension"); }); // napięcie
  at(T_RES, () => {                                           // wynik na broni
    root.classList.remove("tension");
    root.classList.add(ok ? "ok" : "bad", "strike");
    holo.textContent = ok ? "✓" : "ø";
    root.classList.add("reveal");
    if (!ok) { root.classList.remove("at-work", "hold"); root.classList.add("drink"); } // porażka: odkłada narzędzie, pije
  });
  at(T_RES + 700, () => root.classList.remove("strike"));
  at(ok ? 9800 : 14900 + X, () => { msgEl.innerHTML = finalHtml; msgEl.classList.add("show"); });
  at(T_DONE, () => { root.classList.remove("at-work", "hold"); root.classList.add("done", "nod"); });
  at(T_FIN, () => { ov.classList.add("final"); });            // scena znika, na czarnym tle wynik
  at(T_END - 500, () => ov.classList.add("out"));
  at(T_END, () => { timers.forEach(clearTimeout); ov.remove(); if (done) done(); });
}
function gunsmithAct(ref, mode) {
  if(mode!=="repair"&&upgradeGate52())return say(upgradeGate52(),"warn");
  const cur = ref.get();
  if (mode === "buy") {
    if (cur === 3) return say("Ta broń ma już najwyższy poziom.", "warn");
    if (cur === "x") return say("Zniszczona broń: najpierw naprawa (1000 kr).", "warn");
    if (save.credits < UP_COST) return say(`Za mało kredytów: brakuje ${UP_COST - save.credits} kr.`, "warn");
    const next = (cur || 0) + 1, chance = UP_CHANCE[next - 1];
    save.credits -= UP_COST;
    const ok = Math.random() < chance;
    ref.set(ok ? next : "x"); persist();
    playUpAnim(ok ? `${ref.name}: poziom ${next}` : `${ref.name}: zniszczona (ø)`, ok, () => { persist(); renderTrader(); }, ok ? next : "x");
    say(ok ? `Ulepszono: ${ref.name} do poziomu ${next}.` : `Ulepszenie nieudane: ${ref.name} zniszczona (ø).`, ok ? "hit" : "warn");
  } else if (mode === "repair") {
    if (cur !== "x") return say("Ta broń nie jest zniszczona.", "warn");
    if (save.credits < REPAIR_COST) return say(`Za mało kredytów: brakuje ${REPAIR_COST - save.credits} kr.`, "warn");
    save.credits -= REPAIR_COST;
    ref.set(1); persist();
    playUpAnim(`${ref.name}: naprawiona, poziom 1`, true, () => renderTrader(), 1);
    say(`Naprawiono: ${ref.name} (poziom 1).`, "hit");
  } else if (mode === "card") {
    if (cur === 3) return say("Ta broń ma już najwyższy poziom.", "warn");
    if (!(countItem(save.stash, "upgrade_card") > 0 || (save.loadout && countItem(save.loadout, "upgrade_card") > 0))) return say("Brak Karty ulepszenia.", "warn");
    removeById(countItem(save.stash, "upgrade_card") > 0 ? save.stash : save.loadout, "upgrade_card", 1);
    const next = cur === "x" ? 1 : (cur || 0) + 1;
    ref.set(next); persist();
    playUpAnim(`${ref.name}: poziom ${next} (karta)`, true, () => renderTrader(), next);
    say(`Karta ulepszenia: ${ref.name} do poziomu ${next}.`, "hit");
  }
}
let workshop17=null;
function renderGunsmith() {
  const host=$("hub-trader");
  if(!host)return;
  let box=$("gunsmith-panel");
  $("service-jump")?.remove();
  const enabled=["trader2","trader6"].includes(curTrader);
  if(!enabled||workshop17!==curTrader)workshop17=null;
  host.classList.toggle("workshop17",!!workshop17);
  if(!enabled){box?.remove();return}
  const jump=btn(workshop17?"← Wróć do sklepu":curTrader==="trader2"?"Warsztat · lufy i kolby":"Warsztat · celowniki i magazynki",()=>{
    workshop17=workshop17?null:curTrader;
    renderGunsmith();
    if(!workshop17) refreshGrids();
    $("service-jump").focus();
    $("trader-credits").scrollIntoView({block:"start"});
  });
  jump.id="service-jump";
  jump.setAttribute("aria-expanded",String(!!workshop17));
  $("trader-credits").appendChild(jump);
  if(!workshop17){box?.remove();return}
  if(!box){
    box=document.createElement("div");
    box.id="gunsmith-panel";
    box.className="panel gunsmith-panel";
    $("trader-credits").after(box);
  }

















  const weapons = gunsmithWeapons().filter(w=>curTrader==="trader2"||ITEMS[w.id].ammo);
  const cards = countItem(save.stash, "upgrade_card") + (save.loadout ? countItem(save.loadout, "upgrade_card") : 0);
  box.innerHTML = `<h3>Ulepszanie broni <small>750 kr · naprawa ø 1000 kr · karta ulepszenia: ${cards} szt.</small></h3>`;
  if(curTrader==="trader6")box.innerHTML="<h3>Sławiński · optyka i magazynki</h3>";
  else box.insertAdjacentHTML("beforeend","<p>Warsztat Karrasa · lufy, urządzenia wylotowe i kolby</p>");
  if (!weapons.length) { box.insertAdjacentHTML("beforeend", '<div class="gs-empty">Brak broni do ulepszenia.</div>'); return; }
  const list = document.createElement("div");
  list.className = "gs-list";
  weapons.forEach((w, idx) => {
    const up = w.get();
    const row = document.createElement("div");
    row.className = "gs-row";
    const lvl = up == null ? "" : upLevelSvg(up);
    row.innerHTML = `<div class="gs-name"><span class="gs-lvl">${lvl}</span>${w.name}<small>${w.label} · ${Object.values(w.owner[w.key]||{}).map(k=>ARM_PARTS[k]?.name).join(" / ")||"Fabryczna"}</small></div>`;
    const btns = document.createElement("div");
    btns.className = "gs-btns";
    btns.appendChild(btn("Inspekcja",()=>inspectWeapon(w.id,w.get(),w.owner[w.key]),"sm"));
    if(ITEMS[w.id].ammo)btns.appendChild(btn(modGate52()?"Montaż · "+modGate52():"Modyfikuj",()=>armService(w,curTrader),"sm",!!modGate52()));
    if(curTrader==="trader6"){row.appendChild(btns);list.appendChild(row);return;}
    const mk = (txt, mode, enabled) => { const b = document.createElement("button"); b.className = "sm"; const gate=mode!=="repair"&&upgradeGate52(); b.textContent = gate?(mode==="card"?"Karta · poz. 10":gate):txt; b.disabled = !!gate||!enabled; b.onclick = () => gunsmithAct(gunsmithWeapons()[idx], mode); btns.appendChild(b); };
    mk(up === "x" ? "Napraw (1000 kr)" : `Ulepsz (750 kr)`, up === "x" ? "repair" : "buy", up !== 3);
    mk("Użyj karty", "card", cards > 0 && up !== 3);
    row.appendChild(btns);
    list.appendChild(row);
  });
  box.appendChild(list);
}
const _renderTraderBase = renderTrader;
renderTrader = function () { _renderTraderBase(); renderGunsmith(); };

// Move an existing weapon without rerolling its gunsmith level.
function moveStoredWeapon(id) {
  function find(c) {
    for (const o of c.items) {
      if (o.id === id) return { c, o };
      if (o.inner) { const hit = find(o.inner); if (hit) return hit; }
    }
    return null;
  }
  const hit = find(save.stash);
  if (!hit || placeInstance(save.loadout, hit.o)) return false;
  hit.c.items.splice(hit.c.items.indexOf(hit.o), 1);
  return true;
}
document.addEventListener("keydown",e=>{
 if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!document.querySelector("#hub-trader.active:not(.workshop17)")||document.querySelector("dialog[open],.dlg-overlay"))return;
 const field=$("trader-search");if(field){e.preventDefault();field.focus();field.select()}
});

let forgeIndex21=0;
function forge21(){
 const box=$("forge21"),all=gunsmithWeapons();
 forgeIndex21=Math.min(forgeIndex21,Math.max(0,all.length-1));
 box.innerHTML=`<header class="tools21"><h2>Ulepszanie broni</h2><strong>${save.credits} kr</strong></header>`;
 if(upgradeGate52()||modGate52())box.append([upgradeGate52(),modGate52()&&"Montaż części od Tier 1 u Karrasa"].filter(Boolean).join(" • "));
 if(!all.length){box.append("Brak broni w ekwipunku i magazynie.");return}
 const w=all[forgeIndex21],lvl=w.get()||0,mods=w.owner[w.key]||{},broken=lvl==="x";
 const cards=countItem(save.stash,"upgrade_card")+countItem(save.loadout,"upgrade_card");
 box.insertAdjacentHTML("beforeend",`<label>Wybierz egzemplarz<select>${all.map((v,i)=>`<option value="${i}" ${i===forgeIndex21?"selected":""}>${i+1}. ${v.name} · ${v.label} · ${v.get()==="x"?"uszkodzona":"poz. "+(v.get()||0)}</option>`).join("")}</select></label>
 <div class="profile21">${armProfile(w.id,mods).replaceAll("wiSteel","forgeSteel").replaceAll("wiEdge","forgeEdge")}</div><p>${Object.values(mods).map(id=>ARM_PARTS[id]?.name).join(" · ")||"Konfiguracja fabryczna"}</p>
 <div class="grid21"><article><h3>Karras · poziom broni</h3></article><article><h3>Montaż części</h3></article></div>`);
 box.querySelector("select").onchange=e=>{forgeIndex21=+e.target.value;forge21();box.querySelector("select").focus()};
 const [a,b]=box.querySelectorAll("article"),lock=traderGateReason("trader2")||(!broken&&upgradeGate52());
 if(lock)a.classList.add("locked52");if(modGate52())b.classList.add("locked52");
 a.append(lock|| (lvl===3?"Osiągnięto poziom 3.":broken?"Naprawa przywraca poziom 1.":`Poziom ${lvl} → ${lvl+1} · ${Math.round(UP_CHANCE[lvl]*100)}% szans. Porażka niszczy broń. Naprawa kosztuje ${REPAIR_COST} kr.`));
 if(!lock&&lvl!==3){
  const price=broken?REPAIR_COST:UP_COST;
  a.append(btn((broken?"Napraw":"Ulepsz")+" · "+price+" kr",()=>gunsmithAct(w,broken?"repair":"buy"),"primary-btn",save.credits<price),btn("Karta · 100% ("+cards+")",()=>gunsmithAct(w,"card"),"sm",!cards||!!upgradeGate52()));
 }
 b.append(btn("Statystyki",()=>inspectWeapon(w.id,w.get(),mods),"sm"));
 if(ITEMS[w.id].ammo)for(const [id,title] of [["trader2","Karras · lufa, wylot i kolba"],["trader6","Sławiński · celownik i magazynek"]]){
  const reason=traderGateReason(id)||modGate52();
  b.append(btn(title,()=>armService(w,id),"sm",!!reason));
  if(reason)b.append(reason);
 }else b.append("Osprzęt jest dostępny dla broni palnej.");
}

function rank26({m}){return m.tutorial?0:m.tier||1}
const boardState26={};
function board26(box,list){
 if(!list.length)return;
 const state=boardState26[box.id||"shop"]??={};
 const root=document.createElement("div"),tabs=document.createElement("div"),index=document.createElement("div"),detail=document.createElement("div");
 root.className="board26";tabs.className="tabs26";index.className="index26";detail.className="detail26";
 root.append(tabs,index,detail);box.appendChild(root);
 const maps=new Map(list.map(q=>{
   const ids=questMapSet(q).filter(id=>MAPS[id]);
   return [q,ids.length?ids:["any"]];
 }));
 const keys=q=>state.maps?maps.get(q):[q.traderId];
 const groups=[...new Set(list.flatMap(keys))];
 const members=id=>list.filter(q=>keys(q).includes(id));
 const bar=document.createElement("div");bar.className="switchbar27";
 const toggle=btn("",()=>{
   state.maps=!state.maps;
   const current=list.find(q=>q.id===state.quest)||list[0];
   state.id=keys(current)[0];
   root.remove();board26(box,list);box.querySelector(".board26")?.classList.add("swapped27");
   box.querySelector(".switch27")?.focus({preventScroll:true});
 },"switch27");
 toggle.innerHTML="<span>Handlarze</span><span>Mapy</span>";
 toggle.setAttribute("role","switch");toggle.setAttribute("aria-label","Grupuj według map");
 toggle.setAttribute("aria-checked",String(!!state.maps));
 const caption=document.createElement("small");
 caption.textContent="Misje "+list.length+" · Do oddania "+list.filter(ready27).length;
 function ready27(q){return save.quests[q.id]==="active"&&questReady(q)}
 bar.append(toggle,caption);root.prepend(bar);
 const tr=id=>TRADERS.find(t=>t.id===id)||{name:"Handlarz"};
 const status=q=>save.quests[q.id]||"available";
 const ready=ready27;
 if(!groups.includes(state.id))state.id=groups[0];
 function show(q){
   state.quest=q.id;
   for(const b of index.children)b.setAttribute("aria-pressed",String(b.dataset.q===String(q.id)));
   detail.replaceChildren(createQuestCard(q,tr(q.traderId),status(q)));
   detail.scrollTop=0;
 }
 function choose(id){
   state.id=id;
   for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.tr===id));
   index.replaceChildren();
   const quests=members(id).sort((a,b)=>Number(ready(b))-Number(ready(a))||Number(status(b)==="active")-Number(status(a)==="active"));
   for(const q of quests){
     const b=btn(q.title,()=>show(q));b.dataset.q=q.id;
     const tag=document.createElement("small");
     tag.textContent=(state.maps?tr(q.traderId).name.split(" - ")[0]+" · ":"")+(q.isMain?"Główna":"Poboczna")+" · "+(ready(q)?"Do oddania":({active:"W toku",completed:"Ukończona"}[status(q)]||"Do przyjęcia"));
     if(ready(q))tag.style.color="#71edbf";
     if(partial42(q))mark42(tag);
     b.prepend(tag);index.appendChild(b);
   }
   show(quests.find(q=>q.id===state.quest)||quests[0]);
   index.scrollTop=index.querySelector('[aria-pressed="true"]')?.offsetTop||0;
 }
 for(const id of groups){
   const qs=members(id),count=qs.filter(ready).length;
   const label=state.maps?(MAPS[id]?.name||"Dowolna mapa"):tr(id).name.split(" - ")[0];
   const b=btn(label+" · "+qs.length+(count?"  ✓ "+count:""),()=>choose(id));
   if(qs.some(partial42))mark42(b);
   b.dataset.tr=id;tabs.appendChild(b);
 }
 choose(state.id);
}
