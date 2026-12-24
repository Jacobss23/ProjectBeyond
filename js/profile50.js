document.addEventListener("DOMContentLoaded",()=>{
 const el=id=>document.getElementById(id);
 const screens=[...document.querySelectorAll(".creator-container .screen")];
 let reached=0;
 const steps=["Tożsamość","Pochodzenie","Cechy","Wyposażenie"].map((name,i)=>{
  const b=document.createElement("button");b.textContent="0"+(i+1)+"　"+name;
  b.onclick=()=>{if(i<=reached)showScreen(screens[i].id)};
  el("route50").append(b);return b
 });
 const worlds=[
 ["TRAPPIST-1 e","Arktyczne osady","Odporność na mróz +10 p.p.","#a7faff","#18416c","M0 56L26 30L42 49L72 22L103 62V100H0Z"],
 ["Kepler-452 b","Wysoka grawitacja","Plecak +1 rząd · ucieczka −10 p.p.","#99ecaf","#1d535c","M5 10L45 18L38 33L60 42L39 66L28 50L0 56ZM98 42L68 55L59 86L100 87Z"],
 ["Ross-128 b","Rozbłyski gwiazdy","Odporność na promieniowanie +15 p.p.","#ffba74","#7d2c49","M0 16Q41 52 100 19L100 29Q44 62 0 32ZM0 55Q59 81 100 46V69Q63 91 0 67Z"]
 ];
 document.querySelectorAll("#cc-step-2 .select-btn").forEach((b,i)=>{
  const [name,env,bonus,a,z,path]=worlds[i];
  b.innerHTML='<svg viewBox="-25 -9 150 118" aria-hidden="true"><defs><radialGradient id="sun'+i+'" cx=".25" cy=".2" r=".78"><stop stop-color="'+a+'"/><stop offset=".7" stop-color="'+z+'"/><stop offset="1" stop-color="#081222"/></radialGradient><clipPath id="orb'+i+'"><circle cx="50" cy="50" r="44"/></clipPath></defs><g transform="rotate(-18 50 50)"><ellipse cx="50" cy="50" rx="72" ry="15" fill="none" stroke="'+a+'" opacity=".5"/><circle cx="50" cy="50" r="44" fill="url(#sun'+i+')" stroke="'+a+'"/><g clip-path="url(#orb'+i+')"><path fill="'+a+'" opacity=".36" d="'+path+'"/><path d="M3 42Q53 64 101 38M4 23Q50 45 100 29M10 72Q55 95 92 70" fill="none" stroke="white" opacity=".23" stroke-width="3"/></g><path d="M-22 50A72 15 0 0 0 122 50" fill="none" stroke="'+a+'"/><circle cx="112" cy="57" r="3" fill="white"/></g></svg><strong>'+name+'</strong><small>'+env+'</small><span>'+bonus+'</span>'
 });
 document.querySelectorAll("#cc-step-4 .select-btn").forEach((b,i)=>{
  const name=b.firstChild.textContent.trim();
  const kit=Object.keys(KITS)[i];
  const info=i<2?KITS[kit].map(([id,n])=>ITEMS[id].name+" ×"+n).join(" · "):["Leczenie w schronie i receptury medyczne.","Produkcja sprzętu, amunicji i kluczy RFID.","Uprawy i zaopatrzenie w wodę."][i-2];
  b.innerHTML="<small>"+(i<2?"STATEK":"MODUŁ")+" / 0"+(i+1)+"</small><strong>"+name+"</strong><span></span>";
  b.lastChild.textContent=info
 });
 function refresh(){
  const index=screens.findIndex(s=>s.classList.contains("active"));
  reached=Math.max(reached,index);
  steps.forEach((b,i)=>{b.disabled=i>reached;b.setAttribute("aria-current",String(i===index))});
  el("avatar50").innerHTML=crew39(appCurrent(),null,null,null,"");
  el("nick50").textContent=el("cc-name").value.trim()||"Nowy ocalały";
  el("summary50").textContent=[ccData.planet,ccData.traits.join(" · "),ccData.kit,ccData.module].filter(Boolean).join("\n");
  document.querySelectorAll(".select-btn").forEach(b=>b.setAttribute("aria-pressed",String(b.classList.contains("selected"))));
  document.querySelector("#cc-step-4 .primary-btn").disabled=!ccData.module||!ccData.kit||ccData.points<0||!el("cc-name").value.trim()||!el("cc-gender").value;
 }
 el("shuffle50").onclick=()=>{for(const [k,v] of Object.entries(APPEARANCE_OPTIONS))ccData.appearance[k]=Math.floor(Math.random()*v.items.length);renderCreatorAppearance()};
 const query=el("filter50").querySelector("input");
 query.oninput=()=>document.querySelectorAll(".trait-card").forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(query.value.toLowerCase().trim()));
 el("reset50").onclick=()=>{ccData.traits=[];ccData.points=-1;query.value="";renderTraitsFromDatabase();updatePointsDisplay()};
 document.addEventListener("click",refresh);el("cc-name").oninput=refresh;
 const obs=new MutationObserver(()=>{refresh();el("game-container").scrollTop=0});
 screens.forEach(s=>obs.observe(s,{attributes:true,attributeFilter:["class"]}));
 refresh()
})
