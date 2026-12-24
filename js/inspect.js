// Profile techniczne. Każda grupa ma opis dostępny również z klawiatury.
function armProfile(id,mods={},moving=""){
 mods=mods||{};
 const steel="url(#wiSteel)",edge="url(#wiEdge)",dark="#243141",black="#101821";
 const p=(d,f=steel)=>`<path d="${d}" fill="${f}"/>`;
 const r=(x,y,w,h,f=steel,rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
 const c=(x,y,n,f=steel)=>`<circle cx="${x}" cy="${y}" r="${n}" fill="${f}"/>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const bolt=(x,y)=>c(x,y,4,edge)+r(x-2,y,4,.5,black);
 const part=(name,art)=>`<g tabindex="0" role="img" aria-label="${name}">${art}</g>`;
 const guns={
 gun48_5:[579, 518, "#6bffff", "LUX", "cell heavy reflex"],
 gun48_4:[710, 504, "#ffc864", "PRX", "scope bipod"],
 gun48_3:[606, 492, "#89bffa", "BOR", "ring"],
 gun48_2:[484, 411, "#ce9efb", "Z9", "wire reflex"],
 gun48_1:[510, 408, "#e4a775", "K12", "pump wire"],
 gun48_0:[418, 360, "#89dabc", "P6", "short"],
 kest9:[393,354,"#63d5ce","K–9","short"],
 iskra9:[468,395,"#eb995d","ISK","wire"],
 dok12:[560,430,"#c1ad88","D–12","pump"],
 // koniec lufy, koniec łoża, kolor, znak, osprzęt
 pistol:[411,375,"#ffc465","P–9","short"],
 revolver_magnum:[494,397,"#e19855",".44","short drum"],
 smg:[485,426,"#ff7956","VEX","wire reflex"],
 shotgun:[666,483,"#db5741","STR","pump"],
 rifle_assault:[620,505,"#d8bc85","ACR–K","reflex"],
 sniper_dragoon:[698,455,"#a8c588","DRG","scope bipod"],
 rifle_choir:[615,522,"#e9ddff","III","choir"],
 rifle_orbit:[592,514,"#ffd359","ORB","ring wire"],
 plasma_carbine:[551,498,"#58fadb","N–7","cell wire reflex"],
 plasma_cannon:[653,566,"#ff9b43","HEL","cell heavy"],
 rail_gauss:[691,468,"#69cbff","C–X","rail scope wire"],
 rail_cannon:[680,529,"#ff6661","ARES","rail heavy bipod"]
 };
 const tools={
 choir_blade:["M220 107L498 89L459 103L676 73L564 131L220 141Z","#dcbfff","Ostrze rezonansowe"],
 warden_blade:["M220 96L290 76L311 97L640 98L696 120L640 142H311L290 164L220 144Z","#63f9ee","Ostrze Strażnika"],
 void_blade:["M220 103Q488 139 690 40Q593 170 220 145Z","#ab83ff","Ostrze Próżni"],
 combat_knife:["M220 99H534L602 108L529 145H220Z","#e2b87d","Ostrze tanto"],
 machete:["M220 103L616 68L665 82Q653 169 540 156L220 140Z","#afd277","Głownia"],
 knife_throw:["M220 107L318 92L520 120L318 148L220 133Z","#b3d2ee","Grot"],
 axe_fire:["M536 28L595 47L600 107L681 202Q593 233 474 203L545 116Z","#ed5741","Głowica topora"],
 sledge_heavy:["M526 32H620L631 46V194L620 208H526L515 194V46Z","#fcc061","Obuch"],
 choir_maul:["M494 24L549 43L651 18L635 88L665 120L635 152L651 222L549 197L494 216L516 120Z","#dabaff","Obuch Chóru"],
 wrench:["M504 92H590V37H648V170H504Z","#ef845a","Szczęka stała"],
 crowbar:["M490 107H577Q674 107 621 193L609 212L590 198Q641 132 568 133H490Z","#db5648","Hak"],
 stun_baton:["M470 90H613L642 108V132L613 150H470Z","#5debff","Elektrody"]
 };
 let art="",view="0 0 720 240";
 if(guns[id]){
 const [end,front,a,code,flags]=guns[id],has=k=>flags.includes(k);
 const short=has("short"),heavy=has("heavy"),pump=has("pump"),drum=has("drum");
 view=short?`135 20 ${end-115} 218`:`0 0 ${end+20} 240`;
 if(!short) art+=part("Kolba",has("wire")?
 p("M26 87H220V105H55V135L190 102V116L26 165Z")+r(17,82,16,90,dark):
 p("M18 72H145L183 91H230V124H152L52 164H18Z",pump?"#91573c":steel)+r(10,69,16,99,dark)+p("M40 88H131L159 106L50 138Z",dark)+r(48,96,65,6,a)+bolt(44,81));
 art+=part("Chwyt i spust",p("M209 120H264L230 208L175 203L199 153L185 130Z",drum?"#9f6341":dark)+
 p("M231 132H304Q299 174 233 158L237 151Q290 165 294 134H264Q260 146 274 150Q255 152 255 133Z")+
 repeat(6,i=>r(203-i*3,155+i*7,28,3,steel))+bolt(218,144)+bolt(193,197));
 if(!short&&!pump)art+=part(has("cell")?"Ogniwo plazmowe":"Magazynek",heavy||has("ring")?
 c(338,166,45,dark)+c(338,166,34,a)+c(338,166,28,steel)+bolt(338,166)+repeat(8,i=>bolt(338+21*Math.cos(i*.7854),166+21*Math.sin(i*.7854))):
 `<g transform="rotate(${id==="smg"?12:-13} 325 133)">${r(306,120,44,86,dark)+r(310,133,36,64,steel)+repeat(3,i=>r(315+i*10,141,5,50,has("cell")?a:black))+r(301,200,54,10)}</g>`);
 art+=part(has("rail")?"Szyny akceleratora":"Lufa",r(300,88,end-300,heavy?38:19,edge)+
 (has("rail")?r(366,97,end-368,12,a)+r(361,111,end-362,12):"")+
 (pump?r(340,111,270,14):"")+r(end-32,heavy?67:82,34,heavy?80:32,dark)+repeat(3,i=>r(end-27+i*8,89,4,16,a))+
 (has("bipod")?p("M432 123H456L533 203H510L441 137L414 182H400Z",dark):""));
 if(!short)art+=part(pump?"Czółenko":has("cell")?"Cewki plazmowe":"Łoże",
 r(355,heavy?56:77,front-355,heavy?99:55,has("choir")?edge:steel,8)+
 r(368,88,front-383,22,black)+repeat(Math.floor((front-389)/12),i=>r(374+i*12,91,7,16,a))+
 (pump?r(389,116,132,27,"#965f41")+repeat(12,i=>r(395+i*10,119,4,20,dark)):
 has("cell")||has("rail")?repeat(6,i=>r(front-81+i*14,heavy?61:71,9,heavy?90:68,a)):
 r(366,116,front-376,6,dark))+
 (has("choir")?repeat(5,i=>p(`M${387+i*24} 79l12 -${20+i*6} 5 20Z`,edge)):""));
 art+=part(short&&!drum?"Zamek":"Korpus",p(`M170 81L186 ${heavy?51:70}H${front-10}V85H365V129L343 142H298L282 131H182Z`,has("choir")?edge:steel)+
 r(177,83,60,35,dark)+repeat(6,i=>r(181+i*9,87,4,26,steel))+
 r(248,82,96,22,black)+r(252,86,57,12,edge)+r(320,86,19,12,a)+bolt(244,119)+bolt(349,119)+
 `<text x="257" y="124" stroke="none" fill="#fff" font-family="monospace" font-size="14" letter-spacing="2">${code}</text>`+
 (drum?r(243,68,82,69,edge,13)+repeat(3,i=>r(253,76+i*19,61,11,dark,5)): ""));
 if(!mods.sight&&has("scope"))art+=part("Luneta",r(222,31,104,50,dark)+r(140,20,251,29)+r(138,15,51,39,dark)+r(251,10,26,47)+p("M331 20L376 10H405V59H376L331 49Z")+r(397,14,9,41,a));
 else if(!mods.sight)art+=part("Przyrządy celownicze",has("reflex")?p("M218 78L233 36H282L299 78Z",dark)+r(241,41,33,19,a):r(184,61,22,18,dark)+r(end-22,69,9,15,a));
 // Podzespoły osadzane bezpośrednio na profilu egzemplarza.
 const fit=(slot,body,dx,dy)=>{
  if(!mods[slot])return;
  art+=`<g aria-label="${ARM_PARTS[mods[slot]]?.name}" tabindex="0" role="img" class="${moving===slot?'armFit':''}" style="--dx:${dx}px;--dy:${dy}px">${body}</g>`;
 };
 const mint="#69f0ca",optic=mods.sight==="scope",top=heavy?41:58;
 fit("stock",short?p("M182 108L145 110V178L161 172V129H191Z",steel)+r(146,118,6,54,mint):r(6,69,32,104,dark,7)+repeat(6,i=>r(12,76+16*i,21,6,mint)), -90,0);
 fit("barrel",r(front-6,86,end-front-4,17,steel)+r(front,90,end-front-14,4,mint)+repeat(3,i=>r(front-9+i*6,82,4,25,edge)),90,0);
 fit("muzzle",r(end-30,78,44,40,dark,5)+repeat(3,i=>r(end-24+i*11,84,6,26,mint)),95,0);
 const magX=short?172:heavy||has("ring")?304:id==="smg"?281:323;
 fit("mag",r(magX,199,64,16,steel)+r(magX+5,203,54,7,mods.mag==="feed"?mint:"#ffc26e")+(mods.mag==="reserve"?r(magX-3,215,70,10,dark):""),0,100);
 fit("sight",r(215,top,91,74-top,dark)+
 (optic?r(188,top-16,157,24,steel)+r(313,top-23,38,38,dark)+r(342,top-19,7,30,mint)+r(186,top-20,25,32,dark)+bolt(256,top-4):
 p(`M219 ${top}l14 -24h44l13 24Z`,steel)+r(240,top-20,30,17,mint)+c(255,top-12,4,"#ff674c")),0,-100);
 }else{
 const [shape,a,label]=tools[id],long=!id.includes("blade")&&!/knife|machete/.test(id);
 if(id==="knife_throw")view="5 25 535 190";
 if(id==="combat_knife")view="0 15 625 210";
 if(long)art+=part("Trzonek",r(54,107,524,26,edge)+r(240,110,241,7,a)+r(445,102,36,36,dark));
 art+=part("Rękojeść",r(24,98,203,44,dark,12)+r(19,95,21,50,steel,5)+
 repeat(12,i=>p(`M${44+i*13} 103h9l-5 34h-9Z`,i%4?steel:a))+bolt(29,120)+
 (id==="knife_throw"?c(29,120,17,steel)+c(29,120,11,black):""));
 art+=part(label,p(shape,id==="crowbar"||id==="axe_fire"?a:edge)+
 (long?id==="crowbar"?p("M591 192L618 205L600 220Z",edge):
 id==="wrench"?r(499,37,44,69)+r(537,64,45,19,dark)+repeat(6,i=>r(545+i*7,90,4,32,edge))+r(514,134,111,23,a):
 id==="stun_baton"?repeat(6,i=>r(483+i*21,86,10,68,a))+r(637,98,41,12)+r(637,130,41,12):
 r(542,76,62,88,dark)+r(550,85,46,70,a)+bolt(572,100)+bolt(572,141)+
 (id==="axe_fire"?p("M481 199Q564 217 670 195Q600 229 481 199Z",edge):r(532,48,83,12,dark)+r(532,180,83,12,dark)):
 p(id==="void_blade"?"M234 111Q503 145 658 63Q473 159 234 132Z":
 `M231 111L${id==="knife_throw"?475:id==="combat_knife"?556:594} ${id==="choir_blade"?103:120}L231 128Z`,dark)+r(240,116,id==="knife_throw"?78:138,6,a)));
 if(id!=="knife_throw")art+=part(long?"Obejma":"Jelec",r(202,long?93:78,27,long?54:84,steel,6)+r(208,long?99:85,14,long?42:70,a)+bolt(215,120));
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" stroke="#0a131d" stroke-width="2" stroke-linejoin="round"><defs>
 <linearGradient id="wiSteel" x2="0" y2="1"><stop stop-color="#adc2cf"/><stop offset=".13" stop-color="#627989"/><stop offset=".55" stop-color="#445368"/><stop offset="1" stop-color="#263343"/></linearGradient>
 <linearGradient id="wiEdge" x2=".05" y2="1"><stop stop-color="#f4fcff"/><stop offset=".41" stop-color="#728897"/><stop offset=".68" stop-color="#455a6b"/><stop offset=".7" stop-color="#c5dae0"/><stop offset="1" stop-color="#f8ffff"/></linearGradient></defs>${art}</svg>`;
}

function inspectWeapon(id,up,mods){
 const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].type==="weapon");
 const dialog=document.createElement("dialog");
 dialog.id="armBench";
 dialog.setAttribute("aria-label","Inspekcja broni");
 document.body.appendChild(dialog);
 dialog.onclose=()=>dialog.remove();
 dialog.onkeydown=e=>e.stopPropagation();
 const current=id;
 function show(key){
  const w=ITEMS[key],level=key===current?up:null;
  const bonus=({1:10,2:15,3:20,x:-10})[level]||0;
  const stats=[["Obrażenia bazowe",w.dmg.join(" – ")],["Celność bazowa",Math.round(w.acc*100)+"%"],[w.ammo?"Kaliber":"Typ",w.ammo?w.caliber:WEAPON_CATEGORIES[w.category].name],["Rozmiar",w.size.join(" × ")],["Wartość bazowa",w.value+" kr"]];
  dialog.innerHTML=`<header><div><small>INSPEKCJA &nbsp; / &nbsp; ${WEAPON_CATEGORIES[w.category].name}</small><h2>${w.name}</h2></div><button aria-label="Zamknij">✕</button></header>
   <div class="armStage" style="${w.ammo?"":"grid-template-columns:1fr"}"><section>${armProfile(key,key===current?mods:{})}<output></output></section>
   ${w.ammo?armSlots(key===current?mods:{}):""}</div>
   <div class="armData">${stats.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join("")}</div>
   <footer><select aria-label="Katalog broni">${ids.map(k=>`<option value="${k}" ${key===k?"selected":""}>${ITEMS[k].name}</option>`).join("")}</select>
   <b>${key!==current?"Model katalogowy":level==="x"?"Uszkodzona · −10% obrażeń":bonus?"Poziom "+level+" · +"+bonus+"% obrażeń":"Bez ulepszeń"}</b></footer>`;
  dialog.querySelector("button").onclick=()=>dialog.close();
  const select=dialog.querySelector("select");
  select.onchange=()=>{show(select.value);dialog.querySelector("select").focus()};
  const hint=dialog.querySelector("output"),reset=()=>hint.textContent="Najedź na część lub użyj Tab";
  reset();
  dialog.querySelectorAll("svg > g").forEach(g=>{
    g.onmouseenter=g.onfocus=()=>hint.textContent=g.getAttribute("aria-label");
    g.onmouseleave=g.onblur=reset;
  });
 }
 show(id||"pistol");
 dialog.showModal();
}

