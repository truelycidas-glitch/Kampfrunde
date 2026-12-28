/* Die App ohne Internet: alles beim Installieren holen, danach aus dem Vorrat zeigen.
   Eine neue Fassung wartet, bis der Spieler sie mit „Neu starten“ übernimmt oder die App schließt. */
'use strict';
const ORT = new URL('./', self.location.href).pathname, SPEICHER = 'kampfrunde ' + ORT + ' 3afe176822';
const TEILE = ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maske.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(TEILE.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('kampfrunde ' + ORT + ' ') && n !== SPEICHER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'neu') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(ORT)) return;
  if (e.request.mode === 'navigate') { if (u.pathname === ORT || u.pathname === ORT + 'index.html') e.respondWith(caches.open(SPEICHER).then(c => c.match('./')).then(r => r || fetch(e.request))); return; }
  e.respondWith(caches.open(SPEICHER).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
