{
// O que acontece em cada página. Os textos estão em textos.js.
const CAMINHO = ['filmar', 'robo', 'raspa', 'olhos', 'carta', 'pergunta'];
const CEU = {robo: 1, raspa: 2, olhos: 2, carta: 2, pergunta: 3, var: 3, festa: 3, foto: 3, contrato: 3, assinatura: 3, fim: 3};
const LUZES = {login: 0, filmar: 2, robo: 4, raspa: 6, olhos: 7, carta: 8, pergunta: 10, var: 11};
let cena, desde = 0;
const ler = k => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { if (!ensaio) try { localStorage.setItem(k, v); } catch {} };

function ir(id) {
  const antes = cena; cena = id;
  for (const s of document.querySelectorAll('section')) s.classList.toggle('aqui', s.id === id);
  body.dataset.ceu = CEU[id] || 0; body.dataset.cena = id; tema();
  acender(LUZES[id] ?? LAMPADAS); $('balao').classList.remove('aqui');
  if (id === 'marias') contarMarias(); else if (antes === 'marias') pintarCeu();
  if (id === 'raspa') pintar();
  if (id === 'assinatura') { vez = 0; assinaturas = []; prepararAssinatura(); }
  if (CARTEIRA && (id === 'fim' || id === 'festa')) verRede();
  if (CAMINHO.includes(id)) try { navigator.audioSession.type = 'playback'; } catch {} // nessa noite ouve-se mesmo em silêncio (iOS 16.4 ou mais recente)
  if (CAMINHO.includes(id) && Date.now() >= ABRE) guardar('passo', id);
}

// ───── Contagens ─────
function relogio(el, ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const v = [[Math.floor(s / 86400), 'dia', 'dias'], [Math.floor(s / 3600) % 24, 'hora', 'horas'], [Math.floor(s / 60) % 60, 'minuto', 'minutos'], [s % 60, 'segundo', 'segundos']];
  if (!el.children.length) el.innerHTML = '<div><b></b><span></span></div>'.repeat(4);
  v.forEach(([n, a, b], i) => { const c = el.children[i], [x, y] = c.children; if (x.textContent !== '' + n) { x.textContent = n; y.textContent = n === 1 ? a : b; } c.hidden = !i && !n; });
}
let entrou = Date.now() >= ANO_NOVO, foguetes = 0, ultimo = '';
function recados() {
  const t = Date.now(), p = new Intl.DateTimeFormat('en', {...FUSO, day: 'numeric', month: 'numeric', hour: 'numeric', hourCycle: 'h23'}).formatToParts(t), n = k => +p.find(q => q.type === k).value;
  const d = n('day'), h = t >= ANO_NOVO ? 32 * 24 + n('hour') : n('month') === 12 ? d * 24 + n('hour') : 0;
  let r = RECADOS[0]; for (const q of RECADOS) if (q[0] * 24 + q[1] <= h) r = q;
  const falta = Math.ceil((ANO_NOVO - t) / 1000), titulo = falta > 0 && falta <= 60 ? `2027 em ${falta}…` : r[2];
  const extra = d === 31 && t < ANO_NOVO && PISTAS_31[n('hour')], txt = titulo + r[3] + extra; if (txt === ultimo) return; ultimo = txt;
  $('ola').textContent = titulo; $('recado').textContent = r[3].replace('{rumo}', rumo(vista(t).az0));
  $('pistade').textContent = extra ? `Pista das ${n('hour')}h:` : 'Pista de hoje:'; $('pista').textContent = extra || PISTAS[d] || 'tem paciência. Vale a pena.';
  $('passar').hidden = t < ANO_NOVO; $('notapista').hidden = t >= ANO_NOVO;
}
function tic() {
  const t = Date.now();
  if (cena === 'espera' || cena === 'jogo' || cena === 'passas') {
    if (t >= ABRE) { ir('login'); melodia([0, 7, 12, 16]); festejar(2500); }
    else relogio($('conta'), ABRE - t + 999);
    recados();
    if (!entrou && t >= ANO_NOVO) { entrou = true; for (let i = 0; i < 12; i++) setTimeout(sino, i * 1700); }
    if (cena === 'espera' && t >= ANO_NOVO && t > foguetes) { foguetes = t + 14000; festejar(5000); }
  }
  if (desde) relogio($('juntos'), t - desde);
}

// ───── Enquanto espera: gaivotas que falam, estrelas cadentes, passas e bola ─────
const vezes = {}, TOM = {gs: -5, ga: 0, gb: 7, gn: 4}; let fecha, resposta, deixa = 0;
function diz(id, nome, texto, ms = 3200) {
  const b = $('balao'), r = $(id).getBoundingClientRect();
  b.innerHTML = '<small></small><span></span>'; b.children[0].textContent = nome; b.children[1].textContent = texto;
  const x = Math.max(10, Math.min(innerWidth - b.offsetWidth - 10, r.left + r.width / 2 - b.offsetWidth / 2));
  b.style.left = x + 'px'; b.style.bottom = innerHeight - r.top + 8 + 'px'; b.classList.add('aqui');
  $(id).classList.remove('salta'); void b.offsetWidth; $(id).classList.add('salta');
  nota(tom(TOM[id]), 0, .15); nota(tom(TOM[id] + 2), .1, .2);
  clearTimeout(fecha); fecha = setTimeout(() => b.classList.remove('aqui'), ms);
}
for (const id in CONVERSA) $(id).addEventListener('click', () => {
  clearTimeout(resposta);
  const [nome, ...f] = CONVERSA[id], n = vezes[id] = (vezes[id] ?? -1) + 1;
  diz(id, nome, f[n % f.length]);
});
$('gs').addEventListener('click', () => {
  clearTimeout(resposta);
  const [a, b] = DISCUSSAO[deixa++ % DISCUSSAO.length];
  diz('gs', 'Sandro', a); resposta = setTimeout(() => cena === 'espera' && diz('gn', 'Ângela', b, 3800), 1700);
});
document.querySelector('.ceu').addEventListener('click', e => { if (cena === 'espera') { cadente(e.clientX, e.clientY); melodia([19, 24, 28], .05, .4); } });
setInterval(() => { if (cena === 'espera' && !document.hidden && !calmo && +getComputedStyle(document.documentElement).getPropertyValue('--noite') > .6) cadente(Math.random() * innerWidth * .8, Math.random() * innerHeight * .3); }, 9000);
// Segredo do Tomás: ficar 3 segundos com o dedo em Santa Luzia abre tudo antes da hora
let segredo; const templo = $('templo');
templo.addEventListener('pointerdown', () => { if (cena === 'espera') segredo = setTimeout(() => { melodia([0, 7, 12]); ir('login'); }, 3000); });
for (const e of ['pointerup', 'pointerleave', 'pointercancel']) templo.addEventListener(e, () => clearTimeout(segredo));

// Doze passas, num prato de louça de Viana
{
  const roda = (n, f) => Array.from({length: n}, (_, i) => `<g transform="rotate(${i * 360 / n})">${f(i)}</g>`).join('');
  $('prato').insertAdjacentHTML('afterbegin', `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99" fill="#fffdf7"/><circle r="99" fill="none" stroke="#2b4a9b" stroke-width="2"/><g fill="none" stroke="#2b4a9b" stroke-linecap="round">
    ${roda(36, () => '<path stroke-width="1.300" d="M-7.400-93.600Q0-83 7.400-93.600"/>')}<circle r="55.500" stroke-width="1.600"/><circle r="52.500" stroke-width=".7"/></g>
    <g fill="#2b4a9b">${roda(36, () => '<circle cy="-93" r="1.500"/>')}${roda(12, () => '<g transform="rotate(15)"><path d="M0-60c-5-5-5-12 0-19 5 7 5 14 0 19Z" opacity=".85"/><path d="M-1.500-61c-7 0-11-4-12-10 7 0 11 4 12 10ZM1.500-61c7 0 11-4 12-10-7 0-11 4-12 10Z" opacity=".6"/><circle cy="-57.500" r="1.400" fill="#d3324b"/></g>')}</g></svg>`);
}
$('prato').insertAdjacentHTML('beforeend', Array.from({length: 12}, (_, i) => `<button class="passa" style="--a:${(i + 1) * 30}deg" aria-label="Passa ${i + 1}"><i style="--r:${i * 47 % 60 - 30}deg"></i></button>`).join(''));
let comidas = 0;
$('passar').onclick = () => { comidas = 0; for (const p of document.querySelectorAll('.passa')) p.classList.remove('comida'); $('desejo').textContent = 'Uma passa, um desejo. Começa por onde quiseres.'; ir('passas'); };
$('prato').onclick = e => {
  const p = e.target.closest('.passa'); if (!p || p.classList.contains('comida')) return;
  p.classList.add('comida'); sino(); $('desejo').textContent = DESEJOS[comidas++]; $('desejo').classList.remove('novo'); void body.offsetWidth; $('desejo').classList.add('novo');
  if (comidas === 12) { melodia([0, 4, 7, 12, 16], .12, 1); festejar(4000); }
};
$('sairpassas').onclick = () => ir('espera');

// Toques na bola
let bx, by, vx, vy, rot, vivo = false, toques = 0, tj, espera = 0, recorde = +ler('toques') || 0;
const bola = $('bola'), poeBola = () => bola.style.transform = `translate(${bx}px,${by}px) rotate(${rot}deg)`;
function novoJogo() { bx = innerWidth / 2; by = innerHeight * .5; vx = vy = rot = 0; vivo = false; toques = 0; $('toques').textContent = 0; poeBola(); }
$('jogar').onclick = () => { ir('jogo'); novoJogo(); $('jogomsg').textContent = recorde ? `O teu recorde é ${recorde}. O do Neymar é 67.` : 'Toca na bola e não a deixes cair ao mar.'; };
$('sairjogo').onclick = () => { vivo = false; ir('espera'); };
bola.addEventListener('pointerdown', e => {
  e.preventDefault(); if (performance.now() < espera) return;
  if (!vivo) { novoJogo(); vivo = true; tj = performance.now(); requestAnimationFrame(joga); }
  vy = -Math.min(innerHeight * 1.05, 860); vx = Math.max(-420, Math.min(420, vx * .4 + (bx - e.clientX) * 7 + (Math.random() - .5) * 130));
  $('toques').textContent = ++toques; nota(tom(toques % 12), 0, .15);
  const m = {1: 'Boa. Continua.', 5: 'Nada mal, Maria.', 10: 'O Tomás está impressionado.', 20: 'O Neymar parou para ver.', 35: 'Isto já é batota?', 50: 'Falta pouco para o recorde do Neymar.', 67: 'Passaste o Neymar! Ele está de trombas.'}[toques];
  if (m) $('jogomsg').textContent = m;
  if (toques === 67) festejar(5000);
});
function joga(t) {
  if (!vivo) return;
  const dt = Math.min((t - tj) / 1000, .04); tj = t;
  if (dt > 0) { vy += 1500 * dt; bx += vx * dt; by += vy * dt; rot += vx * dt * .8; }
  if (bx < 46) { bx = 46; vx = Math.abs(vx) * .8; } if (bx > innerWidth - 46) { bx = innerWidth - 46; vx = -Math.abs(vx) * .8; }
  if (by < 46) { by = 46; vy = Math.abs(vy) * .3; }
  poeBola();
  if (by > innerHeight - 70) {
    vivo = false; espera = performance.now() + 700; melodia([-5, -9], .12, .4);
    const novo = toques > recorde; if (novo) { recorde = toques; guardar('toques', recorde); }
    $('jogomsg').textContent = novo ? `Bola ao mar! ${toques} é o teu novo recorde.` : `Bola ao mar! Fizeste ${toques}. O recorde é ${recorde}.`;
    setTimeout(() => { if (!vivo && cena === 'jogo') { const n = toques; novoJogo(); $('toques').textContent = n; } }, 700);
    return;
  }
  requestAnimationFrame(joga);
}

// ───── Filme: guardado no telemóvel para não depender da rede no barco ─────
let fita, guardado, encravado = 0, ia = 0; const falharam = new Set();
// Por ordem: a cópia guardada, a rede e a cópia em memória. Se uma falhar ou encravar, passa à seguinte e continua onde ia
const fontes = () => [guardado && '/filme-guardado.mp4', '/filme.mp4', fita].filter(u => u && !falharam.has(u));
function tocar(t) {
  const v = $('video'), f = fontes()[0]; encravado = 0;
  if (!f) return falharam.clear();
  if (v.getAttribute('src') !== f || v.error) v.src = f;
  if (v.readyState) v.currentTime = t; else if (t) v.addEventListener('loadedmetadata', () => v.currentTime = t, {once: true});
  v.play().catch(() => {});
}
function outraFonte() { falharam.add($('video').getAttribute('src')); if (!$('sala').hidden) tocar(ia); }
$('video').onerror = outraFonte;
setInterval(() => {
  const v = $('video'); if ($('sala').hidden || v.paused || v.ended || v.error) return encravado = 0;
  encravado = v.currentTime === ia ? encravado + 1 : 0; ia = v.currentTime;
  if (encravado >= 5 && fontes().length > 1) outraFonte();
}, 1000);
function verFilme() { calar(); $('sala').hidden = false; ia = 0; tocar(0); }
function fecharFilme() {
  $('video').pause(); $('sala').hidden = true;
  if (document.fullscreenElement) document.exitFullscreen?.();
}
$('video').onended = fecharFilme; $('fechar').onclick = fecharFilme;
$('ver').onclick = $('rever').onclick = verFilme;
async function guardarTudo() {
  const sw = navigator.serviceWorker, aviso = t => $('aviso').textContent = t, sei = async u => window.caches && !!await caches.match(u).catch(() => null);
  aviso(ensaio ? 'Ensaio. Nada fica guardado.' : sw ? 'A guardar no telemóvel…' : '');
  try {
    const registo = await sw.register('/sw.js'); await Promise.race([sw.ready, new Promise(r => setTimeout(r, 15000))]); // com rede fraca pode não acabar
    if (!sw.controller) await new Promise(r => { sw.addEventListener('controllerchange', r, {once: true}); setTimeout(r, 4000); });
    // Versão nova: procura-a quando ela volta à página e, se ainda está na contagem, mostra-a logo
    sw.addEventListener('controllerchange', () => { if (cena === 'espera' && $('sala').hidden) location.reload(); });
    document.addEventListener('visibilitychange', () => document.hidden || registo.update().catch(() => {}));
  } catch {}
  const outros = Promise.all([FOTO, '/cartaz.jpg'].map(u => fetch(u).catch(() => {}))), tem = async () => guardado = !!sw?.controller && await sei('/filme.mp4');
  await tem();
  try { const r = await fetch('/filme.mp4'); if (r.ok) fita = URL.createObjectURL(await r.blob()); } catch {}
  await outros;
  for (let i = 0; i < 20 && !ensaio; i++) {
    if (await tem() && await sei('/') && await sei(FOTO)) return aviso('Guardado. Já abre sem rede.');
    await new Promise(r => setTimeout(r, 1000));
  }
  await tem(); if (!ensaio) aviso('');
}

// ───── Código ─────
let cod = '', erros = 0, ocupado = false;
$('pontos').innerHTML = '<svg viewBox="-2 -2 36 34"><path d="M16 29C5 20 0 15 0 8.500 0 3.500 4 0 8.500 0 12 0 14.500 2 16 5c1.500-3 4-5 7.500-5C28 0 32 3.500 32 8.500 32 15 27 20 16 29Z"/></svg>'.repeat(6);
$('teclas').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}"${k === '⌫' ? ' aria-label="Apagar"' : ''}>${k}</button>`).join('');
function pontos() { [...$('pontos').children].forEach((p, i) => p.classList.toggle('cheio', i < cod.length)); $('pontos').setAttribute('aria-label', cod.length + ' de 6 números'); }
async function conferir(c) {
  const hex = h => new Uint8Array(h.match(/../g).map(b => parseInt(b, 16)));
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: hex(CODIGO.sal), iterations: 400000}, k, 256));
  return hex(CODIGO.hash).every((v, i) => v === b[i]);
}
async function tecla(k) {
  if (ocupado || cena !== 'login') return;
  if (k === '⌫') cod = cod.slice(0, -1); else { cod += k; nota(tom(+k), 0, .12); }
  pontos(); if (cod.length < 6) return;
  ocupado = true;
  try {
    if (await conferir(cod)) { $('loginmsg').textContent = 'Está certo!'; $('pontos').classList.add('sim'); melodia([0, 4, 7, 12]); setTimeout(filmar, 900); }
    else {
      $('loginmsg').textContent = ERROS[erros++ % ERROS.length]; melodia([-5, -8], .1, .25);
      $('pontos').classList.remove('nao'); void body.offsetWidth; $('pontos').classList.add('nao');
    }
  } catch { $('loginmsg').textContent = 'Este browser não conseguiu confirmar o código. Abre o link no Safari.'; }
  setTimeout(() => { cod = ''; if (!$('pontos').classList.contains('sim')) pontos(); ocupado = false; }, 500);
}
$('teclas').onclick = e => { const b = e.target.closest('button'); if (b) tecla(b.dataset.k); };
document.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) tecla(e.key); else if (e.key === 'Backspace') tecla('⌫'); });

