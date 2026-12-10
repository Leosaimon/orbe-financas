const CACHE = 'orbe-financas-v33';
const PREFIX = 'orbe-financas-';
const ASSETS = ['./index.html', './manifest.json', './icons/icon-180.png?v=33', './icons/icon-192.png?v=33', './icons/icon-512.png?v=33'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const home = new URL('./index.html', self.registration.scope);
  const base = new URL('./', self.registration.scope);
  if (event.request.mode === 'navigate' && (url.pathname === home.pathname || url.pathname === base.pathname)) {
    event.respondWith(fetch(event.request).then(async response => {
      if (!response.ok) throw Error('Sem resposta válida');
      await (await caches.open(CACHE)).put(home, response.clone());
      return response;
    }).catch(async () => (await caches.open(CACHE)).match(home)));
  } else if (ASSETS.some(path => new URL(path,self.registration.scope).pathname === url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request).then(cached => cached || fetch(event.request))));
  }
});
