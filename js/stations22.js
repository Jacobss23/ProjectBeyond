// Jedna wpuszczona w podłogę konsola obsługuje kolejne zlecenia w pokoju.
function placeStation22(){
 V2D.port22=null;
 const q=pendingTaskAt(raid.node);
 if(!q)return;
 const ports=raid.ports22??={};
 const {x,y,RW,RH}=V2D;
 const prev=ports[raid.node];
 if(prev&&prev.x<RW&&prev.y<RH&&r8Clear(prev.x,prev.y,prev.x,prev.y,22)){
  V2D.port22={...prev,q};return;
 }
 let best=-Infinity;
 for(const r of [190,150,110,80,54,38])for(let i=0;i<24;i++){
  const a=i*Math.PI/12,u=x+r*Math.cos(a),v=y+r*Math.sin(a);
  if(u<30||v<30||u>RW-30||v>RH-30||!r8Clear(x,y,u,v,V2D.R)||!r8Clear(u,v,u,v,23))continue;
  const score=r-.23*Math.hypot(u-RW/2,v-RH/2);
  if(score>best){best=score;V2D.port22={x:u,y:v,q}}
 }
 V2D.port22??={x,y,q};
 ports[raid.node]={x:V2D.port22.x,y:V2D.port22.y};
}
function nearStation22(){
 const p=V2D.port22;
 return !!p&&p.q.task.node===raid.node&&Math.hypot(V2D.x-p.x,V2D.y-p.y)<=65&&r8Clear(p.x,p.y);
}
function drawStation22(c){
 const p=V2D.port22;if(!p)return;
 c.save();c.translate(p.x,p.y);
 const light=nearStation22()?"#75ffdb":"#b9a2ff";
 c.fillStyle="#050b13";c.shadowBlur=10;c.shadowColor=light;c.fillRect(-21,-16,42,32);c.shadowBlur=0;
 c.strokeStyle=light;c.lineWidth=1.6;c.strokeRect(-21,-16,42,32);
 c.fillStyle="#38526a";c.fillRect(-18,-13,36,26);
 c.fillStyle="#091728";c.fillRect(-15,-10,30,16);
 const kind=p.q.task.type;
 for(let i=0;i<5;i++){
  c.fillStyle=i%2?light:"#72caff";c.fillRect(-13+i*5.6,8,4,3);
  const h=4+3*Math.sin(performance.now()/260+i);
  if(kind==="terminal")c.fillRect(-12,-9+i*3,11+(i*7)%13,1.4);
  if(kind==="tune")c.fillRect(-12+i*5,3-h,3,h);
  if(kind==="memory")c.fillRect(-12+i*5,-5,4,Math.floor(performance.now()/300)%5===i?9:4);
  if(kind==="wires"&&i<4){
    c.strokeStyle=WIRE_COLORS[i].css;c.lineWidth=2;c.beginPath();c.moveTo(-12+i*6,-9);c.lineTo(-8+i*6,4);c.stroke();
  }
 }
 if(kind==="hack"){
  c.fillStyle="#339675";c.fillRect(-5,-8,10,12);c.fillStyle="#fff";c.fillRect(11*Math.sin(performance.now()/420),-8,2,12);
 }
 c.restore();
}
function stationHint22(c,w,h){
 const p=V2D.port22;if(!p)return;
 const near=nearStation22(),dx=p.x-V2D.camX,dy=p.y-V2D.camY-34;
 const x=Math.max(43,Math.min(w-43,dx)),y=Math.max(30,Math.min(h-68,dy));
 c.save();c.translate(x,y);c.fillStyle="#091323";c.fillRect(-39,-11,78,22);
 c.fillStyle=near?"#75ffdb":"#c4b5fd";c.font="bold 12px sans-serif";c.textAlign="center";
 c.fillText(prep22()?"Łączenie…":near?"[T] Połącz":"◇ Panel",0,4);
 if(Math.hypot(x-dx,y-dy)>12){c.rotate(Math.atan2(dy-y,dx-x));c.beginPath();c.moveTo(39,-5);c.lineTo(47,0);c.lineTo(39,5);c.fill()}
 c.restore();
}
function prep22(){
 const t=raid?.terminal;
 return t?.station22&&!t.ready&&getViewMode()==="2d"?Math.min(1,(performance.now()-t.start)/t.duration):0;
}
function drawProbe22(c,f){
 const p=V2D.port22;if(!p)return;
 const {x,y,face}=V2D,u=x+(p.x-x)*f,v=y+(p.y-y)*f;
 c.save();c.lineCap="round";
 c.strokeStyle="#162532";c.lineWidth=6;c.beginPath();c.moveTo(x-face.y*8,y+face.x*8);c.lineTo(x+face.x*17,y+face.y*17);c.stroke();
 c.strokeStyle="#70efdf";c.lineWidth=2;c.beginPath();c.moveTo(x+face.x*17,y+face.y*17);c.quadraticCurveTo(x,y+24,u,v);c.stroke();
 c.fillStyle="#fafafa";c.fillRect(u-4,v-3,8,6);c.fillStyle="#66ffd6";c.fillRect(x-21,y+23,42*f,3);c.restore();
}
function beginStation22(q){
 const t=raid.terminal={quest:q,station22:true,state:{timers:[]},start:performance.now(),duration:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?150:950};
 if(getViewMode()==="2d"){
  const p=V2D.port22,dx=p.x-V2D.x,dy=p.y-V2D.y,len=Math.hypot(dx,dy)||1;
  V2D.face={x:dx/len,y:dy/len};V2D.keys={};V2D.vx=V2D.vy=0;
  Object.assign(V2C,{held:false,queued:false,mHeld:false,tap:0});
  fx47("attach");
 }
 log("Podłączanie interfejsu • "+q.title,"tip");
 t.state.timers.push(setTimeout(()=>{
  if(raid.terminal!==t)return;
  if(raid.over||pendingTaskAt(raid.node)?.id!==q.id)return exitStation22();
  t.ready=true;stationGame22(t);
 },getViewMode()==="2d"?t.duration:0));
}
function exitStation22(ok=false){
 if(!raid.terminal?.station22)return;
 fx47(ok===true?"success":"cancel");const d=document.getElementById("station22");d?.remove();
 if(ok===true){
  taskSolved();
  if(V2D.port22?.q.task.node===raid.node){
   const next=pendingTaskAt(raid.node);
   if(next&&V2D.port22)V2D.port22.q=next;else V2D.port22=null;
  }
  log("Zapisano w pamięci skafandra. Ewakuuj się, aby przekazać dane.","tip");
 }else closeMinigame();
}
function shuffle22(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function stationGame22(t){
 const q=t.quest,task=q.task,kind=task.type;
 const d=mgEl("dialog","");d.id="station22";document.body.appendChild(d);
 d.setAttribute("aria-label",task.label);
 d.oncancel=e=>{e.preventDefault();exitStation22()};
 d.onkeydown=e=>e.stopPropagation();
 const add=(parent,tag,cls,txt)=>parent.appendChild(mgEl(tag,cls,txt));
 const button=(parent,label,fn)=>{const b=add(parent,"button","",label);b.onclick=()=>{if(raid.terminal===t&&!t.finished&&!b.disabled)fn(b)};return b};
 const top=add(d,"header","");add(top,"small","",MAP.nodes[task.node].name+"   /   "+q.title);
 button(top,"Odłącz",()=>exitStation22());
 add(d,"h2","",task.label);
 if(task.context)add(d,"small","ok22",task.context);
 const help=add(d,"p","",task.brief||"");
 const board=add(d,"section",""),msg=add(d,"output","");
 msg.setAttribute("aria-live","polite");
 const next=(fn,ms)=>t.state.timers.push(setTimeout(()=>{if(raid.terminal===t&&!t.finished)fn()},ms));
 const sound=f=>{if(getViewMode()==="2d")gunSound(f,.08,.04,V2D.x)};
 const fail=text=>{msg.textContent=text;sound(135)};
 const win=()=>{
  t.finished=true;sound(880);
  board.replaceChildren();help.textContent="Transmisja zakończona";
  add(board,"p","intel22",task.intel);
  msg.textContent="Ewakuuj się z danymi, aby zaliczyć cel.";
  top.querySelector("button").remove();
  const b=add(board,"button","","Zapisz i odłącz");b.onclick=()=>exitStation22(true);b.focus();
  d.oncancel=e=>{e.preventDefault();exitStation22(true)};
 };
 const row=()=>add(board,"div","row22");
 const rnd=n=>Math.floor(Math.random()*n);
 d.showModal();
 if(kind==="terminal"){
  help.textContent="Odzyskaj trzy bloki dziennika. W każdym wskaż wiersz zgodny z podpisem u góry. Uszkodzone kopie różnią się jednym znakiem.";
  let n=0;
  function block(){
   board.replaceChildren();
   const key=n===0&&task.key?task.key:Array.from({length:5},()=>TERMINAL_CHARS[rnd(TERMINAL_CHARS.length)]).join("");
   add(board,"strong","",`Blok ${n+1}/3   ·   ${key}`);
   const options=new Set([key]);
   while(options.size<6){const i=rnd(key.length);options.add(key.slice(0,i)+TERMINAL_CHARS[rnd(TERMINAL_CHARS.length)]+key.slice(i+1))}
   const box=add(board,"div","cells22");
   shuffle22([...options]).forEach(code=>button(box,code,b=>{
    if(code!==key){b.disabled=true;return fail("Uszkodzony blok. Porównaj pozostałe znaki.")}
    msg.textContent="Blok odzyskany.";sound(610);if(++n===3)win();else block();
   }));
  }block();
 }else if(kind==="hack"){
  help.textContent="Odblokuj trzy zapadki. Zatrzymaj wskaźnik w zielonym polu. Po chybieniu możesz spróbować ponownie.";
  const track=add(board,"div","track22"),zone=add(track,"i",""),needle=add(track,"b","");
  let n=0,center=25+rnd(51),start=performance.now();
  function pos(){return 50-48*Math.cos((performance.now()-start)/540)}
  const update=()=>{zone.style.left=(center-12+n*2)+"%";zone.style.width=(24-4*n)+"%";needle.style.left=pos()+"%"};
  update();t.state.timer=setInterval(update,20);
  button(board,"Zatrzymaj wskaźnik",()=>{
   if(Math.abs(pos()-center)>12-2*n)return fail("Poza polem. Zaczekaj na powrót wskaźnika.");
   if(++n===3){clearInterval(t.state.timer);return win()}
   center=center<50?72:28;start=performance.now();update();sound(610);msg.textContent="Zwolnione zapadki · "+n+"/3";
  });
 }else if(kind==="wires"){
  const cut=task.label.startsWith("Przecięcie");
  help.textContent=cut?"Odłącz obwody w kolejności z listwy. Kieruj się numerami gniazd.":"Wybierz przewód z lewej, a potem gniazdo o tym samym symbolu po prawej. Numery gniazd są przemieszane.";
  const codes=["◆ 01","▲ 02","● 03","■ 04"],order=shuffle22([0,1,2,3]);
  let sel=null,n=0;
  if(cut)add(board,"strong","",order.map(i=>codes[i]).join(" → "));
  const cols=add(board,"div","cables22"),left=add(cols,"div",""),right=add(cols,"div","");
  if(cut){left.remove();cols.style.gridTemplateColumns="1fr"}
  const cable=(host,i,fn)=>{const b=button(host,codes[i],fn);b.style.borderLeft="6px solid "+WIRE_COLORS[i].css;return b};
  if(!cut)codes.forEach((_,i)=>cable(left,i,b=>{sel?.b.classList.remove("lit22");sel={i,b};b.classList.add("lit22")}));
  shuffle22([0,1,2,3]).forEach(i=>cable(right,i,b=>{
   if(i!==(cut?order[n]:sel?.i))return fail(cut?"Sprawdź kolejność na listwie.":"Wybierz przewód i zgodne gniazdo.");
   if(sel){sel.b.disabled=true;sel.b.classList.remove("lit22");sel=null}
   b.disabled=true;b.textContent="✓ "+codes[i];sound(520);msg.textContent=`Obwody · ${++n}/4`;if(n===4)win();
  }));
 }else if(kind==="memory"){
  help.textContent="Obserwuj rozbłyski i powtórz sekwencję. Drugi zapis jest dłuższy.";
  let round=0;
  function play(){
   board.replaceChildren();
   const seq=Array.from({length:3+round*2},()=>rnd(6)),box=add(board,"div","cells22");
   const keys=TASK_SYMBOLS.map((sym,i)=>button(box,sym,()=>{
    if(seq[n]!==i){n=0;return fail("Błędny sygnał. Zacznij od początku lub odtwórz wzór.")}
    sound(340+i*80);msg.textContent=`Odtworzono ${++n}/${seq.length}`;
    if(n===seq.length){if(++round===2)win();else play()}
   }));
   let n=0;
   const replay=button(board,"Powtórz zapis",show);
   function show(){
    n=0;msg.textContent=`Zapis ${round+1}/2 · obserwuj`;
    replay.disabled=true;keys.forEach(b=>b.disabled=true);
    seq.forEach((i,j)=>{
     next(()=>{keys[i].classList.add("lit22");sound(340+i*80)},300+j*700);
     next(()=>keys[i].classList.remove("lit22"),800+j*700);
    });
    next(()=>{keys.forEach(b=>b.disabled=false);replay.disabled=false;msg.textContent="Twoja kolej."},300+seq.length*700);
   }show();
  }play();
 }else if(kind==="tune"){
  help.textContent+=" Ustaw oba kanały zgodnie z wzorcem. Zmiana A przesuwa też B, więc zacznij od A.";
  const goal=[30+rnd(41),30+rnd(41)],values=[goal[0]-10-rnd(10),goal[1]+5+rnd(10)];
  const meters=values.map((v,i)=>{
   const line=row(),read=add(line,"strong","");
   for(const step of [-5,-1,1,5])button(line,(step>0?"+":"")+step,()=>{
    const old=values[i];values[i]=Math.max(0,Math.min(100,old+step));
    if(!i)values[1]=Math.min(100,Math.max(0,values[1]+values[0]-old));
    refresh();
   });
   return read;
  });
  const confirm=button(board,"Zatwierdź pomiar",win);
  function refresh(){
   meters.forEach((el,i)=>{el.textContent=`${"AB"[i]} · ${values[i]} / ${goal[i]} ${task.unit||"Hz"}`;el.classList.toggle("ok22",values[i]===goal[i])});
   confirm.disabled=values.some((v,i)=>v!==goal[i]);
   msg.textContent=confirm.disabled?"Odczyt / wzorzec":"Oba kanały stabilne.";
  }refresh();
 }
}
