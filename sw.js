// Ascend + Génesis — service worker: funciona sin internet después de la primera visita.
const VERSION = 'ascend-v10';
const SHELL = ['./', 'index.html', 'app/', 'app/index.html', 'app/manifest.webmanifest', 'coach/', 'coach/index.html', 'coach/manifest.webmanifest',
  'shared/cube.js', 'shared/cloud.js', 'shared/vendor/supabase.js', 'shared/render.js', 'shared/core.js', 'shared/ui.css', 'data/cases.json',
  'assets/fonts/geist-sans-latin-400-normal.woff2', 'assets/fonts/geist-sans-latin-500-normal.woff2', 'assets/fonts/geist-sans-latin-600-normal.woff2', 'assets/fonts/geist-mono-latin-500-normal.woff2',
  'assets/ascend-32.png', 'assets/ascend-180.png', 'assets/ascend-192.png', 'assets/ascend-512.png', 'assets/ascend-maskable-512.png',
  'assets/genesis-32.png', 'assets/genesis-180.png', 'assets/genesis-192.png', 'assets/genesis-512.png', 'assets/genesis-maskable-512.png'];
self.addEventListener('install', e => {
  // cache:'reload' evita la caché HTTP del navegador, así una versión nueva nunca guarda archivos viejos.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // la API de GitHub va directo a la red
  const isPage = req.mode === 'navigate' || /\/(index\.html)?$|manifest\.webmanifest$/.test(url.pathname);
  if (isPage) {
    // stale-while-revalidate: abre al instante desde la caché y actualiza en segundo plano
    e.respondWith(caches.open(VERSION).then(async c => {
      const cached = await c.match(req, {ignoreSearch: true});
      const net = fetch(req, {cache: 'no-store'}).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => cached);
      return cached || net;
    }));
  } else {
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req).then(res => {
      if (res.ok) { const cl = res.clone(); caches.open(VERSION).then(c => c.put(req, cl)); }
      return res;
    })));
  }
});
