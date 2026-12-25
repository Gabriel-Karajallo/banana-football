// Todos los archivos se guardan juntos por versión. En cada publicación hay que subir el número de CACHE.
const CACHE = 'banana-football-v9';
const FILES = ['./', 'style.css', 'gate.js', 'icons/banana.svg', 'img/estadio.webp', 'img/logo.webp', 'img/ball.webp', 'img/cup.webp', 'img/shirt.webp', 'img/bag.webp', 'img/coin.webp', 'img/gear.webp', 'js/ui.js', 'js/game.js', 'js/draw.js', 'js/sim.js', 'js/data.js', 'js/cup.js', 'js/audio.js', 'js/fx.js', 'musica/funked-up.mp3', 'sonidos/estadio.mp3', 'sonidos/gol.mp3', 'sonidos/gol-contra.mp3', 'caras/gabi.webp', 'caras/kiko.webp', 'caras/carlos.webp', 'caras/patron.webp', 'caras/reymono.webp', 'caras/joshua.webp', 'caras/gustaf.webp', 'caras/benyard.webp', 'caras/pini.webp', 'manifest.webmanifest', 'icons/banana-192.png', 'icons/banana-512.png', 'icons/banana-maskable-512.png', 'icons/banana-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('banana-football-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.mode === 'navigate' ? './' : e.request).then(hit => hit || fetch(e.request)));
});
