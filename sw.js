const CACHE = 'lumen-v20';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './favicon.svg', "./vendor/react.js", "./vendor/react-dom.js", "./vendor/inter-cyrillic-wght-normal.woff2", "./vendor/inter-latin-wght-normal.woff2", "./vendor/cinzel-latin-500-normal.woff2", "./vendor/spectral-cyrillic-400-normal.woff2", "./vendor/spectral-latin-400-normal.woff2", "./vendor/spectral-cyrillic-400-italic.woff2", "./vendor/spectral-latin-400-italic.woff2", "./icons/icon-32.png", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => /^lumen-v\d+$/.test(key) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put('./index.html', response.clone());
        return response;
      } catch {
        return await cache.match('./index.html') || Response.error();
      }
    }
    return await cache.match(request) || fetch(request);
  })());
});
