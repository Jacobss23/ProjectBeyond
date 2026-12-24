// === DZIENNIK ZADAŃ W RAJDZIE ===
// Pokazuje tylko te zadania, które da się zrobić na obecnej mapie:
//  - "Ewakuuj się z X": X pojawia się na tej mapie (w lootcie jej pomieszczeń),
//  - "Wyjdź ewakuacją z: mapa" – tylko gdy to ta mapa,
//  - "Pokonaj: wróg" – tylko gdy ten wróg występuje na tej mapie,
//  - "Znajdź: przedmiot" – przedmiot fabularny tej mapy.

function qjItemOnMap(itemId, mapKey) {
  const m = MAPS[mapKey];
  if (!m || !m.nodes) return false;
  for (const nid of Object.keys(m.nodes)) {
    const n = m.nodes[nid];
    const table = typeof n.loot === "string" ? n.loot : (n.loot && n.loot.table);
    if(n.guaranteed?.some(g=>g[0]===itemId)||n.minable?.type===itemId)return true;
    if(itemLootTier(ITEMS[itemId])<=(m.tier??1)&&[table,ENEMIES[n.enemy?.id]?.loot].some(t=>LOOT[t]?.some(e=>e.id===itemId)))return true;
    if ((n.questItems || []).some((qi) => qi.id === itemId)) return true;
  }
  return false;
}

function qjEnemyOnMap(enemyId, mapKey) {
  const m = MAPS[mapKey];
  if (!m || !m.nodes) return false;
  if (Object.values(m.nodes).some((n) => n.enemy && n.enemy.id === enemyId)) return true;
  return !!(m.enemyPool && m.enemyPool.some((p) => p[0] === enemyId));
}

function qjTasks(q, mapKey) {
  const tasks = [];
  (q.req || []).forEach((r) => {
    if(ITEMS[r.id]?.quest)return;
    const src=CONTRACT_SUPPLY[r.id];
    if(!qjItemOnMap(r.id,mapKey)&&src?.[0]!==mapKey)return;
    const bag=countItem(raid.bag,r.id)+countItem(save.pocket||{items:[]},r.id);
    const held=countItem(save.stash,r.id)+bag;
    const carried=(save.questCarry?.[q.id]?.[r.id]||0)+Math.min(bag,raid.found?.[r.id]||0);
    const have=held;
    const target=contractRaidQty(q,r);if(target)tasks.push({text:"Wynieś: "+ITEMS[r.id].name,cur:Math.min(target,carried),need:target,done:carried>=target});
    const where=src?.[0]===mapKey?" · "+MAPS[mapKey].nodes[src[1]].name:"";
    tasks.push({text:"Oddaj: "+ITEMS[r.id].name+where,cur:Math.min(have,r.qty),need:r.qty,done:have>=r.qty});
  });
  if(q.task?.map===mapKey){
    const done=!!(save.taskDone?.[q.id]||raid.flags?.[q.id]);
    tasks.push({text:(done?"": "[T] ")+q.task.label+" · "+MAPS[mapKey].nodes[q.task.node].name,cur:+done,need:1,done});
  }
  if (q.mustExtract === mapKey) {
    const done = !!(save.questExtract || {})[q.id];
    tasks.push({ text: `Wyjdź ewakuacją z: ${MAPS[mapKey].name}`, cur: done ? 1 : 0, need: 1, done });
  }
  if (q.kill && qjEnemyOnMap(q.kill, mapKey)) {
    const done = !!(save.kills?.[q.kill]||raid.flags?.["kill_"+q.kill]);
    const name = (ENEMIES[q.kill] && ENEMIES[q.kill].name) || q.kill;
    tasks.push({ text: `Pokonaj: ${name}`, cur: done ? 1 : 0, need: 1, done });
  }
  (q.questItems || []).forEach((qi) => {
    if (qi.map !== mapKey) return;
    const total=(save.questCarry?.[q.id]?.[qi.id]||0)+countItem(raid.bag,qi.id)+countItem(save.pocket||{items:[]},qi.id);
    const given=save.questGiven41?.[q.id]?.[qi.id]||0;
    tasks.push({text:ITEMS[qi.id].name+" · "+(given>=qi.qty?"Oddano":MAPS[mapKey].nodes[qi.node].name),cur:Math.min(total,qi.qty),need:qi.qty,done:total>=qi.qty});
  });
  return tasks;
}

