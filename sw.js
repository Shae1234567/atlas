// Offline: every app file is saved on the phone at install. Opening a page uses the saved copy at once and
// fetches a fresh one in the background, so a new version shows up on the next open. Fonts are kept after the first load.
const V = 'atlas-2', FILES = ['index.html', 'today.html', 'lifts.html', 'plan.html', 'log.html', 'progress.html', 'body.html', 'features.html',
  'ui.js', 'ui.css', 'icons.js', 'train.js', 'rules.js', 'data.js', 'body2d.js', 'sample.js',
  'art/hero.webp', 'art/sky.webp', 'art/hercules.webp', 'art/heaven.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const FONTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|api\.fontshare\.com|cdn\.fontshare\.com)\//;

self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const same = new URL(r.url).origin === location.origin;
  if (!same && !FONTS.test(r.url)) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: same });
    const get = () => fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => hit);
    if (hit) { if (same) e.waitUntil(get()); return hit; } // fonts never change, so a saved font skips the network
    return get();
  }));
});
