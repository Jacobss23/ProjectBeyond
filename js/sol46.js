// Wystrój Sol. Warstwa statyczna powstaje raz, przed meblami i maską widzenia.
const Sol46=(()=>{
 const maps={
 vega:["WEGA 7","#35404b","#92a6b1","#ff776b","dock hall maint vault_vega medbay crew lab cell_a cell_b cell_c exp reactor airlock pod seg_v1 seg_v2 seg_v3","cargo decon pipe safe bed barracks sample capsule surgery desk breach fuel pod lift bunk tools radar"],
 vega_iv_glacier:["CH₄ / IV","#1f394b","#6398ad","#a0f4ff","lock_air ice_field pump_hall reactor exit seg_g1 seg_g2 seg_g3","cold glacier pump fuel lift iceStore heater pump"],
 tau_e_factory:["HELIX","#422e29","#956247","#ffab4a","landing assembly yard furnace vault_helix storage control exit seg_f1 seg_f2 seg_f3","pad belt cargo plasma desk storage radar lift paint wire kitchen"],
 tau_e_colony:["ECRU","#392e30","#957455","#ffe0a2","pad houses silo chapel bunker wpn store dorm hall laundry watch radio vault escape seg_c1 seg_c2 seg_c3","pad bunk grain chapel desk rifle ammo barracks assembly wash radar wave safe cargo kitchen heavy tape"],
 tau_f_bastion:["BASTION","#202c40","#526692","#94baff","gate_pad turrets ridge core vault exit seg_b1 seg_b2 seg_b3","pad turret crystal battery rack pipe radar crystal coolant"],
 tutorial:["MARS","#46312c","#a25838","#ffaa65","ship dunes wreck ravine depot seg_t1 seg_t2 seg_t3","engine stone probe basalt cargo bunk pipe tools"],
 ziemia_clinic:["GENÈVE","#293b40","#618184","#81edcf","clinic_entry ward_a pharmacy quarantine_ward isolation_lab morgue clinic_exit","decon bed drugs bed sample cold lift"],
 titan_dome:["EREB","#242736","#575273","#f59867","airlock_a concourse vent_tunnel vault_dome apartments subway hospital quarantine_lab hydro_park reactor_core evac_pad seg_d1 seg_d2 seg_d3","decon kiosk pipe safe bunk train bed sample fern fuel pad wash pipe desk"],
 titan_archive:["ARCH","#152d33","#375456","#e9bc74","arch_entry flood_pass hall_a gas_corr stacks vault_door boss_gate boss_hall arch_exit seg_a1 seg_a2 seg_a3","pump pump desk filter tape safe nerve nerve lift desk fan tape"],
 jowisz_depths:["EUROPA","#152839","#416586","#92e9ff","depth_lift plasma_pit crystal_hall gold_vault vault_gate depth_exit","lift plasma crystal gold safe fan"],
 neptun_relay:["RELAY","#181f35","#3b4b72","#8eabff","relay_entry cable_room cooling_shaft server_hall core_room power_bay signal_hall relay_exit","fan wire cold rack coolant battery wave dish"],
 uran_armory:["ORBITAL","#242e30","#4c625d","#ffbf54","armory_gate firing_range guard_post ammo_locker rifle_store shotgun_vault armory_exit","safe target radar ammo rifle heavy pod"]
 };
 const rooms={};
 for(const [key,[name,base,steel,light,list,types]] of Object.entries(maps)){
 const roles=types.split(" ");
 list.split(" ").forEach((id,i)=>rooms[key+"/"+id]={key,id,name,base,steel,light,role:roles[i],no:String(i+1).padStart(2,"0")});
 }
 for(const [key,id,name] of [["titan_dome","accessD17","D17"],["vega","accessV07","V07"],["tau_e_factory","accessH03","H03"]]){
 const [,base,steel,light]=maps[key];rooms[key+"/"+id]={key,id,name,base,steel,light,role:"rifle",no:"RFID"};
 }
 const get=(id=raid.node)=>rooms[raidMapKey()+"/"+id];
 const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function ring(c,x,y,r,col,l=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}else{c.fillStyle=col;c.fill()}}
 function line(c,col,w,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function poly(c,col,...p){line(c,col,.5,...p);c.fillStyle=col;c.fill()}
 function text(c,s,x,y,n,col){c.fillStyle=col;c.font="bold "+n+"px monospace";c.textAlign="center";c.fillText(s,x,y)}
 const wet=r=>["pump","wash","train","battery"].includes(r);
 const outside=r=>["stone","probe","basalt"].includes(r);
 function surface(c,w,h,t){
 const {key,id,base,light,steel,role:r}=t,rand=v2dRng("sol46"+id),X=w/2,Y=h/2;
 const mars=outside(r),ice=r==="glacier"||key==="jowisz_depths",clinic=key==="ziemia_clinic",archive=key==="titan_archive",dome=key==="titan_dome",arm=key==="uran_armory",relay=key==="neptun_relay";
 const color=mars?(r==="basalt"?"#39292b":"#693b2c"):r==="fern"?"#203731":r==="gas"||r==="filter"?"#343a28":base;
 rect(c,color,0,0,w,h);
 if(mars){
 for(let j=-150;j<h+150;j+=74){
 for(let i=0;i<6;i++){c.beginPath();for(let x=0;x<w+10;x+=12)c.lineTo(x,j+i*6+43*Math.sin(x/178+j*.008)+8*Math.cos(x/62));c.lineWidth=i?2:6;c.strokeStyle=i?"#e59e6c19":"#1c112736";c.stroke()}
 }
 if(r==="probe")for(let i=0;i<2;i++)line(c,"#20182480",15,0,h*.27+i*49,X,Y+i*49);
 }else if(ice){
 for(let i=0;i<115;i++){
 const x=w*rand(),y=h*rand(),a=rand()*180;
 poly(c,i%2?"#82cefa14":"#040e231f",x,y,x+a,y-67,x+a*.68,y+91,x-34,y+70);
 line(c,"#99e0fe24",2,x,y,x+a,y-67,x+a*.56,y+33);
 }
 for(let i=0;i<13;i++){let x=rand()*w,y=rand()*h;
 for(let j=0;j<7;j++){const u=x+rand()*90-38,v=y+rand()*62;line(c,"#06182a",4,x,y,u,v);line(c,"#81deff72",1,x+2,y,u+2,v);x=u;y=v}}
 }else{
 const dx=clinic?54:archive?84:arm?122:dome?98:144,dy=clinic?54:archive?42:arm?74:dome?98:88;
 for(let x=0;x<w;x+=dx)for(let y=0;y<h;y+=dy){
 rect(c,"#05091953",x,y,dx,dy);rect(c,color,x+2,y+2,dx-3,dy-3);
 rect(c,rand()<.5?"#fff1c007":"#00000012",x+2,y+2,dx-3,dy-3);
 if(clinic){if(rand()<.09)line(c,"#15212383",1,x,y+21,x+13,y+25,x+24,y+52)}
 else if(dome){line(c,"#c0c6ed27",2,x+4,y+23,x+23,y+4,x+74,y+4,x+94,y+24)}
 else if(archive){rect(c,"#9db8b222",x+4,y+3,dx-10,2);rect(c,"#08101580",x+8,y+12,3,14)}
 else {for(const i of [7,dx-9])for(const j of [7,dy-9])rect(c,"#c7dfed40",x+i,y+j,3,3);
 if((x/dx+y/dy)%4===0)for(let j=0;j<8;j++)rect(c,"#04091969",x+25+j*9,y+dy/2-9,5,18)}
 }
 }
 if(clinic||r==="bed"||r==="sample"){
 const stripe=r==="cold"?"#94ccee":r==="decon"||r==="sample"?"#e9ad49":"#58d8bb";
 for(const i of [-1,1])line(c,stripe+"66",6,0,Y+i*58,X-127,Y+i*58,X+i*59,Y-122,X+i*59,0);
 for(const x of [X-208,X+208]){rect(c,"#c9fff454",x-20,Y-6,40,12);rect(c,"#c9fff454",x-6,Y-20,12,40)}
 }
 if(arm||["pad","cargo","lift","decon","safe"].includes(r)){
 for(const y of [Y-89,Y+89]){rect(c,"#fbc26465",0,y,w,3);for(let x=16;x<w;x+=35)line(c,"#ffc77455",6,x,y+8,x+9,y+17)}
 if(r==="target")for(let i=-2;i<=2;i++){let y=Y+i*124;line(c,"#f6eadb36",2,72,y,w-72,y);text(c,"0"+(i+3),110,y-14,24,"#f6eadb63")}
 if(r==="pad"||r==="lift"){ring(c,X,Y,138,"#ffe5a763",8);text(c,r==="pad"?"H":"⇅",X,Y+43,132,"#ffe5a744")}
 }
 if(r==="train"||r==="pipe"||r==="fan"){
 for(const y of [Y-46,Y+46]){rect(c,"#0c101b",0,y-9,w,19);rect(c,steel,0,y-6,w,12);rect(c,"#adb6cd",0,y-5,w,2);
 for(let x=0;x<w;x+=65)rect(c,"#0a1119",x,y-8,6,16)}
 }
 if(relay||r==="nerve"||r==="wire"||r==="engine"){
 const count=r==="nerve"||r==="wire"?24:8;
 for(let i=0;i<count;i++){
 const x=i%2?w:0,y=rand()*h;
 c.beginPath();c.moveTo(x,y);c.bezierCurveTo(X+rand()*460-230,y,x,Y+rand()*360-180,X,Y);
 c.strokeStyle="#070a15aa";c.lineWidth=7;c.stroke();c.lineWidth=2;c.strokeStyle=r==="nerve"?"#984e54":i%3?steel:"#976439";c.stroke()}
 for(const rad of [43,49,86])ring(c,X,Y,rad,light+"55",2);
 }
 if(r==="kiosk"||r==="fern"||r==="bunk"){
 for(const x of [X-76,X+76]){rect(c,light+"42",x,0,4,h);rect(c,light+"42",0,Y+x-X,w,4)}
 }
 if(wet(r)){
 rect(c,"#09537247",0,0,w,h);
 for(let i=0;i<165;i++){const x=w*rand(),y=h*rand();line(c,"#8ed8eb29",1,x,y,x+16,y-3,x+27,y,x+58,y-2)}
 }
 for(let i=0;i<w*h/1300;i++){
 const x=w*rand(),y=h*rand(),d=rand()*(mars?6:3);
 rect(c,i%2?"#fff3c81e":"#08060c38",x,y,d,d*.68)}
 for(let i=0;i<50;i++){
 const x=w*rand(),y=h*rand();c.save();c.translate(x,y);c.rotate(rand()*5);
 if(r==="desk"||r==="drugs"||r==="tape"){rect(c,"#cabd9659",0,0,10,14);rect(c,"#17242bb3",2,4,6,1)}
 if(r==="kiosk"||r==="sample"||r==="crystal")poly(c,"#bcf6fe65",0,0,7,-4,4,10);
 if(r==="fern")for(let j=0;j<8;j++){c.rotate(.785);poly(c,"#477c5359",0,0,9,-5,25,0,9,4)}
 if((r==="bed"||r==="cold")&&i<6)for(let j=0;j<11;j++)ring(c,rand()*34,rand()*18,rand()*6,"#53131f89",0);
 c.restore()}
 // Wbudowane w posadzkę instalacje i ślady pracy. Nie tworzą nowych przeszkód.
 c.save();c.translate(X,Y);
 if(["gold","safe","pad","lift","target"].includes(r)){
 for(const x of [-w*.32,w*.32]){
 c.save();c.translate(x,0);
 for(let j=0;j<3;j++)ring(c,0,0,56+j*10,j===1?"#060c16a8":"#dfb7687a",j===1?10:2);
 for(let j=0;j<12;j++){c.rotate(Math.PI/6);rect(c,"#eab15399",-4,62,8,7)}
 text(c,r==="gold"?"Au":r==="target"?"◎":"C",0,15,44,"#ffd6998f");
 c.restore()}
 }
 if(["rack","battery","coolant","plasma","engine","fuel"].includes(r)){
 const pipe=r==="plasma"?"#d486ff":r==="battery"?"#ffb34e":r==="rack"?"#5df0be":"#64daf9";
 for(const s of [-1,1]){
 const u=s*134;
 rect(c,"#070c16bd",u-16,-Y,32,h);rect(c,pipe+"6a",u-6,-Y,12,h);
 for(let j=-Y;j<Y;j+=24)rect(c,"#324056",u-15,j,30,6);
 for(let j=-2;j<=2;j++){
 const y=j*144;rect(c,"#0a1422",u-24,y-12,48,24);
 for(let a=-15;a<=15;a+=10)rect(c,pipe+"9f",u+a,y-6,4,12)
 }}
 if(r==="plasma"||r==="coolant"){
 ring(c,0,0,100,"#10152ad0",0);
 for(let j=0;j<6;j++)ring(c,0,0,45+j*10,pipe+(j%2?"65":"26"),5);
 c.save();for(let j=0;j<8;j++){c.rotate(Math.PI/4);rect(c,"#535977",-7,52,14,52)}c.restore();
 }
 }
 if(r==="train"||r==="kiosk"||r==="bed"||r==="decon"||r==="bunk"){
 const s=r==="train"?"M 04":r==="kiosk"?"HAB • 04":r==="bunk"?"HAB":r==="decon"?"ISO":"MED";
 for(const x of [-X*.62,X*.62]){
 text(c,s,x,-112,26,"#dbe9fd59");
 for(const y of [-96,85])for(let i=-6;i<=6;i++)line(c,"#e2e8fc45",3,x+i*11,y,x+i*11-6,y+9)
 }}
 if(r==="probe"||r==="basalt"){
 for(let i=0;i<60;i++){
 const x=(rand()-.5)*410,y=(rand()-.5)*202;
 poly(c,r==="probe"?"#b8c5c761":"#0b0c1799",x,y,x+13,y-8,x+rand()*43,y+8)}
 }
 if(r==="dish"||r==="wave"||r==="radar"){
 for(let i=0;i<6;i++)ring(c,0,0,115+i*30,"#779cf234",2);
 for(let i=-20;i<=20;i++){const a=16+Math.sin(i*2.7)**2*40;rect(c,"#8cb7fa69",i*6,-a/2,3,a)}
 }
 if(r==="tape"||r==="desk"||r==="drugs"||r==="sample"||r==="rifle"||r==="ammo"){
 for(let i=-2;i<=2;i++)for(const s of [-1,1]){
 const x=i*182,y=s*h*.29;
 rect(c,"#070e193d",x-56,y-64,112,128);line(c,light+"5c",2,x-55,y-62,x-55,y+62,x+55,y+62);
 text(c,(s<0?"A":"B")+"-0"+(i+3),x,y+52,14,light+"99")
 }}
 c.restore();

 if(key==="vega"){
 for(const side of [-1,1]){
 const u=X+side*108;
 rect(c,"#b7d0de28",u-10,25,20,h-50);
 rect(c,"#ed625885",u-2,25,4,h-50);
 for(let y=64;y<h-50;y+=86)line(c,"#dbe5e660",3,u-9,y,u,y-8,u+9,y);
 }
 if(/capsule|surgery|breach|sample/.test(r)){
 for(let i=0;i<3;i++)ring(c,X,Y,117+i*10,"#e1f4ff46",2);
 text(c,r==="breach"?"K-7  //  !":"ISO  "+t.no,X,Y-64,21,"#ffd6c481");
 if(r==="breach")for(let i=0;i<27;i++){let x=X+rand()*240-120,y=Y+rand()*122-61;poly(c,"#a1ebff65",x,y,x+14,y+3,x+rand()*11,y-13)}
 }
 }else if(key==="vega_iv_glacier"){
 for(let i=0;i<85;i++){
 let x=rand()*w,y=i%2?rand()*80:h-rand()*80;
 poly(c,"#d5faff25",x,y,x+64,y-18,x+98,y+14,x+12,y+23);
 if(i%6===0)line(c,"#abedff52",2,x,y,x-30,y+22,x+7,y+49,x-36,y+94);
 }
 if(r!=="glacier")for(const y of [Y-89,Y+89]){
 rect(c,"#0e2031aa",25,y,w-50,18);rect(c,"#8acfe791",25,y+3,w-50,6);
 for(let x=45;x<w-30;x+=92)rect(c,"#172936",x,y-2,9,22);
 }
 }else if(key==="tau_e_factory"){
 for(let i=0;i<130;i++)ring(c,rand()*w,rand()*h,2+rand()*22,r==="paint"?["#ca484448","#4794a344","#eeb35d52"][i%3]:"#b9653225",0);
 for(const y of [Y-114,Y+114]){
 rect(c,"#120e0c88",28,y,w-56,32);
 for(let x=32;x<w-44;x+=22)line(c,"#e99c485b",6,x,y+28,x+14,y+4);
 }
 if(r==="belt")for(let x=30;x<w-42;x+=17){rect(c,"#14171bad",x,Y-45,16,90);rect(c,"#8a858355",x,Y-44,5,88)}
 }else if(key==="tau_e_colony"){
 for(let y=26;y<h-26;y+=22){
 rect(c,"#cc9f7422",26,y,w-52,20);
 for(let x=32+(y%3)*51;x<w-24;x+=159)rect(c,"#140e123d",x,y,2,20)}
 if(["chapel","assembly"].includes(r)){
 rect(c,"#551828b0",X-81,28,162,h-56);
 for(const i of [-74,-68,68,74])rect(c,"#d8ad676e",X+i,28,2,h-56);
 for(const i of [-25,0,25])ring(c,X+i,Y,40,"#e5bf7c99",3);
 for(let j=-2;j<=2;j++)rect(c,"#efcf9180",X+j*9,Y-32+Math.abs(j)*8,3,64-Math.abs(j)*16);
 }
 }else if(key==="tau_f_bastion"){
 for(let i=1;i<=5;i++)ring(c,X,Y,i*61,"#87b6ff45",2);
 for(let i=0;i<48;i++){let a=i*Math.PI/24,u=Math.cos(a),v=Math.sin(a),d=i%4?296:278;line(c,"#acd6ff66",2,X+d*u,Y+d*v,X+305*u,Y+305*v)}
 for(let i=0;i<(r==="crystal"?98:22);i++){let x=rand()*w,y=rand()*h;poly(c,"#87aaff32",x,y,x+18,y-25,x+9,y+8,x-35,y+46)}
 }
 walls(c,w,h,t,rand);
 }
 function walls(c,w,h,t,rand){
 const {key,light,steel,role:r}=t;
 for(let side=0;side<4;side++){
 c.save();c.translate([0,w,w,0][side],[0,0,h,h][side]);c.rotate(side*Math.PI/2);
 const len=side%2?h:w;
 for(let x=0;x<len;x+=48){
 if(Math.abs(x+24-len/2)<V2D.DOOR/2+26)continue;
 if(outside(r)||r==="glacier"||r==="crystal"||key==="jowisz_depths"){
 const q=18+rand()*19;
 poly(c,"#0b111c",x-6,0,x+51,0,x+38,q,x+14,q-5);
 poly(c,steel,x,0,x+48,0,x+35,q-6,x+14,q-13);
 poly(c,light+"80",x,0,x+14,q-13,x+9,q-14);
 if(r==="crystal")poly(c,"#84ddff98",x+19,0,x+21,39,x+33,17,x+28,0);
 continue}
 rect(c,"#080f17",x,0,49,26);rect(c,steel,x+1,2,46,19);
 if(key==="vega"){rect(c,"#c0d0d5",x+2,3,44,10);rect(c,"#aa3d38",x,14,48,4)}
 else if(key==="vega_iv_glacier"){rect(c,"#1f4257",x,5,48,9);poly(c,"#b5ebf199",x,1,x+41,1,x+23,9,x+17,21,x+13,8)}
 else if(key==="tau_e_factory"){for(let j=0;j<4;j++)rect(c,"#46251c",x+j*12,2,6,18);rect(c,"#ce8250",x,12,48,4)}
 else if(key==="tau_e_colony"){rect(c,"#4a2d24",x+4,2,40,16);rect(c,"#bf9d6d",x+6,5,36,2);ring(c,x+24,13,4,"#ba8b57")}
 else if(key==="tau_f_bastion"){poly(c,"#192534",x,1,x+48,1,x+37,16,x+11,16);rect(c,light,x+17,9,14,2)}
 else if(key==="ziemia_clinic"){rect(c,"#8ba4a6",x+1,1,46,12);rect(c,"#267263",x,14,48,4)}
 else if(key==="neptun_relay"){for(let j=0;j<3;j++)rect(c,"#11192e",x,4+j*6,48,3);rect(c,"#8297b5",x+4,0,6,24)}
 else if(key==="titan_archive"){for(let j=0;j<5;j++)rect(c,"#182c31",x+4+j*8,4,5,14)}
 else if(key==="uran_armory"){for(let j=0;j<4;j++)line(c,"#232b2e",6,x+j*12,18,x+j*12+9,4)}
 else{poly(c,"#111827",x+3,4,x+44,4,x+39,15,x+8,15)}
 if(x%192===0){c.shadowColor=light;c.shadowBlur=15;rect(c,light,x+7,18,34,4);c.shadowBlur=0}
 }
 c.restore()}
 if(!outside(r)){
 const s=t.name+"  /  "+t.no;
 for(const x of [w*.25,w*.75])text(c,s,x,h-48,20,light+"88");
 }
 }
 let cache;
 function floor(c,w,h,t){
 if(cache?.t!==t||cache.cv.width!==w||cache.cv.height!==h){
 const cv=document.createElement("canvas");cv.width=w;cv.height=h;
 surface(cv.getContext("2d"),w,h,t);cache={cv,t};
 }
 c.drawImage(cache.cv,0,0);
 const r=t.role,k=R8.t;
 c.save();
 if(r==="glacier"){
 c.fillStyle="#cefcff66";
 for(let i=0;i<95;i++)c.fillRect((i*179+k*72)%w,(i*97+k*26)%h,5,1.5);
 }else if(r==="belt"){
 for(let i=0;i<9;i++){let x=30+(i*(w-70)/9+k*27)%(w-70);line(c,"#fdb96674",3,x,h/2-9,x+9,h/2,x,h/2+9)}
 }else if(r==="turret"||r==="battery"){
 const a=k*.52;line(c,"#97cbff65",2,w/2,h/2,w/2+305*Math.cos(a),h/2+305*Math.sin(a));
 }else if(r==="breach"||r==="chapel"){
 c.globalAlpha=.22+.14*Math.sin(k*(r==="breach"?3:1.6));
 for(let d of [-1,1])rect(c,t.light,w/2+d*(r==="breach"?108:74)-2,30,4,h-60);
 }
 if(wet(r))for(let i=0;i<9;i++){
 const a=(k*.38+i*.36)%1;c.globalAlpha=(1-a)*.32;
 c.beginPath();c.ellipse(w*(.15+i*.097),h*(.2+(i*.31)%.62),a*30,a*11,0,0,7);c.strokeStyle="#a5ecff";c.lineWidth=1.5;c.stroke()}
 if(r==="filter"||outside(r)||r==="cold"){
 c.globalAlpha=.21;c.fillStyle=r==="filter"?"#d5e873":outside(r)?"#ffb380":"#a5eaff";
 for(let i=0;i<80;i++)c.fillRect((i*179+k*(outside(r)?47:12))%w,(i*97+10*Math.sin(i+k))%h,outside(r)?10:3,2)}
 if(r==="nerve"||r==="wave"||r==="coolant"){c.globalAlpha=.39+.22*Math.sin(k*3);ring(c,w/2,h/2,49,r==="nerve"?"#ff647c":t.light,4)}
 c.restore();
 }
 function prop(c,o,t){
 const {x,y,w,h,type}=o,{light,steel,role:r}=t;
 if(o.decal||o.label||o.kind43)return false;
 if((r==="bunk"&&type!=="łóżko")||(r==="kiosk"&&!/lada|stoisko/.test(type))||(r==="bed"&&type!=="łóżko"))return false;
 if(/łóżko/.test(type)&&r==="sample")return false;
 if(/biurko|terminal|konsola/.test(type)&&["bed","drugs","bunk","safe","decon","kiosk","train","wash","gold","rifle","heavy","fan","cold","pad","nerve","rack"].includes(r))return false;
 if(/stojak na broń/.test(type)&&r!=="rifle"&&r!=="heavy")return false;
 if(o.wall){
 if(o.seal28)return false;
 c.save();rect(c,"#090f16",x,y,w,h);rect(c,steel,x+2,y+2,w-4,h-4);
 for(let i=6;i<Math.max(w,h)-4;i+=29)rect(c,"#111827",x+(w>h?i:1),y+(h>w?i:1),w>h?3:w-2,w>h?h-2:3);
 rect(c,light,x+3,y+3,w>h?14:2,w>h?2:14);c.restore();return true}
 if(Math.min(w,h)<18||/krzes|fotel|gaśnica|stojak kropl|kosz|taboret|drzewko|roślina/.test(type))return false;
 if(/^(vega|tau_)/.test(t.key)){
 if(/bed|bunk|barracks/.test(r)&&!type.includes("łóżko"))return false;
 if(/capsule|iceStore|breach/.test(r)&&!type.includes("kapsuła"))return false;
 if(/turret|heater|belt/.test(r)&&type!=="generator")return false;
 }
 // Zachowaj pierwotne obrysy i część wyposażenia ogólnego.
 if(!outside(r)&&!["crystal","cold","train"].includes(r)&&!/(skrzyn|kontener|stół|regał|gablota|szafa|szafka|kabinet|biurko|stoisko|lada|konsola|generator|terminal|łóżko|blok|kapsuła|koryto|broń)/.test(type))return false;
 if(!outside(r)&&!["crystal","cold","train","gold","kiosk"].includes(r)&&/skrzyn|szafka|kontener/.test(type)&&Math.floor(x+y)%3===1)return false;
 c.save();c.translate(x,y);if(h>w){c.translate(w,0);c.rotate(Math.PI/2)}
 c.scale(Math.max(w,h)/72,Math.min(w,h)/42);
 const box=(...a)=>rect(c,...a),dot=(x,y,n,col)=>ring(c,x,y,n,col,0),glow=()=>{c.shadowColor=light;c.shadowBlur=6},k=R8.t+x*.03;
 if(["stone","basalt","crystal","glacier"].includes(r)){
 const gem=r==="crystal"||r==="glacier";
 poly(c,"#10141e",0,15,14,1,55,0,71,16,63,38,19,42,1,33);
 for(let i=0;i<3;i++){const u=2+i*21,v=3+(i*13+x)%10;
 poly(c,gem?"#427799":r==="stone"?"#945333":"#493b40",u,21,u+10,v,u+22,v+4,u+26,28,u+13,38);
 poly(c,gem?"#96dcf3":"#ba866350",u,21,u+10,v,u+22,v+4,u+12,26);
 line(c,gem?"#ceffff":"#d99e7544",1,u+11,v,u+13,27,u+24,29)}
 c.restore();return true}
 box("#080e17",0,0,72,42);box(steel,2,2,68,37);box("#111e28",5,5,62,31);
 switch(r){
 case "capsule":case "iceStore":case "breach":
 box("#41768a",9,6,54,30);dot(21,21,8,"#162433");box("#243647",30,14,27,15);
 box("#baf9ff66",11,8,49,6);box(light,4,11,3,19);
 if(r==="breach")line(c,"#d4f7ff",2,40,4,27,18,42,16,25,39);break;
 case "turret":
 dot(31,21,18,"#405582");ring(c,31,21,14,light,2);
 for(let j of [13,24]){box("#8496b4",32,j,38,6);box("#111828",61,j,6,6)}break;
 case "belt":case "heater":
 for(let j=0;j<8;j++){box(r==="belt"?"#a8a095":"#ffa552",8+j*7,8,4,25);box("#ffe8ae",8+j*7,10,2,12)}
 break;
 case "paint":case "grain":
 for(let j=0;j<3;j++){dot(16+j*20,21,10,"#080f16");dot(16+j*20,21,8,r==="grain"?"#caa571":["#da6148","#46a3a3","#e6ae4d"][j]);dot(14+j*20,18,2,"#faf5bd")}break;
 case "surgery":case "barracks":case "bunk":case "bed":
 box(r==="bed"?"#93b7b4":"#876851",5,4,62,33);box("#d4d8c9",7,7,15,26);box(r==="bed"?"#456975":"#42394e",27,5,35,31);
 for(let j=0;j<3;j++)box("#ffffff30",30+j*8,7,2,27);
 if(r==="bed"){box("#612834",16,15,7,9);box("#abc5c3",66,5,4,32);dot(67,7,4,"#9befee")}break;
 case "drugs":case "sample":
 box("#8a9c9b",4,4,64,34);
 for(let i=0;i<10;i++){let u=11+i%5*12,v=i<5?12:29;if((x+i)%4<1)continue;
 box("#192535",u-4,v-6,8,13);box(r==="sample"?"#78dbaa":i%2?"#cb6054":"#f5ebc3",u-3,v-2,6,8);box("#e5f7fc",u-2,v-5,4,2)}break;
 case "cold":case "decon":
 for(let i=0;i<3;i++){box("#748d99",5+i*21,4,19,33);box("#23353c",9+i*21,21,11,4);box(i===1?"#ff7352":light,11+i*21,8,5,3)}
 if(r==="decon"){box("#efdec5",29,17,14,5);box("#efdec5",34,12,4,15)}break;
 case "kiosk":case "train":case "wash":
 box(r==="train"?"#becacc":"#344353",3,4,66,34);
 for(let i=0;i<3;i++){box("#172231",6+i*21,9,18,19);if(r==="wash")ring(c,15+i*21,19,7,"#76b7da",3);else box("#578099",8+i*21,11,14,6)}
 glow();box(r==="kiosk"?"#f387b6":"#faad45",5,31,62,3);break;
 case "fern":
 for(let i=0;i<5;i++){c.save();c.translate(11+i*12,20);c.rotate(i*2);for(let j=0;j<6;j++){c.rotate(1.047);poly(c,j%2?"#47784c":"#77b066",0,0,-4,8,0,15,3,9)}c.restore()}break;
 case "tape":case "pump":case "fan":case "filter":case "engine":case "lift":
 for(const u of [19,52]){dot(u,21,14,"#7d8c91");dot(u,21,11,"#192531");c.save();c.translate(u,21);c.rotate(r==="tape"?0:k*.85);
 for(let j=0;j<5;j++){c.rotate(1.257);box(r==="tape"?"#d6b37b":"#647789",-2,3,5,8)}c.restore();dot(u,21,3,light)}break;
 case "desk":case "radar":case "wave":case "dish":
 box("#12343d",6,6,60,29);
 if(r==="desk"){for(let j=0;j<3;j++){box("#b3aa91",10+j*17,8+j*2,19,20);box("#52504b",12+j*17,14+j*2,12,2)}}
 else if(r==="wave"){for(let i=0;i<28;i++){const v=2+Math.abs(Math.sin(k*4+i*.44))*11;box(light,8+i*2,21-v,1,v*2)}}
 else{ring(c,36,21,13,light);ring(c,36,21,7,light);line(c,light,2,36,21,36+13*Math.cos(k),21+13*Math.sin(k));dot(31,16,2,"#f89d84")}break;
 case "safe":case "pod":case "target":case "pad":
 for(let i=0;i<3;i++)ring(c,36,21,15-i*5,i%2?"#151e2a":r==="target"?"#df7048":light,3);
 for(const u of [8,57])box("#8998a1",u,7,6,28);break;
 case "gold":case "ammo":case "battery":case "rack":
 for(let i=0;i<8;i++){const u=7+i%4*15,v=i<4?7:22;
 if(r==="gold"&&(i+x)%4<1)continue;
 box(r==="gold"?"#bd8025":"#435462",u,v,12,12);
 box(r==="gold"?"#ffe086":r==="rack"?"#73ecaa":light,u+1,v+2,r==="rack"?3:10,3);box("#10152073",u+2,v+9,8,2)}break;
 case "rifle":case "heavy":
 for(let i=0;i<2;i++){let v=i*15+10;box("#819094",11,v,33,6);box("#c7cdca",42,v+1,19,3);box("#c58e52",28,v+4,6,6);box("#596975",8,v-1,12,8)}break;
 case "pipe":case "wire":case "nerve":case "tools":
 for(let j=0;j<4;j++){const v=j*7+9;line(c,r==="nerve"?"#914451":j%2?steel:light,4,4,v,28,v,36,v+3,68,v+3)}
 for(const u of [9,56])box("#60727f",u,4,6,34);break;
 case "fuel":case "coolant":case "plasma":case "probe":
 glow();box(r==="plasma"?"#b493ff":light,11,13,50,16);box("#e1ffff",11,15,50,3);
 for(const u of [8,20,47,59])box("#40515d",u,7,6,28);break;
 default:for(const u of [8,56])box(light,u,3,8,36);text(c,"C",36,27,17,"#9babb0");
 }
 c.restore();return true;
 }
 return {get,floor,prop};
})();
