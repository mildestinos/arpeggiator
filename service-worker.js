const CACHE='venancio-studio-v5.0.4';
const PREFIX='venancio-studio-';
const FILES=['./','./index.html','./css/base.css','./css/studio.css','./src/lamejs-1.2.1.js','./src/engine.js','./src/midi-tools.js','./src/studio.js','./src/learning.js','./manifest.json','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 // A versão original é independente do cache do Studio.
 if(['./original/','./simples/'].some(path=>url.href.startsWith(new URL(path,self.registration.scope).href)))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')));return;
 }
 if(!FILES.some(path=>new URL(path,self.registration.scope).href===url.href))return;
 event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
