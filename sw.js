// Comnt app service worker: the site is network-first (every update shows up at once),
// with the cache as the offline fallback. Fonts are cache-first. Bump V only to wipe old caches.
const V = 'comnt-g12-v45';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'comnt/comnt-icons.js', 'comnt/comnt-lesson.css', 'comnt/comnt-lesson.js', 'comnt/comnt-nav.css', 'comnt/comnt-skin.css', 'comnt/comnt-tools.css', 'comnt/comnt-nav.js',
  'comnt/logo.svg', 'comnt/logo-reverse.svg', 'comnt/mint/live/wave.svg', 'comnt/mint/still/wave.svg', 'comnt/mint/live/explain.svg', 'comnt/mint/still/explain.svg', 'comnt/mint/live/tea.svg', 'comnt/mint/still/tea.svg', 'comnt/mint/live/think.svg', 'comnt/mint/still/think.svg', 'icons/icon-192.png', 'icons/favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  if (font) { e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(req, c)); return res; }))); return; }
  e.respondWith(fetch(req).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(req, c)); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
