/* Son commun à toutes les applis.
   1. iPhone : après un passage en arrière-plan, la sortie audio peut rester muette tout en se disant active (bug WebKit 291892).
      On la reconstruit au retour, puis au premier toucher.
   2. Volume : les graves des sons sont doublés d'harmoniques audibles sur un petit haut-parleur, puis compressés et limités.
   3. Bluetooth, voiture : un signal inaudible garde la liaison ouverte, sinon les bips courts sont avalés. */
const SON=(()=>{let A=null,IN=null,stale=false,used=0,born=0;
const mix=()=>{try{const v=localStorage.getItem("muscu-mix");if(v!=null)return v==="1"}catch(e){}return !!window.SONMIX};
const curve=k=>{const c=new Float32Array(2049);for(let i=0;i<2049;i++)c[i]=Math.tanh(k*(i/1024-1));return c};
function chain(a){const i=a.createGain(),dry=a.createGain(),drv=a.createGain(),sh=a.createWaveShaper(),hp=a.createBiquadFilter(),wet=a.createGain(),cp=a.createDynamicsCompressor(),up=a.createGain(),lim=a.createWaveShaper(),o=a.createGain();
 dry.gain.value=1.6;drv.gain.value=5;sh.curve=curve(1.6);sh.oversample="2x";hp.type="highpass";hp.frequency.value=420;wet.gain.value=.55;
 cp.threshold.value=-20;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.18;up.gain.value=1.7;lim.curve=curve(1.8);o.gain.value=.95;
 i.connect(dry).connect(cp);i.connect(drv).connect(sh).connect(hp).connect(wet).connect(cp);cp.connect(up).connect(lim).connect(o).connect(a.destination);return i}
function build(){const old=A;A=null;born=Date.now();try{if(old&&old.state!=="closed")old.close().catch(()=>{})}catch(e){}
 try{if(navigator.audioSession)navigator.audioSession.type=mix()?"transient":"playback"}catch(e){}
 A=new (window.AudioContext||window.webkitAudioContext)();IN=chain(A);
 const o=A.createOscillator(),g=A.createGain();o.frequency.value=30;g.gain.value=.0012;o.connect(g).connect(A.destination);o.start();
 const me=A;A.onstatechange=()=>{if(A===me&&me.state==="interrupted")stale=true};
 A.resume().catch(()=>{});return A}
function ctx(){used=Date.now();if(!A||A.state==="closed")build();else if(A.state!=="running")A.resume().catch(()=>{});return A}
/* au retour : reconstruction immédiate, puis une seconde fois au premier toucher, seul moment où l'iPhone l'autorise toujours */
document.addEventListener("visibilitychange",()=>{if(!A)return;if(document.hidden)stale=true;else if(stale){try{build()}catch(e){}}});
window.addEventListener("pageshow",e=>{if(e.persisted&&A)stale=true});
const touch=()=>{if(!A)return;if(stale||A.state!=="running"&&Date.now()-born>1500){stale=false;try{build()}catch(e){}}else if(A.state!=="running")A.resume().catch(()=>{})};
["touchend","click","keydown"].forEach(t=>document.addEventListener(t,touch,true));
/* 10 minutes sans son : on rend la main aux autres applis */
setInterval(()=>{if(A&&A.state==="running"&&Date.now()-used>6e5)A.suspend().catch(()=>{})},3e4);
function test(){const a=ctx(),t=a.currentTime+.05;[[660,0],[660,.35],[880,.7]].forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.3,t+d+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d+.25);o.connect(g).connect(IN);o.start(t+d);o.stop(t+d+.3)})}
/* réglage : à poser dans une page avec SON.html() */
const html=()=>`<div data-sonui><p style="margin:14px 0 8px;font-weight:600">Musique d'une autre appli</p><div style="display:flex;flex-wrap:wrap;gap:8px">${[["0","La couper",!mix()],["1","La garder",mix()],["t","Tester le son"]].map(([v,t,on])=>`<button type="button" data-son="${v}" ${on==null?"":`aria-pressed="${on}"`} style="flex:1 1 auto;min-height:44px;padding:8px 12px;border-radius:12px;border:1.5px solid currentColor;box-shadow:none;background:transparent;color:inherit;font:inherit;font-weight:600;text-align:center">${on?"✓ ":""}${t}</button>`).join("")}</div><p style="margin:8px 0 0;font-size:15px;opacity:.85">${mix()?"Les signaux se mélangent à ta musique. Le mode silencieux de l'iPhone les coupe.":"Les signaux passent même en mode silencieux. Ta musique s'arrête."}</p></div>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-son]");if(!b)return;e.stopPropagation();e.preventDefault();const v=b.dataset.son;if(v!=="t"){try{localStorage.setItem("muscu-mix",v)}catch(x){}if(A)build();const w=b.closest("[data-sonui]");if(w)w.outerHTML=html()}test()},true);
return {ctx,out:()=>IN,chain,html,test}})();
