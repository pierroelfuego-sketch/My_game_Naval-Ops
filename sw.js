// Change VERSION whenever a file changes, so phones fetch the new copy.
const VERSION = 'cone-of-fire-2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(n => /^(cone-of-fire|action-stations)-/.test(n) && n !== VERSION);
  await Promise.all(old.map(n => caches.delete(n)));
  await self.clients.claim();
  // This address used to hold the naval game. A phone that still shows it is moved to the new game at once.
  if (old.some(n => n.startsWith('action-stations-'))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
