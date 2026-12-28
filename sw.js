// Keeps a copy of the game on the phone, so it opens fast and works without a connection.
// Pages and code: newest first, saved copy if there is no signal. Pictures: saved copy first. On every update: raise V here, and ?v= in index.html and game.js, so no phone mixes old and new files.
const V = 'quiet-23';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'index.html', 'data.js', 'sound.js', 'levels.js', 'ads.js', 'scenes.js', 'fight.js', 'outfit.js', 'game.js'].map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('quiet-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /banner/.test(u.pathname)) return;
  const save = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(q => q.put(e.request, c)); } return r; }, mine = q => caches.open(V).then(c => c.match(q, { ignoreSearch: true }));
  e.respondWith(/\.(webp|woff2|png|jpg)$/.test(u.pathname) ? mine(e.request).then(h => h || fetch(e.request).then(save)) : fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => mine(e.request).then(h => h || mine('./'))));
});
