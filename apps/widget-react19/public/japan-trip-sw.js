/* Offline support for the Japan trip page only.
   Scope = the page URL itself, so it never touches the rest of the site. */
const VER = 'japan-trip-v11';
const PAGE = new URL(self.registration.scope).pathname;          // e.g. /japan-trip-2027.html
const SIBLINGS = ['japan-trip-manifest.webmanifest', 'japan-trip-icon.svg', 'japan-trip-touch.png'].map(f => new URL(f, self.registration.scope).pathname);

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VER)
      .then(c => c.addAll([PAGE, ...SIBLINGS].map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('japan-trip-') && k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: answer from cache instantly (works with no signal), refresh in the background.
function swr(req, key) {
  return caches.open(VER).then(async cache => {
    const hit = await cache.match(key || req);
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(key || req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.pathname === PAGE) {
    e.respondWith(swr(new Request(PAGE, { cache: 'no-cache' }), PAGE));
  } else if (SIBLINGS.includes(url.pathname) && url.origin === location.origin) {
    e.respondWith(swr(req));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(swr(req));
  }
});
