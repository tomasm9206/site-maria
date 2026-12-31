// O que está à volta das cenas: céu, mar, luzes, som e fogo de artifício
const $ = id => document.getElementById(id), body = document.body;
const ensaio = new URLSearchParams(location.search).has('ensaio');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FUSO = {timeZone: 'Europe/Lisbon'};

// ───── Céu: a cor segue a altura do sol em Viana; as estrelas são as verdadeiras ─────
const horaDoCeu = () => ensaio ? Math.max(Date.now(), ABRE) : Date.now(); // no ensaio, o céu dessa noite
const PALETAS = [ // altura do sol, céu (cima, meio, horizonte), mar (longe, perto), monte, margem, estrelas, luzes
  [-14, '060b28', '142a60', '34598c', '2c5680', '0a1b3c', '15305a', '0d2144', 1, 1],
  [-8, '0c1540', '323f7a', 'c08a86', '5b668f', '14265a', '22325f', '172549', .7, 1],
  [-2, '1d2a66', '7b4377', 'ff9f6f', 'c98372', '342c61', '4d3766', '352755', .08, 1],
  [4, '1c4682', '4a6ba0', 'ffce96', '92a9ba', '1c447a', '45607f', '2f4764', 0, .5],
  [11, '154c8a', '2a6ba6', 'a9d3e6', '4a94bb', '134673', '3b747c', '285f68', 0, 0]
];
function alturaDoSol(ms) {
  const n = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, g = (357.528 + .9856003 * n) * GRAU, e = 23.439 * GRAU;
  const l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * GRAU;
  return altaz(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / GRAU, Math.asin(Math.sin(e) * Math.sin(l)) / GRAU, ms)[0] / GRAU;
}
function paleta(alt) {
  let i = 1; while (i < PALETAS.length - 1 && alt > PALETAS[i][0]) i++;
  const a = PALETAS[i - 1], b = PALETAS[i], k = Math.max(0, Math.min(1, (alt - a[0]) / (b[0] - a[0])));
  const cor = j => '#' + [0, 2, 4].map(o => { const p = parseInt(a[j].substr(o, 2), 16), q = parseInt(b[j].substr(o, 2), 16); return Math.round(p + (q - p) * k).toString(16).padStart(2, '0'); }).join('');
  return {c1: cor(1), c2: cor(2), c3: cor(3), m1: cor(4), m2: cor(5), t1: cor(6), t2: cor(7), noite: a[8] + (b[8] - a[8]) * k, luz: a[9] + (b[9] - a[9]) * k};
}
let topoCeu = '#060b28';
function pintarCeu(perto) { // perto: a que altura do ecrã ficam as Três Marias, em grande
  const ms = horaDoCeu(), p = paleta(perto ? -20 : alturaDoSol(ms)), r = document.documentElement.style;
  for (const k in p) r.setProperty('--' + k, p[k]);
  topoCeu = p.c1; tema();
  const c = $('estrelas'), d = Math.min(devicePixelRatio || 1, 3), W = innerWidth, H = innerHeight, x = c.getContext('2d');
  c.width = W * d; c.height = H * d; $('cintila').innerHTML = '';
  if (!p.noite) return null;
  x.scale(d, d);
  const v = vista(ms), canto = v.ve && !perto; // na contagem, as Três Marias ficam no canto de cima, onde nada as tapa
  const o = desenharCeu(x, ms, {alt0: v.ve ? v.alto * GRAU : v.alt0, az0: v.az0, s: perto ? Math.max(W * 3.6, 1350) : 900, cx: W * (canto ? .66 : .5), cy: canto ? Math.max(46, H * .085) : perto || H * .4, linhas: perto ? .2 : 0, tam: perto ? 1.5 : 1});
  $('cintila').innerHTML = o.brilhantes.filter(b => b[0] > 0 && b[0] < W && b[1] > 0 && b[1] < H * .8)
    .map(([a, b, t, cor], i) => `<b style="left:${a.toFixed(1)}px;top:${b.toFixed(1)}px;color:${cor};font-size:${(t * 3.4).toFixed(1)}px;animation-delay:-${(i * .7 % 5).toFixed(1)}s"></b>`).join('');
  return o;
}
const CORES = ['', '#16204f', '#3f2358', '#8c2350'];
function tema() { document.querySelector('meta[name=theme-color]').content = CORES[body.dataset.ceu] || topoCeu; }
function cadente(x, y) {
  const s = document.createElement('div'); s.className = 'estrela'; s.style.cssText = `left:${x - 45}px;top:${y}px`;
  body.insertBefore(s, body.children[1]); s.onanimationend = () => s.remove();
}

