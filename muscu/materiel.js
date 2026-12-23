/* Matériel disponible, partagé par Atlas et toutes les applis. Trois lieux, chacun avec sa liste. */
const MAT=(()=>{
const KEY="muscu-mat",L=[["hal","Haltères"],["bar","Barre et disques"],["ban","Banc plat"],["inc","Banc inclinable"],["rac","Rack ou supports de barre"],["tir","Tirage vertical et horizontal, avec barre"],["neu","Poignée neutre ou barre en V"],["pou","Poulie réglable, avec poignées"],["trac","Barre de traction"],["dip","Barres à dips"],["ela","Élastiques"],["pin","Pinces à main"]];
const LIEU=[["maison","Maison"],["vacances","Vacances"],["salle","Salle"]],ALL=L.map(x=>x[0]);
const DEF=()=>({v:1,act:"maison",p:{maison:{l:ALL.filter(i=>i!=="pou")},vacances:{l:["hal"]},salle:{l:ALL.slice()}}});
let raw=null,M=null;
function get(){let r=null;try{r=localStorage.getItem(KEY)}catch(e){}if(M&&r===raw)return M;raw=r;try{M=JSON.parse(r)}catch(e){M=null}if(!M||!M.p||!M.p[M.act])M=DEF();return M}
const cur=()=>get().p[get().act],save=()=>{raw=JSON.stringify(M);try{localStorage.setItem(KEY,raw)}catch(e){}};
const has=i=>cur().l.includes(i)||i==="ban"&&cur().l.includes("inc");
/* "hal ban|ela" : haltères et banc, ou élastiques */
const ok=q=>!q||q.split("|").some(g=>g.trim().split(" ").every(has));
const max=t=>+(t==="h"?cur().h:t==="b"?cur().b:0)||0;
const name=()=>LIEU.find(x=>x[0]===get().act)[1];
const CSS=`.mt{display:grid;gap:12px}.mt button,.mt input{font:inherit;color:inherit}.mt .lx{display:flex;gap:8px}.mt .lx button{flex:1;min-height:46px;border-radius:12px;border:1.5px solid currentColor;background:none;font-weight:600;text-align:center;padding:0 6px;opacity:.65;margin:0}.mt .lx [aria-pressed=true]{opacity:1;box-shadow:inset 0 0 0 2px currentColor}
.mt label{display:flex;align-items:center;gap:12px;min-height:46px;font-size:16px;line-height:1.25}.mt input[type=checkbox]{width:24px;height:24px;flex:none;margin:0;accent-color:var(--hot)}.mt .mx{justify-content:space-between}.mt .mx input{width:92px;min-height:44px;text-align:center;background:none;border:1.5px solid currentColor;border-radius:10px;font-size:18px;width:96px;padding:0 6px;flex:none}.mt p{margin:0;font-size:15px;opacity:.8}.mt .all{display:grid}`;
function ui(el,done){if(!document.getElementById("mtc")){const s=document.createElement("style");s.id="mtc";s.textContent=CSS;document.head.append(s)}
  const c=cur();el.innerHTML=`<div class="mt"><div class="lx" role="group" aria-label="Lieu">${LIEU.map(([i,n])=>`<button data-l="${i}" aria-pressed="${get().act===i}">${n}</button>`).join("")}</div><p>Coche ce que tu as à cet endroit. Le poids du corps, un mur et une chaise sont toujours comptés.</p><div class="all">${L.map(([i,n])=>`<label><input type="checkbox" data-c="${i}" ${c.l.includes(i)?"checked":""}>${n}</label>`).join("")}</div>
  ${c.l.includes("hal")?`<label class="mx">Haltère le plus lourd, kg par main<input data-m="h" inputmode="decimal" placeholder="illimité" value="${c.h||""}"></label>`:""}${c.l.includes("bar")?`<label class="mx">Barre chargée au maximum, kg<input data-m="b" inputmode="decimal" placeholder="illimité" value="${c.b||""}"></label>`:""}<p>Laisse vide si tu as assez lourd. Sinon, les répétitions compensent.</p></div>`;
  el.onclick=e=>{const b=e.target.closest("[data-l]");if(b){get().act=b.dataset.l;save();ui(el,done);done&&done()}};
  el.onchange=e=>{const d=e.target.dataset,c=cur();if(d.c){c.l=e.target.checked?c.l.concat(d.c):c.l.filter(x=>x!==d.c);save();if(d.c==="hal"||d.c==="bar")ui(el,done)}else if(d.m){const v=parseFloat(e.target.value.replace(",","."));c[d.m]=v>0?v:0;save()}done&&done()}}
return {ok,has,max,ui,name,get,save,sig:()=>JSON.stringify([get().act,cur()]),act:()=>get().act,set:()=>{try{return !!localStorage.getItem(KEY)}catch(e){return true}},put:o=>{if(o&&o.p&&o.p[o.act]){M=o;save()}}};
})();