// ───── Alguém que filme ─────
function filmar() {
  ir('filmar');
  FILMAGEM.forEach((f, i) => setTimeout(() => cena === 'filmar' && diz(...f, i ? 6000 : 2300), 900 + i * 2500));
}
$('gravar').onclick = () => { melodia([7, 12]); ir('robo'); };

// ───── Verificação ─────
let certo = false;
$('grelha').innerHTML = IMAGENS.map(([e, c], i) => `<button style="background:${c}" data-i="${i}" aria-label="Imagem ${i + 1}: ${e}">${e}</button>`).join('');
$('grelha').onclick = ev => {
  const b = ev.target.closest('button'); if (!b || certo) return;
  const m = IMAGENS[b.dataset.i][2];
  if (m) { b.classList.add('errado'); $('robomsg').textContent = m; nota(tom(-7), 0, .25); return; }
  certo = true; b.classList.add('certo'); melodia([7, 12, 16]);
  $('robomsg').textContent = 'Um espelho. Exatamente. És mesmo tu.';
  setTimeout(() => ir('raspa'), 2100);
};

// ───── Raspadinha ─────
const gaivota = id => { const s = $(id).cloneNode(true); s.removeAttribute('id'); s.removeAttribute('class'); s.querySelector('#gv')?.removeAttribute('id'); return s; };
const desenho = () => { const p = document.createElement('div'); p.className = 'par'; p.append(gaivota('ga'), gaivota('gb')); return p; };
{ const im = new Image(); im.alt = 'A Maria e o Tomás'; im.draggable = false; im.onerror = () => im.replaceWith(desenho()); im.src = FOTO; $('premio').append(im); }
$('premiot').textContent = PREMIO;
function preparar(c) {
  const d = Math.min(devicePixelRatio || 1, 3), w = c.offsetWidth, h = c.offsetHeight, x = c.getContext('2d');
  c.width = w * d; c.height = h * d; x.scale(d, d); x.lineCap = x.lineJoin = 'round';
  return [x, w, h];
}
const ponto = (c, e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.offsetWidth / r.width, (e.clientY - r.top) * c.offsetHeight / r.height]; };
let raspada = false;
function pintar() {
  const c = $('tinta'), [x, w, h] = preparar(c), vistos = new Set(), N = 12;
  const g = x.createLinearGradient(0, 0, w, h);
  [[0, '#e9b75c'], [.3, '#ffe9ad'], [.5, '#f0c264'], [.72, '#fff0c4'], [1, '#d99b3e']].forEach(p => g.addColorStop(...p));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c9843540'; for (let i = 0; i < 9; i++) for (let j = 0; j < 10; j++) coracao(x, (i + (j % 2) / 2) * w / 8, j * h / 9, 7);
  desenharViana(x, w / 2, h * .43, h * .62, '#a8461fb0');
  x.fillStyle = '#8b1833'; x.textAlign = 'center'; x.font = `${w * .1}px Caprasimo,serif`; x.fillText('Raspa aqui', w / 2, h * .9);
  x.globalCompositeOperation = 'destination-out'; x.lineWidth = w * .17;
  let ult = null;
  const risca = e => {
    if (!ult || raspada) return;
    const p = ponto(c, e);
    x.beginPath(); x.moveTo(...ult); x.lineTo(...p); x.stroke();
    const passos = Math.ceil(Math.hypot(p[0] - ult[0], p[1] - ult[1]) / 8) || 1;
    for (let k = 0; k <= passos; k++) for (const a of [-.5, 0, .5]) for (const b of [-.5, 0, .5]) {
      const i = Math.floor((ult[0] + (p[0] - ult[0]) * k / passos + a * w * .1) / w * N), j = Math.floor((ult[1] + (p[1] - ult[1]) * k / passos + b * w * .1) / h * N);
      if (i >= 0 && j >= 0 && i < N && j < N) vistos.add(i + j * N);
    }
    ult = p;
    if (vistos.size > N * N * .5) {
      raspada = true; c.style.opacity = 0; c.style.pointerEvents = 'none'; $('reclamar').classList.remove('some'); melodia([0, 4, 7, 12, 16]);
      $('raspap').textContent = 'Primeiro prémio. É o único, aliás.';
    }
  };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); ult = ponto(c, e); risca(e); };
  c.onpointermove = risca;
  c.onpointerup = c.onpointercancel = () => ult = null;
}
$('reclamar').onclick = () => ir('olhos');

