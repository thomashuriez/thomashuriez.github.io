/* Tabata : réseau d'abord (mises à jour), copie locale hors connexion. */
const C="tabata-v5";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","../muscu/son.js","manifest.json","icon-192.png?v=1"])).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("tabata-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||!u.pathname.includes("/tabata/"))return;
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl))}return res})
    .catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||c.match("index.html")))));});