// ───── Margem e luzes de arraial ─────
{
  let pil = '', jan = '', agua = '';
  for (let x = 208; x > -1200; x -= 42) {
    pil += `<path class="c2" d="M${x - 3.5} 137h7l1.500 13h-10Z"/><path class="l2" d="M${x} 125v-7" stroke-width="1.200"/>`;
    jan += `<circle cx="${x}" cy="117.500" r="1.700"/>`; agua += `<rect x="${x - 1.2}" y="151" width="2.400" height="${26 + (x & 3) * 5}"/>`;
  }
  for (const [x, y] of [[226, 144], [234, 143], [245, 141], [249, 145], [259, 143], [270, 134], [270, 142], [280, 144], [286, 143], [297, 139], [303, 143], [315, 144], [326, 145], [345, 143], [362, 141], [381, 138], [399, 136], [417, 134]]) {
    jan += `<rect x="${x}" y="${y}" width="2.200" height="2.600"/>`; agua += `<rect x="${x}" y="151" width="2" height="${14 + x % 4 * 5}" opacity=".7"/>`;
  }
  $('pilares').innerHTML = pil; $('casas').innerHTML = jan; $('naguas').innerHTML = agua;
}
const LAMPADAS = 12, TINTAS = ['#ffd36b', '#ff6b7f', '#fff0c8', '#6fc3ff', '#8fe08a'];
$('lampadas').innerHTML = TINTAS.map((c, i) => `<radialGradient id="h${i}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".3" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') + Array.from({length: LAMPADAS}, (_, i) => {
  const q = i / 6 | 0, t = (i % 6 + .5) / 6, x = q * 215 + 215 * t, y = 16 + 100 * t * (1 - t), cor = TINTAS[i % 5];
  return `<g class="lamp" style="--i:${i}"><circle class="halo" cx="${x}" cy="${y + 7}" r="19" fill="url(#h${i % 5})" style="animation-delay:-${i * .6 % 3}s"/><path d="M${x - 1.8} ${y - .5}h3.600v3.500h-3.600Z" fill="#0d1230"/><ellipse cx="${x}" cy="${y + 7}" rx="3.900" ry="4.900" fill="${cor}"/><circle cx="${x - 1.2}" cy="${y + 5.4}" r="1.200" fill="#fff" opacity=".85"/></g>`;
}).join('');
// espera por um fotograma, para que ao abrir o site se vejam acender uma a uma
const acender = n => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.lamp').forEach((l, i) => l.classList.toggle('acesa', i < n))));

// ───── Som: uma pequena caixa de música com eco ─────
let ac, saida, eco, som = true;
function ligarSom() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    saida = ac.createGain(); saida.connect(ac.destination);
    const n = ac.sampleRate * 2.2 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
    for (const c of [0, 1]) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5; }
    const conv = ac.createConvolver(), g = ac.createGain(); conv.buffer = b; g.gain.value = .2; conv.connect(g).connect(saida); eco = conv;
  }
}
// No iPhone o som só arranca com um toque. Sem ele, cala-se: não guarda as notas para as tocar todas juntas
function comSom(f) {
  if (!som) return;
  try {
    ligarSom(); if (ac.state === 'running') return f(ac.currentTime);
    const t = performance.now(); ac.resume().then(() => performance.now() - t < 700 && f(ac.currentTime), () => {});
  } catch {}
}
function timbre(f, i, d, v, para, tipo = 'triangle') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.value = f;
  g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + .008); g.gain.exponentialRampToValueAtTime(.0001, i + d);
  o.connect(g); for (const p of para) g.connect(p); o.start(i); o.stop(i + d + .05);
}
function nota(f, t = 0, d = .5, v = .13, canal) {
  comSom(agora => {
    const para = canal ? [canal] : [saida, eco];
    timbre(f, agora + t, d, v, para); timbre(f * 4.02, agora + t, d * .3, v * .12, para, 'sine');
  });
}
const DO = 523.25, tom = n => DO * 2 ** (n / 12);
const melodia = (ns, passo = .13, d = .8) => ns.forEach((n, i) => nota(tom(n), i * passo, d));
function sino(v = .16) { // um sino de igreja
  comSom(i => [[.5, 4, .5], [1, 3.4, 1], [1.19, 2.6, .6], [1.5, 2.2, .4], [2, 1.8, .6], [2.74, 1.1, .3], [3.76, .7, .2]].forEach(([k, d, a]) => timbre(330 * k, i, d, v * a, [saida, eco], 'sine')));
}
const bater = () => { nota(118, 0, .16, .3); nota(98, .2, .2, .22); }; // coração
// Valsa para a carta: [graves de cada compasso], [melodia: tempo, nota, duração]
const VALSA = [
  [[-12, -8, -5], [[0, 4, 2], [2, 7, 1]]], [[-13, -10, -5], [[0, 2, 2], [2, 7, 1]]], [[-15, -12, -8], [[0, 0, 2], [2, 4, 1]]], [[-19, -15, -12], [[0, -3, 1], [1, 0, 1], [2, 5, 1]]],
  [[-20, -17, -12], [[0, 4, 1], [1, 7, 1], [2, 12, 1]]], [[-17, -13, -10], [[0, 11, 2], [2, 7, 1]]], [[-19, -15, -12], [[0, 9, 1], [1, 7, 1], [2, 5, 1]]], [[-17, -13, -10], [[0, 7, 2], [2, 2, 1]]],
  [[-12, -8, -5], [[0, 4, 2], [2, 12, 1]]], [[-16, -13, -8], [[0, 11, 2], [2, 8, 1]]], [[-15, -12, -8], [[0, 9, 2], [2, 4, 1]]], [[-19, -15, -12], [[0, 5, 1], [1, 9, 1], [2, 12, 1]]],
  [[-17, -12, -8], [[0, 7, 2], [2, 4, 1]]], [[-17, -13, -7], [[0, 2, 1], [1, 5, 1], [2, 2, 1]]], [[-12, -8, -5], [[0, 0, 3]]], [[-24, -12, -5], []]
];
let canal, repete;
function tocarValsa() {
  if (canal) return;
  comSom(() => {
    const T = .62, meu = canal = ac.createGain(); meu.gain.value = .75; meu.connect(saida); meu.connect(eco);
    VALSA.forEach(([g, m], c) => {
      g.forEach((n, k) => nota(tom(n), (c * 3 + k) * T, 1.3, .055, meu));
      m.forEach(([k, n, d]) => nota(tom(n), (c * 3 + k) * T, d * T + 1.1, .11, meu));
    });
    repete = setTimeout(() => { canal = null; tocarValsa(); }, VALSA.length * 3 * T * 1000);
  });
}
function calar() {
  clearTimeout(repete); if (!canal) return;
  const c = canal; canal = null; c.gain.setTargetAtTime(0, ac.currentTime, .25); setTimeout(() => c.disconnect(), 1500);
}
$('som').onclick = () => { som = !som; $('som').setAttribute('aria-pressed', som); if (som) melodia([0, 7]); else calar(); };
document.addEventListener('visibilitychange', () => document.hidden && calar());

// ───── Coração de Viana ─────
function filigrana() {
  const c = VIANA.contas, n = c.length / 3;
  return `<svg viewBox="${VIANA.caixa.join(' ')}" aria-hidden="true"><defs><linearGradient id="ouro" gradientUnits="userSpaceOnUse" x1="-120" y1="-260" x2="120" y2="190"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#f6c552"/><stop offset="1" stop-color="#e09a2b"/></linearGradient></defs>
  <g class="grossas">${VIANA.grossas.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</g><g class="finas">${VIANA.finas.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</g>
  <g class="contas">${Array.from({length: n}, (_, i) => `<circle style="--i:${i}" cx="${c[i * 3]}" cy="${c[i * 3 + 1]}" r="${c[i * 3 + 2]}"/>`).join('')}</g></svg>`;
}
function desenharViana(x, cx, cy, altura, cor) { // em canvas, com (cx, cy) no centro
  const [a, b, w, h] = VIANA.caixa, e = altura / h;
  x.save(); x.translate(cx, cy); x.scale(e, e); x.translate(-a - w / 2, -b - h / 2); x.lineCap = x.lineJoin = 'round';
  let g = cor; if (!g) { g = x.createLinearGradient(a, b, a + w * .7, b + h); g.addColorStop(0, '#f0c050'); g.addColorStop(.45, '#d99a22'); g.addColorStop(1, '#b06f10'); }
  x.strokeStyle = x.fillStyle = g;
  x.lineWidth = 6; x.stroke(new Path2D(VIANA.grossas.join(''))); x.lineWidth = 3.4; x.stroke(new Path2D(VIANA.finas.join('')));
  x.beginPath(); for (let i = 0; i < VIANA.contas.length; i += 3) { x.moveTo(VIANA.contas[i] + VIANA.contas[i + 2], VIANA.contas[i + 1]); x.arc(VIANA.contas[i], VIANA.contas[i + 1], VIANA.contas[i + 2], 0, 7); } x.fill();
  x.restore();
}

// ───── Fogo de artifício, com reflexo no mar ─────
const fc = $('fogo'), fx = fc.getContext('2d'), fm = $('fogomar'), mx = fm.getContext('2d');
let ps = [], fimFogo = 0, prox = 0, aCorrer = false, ant = 0;
function festejar(ms) {
  if (calmo) return;
  const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth * d | 0, H = innerHeight * d | 0;
  if (fc.width !== W || fc.height !== H) { fc.width = W; fc.height = H; }
  fx.setTransform(d, 0, 0, d, 0, 0); fm.width = innerWidth / 2 | 0; fm.height = fm.offsetHeight / 2 | 0;
  fimFogo = Math.max(fimFogo, performance.now() + ms);
  if (!aCorrer) { aCorrer = true; ant = performance.now(); requestAnimationFrame(quadro); }
}
const FOGOS = [['#fff3c4', '#ffd36b'], ['#ff9fb0', '#ff5470'], ['#ffffff', '#ffe2a8'], ['#bfeaff', '#6fb8ff'], ['#ffd36b', '#ff9a4d']];
function rebentar(x, y) {
  const [a, b] = FOGOS[Math.random() * FOGOS.length | 0], q = Math.random(), amor = q < .42, chorao = q > .8, n = amor ? 64 : 58, esc = .8 + Math.random() * .5;
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, v = amor ? .25 * esc : (chorao ? 1.2 + Math.random() * 2.4 : (i % 2 ? 2.9 : 4.3) + Math.random() * .7) * esc;
    ps.push({x, y, px: x, py: y, v: 1, k: chorao ? .0075 : .0125, g: chorao ? .045 : .028, cor: i % 3 ? a : b, r: amor ? 2.3 : 1.9,
      vx: amor ? 16 * Math.sin(t) ** 3 * v : Math.cos(t) * v, vy: amor ? -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * v : Math.sin(t) * v});
  }
}
function quadro(t) {
  const dt = Math.min((t - ant) / 16.7, 3), W = innerWidth, H = innerHeight; ant = t;
  if (t < fimFogo && t > prox) { // sobe um foguete
    prox = t + 420 + Math.random() * 460;
    const x = W * (.1 + Math.random() * .8), alvo = H * (.08 + Math.random() * .36), y = H * .76;
    ps.push({x, y, px: x, py: y, vx: (Math.random() - .5) * .8, vy: -(y - alvo) / 34, v: 1, sobe: alvo, cor: '#ffe9b8', r: 1.8, k: 0, g: 0});
  }
  fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = `rgba(0,0,0,${1 - .78 ** dt})`; fx.fillRect(0, 0, W, H);
  fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
  const novos = ps; ps = [];
  for (const p of novos) {
    p.px = p.x; p.py = p.y; const at = p.k ? .966 ** dt : 1;
    p.vx *= at; p.vy = p.vy * at + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= p.k * dt;
    if (p.sobe && p.y <= p.sobe) { rebentar(p.x, p.y); continue; }
    if (p.v <= 0) continue;
    fx.globalAlpha = p.v; fx.strokeStyle = p.cor; fx.lineWidth = p.r * (.5 + p.v * .5);
    fx.beginPath(); fx.moveTo(p.px, p.py); fx.lineTo(p.x, p.y + .1); fx.stroke(); ps.push(p);
  }
  fx.globalAlpha = 1;
  if (fm.width && fm.height) {
    const w = fm.width, h = fm.height, topo = fc.height * (1 - fm.offsetHeight / H);
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, w, h); mx.setTransform(1, 0, 0, -1, 0, h); mx.drawImage(fc, 0, 0, fc.width, topo, 0, 0, w, h);
  }
  if (ps.length || t < fimFogo) return requestAnimationFrame(quadro);
  aCorrer = false; fx.clearRect(0, 0, W, H); mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, fm.width, fm.height);
}
