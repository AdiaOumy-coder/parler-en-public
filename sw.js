// Changez VERSION à chaque mise en ligne : l'application propose alors la mise à jour.
const PREFIX = 'parler-en-public-';
const VERSION = PREFIX + '4';
const FILES = [
  './', 'app.css', 'manifest.webmanifest',
  'js/app.js', 'js/outils.js', 'js/data.js', 'js/donnees.js', 'js/micro.js', 'js/scene.js', 'js/scene-live.js',
  'js/salle.js', 'js/sons.js', 'js/images.js', 'js/personnage.js', 'js/affiche.js',
  'js/vues/accueil.js', 'js/vues/lecons.js', 'js/vues/entrainement.js', 'js/vues/discours.js', 'js/vues/progres.js', 'js/vues/reglages.js', 'js/vues/soiree.js',
  'photos/oratrice.webp', 'fonts/figtree.woff2', 'fonts/alfa-slab-one.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Tout vient de la même version gardée : jamais de mélange entre ancien et nouveau code.
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    return (await cache.match(request.mode === 'navigate' ? './' : request)) || fetch(request);
  })());
});
