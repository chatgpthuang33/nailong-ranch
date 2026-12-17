const base=self.registration.scope
const index=base+'index.html'
const name='nailong-ranch-assets-1'
async function page(){
 const r=await fetch(index,{cache:'no-cache'})
 if(!r.ok)throw Error('page')
 const cache=await caches.open(name).catch(()=>null)
 if(cache)await cache.put(index,r.clone()).catch(()=>{})
 return r
}
self.addEventListener('install',e=>e.waitUntil(Promise.all([self.skipWaiting(),page().catch(()=>{})])))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const path=url.href.split('?')[0]
 if(req.mode==='navigate'&&(path===index||path===base)){
  e.respondWith((async()=>{
   const cache=await caches.open(name).catch(()=>null)
   const saved=cache&&await cache.match(index)
   if(!saved)return fetch(req)
   const fresh=fetch(req,{cache:'no-cache'}).then(r=>{
    if(!r.ok)return saved
    cache.put(index,r.clone()).catch(()=>{})
    return r
   }).catch(()=>saved)
   return Promise.race([fresh,new Promise(resolve=>setTimeout(()=>resolve(saved),5500))])
  })())
 }else if(req.destination==='image'&&/^r[a-f0-9]{14}\.(png|webp)$/.test(path.slice(base.length))){
  e.respondWith((async()=>{
   const cache=await caches.open(name).catch(()=>null)
   const hit=cache&&await cache.match(req)
   if(hit)return hit
   for(let n=0;n<3;n++){
    try{
     const res=await fetch(req)
     if(!res.ok)throw Error('image')
     if(cache)cache.put(req,res.clone()).catch(()=>{})
     return res
    }catch(err){if(n===2)throw err}
   }
  })())
 }
})
