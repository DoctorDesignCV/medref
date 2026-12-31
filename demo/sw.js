const V='2026-12-31.1',C='medref-demo-v1';
const F=['./','index.html','version.json','data.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','img/tatsho.webp','img/floreen.webp','img/joblo.webp','img/mazenger.webp','img/omega.webp','img/folid.webp'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(C);
  await Promise.all(F.map(async u=>{try{const r=await fetch(new Request(u,{cache:'reload'}));if(r&&(r.ok||r.type==='opaque'))await c.put(u,r)}catch(_){}}));
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
  await self.clients.claim();
  try{const cs=await self.clients.matchAll({type:'window'});cs.forEach(cl=>cl.postMessage({type:'sw-activated',v:V,cache:C}))}catch(_){}
})())});
const net=(req,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(0),ms);fetch(req).then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
const same=u.origin===location.origin,font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(!same&&!font)return;
if(font||/\.(png|webp)$/.test(u.pathname)){
e.respondWith(caches.match(q).then(m=>{const f=fetch(q).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>m||Response.error());return m||f}));return}
const fresh=new Request(q,{cache:'no-store'});
e.respondWith(net(fresh,4000).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(m=>m||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
