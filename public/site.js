{
// ───── O que podes mudar ─────
const FOTO = null; // põe a foto em public/ e escreve aqui, por exemplo, '/foto.jpg'
const ABRE = Date.UTC(2027, 0, 1, 0, 0, 0); // meia-noite em Portugal continental
const CLAUSULAS = [
  'As batatas fritas são dos dois, mesmo quando alguém disse que não tinha fome.',
  'Nenhuma das partes vê o episódio seguinte sem a outra.',
  'Mandar mensagem a dizer “cheguei bem” é obrigatório.',
  'Abraços sem motivo são permitidos e recomendados.',
  'Este contrato renova-se todas as manhãs.'
];
const FUGAS = [
  'Ups. Escorregou.', 'O botão é tímido.', 'Esse botão está em manutenção.',
  'Experimenta o outro. Dizem que é ótimo.', 'Erro 404: “Não” não encontrado.',
  'Estás a assustar as gaivotas.', 'Já reparaste como o “Sim” está bonito hoje?',
  'O “Não” está a ficar sem fôlego.', 'Só mais uma. Ele já mal se aguenta.'
];
const IMAGENS = [
  ['🥐', '#ffd9a0', 'É um croissant. Estaladiço, mas não.'], ['🐈', '#ffc2b8', 'O gato também acha que sim. Mas não.'], ['🌵', '#d5e6b0', 'Bonito, sim. Mas picava nos abraços.'],
  ['🐙', '#f9b8c4', 'Oito braços e nenhum és tu.'], ['🧦', '#c9def0', 'Isso é uma meia. A outra desapareceu.'], ['🪞', '#ffe79c', ''],
  ['🍕', '#ffcf9e', 'Perto. Muito perto. Mas não.'], ['🦆', '#cfe5dc', 'É um pato. As gaivotas ficaram ofendidas.'], ['🥔', '#ead6bd', 'Isso é uma batata, Maria.']
];
// ─────────────────────────────

const $ = id => document.getElementById(id), body = document.body;
const ensaio = new URLSearchParams(location.search).has('ensaio');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CEU = {espera: 0, carta: 0, robo: 1, raspa: 2, pergunta: 3, festa: 3, contrato: 3, fim: 3};
const CORES = ['#0b1a3f', '#1b2a5c', '#51285c', '#96264f'];
let atual, desde = 0;
const ler = () => { try { return +localStorage.getItem('sim') || 0; } catch { return 0; } };
const guardar = t => { if (!ensaio) try { localStorage.setItem('sim', t); } catch {} };

function ir(id) {
  atual = id;
  for (const s of document.querySelectorAll('section')) s.classList.toggle('aqui', s.id === id);
  body.dataset.ceu = CEU[id];
  body.dataset.cena = id;
  document.querySelector('meta[name=theme-color]').content = CORES[CEU[id]];
  if (id === 'raspa') pintar();
  if (id === 'contrato') prepararAssinatura();
}

// Som: uma pequena caixa de música
let ac, som = true;
function nota(f, t = 0, d = .5, v = .13) {
  if (!som) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const i = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + .012); g.gain.exponentialRampToValueAtTime(.0001, i + d);
    o.connect(g).connect(ac.destination); o.start(i); o.stop(i + d + .05);
  } catch {}
}
const DO = 523.25, tom = n => DO * 2 ** (n / 12);
const melodia = (ns, passo = .13, d = .8) => ns.forEach((n, i) => nota(tom(n), i * passo, d));
$('som').onclick = () => { som = !som; $('som').setAttribute('aria-pressed', som); if (som) melodia([0, 7]); };

// Estrelas
$('estrelas').innerHTML = Array.from({length: 46}, () => {
  const t = 1 + Math.random() * 2.2;
  return `<b style="left:${Math.random() * 100}%;top:${Math.random() * 66}%;width:${t}px;height:${t}px;animation-delay:-${Math.random() * 6}s"></b>`;
}).join('');

