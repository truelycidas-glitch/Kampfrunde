/* Die App ohne Internet: alles beim Installieren holen, danach aus dem Vorrat zeigen.
   Eine neue Fassung wartet, bis der Spieler sie mit „Neu starten“ übernimmt oder die App schließt. */
'use strict';
const ORT = new URL('./', self.location.href).pathname, SPEICHER = 'kampfrunde ' + ORT + ' 91bc6b73d7';
/* Die Regeldaten von DSA 5 (DATEN5) sind groß und nicht jeder braucht sie. Hierher kommen sie, sobald die Seite sie einmal geladen hat.
   MERK sagt der nächsten Fassung, ob sie die Daten gleich mitholen muss: 1 ja, 0 nein, ? ungewiss (Umstieg von einer Fassung,
   in der die Daten noch in der Seite steckten). Ungewiss zählt als ja, bis die Seite meldet, dass kein Held sie braucht. */
const DATEN5 = new URL('./' + 'daten5-283c54a19633.json', self.location.href).href, MERK = './braucht5';
const lager = () => caches.open(SPEICHER), merke = (c, w) => c.put(MERK, new Response(w)), merker = c => c.match(MERK).then(r => r ? r.text() : '?');
const halte = async () => { const c = await lager(), da = await c.match(DATEN5); if (da) return da; const r = await fetch(DATEN5); if (r.ok) await c.put(DATEN5, r.clone()); return r; };
async function einrichten() {
  const frueher = (await caches.keys()).filter(n => n.startsWith('kampfrunde ' + ORT + ' ') && n !== SPEICHER), m = await Promise.all(frueher.map(n => caches.open(n).then(merker))), soll = m.some(x => x !== '0'), c = await lager();
  await c.addAll(TEILE.map(u => new Request(u, { cache: 'reload' })));
  if (soll) { let r = null; for (const n of frueher) r = r || await (await caches.open(n)).match(DATEN5); if (r) await c.put(DATEN5, r); else await c.add(DATEN5); } // gleiche Daten nicht noch einmal übers Netz
  await merke(c, m.includes('1') ? '1' : soll ? '?' : '0');
}
const TEILE = ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maske.png'];
self.addEventListener('install', e => e.waitUntil(einrichten()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('kampfrunde ' + ORT + ' ') && n !== SPEICHER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'neu') self.skipWaiting();
  if (e.data === 'mit5') e.waitUntil(lager().then(c => merke(c, '1')).then(halte).catch(() => {}));
  if (e.data === 'ohne5') e.waitUntil(lager().then(async c => { if (await merker(c) === '?') await merke(c, '0'); })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(ORT)) return;
  if (e.request.mode === 'navigate') { if (u.pathname === ORT || u.pathname === ORT + 'index.html') e.respondWith(caches.open(SPEICHER).then(c => c.match('./')).then(r => r || fetch(e.request))); return; }
  if (u.href === DATEN5) { e.respondWith(halte()); return; }
  e.respondWith(caches.open(SPEICHER).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
