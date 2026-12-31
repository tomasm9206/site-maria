// Guarda o site no telemóvel: depois de aberto uma vez com rede, funciona sem ela.
// Cada versão tem a sua gaveta (C) e é sempre servida inteira, para nunca misturar ficheiros de duas versões.
// Ao mudar qualquer ficheiro, muda o número. Se mudar o filme, a foto ou o cartaz, dá-lhes também outro nome.
const C = 'maria-5';
const PECAS = ['/', '/mundo.css', '/cenas.css', '/textos.js', '/ceu.js', '/coracao.js', '/mundo.js', '/qr.js', '/contrato.js', '/cenas.js', '/barra.png', '/icone.png', '/caprasimo.woff2', '/figtree.woff2', '/aurore.woff2'];
const GRANDES = ['/filme.mp4', '/foto.jpg', '/cartaz.jpg']; // copiados da versão anterior; se faltarem, a página vai buscá-los
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(C);
    await Promise.all(PECAS.map(async u => { const r = await fetch(new Request(u, {cache: 'reload'})); if (!r.ok) throw Error(u); await c.put(u, r); }));
    await Promise.all(GRANDES.map(async u => { const r = await caches.match(u); if (r) await c.put(u, r); }));
  })());
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C && n !== 'memorias').map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const chave = e.request.mode === 'navigate' && !u.pathname.includes('.') ? '/' : u.pathname;
  e.respondWith((async () => {
    const g = await caches.match(chave); if (g) return g;
    const r = await fetch(e.request);
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(chave, k))); }
    return r;
  })());
});
