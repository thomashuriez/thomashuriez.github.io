/* Éveil, le coach : il décide de la séance, des charges et des répétitions à partir des séries tests, jamais du ressenti.
   EXO (exercices) vient de coach/exos.js, PANTH de coach/pantheon.js, FIG et MAT de ../muscu. */
"use strict";
const $=s=>document.querySelector(s),KEY="eveil-coach",DAY=864e5;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nb=n=>String(Math.round(n*10)/10).replace(".",","),sum=(a,g=x=>x)=>a.reduce((t,x)=>t+g(x),0),low=s=>s[0].toLowerCase()+s.slice(1);
const DEF=()=>({v:1,ok:0,sex:"h",lvl:1,freq:4,min:60,prio:[],run:0,zone:[],zt:{},log:[],q:0,light:0,lightAt:-99,vol:{},nx:{},deg:{},auto:"",from:{},mode:{},va:{},stag:{},jr:[],weeks:{},leg0:0,snd:1,inc:{b:2.5,h:2,p:2.5,m:1},cur:null,und:null});
const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},wr=(k,v)=>{RD=null;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let RD=null;/* lecture des applis d'Atlas, gardée le temps d'un écran */
const rdA=a=>{if(!RD){RD={};queueMicrotask(()=>{RD=null})}return a in RD?RD[a]:RD[a]=rd("muscu-"+a)};
let C=Object.assign(DEF(),rd(KEY)||{}),TAB="home",SUB=null,T=null;
const save=()=>wr(KEY,C);

/* ---------- les créneaux d'une séance : groupe, rôle, exercices par ordre de préférence ---------- */
const APPS={P:"plastron",E:"envergure",A:"ascension",C:"carrure",L:"levier",R:"ressort",T:"rempart",G:"etau"};
const GR={pec:"Pectoraux",dos:"Dos",epa:"Épaules",bra:"Bras",jam:"Jambes",tro:"Gainage",avb:"Avant-bras"};
const SLOT={
 pech:["pec","main","P:dcb P:dch P:dcsh P:pome P:pomd P:pom"],peci:["pec","main","P:dih P:pomi P:pomh"],pecx:["pec","iso","P:ech P:cbe P:efsh P:pserr"],pecy:["pec","iso","P:ehi P:cbe P:che P:pomh"],
 ver:["dos","main","A:str E:tvp A:band E:tve E:gls"],ver2:["dos","sec","E:tvn E:tvp A:neu A:band E:tve E:pohs E:gls"],row:["dos","sec","E:rowb E:row E:rowu E:rowe E:tabl"],row2:["dos","sec","E:row E:rowu E:rowb E:rowe E:tabl"],dosx:["dos","iso","E:pob E:pobe E:poh E:pohs E:prony"],
 epa:["epa","sec","C:ohp C:ohc C:pike"],lat:["epa","iso","C:lat C:late C:latb C:latm"],arr:["epa","iso","C:ois C:fp C:oisa C:pronw"],arr2:["epa","iso","C:fp C:ois C:oisa C:pront"],
 bic:["bra","iso","L:cinc L:curl L:curle L:taub L:curls"],ham:["bra","iso","L:ham L:hame L:hams"],tri:["bra","iso","L:pdn L:pdne L:oheh L:pser"],tri2:["bra","iso","L:oheh L:ohel L:pdn L:pser"],
 qua:["jam","main","R:bsq R:gob R:bulgh R:sq"],uni:["jam","sec","R:bulgh R:split R:bulg R:gob R:spl0 R:sq"],hip:["jam","main","R:thr R:thrh R:pont1"],isc:["jam","iso","R:slide R:thrh R:pont1"],mol:["jam","iso","R:calf R:cal0"],sol:["jam","iso","R:sol R:calg"],
 co1:["tro","gai","T:dead T:curlup"],co2:["tro","gai","T:splank T:suit"],co3:["tro","gai","T:pallof T:bird"],co4:["tro","gai","T:bird"],
 avb:["avb","iso","G:hang G:farm G:tord"],avb2:["avb","iso","G:wce G:fext G:fexm"]};
const SEM={
 2:[["Corps entier A","qua pech ver lat row co1 bic"],["Corps entier B","hip ver2 epa peci row2 co2 tri"]],
 3:[["Corps entier A","pech ver qua lat bic co1"],["Corps entier B","hip row epa peci arr co2 tri"],["Corps entier C","ver2 uni pecy row2 lat isc co3"]],
 4:[["Haut A, force","pech ver epa row lat tri"],["Bas A, force","qua hip isc mol co1 co2"],["Haut B, volume","peci ver2 row2 pecx arr bic lat"],["Bas B, volume","uni isc hip sol co3 avb"]],
 5:[["Poussée","pech epa pecx lat tri co1"],["Tirage","ver row dosx arr bic avb"],["Jambes","qua hip isc mol co2"],["Haut","peci ver2 row2 lat arr2 tri2 ham"],["Bas et gainage","uni isc sol co3 co4 avb2"]],
 6:[["Poussée A, force","pech epa pecx lat tri co1"],["Tirage A, force","ver row dosx arr bic avb"],["Jambes A","qua hip isc mol co2"],["Poussée B, volume","peci pech lat pecy tri2 co3"],["Tirage B, volume","ver2 row2 dosx arr2 ham avb2"],["Jambes B","uni isc hip sol co4"]]};
const ROLE={main:{n:4,rest:150,rg:[[8,10],[6,8],[4,6]]},sec:{n:3,rest:120,rg:[[9,12],[8,10],[6,9]]},iso:{n:3,rest:75,rg:[[12,15],[10,15],[10,12]]},gai:{n:2,rest:45,rg:[[8,12],[8,12],[8,12]]}};
const BLOC=[["Construire","séries de 8 à 10 sur les gros mouvements"],["Alourdir","séries de 6 à 8, charges plus lourdes"],["Force","séries de 4 à 6, le plus lourd du cycle"]];
/* zones fragiles : exercices retirés (x) et exercices gardés sans aller au maximum (s) */
const ZONE={coude:{n:"Coude",x:"P:dip L:pser A:sup L:cinc L:taub",s:/^(A:|L:|G:|E:(tv|row|tab|gls)|P:pserr)/},epaule:{n:"Épaule",x:"C:pike P:pserr",s:/^(C:|A:|P:(dcb|dih|ech|ehi|pome|pomd)|E:poh)/},dos:{n:"Bas du dos",x:"R:bsq E:rowu",s:/^(R:(gob|thr|bulgh|split)|G:farm|E:row$)/},genou:{n:"Genou",x:"R:bsq R:split R:bulgh R:bulg R:spl0",s:/^R:(gob|sq|slide)/},hanche:{n:"Hanche",x:"R:split R:bulgh R:bulg R:spl0",s:/^R:/},poignet:{n:"Poignet",x:"C:pike G:wce",s:/^(P:pom|G:|L:|P:pserr)/}};
/* genou en rééducation dans Charnière : le coach le protège tout seul */
const knee=()=>{const k=rd("muscu-charniere");return k&&k.ck&&k.ck.length&&k.st<4?["genou"]:[]};
const zones=()=>[...new Set(C.zone.concat(knee(),Object.keys(C.zt).filter(z=>C.zt[z]>Date.now())))];
const banned=id=>zones().some(z=>ZONE[z].x.split(" ").includes(id)),fragile=id=>zones().some(z=>ZONE[z].s.test(id));

/* ---------- capacités mesurées ---------- */
/* Epley ; au-delà de 20 répétitions la formule surestime, on ne compte plus que la moitié */
const e1=(w,r)=>w*(1+(r<=20?r:Math.min(35,20+(r-20)/2))/30),rOf=(E,w)=>{const q=(E/w-1)*30;return q<=20?q:20+(q-20)*2},incOf=x=>x.inc||C.inc[x.t]||1,isB=x=>x.t==="c";
const flo=(w,x)=>{const i=incOf(x);return Math.max(i,Math.round(Math.floor(w/i+1e-6)*i*100)/100)};
/* historique d'un exercice : séances du coach et séances faites dans l'appli du muscle */
function past(id){const x=EXO[id],f=C.from[id]||0,o=[];
  C.log.forEach(l=>{if(!l.light)l.ex.forEach(e=>{if(e.id===id&&l.t>f)o.push({t:l.t,v:e.v,w:e.w,r:e.r,g:e.g})})});
  const S=rdA(x.a);if(S&&Array.isArray(S.log))S.log.forEach(l=>{if(l.s==="coach"||l.de||l.soft||l.t<=f)return;l.ex.forEach(e=>{if(e.id!==x.i||!e.sets.length||e.lad!=null&&!isB(x))return;const v=q=>isB(x)?q.r+(x.sec?0:q.rir):e1(q.w,q.r+q.rir),b=e.sets.reduce((a,q)=>v(q)>v(a)?q:a);o.push({t:l.t,v:v(b),w:b.w,r:b.r})})});
  return o.sort((a,b)=>a.t-b.t)}
/* une hausse compte tout de suite, une baisse à moitié : un mauvais jour ne fait pas reculer, deux de suite oui */
const capOf=h=>h.reduce((E,q)=>E==null||q.v>=E?q.v:(E+q.v)/2,null);
const cap=id=>capOf(past(id));
const wkN=()=>Math.floor(C.q/C.freq)+1,cyc_=()=>Math.floor((wkN()-1)/12),pri=g=>C.prio.includes(g)||C.auto===g,bloc=()=>Math.floor((wkN()-1)%12/4);
const lastT=()=>C.log.length?C.log[C.log.length-1].t:0,gapF=()=>{const d=C.log.length?(Date.now()-lastT())/DAY:0;return d>60?.75:d>28?.85:d>14?.93:1};
function scale(){const a=[];for(const id in EXO){const x=EXO[id];if(isB(x)||x.sec||!x.w)continue;const l=past(id);if(l.length)a.push(l[l.length-1].v/(x.w*1.43))}a.sort((p,q)=>p-q);return a.length>1?a[a.length>>1]*.85:[.55,.75,.95][C.lvl]*(C.sex==="f"?.6:1)}

/* ---------- la séance du jour ---------- */
const adv=id=>{for(let g=0;g<6;g++){const n=C.nx[id];if(!n||!EXO[n]||!MAT.ok(EXO[n].q)||banned(n))break;id=n}return id};
function pick(sl,used){const L=SLOT[sl][2].split(" ").filter(i=>EXO[i]&&MAT.ok(EXO[i].q)&&!banned(i)&&!used.has(adv(i)));if(!L.length)return null;
  /* tous les 3 mois, les exercices secondaires tournent ; les gros mouvements restent pour mesurer la force */
  const A=L.filter(q=>!!EXO[q].q===!!EXO[L[0]].q).slice(0,3);let c=L.includes(C.va[sl])?C.va[sl]:SLOT[sl][1]==="main"?L[0]:A[cyc_()%A.length];if(C.lvl===0&&c==="R:bsq"&&L.length>1)c=L[1];return adv(c)}
function rx(sl,id){const x=EXO[id],[g,role]=SLOT[sl],R0=ROLE[role],b=bloc(),h=past(id),lw=h[h.length-1],soft=role==="gai"||fragile(id),it={sl,id,g,role,rest:R0.rest,soft,done:[],why:""};
  let n=R0.n+(role==="gai"?0:Math.max(-1,Math.min(1+Math.min(1,Math.floor(wkN()/52)),C.vol[g]||0)))-(C.lvl===0&&role!=="gai"?1:0)+(pri(g)&&role!=="gai"?1:0)-(C.run&&g==="jam"&&role!=="main"?1:0);it.n=Math.max(2,Math.min(6,n));
  let E=capOf(h);it.old=E;if(E!=null)E*=gapF();
  if(isB(x)){const rg=(x.rg||[[8,15]])[0],free=id==="A:str",hi=free?99:rg[1],u=x.sec?5:1;it.sec=!!x.sec;it.hi=hi;const D=DEG.get(x,C.deg[id]||0);if(D.tp)it.tp=D.tp;it.dg=D.t;
    if(E==null){it.cal=1;it.R=it.G=free?5:rg[0];it.w=null;it.n=Math.min(it.n,role==="gai"?2:3);it.why=soft?(D.t?"Nouveau degré : je remesure.":"Première fois : je mesure ton niveau."):(D.t?"Nouveau degré : je remesure ton niveau.":"Première fois : série test, je veux ton vrai niveau.");return it}
    E=Math.max(0,x.sec?Math.round(E):Math.floor(E+.01));
    if(soft){it.R=Math.max(1,Math.min(hi,E+u));it.G=it.R;if(it.R<=3&&role!=="gai"){it.n=6;it.rest=60}}
    else{it.G=Math.min(hi+u,E+u);it.R=Math.max(1,x.sec?Math.max(5,Math.round(E*.75/5)*5):Math.round(E*.75));if(free&&(E<=4||C.mode[id])){it.n=6;it.R=Math.max(1,E<=4?Math.ceil(E/2):Math.round(E*.6));it.rest=60}}
    it.w=null;it.why=lw?`Ton meilleur niveau : ${E}${x.sec?" s":""}. Aujourd'hui, ${it.G}${x.sec?" s":""}.`:"";
  }else{let [lo,hi]=R0.rg[b];const m=C.mode[id]||0;lo=Math.max(4,lo+m);hi=hi+m;it.sec=!!x.sec;
    if(x.sec){const s=lw?lw.r:x.rg[0][0];lo=x.rg[0][0];hi=x.rg[0][1];let w=lw?lw.w:flo(x.w*scale(),x);if(lw&&lw.r>=hi)w=flo(w+incOf(x),x);it.w=w;it.R=it.G=lw&&lw.r<hi?Math.min(hi,s+5):lo;it.soft=true;it.why=lw?`Dernière fois : ${nb(lw.w)} kg, ${lw.r} s.`:"Première fois : prends le poids indiqué.";it.lo=lo;it.hi=hi;return it}
    it.lo=lo;it.hi=hi;
    if(E==null){it.cal=1;it.w=flo(x.w*scale(),x);it.R=role==="iso"?lo:5;it.G=lo;it.ramp=role!=="iso"?1:0;if(soft&&!it.ramp)it.R=it.G=lo+2;it.n=it.ramp?1:2;it.why="Première fois : on cherche ta vraie charge ensemble.";return it}
    const inc=incOf(x),rv=soft?3:0,at=w=>Math.floor(rOf(E,w)+1e-6)-rv;let w=flo(E/(1+(lo+2+rv)/30),x);
    if(at(w)>hi+1&&at(w+inc)>=Math.max(3,lo-2)||at(w)>=22&&at(w+inc)>=3)w=flo(w+inc,x);
    if(lw&&lw.w&&gapF()===1){w=Math.min(w,Math.max(flo(lw.w*(lw.r>hi+5?1.6:1.1),x),flo(lw.w+inc,x)));if(w<lw.w&&at(lw.w)>=Math.max(3,lo-1))w=lw.w}
    const mx=MAT.max(x.t);if(mx&&w>mx){w=flo(mx,x);it.max=1}
    it.w=w;const c=Math.max(2,Math.min(29,at(w)));it.G=c+1;it.R=soft?it.G:Math.max(2,c-2);
    it.why=lw?`Dernière fois : ${nb(lw.w)} × ${lw.r}. ${w>lw.w?`Tu montes à ${nb(w)} kg.`:w<lw.w?(gapF()<1?"Reprise après coupure, on redescend un peu.":"Charge recalée sur ce que tu as montré."):"Même charge, une répétition de plus."}`:"";
    if(it.max)it.why+=" C'est ta charge maxi ici : freine 4 secondes à la descente."}
  if(C.light){it.n=Math.max(1,Math.ceil(it.n/2));if(it.w!=null)it.w=flo(it.w*.9,x);it.soft=true;it.G=it.R=Math.max(1,x.sec?it.R:Math.min(it.R,Math.round((it.lo||it.R)*1)));it.why="Séance allégée : tu récupères sans t'arrêter."}
  return it}
const dur=its=>Math.round((240+sum(its,i=>i.n*(i.rest+40)+(i.role==="main"&&i.w?150:0)))/60);
function sess(q=C.q,min=C.min){const L=SEM[C.freq],[n,s]=L[q%L.length],used=new Set(),its=[];let sl=s.split(" ");
  sl=sl.slice(0,1).concat(sl.slice(1).map((k,i)=>[k,i-(pri(SLOT[k][0])?2.5:0)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]));
  for(const k of sl){const id=pick(k,used);if(!id)continue;used.add(id);its.push(rx(k,id))}
  /* si le temps manque, on retire d'abord les derniers exercices, jamais les gros mouvements ; le gainage reste s'il peut */
  while(its.length>2&&dur(its)>min){let i=its.length-1;for(let j=its.length-1;j>0;j--)if(its[j].role==="iso"){i=j;break}its.splice(i,1)}
  if(dur(its)>min)its.forEach(i=>{if(i.n>3)i.n=3});
  return {n,its,q}}
const warm=i=>i.role==="main"&&i.w&&!i.cal&&!i.light?[[.5,8],[.75,4]].map(([k,r])=>`${r} × ${nb(flo(i.w*k,EXO[i.id]))}`).join(", puis "):"";

/* ---------- le calendrier et la discipline ---------- */
const d0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()},mon=(t=Date.now())=>{const d=new Date(d0(t));d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()};
const days=t=>Math.round((d0(Date.now())-d0(t))/DAY),inW=m=>C.log.filter(l=>!l.cut&&mon(l.t)===m).length;
function week(){const m=mon(),left=7-(new Date().getDay()+6)%7;if(!C.weeks[m]){C.weeks[m]=C.log.length||Object.keys(C.weeks).length?C.freq:Math.max(1,Math.min(C.freq,Math.ceil(C.freq*left/7)));save()}
  const done=inW(m);return {m,left,goal:C.weeks[m],done,rest:Math.max(0,C.weeks[m]-done)}}
