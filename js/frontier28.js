// Obsada pokoju jest wyznaczana przez pierwszego przeciwnika.
const fauna28=new Set(["unit48_7","unit48_8","unit48_9","szeptoszczur","ecruwol","kornik_szumowy","drapowiec","tau_raven","tau_fox"]);
function local28(map,id){
 if(map==="tau_e_colony")return id?.startsWith("choir_")&&ENEMIES[id]?.strain==="human"?id:"choir_wyznawca";
 if(map.startsWith("tau_")&&!fauna28.has(id)&&ENEMIES[id]?.strain!=="human")return "tau_fox";
 return id;
}
function pool28(map,first,entries){
 const human=ENEMIES[first]?.strain==="human";
 return entries.filter(([id])=>local28(map,id)===id&&(ENEMIES[id]?.strain==="human")===human);
}
function sides28(map){
 return {vega:["raider","vega_soldier"],titan_dome:["raider","titan_raider"],vega_iv_glacier:["raider","wega_engineer"],tau_e_factory:["raider","choir_spiewak"]}[map];
}
function voice28(en,kind){
 if(!en.human||en.boss||en.guard28||R8.t<(R8.voice28||0)||Math.hypot(en.x-V2D.x,en.y-V2D.y)>480)return;
 const choir=en.id.startsWith("choir_"), raider=en.id.includes("raider");
 const lines=kind==="loss"?(choir?["Jeden głos mniej. Trzymać rytm!"]:["Kurwa, dostał!","Kryj mnie, leży!"]):kind==="duel"?["Zostaw skrzynie!","Odsuń się od drzwi!"]:choir?["Obcy w szeregu.","Przerwać ciszę!"]:raider?["Widzę go!","Za osłonę, już!"]:["Kontakt. Zamykam sektor.","Mam ruch na przejściu."];
 R8.voice28=R8.t+5;
 const mate=v2cRoomEnemies().find(a=>a!==en&&a.human&&a.alive&&!a.boss&&Math.hypot(a.x-en.x,a.y-en.y)<430);
 en.speech28={text:lines[Math.floor(Math.random()*lines.length)],at:R8.t};
 if(mate)mate.speech28={text:kind==="duel"?"Sam je sobie weź!":kind==="loss"?"Biorę jego stronę.":choir?"Słyszę.":"Kryję cię!",at:R8.t+1.35};
}
function guard28(room){
 const p=r10Spot(145);if(!p)return;
 const id="choir_wyznawca";
 room.enemies.push({...p,id,guard28:true,name:"Osłona Głosu",human:true,aware:true,alive:true,hp:18,maxHp:18,dmg:[3,6],shield:0,shieldMax:0,behaviour:"rush",r:11,mech:{...V2C_MECH[id]},cool:.9,attack:0,dir:1,travel:0});
 fxRing(p.x,p.y,"#eab3ff",22);
}
function fall28(c,en,k,col,t){
 const p=1-k,dir=en.dir||1;
 c.save();c.translate(en.x,en.y);
 if(en.human){c.rotate(dir*p*1.52);c.translate(0,p*7);c.scale(1,1-p*.45)}
 else if(fauna28.has(en.id)){c.translate(0,7*p);c.scale(1+p*.42,1-.89*p)}
 else{c.rotate(-dir*p*.52);c.scale(1+.25*p,1-.7*p)}
 c.translate(-en.x,-en.y);r10Model(c,en,t,0,en.r||10,col);c.restore();
}
const tapes28={
 "tau_e_colony/chapel":["ECRU  ·  03:16","Kantor zabrał listę. Pamiętasz adresy?","Tak. Daj mi te sześć paczek."],
 "tau_e_factory/control":["HELIX  ·  06:42","Na taśmie został czyjś identyfikator.","Nie wyłączaj linii. Wracam po niego."],
 "tau_f_bastion/core":["BASTION  ·  21:04","Cel nadaje kod szpitalny.","Czekaj… kto zatwierdził strzał?"],
 "titan_dome/apartments":["HAB-4  ·  03:14","Już idę. Nie zamykaj drzwi.","Tylko wezmę jej leki."],
 "vega/crew":["WEGA-7  ·  00:11","Trzy stuknięcia. Znowu.","Kto jest po drugiej stronie śluzy?"],
 "titan_mines/mine_entry":["SZYB  ·  17:20","Winda jedzie bez nas.","Spróbujemy przejść serwisowym."]
};
function enter28(){
 R8.tape28=null;R8.gravity28=0;R8.seal28=null;
 if(raid.testMode||MAP.tutorial)return;
 const map=raidMapKey(),key=map+"/"+raid.node,seen=raid.visits28??={};
 if(seen[key])return;
 seen[key]=true;
 if(tapes28[key])R8.tape28={lines:tapes28[key],end:R8.t+8};
 if(!regular23(raid.node))return;
 if(["vega","uran_armory","neptun_relay"].includes(map)&&!raid.gravity28&&Math.random()<.055){
   raid.gravity28=true;R8.gravity28=R8.t+9;r8Notice("Stabilizatory offline · dryf przez 9 s");
 }
 if(!raid.relay28&&Math.random()<.012){
   const p=r10Spot(170);
   if(p)raid.relay28={...p,left:48};
 }
}
function tick28(dt){pursue43(dt);
 const s=raid.relay28;
 if(!s||s.done)return;
 if((s.left-=dt)<=0){s.done=true;r8Notice("Utracono sygnał kapsuły");return}
 if(s.node===raid.node&&Math.hypot(V2D.x-s.x,V2D.y-s.y)<38){
   s.done=true;raid.flags.relay28=true;r8Notice("Przekazano kurs kapsuły · 180 kr po ewakuacji");gunSound(730,.4,.06,s.x);
 }
}
function draw28(c){
 for(const e of v2cRoomEnemies()){
   const line=e.speech28,shot=e.trace28;
   if(shot&&shot.until>R8.t){
     c.save();c.strokeStyle="#ffbd70";c.beginPath();c.moveTo(e.x,e.y);c.lineTo(shot.x,shot.y);c.stroke();c.restore();
   }
   if(!e.alive||!line||line.at>R8.t||line.at+1.7<R8.t||!v2dEnemyVisible(e.x,e.y))continue;
   c.save();c.font="bold 12px monospace";c.textAlign="center";c.fillStyle="#040e1eee";
   const w=line.text.length*7.4+12;c.fillRect(e.x-w/2,e.y-57,w,20);
   c.fillStyle="#ffdb99";c.fillText(line.text,e.x,e.y-43);c.restore();
 }
 const s=raid.relay28;
 if(s&&!s.done&&s.node===raid.node){
   c.save();c.translate(s.x,s.y);c.strokeStyle="#66f7cb";c.fillStyle="#0a2e33";c.fillRect(-10,-10,20,20);c.strokeRect(-10,-10,20,20);
   c.beginPath();c.arc(0,0,17+10*(R8.t%1),0,Math.PI*2);c.stroke();c.restore();
 }
 if(R8.gravity28>R8.t){
   c.save();c.fillStyle="#c6f4ffaa";for(let i=0;i<45;i++)c.fillRect((i*177)%V2D.RW,V2D.RH-(i*87+R8.t*32)%V2D.RH,3,2);c.restore();
 }
}
function hud28(c,W,H){
 const tape=R8.tape28,s=raid.relay28,lines=[];
 if(tape&&tape.end>R8.t)lines.push(...tape.lines);
 if(s&&!s.done)lines.push("SOS  /  "+Math.ceil(s.left)+" s · "+MAP.nodes[s.node].name,"Podejdź do zielonego przekaźnika.","Przekaż ratownikom kurs kapsuły.");
 if(R8.gravity28>R8.t)lines.push("DRYF  /  "+Math.ceil(R8.gravity28-R8.t)+" s");
 if(nearSeal28())lines.push("[X] Odsuń luźną płytę");
 if(!lines.length)return;
 c.save();c.font="12px monospace";c.textAlign="left";c.textBaseline="top";
 const w=Math.min(W*.48,320),y=Math.max(15,H*.23);
 c.fillStyle="#04111dd9";c.fillRect(12,y,w,lines.length*17+13);
 c.fillStyle="#78e0d9";c.fillRect(12,y,2,lines.length*17+13);
 lines.forEach((l,i)=>{c.fillStyle=i?"#e1efff":"#78e0d9";c.fillText(l,21,y+7+i*17,w-16)});c.restore();
}
function nearSeal28(){
 const o=R8.seal28;return o&&lootDistance20(o)<55&&r8Clear(V2D.x,V2D.y,o.x+50,o.y+7,0,o);
}
function openSeal28(){
 if(!nearSeal28())return false;
 const o=R8.seal28;
 fx47("seal");raid.seals28[raid.node]="open";
 V2D.obs=V2D.obs.filter(a=>a!==o);R8.seal28=null;R8.field=null;
 gunSound(90,.55,.09,o.x);r8Notice("Otwarta skrytka serwisowa");
 const store=(raid.v2dLoot??={})[raid.node]??={};
 const box={type:"Kaseta",drop:true,x:o.x+37,y:o.y+(o.bottom?48:-52),w:26,h:20};
 const entry=store[v2lKey(box)]={o:box,cont:newContainer(8,2,true),looted:false};
 for(const item of rollHiddenContainerLoot())addToContainer(entry.cont,item.id,item.qty,{found:true});
 addToContainer(entry.cont,"bandage",1,{found:true});
 return true;
}
function alarm28(e){
 if(!e?.locked||e.alarm28||!raid||raid.over)return;
 e.alarm28=true;v2cAlertRoom();R8.flash=.35;
 gunSound(960,.5,.1,V2D.x,460);r8Notice("Alarm sejfu · przeciwnicy w sektorze zaalarmowani");
}