// ───── Dez segundos a olhar um para o outro ─────
let olhou = false;
$('olhar').onclick = () => {
  if (olhou) return ir('carta');
  let n = 10; const b = $('olhon').querySelector('b'), anel = $('olhon').querySelector('.anel');
  $('olhar').classList.add('some'); body.classList.add('olhar'); $('olhon').hidden = false; b.textContent = n; $('olhot').textContent = 'Olhos nele. Não aqui.';
  void anel.getBoundingClientRect(); anel.style.strokeDashoffset = 1; bater();
  const t = setInterval(() => {
    n--; b.textContent = n; if (n) bater();
    if (n === 6) $('olhop').textContent = 'Ângela diz que te estás a rir. Sandro diz que não.';
    if (n === 3) $('olhop').textContent = 'Está quase. Aguenta.';
    if (n > 0) return;
    clearInterval(t); olhou = true; body.classList.remove('olhar'); melodia([0, 4, 7, 12]);
    $('olhon').hidden = true; $('olhot').textContent = 'Riste-te. Eu vi.'; $('olhop').textContent = 'Não faz mal. Foi por isso que o Tomás fez isto tudo.';
    $('olhar').textContent = 'Continuar'; $('olhar').classList.remove('some');
  }, 1000);
};

// ───── Carta ─────
let aberta = false, lida;
{
  let i = 0; const [ola, ...resto] = CARTA, nome = resto.pop();
  const palavras = t => t.split(' ').map(p => `<span style="--i:${i++}"></span>`).join(' ');
  $('linhas').innerHTML = [ola, ...resto, nome].map((t, k, l) => `<p class="${k === 0 ? 'ola' : k === l.length - 1 ? 'nome' : ''}">${palavras(t)}</p>`).join('');
  const s = $('linhas').querySelectorAll('span'); CARTA.join(' ').split(' ').forEach((p, k) => s[k].textContent = p);
  $('folha').style.setProperty('--n', i); lida = () => $('folha').classList.add('lida');
}
function abrirCarta() {
  if (aberta) return; aberta = true;
  $('carta').classList.add('aberta'); melodia([0, 4, 7, 12]); setTimeout(tocarValsa, 900);
}
$('envelope').onclick = $('abrir').onclick = abrirCarta;
$('linhas').onclick = lida; // com pressa: mostra tudo
$('virar').onclick = () => { ir('pergunta'); if (!canal) melodia([0, 7, 4], .3, 1.4); };

