// Het versienummer staat in version.js.
importScripts('version.js');
const VERSION = `grijp-${self.APP_VERSION}`;
const ASSETS = [
  './', 'index.html', 'style.css', 'app.js', 'game.js', 'cards.js', 'stats.js', 'version.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
];
// Eigen plaatjes (zie img/README.md). Ze mogen ontbreken.
const NAMES = ['hart', 'blad', 'vis', 'ster', 'maan'];
const COLORS = ['rood', 'groen', 'blauw', 'geel', 'paars'];
const IMAGES = NAMES.flatMap((n) => COLORS.map((c) => `img/${n}-${c}.png`));

const cacheImage = (cache, url) =>
  fetch(url, { cache: 'reload' }).then((res) => res.ok && cache.put(url, res)).catch(() => {});

// Eerst het netwerk, zodat een vervangen plaatje zonder nieuwe versie doorkomt.
async function image(request) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(request, { cache: 'no-cache' });
    if (res.ok) await cache.put(request, res.clone());
    else if (res.status === 404) await cache.delete(request);
    return res;
  } catch {
    return (await cache.match(request)) || Response.error();
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then(async (c) => {
        await c.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })));
        await Promise.all(IMAGES.map((url) => cacheImage(c, url)));
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('grijp-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/img/')) return e.respondWith(image(e.request));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
