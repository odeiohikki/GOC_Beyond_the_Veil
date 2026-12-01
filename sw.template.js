const scope=new URL(self.registration.scope);
const PREFIX='goc-lab01-v2-shell:'+scope.pathname+':';
const CACHE=PREFIX+'__REVISION__';
const SHELL=__SHELL_LIST__;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(async key=>{
    if (key.startsWith(PREFIX) && key!==CACHE) return caches.delete(key);
    if (key.startsWith('goc-lab01-shell-')) {
      const legacy=await caches.open(key);
      if (await legacy.match(new URL('./index.html',scope))) return caches.delete(key);
    }
  }))).then(()=>self.clients.claim()));
});
self.addEventListener('message',event=>{
  if (event.data!=='shell-ready' || !event.ports[0]) return;
  event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(SHELL.map(path=>cache.match(path))))
    .then(responses=>event.ports[0].postMessage(responses.every(Boolean)))
    .catch(()=>event.ports[0].postMessage(false)));
});
self.addEventListener('fetch',event=>{
  const {request}=event;
  if (request.method!=='GET' || new URL(request.url).origin!==self.location.origin) return;
  if (request.mode==='navigate') {
    const {pathname}=new URL(request.url);
    if (pathname!==scope.pathname && pathname!==new URL('./index.html',scope).pathname) return;
    event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')));
    return;
  }
  const known=SHELL.some(path=>new URL(path,self.registration.scope).href===request.url);
  if (known) event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(response=>response??fetch(request)));
});
