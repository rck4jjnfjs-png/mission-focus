// VLT Terrain : mise en cache pour l'usage hors ligne (réseau d'abord, cache si pas de réseau).
// Les visites et photos ne passent jamais ici : elles restent dans le stockage de l'app sur l'iPhone.
const CACHE = 'vlt-terrain-p1';
const CORE = ['./', 'index.html', 'manifest.json', 'jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vlt-terrain-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/vlt/')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
