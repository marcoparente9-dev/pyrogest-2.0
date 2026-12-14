// Cambia il numero di versione quando aggiorni index.html, per forzare il refresh della cache
const CACHE = 'pyrogest-v4';
const LOCAL = ['./', './index.html', './manifest.json', './pwa.js', './icon-192.png', './icon-512.png'];
const REMOTE = [
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(LOCAL);
    await Promise.all(REMOTE.map(async u => {
      try { await c.put(u, await fetch(u, { mode: 'no-cors' })); } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // File dell'app: mostra subito la copia salvata, aggiorna in background
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const cached = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
      if (cached) { e.waitUntil(net); return cached; }
      const fresh = await net;
      if (fresh) return fresh;
      return req.mode === 'navigate' ? (await c.match('./index.html')) : Response.error();
    })());
    return;
  }

  // Tailwind e font: prima la cache, se manca scarica e salva
  if (/(^|\.)(tailwindcss\.com|googleapis\.com|gstatic\.com)$/.test(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        c.put(req, r.clone());
        return r;
      } catch (_) {
        return Response.error();
      }
    })());
  }
});
