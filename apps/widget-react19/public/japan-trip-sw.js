/* Offline support for the Japan trip page only.
   Scope = the page URL itself, so it never touches the rest of the site. */
const VER = 'japan-trip-v14';
const PAGE = new URL(self.registration.scope).pathname;          // e.g. /japan-trip-2027.html
const SIBLINGS = ['japan-trip-manifest.webmanifest', 'japan-trip-icon.svg', 'japan-trip-touch.png'].map(f => new URL(f, self.registration.scope).pathname);

const IMAGES = ["japan-trip-img/bamboo.jpg", "japan-trip-img/byodoin.jpg", "japan-trip-img/castle.jpg", "japan-trip-img/champon.jpg", "japan-trip-img/citywalk.jpg", "japan-trip-img/coffee.jpg", "japan-trip-img/dmk.jpg", "japan-trip-img/fushimi.jpg", "japan-trip-img/garan.jpg", "japan-trip-img/ginkaku.jpg", "japan-trip-img/gion.jpg", "japan-trip-img/gyoza.jpg", "japan-trip-img/hanshin.jpg", "japan-trip-img/haruka.jpg", "japan-trip-img/harukas.jpg", "japan-trip-img/heian.jpg", "japan-trip-img/hida.jpg", "japan-trip-img/hidabeef.jpg", "japan-trip-img/higashiyama.jpg", "japan-trip-img/icoca.jpg", "japan-trip-img/inaritrain.jpg", "japan-trip-img/izakaya.jpg", "japan-trip-img/jrkyoto.jpg", "japan-trip-img/kaiyukan.jpg", "japan-trip-img/kamameshi.jpg", "japan-trip-img/katsuoji.jpg", "japan-trip-img/kinkaku.jpg", "japan-trip-img/kintetsu.jpg", "japan-trip-img/kix.jpg", "japan-trip-img/kiyomizu.jpg", "japan-trip-img/kobe.jpg", "japan-trip-img/kobebeef.jpg", "japan-trip-img/komeda.jpg", "japan-trip-img/koyacable.jpg", "japan-trip-img/koyatrain.jpg", "japan-trip-img/kuromon.jpg", "japan-trip-img/kushikatsu.jpg", "japan-trip-img/kyotobus.jpg", "japan-trip-img/kyotosta.jpg", "japan-trip-img/loopline.jpg", "japan-trip-img/metro.jpg", "japan-trip-img/minohtrain.jpg", "japan-trip-img/namba.jpg", "japan-trip-img/nara.jpg", "japan-trip-img/nishiki.jpg", "japan-trip-img/okunoin.jpg", "japan-trip-img/osakasta.jpg", "japan-trip-img/philo.jpg", "japan-trip-img/ramen.jpg", "japan-trip-img/rapit.jpg", "japan-trip-img/ropeway.jpg", "japan-trip-img/ryoanji.jpg", "japan-trip-img/sagano.jpg", "japan-trip-img/shinsaibashi.jpg", "japan-trip-img/shitennoji.jpg", "japan-trip-img/shojin.jpg", "japan-trip-img/skybldg.jpg", "japan-trip-img/soba.jpg", "japan-trip-img/summit.jpg", "japan-trip-img/takayama.jpg", "japan-trip-img/takayamabus.jpg", "japan-trip-img/takayamasta.jpg", "japan-trip-img/tempozan.jpg", "japan-trip-img/tonkatsu.jpg", "japan-trip-img/udon.jpg", "japan-trip-img/ujigami.jpg", "japan-trip-img/ujitrain.jpg", "japan-trip-img/umeda.jpg", "japan-trip-img/usj.jpg", "japan-trip-img/yakiniku.jpg", "japan-trip-img/yasaka.jpg", "japan-trip-img/yudofu.jpg"].map(f => new URL(f, self.registration.scope).pathname);

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VER)
      .then(c => c.addAll([PAGE, ...SIBLINGS].map(u => new Request(u, { cache: 'reload' })))
        // photos are optional: one failure must not block the page from working offline
        .then(() => Promise.allSettled(IMAGES.map(u => c.add(u)))))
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
  } else if ((SIBLINGS.includes(url.pathname) || IMAGES.includes(url.pathname)) && url.origin === location.origin) {
    e.respondWith(swr(req));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(swr(req));
  }
});
