// keeps one complete copy of this presentation in the browser
const BOX='ischool-nbe',HOME=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=q.url.split('#')[0].split('?')[0];
  if(q.method!=='GET'||!u.startsWith(HOME))return;
  if(q.mode==='navigate'){
    // the newest page wins; the kept copy steps in only when the line is too slow or gone
    const net=fetch(q.url,{cache:'no-cache'});e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{const kept=u===HOME||u===HOME+'index.html'?await(await caches.open(BOX)).match(HOME):null;if(!kept)return net;
      return Promise.race([net.then(r=>r.ok?r:kept,()=>kept),new Promise(r=>setTimeout(()=>r(kept),2000))])})());return}
  if(u.startsWith(HOME+'assets/')&&!q.headers.has('range'))e.respondWith((async()=>{const c=await caches.open(BOX),k=await c.match(u);if(k)return k;const r=await fetch(q);if(r.status===200)e.waitUntil(c.put(u,r.clone()));return r})());
});
// once a page has everything, keep it with its files and drop files that no longer belong to it
self.addEventListener('message',e=>{const {build,files}=e.data||{};if(!build)return;e.waitUntil((async()=>{const c=await caches.open(BOX),want=files.map(f=>HOME+f);
  await Promise.all(want.map(async u=>await c.match(u)||c.add(u)));
  const r=await fetch(HOME,{cache:'no-cache'});if(!r.ok||!(await r.clone().text()).includes(build))return;await c.put(HOME,r);
  for(const q of await c.keys())if(q.url!==HOME&&!want.includes(q.url))await c.delete(q)})().catch(()=>{}))});
