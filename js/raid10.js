// Stan efektów jest tymczasowy. Losowania, miejsca i odebranie nagrody trafiają do zapisu rajdu.
const R10={focus:0,reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
function r10Roll(map,tier){
 return {patrol:tier>=3&&Math.random()<.05,drop:['vega','tau_e_colony'].includes(map)&&Math.random()<.25,
   rescue:Math.random()<.18,echo:['vega','tau_e_colony','tau_e_factory','neptun_relay'].includes(map)&&Math.random()<.22};
}
function r10Spot(min,avoid=[]){
 r8Route({x:V2D.x,y:V2D.y},0);
 const n=Math.ceil(V2D.RW/20);
 for(let i=0;i<100;i++){
   const x=80+20*Math.floor(Math.random()*(V2D.RW-160)/20),y=80+20*Math.floor(Math.random()*(V2D.RH-160)/20);
   if((min>=350&&v2dEnemyVisible(x,y))||R8.field[x/20+n*y/20]<0||v2cBlocked(x,y,26)||Math.hypot(x-V2D.x,y-V2D.y)<min)continue;
   if([...avoid,...v2cRoomEnemies()].some(p=>p&&Math.hypot(p.x-x,p.y-y)<65))continue;
   return {x,y,node:raid.node};
 }
}
function r10Patrol(a,b){
 if(!canPatrol28())return;
 const room=V2C.rooms[raid.node]??={enemies:[]};
 const id=['tau_e_colony','tau_f_bastion'].includes(raidMapKey())?'choir_kantor':'vega_soldier',e=ENEMIES[id];
 const scale=diffMultFor(MAP.tier)||1,hp=Math.round(e.hp*scale*1.45);
 for(const p of [a,b])room.enemies.push({...p,id,name:'Elita • '+e.name,hp,maxHp:hp,r:13,elite:true,
  dmg:v2dScaleDmg(e.dmg.map(d=>Math.round(d*scale))),acc:e.acc,behaviour:'shooter',mech:{...V2C_MECH[id]},
  aware:true,human:true,cool:1.6,attack:0,dir:p===a?1:-1,travel:0,alive:true,shield:0,shieldMax:0});
 room.cleared=false;
 r8Notice('Kontakt • patrol elitarny');gunSound(195,.32,.12,a.x);
}
function r10Supply(p){
 const store=(raid.v2dLoot??={})[raid.node]??={};
 const o={x:p.x-20,y:p.y-13,w:40,h:26,drop:true,type:'Dostawa wojskowa'};
 const cont=newContainer(8,3,true);
 for(const [id,q] of [['ammo556',30],['medkit',1],[Math.random()<.5?'rifle_assault':'hemostatic',1]]){
   addToContainer(cont,id,q,{found:true});raid.found??={};raid.found[id]=(raid.found[id]||0)+q;
 }
 store[v2lKey(o)]={o,cont,looted:false};
 r8Notice('Dostawa wojskowa • szukaj zielonej skrzyni');gunSound(103,.55,.13,p.x);
}
function r10Near(p){
 return p&&!p.done&&p.node===raid.node&&Math.hypot(V2D.x-p.x,V2D.y-p.y)<65&&r8Clear(p.x,p.y);
}
function r10Help(){
 const p=raid.events10?.patient;
 if(!r10Near(p)||V2L.open||V2L.search||R8.med||raid.over)return;
 if(!countItem(raid.bag,'bandage'))return r8Notice('Potrzebujesz bandaża');
 removeById(raid.bag,'bandage',1);p.done=true;raid.xp+=45;
 addGround(raid.node,[{id:'medkit',qty:1}]);gunSound(690,.22,.07,p.x);
 r8Notice('„Dzięki. Weź moją apteczkę.” • na ziemi');saveRaidSnap();
}
function r10Tick(dt){
 const t=R8.t;
 if(R10.last!==undefined&&raid.xp>R10.last){
   R10.xp={t,n:raid.xp-R10.last+(t-(R10.xp?.t??-5)<.5?R10.xp.n:0)};
 }
 R10.last=raid.xp;
 const wave=R10.wave;
 if(wave?.node===raid.node&&t-wave.t<3&&Math.floor(t-wave.t)>wave.n){
   wave.n=Math.floor(t-wave.t);gunSound([392,330,247][wave.n],.65,.07,wave.x,520);
 }
 const b=R10.boss;
 R10.focus=!R10.reduced&&b?.node===raid.node?Math.sin(Math.PI*Math.min(1,(t-b.t)/2.2))**2:0;
 if(raid.testMode||MAP.tutorial||raid.over)return;
 const s=raid.events10??=r10Roll(raidMapKey(),MAP.tier);
 const node=MAP.nodes[raid.node];
 if(s.node!==raid.node){s.node=raid.node;s.age=0;}
 s.age+=dt;
 if(s.node===MAP.start||node.extract||node.keyLock||ENEMIES[node.enemy?.id||node.enemy]?.boss||v2cRoomEnemies().some(e=>e.boss))return;
 if(s.age<.5||t<(R10.next||0))return;
 R10.next=t+.6;
 if(s.patrol&&s.age>=4&&canPatrol28()){
   const a=r10Spot(380,[s.patient,s.box]),b=a&&r10Spot(350,[a,s.patient,s.box]);
   if(a&&b){r10Patrol(a,b);s.patrol=false;R10.next=t+3.1;}
 }else if(s.drop){
   const p=r10Spot(180);
   if(p){s.box=p;R10.arrival={node:raid.node,t};r10Supply(p);s.drop=false;R10.next=t+3.1;}
 }else if(s.rescue){
   const p=r10Spot(120,[s.box]);
   if(p){s.patient=p;s.rescue=false;r8Notice('„Halo… masz bandaż?” • ranny w pobliżu');gunSound(320,.24,.07,p.x);R10.next=t+3.1;}
 }else if(s.echo){
   s.echo=false;R10.wave={t,node:raid.node,n:-1,x:V2D.x,y:V2D.y};r8Notice('Szept • trzy sygnały z Wegi-7');R10.next=t+3.1;
 }
}
function r10Crate(c,x,y,full){
 c.save();c.translate(x,y);
 const age=R10.arrival?.node===raid.node?R8.t-R10.arrival.t:10;
 if(age<1.6&&!R10.reduced){
   const f=Math.min(1,age/.6);
   c.globalAlpha=1-f*.65;c.fillStyle='#06120c';c.beginPath();c.ellipse(0,4,22,12,0,0,Math.PI*2);c.fill();
   c.globalAlpha=1;
   if(f===1){c.strokeStyle='rgba(159,249,193,'+(1.6-age)+')';c.beginPath();c.arc(0,0,22+45*(age-.6),0,Math.PI*2);c.stroke();}
   c.translate(0,-95*(1-f*f));
 }
 c.fillStyle='#101e19';c.fillRect(-21,-14,42,30);
 c.fillStyle='#4c6847';c.fillRect(-19,-12,38,24);
 c.fillStyle='#a5af80';for(const a of [-15,12])c.fillRect(a,-13,3,26);
 c.fillStyle=full?'#83ffb4':'#233425';c.fillRect(-6,-2,12,4);c.restore();
}
function r10World(c){
 const p=raid.events10?.patient;
 if(p?.node===raid.node){
  c.save();c.translate(p.x,p.y);c.rotate(.54);
  c.fillStyle='#172230';c.fillRect(-8,0,6,17);c.fillRect(1,0,6,13);
  c.fillStyle='#4b847a';c.fillRect(-11,-9,22,14);c.fillStyle='#c89c80';c.fillRect(-5,-14,10,9);
  c.rotate(-.54);c.fillStyle=p.done?'#83efbd':'#ffb469';c.textAlign='center';c.font='bold 14px monospace';
  c.fillText(p.done?'✓':'✚',0,-20+Math.sin(R8.t*3)*2);c.restore();
 }
}
function r10Pan(axis){
 return R10.focus?R10.focus*Math.max(-68,Math.min(68,(R10.boss[axis]-V2D[axis])*.24)):0;
}
function r10Model(c,en,t,bob,br,col){
 const choir=/choir/.test(en.id),animal=fauna28.has(en.id)||/tau_fox|szczur|ecruwol|kornik|drapowiec/.test(en.id);
 const heavy=/brute|heavy/.test(en.id),ranged=en.behaviour==='shooter',step=Math.sin(11*t+en.x*.08)*(en.aware?2.3:.45);
 const dark='#09141e',accent=en.flash>0?'#fff':en.elite?'#ffbf57':col;
 c.save();c.translate(en.x,en.y+bob*.45);c.rotate(en.face29 ?? idleAngle29(en));
 const scale=br/10*(heavy?1.14:1);c.scale(scale,scale*(1+(en.squash||0)));
 c.lineJoin='round';c.lineWidth=1.1;c.strokeStyle=dark;
 function plate(color,...a){
   c.fillStyle=color;c.beginPath();c.moveTo(a[0],a[1]);
   for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
   c.closePath();c.fill();c.stroke();
 }
 function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
 if(en.id==="unit48_0"){rect("#aa3921",-13,-13,15,26);rect("#ffbe65",-12,-11,3,22)}
 if(en.id==="unit48_4"){rect("#396556",-16,-7,8,14);rect("#8dfde1",-14,-5,2,10)}
 if(en.id==="unit48_9")for(const sign of [-1,1])plate("#d0b386",3,sign*4,9,sign*12,18,sign*9,8,sign*8);
 if(en.id==='tau_raven'){
   for(const side of [-1,1]){
     c.save();c.scale(1,side*(.8+.24*Math.sin(t*13)));
     plate('#36415a',5,0,6,9,-7,21,-4,13,-10,16,-5,5);
     plate(accent,3,3,3,9,-4,15,0,8);c.restore();
   }
   plate('#202337',-13,-5,-5,-3,6,-5,10,0,6,5,-5,3,-13,5);
   plate('#c7a969',7,-2,15,0,7,2);
 }else if(en.human||choir||ranged){
   if(choir)plate('#482344',3,-8,-14,-12,-11,-4,-17,2+step,-13,10,3,7);
   for(const d of [-1,1]){
     rect(dark,-10+d*step,d*5-2,10,5);
     c.save();c.scale(1,d);
     plate('#465766',-6,5,-4,11,6,11,11,7,9,4);
     rect(accent,-4,8,6,2);c.restore();
   }
   plate('#273746',-10,-6,0,-9,6,-5,6,5,0,9,-10,6);
   rect('#546676',-9,-5,3,10);rect(dark,-9,-1,4,2);
   if(ranged||en.elite){
     rect(dark,2,2,15,5);rect('#9babb5',6,3,10,1.5);rect(dark,16,3,6,2);rect('#98826b',10,5,3,3);
   }else plate('#d3dee6',7,6,18,4,13,8,7,9);
   plate(choir?'#48243e':'#647787',-5,-4,1,-7,7,-4,8,3,2,6,-5,4);
   rect(dark,3,-4,4,8);rect(accent,4,-3,1.6,6);
   if(choir)plate(accent,-9,0,0,-4,2,0,0,4);
   if(en.elite)for(const y of [-3,1])rect(accent,-3,y,4,2);
 }else{
   if(animal)plate('#6e5561',-6,-3,-16,step,-22,step-4,-17,step+2,-6,2);
   for(const d of [-1,1]){
     c.save();c.scale(1,d);
     const reach=(/runner|crawler/.test(en.id)?15:11)+step*d+(en.attack>0?3:0);
     plate('#533746',-4,2,-11,6,-9+step*d,10,-6,7,1,6);
     plate(accent,-3,4,2,10,reach,12,reach-4,8,4,5);
     plate('#ead4b9',reach-2,9,reach+4,7,reach,12);
     if(animal)plate(accent,3,3,-3,9,8,4);
     c.restore();
   }
   plate(heavy?'#584553':'#453142',-11,-3,-5,-8,4,-6,8,0,4,6,-5,8,-11,4);
   for(let i=-8;i<2;i+=3)plate(accent,i,-5,i+3,0,i,5,i+1,0);
   plate(accent,2,-4,8,-5,animal?15:11,0,8,5,2,4,4,0);
   plate(dark,7,-2,12,0,7,2,9,0);
   if(/spit/.test(en.id))for(let i=0;i<3;i++)rect('#a3e635',-8+i*3,-3+i,3,4);
 }
 c.restore();
}
function r10Hud(c,W,H){
 const t=R8.t,x=V2D.x-V2D.camX,y=V2D.y-V2D.camY;
 c.save();c.font='bold 11px monospace';c.textAlign='left';c.textBaseline='alphabetic';
 const {w}=v2cSpec(),ammo=w.ammo?(raid.testAmmo?'∞':countItem(raid.bag,w.ammo)):'';
 const energy=Math.round(((save.hunger??100)+(save.thirst??100))/2);
 function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function label(color,text,x,y,max=250){c.fillStyle=color;c.fillText(text,x,y,max);}
 c.save();
 const hudScale=Math.min(.91,(W-12)/290);
 c.translate(W/2,H-7);c.scale(hudScale,hudScale);c.translate(-145,-33);
 c.shadowColor="#000";c.shadowBlur=2;
 c.textAlign='center';c.font='bold 13px sans-serif';
 label('#e3eff7',MAP.nodes[raid.node]?.name||raid.node,145,-8,278);
 c.textAlign='left';c.font='bold 11px monospace';
 c.shadowBlur=0;
 c.fillStyle='rgba(2,12,23,.44)';c.strokeStyle='rgba(160,218,248,.26)';
 c.beginPath();if(c.roundRect)c.roundRect(0,0,290,33,8);else c.rect(0,0,290,33);c.fill();c.stroke();
 box('#a2cde950',134,7,1,19);c.shadowBlur=2;
 for(const [i,name,value,k,color] of [[0,'HP',raid.hp,raid.hp/raidMaxHp(),'#67e2bc'],[1,'KON',energy,energy/100,'#9cc9fa']]){
   const u=10+64*i;label(k<.3?'#ff8277':color,name+' '+value,u,16,56);
   box('#344256',u,22,55,3);box(k<.3?'#ff6558':color,u,22,55*k,3);
 }
 const ink='#e1ecf5';
 if(w.ammo){
   const l=w.category==='pistol'?15:25;
   box(ink,142,12,l,5);box(ink,144,17,4,6);box(ink,142+l,13,5,2);
   if(l>15){box(ink,154,17,4,5);box(ink,150,9,7,2);}
 }else if(w.name==='Pięści'){for(let i=0;i<4;i++)box(ink,146+i*4,11+i%2,3,10);}
 else{box(ink,142,16,9,3);box(ink,152,13,14,6);box(ink,166,13,4,3);}
 label(ink,w.name,177,20,78);c.font='bold 13px monospace';label(ammo===0?'#ff7169':typeof ammo==='number'&&ammo<=5?'#ffcb59':'#fff',ammo,260,20,27);c.restore();
 c.textAlign='center';
 if(r10Near(raid.events10?.patient))label('#ffe5ab','[Shift+H] Podaj bandaż',Math.min(W-64,Math.max(64,x)),Math.max(22,y-45));
 const hit=R10.hit;
 if(hit&&t-hit.t<.8){
   c.save();c.translate(x,y);c.rotate(hit.a);c.globalAlpha=1-(t-hit.t)/.8;
   c.strokeStyle='#ff5948';c.lineWidth=4;c.beginPath();c.arc(0,0,39,-.45,.45);c.stroke();
   c.fillStyle='#ffada2';c.beginPath();c.moveTo(41,-5);c.lineTo(50,0);c.lineTo(41,5);c.fill();c.restore();
 }
 const xp=R10.xp;
 if(xp&&t-xp.t<1.6){
   const k=(t-xp.t)/1.6;c.save();c.globalAlpha=Math.min(1,(1-k)*3);
   label('#ffe29a','+'+xp.n+' XP',W/2,H-72-22*k);c.restore();
 }
 const wave=R10.wave;
 if(wave?.node===raid.node&&t-wave.t<3){
   const k=(t-wave.t)%1;c.save();c.globalAlpha=.35*Math.sin(k*Math.PI);
   c.strokeStyle='#96ddff';c.lineWidth=2;c.beginPath();c.arc(wave.x-V2D.camX,wave.y-V2D.camY,20+k*465,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++)box('#b3e8ff',0,(i*71+100*k)%H,W,1);c.restore();
 }
 const b=R10.boss;
 if(b?.node===raid.node&&t-b.t<2.2){
   const k=(t-b.t)/2.2,a=Math.min(1,k*6,(1-k)*4);c.save();c.globalAlpha=a;
   c.translate(W/2,85);const l=155*(1-(1-a)**3);
   box('#05111de6',-l,-16,l*2,36);box('#eabb78',-l,20,l*2,1.5);
   c.font='bold 14px monospace';label('#ffdd96',b.name+'  •  POKONANO',0,7,285);
   for(let i=0;i<18;i++)box('#ffd894',Math.sin(i*17)*l,-(k*i*5)%37,1.4,1.4);
   c.restore();
 }
 c.restore();
}

function canPatrol28(){
 const id=MAP.nodes[raid.node]?.enemy?.id;
 return (!id||ENEMIES[id]?.strain==="human")&&!(V2C.rooms[raid.node]?.enemies||[]).some(e=>!e.human);
}