function qjTraderName(q) {
  const t = (typeof TRADERS !== "undefined" ? TRADERS : []).find((x) => x.id === q.traderId);
  return t ? t.name : "";
}

let qjOpen = false;
function renderQJournal() {
  const body = document.getElementById("qj-body");
  if (!body || typeof save === "undefined" || !save || !raid) return;
  const mapKey = raidMapKey();
  const mapEl = document.getElementById("qj-map");
  if (mapEl) mapEl.textContent = (MAPS[mapKey] && MAPS[mapKey].name) || mapKey;
  const entries = (typeof QUESTS !== "undefined" ? QUESTS : [])
    .filter((q) => save.quests && save.quests[q.id] === "active")
    .map((q) => ({ q, tasks: qjTasks(q, mapKey) }))
    .filter((e) => e.tasks.length);
  if(save.radio23&&!raid.testMode){
    const q=radioQuest23(save.radio23);
    if(q.task.map===mapKey)entries.unshift({q,tasks:qjTasks(q,mapKey)});
  }
  let hint="";
  if(MAP.tutorial&&MAP.repair){
    const {route,rows}=marsJournal47();
    hint=route;
    entries.unshift({q:{title:"Uruchom statek"},tasks:rows.map(([text,done])=>({text,done,cur:+done,need:1}))});
  }
  const room=MAP.nodes[raid.node].name;
  for(const e of entries){
    e.here=e.tasks.some(t=>!t.done&&t.text.endsWith(" · "+room));
    e.done=e.tasks.filter(t=>t.done).length;
  }
  entries.sort((a,b)=>Number(b.here)-Number(a.here)||Number(a.done===a.tasks.length)-Number(b.done===b.tasks.length));
  if (!entries.length) {
    qjSet(body, '<div class="qj-empty">Brak zadań do wykonania na tej mapie.</div>');
    return;
  }
  const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const left=entries.reduce((n,e)=>n+e.tasks.length-e.done,0);
  qjSet(body,`<div class="where47">${esc(room)} <b>Pozostało: ${left}</b></div>`+
    (hint?`<p class="route47">${esc(hint)}</p>`:"")+entries.map(e=>`
    <section class="card47 ${e.here?"here47":""}">
      <small>${e.here?"TU · ":""}${esc(qjTraderName(e.q)|| (e.q.task?"Radio":"Mars"))}${e.q.isMain?" · Główne":""}</small>
      <strong>${esc(e.q.title)}</strong>
      <progress value="${e.done}" max="${e.tasks.length}"></progress>
      ${e.tasks.map(t=>`<div class="line47 ${t.done?"ok47":""}"><b>${t.done?"✓":"○"}</b><span>${esc(t.text)}</span><b>${t.need>1?t.cur+"/"+t.need:""}</b></div>`).join("")}
      ${e.q.task&&raid.flags?.[e.q.id]&&!save.taskDone?.[e.q.id]?"<small>Ewakuuj się, by zachować postęp.</small>":""}
    </section>`).join(""));
}
// Przebudowa listy tylko przy zmianie treści (co 800 ms odświeżania nie miga)
function qjSet(body, html) {
  if (body.dataset.sig === html) return;
  body.dataset.sig = html;
  const y=body.scrollTop;body.innerHTML=html;body.scrollTop=y;
}

function toggleQJournal(force) {
  const panel = document.getElementById("qj-panel");
  const btn = document.getElementById("qj-toggle");
  if (!panel) return;
  qjOpen = typeof force === "boolean" ? force : !qjOpen;
  fx47(qjOpen?"open":"close");
  panel.classList.toggle("open", qjOpen);
  panel.setAttribute("aria-hidden", String(!qjOpen));
  if (btn) btn.classList.toggle("active", qjOpen);
  if (qjOpen) renderQJournal();
}

document.addEventListener("keydown", (e) => {
  if(e.repeat)return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.key === "j" || e.key === "J") toggleQJournal();
  if (e.key === "Escape" && qjOpen) toggleQJournal(false);
});

// odświeżanie listy, gdy dziennik jest otwarty (np. zebrano przedmiot)
setInterval(() => { if (qjOpen) renderQJournal(); }, 800);
