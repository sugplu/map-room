/* Map Room service worker: keeps the page and its own files so the app opens offline.
   Searches to public map services are never cached here. */
const V='maproom-v3';
const FILES=['./','index.html','privacy.html','support.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','vendor/esri-leaflet.js','vendor/leaflet/leaflet.js','vendor/leaflet/leaflet.css','data/counties.json','domi-buddy.js','domi-buddy.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