// Contagens
function relogio(el, ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const v = [[Math.floor(s / 86400), 'dia', 'dias'], [Math.floor(s / 3600) % 24, 'hora', 'horas'], [Math.floor(s / 60) % 60, 'minuto', 'minutos'], [s % 60, 'segundo', 'segundos']];
  if (!el.children.length) el.innerHTML = '<div><b></b><span></span></div>'.repeat(4);
  v.forEach(([n, a, b], i) => { const c = el.children[i].children; c[0].textContent = n; c[1].textContent = n === 1 ? a : b; });
}
function tic() {
  if (atual === 'espera') { const f = ABRE - Date.now(); f <= 0 ? ir('carta') : relogio($('conta'), f + 999); }
  if (desde) relogio($('juntos'), Date.now() - desde);
}
setInterval(tic, 250);

// Carta
let aberta = false;
function abrirCarta() {
  if (aberta) return ir('robo');
  aberta = true; body.classList.add('aberto'); melodia([0, 4, 7, 12]);
  $('abrir').textContent = 'Sou mesmo eu';
}
$('envelope').onclick = () => aberta || abrirCarta();
$('abrir').onclick = abrirCarta;

// Verificação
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

// Raspadinha
const gaivota = id => { const s = $(id).cloneNode(true); s.removeAttribute('id'); s.removeAttribute('class'); s.querySelector('#gv')?.removeAttribute('id'); return s; };
if (FOTO) { const im = new Image(); im.src = FOTO; im.alt = 'Nós os dois'; im.draggable = false; $('premio').append(im); }
else { const p = document.createElement('div'); p.className = 'par'; p.append(gaivota('ga'), gaivota('gb')); $('premio').append(p); }
$('premio').insertAdjacentHTML('beforeend', '<strong>1.º prémio: eu. Não se aceitam trocas.</strong>');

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
  g.addColorStop(0, '#f3c98b'); g.addColorStop(.45, '#fff0cf'); g.addColorStop(.6, '#eeb978'); g.addColorStop(1, '#dc9a68');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c9705a40';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) coracao(x, (i + .5 + (j % 2) / 2) * w / 7, (j + .3) * h / 7, 13);
  x.fillStyle = '#9b2342'; x.textAlign = 'center'; x.font = `${w * .13}px Caprasimo,serif`; x.fillText('Raspa aqui', w / 2, h / 2 + 10);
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
    if (vistos.size > N * N * .55) { raspada = true; c.style.opacity = 0; c.style.pointerEvents = 'none'; $('reclamar').classList.remove('some'); melodia([0, 4, 7, 12, 16]); }
  };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); ult = ponto(c, e); risca(e); };
  c.onpointermove = risca;
  c.onpointerup = c.onpointercancel = () => ult = null;
}
function coracao(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 1.5, cy, cx - s * .8, cy - s, cx, cy - s * .25); x.bezierCurveTo(cx + s * .8, cy - s, cx + s * 1.5, cy, cx, cy + s); x.fill();
}
$('reclamar').onclick = () => { ir('pergunta'); melodia([0, 7, 4], .3, 1.4); };

// O botão que foge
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
  const esc = 1 - fugas * .035, L = $('lugar').getBoundingClientRect(), S = $('sim').getBoundingClientRect();
  const w = n.offsetWidth, h = n.offsetHeight, W = innerWidth, H = innerHeight;
  const px = e.clientX ?? W / 2, py = e.clientY ?? H / 2;
  let melhor = null, nota_ = -1;
  for (let i = 0; i < 40; i++) {
    const x = 14 + Math.random() * (W - w - 28), y = 64 + Math.random() * (H - h - 110);
    if (x < S.right + 24 && x + w > S.left - 24 && y < S.bottom + 24 && y + h > S.top - 24) continue;
    const F = $('fala').getBoundingClientRect();
    if (y < F.bottom + 6 && y + h > F.top - 6) continue;
    const d = Math.min(Math.hypot(x + w / 2 - px, y + h / 2 - py), 260) + Math.random() * 90;
    if (d > nota_) { nota_ = d; melhor = [x, y]; }
  }
  if (melhor) n.style.transform = `translate(${melhor[0] - L.left}px,${melhor[1] - L.top}px) rotate(${Math.random() * 30 - 15}deg) scale(${esc})`;
  $('sim').style.transform = `scale(${1 + fugas * .022})`;
}
$('nao').addEventListener('pointerdown', fugir);
$('nao').addEventListener('pointerenter', e => e.pointerType === 'mouse' && fugir(e));
$('nao').addEventListener('click', e => rendido && performance.now() - ultima > 500 ? aceitar() : e.detail === 0 && fugir(e)); // detail 0: teclado ou VoiceOver
$('sim').onclick = aceitar;

