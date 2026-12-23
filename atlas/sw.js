/* Atlas : réseau d'abord (mises à jour), copie locale hors connexion. */
const C="atlas-v4",F=["./", "index.html", "manifest.json", "icon-192.png", "../carrure/icon-192.png", "../plastron/icon-192.png", "../envergure/icon-192.png", "../levier/icon-192.png", "../etau/icon-192.png", "../rempart/icon-192.png", "../ressort/icon-192.png", "../aplomb/icon-192.png", "../socle/icon-192.png", "../tabata/icon-192.png", "../ascension/icon-192.png", "../libre/icon-192.png","../charniere/icon-192.png", "../muscu/materiel.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("atlas-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(r.method!=="GET"||(u.origin!==location.origin&&!font))return;
  if(font){e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(s=>{if(s.ok||s.type==="opaque")c.put(r,s.clone());return s}))));return}
  e.respondWith(fetch(r,{cache:"no-cache"}).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(r,k))}return s}).catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?c.match("index.html"):Response.error())))))});
