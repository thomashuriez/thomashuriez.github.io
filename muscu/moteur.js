/* Moteur d'entraînement commun : progression, séance guidée, minuteur, suivi.
   Chaque appli fournit APP (exercices X, séances SES, régions REG, fiches). */
"use strict";
const $=s=>document.querySelector(s),KEY="muscu-"+APP.id,X=APP.X,DAY=864e5;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nb=n=>String(Math.round(n*10)/10).replace(".",","),sum=(a,g=x=>x)=>a.reduce((t,x)=>t+g(x),0);
const DEF=()=>({v:1,ok:0,days:APP.days,dose:APP.dose!=null?APP.dose:1,mr:0,adj:0,bon:{},hard:{},deg:{},nx:{},niv:APP.niv||0,und:null,snd:1,inc:{b:2.5,h:2,p:2.5,m:1},w:{},wk:1,cyc:1,done:[],log:[],swap:{},lad:APP.lad0||0,meas:[],cur:null});
let S=Object.assign(DEF(),(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}})()||{});
let TAB="home",SUB=null,PEND={pain:0,fit:1},SHOWN=null;
/* échelle prolongée : les paliers écrits d'abord, puis une suite sans fin */
if(APP.ladx)for(let i=0;i<150;i++)APP.LAD.push(APP.ladx(i));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- programmation : 12 semaines, 3 blocs de 3 + 1 décharge ---------- */
const BLOCS=[["Accumulation","On construit du volume avec 2 à 3 répétitions en réserve."],["Intensification","Charges plus lourdes, fourchettes plus basses, effort plus proche de l'échec."],["Force","Séries lourdes et courtes sur le mouvement principal, le volume d'hypertrophie est maintenu."]];
const ROLE={main:{n:"Principal",sets:[[3,4,4],[4,4,5],[4,5,5]],reps:[[8,10],[6,8],[3,5]],rir:[[3,2,2],[2,2,1],[2,2,1]],rest:[150,180,210]},
 sec:{n:"Secondaire",sets:[[2,2,3],[2,3,3],[2,3,3]],reps:[[8,12],[8,12],[6,10]],rir:[[3,2,1],[2,1,1],[2,1,1]],rest:[120,120,120]},
 iso:{n:"Isolation",sets:[[2,2,2],[2,2,3],[2,2,3]],reps:[[12,15],[10,15],[10,15]],rir:[[2,2,1],[2,1,1],[2,1,1]],rest:[75,75,75]},
 pre:{n:"Prévention",sets:[[2,2,2],[2,2,2],[2,2,2]],reps:[[15,20],[15,20],[15,20]],rir:[[3,3,3],[3,3,3],[3,3,3]],rest:[60,60,60]}};
const ent=()=>S.dose===2,wkInfo=w=>ent()?{b:1,i:0,de:false}:({b:Math.floor((w-1)/4),i:(w-1)%4,de:w%4===0});
/* ---------- matériel : chaque exercice prévu est gardé s'il est faisable, sinon remplacé dans la même région ---------- */
const okx=i=>MAT.ok(X[i].q),reg0=i=>Object.keys(X[i].m)[0]||"",sk=k=>MAT.act()==="maison"?k:MAT.act()+":"+k;
/* niveau dans une région : tes charges comparées aux charges de départ (1 = départ) */
function lvl(r){const med=a=>a.length?a.sort((p,q)=>p-q)[Math.floor((a.length-1)/2)]:0,h=[],all=[],u=[];
  for(const i in X){const x=X[i];if(x.t==="c"||x.lad||x.sec||x.old||!x.w)continue;const l=hist(i)[0];if(l){const v=best(l)/(x.w*1.43);all.push(v);if(reg0(i)===r)h.push(v)}else if(S.w[i]!=null&&reg0(i)===r)u.push(S.w[i]/x.w)}
  return Math.max(.5,Math.min(3,med(h)||med(u)||med(all)||S.niv||1))}
/* à chaque cycle de 12 semaines, les exercices secondaires tournent dans la même région ; le mouvement principal reste */
function turn(d,role,used,week){if(!(S.cyc>1)||role!=="iso"&&role!=="sec"||!okx(d)||APP.niv)return d;const x=X[d],A=[d].concat(x.alt.filter(i=>X[i]&&!X[i].old&&!X[i].lad&&!X[i].maison&&okx(i)&&reg0(i)===reg0(d)&&X[i].risk<=x.risk&&!!X[i].sec===!!x.sec&&(X[i].t!=="c"||x.t==="c"||bandOf(X[i])))),c=A[(S.cyc-1)%A.length];return used.has(c)||week.has(c)?d:c}
let RC={};
function resolve(){const sig=[MAT.sig(),S.days,JSON.stringify([S.swap,S.nx,S.w]),S.log.length,S.log.length?S.log[S.log.length-1].t:0,S.niv,S.cyc].join();if(RC.sig===sig)return RC.m;const m={};RC={sig,m};
  const adv=id=>{for(let g=0;g<9;g++){const n=X[id].next;if(!n||!okx(n)||!(S.nx[id]===n||APP.niv&&S.nx[id]===undefined&&X[n].lv<=S.niv))break;id=n}return id};
  const week=new Set(APP.SES[S.days].flatMap(s=>s.ex.map(e=>e[1])).filter(okx));
  APP.SES[S.days].forEach(s=>{const used=new Set(s.ex.map(e=>m[e[0]]&&m[e[0]].id)),todo=[];
    s.ex.forEach(([k,d,role])=>{if(k in m)return;const w=X[S.swap[sk(k)]]?S.swap[sk(k)]:turn(d,role,used,week),id=okx(w)?adv(w):w;if(okx(id)&&!used.has(id)){m[k]={id};used.add(id)}else todo.push([k,w,role])});
    todo.forEach(([k,w,role])=>{const r=reg0(w),L=lvl(r),sc=i=>{const x=X[i];let v=x.t!=="c"?(role==="pre"?1:role==="main"?6:4.5):x.lv?(L*1.1>=x.lv?1+x.lv*1.5:-3*(x.lv-L)):bandOf(x)?2.5:1;if(x.maison)v-=2;if(X[w].alt.includes(i))v+=2;v+=!!x.sec===!!X[w].sec?.4:-1.5;if(week.has(i))v-=2;return v-x.risk*.4};
      const pool=f=>Object.keys(X).filter(i=>!X[i].old&&!X[i].lad&&okx(i)&&!used.has(i)&&f(i)).sort((a,b)=>sc(b)-sc(a))[0];
      let id=pool(i=>reg0(i)===r);if(!id&&r)id=pool(i=>X[i].m[r])||(used.size<4?pool(i=>reg0(i)!==""):0);
      m[k]=id?{id:adv(id),sub:w}:null;if(id)used.add(m[k].id)})});return m}
const sesAll=()=>APP.SES[S.days].map(s=>{const m=resolve();return s.ex.some(e=>m[e[0]]===null)?Object.assign({},s,{ex:s.ex.filter(e=>m[e[0]]!==null)}):s});
const sesList=()=>{const l=sesAll();if(!ent())return l;const s=l[S.mr%l.length],k=s.ex.filter(e=>e[2]!=="iso");return [Object.assign({},s,{ex:k.length>2?k:s.ex.slice(0,4)})]},exId=(k,d)=>{const r=resolve()[k];return r?r.id:X[S.swap[sk(k)]]?S.swap[sk(k)]:d};
const unit=x=>x.u||(x.t==="b"?"kg":x.t==="h"?(x.one?"kg":"kg / main"):x.t==="p"?"kg":"");
const incOf=x=>x.inc||S.inc[x.t]||1;
const e1=(w,r,rir)=>w*(1+(r+rir)/30);
const rnd=(w,x)=>{const i=incOf(x);return Math.max(i,Math.round(Math.floor(w/i+1e-6)*i*100)/100)};
const hist=(id,n=1)=>{const o=[];for(let i=S.log.length-1;i>=0&&o.length<n;i--){const l=S.log[i],e=!l.soft&&!l.de&&l.ex.find(e=>e.id===id&&e.sets.length);if(e)o.push(Object.assign({at:l.t},e))}return o};
/* au-delà de 20 répétitions, la formule surestime : on plafonne */
const best=l=>Math.max(...l.sets.map(s=>e1(s.w||0,Math.min(20,s.r+s.rir),0)));

