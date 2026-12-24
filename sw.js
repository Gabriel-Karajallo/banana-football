// Todos los archivos se guardan juntos por versión. En cada publicación hay que subir el número de CACHE.
const CACHE = 'banana-football-v1';
const FILES = ['./', 'style.css', 'gate.js', 'icons/banana.svg', 'js/ui.js', 'js/game.js', 'js/draw.js', 'js/sim.js', 'js/data.js', 'js/cup.js', 'js/audio.js', 'caras/alberto.png', 'caras/carlos.png', 'caras/gabi.png', 'caras/diego.png', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('banana-football-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.mode === 'navigate' ? './' : e.request).then(hit => hit || fetch(e.request)));
});
