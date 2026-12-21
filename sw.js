const C='medref-v23',F=['./','index.html','data.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','img/tatsho.webp','img/floreen.webp','img/joblo.webp','img/mazenger.webp','img/omega.webp','img/folid.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const net=(req,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(0),ms);fetch(req).then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
const same=u.origin===location.origin,font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(!same&&!font)return;
if(font||/\.(png|webp|webmanifest)$/.test(u.pathname)){
e.respondWith(caches.match(q).then(m=>{const f=fetch(q).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>m||Response.error());return m||f}));return}
const data=u.pathname.endsWith('/data.js');
e.respondWith(net(data?new Request(q,{cache:'no-store'}):q,3500).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(m=>m||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