function streak(){let n=0,m=mon();const w=week();if(w.rest===0)n++;for(;;){m=mon(m-3*DAY);if(!C.weeks[m]||inW(m)<C.weeks[m])break;n++}return n}
function order(){const w=week(),l=C.log.length?days(lastT()):99,full=C.freq<=3,pm=mon(w.m-3*DAY),miss=C.weeks[pm]?C.weeks[pm]-inW(pm):0;
  if(l===0)return {go:0,t:"C'est fait.",s:"Mange, bois, dors. Le muscle se construit maintenant."};
  if(!w.rest)return {go:0,t:"Contrat rempli.",s:`${w.goal} séance${w.goal>1?"s":""} sur ${w.goal}. Repose-toi, je t'attends lundi.`,x:1};
  if(l===1&&full&&w.rest<=Math.ceil((w.left-1)/2))return {go:0,t:"Repos aujourd'hui.",s:"Tout le corps a travaillé hier. La prochaine séance est demain.",x:1};
  if(l>21&&C.log.length)return {go:1,t:"Te revoilà.",s:`${l} jours sans séance. J'ai baissé les charges, les séries tests feront le reste. On recommence maintenant.`};
  if(w.rest>w.left)return {go:1,t:"Tu es en retard.",s:`${w.rest} séances à faire, ${w.left} jour${w.left>1?"s":""} devant toi. Tu ne rattraperas pas tout, mais celle d'aujourd'hui, tu la fais.`};
  if(w.rest===w.left)return {go:1,t:"Aujourd'hui, pas le choix.",s:`${w.rest} séance${w.rest>1?"s":""} à faire et ${w.left} jour${w.left>1?"s":""} pour les faire.`};
  if(miss>0&&w.done===0&&C.log.length)return {go:1,t:"On reprend.",s:`Semaine dernière : ${miss} séance${miss>1?"s":""} manquée${miss>1?"s":""}. Elle${miss>1?"s ne sont pas effacées":" n'est pas effacée"}, on reprend là où tu t'es arrêté.`};
  if(C.light)return {go:1,t:"Séance allégée.",s:"Tes chiffres ont baissé. On garde le rendez-vous, on réduit la dose."};
  return {go:1,t:C.log.length?"Au travail.":"On commence.",s:C.log.length?`Encore ${w.rest} séance${w.rest>1?"s":""} cette semaine, ${w.left} jours pour les faire.`:"Première semaine : je mesure ce que tu vaux vraiment. Donne tout sur les séries tests."}}
const trend=()=>{const a=[];C.log.slice(-4).forEach(l=>{if(!l.light)l.ex.forEach(e=>{if(e.p)a.push(e.v/e.p-1)})});return a.length>3?sum(a)/a.length*100:null};

