// Service worker voor de Canasta-teller: zorgt dat hij ook offline werkt.
// Verhoog CACHE bij elke wijziging.
const CACHE = 'canasta-v31';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png'];

self.addEventListener('install', e => {
  // 'reload': altijd vers van de server, niet uit de browsercache
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('canasta-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Eerst netwerk (altijd de nieuwste versie), cache alleen als terugval bij offline.
// Bij het openen van de pagina zelf (navigate) een nieuw verzoek op het adres maken:
// sommige browsers weigeren anders de cache-instelling, en dan bleef de oude versie staan.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const net = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-store' }) : fetch(req, { cache: 'no-cache' });
  e.respondWith(
    net.then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
