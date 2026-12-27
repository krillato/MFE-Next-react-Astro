/* Offline support for the Asia trip page only.
   Scope = the page URL itself, so it never touches the rest of the site. */
const VER = 'asia-trip-v3';
const PAGE = new URL(self.registration.scope).pathname;          // e.g. /asia-trip.html
const SIBLINGS = [];

const IMAGES = ["asia-trip-img/airplane.jpg", "asia-trip-img/airportexpress.jpg", "asia-trip-img/auditorium.jpg", "asia-trip-img/baozi.jpg", "asia-trip-img/beefnoodle.jpg", "asia-trip-img/beer.jpg", "asia-trip-img/beitou.jpg", "asia-trip-img/bkkair.jpg", "asia-trip-img/buddha.jpg", "asia-trip-img/bus.jpg", "asia-trip-img/cableway.jpg", "asia-trip-img/chachaan.jpg", "asia-trip-img/chuanchuan.jpg", "asia-trip-img/ckgair.jpg", "asia-trip-img/cks.jpg", "asia-trip-img/crt.jpg", "asia-trip-img/cruise.jpg", "asia-trip-img/daowai.jpg", "asia-trip-img/dimsum.jpg", "asia-trip-img/dmk.jpg", "asia-trip-img/duck.jpg", "asia-trip-img/dumpling.jpg", "asia-trip-img/eggtart.jpg", "asia-trip-img/escalator.jpg", "asia-trip-img/forbidden.jpg", "asia-trip-img/gogol.jpg", "asia-trip-img/goose.jpg", "asia-trip-img/gorges.jpg", "asia-trip-img/guobaorou.jpg", "asia-trip-img/harbour.jpg", "asia-trip-img/hkfood.jpg", "asia-trip-img/hongya.jpg", "asia-trip-img/hotpot.jpg", "asia-trip-img/hrbair.jpg", "asia-trip-img/hutong.jpg", "asia-trip-img/jiefangbei.jpg", "asia-trip-img/jingshan.jpg", "asia-trip-img/jiufen.jpg", "asia-trip-img/kaoyu.jpg", "asia-trip-img/lantern.jpg", "asia-trip-img/liziba.jpg", "asia-trip-img/longshan.jpg", "asia-trip-img/mango.jpg", "asia-trip-img/maoxuewang.jpg", "asia-trip-img/mapo.jpg", "asia-trip-img/mongkok.jpg", "asia-trip-img/ngongping.jpg", "asia-trip-img/nightmarket.jpg", "asia-trip-img/npm.jpg", "asia-trip-img/panda.jpg", "asia-trip-img/peaktram.jpg", "asia-trip-img/pekexpress.jpg", "asia-trip-img/pineapple.jpg", "asia-trip-img/qianmen.jpg", "asia-trip-img/qiulin.jpg", "asia-trip-img/sausage.jpg", "asia-trip-img/shifen.jpg", "asia-trip-img/shilin.jpg", "asia-trip-img/shuanyang.jpg", "asia-trip-img/songhua.jpg", "asia-trip-img/songhua2.jpg", "asia-trip-img/sophia.jpg", "asia-trip-img/starferry.jpg", "asia-trip-img/stars.jpg", "asia-trip-img/t101.jpg", "asia-trip-img/taio.jpg", "asia-trip-img/teahouse.jpg", "asia-trip-img/temple.jpg", "asia-trip-img/testbed.jpg", "asia-trip-img/theatre.jpg", "asia-trip-img/tiananmen.jpg", "asia-trip-img/tiantan.jpg", "asia-trip-img/tieguo.jpg", "asia-trip-img/tiger.jpg", "asia-trip-img/tpemrt.jpg", "asia-trip-img/veg.jpg", "asia-trip-img/wall.jpg", "asia-trip-img/wallcable.jpg", "asia-trip-img/wangfujing.jpg", "asia-trip-img/wongtaisin.jpg", "asia-trip-img/wonton.jpg", "asia-trip-img/xiaomian.jpg", "asia-trip-img/ximen.jpg", "asia-trip-img/xlb.jpg", "asia-trip-img/zhajiang.jpg", "asia-trip-img/zhongshan.jpg", "asia-trip-img/zhongyang.jpg"].map(f => new URL(f, self.registration.scope).pathname);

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
      .then(ks => Promise.all(ks.filter(k => k.startsWith('asia-trip-') && k !== VER).map(k => caches.delete(k))))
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
