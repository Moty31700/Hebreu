// Service Worker — עברית PWA
const CACHE = 'hebreu-v1';
const ASSETS = [
  './',
  './index.html',
  './jeu1_vocab.html',
  './jeu2_phrases.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://fonts.googleapis.com/css2?family=Noto+Serif+Hebrew:wght@400;700;900&family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap'
];

// Install : cache all assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      // Cache local assets first (reliable), then try fonts
      return cache.addAll([
        './',
        './index.html',
        './jeu1_vocab.html',
        './jeu2_phrases.html',
        './manifest.json'
      ]).then(() => {
        // Try to cache Google Fonts (may fail offline — that's OK)
        return cache.add('https://fonts.googleapis.com/css2?family=Noto+Serif+Hebrew:wght@400;700;900&family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap').catch(() => {});
      });
    })
  );
  self.skipWaiting();
});

// Activate : clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch : cache-first strategy
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        // Cache new successful GET requests
        if (e.request.method === 'GET' && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, clone));
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (e.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
