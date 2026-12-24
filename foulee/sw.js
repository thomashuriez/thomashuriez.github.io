/* Foulée : réseau d'abord (pour recevoir les mises à jour quotidiennes), copie locale hors connexion. */
const C="foulee-v16";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","../muscu/son.js","races.json","live.html","manifest.json","icon-192.png?v=2","favicon.png?v=2"])).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("foulee-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||!u.pathname.includes("/foulee/"))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl))}return res})
    .catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||c.match("index.html")))));});