const ARM_SLOTS={sight:"Celownik",muzzle:"Wylot lufy",barrel:"Lufa",mag:"Magazynek",stock:"Kolba"};
const ARM_PARTS={
 dot:{slot:"sight",name:"Punkt R1",cost:850,desc:"Rozrzut w ruchu −30%"},
 scope:{slot:"sight",name:"Lynx 1,3×",cost:1550,desc:"Przybliżenie 1,3× i rozrzut −30% przy celowaniu"},
 feed:{slot:"mag",name:"Sprint",cost:1050,desc:"Czas między atakami −12%"},
 reserve:{slot:"mag",name:"Rezerwa",cost:1650,desc:"Co szósty strzał bez zużycia naboju"},
 brake:{slot:"muzzle",name:"Kompensator",cost:1100,desc:"Przyrost odrzutu −25%"},
 long:{slot:"barrel",name:"Horyzont",cost:1850,desc:"Zasięg +20% i prędkość pocisku +15%"},
 brace:{slot:"stock",name:"Kotwica",cost:1250,desc:"Wygaszanie odrzutu +35%"}
};
function armSlots(mods){
 return '<aside class="armSlots">'+Object.entries(ARM_SLOTS).map(([key,label])=>{
  const part=ARM_PARTS[mods?.[key]];
  return `<span title="${part?.desc||'Fabryczne'}"><small>${label}</small><b>${part?.name||'—'}</b></span>`;
 }).join("")+'</aside>';
}
function armShop(slot){return ["sight","mag"].includes(slot)?"trader6":"trader2"}
function armInstall(w,shop,code){
 if(modGate52())return false;
 const part=ARM_PARTS[code];
 if(!part||(shop!==curTrader&&!document.querySelector("#hub-forge.active")||traderGateReason(shop))||armShop(part.slot)!==shop||!ITEMS[w.id]?.ammo||
 !gunsmithWeapons().some(v=>v.owner===w.owner&&v.key===w.key&&v.id===w.id)||
 w.owner[w.key]?.[part.slot]===code||!(save.credits>=part.cost))return false;
 w.owner[w.key]={...w.owner[w.key],[part.slot]:code};
 save.credits-=part.cost;
 persist();return true;
}
function armService(w,shop){
 if(modGate52())return say(modGate52(),"warn");
 const d=document.createElement("dialog");
 d.id="armBench";d.setAttribute("aria-label","Montaż modyfikacji");
 d.onclose=()=>d.remove();d.onkeydown=e=>e.stopPropagation();
 document.body.appendChild(d);
 const options=Object.entries(ARM_PARTS).filter(([,p])=>armShop(p.slot)===shop);
 function render(code,done=false){
  const mods=w.owner[w.key]||{},p=ARM_PARTS[code],old=ARM_PARTS[mods[p.slot]];
  const installed=old===p,poor=save.credits<p.cost;
  d.innerHTML=`<header><div><small>${shop==="trader2"?"KARRAS  /  MECHANIKA":"SŁAWIŃSKI  /  OSPRZĘT"} · ${save.credits} kr</small><h2>${w.name}</h2>${w.label}</div><button aria-label="Zamknij">✕</button></header>
   <div class="armStage"><section class="${done?'armWeld':''}">${armProfile(w.id,{...mods,[p.slot]:code},done?p.slot:"")}<output aria-live="polite">${done?"Zamontowano":installed?"Zamontowane":"Podgląd"} · ${p.name}</output></section>${armSlots(mods)}</div>
   <div class="armOptions">${options.map(([k,a])=>`<button aria-pressed="${k===code}" data-code="${k}"><small>${ARM_SLOTS[a.slot]}</small><strong>${a.name}</strong>${mods[a.slot]===k?"✓ Zamontowano":a.cost+" kr"}</button>`).join("")}</div>
   <footer><div>${p.desc}<br><small>${old&&!installed?"Zastąpi "+old.name+" bez zwrotu kosztów.":"Usługa dla tego egzemplarza · raid 2D"}</small></div>
   <button class="primary-btn" ${installed||poor?"disabled":""}>${installed?"Zamontowano":poor?"Brakuje "+(p.cost-save.credits)+" kr":"Zamontuj · "+p.cost+" kr"}</button></footer>`;
  d.querySelector("header button").onclick=()=>d.close();
  d.querySelectorAll("[data-code]").forEach(b=>b.onclick=()=>render(b.dataset.code));
  d.querySelector("footer button").onclick=()=>{
   if(armInstall(w,shop,code))render(code,true);
   else d.close();
  };
 }
 render(options[0][0]);d.showModal();
}
