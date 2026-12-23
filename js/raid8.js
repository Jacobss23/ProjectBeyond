// 1.106.8 — wnętrza, widoczność i interakcje rajdu 2D
const R8={t:0,aim:false,zoom:1,lamp:false,smoke:[],blood:[],fx:0.8,ambient:0.45,heat:0,run:0,breath:0,shock:0,rush:0};
for(const k of ['fx','ambient']) try {const v=localStorage.getItem('raid8_'+k);if(v!==null && +v>=0 && +v<=1)R8[k]=+v;}catch{}
function chooseMed20(bag,missing,effects,mult){
 const bleeding=["mocne_krwawienie","krwawienie"].filter(k=>effects.some(e=>e.effId===k));
 const candidates=bag.items.filter(i=>ITEMS[i.id]?.type==="consumable");
 for(const k of bleeding){
  const stops=candidates.filter(i=>ITEMS[i.id].cures?.includes(k));
  if(stops.length)return stops.sort((a,b)=>ITEMS[a.id].value-ITEMS[b.id].value)[0];
 }
 if(bleeding.length&&!save.globalBuffs?.bleedStop){
  const stim=candidates.find(i=>ITEMS[i.id].buff==="bleedStop");if(stim)return stim;
 }
 if(missing<=0)return null;
 const hp=i=>Math.ceil(ITEMS[i.id].heal*mult);
 return candidates.filter(i=>hp(i)>0).sort((a,b)=>Math.min(missing,hp(b))-Math.min(missing,hp(a))||hp(a)-hp(b))[0];
}
function quickHeal20(){
 if(raid.over||raid.repairing||raidPaused||raid.terminal||qteActive||csRunning||raid.stealthMode||R8.med)return;
 if(V2L.open||V2L.search){V2L.search=null;v2lClose()}
 const effects=getActiveBodyEffects(save), missing=raidMaxHp()-raid.hp;
 const inst=chooseMed20(raid.bag,missing,effects,playerStats(save).healMult);
 if(!inst)return r8Notice(missing<=0&&!effects.some(e=>/krwawienie/.test(e.effId))?"Pełne zdrowie":"Brak odpowiedniego środka w plecaku");
 if(!is2DActive())return useInst(inst);
 R8.med={inst,left:1.65};
}
function r8Notice(text){R8.note=text;R8.until=R8.t+3;log(text,"tip");}
window.addEventListener('keydown',e=>{
 if(e.repeat||!['KeyC','KeyF','KeyZ','KeyH','KeyB'].includes(e.code)||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||typeof raid==='undefined'||(!is2DActive()&&e.code!=="KeyH")||csRunning||raidPaused||raid.terminal||qteActive)return;
 if(e.code==='KeyB')R8.keys20=!R8.keys20;
 if(e.code==='KeyH'){if(e.shiftKey&&is2DActive())r10Help();else quickHeal20()}
 if(e.code==='KeyC')R8.aim=true;
 if(e.code==='KeyZ')R8.med=null;
 if(e.code==='KeyF'){R8.lamp=!R8.lamp;r8Notice('Latarka '+(R8.lamp?'włączona':'wyłączona')+'  ·  F');gunSound(890,.055,.05,V2D.x,3600);}
},true);
window.addEventListener('keyup',e=>{if(e.code==='KeyC')R8.aim=false;});
window.addEventListener('blur',()=>R8.aim=false);

