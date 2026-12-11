/* Offline shell scoped to this experiment; model chunks have their own cache. */
const CACHE='wird-quranlab-shell-4';
const FILES=['./','app.js','phoneme-follow.js','worker.js','runtime.js','sherpa.js','ordered_quran_phonemes.json','NOTICE.txt'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('wird-quranlab-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(event.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.endsWith('.bin')||u.pathname.endsWith('.wasm'))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const existing=await cache.match(event.request);
  if(existing)return existing;
  return fetch(event.request);
 }));
});