/* jours depuis la dernière séance, décharge et entretien compris : seule une vraie coupure allège les charges */
const off=()=>S.log.length?(Date.now()-S.log[S.log.length-1].t)/DAY:0;
/* élastique : « fin » = aide aux tractions, « fort » = résistance */
const bandOf=x=>/^(twide|tracb|tneu|tsup|tcross|stern)$/.test(x.f)?"fin":/^(fp|rext|pome|fext|pallof|apart)$/.test(x.f)?"fort":"";
/* Prescription : double progression, recalée par le 1RM estimé quand la fourchette change. */
function rx(slot,wk,o={}){
  const [k,d,role]=slot,W=wkInfo(wk),R=ROLE[role],i=Math.min(W.i,2);let id=exId(k,d),why="",x=X[id],tp=null;const rs0=resolve()[k];if(rs0&&rs0.sub&&rs0.id===id)why=`Remplace « ${X[rs0.sub].n} » avec le matériel de « ${MAT.name()} ». `;
  if(o.pain>=4&&x.risk>1){const a=x.alt.filter(q=>okx(q)&&X[q].risk<x.risk).sort((p,q)=>X[p].risk-X[q].risk)[0];if(a){why=`Remplace « ${x.n} », trop exigeant avec une douleur à ${o.pain}/10. `;id=a;x=X[id]}}
  let n=R.sets[W.b][i],[lo,hi]=x.rg?x.rg[W.b]||x.rg[0]:R.reps[W.b],rir=R.rir[W.b][i],rest=x.rest||R.rest[W.b],w=null,tg=lo;
  if(S.days===3&&role==="sec")n=Math.min(n,2);
  if(x.ns)n=x.ns;
  if(ent()){n=2;rir=2}
  if(!S.dose&&role!=="pre")n=Math.max(2,n-1);
  if(!ent()&&(role==="main"||role==="sec"))n=Math.max(2,Math.min(6,n+(S.adj||0)));
  if(o.fit===0)n=Math.max(2,n-1);
  const bw=x.t==="c",hs=hist(id,6),w0=hs[0]?Math.max(...hs[0].sets.map(q=>q.w||0)):S.w[id]!=null?S.w[id]:x.w,big=!bw&&!x.sec&&!x.lad&&incOf(x)/w0>.25;const h0=hi;if(big)hi+=5;const h=hs.find(q=>q.lo===lo&&q.hi===hi&&hs[0].at-q.at<21*DAY)||hs[0];
  if(x.lad){const l=APP.LAD[S.lad];n=l.fix?(W.de||ent()?Math.ceil(l.fix/2):l.fix):W.de||ent()?2:Math.min(n+1,l.n);lo=l.lo;hi=l.hi;rir=W.de?3:Math.max(1,rir-1);w=l.w;why+=`Palier ${S.lad+1} : ${l.t}`;rest=l.rest||150;tg=h&&h.lad===S.lad?Math.min(hi,Math.min(...h.sets.map(s=>s.r))+1):lo;if(o.pain>=4){n=2;tg=lo;rir=4}
    return {k,id,role,n,lo,hi,rir:W.de?3:rir,rest,w,tg:Math.max(lo,tg),why,sec:!!l.sec,lad:S.lad,an:l.an,tp:l.tp}}
  if(!bw){
    const inc=incOf(x);w=S.w[id]!=null?S.w[id]:h?x.w:rnd(x.w*(x.sec?1:lvl(reg0(id))),x);
    if(h){const lw=h.sets[h.sets.length-1].w,rs=h.sets.map(s=>s.r),av=sum(h.sets,s=>s.rir)/h.sets.length,gap=off();w=Math.max(...h.sets.map(s=>s.w));
      const same=h.lo===lo&&h.hi===hi;
      if(!same&&!x.sec){/* meilleur 1RM estimé des 3 dernières séances ; les répétitions absorbent l'arrondi de la charge */
        const E=Math.max(...hs.filter(q=>h.at-q.at<35*DAY).slice(0,3).map(best)),need=rp=>E/(1+(rp+rir)/30);const w1=w;w=Math.min(rnd(need(lo+(h0-lo)*.4),x),rnd(w*1.2+inc,x));if(rnd(need(lo),x)>w&&need(lo)>=w+inc)w=rnd(w+inc,x);if(w<w1&&need(lo)*1.05>=w1)w=w1;
        tg=Math.max(lo,Math.min(hi,Math.floor((E/w-1)*30-rir+.01)));why+=`Nouvelle fourchette : charge recalculée depuis ton 1RM estimé (${nb(E)} kg), vise ${tg}. `}
      else if(rs.every(r=>r>=hi)&&av>=h.rir-.5){const j=av>=4||av>=h.rir+2?2:1;w=rnd(w+inc*j,x);tg=lo;why+=j>1?`Tu gardais ${nb(av)} répétitions en réserve : on monte de ${nb(inc*2)} kg. `:`Haut de fourchette atteint partout : +${nb(inc)} kg. `}
      else if(!same&&x.sec&&rs[0]<lo){tg=lo;why+=`Maintiens plus longs dans ce bloc : même charge, vise ${lo} s. `}
      else if(rs[0]<lo&&inc/w>.06&&!(hs[1]&&hs[1].sets[0].r<hs[1].lo)){tg=lo;why+="Séance difficile la dernière fois : même charge, on repart du bas. Si ça coince encore, on allège. "}
      else if(rs[0]<lo){w=rnd(Math.min(lw,w)*.95,x);tg=lo;why+="Sous la fourchette la dernière fois : on allège pour retrouver de belles répétitions. "}
      else if(!big&&(av>=4||av>=h.rir+2)){w=rnd(w+inc,x);tg=lo;why+=`Trop de réserve (${nb(av)} en moyenne) : tu peux charger plus, +${nb(inc)} kg. `}
      else{tg=Math.min(hi,Math.min(...rs)+(x.sec?5:1));why+=`Même charge, vise ${tg} ${x.sec?"s":"répétitions"} partout. `}
      if(gap>28){w=rnd(w*.8,x);tg=lo;why+="Reprise après plus de 4 semaines : −20 %. "}else if(gap>14){w=rnd(w*.9,x);tg=lo;why+="Reprise après plus de 2 semaines : −10 %. "}
    }else why+="Première fois : le RIR que tu notes calera la suite. ";
    if(big)why+="Petite charge : on ajoute des répétitions avant des kilos. ";
  }else{const u=x.sec?5:1,b=S.bon[id]||0,D=S.deg[id];lo+=b*u;hi+=b*u;tg=lo;if(D&&D.n){const g=DEG.get(x,D.n);why+=g.t+" ";tp=g.tp||null}
    if(h){const m=Math.min(...h.sets.map(s=>s.r));
      if(S.hard[id]&&h.at<=S.hard[id])why+=`Élastique un cran plus ${bandOf(x)} : on repart de ${lo} répétitions. Pas d'autre élastique ? ${bandOf(x)==="fort"?"Double-le, ou éloigne-toi du point d'ancrage.":"Garde le même et freine une seconde de plus."} `;
      else if(D&&h.at<=D.t)why+=`Nouveau degré : on repart de ${lo}. `;
      else if(off()>14)why+="Reprise après une coupure : on repart du bas de la fourchette. ";
      else{tg=Math.max(lo,Math.min(hi,m+u));why+=`Dernière fois ${m} ${x.sec?"s":"répétitions"} au minimum, vise ${tg} partout. `}}}
  /* charge disponible insuffisante : les répétitions, puis un tempo plus lent, compensent */
  const cp=x.sec?0:MAT.max(x.t);if(cp&&w>cp){const E=h?best(h):e1(w,lo,rir),r=Math.floor((Math.min(E,cp*1.667)/cp-1)*30-rir);w=rnd(cp,x);lo=Math.max(lo,Math.min(20,r));hi=lo+5;tg=lo+(h?1:0);if(r>=14)tp=[4,2,1,1];why+=`Ta charge maxi ici est de ${nb(cp)} kg : plus de répétitions${tp?" et un tempo plus lent":""} pour garder ton niveau. `;if(r>=20)why+="Tu as dépassé ce matériel : quelques disques de plus relanceraient ta progression. "}
  if(W.de){n=Math.max(1,Math.ceil(n/2));rir=4;tg=lo;if(w!=null)w=rnd(w*.9,x);why="Décharge : moitié moins de séries, charge à 90 %. "}
  if(o.pain>=4){if(w!=null)w=rnd(w*.8,x);n=Math.min(n,2);rir=Math.max(rir,3);tg=lo;why+="Charge à −20 % à cause de la douleur. "}
  return {k,id,role,n,lo,hi,rir,rest,w,tg,why,sec:!!x.sec,tp:tp||undefined};
}
const nextSes=()=>sesList().find(s=>!S.done.includes(s.id))||sesList()[0];
const plan=(s,o)=>s.ex.map(e=>rx(e,S.wk,o));
const mins=its=>Math.round(((APP.wu||300)+sum(its,i=>i.n*(i.rest+45)))/60);
function warm(it){const x=X[it.id];if(it.role!=="main"||it.w==null||it.lad!=null)return [];const W=[[.5,8],[.7,5]];if(it.hi<=8)W.push([.85,2]);return W.map(([k,r])=>({w:rnd(it.w*k,x),r}))}
function volume(wk,cyc){const v={};Object.keys(APP.REG).forEach(r=>v[r]=0);S.log.filter(l=>ent()?Date.now()-l.t<7*DAY:!l.m&&l.wk===wk&&l.cyc===cyc).forEach(l=>l.ex.forEach(e=>{const m=X[e.id].m;for(const r in m)v[r]+=m[r]*e.sets.length}));return v}
function target(wk){const v={};Object.keys(APP.REG).forEach(r=>v[r]=0);sesList().forEach(s=>s.ex.forEach(e=>{const i=rx(e,wk),m=X[i.id].m;for(const r in m)v[r]+=m[r]*i.n}));return v}

