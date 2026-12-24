const jobs23=[
 ["titan_dome","apartments","memory","Zaginiony lokator","Powtórz sygnał domofonu w Hab-4. W rejestrze szukamy nocnego wejścia.","O 03.14 drzwi otworzyła karta sanitariusza. Zostawił adres ambulatorium."],
 ["tau_e_colony","chapel","tune","Cisza w kaplicy","Dostrój dwa kanały odbiornika w kaplicy. Chór zagłusza wezwanie z Ecru.","„Tu kuchnia. Sześć paczek, potwierdzam. Powiedz małej, że do jej porcji dołożyłam jabłko”. Po chwili w słuchawce słychać sześć nazwisk."],
 ["titan_mines","mine_entry","hack","Zmiana pod ziemią","Otwórz rejestr windy. Na dole została druga zmiana.","Ostatni zjazd był pusty. Załoga wyszła szybem serwisowym."],
 ["titan_dome","vent_tunnel","wires","Oddech sektora C","Podłącz obejście wentylacji. Rodziny z sektora C śpią dziś w maskach.","Ciśnienie wraca. Z dyżurki proszą, żeby przekazać ci podziękowania."],
 ["tau_e_factory","control","terminal","Kopia dla Ecru","Odzyskaj raport z porannej zmiany w Helix dla rodzin pracowników.","W dzienniku ocalała lista obecności. Brzoza dopisała się na końcu."]
];
function radioQuest23(job){
 if(!job)return null;
 const [map,node,type,title,context,intel]=jobs23[job.i];
 return {id:job.id,title:"Radio · "+title,task:{map,node,type,label:["Domofon Hab-4","Odbiornik Chóru","Zamek windy","Obwód filtrów","Raport Helix"][job.i],context,intel,unit:"kHz",brief:type==="tune"?context:""}};
}
function radioWin23(){
 const j=save.radio23;
 if(!j||!raid.flags[j.id]||raid.testMode)return;
 save.credits+=j.pay;
 save.radioLast23=radioQuest23(j).title+" · wypłacono "+j.pay+" kr"+(j.i===1?" · "+jobs23[j.i][5]:"");
 save.radio23=null;
}
function radioPanel23(section,desc,button,refresh){
 const a=section("91.6 MHz · Zlecenia terenowe"),n=save.raids||0;
 if(save.radioLast23)desc(a,save.radioLast23);
 const pool=jobs23.map((j,i)=>i).filter(i=>!mapLockReason(jobs23[i][0]));
 if(!pool.length&&!save.radio23)return;
 const i=pool[n%pool.length],j=save.radio23||{i,id:"radio23_"+n+"_"+i,pay:240+40*i};
 const q=radioQuest23(j),m=MAPS[q.task.map];
 desc(a,q.title+" · "+j.pay+" kr");
 if(j.i===1){
   const fragment=document.createElement("blockquote");fragment.className="ecru27";
   fragment.textContent="03:17  /  ECRU  ·  „Mamo, to ja. Skreślili nas z listy. Powiedzieli, że tata nie śpiewał”. Z kuchni w kaplicy zniknęło sześć racji. Dyżurna próbuje ustalić, czy paczki dotarły do rodzin. Na kanale kuchni słychać tylko pieśń Chóru.";
   a.appendChild(fragment);
 }
 desc(a,q.task.context+" "+m.name+" → "+m.nodes[q.task.node].name+". Podejdź do panelu [T] i ewakuuj się. Wypłata automatyczna.");
 if(save.radio23)button(a,"Zrezygnuj bez kary",()=>{save.radio23=null;refresh()});
 else button(a,"Przyjmij zlecenie",()=>{save.radio23=j;refresh()});
}
function demand23(){
 const i=+curTrader.slice(-1)-1;
 const pool=["bandage cloth water","wires scrap ammo9","circuit scrap wires","cloth wires scrap","circuit wires data_chip","ammo9 bandage ration","scrap circuit water","ration cloth wires"][i]?.split(" ")||[];
 return pool.filter(id=>ITEMS[id])[(Math.floor((save.raids||0)/2)+i)%pool.length];
}
function demandLeft23(){
 const d=save.sale23?.[curTrader];return Math.max(0,6-(d?.period===Math.floor((save.raids||0)/2)?d.qty:0));
}
function quote23(id,n){
 const unit=Math.floor(ITEMS[id].value*(ITEMS[id].sellMod??1)*trader().sellMult);
 return unit*n+(id===demand23()?Math.min(n,demandLeft23())*Math.ceil(unit*.5):0);
}
function cabin23(){
 const el=$("cabin23"),n=save.raids||0;
 if(!el)return;
 el.hidden=true;
 if(!n||n%4||save.cabin23===n)return;
 const [text,id]=[["W śluzie czeka paczka od Borysa z przewodami do pompy.","wires"],["Jana nadała paczkę medyczną.","bandage"],["Od Lucii dotarła racja z ostatniego transportu.","ration"]][(n/4-1)%3];
 el.hidden=false;el.textContent=text+" ";
 el.append(btn("Odbierz · "+ITEMS[id].name,()=>{
  if(save.cabin23===n)return;
  if(addToContainer(save.stash,id,1))return say("Brak miejsca w magazynie.","warn");
  save.cabin23=n;persist();
 },"sm"));
}
function regular23(id){
 const n=MAP.nodes[id];
 return n&&MAP!==MAPS.tutorial&&MAP!==MAPS.test_arena&&!n.gate&&!n.keyLock&&!n.extract&&!n.enemy?.boss&&!ENEMIES[n.enemy?.id]?.boss&&id!==MAP.start&&id!==MAP.evac?.lever?.node&&!/boss|arena/i.test(n.name);
}
function variant23(id){
 if(!regular23(id))return "";
 const states=raid.states23??={};
 if(states[id]===undefined){
 const r=Math.random();
 states[id]=r<.12?"Zalanie":r<.24?"Barykady":r<.33&&MAP.nodes[id].enemy?"Posterunek":r<.42?"Opuszczony":"";
 }
 return states[id];
}
function layout23(id,objects,W,H){
 const state=variant23(id);
 if(state==="Barykady")for(const x of [W*.29,W*.71])for(const y of [H*.31,H*.69]){
 const o={x:x-54,y:y-12,w:108,h:24,wood:true,type:"przewrócony stół",side:0};
 if(!objects.some(a=>r8Overlap(a,o,52)))objects.push(o);
 }
 return objects;
}
function water23(c){
 if(raid.states23?.[raid.node]!=="Zalanie")return false;
 let wet=false;
 for(const [u,v] of [[.28,.32],[.55,.55],[.78,.74]]){
 const x=u*V2D.RW,y=v*V2D.RH;
 if(((V2D.x-x)/146)**2+((V2D.y-y)/72)**2<1)wet=true;
 if(c){
 c.save();c.fillStyle="#47bbdf33";c.strokeStyle="#81eaff66";c.beginPath();c.ellipse(x,y,146,72,0,0,7);c.fill();c.stroke();
 for(let i=0;i<5;i++){c.beginPath();c.ellipse(x+Math.sin(i*4)*70,y+i*19-38,10+(R8.t*10+i*5)%22,5,0,0,Math.PI);c.stroke()}c.restore();
 }
 }
 return wet;
}
function combatEvent23(e,room,dt){
 if(e.retreat23>0){
 e.retreat23-=dt;
 const a=Math.atan2(e.y-V2D.y,e.x-V2D.x);
 creep23(e,a,43*dt);
 return true;
 }
 if(e.duel23>0&&Math.hypot(e.x-V2D.x,e.y-V2D.y)<105&&r8Clear(e.x,e.y)){e.duel23=0;e.aware=true;return false}
 if(e.carriesKey||!(e.duel23>0)||room.alerted||e.aware)return false;
 const other=room.enemies.find(t=>t!==e&&!t.carriesKey&&t.alive&&t.duel23>0);
 if(!other)return false;
 e.duel23-=dt;
 const dx=other.x-e.x,dy=other.y-e.y;
 if(Math.hypot(dx,dy)>(e.human?360:40)||!r8Clear(e.x,e.y,other.x,other.y))creep23(e,Math.atan2(dy,dx),110*dt);
 else if((e.cool-=dt)<=0){
 e.trace28={x:other.x,y:other.y,until:R8.t+.08};e.cool=.7;other.flash=.14;other.hp-=Math.max(3,Math.round(other.maxHp*(other.id==="unit48_0"?.06:.23)));
 fxSpark(other.x,other.y,"#ffc778",6);gunSound(e.human?170:85,.11,.05,e.x);
 if(other.hp<=0){other.alive=false;other.dying=.5;addToContainer(r8Corpse(other),"bandage",1)}
 }
 return true;
}
function creep23(e,a,d){
 const x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d;
 if(x>24&&y>24&&x<V2D.RW-24&&y<V2D.RH-24&&!v2cBlocked(x,y)) {e.x=x;e.y=y}
}
function bossHit23(en,dm){
 return en.boss?Math.max(1,Math.round(dm*(1-Math.min(.8,v2dStat("dodgeChance")/100)))):dm;
}
function v2cBossAmmoUpdate(dt){
 const boxes=(raid.boxes23??={})[raid.node]??=[];
 for(const p of boxes){
 if(Math.hypot(p.x-V2D.x,p.y-V2D.y)>V2D.R+15||!r8Clear(p.x,p.y)||(p.wait=(p.wait||0)-dt)>0)continue;
 const left=addToContainer(raid.bag,p.id,p.qty);
 p.wait=.65;
 if(left===p.qty){if(!p.warn)fxNum(p.x,p.y-22,"PEŁNY PLECAK","#ffbe65");p.warn=true;continue}
 fxNum(p.x,p.y-22,"+"+(p.qty-left),"#ffe897");p.qty=left;
 if(!left)boxes.splice(boxes.indexOf(p),1);
 refreshGrids();saveRaidSnap();gunSound(650,.1,.05,p.x);
 }
 const boss=V2C.rooms[raid.node]?.enemies.find(e=>e.boss&&e.alive);
 const id=boss&&v2cSpec().w?.ammo;
 if(!id||countItem(raid.bag,id)>5||boxes.some(p=>p.id===id)){V2C.ammoRain=null;return}
 if(V2C.ammoRain?.id!==id)V2C.ammoRain={id,t:0};
 if((V2C.ammoRain.t+=dt)<3)return;
 V2C.ammoRain=null;
 const a=Math.atan2(boss.y-V2D.y,boss.x-V2D.x);
 for(const d of [135,85,45,0])for(let i=0;i<12;i++){
 const x=V2D.x+Math.cos(a+i*.524)*d,y=V2D.y+Math.sin(a+i*.524)*d;
 if(x<28||y<28||x>V2D.RW-28||y>V2D.RH-28||!r8Clear(V2D.x,V2D.y,x,y,V2D.R))continue;
 boxes.push({id,x,y,qty:randInt(15,22)});V2C.ammoMsgUntil=performance.now()+2400;saveRaidSnap();return;
 }
}
function draw23(c){
 c.save();
 for(const e of V2C.rooms[raid.node]?.enemies||[]){
 if(!e.alive||!e.lamp23||e.retreat23>0)continue;
 const a=Math.atan2(V2D.y-e.y,V2D.x-e.x)+(e.aware?0:.65*Math.sin(R8.t+e.dir));
 const g=c.createRadialGradient(e.x,e.y,0,e.x,e.y,245);
 g.addColorStop(0,"#fff4ba59");g.addColorStop(1,"#fff4ba00");c.fillStyle=g;c.beginPath();c.moveTo(e.x,e.y);
 for(let i=-9;i<=9;i++){const u=Math.cos(a+i*.027),v=Math.sin(a+i*.027),d=r8Ray(e.x,e.y,u,v,245);c.lineTo(e.x+d*u,e.y+d*v)}c.fill();
 }
 for(const p of raid.boxes23?.[raid.node]||[]){
 c.save();c.translate(p.x,p.y);c.shadowBlur=15+6*Math.sin(R8.t*5);c.shadowColor="#ffc640";c.fillStyle="#ffcf54";c.fillRect(-13,-10,26,20);c.fillStyle="#2a2314";c.fillRect(-11,-8,22,16);c.fillStyle="#ffdf77";for(let i=-1;i<=1;i++)c.fillRect(i*6-2,-5,4,10);c.restore();
 }
 if(V2D.vent23){const {x,y}=V2D.vent23;c.fillStyle="#152133";c.fillRect(x-23,y-18,46,36);c.fillStyle="#7df4e6";for(let i=-2;i<=2;i++)c.fillRect(x-19,y+i*7,38,2);c.textAlign="center";c.font="bold 14px sans-serif";c.fillText("[V] Szyb",x,y-24)}
 c.restore();
}
function placeVent23(cx,cy){
 V2D.vent23=null;
 if(!raid.vent23){
 raid.vent23=[];
 if(Math.random()<.08&&MAP.coords){
 const ids=Object.keys(MAP.nodes).filter(id=>regular23(id)&&MAP.coords[id]&&!MAP.nodes[id].poolOnly);
 const a=ids[Math.floor(Math.random()*ids.length)];
 // Only shortcut a route that is already passable without unlocking doors.
 const choices=ids.filter(b=>b!==a&&!(MAP.nodes[a].exits||[]).includes(b)&&(MAP.nodes[a].exits||[]).some(mid=>ids.includes(mid)&&(MAP.nodes[mid].exits||[]).includes(b)));
 if(choices.length)raid.vent23=[a,choices[Math.floor(Math.random()*choices.length)]];
 }
 }
 if(!raid.vent23.includes(raid.node))return;
 for(const dx of [-92,92,-52,52,0]){
 const x=cx+dx,y=cy;
 if(r8Clear(cx,cy,x,y,23)&&(!V2D.port22||Math.hypot(x-V2D.port22.x,y-V2D.port22.y)>54)){
 V2D.vent23={x,y,to:raid.vent23.find(i=>i!==raid.node)};break;
 }
 }
 V2D.vent23??={x:cx,y:cy,to:raid.vent23.find(i=>i!==raid.node)};
}
function mapLarge23(box){
 if(raidPaused||raid.over||raid.terminal||raid.choice||qteActive||document.querySelector("dialog[open]"))return;
 const d=document.createElement("dialog");
 d.className="atlas23";
 d.innerHTML='<button autofocus style="float:right">Zamknij · Esc</button><b>'+MAP.name+'</b><p>● Ty　 E Wyjście　 D Dźwignia　 Q Zadanie　 • Łup　 V Szyb</p>'+box.querySelector("svg").outerHTML+'<div></div>';
 const index=d.querySelector("div");
 for(const [i,id] of Object.keys(raid.visited).filter(id=>MAP.coords[id]).entries()){
 const row=document.createElement("span");
 row.textContent=(i+1)+"  "+MAP.nodes[id].name+(raid.states23?.[id]?" · "+raid.states23[id]:"");
 if(id===raid.node)row.style.color="#6af3de";
 index.append(row);
 }
 d.querySelector("button").onclick=()=>d.close();
 d.onkeydown=e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();d.close()}};
 d.onclose=()=>{raidPaused=false;d.remove()};
 document.body.append(d);d.showModal();raidPaused=true;
}
function booth23(id){
 const icon=["M22 24h9v-9h9v9h9v9h-9v9h-9v-9h-9Z","M15 29h19v-6h19v8H39l-5 10h-7l3-10H15Z","M18 42l18-18q1-12 13-9l-7 7 6 6 7-7q1 11-11 11L25 48Z","M35 14l17 6q0 21-17 27Q18 41 18 20Z","M16 17h39v26H16Zm3 3v20h33V20Zm4 4 8 6-8 6v-4l3-2-3-2Z","M14 18l21 10 21-10v7L35 35 14 25Zm0 13 21 10 21-10v6L35 47 14 37Z","M15 40l9-23 16-4 14 20-12 11Z","M18 23l18-9 19 9-19 9ZM18 26l16 9v12l-16-9ZM54 26l-16 9v12l16-9Z"][+id.slice(-1)-1];
 return `<div class="booth23"><svg viewBox="0 0 220 100" aria-hidden="true"><path fill="#142535" d="M0 0H220V100H0Z"/><path stroke="#425569" fill="none" d="M4 75V6H74V75M0 56H76M146 36H220M146 66H220M158 36V14H176V36M180 36V8H210V36M163 66V47H202V66"/><path fill="var(--tc)" fill-rule="evenodd" d="${icon}"/><path fill="#080f18" d="M0 78H220V100H0Z"/><path stroke="var(--tc)" d="M0 78H220M90 5h40"/></svg>${deckPortrait(id)}</div>`;
}
