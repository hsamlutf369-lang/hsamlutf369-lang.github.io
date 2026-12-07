/* Sirati service worker: network first, cache as fallback (works offline after the first visit). */
const CACHE = 'sirati-v0.6.5';
const ASSETS = ['./', 'index.html', 'css/app.css', 'js/lib.js', 'js/i18n.js', 'js/safety.js', 'js/cv.js', 'js/export.js', 'js/pro.js', 'js/jobs.js', 'js/interview.js', 'js/app.js',
  'vendor/qrcode.js', 'fonts/tajawal-Regular.woff', 'fonts/tajawal-Medium.woff', 'fonts/tajawal-Bold.woff', 'fonts/plex-Regular.woff', 'fonts/plex-Medium.woff', 'fonts/plex-Bold.woff', 'fonts/amiri-Regular.woff', 'fonts/amiri-Bold.woff', 'fonts/sig.woff',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