function r8Large(n){return n && !n.extract && !n.enemy?.boss && /handlow|szpital|hangar|laborator|magazyn|hala |osiedle|koszar|sortown|stołów|targow|dworzec|fabryk|szklarn/i.test(n.name);}
function r8Plan(id,node,W,H,out,key,rnd){
 if(!node||node===MAPS.test_arena.nodes[id]||MAPS.tutorial.nodes[id]===node||node.enemy?.boss||/boss|arena/i.test(node.name)||typeof ENEMIES!=="undefined"&&ENEMIES[node.enemy?.id]?.boss)return out;
 const market=key==='market';
 const styles={
 market:['KIOSK • 07','lada','regał','stoisko'],medical:['TRIAŻ','stół operacyjny','szafka','łóżko'],server:['DATA / IO','konsola','szafa serwerowa','terminal'],garden:['HYDRO','koryto hydroponiczne','roślina','zbiornik wody'],lab:['BIO LAB','stół','lodówka','konsola'],chapel:['KRYPTA','ławka','świecznik','ołtarz'],kitchen:['KANTYNA','lada','lodówka','kuchenka'],security:['OCHRONA','biurko','stojak na broń','skrzynka amunicji'],office:['ARCHIWUM','biurko','kabinet na dokumenty','terminal'],home:['KWATERA','kanapa','łóżko','szafka'],storage:['CARGO','kontener','skrzynia','beczka'],ice:['KRIO','lodowy blok','kriosłup','kriokapsuła'],industrial:['SERWIS','stół','szafka narzędziowa','generator']};
 const open=raidMapKey()==="titan_mines"&&/szyb|grota|krypta/i.test(node.name)||/pustyn|wydm|dolin|lądowisk|pole lod|wąwóz|kanion|krater|równin|jezior/i.test(node.name);
 const count=market?4:open&&raidMapKey()==="titan_mines"?0:W>=1400&&W!==1512?2+Math.floor(rnd()*2):open?0:1;
 const areas=[], built=[];
 const order=rnd()<.5?[0,3,1,2]:[1,2,0,3];
 for(let i=0;i<count;i++){
   const q=order[i],bottom=q>=2,right=q%2;
   const w=Math.min(Math.floor(W*.35),market?420:270+Math.floor(rnd()*116));
   const h=Math.min(Math.floor(H*.34),market?280:200+Math.floor(rnd()*70));
   const x=right?W-w-66:66,y=bottom?H-h-50:50;
   if(shape43(id,node).some(([a,b,u,v])=>r8Overlap({x,y,w,h},{x:a*W,y:b*H,w:u*W,h:v*H},20)))continue;
   const [label,a,b,d]=market?[styles.market,['MED / 02','lada','szafka','stojak kroplówki'],['ARM / 09','lada','stojak na broń','skrzynka amunicji'],['BAR • 24','lada','kuchenka','lodówka']][i]:styles[key]||styles.industrial;
   const tint=/MED|TRIAŻ|BIO/.test(label)?'#5eead4':/ARM|OCHRONA/.test(label)?'#fbbf24':market?'#fda4af':'#7dd3fc';
   areas.push({x,y,w,h,tint,label});
   function put(type,u,v,ww,hh,extra={}){
     built.push({type,x:x+u,y:y+(bottom?h-v-hh:v),w:ww,h:hh,side:bottom?2:0,...extra});
   }
   const wall=(u,v,ww,hh)=>put('ściana',u,v,ww,hh,{wall:true,tint});
   wall(0,0,w,14);
   // Wnęka, przelotowy pawilon lub sklep z jedną witryną.
   const through=market?i===3:(w>295&&rnd()<.48);
   wall(0,14,14,through&&right?56:h-14);
   wall(w-14,14,14,through&&!right?56:h-14);
   if(through)wall(right?0:w-14,h-42,14,42);
   const gap=right?54:w-154;
   wall(14,h-14,gap-14,14);wall(gap+100,h-14,w-gap-114,14);
   if(!through&&i===0&&regular23(id)&&node.loot){
     const rolls=raid.seals28??={};
     if((rolls[id]??=Math.random()<.14?"sealed":"none")==="sealed"){
       put("ściana",gap,h-14,100,14,{wall:true,tint:"#ffd584",bottom,seal28:true,zone:{x,y,w,h}});
     }
   }
   put(b,32,24,76,31);put(d,w-100,24,62,38);
   put(a,right?w-116:32,h-85,84,28,{wood:market||key==='chapel'||key==='home'});
   if(market && i===0){
     put('gablota',36,94,62,34);put('stoisko',w-92,116,58,39);
   }
   if(h>235)put('skrzynia',w/2-26,33,40,36);
   built.push({type:'posadzka',decal:true,x,y,w,h,label,tint,bottom,gap});
 }
 // Aleja z dwiema wyspami sprzedaży i przejściem pośrodku.
 if(node.name==="Aleja Handlowa"){
   for(const cx of [W/2-350,W/2+350]){
     const y=Math.floor(H/2)-130;
     built.push({x:cx-82,y,w:164,h:32,type:"lada",side:0,wood:true},
       {x:cx-82,y:y+32,w:36,h:48,type:"stoisko",side:1},
       {x:cx+43,y:y+46,w:38,h:32,type:"skrzynia",side:0},
       {x:cx-34,y:y+210,w:72,h:38,type:"koryto hydroponiczne",side:2});
     areas.push({x:cx-90,y,w:180,h:250});
   }
 }
 // Wyspy wyposażenia, wolne osie przejść i wejścia do wnętrz
 for(let j=0;j<(W>1400&&W!==1512?7:3);j++){
   const x=Math.floor(W*(.22+rnd()*.56)),y=Math.floor(H*(.18+rnd()*.64));
   const o={x,y,w:70,h:34,type:(styles[key]||styles.industrial)[1+j%3],side:0};
   if(Math.abs(x+35-W/2)<95||Math.abs(y+17-H/2)<75||[...areas,...out,...built].some(r=>r8Overlap(r,o,48)))continue;
   built.push(o);
 }
 return out.filter(o=>!areas.some(r=>r8Overlap(r,o,42))&&!r8Overlap(o,{x:W/2-26,y:H/2-26,w:52,h:52},12)).concat(built);
}
function r8Overlap(a,b,m){return a.x<b.x+b.w+m&&b.x<a.x+a.w+m&&a.y<b.y+b.h+m&&b.y<a.y+a.h+m;}
function r8Object(c,o){
 const {x,y,w,h,tint}=o;c.save();
 if(o.wall){
 c.fillStyle='#070e18';c.fillRect(x,y,w,h+4);c.fillStyle='#334155';c.fillRect(x+1,y+1,w-2,h-2);
 c.fillStyle='#64748b';c.fillRect(x+1,y+1,w-2,2);
 for(let i=4;i<Math.max(w,h)-3;i+=32){c.fillStyle='#101b2c';c.fillRect(x+(w>h?i:1),y+(h>w?i:1),w>h?2:w-2,h>w?2:h-2);}
 c.fillStyle=tint;c.fillRect(x+3,y+4,Math.min(w-6,16),2);
 }else{
 c.fillStyle='#101e2c';c.fillRect(x,y,w,h);
 c.strokeStyle=tint+'44';c.strokeRect(x+18,y+18,w-36,h-36);
 for(let i=32;i<w-14;i+=32){c.fillStyle='#ffffff08';c.fillRect(x+i,y,1,h);}
 const yy=o.bottom?y:y+h;
 c.fillStyle=tint;c.fillRect(x+o.gap,yy-2,100,4);c.shadowBlur=8;c.shadowColor=tint;
 c.font='bold 11px monospace';c.textAlign='center';c.fillText(o.label,x+o.gap+50,yy+(o.bottom?-10:16));
 }
 c.restore();
}
// Przecięcie promienia z prostokątem. Wspólny test dla światła, celowania i AI.
function r8Ray(x,y,dx,dy,limit,pad=0,skip=null){
 const ix=1/(dx||1e-9),iy=1/(dy||1e-9);
 for(const o of V2D.obs){
   if(o===skip)continue;
   const l=(o.x-pad-x)*ix,r=(o.x+o.w+pad-x)*ix,t=(o.y-pad-y)*iy,b=(o.y+o.h+pad-y)*iy;
   const a=Math.max(0,Math.min(l,r),Math.min(t,b));
   if(a<limit&&Math.min(Math.max(l,r),Math.max(t,b))>=a)limit=a;
 }
 return limit;
}
function r8Clear(x,y,u=V2D.x,v=V2D.y,pad=0,skip=null){return r8Ray(x,y,u-x,v-y,1,pad,skip)>=1;}
function r8Enter(){
 if(R8.node)gunSound(138,.4,.09,V2D.x,2350);
 Object.assign(R8,{node:raid.node,field:null,med:null,smoke:[],blood:[],heat:0,flash:0,lights:[],black:0,fail:!raid.testMode&&!MAP.tutorial&&Math.random()<.16?3+Math.random()*8:Infinity});
 V2FX.casings=[];
 R8.kind=v2dFloorKind(MAP.nodes[raid.node].name);
 R8.tint=({medical:'70,235,203',market:'255,141,111',ice:'102,204,255',earth:'255,176,84',garden:'124,243,141',stone:'196,141,255'})[R8.kind]||(/mines|factory/.test(raidMapKey())?'255,162,70':'111,190,255');
 for(let x=150;x<V2D.RW;x+=360)for(let y=95;y<V2D.RH;y+=300)R8.lights.push({x,y});
}
function r8Glow(c,x,y,r,color,k){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba('+color+','+k+')');g.addColorStop(1,'rgba('+color+',0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function r8Light(c){
 const {x,y,camX:X,camY:Y,W,H}=V2D,t=R8.t;
 c.save();
 const beamAngle=Math.atan2(V2D.face.y,V2D.face.x);
 const darkness=new Path2D();darkness.rect(X,Y,W,H);
 if(R8.lamp){
   darkness.moveTo(x,y);darkness.arc(x,y,515,beamAngle-.43,beamAngle+.43);darkness.closePath();
 }
 c.fillStyle=R8.black>0?'rgba(0,3,9,.89)':'rgba(1,6,12,.16)';c.fill(darkness,'evenodd');
 c.globalCompositeOperation='lighter';
 R8.lights.forEach((l,i)=>{
 if(Math.abs(l.x-X-W/2)>W/2+190||Math.abs(l.y-Y-H/2)>H/2+190)return;
 const fault=i%3===0&&Math.sin(t*2+i)>.75;
 const power=fault?.06+.05*Math.sin(t*33):.15;
 if(R8.black<=0)r8Glow(c,l.x,l.y,184,R8.tint,power);
 c.fillStyle=R8.black>0?'#802111':fault?'#a16a38':'#8faeb8';c.fillRect(l.x-9,l.y,18,2);
 if(fault)for(let j=0;j<5;j++){const f=(t*2+j*.21)%1;c.fillStyle='#ffba55';c.fillRect(l.x+Math.sin(j*9)*f*27,l.y+40*f*f,1,3);}
 });
 for(let i=1;i<=50;i++){c.fillStyle='#cea66a44';c.fillRect(X+(i*137+t*8)%W,Y+(i*73+Math.sin(t+i)*7+H)%H,1.3,1.3);}
 c.restore();
 // Cienie także wewnątrz stożka i z bliska
 // Tylne krawędzie wyznaczają początek cienia. Wspólne uzwojenie daje sumę bez przyciemniania przecięć.
 const shadow=new Path2D();
 function cast(a,b,d,e){
   const f=1+2*Math.hypot(W,H)/Math.max(.1, a===d?Math.abs(a-x):Math.abs(b-y));
   shadow.moveTo(a,b);shadow.lineTo(d,e);
   shadow.lineTo(x+(d-x)*f,y+(e-y)*f);shadow.lineTo(x+(a-x)*f,y+(b-y)*f);shadow.closePath();
 }
 for(const o of V2D.obs){
   const l=o.x,u=o.y,r=l+o.w,b=u+o.h;
   if(l>X+W||r<X||u>Y+H||b<Y)continue;
   if(y>u)cast(l,u,r,u);
   if(x<r)cast(r,u,r,b);
   if(y<b)cast(r,b,l,b);
   if(x>l)cast(l,b,l,u);
 }
 c.fillStyle='rgba(0,3,9,.92)';c.fill(shadow);
 if(!R8.lamp&&!R8.flash)return;
 const visible=new Path2D();
 // Krawędzie cienia biegną przez rzeczywiste narożniki, niezależnie od kąta kamery.
 const angles=[];
 const radius=Math.hypot(W,H)+24;
 function corner(u,v){
   const a=Math.atan2(v-y,u-x);
   angles.push(a-1e-6,a,a+1e-6);
 }
 for(const o of V2D.obs){
   if(o.x>X+W+16||o.x+o.w<X-16||o.y>Y+H+16||o.y+o.h<Y-16)continue;
   corner(o.x,o.y);corner(o.x+o.w,o.y);corner(o.x,o.y+o.h);corner(o.x+o.w,o.y+o.h);
 }
 // Stałe kierunki domykają wielokąt również przy całkowicie pustym pokoju.
 for(let i=-16;i<16;i++)angles.push(i*Math.PI/16);
 angles.sort((a,b)=>a-b);
 for(const a of angles){
   const u=Math.cos(a),v=Math.sin(a),distance=r8Ray(x,y,u,v,radius);
   visible.lineTo(x+distance*u,y+distance*v);
 }
 visible.closePath();
 c.save();c.clip(visible);
 c.globalCompositeOperation='lighter';
 if(R8.flash>0)r8Glow(c,x,y,310,'255,193,101',R8.flash*3);
 if(R8.lamp){
 const a=Math.atan2(V2D.face.y,V2D.face.x);
 c.beginPath();c.moveTo(x,y);c.arc(x,y,540,a-.43,a+.43);c.closePath();c.clip();
 r8Glow(c,x,y,540,'251,245,204',.37);
 }
 c.restore();
}

// Pole odległości od gracza, wspólne dla przeciwników za przeszkodami
function r8Route(en,speed){
 const S=20,N=Math.ceil(V2D.RW/S),M=Math.ceil(V2D.RH/S);
 const idx=(x,y)=>Math.round(x/S)+Math.round(y/S)*N;
 const root=idx(V2D.x,V2D.y);
 if(R8.root!==root||R8.map!==raid.node||!R8.field){
   const f=new Int32Array(N*M).fill(-1),q=[root];f[root]=0;
   for(let i=0;i<q.length;i++)for(const j of [q[i]+1,q[i]-1,q[i]+N,q[i]-N]){
    if(f[j]!==-1)continue;
    const x=(j%N)*S,y=Math.floor(j/N)*S;
    if(x<14||y<14||x>V2D.RW-14||y>V2D.RH-14||v2cBlocked(x,y,14)){f[j]=-2;continue;}
    f[j]=f[q[i]]+1;q.push(j);
   }
   Object.assign(R8,{field:f,root,map:raid.node});
 }
 let best=Infinity,move=[0,0];
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const k=idx(en.x,en.y)+i+j*N,d=R8.field[k];
   if(!(d>=0))continue;
   const x=(k%N)*S,y=Math.floor(k/N)*S,len=Math.hypot(x-en.x,y-en.y);
   if(len<4||d+len/30>=best||!r8Clear(en.x,en.y,x,y,12))continue;
   best=d+len/30;move=[(x-en.x)*speed/len,(y-en.y)*speed/len];
 }
 return move;
}
function r8Cover(en){
 let score=245,goal=null;
 for(const o of V2D.obs){
 const cx=o.x+o.w/2,cy=o.y+o.h/2;
 for(const vertical of [true,false]){
 const x=vertical?cx+Math.sign(cx-V2D.x)*(o.w/2+21):cx;
 const y=vertical?cy:cy+Math.sign(cy-V2D.y)*(o.h/2+21);
 const dist=Math.hypot(x-en.x,y-en.y);
 if(dist>=score||v2cBlocked(x,y)||r8Clear(x,y)||!r8Clear(en.x,en.y,x,y,13))continue;
 for(const side of [-1,1]){
 const u=vertical?x:x+side*(o.w/2+30),v=vertical?y+side*(o.h/2+30):y;
 if([x,u].some(a=>a<20||a>V2D.RW-20)||[y,v].some(a=>a<20||a>V2D.RH-20)||!r8Clear(x,y,u,v,13)||!r8Clear(u,v))continue;
 score=dist;goal={x,y,u,v,until:R8.t+5};break;
 }
 }
 }
 return goal;
}
function r8Move(en,mx,my,ux,uy){
 if(en.boss||en.dummy||en.phantom)return [mx,my];
 if(fauna28.has(en.id)&&en.hp<en.maxHp*.27 && !en.fled){en.fled=true;en.fleeTo=R8.t+1.6;}
 if(en.fleeTo>R8.t)return [-ux*97,-uy*97];
 if(en.behaviour==='shooter'){
 if(en.pressure>R8.t && !(en.seek>R8.t)){en.seek=R8.t+5;en.cover=r8Cover(en);}
 const p=en.cover;
 if(p&&R8.t<p.until){
 const peek=en.cool<.45||en.shotsLeft>0;
 const dx=(peek?p.u:p.x)-en.x,dy=(peek?p.v:p.y)-en.y,d=Math.hypot(dx,dy);
 return d<4?[0,0]:[dx*105/d,dy*105/d];
 }
 }
 if(!r8Clear(en.x,en.y)&&(en.behaviour==="shooter"||Math.hypot(mx,my)>1))return r8Route(en,Math.max(58,Math.hypot(mx,my)));
 return [mx,my];
}
function r8Impact(b,o,dt){
 const wood=o.wood||/ławka|przewrócony stół|pulpit|krzesło/.test(o.type);
 const metal=!o.wall&&!wood&&!/roślina|drzewko|lodow/.test(o.type);
 fxSpark(b.x,b.y,wood?'#bf8954':metal?'#ffcb64':'#9baec3',metal?8:4);
 if(!(R8.impact>R8.t)){gunSound(wood?150:metal?1230:245,.12,.038,b.x,metal?4800:940);R8.impact=R8.t+.05;}
 if(b.smoke||b.tiny||b.boss||b.plasma)return false;
 const glass=/gablota|szkło|witryna|okno|szyba/i.test(o.type);
 const sheet=metal&&/szafka|lada|regał|metal|blach/i.test(o.type);
 if(!o.wall&&(glass||wood||sheet)&&!b.pass&&Math.min(o.w,o.h)<=(glass?48:wood?36:24)){
 const depth=Math.min(o.w/Math.max(.001,Math.abs(b.vx)),o.h/Math.max(.001,Math.abs(b.vy)))*Math.hypot(b.vx,b.vy);
 if(depth<=(glass?66:wood?48:32)){b.pass=o;b.dmg=Math.max(1,Math.round(b.dmg*(glass?.82:wood?.58:.42)));return true;}
 }
 if(metal&&!b.bounce&&Math.random()<.08){
 b.x-=b.vx*dt;b.y-=b.vy*dt;
 if(b.x<=o.x||b.x>=o.x+o.w)b.vx*=-1;else b.vy*=-1;
 b.bounce=true;b.dmg=Math.max(1,Math.round(b.dmg*.55));return true;
 }
 return false;
}
function r8Fire(aim,kick){
 R8.med=null;R8.flash=.135;R8.heat=Math.min(8,R8.heat+1);
 if(kick>=1.6)gunSound(81,.44,.22,V2D.x,440);
 R8.smoke.push({x:V2D.x+aim.x*26,y:V2D.y+aim.y*26,a:Math.atan2(aim.y,aim.x),t:0,hot:R8.heat>2});
 if(large29()){hear29(kick>=1.6?860:650);return;}
 for(const en of v2cRoomEnemies())if(en.alive&&Math.hypot(en.x-V2D.x,en.y-V2D.y)<600){
 en.aware=true;en.pressure=R8.t+2;
 }
}
function r8Trauma(n){
 R8.med=null;
 if(n<raidMaxHp()*.18)return;
 R8.shock=.55;R8.rush=4;
 gunSound(2600,.48,.034,V2D.x);r8Notice('OGŁUSZENIE  ·  Adrenalina 4 s');
}
function r8Arms(){return R8.rush>0?1:1+.27*['left_arm','right_arm'].filter(k=>save.body?.[k]?.status?.length||save.body?.[k]?.hp<45).length;}
function r8Gain(box){
 for(const [key,label] of [['fx','Efekty'],['ambient','Otoczenie']]){
 const row=document.createElement('label'),slider=document.createElement('input');
 row.textContent=label+'  ';slider.type='range';slider.min=0;slider.max=100;slider.value=100*R8[key];
 slider.oninput=()=>{R8[key]=+slider.value/100;try{localStorage.setItem('raid8_'+key,R8[key]);}catch{}};
 row.append(slider);box.append(row);
 }
 const hint=document.createElement('small');hint.textContent='C • skupienie   F • latarka   Z • przerwij leczenie';box.append(hint);
}
function r8Step(x,y,vol){
 const [hz,f]=({earth:[68,520],garden:[79,760],stone:[110,1240],medical:[128,1500],wood:[100,910],market:[120,1450]})[R8.kind]||[214,2700];
 gunSound(hz,.14,vol,x,f);
}
function r8Tick(dt){
 if(!dt)return;
 R8.t+=dt;r10Tick(dt);tick28(dt);
 for(const k of ['flash','rush','shock','black'])R8[k]=Math.max(0,(R8[k]||0)-dt);
 R8.heat=Math.max(0,R8.heat-dt*3);
 R8.smoke=R8.smoke.filter(p=>(p.t+=dt)<.95);
 if((R8.fail-=dt)<=0){R8.black=14;R8.fail=Infinity;r8Notice('AWARIA ZASILANIA  ·  F — latarka');gunSound(94,.45,.16,V2D.x,500);}
 const old=R8.zoom;
 R8.zoom+=((R8.aim?(raidMods().sight==="scope"&&getActiveWeaponObject()?.ammo?1.3:1.15):1)+.09*R10.focus-old)*(1-Math.exp(-14*dt));
 if(Math.abs(R8.zoom-1)<.0001)R8.zoom=1;
 if(old!==R8.zoom){
 V2D.W=847/R8.zoom;V2D.H=494/R8.zoom;
 if(V2C.mouse){V2C.mouse.x*=old/R8.zoom;V2C.mouse.y*=old/R8.zoom;}
 }
 const speed=Math.hypot(V2D.vx,V2D.vy);
 if(speed>145){R8.run+=dt;if(R8.run>3)R8.breath=3;}
 else {R8.run=0;R8.breath=Math.max(0,R8.breath-dt);}
 if(R8.med){
 const m=R8.med;
 if(V2C.held||V2C.mHeld||V2C.queued||!raid.bag.items.includes(m.inst))R8.med=null;
 else if((m.left-=dt)<=0){R8.med=null;useInst(m.inst,true);}
 }
 if(raidEventKind()==='storm'&&v2dStormLevel()>.25)V2FX.shake=Math.max(V2FX.shake,1.3*v2dStormLevel());
 if(!(R8.next>R8.t)){
 R8.next=R8.t+.36;
 if(R8.breath>0&&!R8.run)gunSound(73,.41,.035,V2D.x,620);
 if(raid.hp<raidMaxHp()*.3)gunSound(85,.24,.13,V2D.x,120);
 if(speed>25&&getActiveBodyEffects(save).some(e=>/krwawienie/.test(e.effId))){
 R8.blood.push({x:V2D.x,y:V2D.y});if(R8.blood.length>40)R8.blood.shift();
 }
 for(const en of v2cRoomEnemies()){
 if(!en.alive||en.dummy)continue;
 const d=Math.hypot(en.x-V2D.x,en.y-V2D.y);
 if(d<520){
 const clear=r8Clear(en.x,en.y),v=.05*(1-d/530)*(clear?1:.32);
 if(Math.hypot(en.x-en.lastX,en.y-en.lastY)>4){
 if(clear)r8Step(en.x,en.y,v);else gunSound(100,.22,v,en.x,350);
 }
 if(!en.human&&Math.random()<.09)gunSound(/brute/.test(en.id)?70:/runner/.test(en.id)?365:160,.45,v,en.x,clear?950:280);
 }
 en.lastX=en.x;en.lastY=en.y;
 }
 }
 if(!(R8.hum>R8.t)){
 R8.hum=R8.t+.42;
 if(!R8.black)gunSound(75,.49,.024,V2D.x,270,true);
 if(Math.random()<.14)gunSound(116,.46,.027,V2D.x-160,580,true);
 if(Math.random()<.04){
 const x=V2D.x+(Math.random()-.5)*600;
 if(Math.random()<.5)gunSound(110,.48,.052,x,1100,true);
 else {gunSound(590,.47,.032,x,1900,true);gunSound(880,.41,.018,x,850,true);}
 }
 }
}
function r8Corpse(en){
 const store=(raid.v2dLoot??={})[raid.node]??={};
 const o={x:Math.round(en.x)-14,y:Math.round(en.y)-8,w:28,h:16,type:'Ciało',corpse:true};
 while(store[v2lKey(o)])o.x++;
 store[v2lKey(o)]={o,cont:newContainer(8,2,true),looted:false};
 return store[v2lKey(o)].cont;
}
function r8Targets(){
 const bodies=Object.values(v2lStore(raid.node)||{}).filter(e=>e.o.corpse||e.o.drop).map(e=>e.o);
 return V2D.obs.concat(bodies);
}
function r8Bonus(store,cands){
 if(!cands.length||MAP.tutorial||raid.testMode)return;
 const cache=v2lPerceptionLevel()>=9&&Math.random()<.05;
 if(!cache&&Math.random()>.09)return;
 const o=v2lPickOne(cands.filter(o=>!store[v2lKey(o)]));if(!o)return;
 const e=store[v2lKey(o)]={o,cont:newContainer(8,2,true),hidden:cache,locked:!cache,bonus:true};
 for(const r of rollHiddenContainerLoot()){
 addToContainer(e.cont,r.id,r.qty,{found:true});
 raid.found[r.id]=(raid.found[r.id]||0)+r.qty;
 }
}
function r8Search(e,near){
 if(R8.med)R8.med=null;
 if(e.locked&&!countItem(raid.bag,'lockpick_set')){if(!e.alarm28)alarm28(e);else r8Notice('Sejf • potrzebujesz zestawu wytrychów');return;}
 if(e.looted)return v2lOpen(near.key);
 if(large29())hear29(e.locked?310:175);
 lootPanel19(e,true);
 const skill=Math.min(15,save.skills?.przeszukiwanie?.level||0);
 const step=(.51-skill*.019),delay=(e.locked?1.8:0)+step;
 V2L.search={key:near.key,o:near.o,node:raid.node,elapsed:0,delay,step,duration:delay+step*e.cont.items.length,seen:0};
 gunSound(150,.3,.06,V2D.x,2200);
}
function r8Reveal(s,dt){
 const e=v2lStore(s.node)?.[s.key];
 if(!e){V2L.search=null;return;}
 s.elapsed+=dt;
 V2L.win.querySelector("progress").value=s.elapsed/s.duration;
 if(s.elapsed>=s.delay+s.seen*s.step&&s.seen<e.cont.items.length){
 const item=ITEMS[e.cont.items[s.seen++].id];
 V2L.win.querySelector(".v2l-grid").children[s.seen-1]?.classList.remove("covered19");
 V2L.win.querySelector(".v2l-hint").textContent=s.seen+"/"+e.cont.items.length+" · "+item.name;
 const rare=item?.value>=800;
 gunSound(rare?1760:320,rare?.36:.12,.065,V2D.x,rare?0:2800);
 }
 if(s.elapsed>=s.duration){
 V2L.search=null;
 if(e.locked&&!countItem(raid.bag,'lockpick_set'))return;
 e.locked=false;v2lOpen(s.key);
 }
}
function r8Floor(c){
 r10World(c);
 c.save();
 for(const p of R8.blood){c.fillStyle='#871b22';c.fillRect(p.x,p.y,4,3);}
 for(const e of Object.values(v2lStore(raid.node)||{})){
 const o=e.o,x=o.x+o.w/2,y=o.y+o.h/2;
 if(o.drop){r10Crate(c,x,y,e.cont.items.length);}else if(o.corpse){
 
 c.fillStyle='#690f1dbb';c.beginPath();c.ellipse(x,y,21,11,.4,0,Math.PI*2);c.fill();
 c.fillStyle='#35404b';c.fillRect(x-9,y-6,17,12);c.fillStyle='#9c8873';c.fillRect(x+8,y-4,7,8);
 c.fillStyle='#19242c';for(const a of [-6,2])c.fillRect(x-17,y+a,10,4);
 }
 if(!e.cont.items.length)continue;
 if(o.corpse||o.drop){
  c.save();c.translate(x,y-23+2*Math.sin(R8.t*3));c.lineWidth=2.5;
  c.strokeStyle="#ffe498";c.shadowColor="#ffba45";c.shadowBlur=8;
  c.beginPath();c.moveTo(-6,-5);c.lineTo(0,0);c.lineTo(6,-5);c.stroke();c.restore();
 }
 const items=e.cont.items;
 const goal=items.some(i=>ITEMS[i.id]?.quest);
 const medical=items.some(i=>{const it=ITEMS[i.id];return it?.heal||it?.cures||it?.buff==='bleedStop'});
 const arms=items.some(i=>['weapon','ammo','armor','helmet'].includes(ITEMS[i.id]?.type));
 const gold=e.locked||e.hidden||o.drop||items.some(i=>ITEMS[i.id]?.rarity==='rare'||ITEMS[i.id]?.value>=800);
 let color=gold?'#ffd35b':medical?'#58ef9c':arms?'#ff6469':'#eff8ff';
 if(goal){
  color=c.createLinearGradient(o.x,o.y,o.x+o.w,o.y+o.h);
  color.addColorStop(0,'#ff70ce');color.addColorStop(.45,'#ff70ce');color.addColorStop(.55,'#56bbff');color.addColorStop(1,'#56bbff');
 }
 c.strokeStyle=color;c.lineWidth=goal?2.8:1.75;
 c.strokeRect(o.x-1,o.y-1,o.w+2,o.h+2);
 }
 const g=raid.ground?.[raid.node];
 if(g?.items)g.items.forEach((item,i)=>{
 const x0=item.gx??V2D.RW/2,y0=item.gy??(V2D.RH/2+(hub43(MAP.nodes[raid.node])?195:0));
 const x=x0+(x0>V2D.RW/2?-1:1)*(i%4)*32,y=y0+(y0>V2D.RH/2?-1:1)*Math.floor(i/4)*36;
 const color=ITEMS[item.id]?.quest?"#ff92eb":ITEMS[item.id]?.heal?"#67ffc5":"#ffe195";
 c.save();c.translate(x,y);
 const pulse=Math.sin(R8.t*3+i);
 c.shadowBlur=10+3*pulse;c.shadowColor=color;c.fillStyle="#07101e";c.strokeStyle=color;c.lineWidth=1.8;
 c.beginPath();c.roundRect(-13,-13,26,26,6);c.fill();c.stroke();
 c.beginPath();c.moveTo(-5,-23+2*pulse);c.lineTo(0,-18+2*pulse);c.lineTo(5,-23+2*pulse);c.stroke();c.restore();
 c.fillStyle='#152338';c.fillRect(x-9,y-9,19,19);
 c.fillStyle='#ffc45d';const it=ITEMS[item.id];
 if(it?.heal){c.fillStyle='#4adeaa';c.fillRect(x-2,y-6,4,12);c.fillRect(x-6,y-2,12,4);}
 else if(it?.type==='weapon'){c.fillRect(x-7,y-3,15,3);c.fillRect(x-4,y,3,5);}
 else if(it?.type==='ammo'){for(let j=-4;j<=4;j+=4)c.fillRect(x+j,y-4,2,9);}
 else{c.strokeStyle='#ffcb75';c.strokeRect(x-5,y-5,10,10);c.fillRect(x-5,y-2,10,2);}
 });
 c.restore();
}
function r8Hud(c,W,H){
 hud28(c,W,H);
 r10Hud(c,W,H);
 c.save();c.textAlign='center';c.font='bold 12px monospace';
 if(R8.shock>0){c.fillStyle='rgba(200,225,230,'+R8.shock*.54+')';c.fillRect(0,0,W,H);}
 if(raid.hp<raidMaxHp()*.3||V2L.search||V2L.open){
 const search=V2L.search||V2L.open;
 const g=c.createRadialGradient(V2D.x-V2D.camX,V2D.y-V2D.camY,55,V2D.x-V2D.camX,V2D.y-V2D.camY,search?235:W*.56);
 g.addColorStop(0,'transparent');g.addColorStop(1,search?'rgba(0,4,10,.89)':'rgba(145,4,17,'+(.45+.19*Math.sin(R8.t*9))+')');c.fillStyle=g;c.fillRect(0,0,W,H);
 }
 function band(text,y,k){
 c.fillStyle='#05101eee';c.fillRect(W/2-160,y,320,28);c.fillStyle='#9cf8df';c.fillText(text,W/2,y+18);if(k)c.fillRect(W/2-160,y+26,320*k,2);
 }
 if(R8.until>R8.t)band(R8.note,36);
 if(R8.med){
 const k=1-R8.med.left/1.65;
 band(ITEMS[R8.med.inst.id].name+' · Z anuluje',H-94,k);
 c.save();c.translate(V2D.x-V2D.camX,V2D.y-V2D.camY-25);c.rotate(Math.sin(12*k)*.24);
 c.fillStyle='#e2e8f0';c.fillRect(-10,-5,20,10);c.fillStyle='#dc2626';c.fillRect(-1,-4,2,8);c.fillRect(-4,-1,8,2);c.restore();
 }
 c.restore();
}
function r8Smoke(c){
 c.save();
 for(const p of R8.smoke){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(p.t<.24)for(let i=0;i<3;i++){c.strokeStyle='rgba(255,215,145,'+(.24-p.t)+')';c.beginPath();c.moveTo(i*6,-5);c.quadraticCurveTo(i*6+Math.sin(p.t*45)*5,0,i*6,5);c.stroke();}
 c.restore();
 if(p.hot)r8Glow(c,p.x+Math.sin(5*p.t)*8,p.y-32*p.t,5+20*p.t,'184,197,208',.28*(1-p.t));
 }
 c.restore();
}
