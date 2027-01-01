const CACHE='maslul-ezrahut-v1';
const paths=['./','./index.html','./style.css','./app.js','./core.js','./questions.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(paths)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('maslul-ezrahut-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
event.respondWith(caches.match(event.request).then(c=>c||fetch(event.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return r}).catch(()=>event.request.mode==='navigate'?caches.match('./index.html'):Response.error())))});