function aceitar() {
  if (desde) return;
  desde = Date.now(); guardar(desde); tic();
  ir('festa'); body.classList.add('juntos');
  melodia([0, 4, 7, 12, 7, 12, 16, 19, 24], .15, 1.3);
  festejar(9000);
}

// Fogo de artifício
const fc = $('fogo'), fx = fc.getContext('2d');
let ps = [], fimFogo = 0, prox = 0, aCorrer = false;
function festejar(ms) {
  if (calmo) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  fc.width = innerWidth * d; fc.height = innerHeight * d; fx.setTransform(d, 0, 0, d, 0, 0);
  fimFogo = performance.now() + ms;
  if (!aCorrer) { aCorrer = true; ant = performance.now(); requestAnimationFrame(quadro); }
}
let ant = 0;
function quadro(t) {
  const dt = Math.min((t - ant) / 16.7, 3); ant = t;
  if (t < fimFogo && t > prox) {
    prox = t + 330 + Math.random() * 380;
    const cx = innerWidth * (.12 + Math.random() * .76), cy = innerHeight * (.08 + Math.random() * .42), amor = Math.random() < .45;
    const cor = ['#fff3c4', '#ffd36b', '#ff9fb0', '#ffffff', '#9fe0f0'][Math.random() * 5 | 0], n = 44;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, v = amor ? .27 : 2.4 + Math.random() * 2.4;
      const vx = amor ? 16 * Math.sin(a) ** 3 * v : Math.cos(a) * v, vy = amor ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * v : Math.sin(a) * v;
      ps.push({x: cx, y: cy, vx, vy, v: 1, cor, r: 1.6 + Math.random() * 1.6});
    }
  }
  fx.clearRect(0, 0, innerWidth, innerHeight);
  ps = ps.filter(p => p.v > 0);
  for (const p of ps) {
    const at = .966 ** dt; p.vx *= at; p.vy = p.vy * at + .028 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= .0125 * dt;
    fx.globalAlpha = Math.max(p.v, 0); fx.fillStyle = p.cor; fx.beginPath(); fx.arc(p.x, p.y, p.r, 0, 7); fx.fill();
  }
  if (ps.length || t < fimFogo) requestAnimationFrame(quadro); else aCorrer = false;
}

