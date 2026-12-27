/* MalumeTrack Service Worker — Basic offline shell */
const CACHE_NAME = 'malumetrack-v10';
const urlsToCache = [
  '/',
  '/index.html',
  '/calculator.html',
  '/pricing.html',
  '/faq.html',
  '/features/sos-emergency.html',
  '/features/live-tracking.html',
  '/for-schools.html',
  '/for-drivers.html',
  '/for-parents.html',
  '/about.html',
  '/contact.html',
  '/og.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(urlsToCache);
    })
  );
});

self.addEventListener('fetch', function(event) {
  if (/^\/(app|Auth|App|confirm)(\/|$)/.test(new URL(event.request.url).pathname)) return; // web app files: network only, never cached here
  event.respondWith(
    caches.match(event.request).then(function(response) {
      if (response) return response;
      return fetch(event.request).then(function(resp) {
        if (!resp || resp.status !== 200 || resp.type !== 'basic') return resp;
        var responseToCache = resp.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(event.request, responseToCache);
        });
        return resp;
      });
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) { return key !== CACHE_NAME; })
            .map(function(key) { return caches.delete(key); })
      );
    })
  );
});
