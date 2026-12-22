// Percadyn Studio Offline Service Worker (v1.3.1)
const CACHE_NAME = 'percadyn-studio-v1.3.1';
const CORE_ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

const isLocalOrigin = (hostname) =>
  hostname === 'localhost' || hostname === '127.0.0.1' || hostname === 'percadyn.local' || hostname.endsWith('.local');

self.addEventListener('install', (event) => {
  if (!isLocalOrigin(self.location.hostname)) {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
    );
  }
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => isLocalOrigin(self.location.hostname) || k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept local native-host origins, API calls, or GitHub release checks
  if (
    isLocalOrigin(url.hostname) ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/native-api/') ||
    url.hostname === 'api.github.com'
  ) {
    return;
  }

  // Network-first (no HTTP cache) for HTML navigation, stale-while-revalidate for hashed assets
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(req, { cache: 'no-store' }))
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((resp) => {
          if (resp && resp.ok && url.origin === self.location.origin) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
