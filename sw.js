const CACHE='maslul-ezrahut-v4';
const paths=['./','./index.html','./style.css?v=4','./app.js?v=4','./core.js?v=4','./questions.js?v=4','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(paths.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('maslul-ezrahut-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request,{cache:'no-cache'}).then(r=>r.ok?r:Promise.reject(new Error('Navigation unavailable'))).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||Response.error())));
  return;
 }
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const hit=await cache.match(event.request); if(hit)return hit;
  const r=await fetch(event.request); if(r.ok)await cache.put(event.request,r.clone()); return r;
 }).catch(()=>Response.error()));
});
