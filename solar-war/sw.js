// Change VERSION whenever a file changes, so phones fetch the new copy.
const VERSION = 'solar-war-16';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// Pictures have a cache of their own, so a new version of the game fetches only the pictures that are new.
const PICC = 'solar-war-pics';
const PICS = ["./faction-compact.webp?2ba717", "./faction-directorate.webp?31e1c5", "./faction-league.webp?58df5c", "./faction-union.webp?6f3364", "./title.webp?912adf"];
async function pictures() {
  const c = await caches.open(PICC), want = new Set(PICS.map(p => new URL(p, location).href));
  for (const r of await c.keys()) if (!want.has(r.url)) await c.delete(r);
  // A few at a time. A picture that fails is fetched again when the page asks for it.
  const L = []; for (const p of PICS) if (!await c.match(p)) L.push(p);
  await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) { const p = L.shift(); try { const r = await fetch(p); if (r.ok) await c.put(p, r); } catch { return; } } }));
}
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(pictures).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Only this game's old copies: Cone of Fire may live at the same address.
  for (const n of await caches.keys()) if (n.startsWith('solar-war-') && n !== VERSION && n !== PICC) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.endsWith('.webp')) return e.respondWith(caches.open(PICC).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
