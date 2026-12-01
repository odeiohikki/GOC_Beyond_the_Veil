const PREFIX='goc-lab01-shell-';
const CACHE=PREFIX+'__REVISION__';
const SHELL=__SHELL_LIST__;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const {request}=event;
  if (request.method!=='GET' || new URL(request.url).origin!==self.location.origin) return;
  if (request.mode==='navigate') {
    if (new URL(request.url).pathname!==new URL(self.registration.scope).pathname && request.url!==new URL('./index.html',self.registration.scope).href) return;
    event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')));
    return;
  }
  const known=SHELL.some(path=>new URL(path,self.registration.scope).href===request.url);
  if (known) event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(response=>response??fetch(request)));
});
