// Schron. Każda scena jest samodzielnym rysunkiem wektorowym.
let deckSerial=0;
function deckScene(i){
 const m=SHIP_MODULES[i],lv=m?moduleLevel(save,m.id):1;
 const id='room'+(++deckSerial),a=['#ffa24c','#65e8ef','#fcc261','#f78e36','#9ac6ff','#80ed99','#5bf4bf','#ffbd7e'][i];
 const dark='#09141e',steel='#415664',rim='#92aab5',white='#e1eeec',glass='#103141';
 const rep=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
 const r=(x,y,w,h,f,k=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+k+'" fill="'+f+'"/>';
 const c=(x,y,d,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" fill="'+f+'"/>';
 const p=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const line=(d,s,w=2)=>p(d,'none',s,w);
 const g=(x,y,s,t='')=>'<g transform="translate('+x+' '+y+') '+t+'">'+s+'</g>';
 const grad=(key,f,b)=>'<linearGradient id="'+id+key+'" x2="0" y2="1"><stop stop-color="'+f+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
 const metal='url(#'+id+'m)',lit='url(#'+id+'l)';
 const crate=(x,y,col)=>g(x,y,r(0,0,96,55,dark,5)+r(3,3,90,49,col)+r(3,13,90,4,dark)+r(12,2,7,51,steel)+r(76,2,7,51,steel)+r(31,24,34,13,dark)+r(37,28,21,3,white)+rep(5,j=>r(34+j*6,42,3,5,dark)));
 const screen=(x,y,w,h)=>g(x,y,r(0,0,w,h,metal,6)+r(5,5,w-10,h-10,dark)+rep(7,j=>r(12,12+j*(h-22)/7,(w-26)*(.25+(j*17%7)/9),2,j%2?a:steel))+c(w-12,h-10,2,a));
 const table=r(106,202,584,14,metal)+r(106,201,584,3,rim)+[120,652].map(x=>r(x,216,22,82,steel)+r(x-4,290,30,8,dark)).join('')+rep(3,j=>r(155,218+j*25,145,23,metal)+r(203,222+j*25,42,5,dark));
 let s=rep(8,j=>g(100*j,0,r(1,0,97,299,'#223442')+r(4,5,91,275,'#192a38')+r(10,58,79,107,'#14212c')+rep(4,k=>c(14+k%2*70,64+Math.floor(k/2)*94,2,steel))));
 s+=rep(3,j=>r(0,8+j*10,800,8,metal))+rep(9,j=>r(10+j*96,5,11,34,steel));
 s+=r(0,298,800,29,dark)+rep(25,j=>p('M'+(j*32)+' 299h30l6 17h-30z',steel));
 s+=rep(2,j=>g(j*800,0,p('M0 0h110L48 60v199l42 39H0Z',metal)+r(9,65,21,183,dark)+rep(12,k=>r(12,72+14*k,15,5,steel))+r(34,75,4,73,a),j?'scale(-1 1)':''));
 s+=r(180,35,440,13,dark)+r(200,40,400,6,a)+p('M200 46H600L760 297H40Z',lit);
 if(i===0){
   s+=table+r(115,66,330,119,dark)+rep(16,j=>rep(6,k=>c(128+j*20,76+k*18,2,steel)));
   s+=rep(6,j=>g(148+48*j,91,line('M0 0v63',rim,7)+r(-6,35,12,32,j%2?a:steel)+(j%2?r(-17,-7,34,14,metal):p('M-12 -9L-5 0H5L12 -9V6L0 15L-12 6Z',rim)),'rotate('+(j%2?7:-6)+')'));
   s+=r(474,69,199,132,metal,8)+r(488,82,169,100,glass)+r(501,88,143,4,'#86e9ff')+r(493,103,159,5,rim)+r(556,98,34,23,dark)+p('M564 121h18l-9 12z',a)+r(515,168,115,7,steel)+rep(8,j=>r(538+j*2,165-4*j,68-4*j,3,'#6acff9'))+r(604,186,45,9,a)+crate(509,243,steel);
 }else if(i===1){
   s+=table+r(132,103,134,97,white,10)+line('M171 104V91H226V104',rim,8)+line('M199 122v58M170 151h58','#d74048',17);
   s+=rep(3,j=>g(283,139+j*21,r(0,0,80,20,white,9)+c(71,10,9,rim)+c(71,10,5,dark)+rep(5,k=>r(8+k*10,2,2,16,rim))));
   s+=screen(439,66,205,96)+r(450,82,183,64,glass)+line('M454 120h40l10 -16 10 29 14 -44 11 31h30l9 -12 7 12h42',a,3)+r(534,162,9,38,metal);
   s+=rep(5,j=>r(381+j*24,171,18,30,white,5)+r(383+j*24,166,14,7,a)+r(381+j*24,182,18,9,steel));
 }else if(i===2){
   s+=rep(3,j=>r(84,98+j*71,635,7,metal))+rep(4,j=>r(86+j*207,58,10,239,metal));
   s+=rep(18,j=>crate(96+j%6*104,240-Math.floor(j/6)*71,j%4===0?a:j%3?rim:'#778769'));
 }else if(i===3||i===6){
   s+=rep(2,j=>screen(98+447*j,92,155,128));
   s+=g(400,175,c(0,0,122,metal)+c(0,0,113,dark)+rep(36,j=>g(0,0,r(-3,-111,6,13,j%3?rim:a),'rotate('+10*j+')'))+c(0,0,96,glass)+(i===3?rep(16,j=>g(0,0,p('M0 -92Q54 -77 38 -21L0 -12Z',metal,a,2),'rotate('+22.5*j+')'))+c(0,0,42,dark)+c(0,0,32,a)+c(0,0,22,white):rep(4,j=>'<circle r="'+(20+j*24)+'" stroke="'+a+'" fill="none"/>')+line('M-94 0H94M0 -94V94',a)+p('M0 0L53 -76A92 92 0 0 1 92 0Z',lit)+rep(7,j=>c(j*20-58,Math.sin(j*8)*56,3,a))));
 }else if(i===4){
   s+=table+screen(130,86,190,115)+screen(333,66,221,135)+r(572,123,95,78,metal)+rep(2,j=>c(597+43*j,159,19,dark)+c(597+43*j,159,10,a))+line('M606 123l-26 -63M622 123l41 -53',rim,4)+rep(10,j=>r(340+20*j,177,13,12,j%3?steel:a));
 }else if(i===5){
   for(let j=0;j<2;j++){
    s+=r(80,161+108*j,401,21,metal)+rep(7,k=>g(110+k*56,161+108*j,r(-19,-24,38,24,'#ac6544')+line('M0 -24v-52','#8acc67',4)+rep(6,n=>g(0,-29-n*6,p('M0 0Q-6 -23 -27 -19Q-20 1 0 0Z',n%3?'#49ac68':'#a0d867'),n%2?'scale(-1 1)':''))+c(9,-36,5,k%2?'#ff7755':'#ffe05c')));
   }
   s+=r(523,68,173,196,metal,12)+r(536,84,147,149,dark)+r(542,108,136,18,rim)+r(549,126,122,127,'#268da5')+rep(16,j=>r(552+j*7,126,3,115-j*13%45,j%2?white:'#76def9'))+r(488,236,235,16,'#7ae4eb',8)+r(482,250,242,46,metal)+rep(8,j=>c(551+j*16,235-j%3*3,6,white));
 }else{
   s+=r(210,66,370,135,metal,28)+r(221,76,348,115,dark,22)+rep(64,j=>c(239+j*53%308,84+j*29%96,1+j%2,white))+c(403,132,44,'#45788c')+c(417,123,40,'#192f48');
   s+=r(129,192,533,98,'#754436',22)+rep(3,j=>r(147+j*166,201,159,54,'#b06945',12))+r(111,245,565,45,'#96533a',15)+r(460,233,122,64,'#3b727b',8)+rep(6,j=>r(472+18*j,236,3,60,rim));
 }
 s+=r(55,274,46,22,dark)+rep(5,j=>r(60+8*j,279,5,12,j<lv?a:steel));
 if(i===5&&lv) s+=rep(7,j=>'<path d="M'+(554+9*j)+' 128v104" stroke="white" opacity=".58" stroke-width="2" stroke-dasharray="11 17"><animate attributeName="stroke-dashoffset" from="28" to="0" dur=".75s" repeatCount="indefinite"/></path>');
 if(i===0&&lv>1)s+=screen(355,227,116,62);
 if(i===1&&lv>1)s+=rep(4,j=>r(345+j*60,222,48,70,glass,15)+r(353+j*60,232,31,45,a,12));
 if(i===2&&lv<5)s+=r(100,91,606,Math.max(0,4-lv)*34,'#0a1a29aa');
 if(i===6&&lv)s+='<g transform="translate(400 175)"><path d="M0 0H92" stroke="'+a+'" stroke-width="3"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite"/></path></g>';
 if(!lv)s+=r(0,0,800,327,'#050d1880');
 if(lv>0)s+=rep(lv,j=>r(705,62+j*24,39,19,metal)+c(715,71+j*24,4,a)+r(723,68+j*24,14,6,dark));
 return '<svg class="deckScene" role="img" aria-label="'+(m?.name||'Kajuta')+'" viewBox="0 0 800 327"><defs>'+grad('m',rim,steel)+grad('l',a+'52',a+'00')+'</defs>'+s+'</svg>';
}
const deckVoices=['W końcu mam czym opatrzyć następną zmianę.','Wpadnij do warsztatu. Pokażę ci, gdzie leży problem.','Zostawiłem ci ciepłą herbatę przy śluzie.','Wszystko się zgadza. Nawet ostatnia klamra.','Skasuj tę wiadomość. Kopię już mam.','Patrol wrócił w komplecie. To wystarczy.','Wyniki dopiszę do kartoteki.','Kiedyś opowiem ci, co było w drugiej skrzyni.'];
const deckTabs=['Pokład','Ocalały','Poczta','Rynek','Zestawy','Atlas','Radio','Śledztwo','Odznaki'];
const deckState=()=>save.deck11??={mail:[],kits:[],hold:{},links:[],choices:{},badges:[],unread:0};
function deckPortrait(id){
 if(!/^trader[1-8]$/.test(id))return '';
 return '<img class="deckFace" src="assets/crew/'+id+'.svg" alt="Portret handlarza">';
}
function deckMail(id,text){
 const d=deckState();d.mail.unshift({id,text,raid:save.raids});d.mail.length=Math.min(40,d.mail.length);d.unread++;
}
function deckNext(m){return m.levels.find(l=>l.level===moduleLevel(save,m.id)+1)}
function deckHold(id,except){
 const d=deckState();let n=0;
 for(const m of SHIP_MODULES)if(m.id!==except&&d.hold[m.id]===deckNext(m)?.level)n+=deckNext(m)?.items.find(x=>x[0]===id)?.[1]||0;
 return n;
}
function dedicatedMaterials(){
 const ids={};for(const m of SHIP_MODULES)for(const [id] of deckNext(m)?.items||[])if(deckHold(id)>0)ids[id]=true;
 return ids;
}
function deckComfort(){return Math.round(100*SHIP_MODULES.reduce((n,m)=>n+moduleLevel(save,m.id),0)/SHIP_MODULES.reduce((n,m)=>n+m.maxLevel,0))}
const deckCases=[
 ['Ostatni transport','Pompa z chłodni podtrzyma zapas surowicy albo chłodzenie tokarki. Kto dostanie część?',1,2],
 ['Kabel w śluzie','Borys chce przywrócić zasilanie kwater. Val potrzebuje tej linii do cichego nasłuchu.',3,5],
 ['Nocny konwój','Lucia chce rozdać zapas kamizelek cywilom. Sławiński wyśle je na posterunek.',4,6]
];
function deckRate(id){return Object.values(deckState().choices).includes(id)?.94:1}
function deckChoice(i,j){
 const d=deckState(),q=deckCases[i],win='trader'+q[2+j],lose='trader'+q[3-j];
 if(d.choices[i]||traderGateReason(win)||traderGateReason(lose))return;
 d.choices[i]=win;save.traderRep[win]=(save.traderRep[win]||0)+15;// Kara nie odbiera odblokowanego poziomu ani nie zatrzymuje postępu.
 const tier=getTraderTier(save,lose);
 const floor=tier?traderTierThreshold(lose,tier):0;
 const loss=Math.min(5,(save.traderRep[lose]||0)-floor);
 if(loss>0){
   save.traderRep[lose]-=loss;
   (d.repReturn??={})[lose]={loss,after:(save.raids||0)+2};
 }
 deckMail(win,['Serum przetrwało noc.','Tokarka znów pracuje.','W kwaterach jest ciepło.','Słyszę ich. Nie wiedzą, że wróciliśmy.','Dzieci z transportu mają już osłonę.','Warta dostała pancerze.'][i*2+j]+' Masz u mnie 6% rabatu na towary ze zmienną ceną.');
 deckMail(lose,[
   'Tokarka stoi. Będę piłował ręcznie. Jak będziesz czegoś potrzebować, sklep otwarty.',
   'Przenoszę zapas do drugiego ambulatorium. Stracę godzinę. Leki nadal możesz u mnie kupić.',
   'No dobra. Skoro kabel poszedł do kwater, posłucham sobie wentylatora. Cennik bez zmian.',
   'Zostawiłem ludziom koce. I tobie też, jakby co. Części są tam, gdzie zawsze.',
   'Zmniejszam obsadę posterunku. Skład pozostaje otwarty.',
   'W takim razie cywile pojadą drugim kursem. Po sprzęt możesz przyjść normalnie. Tylko daj mi teraz chwilę.'
 ][i*2+j]);
 persist();deckOpen('Poczta');
}
function deckAwards(){
 const d=deckState();
 return [['Powrót','Pierwsza ewakuacja',save.raidStats?.extractions>=1,'#52e6bb'],['Mechanik','Warsztat na poziomie 2',moduleLevel(save,'Crafting')>=2,'#ffb659'],['Kartograf','10 rajdów',save.raids>=10,'#78cbff'],['Archiwistka','Połącz dwa dokumenty',d.links.length,'#ce9fff'],['Mediator','Rozstrzygnij spór',Object.keys(d.choices).length,'#f88789'],['Dom','Komfort co najmniej 60%',deckComfort()>=60,'#ffffac']];
}
function deckSync(){
 const d=deckState();
 let changed=false;
 for(const [id,p] of Object.entries(d.repReturn||{})){
   if((save.raids||0)<p.after)continue;
   save.traderRep[id]=(save.traderRep[id]||0)+p.loss;
   delete d.repReturn[id];changed=true;
 }
 const prev=d.badges.length;
 for(const [name,,ok] of deckAwards())if(ok&&!d.badges.includes(name))d.badges.push(name);
 if(changed||prev!==d.badges.length)writeSave(save);
 const color=deckAwards().find(a=>a[0]===d.active)?.[3]||'#7cdbf6';
 document.documentElement.style.setProperty('--deckInk',color);
 $("deckBtn").textContent="Terminal i Moduły";
}
function deckMarket(){
 const d=deckState(),n=save.raids||0;
 if(d.market?.raid!==n){
   const ids=['lockpick_set','stim_adrenal','medkit','ammo556','neural_chip','fuel_cell','morphine','ax1'].filter(id=>ITEMS[id]);
   const offers=[];
   if(Math.random()<.35)for(let k=0;k<3;k++){
     const id=ids.splice(Math.floor(Math.random()*ids.length),1)[0],qty=id==='ammo556'?30:1;
     offers.push({id,qty,cost:Math.ceil(ITEMS[id].value*qty*(1.15+Math.random()*.4))});
   }
   d.market={raid:n,offers};writeSave(save);
 }
 return d.market.offers;
}
function deckTrade(i){
 const o=deckMarket()[i];if(!o||o.sold||o.cost>save.credits)return;
 const st=clone(save.stash);
 if(addToContainer(st,o.id,o.qty))return alert('Za mało miejsca w magazynie.');
 closeContainer();Object.assign(save.stash,st);save.credits-=o.cost;o.sold=true;persist();deckOpen('Rynek');
}
const deckSlots=['armor','helmet','backpack','ranged','ranged2','melee','mod'];
function deckSnapshot(){
 const eq=save.equipped||{},parts={};
 for(const k of deckSlots)if(eq[k])parts[k]={id:eq[k].id||eq[k],mods:eq[k+'Mods'],up:eq[k+'Up']};
 const pack=b=>b.items.map(({id,x,y,r,qty,up,mods})=>({id,x,y,r,qty,up,mods}));
 return {parts,active:eq.activeWeapon,loadout:pack(save.loadout),pocket:pack(save.pocket)};
}
// Planowanie na kopii. W pierwszej kolejności zachowujemy faktyczne egzemplarze i ich ulepszenia.
function deckPlan(kit){
 const s=clone(save),eq=s.equipped,orders=[],pool=[];
 for(const k of deckSlots){
   if(eq[k])pool.push({id:eq[k].id||eq[k],qty:1,mods:eq[k+'Mods'],up:eq[k+'Up'],uid:uid()});
   eq[k]=null;eq[k+'Mods']=null;eq[k+'Up']=null;
 }
 for(const key of ['loadout','pocket'])pool.push(...s[key].items.splice(0));
 const hold={};
 function take(want){
   const id=want.id;let need=want.qty||1,result;
   const sources=[pool,s.stash.items];
   function inside(items){
     for(const o of items)if(o.inner){sources.push(o.inner.items);inside(o.inner.items);}
   }
   inside(s.stash.items);
   for(const strict of [true,false])for(const arr of sources)for(const o of [...arr]){
     if(!need||o.id!==id||(strict&&((o.up??0)!==(want.up??0)||JSON.stringify(o.mods||{})!==JSON.stringify(want.mods||{}))))continue;
     let n=Math.min(need,o.qty);
     if(arr!==pool&&o.inner&&Object.keys(dedicatedMaterials()).some(id=>countItem(o.inner,id)>0&&countItem(s.stash,id)-countItem(o.inner,id)<deckHold(id)))continue;
     if(arr!==pool)n=Math.min(n,countItem(s.stash,id)-(hold[id]??=deckHold(id)));
     if(n<=0)continue;
     result??={...o,uid:n===o.qty?o.uid:uid()};
     need-=n;o.qty-=n;if(!o.qty)arr.splice(arr.indexOf(o),1);
   }
   if(need){
     if(shopLevel50(id)>save.level)throw Error(ITEMS[id].name+" • wymagany poziom "+shopLevel50(id));
     const offers=availableTraders().filter(t=>(Array.isArray(t.stock)?t.stock:Object.entries(t.stock).filter(([l])=>+l<=getTraderTier(save,t.id)).flatMap(([,v])=>v)).includes(id)).sort((a,b)=>buyPrice(id,a)-buyPrice(id,b));
     const tr=offers[0];if(!tr)throw Error('Brak w dostępnej ofercie • '+ITEMS[id].name+' ×'+need);
     const cost=buyPrice(id,tr)*need;s.credits-=cost;
     orders.push(ITEMS[id].name+' ×'+need+' · '+tr.name.split(' - ')[0]+' · '+cost+' kr');
     if(!result){const temp=newContainer(20,20);addToContainer(temp,id,1);result=temp.items[0];}
   }
   if((want.up||0)!==(result.up||0))orders.push(ITEMS[id].name+' • dostępny poziom +'+(result.up||0)+' zamiast +'+(want.up||0));
   result.qty=want.qty||1;return result;
 }
 for(const [k,w] of Object.entries(kit.parts)){
   const o=take(w);eq[k]=o.id;eq[k+'Mods']=o.mods||null;eq[k+'Up']=o.up??null;
 }
 eq.activeWeapon=kit.active;applyBackpackSize(s);
 for(const key of ['loadout','pocket'])for(const want of kit[key]){
   const o=take(want);
   if(!canPlace(s[key],o.id,want.x,want.y,want.r))throw Error('Układ nie mieści się w zestawie.');
   s[key].items.push({...o,x:want.x,y:want.y,r:want.r});
 }
 const second=eq.ranged2;eq.ranged2=null;
 if(second&&!hasHolster(s)&&!pool.some(o=>o.id==='holster')&&!save.equipped.ranged2)throw Error('Potrzebujesz kabury.');
 eq.ranged2=second;
 for(const o of pool)if(placeInstance(s.stash,o))throw Error('Brak miejsca na odkładane wyposażenie.');
 return {s,orders,total:save.credits-s.credits};
}
function deckEquip(i){
 const {s,total,orders}=deckPlan(deckState().kits[i]);
 if(s.credits<0)return;
 if(orders.length&&!confirm(orders.join('\n')+'\nZałożyć zestaw za '+total+' kr?'))return;
 closeContainer();selected=null;
 for(const key of ['loadout','pocket','stash'])Object.assign(save[key],s[key]);
 save.equipped=s.equipped;save.credits=s.credits;persist();deckOpen('Zestawy');
}
let deckAudio;
function deckBroadcast(i,text){
 deckSilence();
 const A=window.AudioContext||window.webkitAudioContext;
 if(A){
  const ctx=deckAudio=new A(),out=ctx.createGain();out.gain.value=.035;out.connect(ctx.destination);
  for(let n=0;n<12;n++){
    const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+n*.23;
    o.frequency.value=i===2?[392,330,247,0][n%4]:[208,262,311,392][(n+i)%4]/(i+1);
    v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.7,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+.21);
    o.connect(v);v.connect(out);o.start(t);o.stop(t+.22);
  }
 }
}
function deckSilence(){if(deckAudio){deckAudio.close();deckAudio=null;}}
function deckOpen(tab='Pokład',i=-1){
 const d=deckState(),box=$('deck11');openModule=null;deckSync();
 const node=(tag,parent,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;parent.appendChild(a);return a};
 const button=(el,text,on,disabled=false)=>{const a=node('button',el,text);a.onclick=on;a.disabled=disabled;return a};
 const section=(title,parent=body)=>{const el=node('section',parent);node('h3',el,title);return el};
 const desc=(el,t)=>node('p',el,t);
 const go=fn=>()=>{box.close();fn()};
 const refresh=()=>{persist();deckOpen(tab,i)};
 if(tab!=='Radio')deckSilence();box.innerHTML='';box.onclose=()=>{if(!box.open){deckSilence();openModule=null;box.innerHTML="";}};box.onkeydown=e=>e.stopPropagation();
 const nav=node('nav',box);for(const t of deckTabs)button(nav,t,()=>deckOpen(t)).classList.toggle('chosen',t===tab);
 button(nav,'Zamknij ×',()=>box.close());
 const body=node('div',box,null,'deckBody');
 const status='Komfort '+deckComfort()+'%  ·  '+save.credits+' kr  ·  Rajdy '+save.raids;
 node('small',body,'TWÓJ STATEK    /    '+status);
 if(tab==='Pokład'){
   if(i<0){
    node('div',body).innerHTML=window28();
    const cabin=section('Kajuta • odpoczynek');
    cabin.className='deckCabin';
    node('div',cabin).innerHTML=deckScene(7);
    const info=node('div',cabin);
    const notes=[
      "Kiedy gaśnie światło w kajucie, na suficie widać stary plan nieba nad Ziemią. Ktoś dorysował na nim naszą trasę.",
      "Pod kubkiem leży kartka. „Naprawiłem grzałkę. Przycisk z kawą nadal robi zupę. B.”",
      "Przez ścianę słychać wiolonczelę. Przy ostatnich taktach ktoś po drugiej stronie zawsze wystukuje rytm.",
      "Na szybie iluminatora został ślad po przyssawce robota serwisowego. Od środka ktoś dorysował mu oczy.",
      "Po ostatniej korekcie kursu spod koi wytoczył się żeton z automatu na Tytanie.",
      "W suszarce wiruje jedna rękawica. Jej para od tygodnia służy za uchwyt do gorącego czajnika."
    ];
    node("p",info,save.hp<save.maxHp*.5?"Czujnik przy koi wykrył rany. Lampka nad apteczką świeci bursztynowo.":notes[(save.raids||0)%notes.length],"note27");
    desc(info,'Komfort schronu zwiększa regenerację o '+Math.floor(save.maxHp*deckComfort()/500)+' HP. Rozbuduj stacje, aby zwiększyć premię.');
    button(info,'Odpocznij',()=>{rest();deckOpen(tab)});
    button(info,'Wiadomości • '+d.unread,()=>deckOpen('Poczta'));
    button(info,deckMarket().length?'Sygnał rynku':'Rynek poza zasięgiem',()=>deckOpen('Rynek'));
    const grid=node('div',body,null,'deckGrid');
    SHIP_MODULES.forEach((m,j)=>{
      const b=button(grid,'',()=>deckOpen('Pokład',j));b.innerHTML=deckScene(j);node('strong',b,m.name+' · '+moduleLevel(save,m.id)+'/'+m.maxLevel);
      const next=deckNext(m);
      node('span',b,!next?'Maksymalny poziom':moduleCanUpgradeNow(m)?'↑ Możesz ulepszyć':d.hold[m.id]===next.level?'Materiały zarezerwowane':'Ulepszenie • '+next.cost+' kr','deckProgress');
    });
   }else{
    const m=SHIP_MODULES[i],lv=moduleLevel(save,m.id),next=deckNext(m);
    const rail=node('div',body,null,'deckRail');
    button(rail,'← Cały pokład',()=>deckOpen());
    SHIP_MODULES.forEach((v,j)=>button(rail,['Warsztat','Medycyna','Magazyn','Napęd','Łączność','Farma','Radar'][j],()=>deckOpen(tab,j),i===j));
    const a=section(m.name+' • '+lv+'/'+m.maxLevel+' · '+(m.levels.find(l=>l.level===lv)?.title||'Podgląd'));
    node('div',a).innerHTML=deckScene(i);desc(a,m.desc);
    desc(a,m.levels.find(l=>l.level===lv)?.desc||'');
    const actions={2:['Magazyn',go(()=>goTo('hub-inv'))],3:['Nawigacja',go(goToRaidScreen)],4:['Radio',()=>deckOpen('Radio')],6:['Atlas',()=>deckOpen('Atlas')]};
    action28(i,a,node,button);
    if(actions[i])button(a,...actions[i]);
    const split=node('div',body,null,'deckStation');
    const result=node('output',body);result.id='deck-result';result.setAttribute('aria-live','polite');
    if(next){
      const b=section(next.title+'  ·  '+next.cost+' kr',split);desc(b,next.desc);
      let enough=save.credits>=next.cost;
      for(const [id,n] of next.items){
       const have=Math.max(0,countItem(save.stash,id)-deckHold(id,m.id));
       desc(b,ITEMS[id].name+' • wolne '+have+' / '+n);if(have<n)enough=false;
      }
      const held=d.hold[m.id]===next.level;
      button(b,held?'Zwolnij materiały':'Rezerwuj do ulepszenia',()=>{d.hold[m.id]=held?0:next.level;refresh()});
      button(b,'Ulepsz',()=>{upgradeModule(m.id);deckOpen(tab,i)},!enough);
      desc(b,'Rezerwa chroni zapas w magazynie przed sprzedażą, craftingiem, innymi ulepszeniami i automatycznym pakowaniem.');
    }
    else desc(split,'Osiągnięto maksymalny poziom stacji.');
    if(i===0||i===1){
      openModule=m.id;
      const shop=section('Receptury',split);
      node('div',shop).id='module-recipes';renderModule();
    }else if(i===5){
      const farm=section('Zbiory • cykl godzinny',split);
      node('div',farm).id='hydro-status';renderHydro();
      const h=save.hydroponics;
      button(farm,'Zbierz do magazynu',()=>{
       const count=harvestHydro();deckOpen(tab,i);
       $('deck-result').textContent=count?'Zebrano • '+count+' szt.':'Brak miejsca w magazynie.';
      },!lv||!(h.food||h.water));
    }
   }
 }else if(tab==='Poczta'){
   d.unread=0;deckSync();writeSave(save);
   for(const [k,q] of deckCases.entries()){
     const a=section(q[0]);desc(a,q[1]);
     const pair=q.slice(2,4).map(n=>TRADERS.find(t=>t.id==="trader"+n));if(pair.some(t=>!t))continue;
     if(d.choices[k]){desc(a,'Wsparcie • '+pair.find(t=>t.id===d.choices[k]).name+' · rabat 6%. Obowiązuje zwykła oferta obu stron według poziomu.');continue}
     const locked=pair.filter(t=>traderGateReason(t.id));
     if(locked.length){desc(a,'Wymagany kontakt • '+locked.map(t=>t.name.split(' - ')[0]).join(', '));continue}
     desc(a,'Trwały wybór. Wybrany kontakt zyska 15 reputacji i da 6% rabatu na zmienne ceny. U drugiego stracisz do 5 reputacji na dwa rajdy, bez utraty poziomu. Obie oferty pozostają dostępne zgodnie z poziomem handlarzy.');
     pair.forEach((t,j)=>button(a,t.name.split(' - ')[0],()=>{if(confirm('Potwierdzić trwałą decyzję? '+t.name))deckChoice(k,j)}));
   }
   if(!d.mail.length)desc(body,'Po rozliczeniu misji lub decyzji tutaj pojawią się odpowiedzi.');
   for(const msg of d.mail){
    const a=section(TRADERS.find(t=>t.id===msg.id)?.name+' · rajd '+msg.raid);node('small',a,'Łącze · '+(TRADERS.find(t=>t.id===msg.id)?.location||'sygnał zdalny'));node('div',a).innerHTML=deckPortrait(msg.id);desc(a,msg.text.includes("wycofuję towar z oferty")?msg.text+" Aktualizacja • Towar wrócił do zwykłej oferty.":msg.text);
   }
 }else if(tab==='Rynek'){
   const a=section('Czarny rynek • kanał tymczasowy'),list=deckMarket();
   desc(a,list.length?'Oferta ważna do następnego rajdu. Każda partia jest dostępna jeden raz.':'Brak sygnału. Kolejna próba po rajdzie • 35% szans.');
   list.forEach((o,j)=>button(a,ITEMS[o.id].name+' ×'+o.qty+' · '+(o.sold?'Wykupiono':o.cost+' kr'),()=>deckTrade(j),o.sold||o.cost>save.credits));
 }else if(tab==='Zestawy'){
   desc(body,'Zapisywane są sloty, układ plecaka i kieszeni. Pojemniki przenoszą aktualną zawartość. Braki pokrywają najtańsze dostępne oferty.');
   for(let j=0;j<4;j++){
    const kit=d.kits[j],a=section('Zestaw 0'+(j+1));
    button(a,kit?'Nadpisz bieżącym':'Zapisz bieżący',()=>{if(!kit||confirm('Nadpisać zestaw?')){d.kits[j]=deckSnapshot();refresh()}});
    if(!kit)continue;
    desc(a,[...Object.values(kit.parts),...kit.loadout,...kit.pocket].map(o=>ITEMS[o.id].name+(o.up?' +'+o.up:'')+(o.qty>1?' ×'+o.qty:'')).join(' · ')||'Pusty');
    try{
     const plan=deckPlan(kit);plan.orders.forEach(t=>desc(a,t));
     button(a,plan.total?'Dokup i załóż • '+plan.total+' kr':'Załóż',()=>deckEquip(j),plan.s.credits<0);
    }catch(err){desc(a,err.message)}
   }
 }else if(tab==='Atlas'){
   const grid=node('div',body,null,'deckGrid');
   Object.entries(MAPS).filter(([,m])=>!m.tutorial).sort((a,b)=>a[1].tier-b[1].tier).forEach(([id,m])=>{
    const a=section(m.name,grid),reason=mapLockReason(id);
    const quests=QUESTS.filter(q=>save.quests[q.id]==='active'&&questMapSet(q).includes(id));
    desc(a,'Trudność '+m.tier+'  ·  '+(reason||'Dostępna'));quests.forEach(q=>desc(a,'◆ '+q.title));
    button(a,'Pokaż na mapie',go(()=>{goToRaidScreen();rmapOpenMap(id)}));
   });
 }else if(tab==='Ocalały'){
   const a=section('Stan ocalałego');
   renderStatus(node('div',a));renderRaidStats(a);
   const an=section('Anatomia');renderAnatomyPanel(node('div',an),save);
   const gifts=node('div',body);gifts.id='cabin23';cabin23();
 }else if(tab==='Radio'){
   renderBigOffer(section('107,6 MHz · Oferta orbitalna'));
   radioPanel23(section,desc,button,refresh);
   const a=section('Odbiornik pokładowy');
   button(a,'Odpocznij',()=>{rest();deckOpen('Radio')});
   const news=['Węzeł Neptun wciąż powtarza trzy impulsy. Załogi proszone są o wyciszenie głośników.','Zespół Helix przypomina o zakazie śpiewania przy taśmach.','Ostatni prom z Tytana przywiózł skrzynie bez oznaczeń. Kontrola trwa.'];
   const aftermath={trader1:'Ambulatorium otwarto ponownie. Serum trafiło do załogi spod lodu.',trader2:'Karras oddał pierwszą serię części. Chorzy z transportu czekają na zastępczą chłodnię.',trader3:'W kwaterach wróciło światło. Ostatniej transmisji nie udało się przechwycić.',trader5:'Val odebrał głos z pustej śluzy. W kwaterach nadal nie ma prądu.',trader4:'Cywilny konwój dotarł bez strat. Zewnętrzny patrol zawieszono.',trader6:'Posterunek utrzymany. Cywile nadal czekają w hangarze.'};
   const feeds=[[dispatch28(),news[save.raids%3],...Object.values(d.choices).map(id=>aftermath[id])].join(' '),deckMarket().length?'Przemytnicy otworzyli kanał handlowy. Sprawdź rynek.':'Pasmo handlowe milczy. Czekamy na kolejny przelot.', '•••   /   07  05  14  05  23  01   /   A = 01'];
   feeds.forEach((text,j)=>button(a,['88.4 • Wieści','104.2 • Handel','7.0 • Szept'][j],()=>{line.textContent=text;deckBroadcast(j,text)}));
   button(a,'96.8 • Lucia / Nokturn',()=>{const txt=chopinLine();line.textContent='Lucia Wolfstein  ·  '+txt;const k=pieceKeyFor(txt);if(k)playPiece28(k);else lucia28()});
   button(a,'Wycisz',deckSilence);const line=desc(a,'Wybierz częstotliwość. Treść transmisji pojawi się poniżej.');
   const input=node('input',a);input.placeholder='Odszyfruj hasło';button(a,'Nadaj',()=>{line.textContent=input.value.trim().toUpperCase()==='GENEWA'?'Odebrano. Trzeci pojemnik nie był pusty. Sprawdź kronikę ekspansji.':'Brak potwierdzenia.'});
 }else if(tab==='Śledztwo'){
   const docs=(save.documents||[]).filter(id=>DOCUMENTS[id]),a=section('Stół analityczny');
   const facts={nosna:'Neptun · Wega-7 · trzy sygnały',odstepy:'Helena Brzoza · Ecru · odstępy',projekt_most:'2278 · Wrota · Wega',kronika_ekspansji:'2343 · Genewa · Wega-7',chor_dziennik:'Ksawery Morak · Helena Brzoza · Chór'};
   desc(a,'Wybierz dwa odkryte dokumenty i zapisz wspólny trop.');
   if(docs.length<2)desc(a,'Znaleziono '+docs.length+' z '+Object.keys(DOCUMENTS).length+' dokumentów.');
   const picks=docs.map(id=>{const b=node('label',a),check=node('input',b);check.type='checkbox';node('strong',b,DOCUMENTS[id].title);desc(b,facts[id]||DOCUMENTS[id].subtitle);return check});
   const note=node('input',a);note.placeholder='Osoba, data lub wydarzenie';note.maxLength=160;
   button(a,'Połącz',()=>{const ids=docs.filter((_,k)=>picks[k].checked);if(ids.length!==2||!note.value.trim())return alert('Zaznacz dwa dokumenty i wpisz trop.');d.links.push({ids,note:note.value.trim()});refresh()});
   d.links.forEach((l,k)=>{const b=section(l.ids.map(id=>DOCUMENTS[id].title).join(' ──●── '));desc(b,l.note);button(b,'Odepnij',()=>{d.links.splice(k,1);refresh()})});
 }else if(tab==='Odznaki'){
   for(const [name,goal,,color] of deckAwards()){
    const a=section('✦ '+name);a.style.borderLeft='4px solid '+color;desc(a,goal);
    button(a,d.active===name?'Zdejmij tytuł':d.badges.includes(name)?'Załóż tytuł i kolor':'Zablokowane',()=>{d.active=d.active===name?null:name;refresh()},!d.badges.includes(name));
   }
 }
 if(!box.open)box.showModal();box.scrollTop=0;
}

function window28(){
 const id=save.lastRaid?.map||save.log?.[0]?.map||"";
 const [name,color,shade]=Object.entries({
  tutorial:["Mars","#e6875c","#803127"],titan:["Tytan","#efd591","#80542b"],vega_iv:["Wega IV","#bef7ff","#4f83ab"],vega:["Wega-7","#abd1ee","#54689b"],tau_e:["Tau Ceti e","#93dbc2","#22667c"],tau_f:["Tau Ceti f","#d7aaff","#664695"],uran:["Uran","#84f8fa","#168fb7"],neptun:["Neptun","#709cff","#203c95"],jowisz:["Jowisz","#f6d2a7","#a96c52"],ziemia:["Ziemia","#9ddbf8","#26669f"]
 }).find(([k])=>id.startsWith(k))?.[1]||["Przestrzeń międzyplanetarna","#93bade","#294978"];
 const stars=Array.from({length:60},(_,i)=>`<circle cx="${(i*391)%991}" cy="${(i*i*31+7)%112}" r="${i%4===0?1.3:.65}" fill="#b7defe"/>`).join("");
 return `<div class="port28"><svg viewBox="0 0 1000 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="sky28" cx=".28" cy=".12" r=".72"><stop stop-color="${color}"/><stop offset=".44" stop-color="${shade}"/><stop offset="1" stop-color="#060e1e"/></radialGradient></defs>${stars}<g transform="translate(740 221) rotate(-13)"><circle r="202" fill="url(#sky28)" stroke="${color}" stroke-width="2"/><path d="M-148 -135 Q-70 -181 144 -141M-175 -96 Q-40 -143 175 -97M-182 -79 Q-66 -111 188 -67" fill="none" stroke="#fff" opacity=".14" stroke-width="8"/></g><path d="M9 0L45 112M980 0L944 112" stroke="#243449" stroke-width="14"/></svg><span>ILUMINATOR  /  01<br><b>${name}</b></span></div>`;
}
function inbound28(){
 const n=save.raids||0,d=deckState();
 if(!n||!save.lastRaid||d.checked28===n)return;
 d.checked28=n;
 const msgs=[
  ["Przesyłam ci poprawiony schemat opatrunku. W poprzednim rysunku ktoś pomylił lewą rękę z prawą. Tak, to byłam ja.","Zerknęłam na odczyt pulsu. Daruj sobie dziś heroizm. I zmień ten opatrunek."],
  ["Znalazłem łuskę w prowadnicy fotela. Jak ci jeszcze coś stuka pod tyłkiem, sprawdź najpierw tam.","Sprzęt się wymieni. Palców nie. Uwierz mi, wiem, ile kosztują."],
  ["Przesyłam ci dźwięk sprawnej pompy. Jak twoja zacznie grać o oktawę wyżej, dzwoń.","Telemetria urwała się w połowie zdania. Daj mi chociaż kropkę, żebym wiedział, że żyjesz."],
  ["Słyszałam ostatnie sekundy twojego powrotu. W tle ktoś gwizdał Bacha. Ktokolwiek to był, pomylił końcówkę.","Twoje nazwisko wisiało dziś na liście zaginionych. Wykreśliłam je osobiście. Następnym razem zrób to za mnie."],
  ["Twój nadajnik podpisuje każdą paczkę jako TOSTER. Zostawiłem. Łatwiej cię znaleźć.","Wyczyściłem publiczny zapis twojej trasy. Kopię masz na prywatnym kanale."],
  ["Kordon potwierdza powrót. Ostatnie trzy minuty lotu zachowam do szkolenia pilotów.","Raport jutro. Dziś zamknij śluzę i odpocznij."],
  ["W twoim skanie jest pył z dwóch różnych warstw skalnych. Jakim cudem?","Zerwany zapis też się przyda. Widać, kiedy skoczyło pole magnetyczne."],
  ["Widziałem twoje światła. Możesz mi oddać ten zakład. Mówiłem, że zdążysz.","Kto cię tak urządził? Dobra, nie pisz. Ten kanał słyszy pół portu."]
 ];
 const pool=availableTraders().filter(t=>t.id!==d.from28);
 if(n-(d.sent28||0)>=2&&pool.length&&Math.random()<.30){
   const t=pool[Math.floor(Math.random()*pool.length)];
   deckMail(t.id,msgs[Number(t.id.slice(-1))-1][save.lastRaid.success?0:1]);
   d.sent28=n;d.from28=t.id;
 }
 writeSave(save);
}
function dispatch28(){
 const last=save.lastRaid;if(!last)return "Nasłuch otwarty. Brak depesz z trasy.";
 const place=MAPS[last.map||save.log?.[0]?.map]?.name||"sektor zewnętrzny";
 if(last.rescue28)return place+" · Ratownicy odnaleźli kapsułę. Pierwszą wiadomość z pokładu nadano do rodzin.";
 return place+" · "+(!last.success?"Przerwany kontakt z ekipą terenową. Kontrola lotu prosi o pozostawienie wolnego kanału.":last.kills>=6?"Po ciężkich walkach kontrola lotu ostrzega załogi cywilne przed lądowaniem.":last.kills===0?"Cywilny transponder przeszedł przez sektor bez potwierdzonych eliminacji. Trwa analiza trasy.":"Odebrano meldunek o kontakcie ogniowym. Dyspozytorzy sprawdzają strefę podejścia.");
}
// Krótkie cytaty Lucii o muzyce Chopina. Losowane przy każdym wyjściu na rajd i po odpoczynku.
const CHOPIN_LINES = [
  "„Chopin. Nokturn Es-dur, op. 9 nr 2. Lewa ręka trzyma rytm, prawa śpiewa. Nie spiesz się.”",
  "„Preludium e-moll, op. 28 nr 4. Kilka taktów i ani jednej zbędnej nuty. Tak brzmi cisza, która coś mówi.”",
  "„Etiuda rewolucyjna, op. 10 nr 12. Lewa ręka gra jak burza, prawa trzyma się przy życiu. Wytrzymaj.”",
  "„Ballada g-moll, op. 23. Zaczyna się cicho, a kończy tak, że nie słychać własnego oddechu.”",
  "„Preludium deszczowe, op. 28 nr 15. Ta sama nuta wraca jak kropla. Licz uderzenia, nie minuty.”",
  "„Mówi się, że Chopin wyjechał z Polski z garścią ziemi. Nie wiem, czy to prawda. Lubię tę historię.”",
  "„Serce Chopina wróciło do Warszawy i spoczywa w kościele św. Krzyża. Muzyka też czasem wraca tam, skąd wyszła.”",
  "„Polonez As-dur, op. 53. Najgłośniejszy taniec, jaki zna ta planeta. Wyprostuj plecy.”",
  "„Mazurki nie są ładne, są prawdziwe. Akcent pada tam, gdzie się go nie spodziewasz. Tak żyje się w ruinach.”",
  "„Scherzo h-moll, op. 20. Nastrój zmienia się w jednym zdaniu. Dokładnie jak noc na Tytanie.”",
  "„Nokturn cis-moll, op. 27 nr 1. Gra się go powoli, bo mało kto chce słuchać do końca. Ty słuchaj.”",
  "„Walc minutowy, op. 64 nr 1. Nazwa obiecuje minutę, a nie zawsze dotrzymuje słowa. Ruszaj się.”",
  "„Liszt. Liebestraum nr 3 As-dur. „O lieb, so lang du lieben kannst”. Melodia wraca, zanim zdążysz ją zapomnieć.”",
  "„Scherzo b-moll op. 31 Chopina. Brzmi jak żart, ale tempo jest poważne. Trzymaj je, bo ono trzyma ciebie.”",
  "„Koncert nr 2 c-moll Rachmaninowa. Pierwsze akordy brzmią jak dzwony z dalekiej wieży. Potem wszystko się rozpada i składa.”",
  "„Burgmüller. L'orage, op. 109 nr 13. Allegro i nieustanne szesnastki. Burza, która nie chce przejść.”"
];
function rollChopinLine() {
  save.chopinLine = CHOPIN_LINES[Math.floor(Math.random() * CHOPIN_LINES.length)];
  return save.chopinLine;
}
// Synteza dopasowana do cytatu. Melodie są przybliżone z pamięci (motywy, nie transkrypcja).
// ev: [nuta MIDI albo akord (tablica), długość w uderzeniach]
const PIECE_TRACKS = {
  liebestraum: { bpm: 62, ev: [[75,1.5],[72,.5],[70,1],[68,1],[68,1],[65,2],[63,1],[61,1],[60,2],[63,1.5],[65,.5],[67,1],[68,2]] },
  ballada: { bpm: 70, ev: [[55,1],[58,1],[62,1],[67,1],[65,1],[63,1],[62,2],[58,1],[55,1],[60,2],[62,1],[63,1],[65,2],[63,1],[62,1],[58,2]] },
  scherzo: { bpm: 132, ev: [[70,.5],[69,.5],[67,.5],[65,.5],[63,.5],[62,.5],[58,1],[62,.5],[65,.5],[70,1],[69,.5],[67,.5],[65,.5],[63,.5],[62,1],[58,.5],[60,.5],[62,1]] },
  burgmuller: { bpm: 152, ev: (() => { const out = []; const rh = [63,62,60,62,63,62,60,62]; const bass = [38,38,36,34,38,40,41,36];
    for (let rep = 0; rep < 4; rep++) for (let bar = 0; bar < 8; bar++) {
      for (let k = 0; k < 8; k++) out.push([[bass[bar], rh[k] + (bar % 2 ? 2 : 0)], .25]);
      out.push([[36, 48, 55, 60], .5]);
    }
    return out; })() },
  rach2: { bpm: 60, ev: [[[36,43,48,51,55],2],[[34,41,46,50,53],2],[[36,43,48,51,55],1],[[31,39,43,46,51],1],[[36,43,48,51,55],2],[[43,50,55,58,62],2],[[41,48,53,56,60],2]] }
};
const PIECE_LINE_KEYS = [["Liebestraum","liebestraum"],["Ballada g-moll","ballada"],["Scherzo b-moll","scherzo"],["Koncert nr 2","rach2"],["Burgmüller","burgmuller"]];
function pieceKeyFor(text){
  const hit=PIECE_LINE_KEYS.find(([sub])=>text.includes(sub));
  return hit?hit[1]:null;
}
function pieceTone28(ctx,bus,m,t,len,wave){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=wave;osc.frequency.value=440*2**((m-69)/12);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.5,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+len+.02);
}
function playPiece28(key){
  deckSilence();
  const P=PIECE_TRACKS[key];
  const A=window.AudioContext||window.webkitAudioContext;
  if(!P||!A)return;
  const ctx=deckAudio=new A(),bus=ctx.createGain();bus.gain.value=.065;bus.connect(ctx.destination);
  const beat=60/P.bpm,wave=key==="rach2"?"sine":"triangle";
  let t=ctx.currentTime+.05;
  for(const [m,b] of P.ev){
    const len=b*beat;
    for(const n of (Array.isArray(m)?m:[m]))pieceTone28(ctx,bus,n,t,len*.95,wave);
    t+=len;
  }
}
function chopinLine() {
  return (save && save.chopinLine) || CHOPIN_LINES[Math.floor(Math.random() * CHOPIN_LINES.length)];
}
function lucia28(){
 deckSilence();
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 const ctx=deckAudio=new A(),bus=ctx.createGain();bus.gain.value=.065;bus.connect(ctx.destination);
 // Preludium C-dur BWV 846, początkowe takty, synteza klawiszy.
 const bars=[[48,52,55,60,64],[48,50,57,62,65],[47,50,55,62,65],[48,52,55,60,64],[48,52,57,64,69],[48,50,54,57,62],[47,50,55,62,67],[47,48,52,55,60],[45,48,52,55,60],[38,45,50,54,60],[43,47,50,55,59],[43,46,52,55,61],[41,45,50,57,62],[41,44,50,53,59],[40,43,48,55,60],[40,41,45,48,53],[38,41,45,48,53],[43,47,50,53,59],[48,52,55,60,64]];
 let time=ctx.currentTime+.04;
 function note(m,t,length){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type="triangle";osc.frequency.value=440*2**((m-69)/12);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.55,t+.014);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
   osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+length+.02);
 }
 for(const bar of bars)for(let k=0;k<2;k++)for(const j of [0,1,2,3,4,2,3,4]){note(bar[j],time,j<2?1.65:1);time+=.177}
 [36,48,52,55,60,64].forEach((m,j)=>note(m,time+j*.024,3.8));
}
function action28(i,a,node,button){
 const options=[["Sprawdź drukarkę","Głowica kreśli na stole maleńką orbitę. Po chwili odklejasz jeszcze ciepły pierścień."],["Włącz skaner","Zielona linia przebiega po dłoni. Skaner rozpoznaje cię po starej bliźnie."],["Nadaj sygnał lokalizatora","Z końca regału odpowiada zagubiony znacznik skrzyni."],["Posłuchaj napędu","Dwa niskie tony nakładają się na siebie. Przez podłogę przechodzi delikatna wibracja."],["Wyślij ping","Echo wraca z najbliższego przekaźnika. Jesteś w zasięgu."],["Zroś liście","Krople spływają po liściach do zbiornika. Przez chwilę pachnie mokrą ziemią."],["Przeskanuj orbitę","Radar śledzi powolny przelot starego satelity. Brak odpowiedzi na wywołanie."]];
 const [label,text]=options[i],out=node("output",a,"","echo28");
 button(a,label,()=>{
   out.textContent=text;
   const scene=a.querySelector(".deckScene");
   moduleEffect28(scene,i);
   deckBroadcast(i%3);
 });
}
function moduleEffect28(scene,i){
 if(!scene||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
 scene.querySelector(".play28")?.remove();
 const group=document.createElementNS("http://www.w3.org/2000/svg","g");
 group.setAttribute("class","play28");scene.appendChild(group);
 const svg=(type,attrs,frames,ms,delay=0)=>{
   const el=document.createElementNS(group.namespaceURI,type);group.appendChild(el);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   el.animate(frames,{duration:ms,delay,fill:"both",easing:"ease-in-out"});
 };
 if(i===5){
   for(let j=0;j<32;j++)svg("circle",{cx:93+j*59%368,cy:64+(j%2)*107,r:2,fill:"#affaff"},[{opacity:0},{opacity:1,offset:.24},{transform:"translateY(77px)",opacity:0}],610,j*32);
 }else if(i===0||i===1){
   svg("rect",{x:i?452:501,y:i?82:119,width:i?3:142,height:i?64:3,fill:"#86fff3"},[{opacity:0},{opacity:1,offset:.15},{transform:i?"translateX(174px)":"translateY(51px)",opacity:1},{opacity:0}],1500);
 }else{
   const [cx,cy]=[[0,0],[0,0],[459,193],[400,175],[593,158],[0,0],[400,175]][i];
   for(let j=0;j<3;j++)svg("circle",{cx,cy,r:19,fill:"none",stroke:"#7afae4","stroke-width":1.5,style:"transform-box:fill-box;transform-origin:center"},[{opacity:1,transform:"scale(.4)"},{opacity:0,transform:"scale(4)"}],950,j*320);
 }
 setTimeout(()=>group.remove(),2000);
}
