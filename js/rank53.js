(()=>{
 if(!save)return;
 const name=t=>t.name.split(" - ")[0],tiers=()=>Object.fromEntries(TRADERS.map(t=>[t.id,getTraderTier(save,t.id)]));
 function snapshot(level,tier){
  const entries={},add=(id,group,label)=>entries[id]=[group,label];
  for(const t of availableTraders()){
   const n=name(t),rank=tier[t.id];
   add(t.id,"Handlarze",n);
   for(const [k,list] of Object.entries(Array.isArray(t.stock)?[t.stock]:t.stock||{})){
    if(+k>rank)continue;
    for(const id of list)if(ITEMS[id]&&shopLevel50(id)<=level)
     add(t.id+"/"+id,ITEMS[id].type==="weapon"?"Broń":"Sklep",ITEMS[id].name+" · "+n);
   }
   for(const o of t.barter||[])if(o.tier<=rank)add(t.id+"/swap/"+o.give,"Wymiana",ITEMS[o.give]?.name+" · "+n);
   if(t.id==="trader2"&&!upgradeGate52())add("up","Warsztat","Ulepszanie broni ø–3 i karty ulepszeń");
   if(!modGate52()&&["trader2","trader6"].includes(t.id))add("mod"+t.id,"Montaż",n+" · "+(t.id==="trader2"?"lufa, wylot i kolba":"celownik i magazynek"));
  }
  for(const [id,m] of Object.entries(MAPS)){
   if(m.tutorial)continue;
   if(!mapLockReason(id,true)&&(!m.viaTransit||!mapLockReason(m.viaTransit)))
    add("map/"+id,"Mapy",m.name+(m.viaTransit?" przez "+MAPS[m.viaTransit].name:""));
  }
  for(const q of QUESTS)if(getQuestAvailability(q,save)==="available")add("q/"+q.id,"Misje",q.title);
  return {level,tier,entries};
 }
 let last,card,timer,queue=[];
 function check(s){
  if(s!==save)return;
  const level=s.level,tier=tiers(),old=s.rank53;
  const signature=JSON.stringify([level,tier,s.totalKills,s.skills?.przeszukiwanie?.level,s.skills?.inzynieria?.level,s.tutorialDone,s.wegaUnlocked,s.hashImplemented,s.kills?.archive_mother,moduleLevel(s,"Komunikacja"),moduleLevel(s,"Silniki"),s.quests,countItem(s.stash,"fuel_cell")+countItem(s.loadout,"fuel_cell")>0]);
  if(signature===last&&!s.raidStart)return;
  const now=snapshot(level,tier);
  last=signature;s.rank53=now;
  if(!old?.entries)return;
  const titles=[],rows=[];
  if(level>old.level){
   titles.push("Poziom "+old.level+" → "+level);
   const hp=10*(Math.floor(level/5)-Math.floor(old.level/5));
   if(hp)rows.push(["Postać","+"+hp+" do maksymalnego HP"]);
  }
  for(const t of TRADERS)if(tier[t.id]>old.tier[t.id])titles.push(name(t)+" · Tier "+old.tier[t.id]+" → "+tier[t.id]);
  if(!titles.length)return;
  for(const [id,row] of Object.entries(now.entries))if(!old.entries[id])rows.push(row);
  for(const [id,m] of Object.entries(MAPS)){
   const u=m.unlock,l=mapLevel53(id);
   if(!now.entries["map/"+id]&&((old.level<l&&level>=l)||(u&&old.tier[u.trader]<u.tier&&tier[u.trader]>=u.tier))){
    const reason=mapLockReason(id,true)||(m.viaTransit&&mapLockReason(m.viaTransit));
    if(reason)rows.push(["Nadal zamknięte",m.name+" · "+reason]);
   }
  }
  queue.push({titles,rows});setTimeout(show,0);
 }
 function show(){
  if(card||!queue.length)return;
  const {titles,rows}=queue.shift();
  const el=card=document.createElement("aside");
  el.id="rank53";el.setAttribute("role","status");el.setAttribute("popover","manual");
  function line(tag,txt){const a=document.createElement(tag);a.textContent=txt;el.append(a);return a}
  const close=()=>{el.onfocusout=el.onmouseleave=null;clearTimeout(timer);el.remove();card=null;show()};
  const x=line("button","×");x.ariaLabel="Zamknij powiadomienie";x.onclick=close;
  line("small","❯❯  AWANS");
  titles.forEach(t=>line("h3",t));
  const groups=new Map();
  for(const [k,v] of rows){if(!groups.has(k))groups.set(k,[]);groups.get(k).push(v)}
  for(const [k,list] of groups){line("strong",k);line("div",list.join("  •  "))}
  if(!rows.length)line("div","Ten awans nie otwiera nowych opcji.");
  document.body.append(el);el.showPopover?.();
  const start=()=>{clearTimeout(timer);timer=setTimeout(close,Math.min(30000,8000+rows.length*1300))};
  el.onmouseenter=el.onfocusin=()=>clearTimeout(timer);el.onmouseleave=el.onfocusout=start;start();
 }
 window.rankCheck53=check;
 const before=save.rank53;
 check(save);
 if(before&&(before.level!==save.level||JSON.stringify(before.tier)!==JSON.stringify(save.rank53.tier)))writeSave(save);
})();
