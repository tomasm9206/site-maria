// Guarda o site no telemóvel: depois de aberto uma vez com rede, funciona sem ela.
// Cada versão tem a sua gaveta (C) e é sempre servida inteira, para nunca misturar ficheiros de duas versões.
// Ao mudar qualquer ficheiro, muda o número. Se mudar o filme, a foto ou o cartaz, dá-lhes também outro nome.
const C = 'maria-8';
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
// O Safari pede os vídeos aos bocados. Esta morada dá-lhos a partir da cópia guardada
async function filme(range) {
  const b = await (await caches.match('/filme.mp4')).blob(), n = b.size, cab = {'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes'};
  if (!range) return new Response(b, {headers: {...cab, 'Content-Length': n}});
  const [, a, z] = /(\d*)-(\d*)/.exec(range), de = a ? +a : n - z, ate = a && z ? Math.min(+z, n - 1) : n - 1;
  return new Response(b.slice(de, ate + 1), {status: 206, headers: {...cab, 'Content-Length': ate - de + 1, 'Content-Range': `bytes ${de}-${ate}/${n}`}});
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.pkpass$|^\/lembrar/.test(u.pathname)) return; // o cartão da Carteira e o biscoito vêm sempre da rede
  if (u.pathname === '/filme-guardado.mp4') return e.respondWith(filme(e.request.headers.get('range')));
  if (e.request.headers.has('range')) return;
  const chave = e.request.mode === 'navigate' && !u.pathname.includes('.') ? '/' : u.pathname;
  e.respondWith((async () => {
    const g = await caches.match(chave); if (g) return g;
    const r = await fetch(e.request);
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(chave, k))); }
    return r;
  })());
});
