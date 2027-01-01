const CACHE = "mission-focus-v3";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
/* designs : mis en cache à part, pour que l'app s'installe même si l'un d'eux manque */
const DESIGNS = ["aurore.html", "fabien.html", "three.min.js", "barlow-600.woff2", "chakra-600.woff2", "aurore.webp", "fabien-1.webp", "fabien-2.webp", "fabien-3.webp", "fabien-1p.webp", "fabien-2p.webp", "fabien-3p.webp"].map(f => "./designs/" + f);
const ROOT = new URL("./", self.location).pathname;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(DESIGNS.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mission-focus-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    /* seule la page d'accueil est rangée sous index.html ; les autres pages gardent leur propre adresse */
    const p = new URL(req.url).pathname, home = p === ROOT || p === ROOT + "index.html", cle = home ? "./index.html" : req.url.split(/[?#]/)[0];
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(cle, copy)); } return r; }).catch(() => caches.match(cle).then(hit => hit || (p.startsWith(ROOT + "designs/") ? Response.error() : caches.match("./index.html")))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