/* ---------- sons, écran, figures ---------- */
let AC=null;function ac(){try{AC=SON.ctx()}catch(e){}return AC}
function tone(f,d=.12,v=.25,type="sine"){if(!C.snd||!ac())return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(SON.out());o.start(t);o.stop(t+d+.05)}
const gong=()=>{tone(98,2,.5);tone(147,1.6,.28);tone(196,1.1,.18,"triangle");tone(294,.5,.08)};
let WL=null;async function wake(on){try{if(on&&!WL&&document.visibilityState==="visible"){WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>WL=null)}else if(!on&&WL){await WL.release();WL=null}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(C.cur)wake(true);else if(!SUB){draw(false);citePop()}}});
const TP=x=>x.tp||[3,1,1,1];
function cyc(tp,t){const [e,b,c,h]=tp;t%=e+b+c+h;const z=k=>k<=0?0:k>=1?1:k*k*(3-2*k);if(t<c)return z(t/c);t-=c;if(t<h)return 1;t-=h;return t<e?1-z(t/e):0}
const HOLD=/^(hang|farm|splank|wall|wring|latc)$/,fig=(x,c="fig")=>`<svg class="${c}" viewBox="0 0 240 180" aria-hidden="true" data-f="${x.f}" data-t="${TP(x)}" data-s="${x.sec&&HOLD.test(x.f)?1:""}">${FIG.draw(x.f,.6)}</svg>`,ico=x=>`<svg viewBox="0 0 240 180" aria-hidden="true">${FIG.draw(x.f,.75)}</svg>`;
let lastF=0;function loop(ts){if(ts-lastF>32){lastF=ts;document.querySelectorAll("svg[data-f]").forEach(s=>{const r=s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;s.innerHTML=FIG.draw(s.dataset.f,s.dataset.s?ts/1000:cyc(s.dataset.t.split(",").map(Number),ts/1000))})}requestAnimationFrame(loop)}

