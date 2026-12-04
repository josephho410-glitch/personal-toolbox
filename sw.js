const CACHE = 'personal-toolbox-v4-prompt-dark';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './core.mjs', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './prompt-toolbox/', './prompt-toolbox/index.html', './prompt-toolbox/manifest.webmanifest', './prompt-toolbox/data/part-01.json', './prompt-toolbox/data/part-02.json', './prompt-toolbox/data/part-03.json', './prompt-toolbox/data/part-04.json', './prompt-toolbox/data/part-05.json'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('personal-toolbox-') && key !== CACHE).map(key => caches.delete(key)))), self.clients.claim()]));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) return response;
      return caches.match(event.request).then(cached => cached || response);
    }).catch(async () => {
      const cached = await caches.match(event.request, {ignoreSearch:true});
      if (cached) return cached;
      const path = new URL(event.request.url).pathname;
      if (path.endsWith('/prompt-toolbox/') || path.endsWith('/prompt-toolbox/index.html')) return caches.match('./prompt-toolbox/index.html');
      return Response.error();
    }));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
