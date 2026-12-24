const CACHE='venancio-simples-v1';
const PREFIX='venancio-simples-';
const FILES=['./','./index.html','./manifest.json','./assets/icon-192.png','./assets/icon-512.png','./samples/violao.mp3','./samples/baixo.mp3'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).catch(async()=>await caches.match('./index.html')||Response.error()));
    return;
  }
  if(FILES.some(path=>new URL(path,self.registration.scope).href===url.href)){
    event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
  }
});
