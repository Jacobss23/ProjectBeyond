// Starcia w zwarciu. Kierunek zamachu ustalamy tylko raz.
function stop43(e,time){
 e.drill44=e.wind43=e.run43=null;e.windupT=0;e.rest43=time;e.cool=Math.max(e.cool,.55);
}
function hurt43(e,d){
 if(e.hp<=0||e.boss||e.phantom||e.dummy)return;
 if((e.wind43||e.run43||e.windupT>0)&&(d>=24||Math.random()<Math.min(.36,d/75))){
  stop43(e,.38);fxNum(e.x,e.y-25,"PRZERWANO","#f8cf98");
 }
 if(e.hp>e.maxHp*.25||e.wound43)return;
 e.wound43=true;
 const s=ENEMIES[e.id]?.strain;
 if(!["umysl","furia","pustka"].includes(s))return;
 if(!e.variant&&Math.random()<.01){
  stop43(e,.65);e.variant=true;e.r=18;e.name=V2D_VARIANT_PREFIX+" "+e.name;
  e.hp=Math.ceil(.8*e.maxHp);e.dmg=Array.isArray(e.dmg)?e.dmg.map(v=>Math.round(v*1.75)):Math.round(e.dmg*1.75);
  e.smokeT=2;e.pace43=1.15;fxRing(e.x,e.y,"#ee85ff",64);fxNum(e.x,e.y-28,"SPACZENIE","#ee85ff");gunSound(79,.5,.13,e.x,280);
 }else if(fauna28.has(e.id))return;
 else if(s==="furia")e.pace43=1.19;
 else if(s==="pustka"){e.crawl43=true;e.pace43=.65}
}
function step43(e,x,y){
 if(x<16||y<16||x>V2D.RW-16||y>V2D.RH-16||v2cBlocked(x,y))return false;
 e.x=x;e.y=y;return true;
}
function idle43(e,dt){
 if(e.boss||e.dummy||e.phantom)return;
 e.home43??={x:e.x,y:e.y};const h=e.home43;
 const t=R8.t+h.y,patrol=e.human&&!e.id.startsWith("choir")&&!e.guard28;
 if(!e.human&&!fauna28.has(e.id)&&ENEMIES[e.id]?.strain==="pustka"){
 if(!h.wall){
 const surfaces=V2D.obs.filter(o=>o.wall).map(o=>({x:Math.min(o.x+o.w,Math.max(o.x,h.x)),y:Math.min(o.y+o.h,Math.max(o.y,h.y))}));
 const dist=o=>Math.hypot(o.x-h.x,o.y-h.y);
 h.wall=surfaces.concat([{x:0,y:h.y},{x:h.x,y:0},{x:V2D.RW,y:h.y},{x:h.x,y:V2D.RH}]).sort((a,b)=>dist(a)-dist(b))[0];
 }
 const x=h.wall.x-e.x,y=h.wall.y-e.y,d=Math.hypot(x,y)||1;
 if(d<95&&d>21)step43(e,e.x+x/d*16*dt,e.y+y/d*16*dt);
 if(d<=22&&R8.t>(e.knock43||0)){
 e.knock43=R8.t+2.4;e.face29=Math.atan2(y,x);e.slash=.14;
 if(Math.hypot(V2D.x-e.x,V2D.y-e.y)<340)gunSound(81,.1,.023,e.x,180);
 }
 }else if(patrol&&Math.sin(t*.6)>0){
 const x=h.x+42*Math.sin(t*.42)-e.x,y=h.y+19*Math.cos(t*.42)-e.y,k=Math.min(1,dt*19/(Math.hypot(x,y)||1));
 step43(e,e.x+x*k,e.y+y*k);
 }else if(e.id.startsWith("choir")&&R8.t>(e.hum43??0)&&Math.hypot(e.x-V2D.x,e.y-V2D.y)<460){
 e.hum43=R8.t+12;gunSound(148,1,.018,e.x);
 }
}
function shove43(){
 if(R8.t<R8.push43||qteActive||V2FX.leverT>0)return;
 const a=v2cAimDir({melee:true,reach:85});
 const dist=e=>Math.hypot(e.x-V2D.x,e.y-V2D.y);
 const e=v2cRoomEnemies().filter(e=>e.alive&&!e.boss&&!e.dummy&&!e.phantom&&dist(e)<78&&
 (e.x-V2D.x)*a.x+(e.y-V2D.y)*a.y>=dist(e)*.38&&r8Clear(e.x,e.y)).sort((a,b)=>dist(a)-dist(b))[0];
 if(!e)return;
 R8.push43=R8.t+2.6;R8.breath=Math.max(1.2,R8.breath);stop43(e,.66);e.aware=true;e.lockOn=null;e.shotsLeft=0;
 const d=dist(e)||1,x=(e.x-V2D.x)/d,y=(e.y-V2D.y)/d;
 e.push43={x,y,left:.16};gunSound(92,.16,.1,e.x,180);fxRing(e.x,e.y,"#a6e2fc",28);
}
function melee43(e,d,x,y,dt){
 if(e.rest43>0){
 e.rest43-=dt;const p=e.push43;
 if(p&&p.left>0){const k=Math.min(dt,p.left)*390;p.left-=dt;step43(e,e.x+p.x*k,e.y+p.y*k)}
 return true;
 }
 if(e.id==="infected_brute_miner")return miner44(e,d,x,y,dt);
 const beh=e.behaviour,range=v2cContactR(e)+10;
 const w=e.wind43,r=e.run43;
 if(w){
 if((w.left-=dt)>0)return true;
 e.wind43=null;
 if(w.dash){e.run43={...w,left:.36};e.cool=2.3;return true}
 if(d<range&&x*w.x+y*w.y>.49&&r8Clear(e.x,e.y)){
 v2cEnemyHit(e);if(e.id==="choir_wyznawca")e.zigT=3;
 }else e.rest43=.49;
 return true;
 }
 if(r){
 const step=Math.min(dt,r.left)*330;
 if(d<v2cContactR(e)&&x*r.x+y*r.y>0&&r8Clear(e.x,e.y)){v2cEnemyHit(e);e.run43=null;e.rest43=.32}
 else if(!step43(e,e.x+step*r.x,e.y+step*r.y)){stop43(e,.88);fxRing(e.x,e.y,"#fbd093",24);gunSound(65,.18,.09,e.x,260)}
 else if((r.left-=dt)<=0)stop43(e,.54);
 return true;
 }
 if(e.attack>0||e.zigT>0||e.fleeTo>R8.t||!["rush","runner","stalker","pounce","spitter","patrol"].includes(beh))return false;
 const dash=["runner","stalker","pounce"].includes(beh)&&d>62&&d<145&&e.cool<=0;
 if((dash||d<range-7)&&r8Clear(e.x,e.y)){
 const duration=dash?.43:beh==="runner"?.27:.38;
 e.wind43={x,y,dash,left:duration,duration,range};gunSound(dash?145:108,.2,.043,e.x,280);return true;
 }
 return false;
}
function pose43(c,e){
 const w=e.wind43;
 if(w){const k=1-w.left/w.duration;c.translate(-6*k*w.x,-6*k*w.y)}
 if(e.crawl43){c.translate(0,e.y*.36);c.scale(1,.64)}
 if(e.aware||e.boss||e.dummy)return;
 const t=R8.t+e.y;
 if(fauna28.has(e.id)||/raider/.test(e.id))c.translate(0,3*Math.sin(t*5));
 else if(e.id.startsWith("choir")){c.translate(0,e.y*.23);c.scale(1,.77)}
 else if(!e.human)c.translate(3*Math.pow(Math.max(0,Math.sin(t*3)),6),0);
 else if(Math.sin(t*.6)<0){c.fillStyle="#c6d6e254";for(let i=0;i<4;i++)c.fillRect(e.x+8+3*Math.sin(t+i),e.y-12-(t*8+i*5)%20,2,3)}
}
function mark43(c,e){
 c.save();c.translate(e.x,e.y);
 drill44(c,e);const w=e.wind43;
 if(w){
 c.save();c.rotate(Math.atan2(w.y,w.x));c.fillStyle="rgba(255,117,63,"+(.12+.26*(1-w.left/w.duration))+")";c.strokeStyle="#ffab70";c.lineWidth=1.6;c.beginPath();
 if(w.dash)c.rect(10,-12,119,24);else{c.moveTo(0,0);c.arc(0,0,w.range,-1.05,1.05);c.closePath()}c.fill();c.stroke();c.restore();
 }
 if(e.variant){
 for(let i=0;i<7;i++){c.rotate(.898);const len=24+5*Math.sin(i*7+R8.t*3);
 c.fillStyle="#661873";c.strokeStyle="#ec8bff";c.beginPath();c.moveTo(12,-5);c.lineTo(len,-7);c.lineTo(17,4);c.fill();c.stroke();
 c.strokeStyle="#9fffee";c.beginPath();c.moveTo(5,0);c.lineTo(12,2);c.lineTo(len-3,-5);c.stroke()}
 }
 if(e.shield>0){
 const n=e.shieldMax||e.shield;c.rotate(-Math.PI/2);
 for(let i=0;i<n;i++){c.rotate(2*Math.PI/n);c.beginPath();c.arc(0,0,29,.09,2*Math.PI/n-.09);
 c.strokeStyle=i<e.shield?"#4dcfff55":"#7991a33f";c.lineWidth=7;c.stroke();
 if(i<e.shield){c.strokeStyle="#acf5ff";c.lineWidth=2;c.stroke();c.fillStyle="#fff";c.fillRect(26,-2,5,4)}}
 }c.restore();
}
function hub43(n){return /Rdzeń Termojądrowy|Komora reaktora|Reaktor Syntezy/i.test(n?.name)}
// Jeden obrys dla kolizji i mapy. Zostaw przejścia na osiach czynnych drzwi.
function shape43(id,n){
 if(!regular23(id)||hub43(n)||n.name==="Aleja Handlowa")return [];
 const k=v2dRng(raidMapKey()+"/"+id)();
 if(k<.42)return [];
 if(k<.63&&!n.exits?.[2])return [[.33,.57,.34,.43]];
 if(k<.63&&!n.exits?.[3])return [[.58,.33,.42,.34]];
 if(k<.8)return [[0,.61,.31,.39],[.69,.61,.31,.39]];
 return [[.63,.61,.37,.39]];
}
function path43(id,n){
 const a=shape43(id,n);
 return a.length===2?"M-23 -19H23V4H9V19H-9V4H-23Z":a[0]?.[0]===.58?"M-23 -19H23V-6H4V6H23V19H-23Z":a[0]?.[0]===.33?"M-23 -19H23V19H8V3H-8V19H-23Z":a.length?"M-23 -19H23V4H6V19H-23Z":"M-23 -19H23V19H-23Z";
}
function layout43(id,node,W,H,items){
 const solids=shape43(id,node).map(([x,y,w,h])=>({x:x*W,y:y*H,w:w*W,h:h*H,kind43:"edge",wall:true,type:"kadłub"}));
 if(hub43(node))solids.push({x:W/2-145,y:H/2-145,w:290,h:290,wall:true,type:"rdzeń",kind43:"core"});
 const objects=items.filter(o=>!solids.some(s=>r8Overlap(o,s,38)));
 if(regular23(id)){
 const rand=v2dRng(id+(raid.seed43??=String(Math.random())));
 if(rand()<.24){
 const o={x:W*(rand()<.5?.24:.68),y:H*.39,w:88,h:28,type:"przewrócony stół",wood:true,side:0};
 if(![...objects,...solids].some(a=>r8Overlap(o,a,52)))objects.push(o);
 }}
 return objects.concat(solids);
}
function object43(c,o){
 c.save();c.translate(o.x,o.y);
 if(o.kind43==="edge"){
  c.fillStyle="#010309";c.fillRect(-1,-1,o.w+2,o.h+2);
  c.fillStyle="#3b5261";
  if(o.x>0)c.fillRect(0,0,9,o.h);
  if(o.x+o.w<V2D.RW-1)c.fillRect(o.w-9,0,9,o.h);
  if(o.y>0)c.fillRect(0,0,o.w,9);
  if(o.y+o.h<V2D.RH-1)c.fillRect(0,o.h-9,o.w,9);
  c.restore();return;
 }
 c.fillStyle="#050914";c.fillRect(0,0,o.w,o.h);c.lineWidth=7;c.strokeStyle="#425669";c.strokeRect(3,3,o.w-6,o.h-6);
 if(o.kind43==="core"){
 c.translate(145,145);
 for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.fillStyle="#334959";c.fillRect(-18,77,36,61);c.fillStyle="#ffc578";c.fillRect(-12,125,24,4)}
 for(const [r,col] of [[110,"#829aaa"],[105,"#132c41"],[87,"#40b6c4"],[78,"#092033"],[52,"#75faff"]]){
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 c.rotate(R8.t*.42);c.strokeStyle="#daffff";c.shadowColor="#40eaff";c.shadowBlur=18;
 for(let i=0;i<3;i++){c.rotate(2*Math.PI/3);c.beginPath();c.arc(0,0,67,0,1.66);c.stroke()}
 }c.restore();
}
function door43(c,x,y,ang,D,n,locked){
 c.save();c.translate(x,y);c.rotate(ang);c.shadowBlur=0;
 const rock=/szyb|jask|kopal|tunel|kanion/i.test(n?.name),lift=/wind|poziom|piętro/i.test(n?.name);
 const near=!locked&&Math.hypot(x-V2D.x,y-V2D.y)<175;
 if(near){
 const kind=v2dFloorKind(n?.name);
 c.fillStyle=({medical:"#316666",earth:"#724d38",stone:"#493c54",garden:"#285440",ice:"#7793ad",market:"#704563",server:"#264d78"})[kind]||(rock?"#5d4434":"#20354b");c.fillRect(-31,-D/2,36,D);
 c.fillStyle="#ffffff24";for(let i=-26;i<4;i+=9)c.fillRect(i,-D/2,2,D);
 c.fillStyle="#b9f4ff";c.fillRect(-12,-D/3,3,D*2/3);
 const back=n?.exits?.indexOf(raid.node);
 if(back>=0){
 const [w,h]=v2dRoomSize(n);
 const id=Object.keys(MAP.nodes).find(id=>MAP.nodes[id]===n);
 if(id){
 if(R8.peek43?.node!==n)R8.peek43={node:n,items:v2dFurniture(id,n)};
 c.save();c.beginPath();c.rect(-30,-D/2,36,D);c.clip();c.translate(-30,0);c.scale(.11,.23);
 c.rotate([-Math.PI/2,0,Math.PI/2,Math.PI][back]);c.translate(-[w/2,0,w/2,w][back],-[0,h/2,h,h/2][back]);
 for(const o of R8.peek43.items){if(!o.decal){c.fillStyle=o.wall?"#071723":"#8199a6";c.fillRect(o.x,o.y,o.w,o.h)}}
 c.restore();
 }
 }
 }
 for(const s of [-1,1]){
 c.save();c.scale(1,s);c.translate(0,D/2);
 c.fillStyle=rock?"#665041":"#465b6b";c.beginPath();c.moveTo(6,-6);c.lineTo(-18,-6);c.lineTo(rock?-39:-24,8);c.lineTo(-12,18);c.lineTo(6,18);c.fill();
 c.fillStyle=locked?"#ed6251":lift?"#ffbb6c":"#62f9ed";c.fillRect(-16,-5,15,3);if(lift)c.fillRect(-16,2,15,3);c.restore();
 }c.restore();
}
function environment43(c,node,W,H){
 c.save();
 if(/^(Statek|Mostek Awaryjny|Pokład statku)$/i.test(node.name)){
 c.translate(W*.3,40);c.fillStyle="#071027";c.strokeStyle="#6a829b";c.lineWidth=5;c.beginPath();c.roundRect(-95,-21,190,50,16);c.fill();c.stroke();c.clip();
 c.fillStyle="#fff";for(let i=0;i<32;i++)c.fillRect(i*17%180-90,i*i%46-18,1.5,1.5);
 c.fillStyle="#538fb1";c.beginPath();c.arc(-40,48,54,0,7);c.fill();c.fillStyle="#162241";c.beginPath();c.arc(-34,55,54,0,7);c.fill();
 c.fillStyle="#ffd49a";c.fillRect(52,-8,4,4);c.fillStyle="#a5a9ac";for(let i=0;i<6;i++)c.fillRect((R8.t*3+i*37)%190-95,i*7-15,6,3);
 }else if(raid.fault43===raid.node){
 c.translate(W/2-101,20);c.fillStyle="#4a5967";c.fillRect(-30,0,60,14);c.fillStyle="#ffd195";
 for(let i=0;i<10;i++){let p=(R8.t*2+i*.13)%1;c.fillRect(Math.sin(i*9)*30*p,12+p*p*55,2,4)}
 }c.restore();
}
let slide43=null,trail43=null;
function depart43(id,slot){
 trail43=null;slide43=null;
 if(!is2DActive()||slot<0||slot>3||!V2D.canvas)return;
 const cv=document.createElement("canvas");cv.width=V2D.canvas.width;cv.height=V2D.canvas.height;
 cv.getContext("2d").drawImage(V2D.canvas,0,0);
 slide43={cv,slot,start:performance.now()};
 if(!raid.checked43&&regular23(id)){
 raid.checked43=true;
 const dest=Object.keys(MAP.nodes).find(k=>k!==id&&k!==raid.node&&!raid.visited[k]&&regular23(k));
 if(dest&&Math.random()<.03){raid.fault43=dest;log("Trzask w instalacji · "+MAP.nodes[dest].name+". Czujniki wykryły zwarcie.","tip")}
 }
 if(raid.followed43||!regular23(id)||!regular23(raid.node)||Math.random()>.15)return;
 const old=v2cRoomEnemies(),e=old.find(a=>a.alive&&a.aware&&!a.boss&&!a.guard28&&!a.phantom&&!a.dummy&&!a.carriesKey&&!(a.duel23>0)&&Math.hypot(a.x-V2D.x,a.y-V2D.y)<155&&r8Clear(a.x,a.y));
 if(e&&old.filter(a=>a.alive).length>1&&local28(raidMapKey(),e.id)===e.id)trail43={id,e,old,left:1.3};
}
function pursue43(dt){
 const p=trail43;if(!p||p.id!==raid.node)return;
 const es=v2cRoomEnemies();
 if(!p.spot){
 if(!es.some(a=>a.alive)||es.some(a=>a.human!==p.e.human||a.boss)){trail43=null;return}
 p.spot=[V2D.x,V2D.y];r8Notice("Kroki za plecami…");
 }
 if((p.left-=dt)>0)return;
 trail43=null;
 const [x,y]=p.spot,i=p.old.indexOf(p.e);
 if(i<0||!p.e.alive||!es.some(a=>a.alive)||Math.hypot(x-V2D.x,y-V2D.y)<80||v2cBlocked(x,y))return;
 p.old.splice(i,1);stop43(p.e,.48);Object.assign(p.e,{x,y,lockOn:null,shotsLeft:0,cover:null});es.push(p.e);raid.followed43=true;
}
function transition43(c,W,H){
 if(!slide43)return;
 const {cv,start,slot}=slide43,p=(performance.now()-start)/240;
 if(p>=1){slide43=null;return}
 const k=1-(1-p)**3,x=[0,-W,0,W][slot],y=[-H,0,H,0][slot];
 c.save();c.drawImage(c.canvas,x*(1-k),y*(1-k),W,H);c.drawImage(cv,-x*k,-y*k,W,H);c.restore();
}

