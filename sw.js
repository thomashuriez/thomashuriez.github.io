/* Éveil : fonctionnement hors connexion.
   Pages : réseau d'abord (pour recevoir les mises à jour), copie locale si pas de réseau.
   Images et vidéos : copie locale d'abord (elles ne changent pas). */
const PAGES="eveil-pages-v1",ASSETS="eveil-assets-v1";
const CORE=["./","index.html","manifest.json","apple-touch-icon.png?v=varek1"];
const MEDIA=["base.webp","k/aura1.webp","k/aura2.webp","k/aura3.webp","k/aura4.webp","k/aura5.webp","serieux.jpg","colere.jpg","determine.jpg","souffrance.jpg","confiant.jpg","eveil.jpg","k/cri.webp","k/course.webp","k/griffe.webp","k/rugissement.webp","hero.jpg","back.jpg","front.jpg","nuit.mp4","lune.mp4","theme1.mp3","theme2.mp3","snd/cristal.mp3","snd/bol.mp3","snd/impact.mp3"].map(f=>"assets/"+f);
self.addEventListener("install",e=>{self.skipWaiting();
  e.waitUntil(Promise.all([caches.open(PAGES).then(c=>c.addAll(CORE)),caches.open(ASSETS).then(c=>c.addAll(MEDIA))]).catch(()=>{}));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==PAGES&&k!==ASSETS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  if(u.pathname.includes("/assets/")){
    if(r.headers.get("range"))return;
    e.respondWith(caches.open(ASSETS).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));return;}
  if(u.searchParams.has("maj"))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(PAGES).then(c=>c.put(r,cl));}return res;})
    .catch(()=>caches.open(PAGES).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||c.match("index.html")))));
});
