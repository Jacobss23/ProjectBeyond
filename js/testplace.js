// === Tryb testowy (devTestPlace): panel spawnu wrogów/bossów, nieśmiertelność, nieskończona amunicja ===
// Wyjście: wpisz na klawiaturze e, x, x, i, t, t. Wyjście NIE daje statystyk, questów ani przedmiotów:
// zapis gracza przywracany jest z kopii z momentu startu testu.
(function () {
  if (typeof params === "undefined" || params.get("test") !== "1") return;

  // Wyjście z testu: przywrócenie zapisu sprzed startu
  let exitBuf = "";
  window.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && ((t.tagName === "INPUT" && t.type !== "checkbox") || t.tagName === "TEXTAREA")) return;
    exitBuf = (exitBuf + String(e.key || "").toLowerCase()).slice(-6);
    if (exitBuf === "exxitt") testExit();
  });

  // Panel
  const panel = document.createElement("div");
  panel.id = "test-panel";
  panel.style.cssText = "position:fixed;left:10px;bottom:10px;width:230px;max-height:calc(100vh - 160px);overflow:auto;z-index:9999;background:rgba(8,12,22,0.94);border:1px solid #38bdf8;border-radius:6px;padding:8px;font:12px sans-serif;color:#e2e8f0;";
  panel.innerHTML = `<div id="tp-head" style="font-weight:bold;margin-bottom:6px;color:#38bdf8;cursor:pointer;user-select:none">TEST RAID ▾</div><div id="tp-body">
    <label><input type="checkbox" id="tp-god"> Nieśmiertelność</label><br>
    <label><input type="checkbox" id="tp-ammo"> Nieskończona amunicja</label><br>
    <label><input type="checkbox" id="tp-variant"> Wypaczona wersja</label>
    <div style="margin:6px 0 4px;color:#94a3b8">Poziom postaci: <b id="tp-lvl-cur"></b> <span style="color:#64748b;font-size:10px">(nowi wrogowie skalują się od respawnu)</span></div>
    <div style="display:flex;gap:4px;align-items:center"><input type="number" id="tp-lvl" min="1" max="50" value="1" style="width:60px;background:#111827;color:#e2e8f0;border:1px solid #334155"><button id="tp-lvl-set" style="cursor:pointer;background:#111827;color:#e2e8f0;border:1px solid #334155;border-radius:3px;padding:2px 8px">Ustaw</button></div>
    <button id="tp-dummy" class="sm ghost" style="margin:4px 0">Dodaj manekina (nieśmiertelny)</button>
    <div style="margin:6px 0 4px;color:#94a3b8">Bossowie</div><div id="tp-bosses"></div>
    <div style="margin:6px 0 4px;color:#94a3b8">Przeciwnicy</div><div id="tp-enemies"></div>
    <div style="margin:6px 0 4px;color:#94a3b8">Przedmioty (do plecaka)</div>
    <div style="color:#64748b;font-size:10px">Broń</div><div id="tp-items-weapon"></div>
    <div style="color:#64748b;font-size:10px">Amunicja (pełny stos)</div><div id="tp-items-ammo"></div>
    <div style="color:#64748b;font-size:10px">Wyposażenie</div><div id="tp-items-equip"></div>
    <div style="color:#64748b;font-size:10px">Akceleratory (AX)</div><div id="tp-items-mod"></div>
    <div style="color:#64748b;font-size:10px">Leczenie (pełny stos)</div><div id="tp-items-heal"></div>
    <div style="color:#64748b;font-size:10px">Prowiant (pełny stos)</div><div id="tp-items-food"></div>
    <div style="margin-top:8px;color:#94a3b8">Wyjście: e x x i t t</div></div>`;
  document.body.appendChild(panel);
  // zwijanie panelu, żeby nie zasłaniał ekwipunku (domyślnie zwinięty)
  const tpBody = document.getElementById("tp-body"), tpHead = document.getElementById("tp-head");
  const setTpOpen = (open) => { tpBody.style.display = open ? "" : "none"; tpHead.textContent = "TEST RAID " + (open ? "▾" : "▸"); panel.style.width = open ? "230px" : "auto"; };
  tpHead.onclick = () => setTpOpen(tpBody.style.display === "none");
  setTpOpen(false);
  document.getElementById("tp-dummy").onclick = () => testDummy();
  // w arenie testowej manekin pojawia się od razu
  setTimeout(() => { if (typeof raid !== "undefined" && raid && !raid.over && typeof testDummy === "function" && typeof raidMapKey === "function" && raidMapKey() === "test_arena") testDummy(); }, 600);

  const bosses = [], normal = [];
  Object.entries(ENEMIES).forEach(([id, ed]) => {
    if (ed && ed.boss) bosses.push([id, ed]);
    else if (ed && !ed.phantom && id !== "zjawa_chor") normal.push([id, ed]);
  });
  const byName = (a, b) => (a[1].name || a[0]).localeCompare(b[1].name || b[0], "pl");
  const mkBtn = (id, ed) => {
    const b = document.createElement("button");
    b.textContent = ed.name || id;
    b.style.cssText = "display:block;width:100%;margin:2px 0;padding:3px;font-size:11px;cursor:pointer;background:#111827;color:#e2e8f0;border:1px solid #334155;border-radius:3px;";
    b.onclick = () => testSpawn(id);
    return b;
  };
  const lvlCur = () => { const el = document.getElementById("tp-lvl-cur"); if (el) el.textContent = String(save.level || 1); };
  lvlCur();
  document.getElementById("tp-lvl-set").onclick = () => {
    const L = Math.min(50, Math.max(1, Math.round(Number(document.getElementById("tp-lvl").value) || 1)));
    save.level = L; save.xp = 0; // tylko w teście: cofane przy wyjściu (testBackup)
    lvlCur();
    log(`[TEST] Poziom postaci: ${L}. Nowo zrespieni wrogowie skalują się do tego poziomu.`, "tip");
  };
  bosses.sort(byName).forEach(([id, ed]) => document.getElementById("tp-bosses").appendChild(mkBtn(id, ed)));
  normal.sort(byName).forEach(([id, ed]) => document.getElementById("tp-enemies").appendChild(mkBtn(id, ed)));
  // Przedmioty: tylko broń, amunicja, wyposażenie, leczenie i prowiant
  const HEAL_IDS = ["bandage", "tourniquet", "hemostatic", "ointment", "splint", "medkit", "morphine", "stim_adrenal", "stim_bleedstop", "saturn_cola", "decontam_kit", "nanite_serum", "adrenal_patch", "antitoksyna", "bandaz_zbiorczy", "kompres_chlodzacy", "shield_gel"];
  const FOOD_IDS = ["ration", "water", "konserwa", "suszone_owoce", "batonik", "sok_owocowy", "woda_mineralna", "tytan_woda", "herbata_hydro", "sol_max", "nebula_fizz", "vitalis_orbit", "racja_wojskowa", "titan_ration"];
  const itemBtn = (id, qty) => {
    const it = ITEMS[id] || {};
    const b = document.createElement("button");
    b.textContent = it.name || id;
    b.style.cssText = "display:block;width:100%;margin:2px 0;padding:3px;font-size:11px;cursor:pointer;background:#111827;color:#e2e8f0;border:1px solid #334155;border-radius:3px;";
    b.onclick = () => {
      if (!raid || raid.over) return;
      const left = addToContainer(raid.bag, id, qty); // zwraca liczbę NIEumieszczonych sztuk
      if (left > 0) log(`[TEST] Brak miejsca w plecaku: zostało ${left} szt.`, "warn");
      else log(`[TEST] Dodano: ${it.name || id}${qty > 1 ? ` x${qty}` : ""}.`, "tip");
      render();
    };
    return b;
  };
  const fill = (elId, ids, qtyFn) => {
    const box = document.getElementById(elId);
    ids.filter((id) => ITEMS[id]).sort((a, b) => (ITEMS[a].name || a).localeCompare(ITEMS[b].name || b, "pl"))
      .forEach((id) => box.appendChild(itemBtn(id, qtyFn(id))));
  };
  const all = Object.keys(ITEMS);
  fill("tp-items-weapon", all.filter((id) => ITEMS[id].type === "weapon"), () => 1);
  fill("tp-items-ammo", all.filter((id) => ITEMS[id].type === "ammo"), (id) => stackMax(id));
  fill("tp-items-equip", all.filter((id) => ["armor", "helmet", "backpack"].includes(ITEMS[id].type)), () => 1);
  fill("tp-items-mod", ["ax1", "ax2", "ax3"], () => 1);
  fill("tp-items-heal", HEAL_IDS, (id) => stackMax(id));
  fill("tp-items-food", FOOD_IDS, (id) => stackMax(id));

  document.getElementById("tp-god").onchange = (e) => { raid.testGod = e.target.checked; };
  document.getElementById("tp-ammo").onchange = (e) => { raid.testAmmo = e.target.checked; };

  // Spawn w pobliżu gracza (w zasięgu kadru)
  window.testSpawn = function (id) {
    if (!raid || raid.over) return;
    const W = V2D.RW, H = V2D.RH;
    const a = Math.random() * Math.PI * 2;
    const x = Math.min(W - 60, Math.max(60, V2D.x + Math.cos(a) * 200));
    const y = Math.min(H - 60, Math.max(60, V2D.y + Math.sin(a) * 200));
    const room = V2C.rooms[raid.node] || (V2C.rooms[raid.node] = { enemies: [], cleared: false });
    const variant = !!(document.getElementById("tp-variant") || {}).checked;
    const ed = ENEMIES[id];
    const shTest = variant && !ed.boss ? (Math.random() < 0.5 ? 3 : 5) : 0; // tarcza wypaczonych jak w zwykłym spawnie
    let en;
    if (id === "choir_glos") {
      en = v2dMakeGlos();
      en.x = x; en.y = y; en.placeNear = false;
    } else {
      const hp = ed.boss ? v2dBossHp(id) : Math.round(Math.max(12, Math.round(ed.hp * 0.5)) * 1.15 * v2dLevelHpMult()); // skalowanie do poziomu postaci jak w zwykłym spawnie
      const beh = V2C_BEHAVIOUR[id] || "rush";
      const mech = { ...(V2C_MECH[id] || {}) };
      let hpF = hp, dmg = v2dScaleDmg(Array.isArray(ed.dmg) ? [...ed.dmg] : ed.dmg);
      if (variant && !ed.boss) { hpF = Math.round(hp * 2.86); dmg = Array.isArray(dmg) ? dmg.map((v) => Math.round(v * 1.75)) : dmg; if (mech.speed && beh !== "runner") mech.speed *= 1.15; }
      en = {
        boss: !!ed.boss, r: ed.boss ? 26 : (variant ? 18 : 0), warden: id === "signal_warden", variant: variant && !ed.boss,
        shield: shTest, shieldMax: shTest, smokeT: 1,
        id, name: variant && !ed.boss ? `${V2D_VARIANT_PREFIX} ${ed.name}` : (ed.name || id), x, y, hp: hpF, maxHp: hpF, dmg,
        acc: ed.acc || 0.6, behaviour: beh, mech, aware: true, spotted: false, human: ed.strain === "human",
        cool: 0.4 + Math.random(), attack: 0, dir: Math.random() < 0.5 ? 1 : -1, travel: 0, alive: true,
      };
    }
    room.enemies.push(en);
    room.cleared = false;
    if (en.boss) V2FX.bossWarn = 2.5;
    fxRing(x, y, "#38bdf8", 24);
    log(`[TEST] Spawn: ${en.name}.`, "tip");
  };

  // Manekin: nieśmiertelny wróg stojący po prawej stronie pokoju, zapisuje obrażenia
  window.testDummy = function () {
    if (!raid || raid.over) return;
    const room = V2C.rooms[raid.node] || (V2C.rooms[raid.node] = { enemies: [], cleared: false });
    if (room.enemies.some((e) => e.dummy)) { log("[TEST] Manekin już stoi w pokoju.", "tip"); return; }
    // u góry pokoju, z dala od krawędzi
    const x = V2D.RW * 0.5, y = Math.max(140, V2D.RH * 0.22);
    // id istniejącego wroga (żeby miał sprite i rysowanie), bez zachowań ataku
    const baseId = Object.keys(ENEMIES).find((k) => ENEMIES[k] && !ENEMIES[k].boss) || "dummy";
    room.enemies.push({
      dummy: true, homeX: x, homeY: y, id: baseId, name: "Manekin testowy", boss: false, warden: false, variant: false,
      shield: 0, shieldMax: 0, smokeT: 1, x, y, r: 16, hp: 1e9, maxHp: 1e9, dmg: [0, 0], acc: 0,
      behaviour: "rush", mech: { speed: 0 }, aware: true, spotted: true, human: false,
      cool: 1e9, attack: 0, dir: 1, travel: 0, alive: true, invuln: false, hits: [], lastDmg: 0,
    });
    room.cleared = false;
    fxRing(x, y, "#fde68a", 24);
    log("[TEST] Manekin dodany: nieśmiertelny, pokazuje obrażenia.", "tip");
  };

  // Wyjście do schronu bez skutków rajdu
  window.testExit = function () {
    try {
      const raw = localStorage.getItem("testBackup");
      if (raw) localStorage.setItem(`saveSlot_${getSlot()}`, raw);
      localStorage.removeItem("testBackup");
      sessionStorage.removeItem(RAID_SNAP_KEY);
      sessionStorage.removeItem("raidTransit");
    } catch (e) {}
    window.location.replace("hideout.html");
  };
})();
