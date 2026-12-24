// Changez VERSION à chaque mise en ligne : les anciens fichiers sont alors remplacés.
const PREFIX = 'parler-en-public-';
const VERSION = PREFIX + '1';
const FILES = [
  './', 'manifest.webmanifest',
  'fonts/figtree.woff2', 'fonts/alfa-slab-one.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

// La page : réseau d'abord (3 s au plus), sinon la copie gardée.
async function page(request) {
  const cache = await caches.open(VERSION);
  const saved = await cache.match('./');
  try {
    const r = await fetch(request, saved ? { signal: AbortSignal.timeout(3000) } : {});
    return r.ok || !saved ? r : saved;
  } catch (err) {
    if (saved) return saved;
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') e.respondWith(page(request));
  else e.respondWith(caches.open(VERSION).then(c => c.match(request)).then(r => r || fetch(request)));
});