// Lokalny słuch. Za osłoną zapamiętujemy wyłącznie źródło dźwięku.
function large29(){return !!(MAP.nodes[raid.node]?.big || (V2D.RW>=1400&&V2D.RW!==1512));}
function idleAngle29(en){return (en.x*.037+en.y*.061)%(2*Math.PI);}
function hear29(radius,x=V2D.x,y=V2D.y){
 if(!large29())return;
 for(const en of v2cRoomEnemies()){
  if(!en.alive || en.phantom || en.dummy)continue;
  const dist=Math.hypot(x-en.x,y-en.y);
  if(dist>radius || (dist>radius*.5 && !r8Clear(en.x,en.y,x,y)))continue;
  if(!en.aware){
   if(!en.heard29 || en.heard29.until<R8.t)fxNum(en.x,en.y-26,"?","#fcd578");
   en.heard29={x,y,until:R8.t+3};
  }
  en.pressure=R8.t+2;
 }
}
function turn29(en,dt){
 en.face29 ??= idleAngle29(en);
 if(en.heard29 && en.heard29.until<R8.t)delete en.heard29;
 const target=en.aware?V2D:en.heard29;
 if(!target)return;
 const delta=Math.atan2(target.y-en.y,target.x-en.x)-en.face29;
 en.face29+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-16*dt));
 if(!en.aware && Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.35 &&
    Math.cos(Math.atan2(V2D.y-en.y,V2D.x-en.x)-en.face29)>.65 && r8Clear(en.x,en.y)){
   en.aware=true;
   delete en.heard29;
   if(en.human)voice28(en,"contact");
 }
}
