// Service worker: stores every file of the app so it works with no internet connection.
// tools/validate.mjs checks that ASSETS lists every file the app needs.
const VERSION = 'eduplay-v9';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './fonts/nunito-latin.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/app.js',
  './js/util.js',
  './js/audio.js',
  './js/fx.js',
  './js/store.js',
  './js/telemetry.js',
  './js/cloud.js',
  './js/ranks.js',
  './js/engine.js',
  './js/games/common.js',
  './js/games/battle.js',
  './js/games/balloon.js',
  './js/games/memory.js',
  './js/games/sort.js',
  './js/games/words.js',
  './js/games/lightning.js',
  './js/games/exam.js',
  // CONTENT-START
  './js/content/agric.js',
  './js/content/basicscience.js',
  './js/content/basictech.js',
  './js/content/biology.js',
  './js/content/business.js',
  './js/content/chemistry.js',
  './js/content/civic.js',
  './js/content/digital.js',
  './js/content/economics.js',
  './js/content/english.js',
  './js/content/helpers.js',
  './js/content/derive.js',
  './js/content/story.js',
  './js/content/hard/agric.js',
  './js/content/hard/basicsci.js',
  './js/content/hard/basictech.js',
  './js/content/hard/biology.js',
  './js/content/hard/business.js',
  './js/content/hard/chemistry.js',
  './js/content/hard/civic.js',
  './js/content/hard/digital.js',
  './js/content/hard/economics.js',
  './js/content/hard/english.js',
  './js/content/hard/history.js',
  './js/content/hard/index.js',
  './js/content/hard/intscience.js',
  './js/content/hard/math.js',
  './js/content/hard/physics.js',
  './js/content/hard/social.js',
  './js/content/history.js',
  './js/content/index.js',
  './js/content/intscience.js',
  './js/content/math.js',
  './js/content/physics.js',
  './js/content/social.js',
  // CONTENT-END
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Cache first, then network; new files fetched online are saved for next time.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Analytics, the API and the admin dashboard always go to the network and are never cached.
  if (/^\/(_vercel|api|admin)(\/|\.|$)/.test(url.pathname)) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match('./index.html'))),
  );
});