// ───── O botão que foge ─────
let fugas = 0, rendido = false, ultima = 0;
function fugir(e) {
  if (rendido) return;
  e.preventDefault();
  if (performance.now() - ultima < 200) return;
  ultima = performance.now();
  const n = $('nao');
  body.classList.remove('susto'); void body.offsetWidth; body.classList.add('susto');
  if (fugas >= FUGAS.length) {
    rendido = true; n.textContent = 'Pronto, está bem: sim'; n.style.transform = 'none';
    $('fala').textContent = 'O “Não” pensou melhor.'; melodia([4, 7, 12]);
    return;
  }
  $('fala').textContent = FUGAS[fugas++];
  nota(tom(12 + fugas), 0, .18); nota(tom(17 + fugas), .07, .2);
  const esc = 1 - fugas * .035, L = $('lugar').getBoundingClientRect();
  const w = n.offsetWidth, h = n.offsetHeight, W = innerWidth, H = innerHeight;
  const px = e.clientX ?? W / 2, py = e.clientY ?? H / 2;
  // nunca por cima da pergunta, da resposta nem do “Sim”
  const longe = [[$('pergunta').querySelector('h1'), 12], [$('fala'), 8], [$('sim'), 26]].map(([el, m]) => { const r = el.getBoundingClientRect(); return [r.left - m, r.top - m, r.right + m, r.bottom + m]; });
  let melhor = null, pontos = -1;
  for (let i = 0; i < 80; i++) {
    const x = 14 + Math.random() * (W - w - 28), y = 56 + Math.random() * (H - h - 100);
    if (longe.some(([a, b, c, d]) => x < c && x + w > a && y < d && y + h > b)) continue;
    const d = Math.min(Math.hypot(x + w / 2 - px, y + h / 2 - py), 260) + Math.random() * 90;
    if (d > pontos) { pontos = d; melhor = [x, y]; }
  }
  if (melhor) n.style.transform = `translate(${melhor[0] - L.left}px,${melhor[1] - L.top}px) rotate(${Math.random() * 30 - 15}deg) scale(${esc})`;
  $('sim').style.transform = `scale(${1 + fugas * .022})`;
}
$('nao').addEventListener('pointerdown', fugir);
$('nao').addEventListener('pointerenter', e => e.pointerType === 'mouse' && fugir(e));
$('nao').addEventListener('click', e => rendido && performance.now() - ultima > 500 ? aceitar() : e.detail === 0 && fugir(e)); // detail 0: teclado ou VoiceOver
$('sim').onclick = aceitar;

