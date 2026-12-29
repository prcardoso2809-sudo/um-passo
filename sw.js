// Service worker: permite instalar o app e abrir a tela mesmo sem internet.
const CACHE = 'um-passo-v1';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  // Só cuida dos arquivos do próprio app; o pedido à IA passa direto
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Tenta a internet primeiro (pega atualizações); sem rede, usa a cópia
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
