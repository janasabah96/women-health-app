// Girly Care offline support: the app shell and its files are kept after the first visit,
// so the app opens without internet. A new deploy changes CACHE and old copies are dropped.
const CACHE = 'cyclecare-v10';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/manifest.webmanifest']))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  // live answers (payment check, counters, admin) and downloads always come from the network
  if (req.method !== 'GET' || u.origin !== location.origin || /^\/(api|admin|dl|get)\b/.test(u.pathname) || u.pathname.endsWith('.apk')) return;
  if (req.mode === 'navigate') {
    // pages: fresh when online, the saved shell when offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('/', copy)); return r; }).catch(() => caches.match('/')));
    return;
  }
  // files (scripts, images, fonts, sounds): saved copy first, else fetch and save
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