// Górnik blokuje kierunek narzędzia przed uderzeniem.
function miner44(e,d,x,y,dt){
 const a=e.drill44;
 if(!a){
  if(e.cool>0||d>104||!r8Clear(e.x,e.y))return false;
  e.drill44={x,y,t:.67};e.kbx=e.kby=0;
  gunSound(132,.48,.08,e.x,460);return true;
 }
 if((a.t-=dt)>0)return true;
 const u=V2D.x-e.x,v=V2D.y-e.y,f=u*a.x+v*a.y;
 if(f>=0&&f<=139+V2D.R&&Math.abs(u*a.y-v*a.x)<=23+V2D.R&&r8Clear(e.x,e.y)&&!v2dDodge()){
  const dm=impact26(bossHit23(e,v2cArr(e.dmg,6)),true);
  damage(dm,e.name,"hurt",e);fxNum(V2D.x,V2D.y-18,dm,"#ff9470");
 }
 for(let i=20;i<=139;i+=17){
  const px=e.x+a.x*i,py=e.y+a.y*i;
  if(v2cBlocked(px,py,1))break;
  fxSpark(px,py,"#ffb148",4);
 }
 gunSound(63,.24,.14,e.x,880);
 e.drill44=null;e.cool=1.95;e.rest43=.74;return true;
}
function drill44(c,e){
 const a=e.drill44;if(!a)return;
 const t=1-a.t/.67;
 c.save();c.rotate(Math.atan2(a.y,a.x));
 c.fillStyle="rgba(255,97,30,"+(.13+.24*t)+")";c.fillRect(0,-23,139,46);
 c.strokeStyle="#ffae56";c.lineWidth=2;
 for(const y of [-23,23]){c.fillStyle="#ffcc72";c.fillRect(0,y,139*t,2)}
 for(let i=37;i<128;i+=24){c.beginPath();c.moveTo(i,-11);c.lineTo(i+10,0);c.lineTo(i,11);c.stroke()}
 c.translate(13+18*t,-11);c.fillStyle="#202733";c.fillRect(-18,-5,43,10);
 c.fillStyle="#ffac39";c.fillRect(8,-13,13,26);c.fillStyle="#e0e6ea";c.fillRect(8,-14,13,5);c.restore();
}
function gas44(c,w,h,s){
 c.save();const t=R8.t;
 const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
 g.addColorStop(0,"rgba(95,135,28,0)");g.addColorStop(.64,"rgba(137,160,40,.12)");g.addColorStop(1,"rgba(168,202,45,.51)");
 c.globalAlpha=s;c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle="#d6ed72";c.globalAlpha=.42*s;
 for(let i=0;i<42;i++)c.fillRect((i*179+t*13)%w,h-(i*83+t*19)%h,2,2);
 c.restore();
}