/* ---------- écrans ---------- */
const go=h=>{$("#v").innerHTML=h};
const chips=(a,v,l)=>`<div class="ch">${l.map(([k,t])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${Array.isArray(v)?v.includes(k):String(v)===String(k)}">${t}</button>`).join("")}</div>`;
const st=(lab,a,v,step)=>`<div class="st"><button data-n="${a}" data-v="${-step}" aria-label="Moins, ${lab}">−</button><label>${lab}<input class="n" inputmode="decimal" data-i="${a}" value="${nb(v)}"></label><button data-n="${a}" data-v="${step}" aria-label="Plus, ${lab}">+</button></div>`;
const ld=(i,x=EXO[i.id])=>i.w==null?(x.lb||(/^(fp|rext|pome|fext|pallof|apart|tve|tracb)$/.test(x.f)||x.q==="ela"?"élastique":"poids du corps")):`${nb(i.w)} kg${x.t==="h"&&!x.one&&!/un bras|un haltère|gobelet|une jambe|Pull-over|valise/i.test(x.n)?" par main":""}`;
const u=(i,r)=>r+(i.sec?" s":"");
const line=i=>`<button class="li" data-a="ex" data-v="${i.id}">${ico(EXO[i.id])}<div><b>${EXO[i.id].n}</b><br><span class="s">${i.cal?"mesure de ton niveau":i.soft?`${i.n} × ${u(i,i.R)}`:`${i.n-1} × ${u(i,i.R)}, puis ${u(i,i.G)} en test`}</span></div><span class="n">${i.cal&&i.w!=null?"":i.w==null?"":nb(i.w)+" kg"}</span></button>`;
/* phrase du jour : une par jour, gardée dans C.cites. D'abord les légendes débloquées, puis les leçons du coach, puis les autres légendes ; ensuite la plus ancienne revient. */
const dk=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
function cite(){const d=dk(Date.now());C.cites=C.cites||[];let c=C.cites.find(x=>x.d===d);if(c)return c;
  const r=Math.max(1,rank()),leg=L=>L.flatMap(l=>l.q.map(t=>({k:l.k,t}))),seen=new Set(C.cites.map(x=>x.t)),n=Math.floor(d0(Date.now())/DAY),A=leg(PANTH.slice(0,r)).filter(x=>!seen.has(x.t)),B=LECONS.map(t=>({k:"",t})).filter(x=>!seen.has(x.t)),Z=leg(PANTH.slice(r)).filter(x=>!seen.has(x.t));
  const P=A.length&&(n%2||!B.length)?A:B.length?B:Z;c=P.length?P[n*7%P.length]:C.cites[C.cites.length-1];
  if(!c)return {t:LECONS[0],k:""};C.cites=C.cites.filter(x=>x.t!==c.t);c={d,k:c.k,t:c.t};C.cites.unshift(c);save();return c}
const qui=c=>{const l=PANTH.find(p=>p.k===c.k);return l?"L'esprit de "+l.n:"Leçon du coach"};
/* au premier passage de la journée, la phrase s'affiche en grand */
function citePop(){if(!C.ok||C.cur||SUB||C.citeSeen===dk(Date.now()))return;const c=cite();C.citeSeen=c.d;save();const e=$("#cp");e.hidden=false;e.innerHTML=`<p class="s">${new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</p><p class="ord">${c.t}</p><p class="s">${qui(c)}</p><div class="gap"><button class="btn" data-a="cpx">C'est parti</button><button class="btn sec" data-a="cpl">Toutes mes citations (${C.cites.length})</button></div>`;e.querySelector(".btn").focus({preventScroll:true})}
/* tractions du jour : petit entretien quotidien, à part du programme */
function daily(){if(!MAT.has("trac"))return "";const r=rd("muscu-rappel"),t=d0(Date.now()),ok=r&&r.log&&r.log.some(l=>d0(l.t)===t)||C.log.some(l=>d0(l.t)===t&&l.ex.some(e=>/^A:/.test(e.id)));return `<a class="day" href="rappel/?eveil"><b>Tractions du jour</b><span>${ok?"✓ Fait":"Lancer ›"}</span></a>`}
function kneeRow(){const k=rd("muscu-charniere");if(!k||!k.ck)return "";const t=d0(Date.now()),ok=k.log.some(l=>d0(l.t)===t);return `<a class="day" href="charniere/?eveil"><b>Genou</b><span>${ok?"✓ Fait":k.ck.some(c=>d0(c.t)===t)?"Voir ›":"Bilan du matin ›"}</span></a>`}
function home(){if(!C.ok)return setup();
  if(C.cur)return go(`<p class="s">Éveil</p><h1 class="ord">Tu n'as pas fini.</h1><p class="lead">${C.cur.n}, exercice ${C.cur.i+1} sur ${C.cur.its.length}.</p><button class="btn" data-a="resume">Reprendre la séance</button><button class="btn sec" style="margin-top:12px" data-a="stopq">Arrêter là</button>`);
  const o=order(),w=week(),s=sess(),k=streak(),exp=Object.keys(C.zt).filter(z=>C.zt[z]<=Date.now()),c=cite();
  go(`<div class="top"><p class="s">Éveil, semaine ${wkN()} · ${BLOC[bloc()][0].toLowerCase()}</p><button class="lk" data-a="set">Réglages</button></div>
  <h1 class="ord">${o.t}</h1><p class="lead">${o.s}</p>
  <div class="wk" role="img" aria-label="${w.done} séances faites sur ${w.goal} cette semaine">${Array.from({length:Math.max(w.goal,w.done)},(_,i)=>`<i class="${i<w.done?"ok":""}">${i<w.done?"✓":i+1}</i>`).join("")}</div>${k>1?`<p class="s">${k} semaines de suite tenues.</p>`:""}
  ${daily()}${kneeRow()}
  ${exp.map(z=>`<div class="box"><b>${ZONE[z].n} : la douleur est partie ?</b>${chips("zt:"+z,"",[["ok","Oui, partie"],["no","Non, encore là"]])}</div>`).join("")}
  <h2>${o.go?"Ta séance":"La prochaine"} : ${low(s.n)}</h2>${o.go?`<button class="btn" data-a="start">Commencer · ${dur(s.its)} min</button>`:""}
  <div style="margin:10px 0">${s.its.map(line).join("")}</div>
  ${o.go?`<div class="gap"><button class="btn sec" data-a="court">Je n'ai que 25 minutes</button><button class="btn sec" data-a="nope">Je n'ai pas envie, ou ça ne va pas</button><button class="btn sec" data-a="man">Déjà faite, sans l'appli</button></div>`:o.x?`<button class="btn sec" data-a="start">M'entraîner quand même</button>`:""}
  ${C.jr.length?`<h2>Ce que j'ai décidé</h2><ul class="jr">${C.jr.slice(0,3).map(j=>`<li>${j.x}</li>`).join("")}</ul>`:""}
  <p class="cit">${c.t}<br><span class="s">${qui(c)}</span><br><button class="lk" data-a="cpl">Toutes mes citations (${C.cites.length})</button></p>
  <a class="btn sec" style="display:grid;place-items:center;text-decoration:none" href="atlas/?eveil">Travailler un muscle précis (Atlas)</a>`)}

/* le refus : la fatigue ne change rien, la douleur et la maladie si */
function nope(){go(`<h1>Dis-moi.</h1><div class="gap" style="margin-top:22px"><button class="big" data-a="tired"><b>Fatigué, pas envie, pas le moral</b><span>Courbatures comprises</span></button><button class="big" data-a="pain"><b>Une articulation me fait mal</b><span>Douleur vive, précise, qui gêne le mouvement</span></button><button class="big" data-a="sick"><b>Malade</b><span>Fièvre, vertiges, malaise, douleur dans la poitrine</span></button><button class="btn sec" data-a="${C.cur?"resume":"home"}">Retour</button></div>`)}
function tired(){const t=trend();go(`<h1 class="ord">Je t'entends. On y va quand même.</h1><p class="lead">${t==null?"Je n'ai pas encore assez de séances pour juger ta fatigue. Ton premier exercice me le dira mieux que toi.":t>=0?`Sur tes dernières séances, tes performances montent de ${nb(Math.max(.1,t))} %. Ton corps suit. C'est ta tête qui négocie.`:`Tes performances baissent de ${nb(-t)} % en ce moment. Je le surveille : si ça se confirme sur la barre, c'est moi qui réduirai la séance.`}</p><p class="lead">Fais l'échauffement et le premier exercice. Si tes chiffres chutent vraiment, je coupe des séries. Sinon, tu finis.</p><button class="btn" data-a="${C.cur?"resume":"start"}">J'y vais</button><button class="btn sec" style="margin-top:12px" data-a="${C.cur?"home":"court"}">${C.cur?"Retour":"D'accord, mais en 25 minutes"}</button>`)}
function pain(){go(`<h1>Où ?</h1><p class="lead">Je retire ce qui charge cette articulation pendant 7 jours. Le reste, on le travaille.</p><div class="ch">${Object.keys(ZONE).map(z=>`<button data-a="hurt" data-v="${z}">${ZONE[z].n}</button>`).join("")}</div><p class="box">Douleur après un choc, gonflement, perte de force ou fourmillements : pas de séance, va voir un médecin.</p><button class="btn sec" data-a="${C.cur?"resume":"home"}">Retour</button>`)}
function sick(){go(`<h1 class="ord">Là, tu t'arrêtes.</h1><p class="lead">S'entraîner malade ne rend pas plus fort. La séance reste en tête de liste, tu la feras quand tu iras mieux.</p><p class="box"><b>Douleur dans la poitrine, essoufflement anormal ou malaise pendant l'effort : appelle le 15 ou le 112 maintenant.</b></p><button class="btn" data-a="${C.cur?"stop":"home"}">Compris</button>`)}

/* ---------- séance ---------- */
function start(min){const s=sess(C.q,min||C.min);C.cur={t:Date.now(),n:s.n,q:s.q,i:0,its:s.its,rest:null,short:min?1:0,msg:""};C.cur.its.forEach(prep);SUB="run";save();wake(true);ac();draw()}
function prep(i){i.inp=i.done.length&&i.cal?i.inp:i.R;return i}
const it=()=>C.cur.its[C.cur.i],isTest=i=>!i.soft&&!i.ramp&&(i.cal?i.done.length===0:i.done.length===i.n-1);
const solo=i=>/^(P:dcb|R:bsq)$/.test(i.id);
function run(){const c=C.cur,i=it(),x=EXO[i.id],full=i.over,t=isTest(i),W=i.done.length===0?warm(i):"";
  const goal=i.ramp?5:t?i.G:i.R;
  go(`<div class="top"><span class="s">Exercice ${c.i+1} sur ${c.its.length}</span><button class="lk" data-a="nope">Ça ne va pas</button></div>
  ${c.msg&&!full?`<p class="box" role="status">${c.msg}</p>`:""}
  <h1 style="margin:4px 0 12px">${x.n}</h1>${full?"":fig(x)}
  ${full?`<p class="ord2">${i.verd}</p><button class="btn" style="margin-top:22px" data-a="next">${c.i+1<c.its.length?`Suivant : ${EXO[c.its[c.i+1].id].n}`:"Terminer la séance"}</button>`:
  i.ask?`<p class="ord2">${u(i,i.ask)}. ${i.soft?"Il t'en restait au moins 3 ?":"La suivante serait passée ?"}</p><div class="gap" style="margin-top:16px">${i.soft?`<button class="btn" data-a="ans" data-v="0">Oui, au moins ${i.sec?"10 s":"3"}</button><button class="btn sec" data-a="ans" data-v="1">Non, c'était dur</button>${i.w!=null&&!i.sec?`<button class="btn sec" data-a="ans" data-v="2">Beaucoup plus, c'était léger</button>`:""}`:`<button class="btn" data-a="ans" data-v="0">Non, j'étais au bout</button><button class="btn sec" data-a="ans" data-v="1">Oui, j'en avais encore</button>`}</div>`:
  i.push?`<p class="ord2">Alors ce n'est pas fini.</p><p class="lead">Souffle 20 secondes, reprends la même charge et fais ce qu'il reste. Propre, jusqu'au bout.</p>${st("Répétitions en plus","rep",i.inp,1)}<button class="btn" style="margin-top:14px" data-a="ok">Valider</button>`:
  `<p class="kg n">${i.w==null?"":nb(i.w)+" kg × "}${t&&i.cal?"max":u(i,goal)}${t&&!i.cal?"<sup>+</sup>":""}</p>
  <p class="s" style="margin-bottom:10px">${i.w!=null?(/par main/.test(ld(i))?"par main · ":""):ld(i)+" · "}${i.sec?"maintien":`tempo ${(i.tp||TP(x)).join("-")}`}${x.side?" · de chaque côté":""} · série ${i.done.length+1}${i.ramp?"":` sur ${i.n}`}</p>
  ${t?`<p class="box test"><b>Série test.</b> ${i.cal?`Fais le maximum ${i.sec?"de secondes":"de répétitions propres"}.${i.w!=null?" À 20, arrête-toi : c'est trop léger.":""}`:`Objectif ${u(i,i.G)}. Si tu peux en faire plus, tu en fais plus.`} ${solo(i)?"Sécurités du rack réglées. Tu t'arrêtes quand tu n'es plus sûr de remonter la suivante.":"Tu t'arrêtes quand la technique casse, pas avant."}</p>`:i.ramp?`<p class="box"><b>On cherche ta charge.</b> 5 répétitions propres, puis dis-moi.</p>`:i.soft&&i.role!=="gai"&&fragile(i.id)?`<p class="box">Zone fragile : garde 3 répétitions en réserve, sans douleur.</p>`:""}
  ${i.dg?`<p class="box"><b>${i.dg}</b></p>`:""}${W?`<p class="box"><b>Échauffement :</b> ${W} kg.</p>`:""}
  ${i.ramp?`<div class="gap"><button class="btn" data-a="ramp" data-v="0">Facile, j'en avais plein d'autres</button><button class="btn sec" data-a="ramp" data-v="1">Ça devient sérieux</button><button class="btn sec" data-a="ramp" data-v="2">Je n'ai pas réussi les 5</button></div>`:
  `${st(i.sec?"Secondes faites":"Répétitions faites","rep",i.inp,i.sec?5:1)}<button class="btn" style="margin-top:14px" data-a="ok">${t?"Valider le test":"Série faite"}</button>${i.sec?`<button class="btn sec" style="margin-top:10px" data-a="chrono">Lancer le chrono</button>`:""}`}
  ${i.why?`<p class="s" style="margin-top:14px">${i.why}</p>`:""}`}
  ${full||i.ask?"":`<div class="sets">${(i.ramp?i.done.concat(null):Array.from({length:Math.max(i.n,i.done.length)},(_,k)=>i.done[k])).map((d,k)=>`<div class="${d?"ok":k===i.done.length?"now":""}">${d?`<b class="n">${d.w==null?"":nb(d.w)+" × "}${u(i,d.r)}</b>`:!i.ramp&&!i.soft&&(i.cal?k===0:k===i.n-1)?"Test":"Série "+(k+1)}</div>`).join("")}</div>
  <details><summary>Exécution</summary><div><ul>${x.c.map(q=>`<li>${q}</li>`).join("")}</ul><p class="s"><b>Erreur fréquente :</b> ${x.e}</p></div></details>
  <div class="gap" style="margin-top:16px">${i.done.length?`<button class="btn sec" data-a="undo">Corriger la série d'avant</button>`:""}${i.w!=null?`<button class="btn sec" data-a="poids">Je n'ai pas ce poids exact</button>`:""}<button class="btn sec" data-a="stopq">Arrêter la séance</button></div>`}`)}
const rest=(i,s)=>{C.cur.rest={e:Date.now()+s*1e3,b:9}};
function ramp(v){const i=it(),x=EXO[i.id];C.cur.msg="";i.done.push({w:i.w,r:v==="2"?3:5,ramp:1});
  if(v==="2"){i.w=flo(i.w*.85,x);i.ramp=0}else if(v==="1"||i.done.length>=6){i.w=flo(Math.max(i.w,i.w*1.03),x);i.ramp=0}else i.w=Math.max(flo(i.w*(i.done.length>2?1.15:1.25),x),i.w+incOf(x));
  const mx=MAT.max(x.t);if(mx&&i.w>=mx){i.w=flo(mx,x);i.ramp=0}
  if(!i.ramp){if(i.soft){if(v==="1")i.w=flo(i.w*.9,x);i.R=i.G=i.lo}i.old2=i.done;i.done=[];i.n=2;i.inp=i.lo;rest(i,150)}else rest(i,75);save();ac();draw()}
/* mesure retenue : e1RM pour une charge, répétitions ou secondes sinon */
const val=(i,w,r)=>w==null?r:EXO[i.id].sec?w*(1+r/100):e1(w,r);
function ok(){const i=it(),x=EXO[i.id],r=Math.max(0,Math.round(i.inp)),c=C.cur;c.msg="";
  if(i.cal&&!i.ramp&&!i.push&&i.w!=null&&!i.sec&&!i.done.length&&r>=20&&!(MAT.max(x.t)&&i.w>=MAT.max(x.t))){i.w=Math.max(flo(i.w*1.4,x),i.w+incOf(x));i.inp=i.R;c.msg=`Trop léger. On monte à ${nb(i.w)} kg et tu recommences.`;rest(i,75);save();ac();return draw()}
  if(i.push){i.push=0;i.res.r2=r;i.res.v=val(i,i.res.w,i.res.r+Math.min(3,r));return close(i,true)}
  const t=isTest(i),lastS=i.done.length===i.n-1;i.done.push({w:i.w,r,t:t?1:0});
  if(t||i.soft&&lastS){if(C.light){i.res={w:i.w,r,v:val(i,i.w,r)};return close(i)}if(r===0){i.res={w:i.w,r:0,v:val(i,i.w,0)};return close(i)}i.ask=r;c.rest=null;save();ac();return draw()}
  if(!i.sec&&i.w!=null&&r<=i.R-2){const w=flo(i.w*.95,x);if(w<i.w){i.w=w;c.msg=`Il en manque ${i.R-r}. Série suivante à ${nb(w)} kg, et tu fais le compte.`}}
  i.inp=isTest(i)?i.G:i.R;if(i.done.length>=i.n){save();return close(i)}
  rest(i,i.rest);save();ac();draw()}
function ans(v){const i=it(),r=i.ask,no=v==="1";i.ask=0;
  if(i.soft){i.res={w:i.w,r,v:i.w==null||i.sec?val(i,i.w,no?Math.max(1,r-(i.sec?5:1)):r):e1(i.w,r+(no?1:v==="2"?6:3))};return close(i)}
  i.res={w:i.w,r,v:val(i,i.w,r)};
  if(no&&!i.sec){if(solo(i)||fragile(i.id)){i.res.v=val(i,i.w,r+2);return close(i,true)}i.push=1;i.inp=1;rest(i,20);save();return draw()}
  if(no){i.res.v=val(i,i.w,r+5);return close(i,true)}
  close(i)}
/* fin d'exercice : verdict chiffré, puis décision pour la prochaine fois */
function close(i,held){const x=EXO[i.id],c=C.cur,o=i.old,v=i.res?i.res.v:null,left=i.cal&&!i.soft&&i.done.length<i.n;
  if(left){/* après la mesure, une série de travail calée dessus */if(i.w!=null){const w=flo(v/(1+(i.lo+2)/30),x);i.w=w;i.R=i.lo}else i.R=Math.max(1,x.sec?Math.round(v*.75/5)*5:Math.round(v*.75));if(i.sec)i.R=Math.max(5,i.R);i.inp=i.R;c.msg=`Niveau mesuré : ${vt(i,v)}. ${i.n-1>1?"Séries":"Dernière série"} de travail avec ça.`;rest(i,i.rest);save();return draw()}
  i.over=1;const more=held?" Et tu en gardais encore : la prochaine fois, je te charge davantage.":"";
  if(v==null||i.cal&&!o)i.verd=v==null?"Fait.":`Niveau mesuré : ${vt(i,v)}. Je construis la suite là-dessus.`;
  else if(C.light)i.verd="Propre. On remonte bientôt.";
  else if(i.soft)i.verd=v>=o?"Tenu sans forcer. On ajoute un peu la prochaine fois.":"C'était assez. Même dose la prochaine fois.";
  else if(i.res.r>i.G)i.verd=`${u(i,i.res.r)} au lieu de ${i.G}. Tu valais plus que ce que tu croyais.${more}`;
  else if(i.res.r===i.G)i.verd=`Objectif tenu.${more||" On monte la prochaine fois."}`;
  else if(v>=o*.97)i.verd=`Il en manquait ${i.G-i.res.r}. Même combat la prochaine fois, et tu la passes.${more}`;
  else i.verd=`En dessous de ton niveau. Une fois, ça arrive. Deux fois, je recale la charge.${more}`;
  if(!C.light&&o&&v!=null&&!i.soft&&v<o*.9&&!c.cut&&!i.cal){c.cut=1;c.its.slice(c.i+1).forEach(q=>{if(q.n>2){q.n--}});i.verd+=" Baisse nette aujourd'hui : je retire une série aux exercices suivants."}
  if(c.i+1<c.its.length)rest(i,Math.min(120,i.rest));else c.rest=null;save();ac();draw()}
const vt=(i,v)=>i.w==null?`${Math.floor(v)}${i.sec?" secondes":" répétitions"}`:i.sec?`${nb(i.w)} kg`:`1RM estimé ${nb(v)} kg`;
function next(){const c=C.cur;if(c.i+1<c.its.length){c.i++;c.msg="";save();draw()}else finish()}

/* ---------- fin de séance : enregistrer, comparer, décider ---------- */
function finish(man){const c=man||C.cur,at=c.at||Date.now(),ex=c.its.filter(i=>i.res||i.done.length&&i.over).map(i=>({id:i.id,sl:i.sl,w:i.res?i.res.w:i.w,r:i.res?i.res.r:i.R,g:i.G,v:i.res?i.res.v:i.old||0,p:i.cal?0:i.old||0,soft:i.soft?1:0,lo:i.lo||i.R,hi:i.hi||i.G,sets:(i.old2||[]).concat(i.done).map(d=>({w:d.w,r:d.r,t:d.t?1:0}))}));
  if(!ex.length){C.cur=null;SUB=null;save();wake(false);return draw()}
  const sn=JSON.parse(JSON.stringify(Object.assign({},C,{log:[],cur:null,und:null}))),fromN=n=>Math.floor(n/C.freq),jr=[],rec=[],J=t=>jr.push({t:at,x:t}),lt=C.light>0;
  const total=c.its.length,cut=ex.length*2<total?1:0;C.log.push({t:at,d:man?0:Date.now()-c.t,n:c.n,q:c.q,man:man?1:0,light:lt?1:0,part:ex.length<total?`${ex.length}/${total}`:"",cut,ex});C.log.sort((a,b)=>a.t-b.t);
  sync(at,ex,lt);
  if(!lt)ex.forEach(e=>{const x=EXO[e.id];if(e.p&&e.v>e.p*1.001&&!e.soft)rec.push(`${x.n} : ${x.sec||e.w==null?`${Math.floor(e.v)}${x.sec?" s":" répétitions"}`:`1RM estimé ${nb(e.v)} kg`}`);
    if(isB(x)&&e.id!=="A:str"){const hi=(x.rg||[[8,15]])[0][1];
      if(e.v>=hi){const nx=x.next&&EXO[x.next]&&MAT.ok(EXO[x.next].q)&&!banned(x.next)?x.next:0;if(nx){C.nx[e.id]=nx;J(`${x.n} : maîtrisé. Tu passes à « ${EXO[nx].n} ».`)}else if(/trac ela/.test(x.q||"")){C.from[e.id]=at;J(`${x.n} : prends un élastique un cran plus fin. Si tu n'en as pas de plus fin, essaie sans.`)}else if(/élastique/i.test(x.n)){C.from[e.id]=at;J(`${x.n} : prends un élastique plus fort la prochaine fois. On repart à ${(x.rg||[[8]])[0][0]}.`)}
        else{const n=C.deg[e.id]||0,mx=SLOT[e.sl][1]==="gai"?2:e.soft?3:DEG.max(x);if(n<mx){C.deg[e.id]=n+1;C.from[e.id]=at;J(`${x.n} : maximum atteint, je durcis. ${DEG.get(x,n+1).t}`)}}}}
    if(e.id==="A:str"&&e.v<1){C.va.ver=SLOT.ver[2].split(" ").find(q=>q!=="A:str"&&MAT.ok(EXO[q].q)&&!banned(q));C.from[e.id]=at;J("Pas encore de traction stricte : on construit la force au tirage, je te reteste dans 4 semaines.");C.retest=C.q+4*C.freq}
    /* plateau : trois passages qui ne font pas mieux que les trois d'avant → autre fourchette, puis autre exercice */
    if(e.soft||C.stag[e.id]>at)return;const h=past(e.id).filter(q=>q.t>(C.stag[e.id]||0)),k=h.length;const av=a=>sum(a,q=>q.v)/a.length;const z=wkN()>52?4:3;if(k>=2*z&&av(h.slice(-z))<=av(h.slice(-2*z,-z))*1.005){C.stag[e.id]=at;
      if(e.id==="A:str"){C.mode[e.id]=C.mode[e.id]?0:1;J(C.mode[e.id]?"Tractions : tu plafonnes. On passe en clusters, plus de séries courtes avec peu de repos.":"Tractions : retour aux séries longues, avec ce que les clusters ont construit.")}
      else if(!isB(x)&&!C.mode[e.id]){C.mode[e.id]=e.lo>=8?-3:3;J(`${x.n} : tu plafonnes. Je change le stimulus, on passe en séries plus ${C.mode[e.id]<0?"lourdes":"longues"}.`)}
      else{C.mode[e.id]=0;const L=SLOT[e.sl][2].split(" ").filter(q=>EXO[q]&&MAT.ok(EXO[q].q)&&!banned(q)),k0=L.findIndex(q=>adv(q)===e.id),o=L.slice(k0+1).concat(L.slice(0,Math.max(0,k0))).find(q=>adv(q)!==e.id&&!ex.some(z=>z.id===adv(q)));if(o){C.va[e.sl]=o;J(`${x.n} : toujours bloqué. Je le remplace par « ${EXO[adv(o)].n} » pour relancer.`)}}}});
  if(C.retest&&C.q>=C.retest){delete C.va.ver;C.retest=0;J("On reteste les tractions strictes à la prochaine séance de dos.")}
  if(lt){C.light--;if(!C.light)J("Semaine allégée terminée. Les charges remontent.")}
  else{/* fatigue réelle : la moitié des mouvements en baisse sur deux séances */
    const L=C.log.filter(l=>!l.light).slice(-2).flatMap(l=>l.ex).filter(e=>e.p&&!e.soft),dn=L.filter(e=>e.v<e.p*.96).length;
    if(L.length>=4&&dn/L.length>=.5&&C.q-C.lightAt>=3*C.freq){C.light=C.freq;C.lightAt=C.q;J(`${dn} mouvements sur ${L.length} en baisse sur deux séances. Ce n'est pas de la flemme, c'est de la récupération : je divise le volume par deux pour ${C.freq} séances.`)}}
  if(!cut)C.q=Math.max(C.q,c.q)+1;
  if(!cut&&C.q%C.freq===0&&!lt)review(J);
  const b0=Math.floor(fromN(C.q-1)%12/4);if(!cut&&C.q>1&&bloc()!==b0)J(`Nouveau bloc : ${BLOC[bloc()][0].toLowerCase()}, ${BLOC[bloc()][1]}.`);
  if(!cut&&C.q>1&&C.q%C.freq===0&&(wkN()-1)%12===0)cycle(J);
  if(!cut&&C.q>1&&C.q%C.freq===0&&(wkN()-1)%52===0)year(J);
  /* au-delà de 13 mois, on garde les résultats, plus le détail des séries */
  C.log.forEach(l=>{if(!l.z&&Date.now()-l.t>400*DAY){l.z=1;l.ex.forEach(e=>{delete e.sets})}});
  C.jr=jr.concat(C.jr).slice(0,60);C.und={t:at,st:sn};const r0=rank0;C.cur=null;save();wake(false);const nr=rank();SUB={end:{n:c.n,ex,rec,jr,leg:nr>r0?PANTH[nr-1]:null,part:ex.length<total,cut}};rank0=nr;draw()}
/* nouveau cycle : gains de chaque groupe sur 12 semaines, le plus lent devient la priorité */
const gains=(from,to)=>{const B={};C.log.slice(from,to).forEach(l=>{if(!l.light)l.ex.forEach(e=>{if(e.v>0&&SLOT[e.sl])(B[e.id]=B[e.id]||{g:SLOT[e.sl][0],v:[]}).v.push(e.v)})});return B};
function cycle(J){const B=gains(-12*C.freq),G={};for(const i in B){const v=B[i].v,g=B[i].g;if(v.length>3&&g!=="tro"&&g!=="avb")(G[g]=G[g]||[]).push(sum(v.slice(-2))/sum(v.slice(0,2))-1)}
  const R=Object.keys(G).map(g=>[g,sum(G[g])/G[g].length*100]).sort((a,b)=>a[1]-b[1]);C.mode={};const v=C.va.ver;C.va=v&&C.retest?{ver:v}:{};C.auto="";
  if(R.length>1&&!C.prio.includes(R[0][0]))C.auto=R[0][0];
  J(`Cycle ${cyc_()+1} : les exercices secondaires changent, les gros mouvements restent.${C.auto?` Ton point le plus lent, c'est ${low(GR[C.auto])} (${R[0][1]>=0?"+":"−"}${nb(Math.abs(R[0][1]))} % en 12 semaines, contre ${R[R.length-1][1]>=0?"+":"−"}${nb(Math.abs(R[R.length-1][1]))} % pour ${low(GR[R[R.length-1][0]])}). J'en fais la priorité.`:""}`)}
function year(J){const n=Math.round((wkN()-1)/52),B=gains(-52*C.freq),T=Object.keys(B).filter(i=>B[i].v.length>7&&!isB(EXO[i])).map(i=>[i,(sum(B[i].v.slice(-3))/sum(B[i].v.slice(0,3))-1)*100]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  if(C.lvl<2)C.lvl++;J(`Bilan de l'année ${n} : ${C.log.filter(l=>!l.cut).length} séances au total.${T.length?` Tes plus gros gains : ${T.map(([i,p])=>`${low(EXO[i].n)} +${nb(p)} %`).join(", ")}.`:""} On ouvre l'année ${n+1} avec des paliers plus fins et plus de volume là où tu l'encaisses.`)}
/* bilan de chaque semaine d'entraînement : le nombre de séries suit la réponse de chaque muscle */
function review(J){const L=C.log.filter(l=>!l.light).slice(-2*C.freq);if(C.q<2*C.freq)return;
  Object.keys(GR).forEach(g=>{if(g==="tro")return;const E=L.flatMap(l=>l.ex).filter(e=>SLOT[e.sl]&&SLOT[e.sl][0]===g&&e.p);if(E.length<3)return;const d=sum(E,e=>e.v/e.p-1)/E.length,a=C.vol[g]||0;
    if(d<-.03&&a>-1){C.vol[g]=a-1;J(`${GR[g]} : en baisse, une série de moins par exercice.`)}else if(Math.abs(d)<=.004&&a<1+Math.min(1,Math.floor(wkN()/52))){C.vol[g]=a+1;J(`${GR[g]} : ça stagne et tu récupères. Une série de plus par exercice.`)}})}
/* les applis d'Atlas reçoivent les séries : une seule progression */
function sync(at,ex,lt){if(lt)return;const by={};ex.forEach(e=>{const x=EXO[e.id];(by[x.a]=by[x.a]||[]).push({id:x.i,k:"",lo:e.lo,hi:e.hi,rir:e.soft?3:1,sets:e.sets.filter(s=>s.r>0).map(s=>({w:s.w==null?null:s.w,r:s.r,rir:s.t?0:e.soft?3:2}))})});
  for(const a in by){const S=rd("muscu-"+a)||{v:1,ok:0,log:[]};S.log=S.log||[];const E=by[a].filter(e=>e.sets.length);if(!E.length)continue;S.log.push({t:at,d:0,man:0,wk:S.wk||1,cyc:S.cyc||1,s:"coach",name:"Avec Éveil",pain:0,soft:0,de:0,m:1,ex:E});S.log=S.log.filter(l=>l.s!=="coach"||at-l.t<120*DAY);S.log.sort((p,q)=>p.t-q.t);wr("muscu-"+a,S)}}
function undo(){const U=C.und;if(!U)return;const log=C.log.filter(l=>l.t!==U.t);for(const k in APPS){const n="muscu-"+APPS[k],S=rd(n);if(S&&S.log){S.log=S.log.filter(l=>!(l.s==="coach"&&l.t===U.t));wr(n,S)}}C=Object.assign(U.st,{log,und:null,cites:C.cites,citeSeen:C.citeSeen});rank0=rank();save();draw()}
function end(){const E=SUB.end;go(`<h1 class="ord">${E.part?"Séance écourtée.":E.rec.length>1?"Ça, c'est une séance.":"Séance faite."}</h1><p class="lead">${E.part?E.cut?"Moins de la moitié est faite : elle ne compte pas, et elle reste la prochaine à faire.":"C'est noté. Les exercices non faits ne comptent pas.":E.rec.length?`${E.rec.length} record${E.rec.length>1?"s":""} aujourd'hui.`:"Rien de spectaculaire, et c'est normal. C'est la répétition qui construit."}</p>
  ${E.leg?`<div class="box"><b>Panthéon : ${E.leg.n} débloqué.</b><br><button class="lk" data-a="leg" data-v="${E.leg.k}">Lire son histoire</button></div>`:""}
  ${E.rec.length?`<h2>Records</h2><ul>${E.rec.map(r=>`<li>${r}</li>`).join("")}</ul>`:""}${E.jr.length?`<h2>Ce que je change</h2><ul class="jr">${E.jr.map(j=>`<li>${j.x}</li>`).join("")}</ul>`:""}
  <h2>Prochaine séance</h2><p>${sess().n}. ${sess().its.slice(0,3).map(i=>EXO[i.id].n).join(", ")}.</p><button class="btn" style="margin-top:22px" data-a="home">Fermer</button>`)}
function manV(){const s=sess();go(`<h1>${s.n}</h1><p class="lead">Tu l'as faite sans moi ? Je la note.</p><h2>C'était quand ?</h2>${chips("mday",SUB.d||0,[[0,"Aujourd'hui"],[1,"Hier"],[2,"Avant-hier"]])}<h2>Tu as tenu les chiffres ?</h2><div class="gap"><button class="btn sec" data-a="mok" data-v="1">J'ai fait mieux que prévu</button><button class="btn" data-a="mok" data-v="0">Oui, comme prévu</button><button class="btn sec" data-a="mok" data-v="-2">Non, je n'ai pas tout passé</button><button class="btn sec" data-a="home">Retour</button></div><p class="s" style="margin-top:14px">Sans série test mesurée ici, je garde tes charges et je vérifie à la prochaine.</p>`)}
function mok(d){const s=sess();s.its=s.its.filter(i=>!i.cal);s.its.forEach(i=>{const x=EXO[i.id],r=Math.max(1,i.G+(+d)*(i.sec?5:1)-(d==="0"&&!i.soft?1:0));i.done=Array.from({length:i.n},(_,k)=>({w:i.w,r:k===i.n-1?r:i.R,t:k===i.n-1&&!i.soft?1:0}));i.over=1;const v=i.soft&&i.w!=null&&!i.sec?e1(i.w,r+3):val(i,i.w,r);i.res={w:i.w,r,v:d==="0"&&i.old?Math.max(v,i.old):v}});
  if(!s.its.length){$("#v").insertAdjacentHTML("afterbegin",`<p class="box" role="alert">Je n'ai encore aucune mesure pour cette séance. Fais-la une première fois avec moi.</p>`);scrollTo(0,0);return}
  finish(Object.assign(s,{at:Date.now()-(SUB.d||0)*DAY}))}

/* ---------- progrès ---------- */
function chart(p,un){if(p.length<2)return `<p class="s">La courbe apparaît à la deuxième mesure.</p>`;if(p.length>60){const k=p.length/60;p=Array.from({length:60},(_,i)=>p[Math.min(p.length-1,Math.round((i+1)*k)-1)])}const a=Math.min(...p),b=Math.max(...p),d=b-a||1,px=i=>12+i/(p.length-1)*300,py=v=>110-(v-a)/d*84;return `<svg viewBox="0 0 330 140" width="100%" role="img" aria-label="De ${nb(p[0])} à ${nb(p[p.length-1])} ${un}"><path d="M12 110H318M12 26H318" stroke="var(--line)"/><polyline points="${p.map((v,i)=>px(i)+","+py(v)).join(" ")}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round"/>${p.map((v,i)=>`<circle cx="${px(i)}" cy="${py(v)}" r="3.5" fill="var(--hot)"/>`).join("")}<text x="12" y="18" fill="var(--soft)" font-size="13">${nb(b)} ${un}</text><text x="12" y="130" fill="var(--soft)" font-size="13">${nb(a)} ${un}</text></svg>`}
const unit=x=>x.sec?"s":isB(x)?"reps":"kg";
function prog(){const ids=[...new Set(C.log.flatMap(l=>l.ex.map(e=>e.id)))],V=ids.map(i=>[i,C.log.filter(l=>!l.light).flatMap(l=>l.ex.filter(e=>e.id===i).map(e=>e.v))]).filter(a=>a[1].length);
  const w=sess().n;go(`<h1>Progrès</h1>${C.log.length?`<p class="lead">${C.log.length} séance${C.log.length>1?"s":""}, ${streak()} semaine${streak()>1?"s":""} de suite tenue${streak()>1?"s":""}.</p><h2>Tes capacités mesurées</h2>${V.map(([i,v])=>{const x=EXO[i],d=v.length>1?(v[v.length-1]/v[0]-1)*100:0;return `<button class="row wide" data-a="ex" data-v="${i}"><span>${x.n}</span><span class="n">${nb(v[v.length-1])} ${unit(x)}${v.length>1?` <span class="s">${d>=0?"+":"−"}${nb(Math.abs(d))} %</span>`:""}</span></button>`}).join("")}`:`<p class="lead">Fais ta première séance. Ensuite, ici, il n'y aura que des chiffres.</p>`}
  <h2>Les ${C.freq} prochaines séances</h2>${Array.from({length:C.freq},(_,k)=>sess(C.q+k)).map(s=>`<details><summary>${s.n}</summary><div>${s.its.map(line).join("")}</div></details>`).join("")}
  <h2>Où tu en es</h2><p>Semaine d'entraînement ${wkN()}. Bloc « ${BLOC[bloc()][0]} » : ${BLOC[bloc()][1]}. Tu avances quand les séances sont faites, pas quand le calendrier tourne.</p><p style="margin-top:10px">Après 12 semaines, un nouveau cycle commence : tes exercices secondaires changent, ton muscle le plus lent passe en priorité, et les charges repartent de ton nouveau niveau. Il n'y a pas de dernière séance.</p>${C.auto?`<p style="margin-top:10px"><b>Priorité du cycle :</b> ${low(GR[C.auto])}.</p>`:""}
  ${C.jr.length?`<h2>Mes décisions</h2><ul class="jr">${C.jr.slice(0,20).map(j=>`<li><span class="s">${new Date(j.t).toLocaleDateString("fr-FR",{day:"numeric",month:"short"})}</span><br>${j.x}</li>`).join("")}</ul>`:""}
  ${C.log.length?`<h2>Historique</h2>${C.log.slice(-20).reverse().map(l=>`<details><summary><span>${l.n}<br><span class="s" style="font-weight:400">${new Date(l.t).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})}${l.man?" · notée à la main":""}${l.light?" · allégée":""}${l.part?" · écourtée, "+l.part:""}</span></span></summary><div>${l.ex.map(e=>`<div class="row"><span>${EXO[e.id].n}</span><span class="n">${(e.sets||[{w:e.w,r:e.r}]).map(s=>(s.w==null?"":nb(s.w)+"×")+s.r).join("  ")}</span></div>`).join("")}</div></details>`).join("")}${C.und?`<button class="btn sec" style="margin-top:14px" data-a="undoS">Annuler la dernière séance</button>`:""}`:""}`)}
function exV(){const x=EXO[SUB.ex],p=past(SUB.ex).map(q=>q.v);go(`<button class="lk" data-a="back">Retour</button><h1 style="margin:6px 0 12px">${x.n}</h1>${fig(x)}<p style="margin:14px 0">${x.why}</p>${p.length?`<h2>${unit(x)==="kg"?"1RM estimé":"Meilleure série"}</h2>${chart(p,unit(x))}`:""}<h2>Exécution</h2><ul>${x.c.map(c=>`<li>${c}</li>`).join("")}</ul><p><b>Erreur fréquente :</b> ${x.e}</p>`)}

/* ---------- panthéon : une légende par palier de séances ---------- */
const PAL=[1,3,6,10,15,20,26,32,40,48,58,68,80,92,106,120];
const rank=()=>Math.max(C.leg0,PAL.filter((n,i)=>i<PANTH.length&&C.log.filter(l=>!l.part).length>=n).length);let rank0=rank();
const tour=f=>Math.floor(Math.max(0,f-120)/160)+1,stars=(f,i)=>Math.max(0,Math.floor((Math.floor(Math.max(0,f-120)/10)-1-i)/PANTH.length)+1);
const ptabs=()=>`<h1>Panthéon</h1><div style="margin:14px 0 20px">${chips("pt",PT,[["leg","Légendes"],["cit","Citations"]])}</div>`;let PT="leg";
function cites(){cite();go(`${ptabs()}<p class="s">Une nouvelle chaque jour. Celles des légendes sont écrites dans leur esprit, ce ne sont pas leurs mots exacts.</p>${C.cites.map(c=>`<p class="cit" style="margin:0;padding:18px 0;border-bottom:1px solid var(--line)"><span class="s">${c.d===dk(Date.now())?"Aujourd'hui":new Date(c.d+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}</span><br>${c.t}<br><span class="s">${qui(c)}</span></p>`).join("")}`)}
function mental(){if(PT==="cit")return cites();const r=rank(),n=PANTH[r],f=C.log.filter(l=>!l.part).length;go(`${ptabs()}<p class="lead">${n?`${n.n} : encore ${Math.max(1,PAL[r]-f)} séance${PAL[r]-f>1?"s":""} complète${PAL[r]-f>1?"s":""}.`:`Tout le Panthéon est à toi. Tour ${tour(f)+1} : une étoile de plus à chaque légende, toutes les 10 séances. Encore ${10-(f-120)%10} pour ${PANTH[Math.floor((f-120)/10)%PANTH.length].n}.`}</p>
  ${PANTH.map((L,i)=>`<button class="li leg" data-a="leg" data-v="${L.k}"><i class="${i<r?"ok":""}">${i<r?L.m:PAL[i]}</i><div><b>${L.n}${stars(f,i)?" "+(stars(f,i)>3?"★×"+stars(f,i):"★".repeat(stars(f,i))):""}</b><br><span class="s">${i<r?L.s:L.t}</span></div></button>`).join("")}`)}
function legV(){const i=PANTH.findIndex(l=>l.k===SUB.leg),L=PANTH[i],got=i<rank();go(`<button class="lk" data-a="back">Retour</button><p class="s" style="margin-top:8px">${L.s}</p><h1>${L.n}</h1><p class="lead">${L.t}</p>${got?`<p class="kg n">${L.st}</p><p class="s">${L.sl}</p><h2>Son histoire</h2><p>${L.b}</p><h2>Ce que tu peux lui prendre</h2><p>${L.l}</p><h2>Son état d'esprit</h2><ul>${L.q.map(q=>`<li>${q}</li>`).join("")}</ul><p class="box"><b>Défi :</b> ${L.d}</p>`:`<p class="box">Débloqué après ${PAL[i]} séances complètes.</p>`}`)}

/* ---------- premier contact et réglages ---------- */
function setup(){const f=!C.ok;go(`${f?`<p class="s">Éveil</p><h1 class="ord">Je suis ton coach.</h1><p class="lead">Je décide des séances, des charges et des répétitions d'après ce que tu montres, pas d'après ce que tu ressens. Réponds à ça, je m'occupe du reste.</p>`:`<div class="top"><h1>Réglages</h1><button class="lk" data-a="home">Fermer</button></div>`}
  <h2>Séances par semaine</h2>${chips("freq",C.freq,[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]])}<p class="s" style="margin-top:8px">Prends un nombre que tu tiendras aussi les mauvaises semaines. Tu choisis tes jours, je surveille le compte.</p>
  <h2>Temps par séance</h2>${chips("min",C.min,[[35,"35 min"],[50,"50 min"],[60,"1 h"],[80,"1 h 20"]])}
  <h2>Ton expérience</h2>${chips("lvl",C.lvl,[[0,"Moins d'un an"],[1,"1 à 3 ans"],[2,"Plus de 3 ans"]])}<div style="height:8px"></div>${chips("sex",C.sex,[["h","Homme"],["f","Femme"]])}<p class="s" style="margin-top:8px">Seulement pour choisir les premières charges d'essai. Ensuite, tes séries tests décident.</p>
  <h2>À développer en priorité</h2>${chips("prio",C.prio,Object.entries(GR).filter(([k])=>k!=="tro"))}<p class="s" style="margin-top:8px">Deux au maximum, ou aucun pour un corps équilibré.</p>
  <h2>Zones fragiles</h2>${chips("zone",C.zone,Object.entries(ZONE).map(([k,z])=>[k,z.n]))}<p class="s" style="margin-top:8px">Je retire les exercices risqués et je ne te pousse jamais au maximum sur ces zones.</p>
  <h2>Tu cours aussi ?</h2>${chips("run",C.run,[[1,"Oui"],[0,"Non"]])}<p class="s" style="margin-top:8px">Si oui, une série de moins sur les exercices secondaires des jambes. Évite la séance jambes la veille d'une sortie longue ou rapide.</p>
  <h2>Ton matériel</h2><div id="mat"></div>
  ${f?`<button class="btn" style="margin-top:28px" data-a="ready">On commence</button>`:`<h2>Plus petit ajout possible</h2>${[["b","Barre"],["h","Haltères, par main"],["p","Tirage"]].map(([k,t])=>`<div class="row"><span>${t}</span>${st("kg","n:"+k,C.inc[k],.5)}</div>`).join("")}
  <h2>Son</h2>${chips("snd",C.snd,[[1,"Activé"],[0,"Coupé"]])}<button class="lk" data-a="test">Écouter la fin de repos</button>${SON.html()}
  <h2>Comment je décide</h2>${WHY}
  <h2>Sauvegarde</h2><p class="s">Tout reste sur ce téléphone. Cette copie contient Éveil et toutes les applis d'Atlas ouvertes d'ici.</p><div class="gap" style="margin-top:12px"><button class="btn sec" data-a="copy">Copier ma sauvegarde</button><textarea rows="3" id="imp" placeholder="Colle ici une sauvegarde d'Éveil ou d'Atlas" aria-label="Sauvegarde à restaurer"></textarea><button class="btn sec" data-a="imp">Restaurer</button><button class="btn sec" data-a="reset">Effacer le coach et recommencer</button></div><p id="msg" class="s" role="status" style="margin-top:10px"></p>
  <h2>L'ancien Éveil</h2><p class="s">Ton historique, ta musique et tes victoires y sont toujours.</p><a class="atl" href="ancien.html">Ouvrir l'ancienne version</a>`}`);MAT.ui($("#mat"),()=>0);MAT.save()}
const WHY=`<details><summary>La série test</summary><div><p>La dernière série de chaque exercice se fait au maximum propre. Elle donne ton 1RM estimé (formule d'Epley), et c'est lui qui fixe la charge suivante. Laissés seuls, les pratiquants choisissent en moyenne une charge autour de 53 % de leur 1RM, trop légère pour bien développer la force. <a href="https://sportrxiv.org/index.php/server/preprint/download/109/179/163" target="_blank" rel="noopener">Étude</a></p></div></details>
<details><summary>« J'en avais encore »</summary><div><p>On se croit au bout environ une répétition trop tôt. C'est pour ça que je te pose la question, et que je te renvoie finir. <a href="https://pubmed.ncbi.nlm.nih.gov/34542869/" target="_blank" rel="noopener">Étude</a></p></div></details>
<details><summary>Pourquoi pas tout à l'échec</summary><div><p>Finir près de l'échec aide l'hypertrophie, beaucoup moins la force. Une seule série au bout, les autres avec environ 2 répétitions en réserve : le stimulus est là, la fatigue reste contenue. <a href="https://www.fau.edu/newsdesk/articles/muscle-growth-strength-study" target="_blank" rel="noopener">Étude</a></p></div></details>
<details><summary>La fatigue</summary><div><p>Je ne réduis pas une séance parce que tu te sens fatigué. Je la réduis quand la moitié de tes mouvements baissent deux séances de suite. Et je n'impose pas de semaine d'arrêt : dans un essai de 9 semaines, une semaine sans entraînement au milieu a donné un peu moins de gains de force. <a href="https://pubmed.ncbi.nlm.nih.gov/38274324/" target="_blank" rel="noopener">Étude</a></p></div></details>
<details><summary>Le nombre de séries</summary><div><p>Plus de séries par semaine donnent plus de résultats, avec un rendement qui baisse. J'en ajoute seulement quand un muscle stagne, j'en retire quand il baisse. <a href="https://sportrxiv.org/index.php/server/preprint/view/460" target="_blank" rel="noopener">Étude</a></p></div></details>
<p class="s" style="margin-top:12px">Les études donnent les principes. Les seuils exacts sont des choix d'entraînement. Je ne remplace ni un kiné ni un médecin.</p>`;

/* ---------- chrono des maintiens, minuteur de repos ---------- */
function chrono(){const i=it();ac();T={i,g:isTest(i)?i.G:i.R,t0:performance.now()+4000,k:null};$("#tempo").hidden=false;$("#tempo").innerHTML=`<svg viewBox="0 0 240 180" aria-hidden="true">${FIG.draw(EXO[i.id].f,.6)}</svg><div class="ph"></div><div class="big n"></div><button class="btn" data-a="tstop">J'ai lâché</button><button class="btn sec" data-a="tkill">Annuler</button>`;tick()}
function tick(){if(!T)return;const t=(performance.now()-T.t0)/1000,s=Math.floor(t),el=$("#tempo");if(s!==T.k){T.k=s;if(t<0)tone(660,.1);else if(s===0)tone(880,.25);else if(s===T.g)gong();else if(s>=T.g-3&&s<T.g)tone(760,.1);else if(s%10===0)tone(520,.1);el.querySelector(".big").textContent=t<0?-s:s;el.querySelector(".ph").textContent=t<0?"En place":s>=T.g?"Objectif passé. Tiens encore.":`Objectif ${T.g} s`}requestAnimationFrame(tick)}
setInterval(()=>{const R=C.cur&&C.cur.rest,el=$("#rest");if(!R){el.hidden=true;document.body.style.paddingBottom="";return}const l=Math.ceil((R.e-Date.now())/1000);
  if(l<=0){C.cur.rest=null;save();el.hidden=true;document.body.style.paddingBottom="";if(l>-5){gong();if(navigator.vibrate)navigator.vibrate([200,80,200])}return}
  if(l<=3&&l<R.b){R.b=l;tone(700,.12,.3)}
  if(!el.firstChild)el.innerHTML=`<b class="n"></b><span>Repos</span><button data-a="r">Je suis prêt</button>`;
  el.hidden=!!T||SUB!=="run"||!!$("[data-a=stop]");document.body.style.paddingBottom="60px";el.firstChild.textContent=Math.floor(l/60)+":"+String(l%60).padStart(2,"0")},200);

/* ---------- navigation et actions ---------- */
const V={run,nope,tired,pain,sick,set:setup};
function draw(top=true){const s=SUB,plain=C.ok&&(!s||s.ex||s.leg);$("nav").hidden=!plain;
  if(s==="run"&&!C.cur)SUB=null;
  if(typeof SUB==="string"&&V[SUB])V[SUB]();else if(s&&s.end)end();else if(s&&s.ex)exV();else if(s&&s.leg)legV();else if(s&&s.man)manV();else ({home,prog,mental})[TAB]();
  document.querySelectorAll("nav button").forEach(b=>b.dataset.v===TAB?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));if(top)scrollTo(0,0)}
const set=(k,v)=>{C[k]=v;save();draw(false)},view=n=>()=>{SUB=n;draw()};
const ACT={tab:v=>{TAB=v;SUB=null;draw()},home:()=>{TAB="home";SUB=null;draw()},set:view("set"),nope:view("nope"),tired:view("tired"),pain:view("pain"),sick:view("sick"),resume:()=>{SUB="run";wake(true);ac();draw()},
 cpx:()=>{$("#cp").hidden=true},cpl:()=>{$("#cp").hidden=true;SUB=null;PT="cit";TAB="mental";draw()},pt:v=>{PT=v;draw()},
 ready:()=>{C.ok=1;SUB=null;TAB="home";save();draw()},
 freq:v=>{C.q=Math.floor(C.q/C.freq)*+v+(C.freq===+v?C.q%C.freq:0);C.freq=+v;C.weeks[mon()]=C.ok?Math.max(inW(mon()),Math.min(+v,inW(mon())+7-(new Date().getDay()+6)%7)):undefined;if(!C.ok)delete C.weeks[mon()];save();draw(false)},
 min:v=>set("min",+v),lvl:v=>set("lvl",+v),sex:v=>set("sex",v),run:v=>set("run",+v),snd:v=>set("snd",+v),test:()=>gong(),
 prio:v=>set("prio",C.prio.includes(v)?C.prio.filter(x=>x!==v):C.prio.concat(v).slice(-2)),zone:v=>set("zone",C.zone.includes(v)?C.zone.filter(x=>x!==v):C.zone.concat(v)),
 start:()=>start(),court:()=>start(25),man:()=>{SUB={man:1};draw()},mday:v=>{SUB.d=+v;draw(false)},mok,
 hurt:v=>{C.zt[v]=Date.now()+7*DAY;const c=C.cur;if(c){const from=c.i+(it().over?1:0),used=new Set(c.its.slice(0,from).map(i=>i.id)),keep=c.its.slice(0,from),nw=[];c.its.slice(from).forEach(i=>{const ch=banned(i.id)||fragile(i.id);if(!ch){used.add(i.id);nw.push(i);return}const id=pick(i.sl,used);if(id&&!banned(id)){used.add(id);nw.push(prep(rx(i.sl,id)))}});c.its=keep.concat(nw);c.msg=`${ZONE[v].n} : j'ai adapté la suite. Si ça fait encore mal, on s'arrête.`;SUB="run";if(c.i>=c.its.length){c.i=c.its.length-1;save();return finish()}save();return draw()}save();SUB=null;draw()},
 ramp,ok,ans,next,undo:()=>{const i=it(),d=i.done.pop();if(d.w!=null)i.w=d.w;if(i.ramp){}else i.inp=d.r;C.cur.rest=null;C.cur.msg="";save();draw(false)},undoS:(v,b)=>sure(b,undo),
 poids:()=>{const i=it(),n=prompt("Quel poids as-tu mis, en kg ?",nb(i.w));const w=parseFloat(String(n||"").replace(",","."));if(!(w>0))return;const o=i.w,r=e1(o,isTest(i)?i.G:i.R)/w;C.cur.msg=w<o*.93?`Plus léger que prévu. Alors tu fais plus de répétitions, et la prochaine fois on revient à ${nb(o)} kg.`:"Noté, j'ai recalculé les répétitions.";if(!i.sec&&!i.cal){const k=q=>Math.max(1,Math.min(30,Math.round(rOf(e1(o,q),w))));i.G=k(i.G);i.R=k(i.R);i.inp=isTest(i)?i.G:i.R}i.w=w;save();draw(false)},
 stopq:()=>{const c=C.cur,n=c.its.length-c.i-(it().over?1:0),m=dur(c.its.slice(c.i+(it().over?1:0)))-4;go(`<h1 class="ord">Tu es sûr ?</h1><p class="lead">Il reste ${n} exercice${n>1?"s":""}, environ ${Math.max(3,m)} minutes. Dans une heure, tu seras content de les avoir faites.</p><button class="btn" data-a="resume">Je finis</button><button class="btn sec" style="margin-top:12px" data-a="stop">J'arrête et j'assume</button><button class="btn sec" style="margin-top:12px" data-a="pause">Je fais une pause, je reviens</button>`)},
 stop:()=>finish(),pause:()=>{SUB=null;TAB="home";wake(false);draw()},chrono,tstop:()=>{const s=Math.max(0,Math.floor((performance.now()-T.t0)/1000));T.i.inp=s||T.i.inp;T=null;$("#tempo").hidden=true;save();draw(false)},tkill:()=>{T=null;$("#tempo").hidden=true},r:()=>{C.cur.rest=null;save()},
 ex:v=>{SUB={ex:v,y:scrollY,p:SUB};draw()},leg:v=>{SUB={leg:v,y:scrollY,p:SUB&&SUB.end?null:SUB};if(TAB!=="mental"&&!SUB.p)TAB="mental";draw()},back:()=>{const q=SUB;SUB=q.p||null;draw(false);scrollTo(0,q.y||0)},
 copy:async()=>{const k={};for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(/^(eveil-coach|muscu-|socle1|tabata-)/.test(n))k[n]=localStorage.getItem(n)}const t=JSON.stringify({eveil:1,k});try{await navigator.clipboard.writeText(t);say("Sauvegarde copiée. Colle-la dans tes notes.")}catch(e){$("#imp").value=t;$("#imp").select();say("Copie le texte affiché ci-dessus.")}},
 imp:()=>{try{const o=JSON.parse($("#imp").value);if(o.eveil&&o.k){for(const n in o.k)if(/^(eveil-coach|muscu-|socle1|tabata-)/.test(n)){JSON.parse(o.k[n]);localStorage.setItem(n,o.k[n])}C=Object.assign(DEF(),rd(KEY)||{});}else if(o.apps){for(const a in o.apps)if(/^[a-z]+$/.test(a)&&a!=="tabata"&&o.apps[a])wr(a==="socle"?"socle1":"muscu-"+a,o.apps[a]);if(o.mat)MAT.put(o.mat);if(o.rap&&Array.isArray(o.rap.log))wr("muscu-rappel",o.rap)}else throw 0;save();rank0=rank();say("Restaurée. Tes charges connues servent déjà.")}catch(e){say("Ce texte n'est pas une sauvegarde d'Éveil ou d'Atlas.")}},
 reset:(v,b)=>sure(b,()=>{const l=C.leg0,q=C.cites;C=DEF();C.leg0=l;C.cites=q;save();rank0=rank();SUB=null;TAB="home";draw()})};
const say=t=>{$("#msg").textContent=t};
function sure(b,f){if(b.dataset.ok)return f();b.dataset.ok=1;const o=b.textContent;b.textContent="Touche encore pour confirmer";setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=o}},4000)}
const num=(k,v)=>{if(k==="rep")it().inp=Math.max(0,Math.round(v));else C.inc[k.slice(2)]=Math.max(.5,Math.round(v*100)/100);save()},cur=k=>k==="rep"?it().inp:C.inc[k.slice(2)];
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-n]");if(!b)return;const n=b.dataset.n,a=b.dataset.a,v=b.dataset.v;if(n){num(n,cur(n)+ +v);const i=document.querySelector(`[data-i="${n}"]`);if(i)i.value=nb(cur(n));return}
  if(a.startsWith("zt:")){const z=a.slice(3);if(v==="ok")delete C.zt[z];else{C.zt[z]=Date.now()+7*DAY;C.zn=C.zn||{};C.zn[z]=(C.zn[z]||0)+1;C.jr.unshift({t:Date.now(),x:C.zn[z]>1?`${ZONE[z].n} : plus de deux semaines de douleur. Montre-le à ton kiné ou à ton médecin.`:`${ZONE[z].n} : je protège encore 7 jours.`})}save();return draw(false)}
  if(ACT[a])ACT[a](v,b)});
