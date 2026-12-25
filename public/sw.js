// Guarda o site no telemóvel: depois de aberto uma vez com rede, funciona sem ela.
const C = 'maria-2', PESADOS = ['/filme.mp4', '/foto.jpg', '/cartaz.jpg', '/caprasimo.woff2', '/figtree.woff2', '/icone.png'];
const LEVES = ['/', '/site.js', '/estilo.css'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all([...LEVES, ...PESADOS].map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const chave = e.request.mode === 'navigate' ? '/' : u.pathname;
  const rede = () => fetch(e.request).then(r => { if (r.status === 200) { const k = r.clone(); caches.open(C).then(c => c.put(chave, k)); } return r; });
  if (PESADOS.includes(chave)) return e.respondWith(caches.match(chave).then(r => r || rede()));
  // Primeiro a rede; ao fim de 3 segundos, ou sem rede, o que está guardado
  e.respondWith((async () => {
    const g = await caches.match(chave), r = rede();
    if (!g) return r;
    return Promise.race([r.catch(() => g), new Promise(ok => setTimeout(() => ok(g), 3000))]);
  })());
});
