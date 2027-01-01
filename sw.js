const key='ali-gallery-a90d088feff583',root=self.registration.scope
const shell=["", "play-a20cdaf43d.js", "vendor-f671e8b895.js", "icon.png"]
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(shell.map(path=>new Request(root+path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys()
 await Promise.all(names.filter(x=>x.startsWith('ali-gallery-')&&x!==key).map(x=>caches.delete(x)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(root))return
 const file=request.url.slice(root.length).split('?')[0]
 if(!file||file==='index.html'){
  event.respondWith((async()=>{
   const cache=await caches.open(key)
   const control=new AbortController(),timer=setTimeout(()=>control.abort(),3100)
   try{
    const live=await fetch(request,{signal:control.signal})
    if(live.ok)return live
   }catch{}finally{clearTimeout(timer)}
   return (await cache.match(root))||Response.error()
  })())
  return
 }
 if(!shell.includes(file)&&!/^music\/\d{1,2}\.mp3$/.test(file))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  const saved=await cache.match(root+file)
  if(saved)return saved
  const response=await fetch(request)
  if(response.ok&&response.status===200)await cache.put(root+file,response.clone()).catch(()=>{})
  return response
 })())
})
