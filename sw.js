/* BECKHAM STORE service worker: cache the app shell, always fetch the page fresh. */
const CACHE = 'beckham-store-v1';
const SHELL = [
  '/beckham-store/icon-192.png',
  '/beckham-store/icon-512.png',
  '/beckham-store/hero.jpg',
  '/beckham-store/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Navigations (the page itself): network first so updates show immediately.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/beckham-store/'))
    );
    return;
  }
  // Same-origin static assets: cache first, then network.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
            return response;
          })
      )
    );
  }
});
