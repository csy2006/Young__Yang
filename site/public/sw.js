const name='young-v6'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['/', '/img/mascot.webp','/img/coast.webp','/img/avatar.webp'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==self.location.origin||!/^\/(?:$|assets\/|covers\/|img\/|(?:work|life|gallery|lab|about)\/)/.test(u.pathname))return
 e.respondWith(caches.open(name).then(async c=>{try{const r=await fetch(req);if(r.ok&&!r.redirected)await c.put(req,r.clone());return r}catch{return await c.match(req)|| (req.mode==='navigate'?await c.match('/'):Response.error())}}))
})
