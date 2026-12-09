const SHELL_CACHE = 'ntbl-shell-v2';
const RESOURCE_CACHE = 'ntbl-resources-v2';
const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RESOURCE_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache authenticated mutations, order checks, or AI endpoints
  if (
    url.pathname.startsWith('/api/orders') ||
    url.pathname.startsWith('/api/auth') ||
    url.pathname.startsWith('/api/admin') ||
    url.pathname.startsWith('/api/ai')
  ) {
    return;
  }

  // Cache-first for R2 PDFs, Checklists, Templates, and Media assets
  if (url.pathname.startsWith('/media/')) {
    event.respondWith(
      caches.open(RESOURCE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML navigation & public read APIs
  if (request.mode === 'navigate' || url.pathname === '/api/courses' || url.pathname.startsWith('/api/cms')) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return (await caches.match('/')) || Response.error();
        })
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_RESOURCE' && typeof event.data.url === 'string') {
    caches.open(RESOURCE_CACHE).then((cache) => cache.add(event.data.url)).catch(() => {});
  }
});
