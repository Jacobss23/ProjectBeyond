// Plan powstaje na kopii. Płatność i zmiana ekwipunku następują razem.
function gearPlan19(tier,opts={}){
 const prices=new Map();
 for(const t of availableTraders()){
  const ids=Array.isArray(t.stock)?t.stock:Object.entries(t.stock).filter(([k])=>+k<=getTraderTier(save,t.id)).flatMap(([,a])=>a);
  for(const id of ids)if(ITEMS[id]&&!ITEMS[id].quest&&shopLevel50(id)<=save.level)
    prices.set(id,Math.min(prices.get(id)??Infinity,buyPrice(id,t)));
 }
 const s=clone(save),eq=s.equipped??={},lines=[];
 let cost=0;
 const fail=msg=>{throw new Error(msg)};
 function owned(c,id){
  for(const o of c.items){
   if(o.id===id&&o.up!=="x")return [c,o];
   if(o.inner){const hit=owned(o.inner,id);if(hit)return hit}
  }
 }
 function charge(id,n,missing){
  const price=missing?prices.get(id)*missing:0;
  if(!Number.isFinite(price))fail("Brak w sprzedaży — "+ITEMS[id].name);
  cost+=price;
  lines.push(ITEMS[id].name+(n>1?" ×"+n:"")+" · "+(price?price+" kr":"własne"));
 }
 function wear(id,slot){
  if(eq[slot]===id&&eq[slot+"Up"]!=="x"){charge(id,1,0);return}
  const source=owned(s.loadout,id)||owned(s.stash,id);
  charge(id,1,source?0:1);
  if(source)consumeInst(...source,1);
   
  const item={...source?.[1],id,qty:1};
  if(eq[slot]){
   if(addToContainer(s.stash,eq[slot],1,{mods:eq[slot+"Mods"],up:eq[slot+"Up"]}))fail("Brak miejsca na poprzedni sprzęt.");
   eq[slot]=null;
  }
  if(!equipItem(s,id,slot,{items:[item]},item))fail("Nie można założyć wyposażenia.");
 }
 function pack(id,n){
  const need=Math.max(0,n-countItem(s.loadout,id));
  const take=Math.min(need,Math.max(0,countItem(s.stash,id)-deckHold(id)));
  charge(id,n,need-take);
  if(take)removeById(s.stash,id,take);
  if(need&&addToContainer(s.loadout,id,need))fail("Zwolnij miejsce w zestawie.");
 }
 const ids=[...prices.keys()].sort((a,b)=>prices.get(a)-prices.get(b));
 const guns=ids.filter(id=>ITEMS[id].type==="weapon"&&prices.has(ITEMS[id].ammo));
 if(!guns.length&&!opts.keep)fail("Odblokuj rusznikarza i amunicję.");
 const gun=opts.keep?eq.ranged:guns[tier===1?0:tier===2?Math.max(1,Math.floor((guns.length-1)/2)):guns.length-1];
 if(opts.keep&&(!ITEMS[gun]?.ammo||eq.rangedUp==="x"))fail("Załóż sprawną broń główną.");
 if(!gun||!opts.keep&&tier===3&&guns.length<3)fail("Kolejna broń wymaga wyższej reputacji.");
 wear(gun,"ranged");eq.activeWeapon="ranged";
 for(const slot of ["armor","helmet","backpack","melee"]){
  const choices=ids.filter(id=>slot==="melee"?ITEMS[id].type==="weapon"&&!ITEMS[id].ammo:ITEMS[id].type===slot);
  const pick=eq[slot]||choices[Math.floor((choices.length-1)*(tier-1)/2)];
  if(pick&&eq[slot+"Up"]!=="x")wear(pick,slot);
 }
 pack(ITEMS[gun].ammo,[0,18,36,60][tier]*(opts.extra?2:1));
 const meds=Object.keys(ITEMS).filter(id=>ITEMS[id].heal>0&&ITEMS[id].type==="consumable"&&!ITEMS[id].quest);
 const med=meds.find(id=>countItem(s.loadout,id))||meds.find(id=>countItem(s.stash,id)>deckHold(id))||
   (tier>1&&prices.has("medkit")?"medkit":ids.find(id=>meds.includes(id)));
 if(med)pack(med,opts.med&&(prices.has(med)||countItem(s.loadout,med)+countItem(s.stash,med)-deckHold(med)>=2)?2:1);
 if(opts.med&&med!=="bandage")pack("bandage",1);
 if(!opts.light)for(const id of ["ration","water"])if(prices.has(id))pack(id,1);
 return {s,cost,lines};
}
function showKits19(){
 const d=$("kits19");
 d.innerHTML=`<form method="dialog" style="float:right"><button>Zamknij</button></form><h2>Zakup wyposażenie</h2><p>Saldo ${save.credits} kr · zachowujesz ochronę, a poprzednia broń trafi do magazynu. Najpierw wykorzystamy zapasy, potem najtańsze dostępne oferty.</p>
 <div class="tools21"><label><input type="checkbox" name="keep"> Zachowaj broń główną</label><label><input type="checkbox" name="extra"> Podwój zapas amunicji</label><label><input type="checkbox" name="med"> Więcej leków</label><label><input type="checkbox" name="light"> Bez prowiantu</label></div><section></section>`;
 function preview(){
 const opts=Object.fromEntries([...d.querySelectorAll("input")].map(el=>[el.name,el.checked]));
 d.querySelector("section").replaceChildren();
 for(let tier=1;tier<=3;tier++){
  const a=document.createElement("article");d.querySelector("section").appendChild(a);
  a.innerHTML="<strong>Tier "+tier+"</strong>";
  try{
   const {s,cost,lines}=gearPlan19(tier,opts);
   for(const line of lines){const p=document.createElement("small");p.textContent=line;a.appendChild(p)}
   const balance=document.createElement("strong");balance.textContent="Po zakupie "+(save.credits-cost)+" kr";if(cost<=save.credits)a.append(balance);
   a.appendChild(btn(cost>save.credits?"Brakuje "+(cost-save.credits)+" kr":"Załóż · "+cost+" kr",()=>{
    if(!d.open||save.credits<cost)return;
    d.close();closeContainer();clearItemSelection();
    Object.assign(save.stash,s.stash);Object.assign(save.loadout,s.loadout);save.equipped=s.equipped;
    save.credits-=cost;if(cost)markTour("bought");persist();say("Założono zestaw "+tier+" (−"+cost+" kr).","hit");
   },"primary-btn",cost>save.credits));
  }catch(e){a.appendChild(btn(e.message,()=>{},"ghost",true))}
 }
 }
 d.onchange=preview;preview();if(!d.open)d.showModal();
}