document.addEventListener("focusin",e=>{if(e.target.matches(".st input"))e.target.select()});
document.addEventListener("change",e=>{const k=e.target.dataset.i;if(!k)return;const v=parseFloat(e.target.value.replace(",","."));if(!isNaN(v))num(k,v);e.target.value=nb(cur(k))});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".st input"))e.target.blur()});
/* légendes déjà gagnées dans l'ancien Éveil */
if(!C.leg0){const o=rd("tractions");if(o&&Array.isArray(o.history)){const n=sum(o.history,h=>+h.reps||0);C.leg0=PANTH.filter(l=>n>=l.at).length;if(C.leg0)save();rank0=rank()}}
/* citations déjà reçues dans l'ancien Éveil */
if(!C.cites){const o=rd("tractions"),ok=new Set(PANTH.flatMap(l=>l.q));C.cites=o&&Array.isArray(o.cites)?o.cites.filter(x=>x&&ok.has(x.t)).map(x=>({d:x.d,k:x.k,t:x.t})):[]}
document.body.innerHTML=`<main id="v"></main><nav aria-label="Navigation">${[["home","Séance"],["prog","Progrès"],["mental","Panthéon"]].map(([k,t])=>`<button data-a="tab" data-v="${k}">${t}</button>`).join("")}</nav><div id="rest" hidden></div><div id="tempo" hidden></div><div id="cp" role="dialog" aria-label="Phrase du jour" hidden></div>`;
if(C.cur&&C.ok)SUB="run";draw();citePop();if(!matchMedia("(prefers-reduced-motion:reduce)").matches)requestAnimationFrame(loop);
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
