/* Éveil : fonctionnement hors connexion.
   Pages : réseau d'abord (pour recevoir les mises à jour), copie locale si pas de réseau.
   Images et vidéos : copie locale d'abord (elles ne changent pas). */
const PAGES="eveil-pages-v8",ASSETS="eveil-assets-v1";
const CORE=["./","index.html","ancien.html","manifest.json","apple-touch-icon.png?v=leg1","muscu/moteur.css","muscu/son.js","muscu/figures.js","muscu/materiel.js","muscu/degres.js","coach/exos.js","coach/pantheon.js","coach/lecons.js","coach/coach.js","rappel/"];
const MEDIA=["snd/cristal.mp3","snd/bol.mp3","snd/impact.mp3"].map(f=>"assets/"+f);
self.addEventListener("install",e=>{self.skipWaiting();
  e.waitUntil(Promise.all([caches.open(PAGES).then(c=>c.addAll(CORE)),caches.open(ASSETS).then(c=>c.addAll(MEDIA))]).catch(()=>{}));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==PAGES&&k!==ASSETS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(r.method!=="GET"||(u.origin!==location.origin&&!font))return;
  if(font){e.respondWith(caches.open(PAGES).then(c=>c.match(r).then(h=>h||fetch(r).then(s=>{if(s.ok||s.type==="opaque")c.put(r,s.clone());return s;}))));return;}
  if(u.pathname.includes("/assets/")){
    if(r.headers.get("range"))return;
    e.respondWith(caches.open(ASSETS).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));return;}
  if(u.searchParams.has("maj"))return;
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cl=res.clone();caches.open(PAGES).then(c=>c.put(r,cl));}return res;})
    .catch(()=>caches.open(PAGES).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==="navigate"?c.match("index.html"):Response.error())))));
});
