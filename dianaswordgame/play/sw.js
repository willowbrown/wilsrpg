// Service worker for Diana's Word Game (browser version).
// The whole game is one page plus a manifest and an icon, so it is cached the first time it loads
// and then works with no internet. Each visit also refreshes the cache in the background, so an
// updated game shows up the next time it is opened. Bump CACHE only if you need to force a clean slate.
const CACHE = 'dianaswordgame-play-v1';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon-256.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const refresh = fetch(req).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || refresh;      // cached copy first (instant, works offline); refresh behind it
    })
  );
});
