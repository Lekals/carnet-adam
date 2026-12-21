// Baby Note : garde l'app sur le téléphone pour qu'elle s'ouvre même sans réseau.
// Fichiers de l'app : réseau d'abord (pour les mises à jour), copie locale si hors ligne.
// Bibliothèques et polices externes : copie locale d'abord.
const CACHE = 'baby-note-v3';
const CORE = ['./', './index.html', './manifest.json', './logo-bb.svg', './logo-bb-192.png', './logo-bb-512.png'];
const EXTERNES = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: url.pathname.endsWith('/') || url.pathname.endsWith('index.html') }).then(r => r || caches.match('./')))
    );
  } else if (EXTERNES.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then(r => r || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copie = res.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
        return res;
      }))
    );
  }
});
