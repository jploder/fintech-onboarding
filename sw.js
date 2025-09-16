const CACHE_NAME = 'wc-cache-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/pages/working-capital.html',
  '/assets/working-capital.css',
  '/assets/shared-header.css',
  '/assets/shared-header.js',
  '/assets/working-capital.js?v=4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => null)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME ? caches.delete(k) : null)))
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Bypass API calls and LLM proxy
  if (url.pathname.startsWith('/api/')) return;
  if (url.hostname !== location.hostname) return;
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      return resp;
    }).catch(() => cached))
  );
});