/* ---------- sons ---------- */
let AC=null;function ac(){try{if(navigator.audioSession)navigator.audioSession.type="playback";AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=="running")AC.resume()}catch(e){}return AC}
function tone(f,d=.12,v=.25,type="sine",t0=0){if(!S.snd||!ac())return;const t=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)}
const gong=()=>{tone(98,2,.5);tone(147,1.6,.28);tone(196,1.1,.18,"triangle");tone(294,.5,.08)};
let WL=null;async function wake(on){try{if(on&&!WL&&document.visibilityState==="visible"){WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>WL=null)}else if(!on&&WL){await WL.release();WL=null}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&S.cur)wake(true)});

/* ---------- figures ---------- */
const TP=x=>x.tp||[3,1,1,1];
function cyc(tp,t){const [e,b,c,h]=tp,T=e+b+c+h;t%=T;const z=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
  if(t<c)return {p:z(t/c),i:2,l:t,d:c};t-=c;if(t<h)return {p:1,i:3,l:t,d:h};t-=h;if(t<e)return {p:1-z(t/e),i:0,l:t,d:e};t-=e;return {p:0,i:1,l:t,d:b}}
const figP=(k,tp,sec,t)=>sec&&/^(hang|towel|farm|pinch|griph|plank|splank|suit|tuck|wall|nlat|nback|top|hollow|wring)$/.test(k)?t:cyc(tp,t).p;
const fig=(k,tp,sec,c="fig")=>`<svg class="${c}" viewBox="0 0 240 180" aria-hidden="true" data-f="${k}" data-t="${tp}" data-s="${sec?1:""}">${FIG.draw(k,.6)}</svg>`;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;let lastF=0;
function loop(ts){if(ts-lastF>32){lastF=ts;document.querySelectorAll("svg[data-f]").forEach(s=>{const r=s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;s.innerHTML=FIG.draw(s.dataset.f,figP(s.dataset.f,s.dataset.t.split(",").map(Number),s.dataset.s,ts/1000))})}requestAnimationFrame(loop)}

/* ---------- écrans ---------- */
/* ouverte depuis Atlas : lien de retour vers la silhouette */
const ATLAS=(()=>{try{if(/[?&]atlas/.test(location.search))sessionStorage.setItem("atlas","1");return sessionStorage.getItem("atlas")==="1"}catch(e){return /[?&]atlas/.test(location.search)}})();
const go=h=>{$("#v").innerHTML=(ATLAS&&!["run","alt","end","check","set"].includes(SUB)&&!(SUB&&(SUB.ex||SUB.man))?`<a class="atl" href="../atlas/">‹ Tous les muscles</a>`:"")+h};
const st=(lab,a,v,step)=>`<div class="st"><button data-a="${a}" data-v="${-step}" aria-label="Moins, ${lab}">−</button><label>${lab}<input class="n" inputmode="decimal" data-i="${a}" value="${nb(v)}"></label><button data-a="${a}" data-v="${step}" aria-label="Plus, ${lab}">+</button></div>`;
const chips=(a,v,l)=>`<div class="ch">${l.map(([k,t])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${String(v)===String(k)}">${t}</button>`).join("")}</div>`;
const LN=APP.ladn||["Pince","Paliers de la pince","Palier de la pince"];
const rg=i=>`${i.lo===i.hi?i.lo:i.lo+"–"+i.hi}${i.sec?" s":""}`,wt=(i,x=X[i.id])=>i.w==null?(x.lb||{fp:"élastique",rext:"élastique",pome:"élastique",tracb:"élastique",fext:"élastique",griph:x.q?"pince":"serviette",pallof:"élastique",apart:"élastique",lift:"sans charge",tuckn:"sans charge",nlat:"main",nback:"mains",wsl:"mur"}[x.f]||"corps"):`${nb(i.w)} ${x.lad?"lb":unit(x)}`;
const ago=t=>{const d=Math.floor((Date.now()-t)/36e5);return d<48?`il y a ${d} h`:`il y a ${Math.floor(d/24)} jours`};
function line(i){const x=X[i.id];return `<button class="li" data-a="ex" data-v="${i.id}"><svg viewBox="0 0 240 180" aria-hidden="true">${FIG.draw(i.an||x.f,.75)}</svg><div><b>${x.n}</b><br><span class="s">${i.n} × ${rg(i)} · ${i.sec?"réserve "+i.rir*5+" s":"RIR "+i.rir}</span></div><span class="n">${wt(i,x)}</span></button>`}
function home(){
  if(!S.ok)return setup(1);
  if(S.cur)return go(`<h1>Séance en cours</h1><p class="s" style="margin:8px 0 18px">${S.cur.name} · commencée ${ago(S.cur.t)}</p><div class="gap"><button class="btn" data-a="resume">Reprendre la séance</button><button class="btn sec" data-a="drop">Abandonner cette séance</button></div>`);
  const s=nextSes(),W=wkInfo(S.wk),its=plan(s,{}),v=volume(S.wk,S.cyc),t=target(S.wk),l=S.log[S.log.length-1],h=l?(Date.now()-l.t)/36e5:99;
  go(`<div class="top"><h1>${APP.name}</h1><button class="lk" data-a="set">Réglages</button></div>
  ${APP.fan(r=>t[r]?Math.min(1,v[r]/t[r]):0)}
  <div class="reg">${Object.keys(APP.REG).map(r=>`<div><span>${APP.REG[r]}</span><span class="n">${nb(v[r])} / ${nb(t[r])} séries</span><i><b style="width:${t[r]?Math.min(100,v[r]/t[r]*100):0}%"></b></i></div>`).join("")}</div>
  ${rounds()}
  <p class="s">${ent()?"Entretien · une séance par semaine":`Semaine ${S.wk} sur 12 · ${W.de?"Décharge":BLOCS[W.b][0]}`}</p><h2 style="margin-top:4px">${s.n}</h2>
  ${ent()&&l&&h<120?`<p class="box">Ta séance d'entretien est faite (${ago(l.t)}). La prochaine dans ${Math.ceil((156-h)/24)} jours environ.</p>`:l&&h<APP.rest?`<p class="box">Dernière séance ${ago(l.t)}. Attends encore ${Math.ceil(APP.rest-h)} h : c'est pendant ce temps que le muscle se construit.</p>`:""}
  <div>${its.map(line).join("")}</div><p class="s" style="margin:12px 0">Environ ${mins(its)} minutes, échauffement compris. Matériel : ${MAT.name().toLowerCase()}. <button class="lk" data-a="set">Changer</button></p>
  ${coach(its)}
  <button class="btn" data-a="check" data-v="${s.id}">Commencer la séance</button>
  <button class="btn sec" style="margin-top:10px" data-a="man" data-v="${s.id}">Déjà faite, sans l'appli</button>
  ${sesList().filter(q=>q!==s&&!S.done.includes(q.id)).map(q=>`<button class="btn sec" style="margin-top:10px" data-a="check" data-v="${q.id}">Plutôt faire : ${q.n}</button>`).join("")}`);
}
/* ronds de la semaine : toucher pour cocher ou décocher */
function rounds(){const L=ent()?sesList().map(s=>[s,!!S.log.length&&Date.now()-S.log[S.log.length-1].t<5*DAY]):sesList().map(s=>[s,S.done.includes(s.id)]),l=S.log[S.log.length-1];
  return `<div class="wk">${L.map(([s,d])=>`<button data-a="${d?"unck":"man"}" data-v="${s.id}" aria-pressed="${d}" aria-label="${s.n}, ${d?"faite, toucher pour décocher":"à faire, toucher pour cocher"}"><i>${d?"✓":""}</i><span>Séance ${s.id}</span></button>`).join("")}</div><p class="s" style="text-align:center;margin:0 0 20px">${l&&!ent()&&!S.done.length&&S.und&&S.und.t===l.t?`${l.name} faite ${ago(l.t)}. <button class="lk" data-a="unck" data-v="">Annuler</button>`:"Touche un rond pour cocher une séance faite"}</p>`}
const coach=its=>{const L=its.filter(i=>i.why&&!/^(Première fois|Palier)/.test(i.why)).map(i=>`<li><b>${X[i.id].n} :</b> ${i.why}</li>`);if(S.adj&&!ent())L.unshift(`<li><b>Volume :</b> ${S.adj>0?"une série de plus":"une série de moins"} par exercice, d'après ta dernière semaine.</li>`);return L.length?`<details class="box"><summary style="padding:0">Ce que le coach a décidé</summary><ul>${L.join("")}</ul></details>`:""};
/* séance notée à la main */
function manV(){const s=sesList().find(q=>q.id===SUB.man)||nextSes(),its=plan(s,{}),d=SUB.d||0;
  go(`<h1>${s.n}</h1><p class="s" style="margin-top:6px">Tu l'as faite sans l'appli ? Note-la ici, le coach en tient compte.</p><h2>C'était quand ?</h2>${chips("mday",d,[[0,"Aujourd'hui"],[1,"Hier"],[2,"Avant-hier"]])}
  <h2>C'était comment ?</h2><div class="gap"><button class="btn sec" data-a="mok" data-v="f">Facile, j'avais de la marge</button><button class="btn" data-a="mok" data-v="b">Juste bien, comme prévu</button><button class="btn sec" data-a="mok" data-v="d">Trop dur, je n'ai pas tout tenu</button></div>
  <h2>Ce qui sera noté</h2>${its.map(line).join("")}<p class="s" style="margin:12px 0">Tu avais d'autres charges ? Saisis-les série par série, sans attendre les repos.</p><div class="gap"><button class="btn sec" data-a="check" data-v="${s.id}">Saisir mes vraies charges</button><button class="btn sec" data-a="home">Retour</button></div>`)}
