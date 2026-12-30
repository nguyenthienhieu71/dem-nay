// Works in a field with no signal: answer from the cache at once, refresh it quietly when there is a network.
const SHELF = 'tonight-1';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELF).then((c) => c.add('./')).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => /^(tonight|dem-nay)-/.test(n) && n !== SHELF).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SHELF).then(async (c) => {
    const had = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) void c.put(e.request, r.clone()); return r; });
    if (had) { fresh.catch(() => {}); return had; }
    return fresh;
  }));
});