// O Safari apaga o que um site guarda ao fim de 7 dias de uso sem lhe tocar. Por isso a data do “sim” fica também
// no endereço e, quando há rede, num biscoito posto pelo servidor (vercel.json), que não entra nessa limpeza
function lembrar() {
  if (ensaio) return;
  history.replaceState(null, '', '/?sim=' + Math.floor(desde / 1000).toString(36));
  try { navigator.storage.persist().catch(() => {}); } catch {}
  fetch('/lembrar.txt', {cache: 'no-store'}).catch(() => {});
}
function aceitar() {
  if (desde) return;
  desde = Date.now(); guardar('sim', desde); lembrar(); tic(); calar();
  ir('var'); [0, .5, 1, 1.5].forEach(t => nota(tom(-5), t, .2));
  setTimeout(() => { $('vart').textContent = 'Decisão confirmada. É mesmo sim!'; melodia([7, 12]); }, 2600);
  setTimeout(() => {
    ir('festa'); $('festa').classList.add('estreia'); body.classList.add('juntos');
    melodia([0, 4, 7, 12, 7, 12, 16, 19, 24], .15, 1.3); festejar(11000); $('rever').hidden = true;
  }, 4300);
}

// ───── Contador e casa de todos os dias ─────
$('viana').innerHTML = filigrana();
async function emCasa() { // depois da grande noite, o site fica a ser isto
  body.classList.add('juntos'); $('festa').classList.remove('estreia'); $('festa').classList.add('casa'); lembrar();
  const qr = ler('qr'); // aberto pelo QR do contrato, noutro telemóvel
  $('festat').textContent = qr ? 'A Maria e o Tomás' : 'Olá, namorada.'; $('festap').textContent = qr ? 'namoram oficialmente há' : 'Namoramos oficialmente há';
  $('marco').textContent = `A seguir: ${proximaFesta(desde)}.`; $('verceu').hidden = $('rever').hidden = false;
  const c = window.caches && await caches.match('/contrato.jpg').catch(() => null);
  $('vercontrato').hidden = !c; $('papelada').hidden = !!c || !!qr; $('cartao2').hidden = !CARTEIRA || !c && !qr;
}
$('vercontrato').onclick = async () => {
  const b = await (await caches.match('/contrato.jpg')).blob(); mostrarContrato(b);
  $('fimt').textContent = 'O vosso contrato'; $('ultima').textContent = 'Voltar'; $('ultima').onclick = () => ir('festa'); ir('fim');
};
$('verceu').onclick = () => ir('marias');