function mok(f){const s=sesList().find(q=>q.id===SUB.man)||nextSes(),its=plan(s,{}).map(i=>{const v=f==="f"?{r:i.hi,rir:Math.min(4,i.rir+1)}:f==="d"?{r:Math.max(1,i.lo-1),rir:0}:{r:i.tg,rir:Math.min(4,i.rir)};return Object.assign(i,{done:Array.from({length:i.n},()=>Object.assign({w:i.w==null?null:i.w},v))})});
  finish({s:s.id,name:s.n,t:Date.now(),at:Date.now()-(SUB.d||0)*DAY,man:1,pain:0,its})}
/* retire une séance ; si c'est la dernière enregistrée, toute la progression revient en arrière */
function rmLog(i){const l=S.log[i];if(!l)return;S.log.splice(i,1);if(S.und&&S.und.t===l.t){Object.assign(S,S.und.st);S.und=null}else if(!l.m&&l.wk===S.wk&&l.cyc===S.cyc)S.done=S.done.filter(d=>d!==l.s);save()}
/* bilan de fin de semaine : le nombre de séries suit ta récupération */
function weekly(wk,cyc){const L=S.log.filter(l=>!l.m&&l.wk===wk&&l.cyc===cyc),sc=e=>e.sets[0].w==null||X[e.id].sec?sum(e.sets,s=>s.r)/e.sets.length:best(e);let n=0,down=0,res=0,k=0;
  L.forEach(l=>{if(l.soft)return;l.ex.forEach(e=>{res+=sum(e.sets,s=>s.rir)/e.sets.length-e.rir;k++;const p=S.log.filter(q=>q.t<l.t&&!q.soft&&!q.de).flatMap(q=>q.ex).reverse().find(q=>q.id===e.id&&q.lo===e.lo&&q.hi===e.hi&&q.lad===e.lad);if(p){n++;if(sc(e)<sc(p)*.97)down++}})});
  const soft=L.filter(l=>l.soft).length,a=S.adj||0;
  if(soft*2>=L.length&&soft||n>2&&down/n>=.5){S.adj=Math.max(-1,a-1);return S.adj<a?(soft?"Douleur cette semaine":"Tes performances baissent sur la moitié des exercices")+" : une série de moins par exercice pour mieux récupérer.":""}
  if(k>2&&res/k>=1&&(!n||down/n<=.2)){S.adj=Math.min(1,a+1);return S.adj>a?"Tu termines avec de la marge et tu récupères bien : une série de plus par exercice.":""}
  if(a<0&&(!n||down/n<.34)){S.adj=0;return "Tu as récupéré : retour au nombre de séries prévu."}return ""}
function check(){const p=PEND.pain;go(`<h1>Avant de commencer</h1><h2>Ta forme aujourd'hui</h2>${chips("fit",PEND.fit,[[0,"Fatigué"],[1,"Normal"],[2,"En forme"]])}
  <h2>Douleur ${APP.joint}</h2><div class="top"><span class="n" id="pv" style="font-size:44px">${p}/10</span><span class="s" id="pt">${painTxt(p)}</span></div><input type="range" min="0" max="10" value="${p}" data-i="pain" aria-label="Douleur de 0 à 10">
  ${APP.warn?`<p class="box">${APP.warn}</p>`:""}
  <h2>Mise en route${APP.wu?"":", 3 à 5 minutes"}</h2><ul>${APP.prep.map(t=>`<li>${t}</li>`).join("")}</ul>
  <div class="gap" style="margin-top:20px"><button class="btn" id="gob" data-a="start" ${p>=6?"hidden":""}>C'est parti</button><p class="box" id="no" ${p>=6?"":"hidden"}>À 6 sur 10 ou plus, on ne charge pas aujourd'hui. Repose l'articulation, et si la douleur revient d'une séance à l'autre ou réveille la nuit, montre-la à ton kiné ou à ton médecin.</p><button class="btn sec" data-a="home">Retour</button></div>`)}
const painTxt=p=>p<=3?"Séance normale":p<=5?"Séance allégée : −20 %, exercices remplacés":"Pas de charge aujourd'hui";
function start(){const s=sesList().find(q=>q.id===PEND.s),its=plan(s,PEND).map(i=>Object.assign(i,{done:[],wd:[],inp:{w:i.w,r:i.tg,rir:Math.min(4,i.rir)}}));
  S.cur={s:s.id,name:s.n,t:Date.now(),pain:PEND.pain,fit:PEND.fit,i:0,its,rest:null};save();wake(true);ac();SUB="run";draw()}
