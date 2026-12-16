/* Version du cache : à changer à chaque publication pour déclencher la mise à jour. */
const VERSION = 'flow-vitalite-0.5.5';
const FILES = ['ui', 'programme', 'techniques', 'respirations', 'sommeil', 'manger', 'recettes', 'bouger', 'fiches', 'liens', 'mental'];
const DATA = FILES.map(f => './data/fr/' + f + '.json').concat(FILES.map(f => './data/en/' + f + '.json')).concat(FILES.map(f => './data/es/' + f + '.json'));
const SHELL = ['./', './index.html', './app.css', './app.js', './dessins.js', './manifest.webmanifest', './icons/qr.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/caveat.woff2', './fonts/patrick-hand.woff2', './fonts/lexend.woff2'].concat(DATA);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { }))))); /* un fichier manquant (langue pas encore traduite) ne bloque pas l'installation */ });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
const FRESH = /(\/|\.html|\.js|\.css|\.json|\.webmanifest)$/;
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || FRESH.test(url.pathname)) {
    const key = e.request.mode === 'navigate' ? './index.html' : e.request;
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(key, cp)); }
      return r;
    }).catch(() => caches.match(key, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
    return r;
  })).catch(() => caches.match('./index.html')));
});
