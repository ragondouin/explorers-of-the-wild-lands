/* Keeps the whole game on the device. A new build downloads fully before it replaces the old one. Saves are not stored here. */
const BUILD='87996ed47377',PRE='hushbell-app-',NAME=PRE+BUILD,FILES=['./','game.dat','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const got=await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw Error(f);return[f,r]}));
  if(!(await got[0][1].clone().text()).includes("BUILD='"+BUILD+"'"))throw Error('page and worker are from different builds');
  const c=await caches.open(NAME);await Promise.all(got.map(([f,r])=>c.put(f,r)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==NAME)await caches.delete(k);
  await self.clients.claim();for(const c of await self.clients.matchAll())c.postMessage({build:BUILD})})()));
self.addEventListener('message',e=>{if(e.data==='build'&&e.source)e.source.postMessage({build:BUILD})});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(NAME);return(await c.match(q.mode==='navigate'?'./':q,{ignoreSearch:true}))||fetch(q)})())});