// Contrato
$('clausulas').innerHTML = CLAUSULAS.map(c => `<li>${c}</li>`).join('');
$('papelada').onclick = () => ir('contrato');
let tracos = [];
function prepararAssinatura() {
  const c = $('assina'), [x, w, h] = preparar(c);
  tracos = []; $('assinar').disabled = true;
  x.strokeStyle = '#27306b'; x.lineWidth = 3;
  let t = null;
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); t = [ponto(c, e)]; tracos.push(t); };
  c.onpointermove = e => {
    if (!t) return;
    t.push(ponto(c, e)); x.beginPath(); x.moveTo(...t.at(-2)); x.lineTo(...t.at(-1)); x.stroke();
    if (tracos.flat().length > 12) $('assinar').disabled = false;
  };
  c.onpointerup = c.onpointercancel = () => t = null;
  $('limpar').onclick = () => { x.clearRect(0, 0, w, h); tracos = []; $('assinar').disabled = true; };
}
function escrever(x, txt, px, y, larg, alt) {
  let l = '';
  for (const p of txt.split(' ')) { if (x.measureText(l + p).width > larg && l) { x.fillText(l, px, y); y += alt; l = ''; } l += p + ' '; }
  x.fillText(l, px, y); return y + alt;
}
let ficheiro;
$('assinar').onclick = async () => {
  $('assinar').disabled = true;
  const ac_ = $('assina'), sw = ac_.offsetWidth, sh = ac_.offsetHeight;
  await Promise.all([document.fonts.load('60px Caprasimo'), document.fonts.load('600 34px Figtree')]).catch(() => {});
  let foto = null;
  if (FOTO) { foto = new Image(); foto.src = FOTO; await foto.decode().catch(() => foto = null); }
  const extra = foto ? 560 : 0, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 1080; c.height = 1340 + extra;
  x.fillStyle = '#d8384f'; x.fillRect(0, 0, 1080, c.height);
  x.fillStyle = '#fff6ea'; x.beginPath(); x.roundRect ? x.roundRect(36, 36, 1008, c.height - 72, 40) : x.rect(36, 36, 1008, c.height - 72); x.fill();
  if (foto) { const q = 936 / 530, r = foto.width / foto.height, fw = r > q ? foto.height * q : foto.width, fh = fw / q; x.drawImage(foto, (foto.width - fw) / 2, (foto.height - fh) * .35, fw, fh, 72, 72, 936, 530); }
  x.fillStyle = '#d8384f'; x.font = '78px Caprasimo'; x.fillText('Contrato de namoro', 96, 170 + extra);
  coracao(x, 940, 145 + extra, 38);
  x.fillStyle = '#3b1526'; x.font = '600 34px Figtree';
  let y = escrever(x, 'Celebrado a 1 de janeiro de 2027 entre a Maria e a pessoa que fez este site.', 96, 240 + extra, 888, 46) + 28;
  x.font = '500 35px Figtree';
  CLAUSULAS.forEach((t, i) => { x.fillText(i + 1 + '.', 96, y); y = escrever(x, t, 150, y, 830, 46) + 20; });
  // A assinatura é ampliada para ocupar o espaço por cima da linha
  const ps_ = tracos.flat(), x0 = Math.min(...ps_.map(p => p[0])), x1 = Math.max(...ps_.map(p => p[0])), y0 = Math.min(...ps_.map(p => p[1])), y1 = Math.max(...ps_.map(p => p[1]));
  const e = Math.min(860 / sw, 230 / sh, 820 / (x1 - x0 || 1), 220 / (y1 - y0 || 1)) * 1.1, base = c.height - 170;
  x.strokeStyle = '#27306b'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round';
  for (const t of tracos) { x.beginPath(); t.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](110 + (a - x0) * e, base - 12 - (y1 - b) * e)); x.stroke(); }
  x.strokeStyle = '#3b1526'; x.lineWidth = 3; x.beginPath(); x.moveTo(96, base); x.lineTo(984, base); x.stroke();
  x.font = '600 32px Figtree'; x.fillText('Maria', 96, base + 50); x.textAlign = 'right'; x.fillText('01.01.2027', 984, base + 50);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  ficheiro = new File([blob], 'contrato-de-namoro.png', {type: 'image/png'});
  $('doc').src = URL.createObjectURL(blob);
  ir('fim'); melodia([12, 16, 19, 24]); festejar(4000);
};
$('enviar').onclick = async () => {
  try {
    if (navigator.canShare?.({files: [ficheiro]})) return await navigator.share({files: [ficheiro]});
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = $('doc').src; a.download = ficheiro.name; a.click();
};
$('voltar').onclick = () => { ir('festa'); festejar(3000); };

// Arranque
document.addEventListener('gesturestart', e => e.preventDefault());
const ja = ensaio ? 0 : ler();
if (ja) { desde = ja; body.classList.add('juntos'); $('festa').querySelector('h1').textContent = 'Olá, namorada.'; $('festa').querySelector('p').textContent = 'Namoramos oficialmente há'; ir('festa'); }
else ir(ensaio || Date.now() >= ABRE ? 'carta' : 'espera');
tic();
}
