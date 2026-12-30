// Baby Note : garde l'app complète sur le téléphone pour qu'elle s'ouvre même sans réseau.
// Tous les fichiers nécessaires sont copiés dès l'installation. Changer CACHE à chaque mise à jour.
const CACHE = 'baby-note-v10';
const POLICES = 'baby-note-polices';   // conservé d'une version à l'autre
const CORE = ['./', './index.html', './config.js', './vendor/firebase-app-compat.js', './vendor/firebase-firestore-compat.js',
  './manifest.json', './logo-bebe.svg', './logo-bebe-192.png', './logo-bebe-512.png', './logo-bebe-plein-192.png', './logo-bebe-plein-512.png'];
const EXTERNES = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== POLICES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Réseau d'abord (pour les mises à jour) ; copie locale si le réseau manque ou tarde plus de 4 s.
async function local(req) {
  const c = await caches.open(CACHE);
  const copie = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./') : undefined);
  const reseau = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; });
  if (!copie) return reseau;
  reseau.catch(() => {});
  return Promise.race([reseau.catch(() => copie), new Promise(ok => setTimeout(ok, 4000, copie))]);
}
async function police(req) {
  const c = await caches.open(POLICES), r = await c.match(req);
  if (r) return r;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') c.put(req, res.clone());
  return res;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) e.respondWith(local(e.request));
  else if (EXTERNES.includes(url.hostname)) e.respondWith(police(e.request));
});
