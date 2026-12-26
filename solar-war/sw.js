// Change VERSION whenever a file changes, so phones fetch the new copy.
const VERSION = 'solar-war-22';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// Pictures have a cache of their own, so a new version of the game fetches only the pictures that are new.
const PICC = 'solar-war-pics';
const PICS = ["./faction-compact.webp?2ba717", "./faction-directorate.webp?31e1c5", "./faction-league.webp?58df5c", "./faction-union.webp?6f3364", "./portrait-compact-admiral.webp?d13ad5", "./portrait-compact-commander.webp?fa9484", "./portrait-compact-general.webp?262f5c", "./portrait-compact-governor.webp?33d00d", "./portrait-compact-leader.webp?2e99d6", "./portrait-compact-scientist.webp?a5d226", "./portrait-directorate-admiral.webp?af46f1", "./portrait-directorate-commander.webp?04f628", "./portrait-directorate-general.webp?a71305", "./portrait-directorate-governor.webp?b1e3a0", "./portrait-directorate-leader.webp?a3218b", "./portrait-directorate-scientist.webp?718a07", "./portrait-league-admiral.webp?912f46", "./portrait-league-commander.webp?f1cef5", "./portrait-league-general.webp?b154b8", "./portrait-league-governor.webp?008a39", "./portrait-league-leader.webp?a2e4de", "./portrait-league-scientist.webp?629237", "./portrait-union-admiral.webp?1c0ae2", "./portrait-union-commander.webp?cc4bd3", "./portrait-union-general.webp?7d0819", "./portrait-union-governor.webp?c497a4", "./portrait-union-leader.webp?77f0d2", "./portrait-union-scientist.webp?3a83e0", "./title.webp?912adf", "./world-callisto.webp?622db5", "./world-ceres.webp?9f847f", "./world-earth.webp?2d0b66", "./world-enceladus.webp?3163fd", "./world-ganymede.webp?ed08df", "./world-hektor.webp?fa77cd", "./world-hygiea.webp?05f727", "./world-luna.webp?5c1945", "./world-mars.webp?e0d345", "./world-mercury.webp?0983d7", "./world-pallas.webp?644d4e", "./world-phobos.webp?41eef1", "./world-rhea.webp?40d9f9", "./world-titan.webp?7a5d99", "./world-titania.webp?63c63c", "./world-triton.webp?5409a6", "./world-venus.webp?e91a4e", "./world-vesta.webp?78b1ff"];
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