function run(){const C=S.cur,I=C.its[C.i],x=X[I.id],full=I.done.length>=I.n,tp=I.tp||TP(x),wu=warm(I),wleft=wu.length&&I.wd.length<wu.length&&!I.done.length;
  go(`<div class="top"><span class="s">Exercice ${C.i+1} sur ${C.its.length} · ${ROLE[I.role].n}</span><button class="lk" data-a="pause">Quitter</button></div>
  <h1 style="margin:4px 0 12px">${x.n}</h1>${fig(I.an||x.f,tp,I.sec)}
  <p style="margin:12px 0 4px"><b class="n" style="font-size:22px">${I.n} × ${rg(I)}${I.w==null?wt(I,x)==="corps"?", poids du corps":", "+wt(I,x):" à "+wt(I,x)}</b></p><p class="s">${I.sec?"Arrête "+I.rir*5+" s avant de lâcher":"RIR "+I.rir} · ${I.sec?"maintien":`tempo ${tp.join("-")}`} · repos ${Math.floor(I.rest/60)} min ${I.rest%60||""}</p>
  ${I.why?`<p class="s" style="margin-top:6px">${I.why}</p>`:""}
  ${wleft?`<div class="box"><b>Séries d'échauffement</b>${wu.map((q,i)=>`<div class="row"><span class="n">${q.r} × ${nb(q.w)} ${unit(x)}</span>${I.wd.includes(i)?"<span>Fait</span>":`<button class="lk" data-a="wu" data-v="${i}">Valider</button>`}</div>`).join("")}<button class="lk" data-a="wskip" style="margin-top:8px">Passer l'échauffement</button></div>`:""}
  <div class="sets">${Array.from({length:Math.max(I.n,I.done.length)},(_,i)=>{const d=I.done[i];return `<div class="${d?"ok":i===I.done.length?"now":""}">${d?`<b class="n">${d.w==null?"":nb(d.w)+" × "}${d.r}${I.sec?" s":""}</b><br>${I.sec?"réserve "+d.rir*5+" s":"RIR "+d.rir}${d.rir>=4?"+":""}`:`Série ${i+1}`}</div>`}).join("")}</div>
  ${I.msg?`<p class="box" role="status">${I.msg}</p>`:""}
  ${full?`<div class="gap"><button class="btn" data-a="next">${C.i+1<C.its.length?"Exercice suivant":"Terminer la séance"}</button></div>`:`<div class="gap">
  <div class="gap">${I.w==null?"":st(x.lad?"Pince (lb)":"Charge ("+unit(x)+")","iw",I.inp.w,x.lad?50:incOf(x))}${st(I.sec?"Secondes":"Répétitions"+(x.side?" / côté":""),"ir",I.inp.r,I.sec?5:1)}</div>
  <div><p class="s" style="margin-bottom:8px">${I.sec?"Combien de "+"temps aurais-tu encore pu tenir ?":"Combien de répétitions propres te restait-il ? (RIR)"}</p>${chips("irir",I.inp.rir,I.sec?[[0,"0 s"],[1,"5 s"],[2,"10 s"],[3,"15 s"],[4,"20 s+"]]:[[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4+"]])}</div>
  <button class="btn" data-a="ok">Valider la série ${I.done.length+1}</button><button class="btn sec" data-a="tempo">${I.sec?"Lancer le chrono de maintien":"Me guider au tempo"}</button></div>`}
  <h2>Exécution</h2><ul>${x.c.map(c=>`<li>${c}</li>`).join("")}</ul><p class="s"><b>Erreur fréquente :</b> ${x.e}</p>
  <div class="gap" style="margin-top:18px">${I.done.length?`<button class="btn sec" data-a="undo">Corriger la dernière série</button>`:`<button class="btn sec" data-a="alt">Remplacer cet exercice</button>`}${full?"":`<button class="btn sec" data-a="next">Passer à la suite</button>`}</div>`)}
function altV(){const I=S.cur.its[S.cur.i];go(`<h1>Remplacer par</h1><p class="s" style="margin:8px 0">Même région visée, avec ton matériel. Le changement reste en place pour les prochaines séances ici.</p>${[...new Set([baseId(I.k)].concat(X[I.id].alt,Object.keys(X).filter(i=>reg0(i)===reg0(I.id))))].filter(i=>i!==I.id&&X[i]&&!X[i].old&&!X[i].lad&&okx(i)&&!S.cur.its.some(q=>q.id===i)).map(id=>`<button class="li" data-a="swap" data-v="${id}">${fig(X[id].f,TP(X[id]),X[id].sec,"")}<div><b>${X[id].n}</b><br><span class="s">${X[id].why}</span></div></button>`).join("")}<button class="btn sec" style="margin-top:18px" data-a="resume">Garder l'exercice</button>`)}
const baseId=k=>{for(const d in APP.SES)for(const s of APP.SES[d])for(const e of s.ex)if(e[0]===k)return e[1]};
function valid(){const C=S.cur,I=C.its[C.i],x=X[I.id],q=I.inp,inc=incOf(x);I.done.push({w:I.w==null?null:q.w,r:q.r,rir:q.rir});I.msg="";
  if(!x.lad&&I.w!=null&&!I.sec&&!wkInfo(S.wk).de&&C.pain<4){if(q.r<I.lo){q.w=rnd(q.w*.95,x);I.msg=`Sous la fourchette. Série suivante à ${nb(q.w)} ${unit(x)}.`}else if((q.rir>=4||q.rir>=I.rir+2)&&q.r>=I.tg&&inc/q.w>.25){q.r+=2;I.msg="Trop facile, mais le saut de charge serait trop gros. Garde la charge et vise 2 répétitions de plus."}else if((q.rir>=4||q.rir>=I.rir+2)&&q.r>=I.tg){q.w=rnd(MAT.max(x.t)?Math.max(I.w,Math.min(MAT.max(x.t),q.w+inc)):q.w+inc,x);I.msg=`Trop facile : tu en avais ${q.rir}${q.rir>=4?" ou plus":""} en réserve pour un objectif de ${I.rir}. Série suivante à ${nb(q.w)} ${unit(x)}.`}else if(q.rir===0&&I.rir>0)I.msg="Échec atteint. Garde une répétition en réserve : même stimulus, moins de fatigue pour les tendons."}
  if(I.done.length>=I.n&&I.w!=null)I.msg="";
  const last=I.done.length>=I.n&&C.i===C.its.length-1;C.rest=last?null:{e:Date.now()+I.rest*1e3,b:9};save();ac();draw()}
function finish(M){const C=M&&M.its?M:S.cur,at=C.at||Date.now(),st0=JSON.parse(JSON.stringify({done:S.done,wk:S.wk,cyc:S.cyc,lad:S.lad,swap:S.swap,nx:S.nx,bon:S.bon,hard:S.hard,deg:S.deg,adj:S.adj,mr:S.mr})),W=wkInfo(S.wk),ex=C.its.filter(i=>i.done.length).map(i=>({id:i.id,k:i.k,lo:i.lo,hi:i.hi,rir:i.rir,lad:i.lad,sets:i.done}));
  if(!ex.length){S.cur=null;save();SUB=null;TAB="home";wake(false);return draw()}
  const recs=[],ups=[];ex.forEach(e=>{const x=X[e.id];if(C.man||x.lad||x.sec||e.sets[0].w==null)return;const o=S.log.flatMap(l=>l.ex.filter(q=>q.id===e.id)).map(best),b=best(e);if(o.length&&b>Math.max(...o)+.05)recs.push(`${x.n} : 1RM estimé ${nb(b)} kg`)});
  S.log.push({t:at,d:C.man?0:Date.now()-C.t,man:C.man?1:0,wk:S.wk,cyc:S.cyc,s:C.s,name:C.name,pain:C.pain,soft:C.pain>=4?1:0,de:W.de?1:0,m:ent()?1:0,ex});S.log.sort((a,b)=>a.t-b.t);S.und={t:at,st:st0};
  if(C.pain<4&&!W.de)ex.forEach(e=>{const x=X[e.id],top=e.sets.every(s=>s.r>=e.hi)&&sum(e.sets,s=>s.rir)/e.sets.length>=Math.min(1,e.rir);
    if(x.lad){if(top&&e.sets.length>1&&S.lad<APP.LAD.length-1){S.lad++;ups.push(`${LN[0]} : palier ${S.lad+1} débloqué, ${APP.LAD[S.lad].t}`)}else{const h=hist(e.id,2);if(S.lad&&h.length>1&&h.every(q=>q.lad===S.lad&&q.sets[0].r<q.lo)){S.lad--;ups.push(`${LN[0]} : retour au palier ${S.lad+1} pour consolider`)}}}
    else if(top&&x.next&&okx(x.next)&&e.sets.length>1&&e.sets[0].w==null){S.nx[e.id]=x.next;ups.push(`${x.n} maîtrisé : tu passes à « ${X[x.next].n} »`)}
    else if(e.sets[0].w==null&&e.sets.length>1){const b=S.bon[e.id]||0,h=hist(e.id,2);
      if(top&&bandOf(x)){S.hard[e.id]=at;ups.push(`${x.n} : prends un élastique un cran plus ${bandOf(x)} la prochaine fois`)}
      else if(top&&b<(x.sec?4:e.lo-b<=4?3:5)){S.bon[e.id]=b+1;ups.push(`${x.n} : l'objectif monte de ${x.sec?"5 secondes":"1 répétition"}`)}
      else if(top){const n=(S.deg[e.id]||{n:0}).n,mx=APP.id==="aplomb"||APP.id==="rempart"&&x.risk===0||!Object.keys(x.m).length?2:DEG.max(x);if(n<mx){S.deg[e.id]={n:n+1,t:at};S.bon[e.id]=0;ups.push(`${x.n} : maximum atteint, on durcit. ${DEG.get(x,n+1).t}`)}}
      else if(h.length>1&&h.every(q=>q.sets[0].r<q.lo)){const bk=Object.keys(X).find(k=>X[k].next===e.id);
        if(b){S.bon[e.id]=b-1;ups.push(`${x.n} : objectif un peu plus bas, le temps de consolider`)}else if(S.deg[e.id]&&S.deg[e.id].n){S.deg[e.id]={n:S.deg[e.id].n-1,t:at};ups.push(`${x.n} : un degré de moins, le temps de consolider`)}else if(bk&&(S.nx[bk]===e.id||APP.niv)){S.nx[bk]=0;ups.push(`Retour à « ${X[bk].n} » pour consolider`)}else if(bandOf(x))ups.push(`${x.n} : prends un élastique ${bandOf(x)==="fin"?"plus épais":"moins fort"}`)}}});
  /* au-delà de 13 mois, on ne garde que la meilleure série de chaque exercice : la mémoire du téléphone tient des années */
  S.log=S.log.filter(l=>!(l.s==="coach"&&Date.now()-l.t>400*DAY));S.log.forEach(l=>{if(!l.z&&Date.now()-l.t>400*DAY){l.z=1;l.ex.forEach(e=>{if(e.sets.length>1)e.sets=[e.sets.reduce((a,q)=>e1(q.w||1,q.r+q.rir)>e1(a.w||1,a.r+a.rir)?q:a)]})}});
  let nw=0;if(ent())S.mr++;else if(!S.done.includes(C.s))S.done.push(C.s);if(!ent()&&sesList().every(s=>S.done.includes(s.id))){if(!W.de){const c=weekly(S.wk,S.cyc);if(c)ups.push("Coach : "+c)}S.done=[];S.wk++;nw=1;if(S.wk>12){S.wk=1;S.cyc++;}}
  SHOWN={ex,recs,ups,nw,man:C.man,d:Date.now()-C.t};S.cur=null;save();wake(false);SUB="end";draw();gong()}
function end(){const E=SHOWN,W=wkInfo(S.wk);go(`<h1>Séance enregistrée</h1><p class="s" style="margin:8px 0 14px"><span class="n">${sum(E.ex,e=>e.sets.length)}</span> séries ${E.man?"notées. Tu peux annuler en touchant le rond de la séance":`en <span class="n">${Math.max(1,Math.round(E.d/6e4))}</span> min`}.</p>
  ${E.recs.length?`<div class="box"><b>Record${E.recs.length>1?"s":""}</b><ul>${E.recs.map(r=>`<li>${r}</li>`).join("")}</ul></div>`:""}${E.ups.length?`<div class="box"><b>Progression</b><ul>${E.ups.map(r=>`<li>${r}</li>`).join("")}</ul></div>`:""}
  ${E.nw?`<div class="box"><b>Semaine validée.</b> Prochaine : semaine ${S.wk}, ${W.de?"décharge":BLOCS[W.b][0].toLowerCase()}.${S.wk===1?" Tu commences un nouveau cycle de 12 semaines : tes charges continuent de monter et les exercices secondaires changent.":""}</div>`:""}
  <h2>La prochaine fois</h2>${sesList().flatMap(s=>s.ex).filter((e,i,a)=>E.ex.some(q=>q.k===e[0])&&a.findIndex(z=>z[0]===e[0])===i).map(e=>rx(e,S.wk)).map(line).join("")}<button class="btn" style="margin-top:20px" data-a="home">Terminé</button>`)}

const COMBI=`<h2>Combiner tes applis</h2><p>Deux groupes en priorité (dose Normale), tous les autres en Entretien. Change de priorités à la fin d'un cycle de 12 semaines. Exemple avec le dos et les épaules :</p><ul><li><b>Jour 1 :</b> Envergure A, puis Aplomb</li><li><b>Jour 2 :</b> Carrure A, puis Rempart</li><li><b>Jour 3 :</b> repos ou course, Aplomb si tu veux</li><li><b>Jour 4 :</b> Plastron, puis Levier</li><li><b>Jour 5 :</b> Envergure B, puis Étau</li><li><b>Jour 6 :</b> Carrure B, puis Ressort</li><li><b>Jour 7 :</b> repos</li></ul><p class="s">Si une journée est trop longue, saute l'appli en Entretien et fais-la un autre jour. Toujours le grip après le dos, et les jambes loin d'une sortie rapide ou longue. Ces séances remplacent celles du même muscle dans tes autres programmes.</p><p class="s" style="margin-top:10px"><b>Avec les tractions :</b> elles font déjà travailler les dorsaux. Si Ascension est une de tes deux priorités, passe Envergure en Entretien, et l'inverse.</p>`;
function prog(){if(ent())return go(`<h1>Programme</h1><h2>Entretien</h2><p>Une séance par semaine, deux séries par exercice, avec des charges qui restent lourdes. Les séances de l'appli tournent d'une semaine à l'autre. Ton cycle de 12 semaines est en pause à la semaine ${S.wk} : il reprend si tu repasses en dose Normale dans Réglages.</p>${APP.SES[S.days].map(s=>`<h3 style="margin:22px 0 4px">${s.n}</h3><p class="s">${s.g}</p>`).join("")}<h2>Cette semaine</h2>${sesList()[0].ex.map(e=>line(rx(e,S.wk))).join("")}${COMBI}`);const W=wkInfo(S.wk),v=SUB&&SUB.wk||S.wk,V=wkInfo(v),tot=w=>sum(sesList(),s=>sum(s.ex,e=>rx(e,w).n)),mx=Math.max(...Array.from({length:12},(_,i)=>tot(i+1)));
  go(`<h1>Programme</h1><p class="s" style="margin-top:6px">Cycle ${S.cyc}. Tu avances quand tes ${S.days} séances sont faites, pas quand le calendrier tourne.</p>
  <div class="cy">${Array.from({length:12},(_,i)=>`<button data-a="wk" data-v="${i+1}" aria-label="Semaine ${i+1}" class="${i+1===v?"cu":i+1<S.wk?"ok":""}" style="height:${tot(i+1)/mx*100}%"></button>`).join("")}</div><div class="lab">${Array.from({length:12},(_,i)=>`<span>${i+1}</span>`).join("")}</div>
  <h2>Semaine ${v}${v===S.wk?", en cours":""}</h2><p><b>${V.de?"Décharge":BLOCS[V.b][0]}.</b> ${V.de?"Moitié moins de séries, charges à 90 %. La fatigue retombe et les tendons rattrapent les muscles.":BLOCS[V.b][1]}</p>
  ${sesList().map(s=>`<h3 style="margin:22px 0 4px">${s.n}${v===S.wk&&S.done.includes(s.id)?" · faite":""}</h3><p class="s">${s.g}</p>${s.ex.map(e=>line(rx(e,v))).join("")}`).join("")}
  ${COMBI}`)}
function exos(){const hid=Object.keys(X).filter(k=>!X[k].old&&!okx(k)).length;go(`<h1>Exercices</h1><p class="s" style="margin-top:6px">Faisables avec le matériel de « ${MAT.name()} ».${hid?` ${hid} autres sont masqués.`:""} <button class="lk" data-a="set">Changer</button></p>${Object.keys(APP.REG).concat("").map(r=>`<h2>${APP.REG[r]||"Prévention"}</h2>${Object.keys(X).filter(k=>!X[k].old&&okx(k)&&(Object.keys(X[k].m)[0]||"")===r).map(k=>`<button class="li" data-a="ex" data-v="${k}">${`<svg viewBox="0 0 240 180" aria-hidden="true">${FIG.draw(X[k].f,.75)}</svg>`}<div><b>${X[k].n}</b><br><span class="s">${X[k].why}</span></div></button>`).join("")}`).join("")}`)}
function exV(){const id=SUB.ex,x=X[id],h=S.log.flatMap(l=>l.ex.filter(e=>e.id===id).map(e=>Object.assign({t:l.t},e))).slice(-6).reverse();go(`<button class="lk" data-a="back">Retour</button><h1 style="margin:6px 0 12px">${x.n}</h1>${fig(x.f,TP(x),x.sec)}<p style="margin:14px 0">${x.why}</p>
  <h2>Exécution</h2><ul>${x.c.map(c=>`<li>${c}</li>`).join("")}</ul><p><b>Erreur fréquente :</b> ${x.e}</p><p class="s" style="margin-top:12px">${x.sec?"Exercice de maintien, compté en secondes.":`Tempo ${TP(x).join("-")} : ${TP(x)[0]} s d'excentrique, ${TP(x)[1]} s en étirement, ${TP(x)[2]} s de concentrique, ${TP(x)[3]} s en contraction.`} Contrainte ${APP.joint} : ${["faible","modérée","élevée"][x.risk]}.</p>
  <h2>Compte pour</h2><ul>${Object.keys(x.m).map(r=>`<li>${APP.REG[r]} : ${x.m[r]===1?"1 série":"½ série"}</li>`).join("")||"<li>Prévention, non comptée dans le volume</li>"}</ul>
  ${h.length?`<h2>Tes dernières séances</h2>${h.map(e=>`<div class="row"><span class="s">${new Date(e.t).toLocaleDateString("fr-FR",{day:"numeric",month:"short"})}</span><span class="n">${e.sets.map(s=>(s.w==null?"":nb(s.w)+"×")+s.r).join("  ")}</span></div>`).join("")}`:""}
  ${x.alt.some(okx)?`<h2>Alternatives</h2>${x.alt.filter(okx).map(a=>`<button class="li" data-a="ex" data-v="${a}"><b>${X[a].n}</b></button>`).join("")}`:""}`)}
function chart(p,u){if(p.length<2)return `<p class="s">La courbe apparaît à partir de deux mesures.</p>`;const y=p.map(q=>q.y),a=Math.min(...y),b=Math.max(...y),d=b-a||1,px=i=>12+i/(p.length-1)*300,py=v=>110-(v-a)/d*84;
  return `<svg viewBox="0 0 330 140" width="100%" role="img" aria-label="De ${nb(y[0])} à ${nb(y[y.length-1])} ${u}"><path d="M12 110H318M12 26H318" stroke="var(--line)"/><polyline points="${p.map((q,i)=>px(i)+","+py(q.y)).join(" ")}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round"/>${p.map((q,i)=>`<circle cx="${px(i)}" cy="${py(q.y)}" r="3.5" fill="var(--hot)"/>`).join("")}<text x="12" y="18" fill="var(--soft)" font-size="13">${nb(b)} ${u}</text><text x="12" y="130" fill="var(--soft)" font-size="13">${nb(a)} ${u}</text></svg>`}
function stats(){const ids=[...new Set(S.log.flatMap(l=>l.ex.map(e=>e.id)))].filter(i=>!X[i].lad),sel=SUB&&SUB.c&&ids.includes(SUB.c)?SUB.c:ids[0],x=X[sel];
  const pts=sel?S.log.filter(l=>!l.soft&&!l.de).flatMap(l=>l.ex.filter(e=>e.id===sel)).map(e=>({y:x.sec||e.sets[0].w==null?Math.max(...e.sets.map(s=>s.r)):best(e)})):[];
  go(`<h1>Progrès</h1>${APP.LAD?`<h2>${LN[1]}</h2><p>Palier ${S.lad+1} : <b>${APP.LAD[S.lad].t}</b></p><p class="s" style="margin-top:4px">${APP.LAD[S.lad+1]?`Ensuite : ${APP.LAD[S.lad+1].t}`:""}</p>`:""}
  <h2>${x&&!x.sec&&x.t!=="c"?"1RM estimé":"Meilleure série"}</h2>${ids.length?`<select data-i="chart" aria-label="Exercice affiché">${ids.map(i=>`<option value="${i}" ${i===sel?"selected":""}>${X[i].n}</option>`).join("")}</select>${chart(pts,x.sec?"s":x.t==="c"?"reps":"kg")}`:`<p class="s">Termine ta première séance pour voir ta courbe.</p>`}
  <h2>${APP.meas}</h2>${st(APP.mu?APP.mu[1]:"Centimètres","ms",PEND.ms!=null?PEND.ms:(S.meas.length?S.meas[S.meas.length-1].y:APP.m0),APP.mu?1:.5)}<button class="btn sec" style="margin:12px 0" data-a="maddr">Enregistrer la mesure</button>${chart(S.meas,APP.mu?APP.mu[0]:"cm")}<p class="s">${APP.mhow}</p>
  <h2>Historique</h2>${S.log.length?S.log.map((l,i)=>[l,i]).slice(-20).reverse().map(([l,i])=>`<details><summary><span>${l.name}<br><span class="s" style="font-weight:400">${new Date(l.t).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})} · semaine ${l.wk}${l.man?" · notée à la main":""}</span></span></summary><div>${l.ex.map(e=>`<div class="row"><span>${X[e.id].n}</span><span class="n">${e.sets.map(s=>(s.w==null?"":nb(s.w)+"×")+s.r).join("  ")}</span></div>`).join("")}<button class="lk" data-a="dell" data-v="${i}">Supprimer cette séance</button></div></details>`).join(""):`<p class="s">Aucune séance pour l'instant.</p>`}`)}
const GLO=[["Hypertrophie","Augmentation du volume des fibres musculaires. Elle dépend surtout de la tension mécanique, du nombre de séries difficiles et de la proximité de l'échec."],["RIR","« Reps in reserve » : le nombre de répétitions propres qu'il te restait. RIR 2 veut dire que tu aurais pu en faire deux de plus."],["1RM et 1RM estimé","La charge maximale sur une répétition. L'appli l'estime sans la tester, avec la formule d'Epley appliquée à tes répétitions plus ton RIR."],["Double progression","Tu gardes la charge jusqu'à atteindre le haut de la fourchette sur toutes les séries, puis tu augmentes la charge et tu repars du bas."],["Tempo 3-1-1-1","Dans l'ordre : excentrique, pause en étirement, concentrique, pause en contraction, en secondes."],["Excentrique","La phase où le muscle freine la charge en s'allongeant. C'est là qu'il supporte le plus de tension."],["Force nerveuse","La capacité à recruter plus de fibres, plus vite. Elle progresse avec des charges lourdes et des séries de 3 à 5."],["Accumulation, intensification","Deux blocs qui se suivent : d'abord plus de séries, ensuite plus lourd avec moins de répétitions."],["Décharge","Une semaine allégée toutes les 4 semaines pour laisser retomber la fatigue."],["Série directe, demi-série","Une série compte pour 1 sur le muscle principal et ½ sur un muscle qui aide."]];
function learn(){go(`<h1>Comprendre</h1><h2>${APP.lt}</h2>${APP.learn.map(([a,b])=>`<details><summary>${a}</summary><div>${b}</div></details>`).join("")}<h2>Le vocabulaire</h2>${GLO.map(([a,b])=>`<details><summary>${a}</summary><div>${b}</div></details>`).join("")}
  <h2>Sur quoi c'est fondé</h2><ul>${APP.src.concat([["Volume et fréquence hebdomadaires, méta-régression (Pelland et coll.)","https://sportrxiv.org/index.php/server/preprint/download/460/967/908"],["Travail en position étirée, méta-analyse","https://pure.ulster.ac.uk/en/publications/muscle-hypertrophy-from-partial-repetition-at-long-vs-short-muscl/"]]).map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ul><p class="s">Les études fixent les grandes lignes (volume, effort, étirement). Le détail des séries et des paliers est un choix d'entraînement, ajusté par tes résultats. Cette appli ne remplace pas l'avis d'un kiné ou d'un médecin.</p>`)}
function setup(first){const ids=[...new Set(Object.values(APP.SES).flat().flatMap(s=>s.ex.map(e=>exId(e[0],e[1]))))].filter(i=>X[i].t!=="c"&&!X[i].lad);
  go(`${first?`<h1>${APP.name}</h1>${APP.fan(()=>1)}<p>${APP.intro}</p>`:`<div class="top"><h1>Réglages</h1><button class="lk" data-a="home">Fermer</button></div>`}
  <h2>Ton matériel</h2><div id="mat"></div>
  ${APP.niv?`<h2>Ton niveau</h2>${chips("niv",S.niv,[[1,"Débutant"],[1.3,"Moyen"],[1.7,"Avancé"]])}<p class="s" style="margin-top:8px">Il choisit les variantes de départ. Ensuite, le programme suit tes résultats.</p>`:""}
  ${Object.keys(APP.SES).length>1&&!ent()?`<h2>Séances par semaine</h2>${chips("days",S.days,Object.keys(APP.SES).map(d=>[d,d+" séances"]))}`:""}
  <h2>Dose</h2>${chips("dose",S.dose,[[2,"Entretien"],[0,"Prudente"],[1,"Normale"]])}<p class="s" style="margin-top:8px">Normale pour un groupe en priorité. Prudente : une série de moins par exercice, après une coupure ou en période de rush. Entretien : une séance courte par semaine pour garder tes acquis pendant que tu pousses un autre groupe.</p>
  ${ids.length?`<h2>${first?"Tes charges de départ":"Charges de référence"}</h2>`:""}<p class="s" ${ids.length?"":"hidden"}>${first?"Mets ce que tu soulèves proprement en gardant 3 répétitions en réserve. En cas de doute, reste en dessous : l'appli corrige dès la première série.":"Elles servent pour les exercices que tu n'as pas encore faits ici."}</p>
  ${ids.map(i=>`<div class="row"><span>${X[i].n}<br><span class="s">${unit(X[i])}</span></span>${st("","w:"+i,S.w[i]!=null?S.w[i]:X[i].w,incOf(X[i]))}</div>`).join("")}
  ${ids.length?"<h2>Plus petit ajout possible</h2>":""}${[["b","Barre"],["h","Haltères, par main"],["p","Tirage ou poulie"],["m","Petites charges"]].filter(([k])=>Object.values(X).some(x=>!x.old&&x.t===k)).map(([k,t])=>`<div class="row"><span>${t}</span>${st("kg","n:"+k,S.inc[k],.5)}</div>`).join("")}
  ${APP.LAD?`<h2>${LN[2]}</h2><select data-i="lad" aria-label="Palier">${APP.LAD.slice(0,Math.max(S.lad+7,APP.ladn0||0)).map((l,i)=>`<option value="${i}" ${i===S.lad?"selected":""}>${i+1}. ${l.t}</option>`).join("")}</select>`:""}
  ${first?`<button class="btn" style="margin-top:28px" data-a="ready">Créer mon programme</button>`:`<h2>Son</h2>${chips("snd",S.snd,[[1,"Activé"],[0,"Coupé"]])}<button class="lk" data-a="test">Écouter le son de fin de repos</button>
  <h2>Sauvegarde</h2><p class="s">Tes séances restent sur ce téléphone. Copie ta sauvegarde de temps en temps dans tes notes.</p><div class="gap" style="margin-top:12px"><button class="btn sec" data-a="copy">Copier ma sauvegarde</button><textarea rows="3" id="imp" placeholder="Colle ici une sauvegarde" aria-label="Sauvegarde à restaurer"></textarea><button class="btn sec" data-a="imp">Restaurer</button><button class="btn sec" data-a="reset">Tout effacer</button></div><p id="msg" class="s" role="status" style="margin-top:10px"></p>`}`);MAT.ui($("#mat"),()=>{RC={};0});MAT.save()}

/* ---------- guidage au tempo / chrono ---------- */
let T=null;const PHN=["Freine","Étirement","Pousse","Serre"];
function tempo(){const I=S.cur.its[S.cur.i],x=X[I.id];ac();T={I,x,tp:I.tp||TP(x),t0:performance.now()+4000,k:"",r:0};$("#tempo").hidden=false;tick()}
function tick(){if(!T)return;const el=$("#tempo"),t=(performance.now()-T.t0)/1000,I=T.I,fk=I.an||T.x.f;let big,ph,p=0;
  if(t<0){big=Math.ceil(-t);ph="Mets-toi en place";if(T.k!=="c"+big){T.k="c"+big;tone(big>1?660:660,.1)}p=I.sec?0:0}
  else if(I.sec){const s=Math.floor(t);T.r=s;big=s;ph=s>=I.inp.r?"Objectif atteint, tiens encore si c'est propre":`Objectif ${I.inp.r} s`;p=t;if(T.k!==s){T.k=s;if(s===0)tone(880,.25);else if(s===I.inp.r)gong();else if(s%10===0)tone(520,.1)}p=figP(fk,T.tp,1,t)}
  else{const L=sum(T.tp),n=Math.floor(t/L),c=cyc(T.tp,/^(dc|di|ec|eh|pom|poh|gripn|split|gob|bsq|dcs|efs|pike|bulg|sq1)/.test(fk)?t+T.tp[2]+T.tp[3]:t);p=c.p;big=n+1;T.r=n;ph=(T.x.ph||APP.ph||PHN)[c.i]+" "+Math.max(1,Math.ceil(c.d-c.l));const k=n+"-"+c.i+"-"+Math.floor(c.l);if(k!==T.k){const nw=T.k.split("-").slice(0,2).join()!==[n,c.i].join();T.k=k;nw?tone([330,262,660,784][c.i],.18,.3):tone(440,.05,.08)}if(n>=I.hi+5){big=n;return stopT()}}
  if(!T.dom){el.innerHTML=`<svg viewBox="0 0 240 180" aria-hidden="true"></svg><div class="ph"></div><div class="big n"></div><button class="btn" data-a="tstop">Série terminée</button><button class="btn sec" data-a="tkill">Annuler</button>`;T.dom=1}
  el.children[0].innerHTML=FIG.draw(fk,p);el.children[1].textContent=ph;el.children[2].textContent=big;requestAnimationFrame(tick)}
function stopT(){if(!T)return;if(T.r>0)T.I.inp.r=T.r+(T.I.sec?0:(performance.now()-T.t0)/1000/sum(T.tp)%1>.45?1:0);T=null;$("#tempo").hidden=true;save();draw()}

/* ---------- minuteur de repos ---------- */
setInterval(()=>{const R=S.cur&&S.cur.rest,el=$("#rest");if(!R){el.hidden=true;return}const l=Math.ceil((R.e-Date.now())/1000);
  if(l<=0){S.cur.rest=null;save();el.hidden=true;document.body.style.paddingBottom="";if(l>-5){gong();if(navigator.vibrate)navigator.vibrate([200,80,200])}return}
  if(l<=3&&l<R.b){R.b=l;tone(700,.12,.3)}
  if(!el.firstChild)el.innerHTML=`<b class="n"></b><button data-a="r" data-v="-15">−15 s</button><button data-a="r" data-v="15">+15 s</button><button data-a="r" data-v="x">Passer</button>`;
  el.hidden=!!T;document.body.style.paddingBottom="60px";el.firstChild.textContent=Math.floor(l/60)+":"+String(l%60).padStart(2,"0")},200);

/* ---------- navigation et actions ---------- */
function draw(top=true){$("nav").hidden=!S.ok||["run","alt","end","check"].includes(SUB);
  if(SUB==="run"&&S.cur)run();else if(SUB==="alt")altV();else if(SUB==="end")end();else if(SUB==="check")check();else if(SUB==="set")setup(0);else if(SUB&&SUB.man)manV();else if(SUB&&SUB.ex)exV();
  else({home,prog,exos,stats,learn})[TAB]();
  document.querySelectorAll("nav button").forEach(b=>b.dataset.v===TAB?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));if(top)scrollTo(0,0)}
const inp=()=>S.cur.its[S.cur.i].inp,lim=(v,m=0)=>Math.max(m,Math.round(v*100)/100);
function num(k,v){if(k==="iw")inp().w=lim(v,.5);else if(k==="ir")inp().r=Math.round(lim(v));else if(k==="ms")PEND.ms=lim(v);else if(k[0]==="w")S.w[k.slice(2)]=lim(v,.5);else if(k[0]==="n")S.inc[k.slice(2)]=lim(v,.5);save()}
function cur(k){return k==="iw"?inp().w:k==="ir"?inp().r:k==="ms"?PEND.ms!=null?PEND.ms:(S.meas.length?S.meas[S.meas.length-1].y:APP.m0):k[0]==="w"?(S.w[k.slice(2)]!=null?S.w[k.slice(2)]:X[k.slice(2)].w):S.inc[k.slice(2)]}
const ACT={
 tab:v=>{TAB=v;SUB=null;draw()},home:()=>{TAB="home";SUB=null;draw()},set:()=>{SUB="set";draw()},ready:()=>{S.ok=1;save();draw()},
 days:v=>{S.days=+v;S.done=S.done.filter(d=>APP.SES[v].some(s=>s.id===d));if(APP.SES[v].every(s=>S.done.includes(s.id))){S.done=[];S.wk=S.wk%12+1}save();draw(false)},niv:v=>{S.niv=+v;S.nx={};save();draw(false)},dose:v=>{S.dose=+v;save();draw(false)},snd:v=>{S.snd=+v;save();draw(false)},test:()=>gong(),
 check:v=>{PEND={pain:0,fit:1,s:v};SUB="check";draw()},fit:v=>{PEND.fit=+v;draw(false)},start,resume:()=>{SUB="run";wake(true);draw()},pause:()=>{SUB=null;TAB="home";wake(false);draw()},
 drop:(v,b)=>sure(b,()=>{S.cur=null;save();draw()}),wu:v=>{const I=S.cur.its[S.cur.i];I.wd.push(+v);S.cur.rest={e:Date.now()+60e3,b:9};save();ac();draw(false)},wskip:()=>{const I=S.cur.its[S.cur.i];I.wd=[0,1,2];save();draw(false)},
 irir:v=>{inp().rir=+v;save();draw(false)},ok:valid,undo:()=>{const I=S.cur.its[S.cur.i],d=I.done.pop();I.inp={w:d.w,r:d.r,rir:d.rir};I.msg="";S.cur.rest=null;save();draw(false)},
 next:()=>{const C=S.cur;if(C.i+1<C.its.length){C.i++;save();draw()}else finish()},alt:()=>{SUB="alt";draw()},
 swap:v=>{const C=S.cur,I=C.its[C.i],s=[I.k,v,I.role];S.swap[sk(I.k)]=v;const n=rx(s,S.wk,{pain:C.pain,fit:C.fit});C.its[C.i]=Object.assign(n,{done:[],wd:[],inp:{w:n.w,r:n.tg,rir:Math.min(4,n.rir)}});SUB="run";save();draw()},
 tempo,tstop:()=>stopT(),tkill:()=>{T=null;$("#tempo").hidden=true},r:v=>{if(!S.cur||!S.cur.rest)return;if(v==="x")S.cur.rest=null;else S.cur.rest.e+=v*1e3;document.body.style.paddingBottom="";save()},
 wk:v=>{SUB={wk:+v};draw(false)},ex:v=>{SUB={ex:v,y:scrollY,p:SUB};draw()},back:()=>{const q=SUB;SUB=q.p||null;draw(false);scrollTo(0,q.y||0)},
 maddr:()=>{S.meas.push({t:Date.now(),y:cur("ms")});PEND.ms=null;save();draw(false)},dell:(v,b)=>sure(b,()=>{rmLog(+v);draw(false)}),
 man:v=>{SUB={man:v};draw()},mday:v=>{SUB.d=+v;draw(false)},mok,
 unck:(v,b)=>{const i=v&&!ent()?S.log.map(l=>l.s===v&&l.wk===S.wk&&l.cyc===S.cyc&&!l.m).lastIndexOf(true):S.log.length-1;if(b.dataset.ok){if(i>=0)rmLog(i);else{S.done=S.done.filter(d=>d!==v);save()}return draw(false)}b.dataset.ok=1;(b.querySelector("span")||b).textContent="Décocher ?";setTimeout(()=>{if(b.isConnected)draw(false)},4000)},
 copy:async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);say("Sauvegarde copiée. Colle-la dans tes notes.")}catch(e){$("#imp").value=t;$("#imp").select();say("Copie le texte affiché ci-dessus.")}},
 imp:()=>{try{const o=JSON.parse($("#imp").value);if(o.v!==1||!Array.isArray(o.log)||!o.log.every(l=>l.ex.every(e=>X[e.id])))throw 0;S=Object.assign(DEF(),o);save();SUB=null;draw()}catch(e){say(`Ce texte n'est pas une sauvegarde de ${APP.name}.`)}},
 reset:(v,b)=>sure(b,()=>{S=DEF();save();SUB=null;TAB="home";draw()})};
const say=t=>{$("#msg").textContent=t};
function sure(b,f){if(b.dataset.ok)return f();b.dataset.ok=1;b.textContent="Touche encore pour confirmer";setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;draw(false)}},4000)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,v=b.dataset.v;if(ACT[a])return ACT[a](v,b);
  const i=document.querySelector(`[data-i="${a}"]`);num(a,cur(a)+ +v);if(i)i.value=nb(cur(a))});
document.addEventListener("input",e=>{if(e.target.dataset.i==="pain"){const p=PEND.pain=+e.target.value;$("#pv").textContent=p+"/10";$("#pt").textContent=painTxt(p);$("#gob").hidden=p>=6;$("#no").hidden=p<6}});
document.addEventListener("focusin",e=>{if(e.target.matches(".st input"))e.target.select()});
document.addEventListener("change",e=>{const k=e.target.dataset.i;if(!k||k==="pain")return;if(k==="chart"){SUB={c:e.target.value};return draw(false)}if(k==="lad"){S.lad=+e.target.value;return save()}
  const v=parseFloat(e.target.value.replace(",","."));if(!isNaN(v))num(k,v);e.target.value=nb(cur(k))});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".st input"))e.target.blur()});
document.body.innerHTML=`<main id="v"></main><nav aria-label="Navigation">${[["home","Séance"],["prog","Programme"],["exos","Exercices"],["stats","Progrès"],["learn","Comprendre"]].map(([k,t])=>`<button data-a="tab" data-v="${k}">${t}</button>`).join("")}</nav><div id="rest" hidden></div><div id="tempo" hidden></div>`;
if(S.cur&&S.ok)SUB="run";draw();if(!still)requestAnimationFrame(loop);
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
