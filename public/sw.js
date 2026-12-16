/**
 * @ai-context Xiva naqshlari PWA Service Worker
 * @ai-guide
 * - CACHE_NAME ni yangi mahsulot rasmlari yoki kod o'zgarganda oshiring (masalan: 'xiva-naqshlari-v2').
 * - PRECACHE_URLS ro'yxatiga public/assets/ ichidagi yangi statik fayllarni qo'shing.
 * - Navigatsiya so'rovlari Network-First, statik resurslar esa Stale-While-Revalidate strategiyasi bilan keshlanadi.
 */

const CACHE_NAME = 'xiva-naqshlari-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/fonts/DMSans-Regular.ttf',
  '/assets/fonts/DMSans-Medium.ttf',
  '/assets/fonts/DMSans-Bold.ttf',
  '/assets/fonts/DMMono-Regular.ttf',
  '/assets/images/hero-vessel.jpg',
  '/assets/images/showcase-studio.jpg',
  '/assets/images/showcase-courtyard.jpg',
  '/assets/images/showcase-workshop.jpg',
  '/assets/images/showcase-interior.jpg',
  '/assets/images/raw-slab.jpg',
  '/assets/images/carved-relief.jpg',
  '/assets/images/bento-wax.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML navigations: Network-first with offline cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static assets (images, fonts, JS, CSS): Stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