// ───── Contrato ─────
$('papelada').onclick = () => ir('foto');
let primeira = null; // a foto nunca sai do telemóvel
$('camara').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  const im = await imagem(URL.createObjectURL(f));
  if (!im) { $('fotop').textContent = 'Esta foto não abriu. Tenta outra vez.'; return; }
  primeira = im; $('fotov').src = im.src; $('fotov').hidden = false;
  $('fotop').textContent = 'Ficaram tão bem. Nem o Neymar.'; $('tirar').firstChild.data = 'Tirar outra'; $('tirar').className = 'link'; $('semfoto').textContent = 'Fica esta. Vamos assinar'; $('semfoto').className = 'bt creme'; melodia([7, 12, 16]);
};
$('semfoto').onclick = () => { $('contrato').scrollTop = 0; ir('contrato'); };
$('abertura').textContent = ABERTURA;
$('clausulas').innerHTML = CLAUSULAS.map(() => '<li></li>').join(''); CLAUSULAS.forEach((c, i) => $('clausulas').children[i].textContent = c);
$('concordo').onclick = () => { melodia([4, 9]); ir('assinatura'); };
$('vezes').innerHTML = ASSINAM.map(([n]) => `<li>${n}</li>`).join('');
let tracos = [], vez = 0, assinaturas = [];
function prepararAssinatura() {
  const c = $('assina'), [x, w, h] = preparar(c);
  tracos = []; const vazio = () => { const t = vez > 1; $('assinar').disabled = !t; $('assinar').textContent = t ? 'Saltar' : 'Assinar'; }; vazio();
  $('quem').textContent = ASSINAM[vez][1];
  [...$('vezes').children].forEach((l, i) => l.className = i < vez ? 'feito' : i === vez ? 'agora' : '');
  x.strokeStyle = '#27306b'; x.lineWidth = 3;
  let t = null;
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); t = [ponto(c, e)]; tracos.push(t); };
  c.onpointermove = e => {
    if (!t) return;
    t.push(ponto(c, e)); x.beginPath(); x.moveTo(...t.at(-2)); x.lineTo(...t.at(-1)); x.stroke();
    if (tracos.flat().length > 12) { $('assinar').disabled = false; $('assinar').textContent = 'Assinar'; }
  };
  c.onpointerup = c.onpointercancel = () => t = null;
  $('limpar').onclick = () => { x.clearRect(0, 0, w, h); tracos = []; vazio(); };
}
let ficheiro;
function mostrarContrato(blob) {
  ficheiro = new File([blob], 'contrato-de-namoro.jpg', {type: 'image/jpeg'}); $('doc').src = URL.createObjectURL(blob);
}
$('assinar').onclick = async () => {
  assinaturas[vez] = $('assinar').textContent === 'Saltar' ? [] : tracos;
  if (vez < ASSINAM.length - 1) { vez++; melodia([4, 9]); return prepararAssinatura(); }
  $('assinar').disabled = true;
  const blob = await desenharContrato({quando: ensaio ? Math.max(desde, ABRE) : desde, assinaturas, primeira});
  mostrarContrato(blob);
  if (!ensaio) try { const c = await caches.open('memorias'); await c.put('/contrato.jpg', new Response(blob, {headers: {'Content-Type': 'image/jpeg'}})); } catch {}
  ir('fim'); melodia([12, 16, 19, 24]); festejar(4000);
};
let salvo = false;
$('enviar').onclick = async () => {
  try {
    if (navigator.canShare?.({files: [ficheiro]})) { await navigator.share({files: [ficheiro]}); return salvo = true; }
  } catch (e) { if (e.name === 'AbortError') return; }
  salvo = true;
  const a = document.createElement('a'); a.href = $('doc').src; a.download = ficheiro.name; a.click();
};
// O cartão para a Carteira vem sempre da rede. Sem ela, fica o recado em vez de uma página de erro
let comRede = true; const verRede = async () => comRede = await Promise.race([fetch(CARTEIRA, {method: 'HEAD', cache: 'no-store'}).then(r => r.ok, () => false), new Promise(r => setTimeout(r, 5000, false))]);
for (const [id, recado] of [['carteira', 'Sem rede. Tenta mais logo.'], ['cartao2', 'Sem rede']]) {
  const b = $(id), antes = b.innerHTML; b.href = CARTEIRA; if (id === 'carteira') b.hidden = !CARTEIRA;
  b.onclick = async e => {
    if (comRede && navigator.onLine) return; // segue a ligação, e o iPhone mostra o cartão
    e.preventDefault(); if (await verRede()) return location.href = CARTEIRA;
    b.textContent = recado; setTimeout(() => b.innerHTML = antes, 3000);
  };
}
$('ultima').onclick = () => { // o contrato só fica a salvo nas fotografias: lembra-o uma vez
  if (salvo) return ir('marias'); salvo = true;
  $('fimt').textContent = 'Guarda-o primeiro nas fotografias. Este site tem fraca memória.'; $('enviar').classList.add('salta'); nota(tom(7)); nota(tom(12), .12);
};
$('voltar').onclick = () => { emCasa(); ir('festa'); festejar(3000); };

