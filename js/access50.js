// Narzędzia pokładowe. Każda komenda przechodzi przez terminalCommand.
const dev50={
 devKeys:["Trzy klucze dostępu po 5 użyć",()=>["accessD17","accessV07","accessH03"]],
 devRFID:["Materiały na komplet kluczy",()=>[["blank50",3],["wires",6],"scrap","circuit","cloth"]],
 devParts:["12 przedmiotów z serii 50",()=>Array.from({length:12},(_,i)=>"part50_"+i)],
 devAmmo:["Po 60 nabojów do każdego kalibru",()=>[...new Set(Object.values(ITEMS).map(i=>i.ammo).filter(id=>ITEMS[id]))].map(id=>[id,60])],
 devBank:["+10 000 kr",()=>{save.credits+=10000}],
 devLevel:["Awans o jeden poziom",()=>{grantXp(save,xpForLevel(save.level)-save.xp)}],
 devMax:["Poziom postaci 50",()=>{grantXp(save,1000000)}],
 devSkills:["Wszystkie umiejętności na 30",()=>{for(const id in SKILLS)grantSkillXp(save,id,1000000)}],
 devRest:["Pełne HP, jedzenie i woda",()=>{save.hp=save.maxHp;save.hunger=save.thirst=100}]
};
function runDev50(key){
 const name=Object.keys(dev50).find(k=>k.toLowerCase()===key);
 if(!name)return false;
 const [desc,fn]=dev50[name],items=fn();
 if(items){
  const c=clone(save.stash);
  for(const entry of items){
   const [id,n]=Array.isArray(entry)?entry:[entry,1];
   if(addToContainer(c,id,n)){say("Brak miejsca na zestaw. Zwolnij magazyn.","warn");return true}
  }
  closeContainer();Object.assign(save.stash,c);
 }
 persist();say(name+" · "+desc,"hit");return true
}
function panel50(title){
 const d=document.createElement("dialog");d.className="panel50";
 d.innerHTML='<header><b></b><button class="sm">Zamknij ×</button></header><section></section>';
 d.querySelector("b").textContent=title;
 d.querySelector("button").onclick=()=>d.close();
 d.onclose=()=>d.remove();d.onkeydown=e=>e.stopPropagation();
 document.body.append(d);d.showModal();return d
}
function devPanel50(){
 const d=panel50("Terminal • narzędzia deweloperskie"),box=d.querySelector("section");
 box.className="dev50";
 for(const {cmd,desc} of [...TERMINAL_COMMANDS,{cmd:"devW1x",desc:"Porażka ulepszenia · podgląd"},...Object.entries(dev50).map(([cmd,[desc]])=>({cmd,desc}))]){
  const b=document.createElement("button"),s=document.createElement("small");
  b.textContent=cmd;s.textContent=desc;b.append(s);
  b.onclick=()=>{d.close();terminalCommand(cmd)};box.append(b)
 }
}
function lookup50(){
 const d=panel50("Indeks pokładowy"),box=d.querySelector("section"),input=document.createElement("input");
 input.placeholder="Przedmiot, handlarz, mapa, wróg lub misja…";input.type="search";
 box.before(input);input.focus();
 const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ł","l");
 const wiki=name=>{wikiOpen();const q=$("wiki-q");q.value=name;q.dispatchEvent(new Event("input"))};
 const map=id=>{goTo("hub-raid");rmapOpenMap(id)};
 const missions=(id,quest)=>{boardState26["quests-list"]={id,quest,maps:false};questLocFilter="all";showCompletedQuests=!!quest&&save.quests[quest]==="completed";questFilterStatus="active";goTo("hub-quests");renderQuests()};
 const shop=(t,id)=>{
  goTo("hub-trader");
  if(traderGateReason(t.id)){openTraderTree("hub-trader");return}
  traderOnlyAffordable=false;shop17={seller:t.id,kind:"all",qty:{}};traderSearch=id?ITEMS[id].name:"";selectTrader(t.id);
 };
 const traderName=t=>t.name.split(" - ")[0];
 function group(name){
  const section=document.createElement("article"),label=document.createElement("strong");
  label.textContent=name;section.append(label);box.append(section);
  return (text,fn)=>{const b=document.createElement("button");b.className="sm ghost";b.textContent=text;b.onclick=()=>{d.close();fn()};section.append(b)}
 }
 function inventory(id){
  goTo("hub-inv");
  requestAnimationFrame(()=>{
    const el=document.querySelector('#hub-inv [data-item50="'+id+'"]')||$("eq-slots-container");
    el?.scrollIntoView({block:"center"});el?.animate([{outline:"3px solid #ffc16f"},{outline:"3px solid transparent"}],{duration:2300})
  })
 }
 function show(){
  box.replaceChildren();const q=norm(input.value.trim());
  if(q.length<2){box.textContent="Wpisz co najmniej dwa znaki. Spróbuj „Krass”, „Striker” lub „RFID”.";return}
  const match=s=>norm(s).includes(q);
  for(const t of TRADERS)if(match(t.name+(t.id==="trader2"?" Krass Kraas Rusztnikarz":""))){
   const link=group(t.name);
   link("Handlarze"+(traderGateReason(t.id)?" · "+traderGateReason(t.id):""),()=>shop(t));
   link("Misje handlarzy",()=>missions(t.id));
   link("Drzewo kontaktów",()=>openTraderTree("hub-main"));
   if(["trader2","trader6"].includes(t.id))link("Ulepszanie broni",()=>goTo("hub-forge"))
  }
  for(const [id,it] of Object.entries(ITEMS))if(match(it.name)||match(id)){
   const link=group(it.name);
   if([save.stash,save.loadout,save.pocket].some(c=>c&&countItem(c,id))||Object.values(save.equipped).some(v=>(v?.id||v)===id))link("Magazyn i ekwipunek",()=>inventory(id));
   for(const t of TRADERS){
    const tier=Object.entries(t.stock||{}).find(([,arr])=>arr.includes(id));
    if(tier)link(traderName(t)+" · T"+tier[0]+(traderGateReason(t.id)?" · zamknięte":""),()=>shop(t,id))
   }
   for(const module of new Set(RECIPES.filter(r=>r.out[0]===id||r.in.some(([k])=>k===id)).map(r=>r.module))){
    const i=SHIP_MODULES.findIndex(m=>m.id===module);if(i>=0)link(SHIP_MODULES[i].name||module,()=>deckOpen("Pokład",i))
   }
   for(const task of QUESTS)if(task.req?.some(r=>r.id===id)&&!getQuestAvailability(task,save).startsWith("locked"))link(task.title,()=>missions(task.traderId,task.id));
   for(const [mid,m] of Object.entries(MAPS))if(mid!=="test_arena"&&Object.values(m.nodes).some(n=>it.keyFor&&n.keyLock===it.keyFor||!n.reserve50&&LOOT[n.loot?.table]?.some(e=>e.id===id)))link(m.name,()=>map(mid));
   link("Wiki",()=>wiki(it.name))
  }
  for(const [id,m] of Object.entries(MAPS))if(id!=="test_arena"&&(match(m.name)||Object.values(m.nodes).some(n=>match(n.name))))group(m.name)("Mapa",()=>map(id));
  for(const task of QUESTS)if(match(task.title)&&!getQuestAvailability(task,save).startsWith("locked"))group(task.title)("Misje handlarzy",()=>missions(task.traderId,task.id));
  for(const e of Object.values(ENEMIES))if(match(e.name))group(e.name)("Wiki",()=>wiki(e.name));
  if(!box.children.length)box.textContent="Brak wyników."
 }
 input.oninput=show;input.onkeydown=e=>{if(e.key==="Enter")box.querySelector("button")?.click()};show()
}