// ───── As Três Marias ─────
function contarMarias() {
  const ms = horaDoCeu(), v = vista(ms), noite = alturaDoSol(ms) < -8, f = $('mariasf');
  f.textContent = ''; f.classList.remove('novo');
  if (v.ve && noite) {
    $('mariast').textContent = 'Agora olhem para cima';
    $('mariasp').textContent = `Virados para ${rumo(v.az0)}, há três estrelas seguidas. Chamam-se Três Marias. Se houver nuvens, espreitem aqui: este é o céu verdadeiro, a esta hora.`;
    const o = pintarCeu((f.getBoundingClientRect().top + $('mariasp').getBoundingClientRect().bottom) / 2), [a, b, c] = o.marias;
    $('cintila').insertAdjacentHTML('beforeend', `<svg id="traco" width="${innerWidth}" height="${innerHeight}"><path pathLength="1" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}"/>${o.marias.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11"/>`).join('')}</svg>`);
    setTimeout(() => { if (cena === 'marias') { f.textContent = 'No céu há três. O Tomás só quer uma.'; f.classList.add('novo'); melodia([12, 16, 19, 24], .22, 1.6); } }, 4200);
  } else {
    let q = 0; for (let i = 1; i < 96 && !q; i++) { const t = ms + i * 9e5; if (vista(t).alto > 12 && alturaDoSol(t) < -8) q = t; }
    $('mariast').textContent = 'As Três Marias';
    $('mariasp').textContent = q ? `Agora não se veem. Voltam às ${hora(q)}, para os lados de ${rumo(vista(q).az0)}.` : 'Andam de férias. Só voltam às noites de Viana no outono.';
    f.textContent = 'A do Tomás está cá o ano todo.'; f.classList.add('novo'); pintarCeu(innerHeight / 2);
  }
}

// ───── Arranque ─────
document.addEventListener('gesturestart', e => e.preventDefault());
body.addEventListener('scroll', () => { body.scrollTop = body.scrollLeft = 0; });
let vela; document.addEventListener('click', async () => { // o ecrã não se apaga a meio
  if (cena === 'espera' || vela) return;
  try { vela = await navigator.wakeLock.request('screen'); vela.addEventListener('release', () => vela = null); } catch {}
});
let largura = innerWidth; addEventListener('resize', () => { // só interessa quando se roda o telemóvel
  if (innerWidth === largura) return; largura = innerWidth;
  if (cena === 'marias') contarMarias(); else pintarCeu();
  if (cena === 'raspa' && !raspada) pintar(); if (cena === 'assinatura') prepararAssinatura();
});
{ // o QR do contrato traz a hora do “sim”
  const q = parseInt(new URLSearchParams(location.search).get('sim') || '', 36) * 1000;
  const vale = q > Date.UTC(2026, 11, 31) && q <= Date.now(), biscoito = Date.now() > ABRE && /namoram=1/.test(document.cookie);
  if ((vale || biscoito) && !+ler('sim')) { guardar('sim', vale ? q : ABRE); guardar('qr', 1); }
  if (q && !vale) history.replaceState(null, '', '/');
}
pintarCeu(); setInterval(() => cena !== 'marias' && pintarCeu(), 60000);
desde = ensaio ? 0 : +ler('sim') || 0;
if (desde) { emCasa(); ir('festa'); }
else ir(ensaio ? 'login' : Date.now() < ABRE ? 'espera' : CAMINHO.includes(ler('passo')) ? ler('passo') : 'login');
tic(); setInterval(tic, 250); guardarTudo();
}
