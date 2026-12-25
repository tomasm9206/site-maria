{
// ───── O que podes mudar ─────
const FOTO = '/foto.jpg'; // cifrada no repositório; ver decifrar.mjs
const ANO_NOVO = Date.UTC(2027, 0, 1, 0, 0, 0); // meia-noite em Portugal continental
const ABRE = Date.UTC(2027, 0, 1, 2, 0, 0); // às 2 da manhã
const ABERTURA = 'Celebrado a 1 de janeiro de 2027, num barco em Viana do Castelo, entre a Maria e o Tomás.';
const CLAUSULAS = [
  'O Tomás atende o telemóvel, mesmo que esteja a jogar com o Neymar.',
  'A Maria pode ficar de trombas, mas no máximo 67 minutos seguidos.',
  'O “Verity” só volta a ser visto com pipocas.',
  'As batatas fritas são dos dois, mesmo quando alguém disse que não tinha fome.',
  'Tirar mais fotos passa a ser obrigatório.',
  'Este contrato renova-se todas as manhãs.'
];
const ASSINAM = [
  ['Maria', 'Assina aqui com o dedo, Maria'],
  ['Tomás', 'Agora passa o telemóvel ao Tomás'],
  ['Sandro', 'Falta uma testemunha: Sandro', 'testemunha'],
  ['Ângela', 'E a última testemunha: Ângela', 'testemunha']
];
const FUGAS = [
  'Ups. Escorregou.', 'O “Não” está em fora de jogo.', 'Chamada perdida. Tenta o “Sim”.',
  'Nem o Neymar apanhava este botão.', 'Erro 404: “Não” não encontrado.',
  'Sandro e Ângela estão a ver isto.', 'Já reparaste como o “Sim” está bonito hoje?',
  'O “Não” está a ficar sem fôlego.', 'Só mais uma. Ele já mal se aguenta.'
];
const PISTAS = { // por dia do mês
  25: 'cabe num telemóvel, mas não é um jogo.', 26: 'não é um pónei. Lamento.', 27: 'vai haver gaivotas. E um barco.',
  28: 'há um filme. E não é o “Verity”.', 29: 'o Neymar aparece. Mais ou menos.', 30: 'vais precisar do dedo indicador.',
  31: 'é esta noite. Leva o telemóvel carregado.', 1: 'está quase. Fica perto do Tomás.'
};
const CONVERSA = {
  gs: ['Sandro', 'Eu sei de uma coisa. Mas não digo.', 'Alguém trouxe comida para o barco?', 'Quem manda no barco sou eu. Mais ou menos.'],
  ga: ['Tomás', 'Não posso dizer nada, Maria.', 'Estou a treinar para jogar com o Neymar.', 'Se me ligares, desta vez atendo.', 'Não insistas. Sou uma gaivota séria.'],
  gb: ['Maria', 'Esta sou eu? Que gira.', 'Estou de trombas. Mas é a brincar.', 'Temos de tirar mais fotos.'],
  gn: ['Ângela', 'Sandro quase contou. Levou uma bicada.', 'Eu não vi nada e não ouvi nada.', 'Óculos de sol às duas da manhã? Claro.']
};
const IMAGENS = [
  ['🥐', '#ffd9a0', 'É um croissant. Estaladiço, mas não.'], ['🐈', '#ffc2b8', 'O gato também acha que sim. Mas não.'], ['🌵', '#d5e6b0', 'Bonito, sim. Mas picava nos abraços.'],
  ['🐙', '#f9b8c4', 'Oito braços e nenhum és tu.'], ['🧦', '#c9def0', 'Isso é uma meia. A outra desapareceu.'], ['🪞', '#ffe79c', ''],
  ['🍕', '#ffcf9e', 'Perto. Muito perto. Mas não.'], ['🦆', '#cfe5dc', 'É um pato. As gaivotas ficaram ofendidas.'], ['🥔', '#ead6bd', 'Isso é uma batata, Maria.']
];
// ─────────────────────────────

const $ = id => document.getElementById(id), body = document.body;
const ensaio = new URLSearchParams(location.search).has('ensaio');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CEU = {espera: 0, jogo: 0, filme: 2, var: 3, carta: 0, robo: 1, raspa: 2, pergunta: 3, festa: 3, contrato: 3, fim: 3};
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
  if (id === 'contrato') { vez = 0; assinaturas = []; prepararAssinatura(); }
  if (id !== 'espera') $('balao').classList.remove('aqui');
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
  if (atual === 'espera' || atual === 'jogo') { const f = ABRE - Date.now(); f <= 0 ? ir('carta') : relogio($('conta'), f + 999); anoNovo(); }
  if (desde) relogio($('juntos'), Date.now() - desde);
}
setInterval(tic, 250);

// Enquanto espera: pistas, gaivotas que falam, estrelas cadentes e toques na bola
let entrou = false, foguetes = 0;
function anoNovo() {
  const d = +new Intl.DateTimeFormat('en', {timeZone: 'Europe/Lisbon', day: 'numeric'}).format(new Date());
  const p = PISTAS[d] || 'tem paciência. Vale a pena.';
  if ($('pista').textContent !== p) $('pista').textContent = p;
  if (Date.now() < ANO_NOVO) return;
  if (!entrou) { entrou = true; $('espera').querySelector('h1').textContent = 'Feliz 2027, Maria!'; $('espera').querySelector('p').textContent = 'Falta só mais uma coisa. E não são as passas.'; }
  if (atual === 'espera' && Date.now() > foguetes) { foguetes = Date.now() + 14000; festejar(5000); }
}
const vezes = {}; let fecha;
for (const id in CONVERSA) $(id).addEventListener('click', () => {
  const [nome, ...f] = CONVERSA[id], n = vezes[id] = (vezes[id] ?? -1) + 1, b = $('balao'), r = $(id).getBoundingClientRect();
  b.innerHTML = '<small></small><span></span>'; b.children[0].textContent = nome; b.children[1].textContent = f[n % f.length];
  const x = Math.max(10, Math.min(innerWidth - b.offsetWidth - 10, r.left + r.width / 2 - b.offsetWidth / 2));
  b.style.left = x + 'px'; b.style.bottom = innerHeight - r.top + 8 + 'px'; b.classList.add('aqui');
  $(id).classList.remove('salta'); void b.offsetWidth; $(id).classList.add('salta');
  nota(tom({gs: -5, ga: 0, gb: 7, gn: 4}[id]), 0, .15); nota(tom({gs: -3, ga: 2, gb: 11, gn: 5}[id]), .1, .2);
  clearTimeout(fecha); fecha = setTimeout(() => b.classList.remove('aqui'), 3200);
});
document.querySelector('.ceu').addEventListener('click', e => {
  if (atual !== 'espera') return;
  const s = document.createElement('div'); s.className = 'estrela'; s.style.cssText = `left:${e.clientX - 45}px;top:${e.clientY}px`;
  body.insertBefore(s, body.children[1]); s.onanimationend = () => s.remove(); melodia([19, 24, 28], .05, .4);
});
// Segredo do Tomás: ficar 3 segundos com o dedo em Santa Luzia abre tudo antes da hora
let segredo; const templo = $('templo');
templo.addEventListener('pointerdown', () => { if (atual === 'espera') segredo = setTimeout(() => { melodia([0, 7, 12]); ir('carta'); }, 3000); });
for (const e of ['pointerup', 'pointerleave', 'pointercancel']) templo.addEventListener(e, () => clearTimeout(segredo));

let bx, by, vx, vy, rot, vivo = false, toques = 0, tj;
let recorde = 0; try { recorde = +localStorage.getItem('toques') || 0; } catch {}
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
let espera = 0;
function joga(t) {
  if (!vivo) return;
  const dt = Math.min((t - tj) / 1000, .04); tj = t;
  if (dt > 0) { vy += 1500 * dt; bx += vx * dt; by += vy * dt; rot += vx * dt * .8; }
  if (bx < 46) { bx = 46; vx = Math.abs(vx) * .8; } if (bx > innerWidth - 46) { bx = innerWidth - 46; vx = -Math.abs(vx) * .8; }
  if (by < 46) { by = 46; vy = Math.abs(vy) * .3; }
  poeBola();
  if (by > innerHeight - 70) {
    vivo = false; espera = performance.now() + 700; melodia([-5, -9], .12, .4);
    const novo = toques > recorde; if (novo) { recorde = toques; try { localStorage.setItem('toques', recorde); } catch {} }
    $('jogomsg').textContent = novo ? `Bola ao mar! ${toques} é o teu novo recorde.` : `Bola ao mar! Fizeste ${toques}. O recorde é ${recorde}.`;
    setTimeout(() => { if (!vivo && atual === 'jogo') { const n = toques; novoJogo(); $('toques').textContent = n; } }, 700);
    return;
  }
  requestAnimationFrame(joga);
}

// Filme: guardado em memória para não depender da rede no barco
let fita;
const carregarFilme = () => fetch('/filme.mp4').then(r => r.ok ? r.blob() : Promise.reject()).then(b => fita = URL.createObjectURL(b)).catch(() => {});
let visto = false;
function verFilme() {
  const v = $('video'); if (!v.src || (fita && !v.src.startsWith('blob'))) v.src = fita || '/filme.mp4';
  $('sala').hidden = false; v.currentTime = 0; v.play().catch(() => {});
}
function fecharFilme() {
  $('video').pause(); $('sala').hidden = true;
  if (document.fullscreenElement) document.exitFullscreen?.();
  if (atual === 'filme') { visto = true; $('ver2').textContent = 'Continuar'; $('saltar').textContent = 'Ver outra vez'; }
}
$('video').onended = fecharFilme; $('fechar').onclick = fecharFilme;
$('ver').onclick = $('rever').onclick = verFilme;
$('ver2').onclick = () => visto ? perguntar() : verFilme();
$('saltar').onclick = () => visto ? verFilme() : perguntar();
const perguntar = () => { ir('pergunta'); melodia([0, 7, 4], .3, 1.4); };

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
const desenho = () => { const p = document.createElement('div'); p.className = 'par'; p.append(gaivota('ga'), gaivota('gb')); return p; };
{ const im = new Image(); im.alt = 'A Maria e o Tomás'; im.draggable = false; im.onerror = () => im.replaceWith(desenho()); im.src = FOTO; $('premio').append(im); }
$('premio').insertAdjacentHTML('beforeend', '<strong>Prémio: o Tomás. Não se troca por Neymares.</strong>');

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
$('reclamar').onclick = () => ir('filme');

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
  ir('var'); [0, .5, 1, 1.5].forEach(t => nota(tom(-5), t, .2));
  setTimeout(() => { $('vart').textContent = 'Decisão confirmada. É mesmo sim!'; melodia([7, 12]); }, 2600);
  setTimeout(() => {
    ir('festa'); body.classList.add('juntos');
    melodia([0, 4, 7, 12, 7, 12, 16, 19, 24], .15, 1.3); festejar(9000);
  }, 4300);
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
$('abertura').textContent = ABERTURA;
let tracos = [], vez = 0, assinaturas = [];
function prepararAssinatura() {
  const c = $('assina'), [x, w, h] = preparar(c);
  tracos = []; const vazio = () => { const t = vez > 1; $('assinar').disabled = !t; $('assinar').textContent = t ? 'Saltar' : 'Assinar'; }; vazio();
  $('quem').textContent = ASSINAM[vez][1];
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
function escrever(x, txt, px, y, larg, alt) {
  let l = '';
  for (const p of txt.split(' ')) { if (x.measureText(l + p).width > larg && l) { x.fillText(l, px, y); y += alt; l = ''; } l += p + ' '; }
  x.fillText(l, px, y); return y + alt;
}
let ficheiro;
$('assinar').onclick = async () => {
  assinaturas[vez] = $('assinar').textContent === 'Saltar' ? [] : tracos;
  if (vez < ASSINAM.length - 1) { vez++; melodia([4, 9]); return prepararAssinatura(); }
  $('assinar').disabled = true;
  await Promise.all([document.fonts.load('60px Caprasimo'), document.fonts.load('600 34px Figtree')]).catch(() => {});
  let foto = new Image(); foto.src = FOTO; await foto.decode().catch(() => foto = null);
  const extra = foto ? 560 : 0, c = document.createElement('canvas'), x = c.getContext('2d');
  const quem = ASSINAM.map((a, i) => [...a.slice(0, 1), a[2], assinaturas[i]]).filter((a, i) => i < 2 || a[2].length);
  const corpo = () => {
    x.fillStyle = '#d8384f'; x.font = '78px Caprasimo'; x.fillText('Contrato de namoro', 96, 170 + extra);
    coracao(x, 940, 145 + extra, 38);
    x.fillStyle = '#3b1526'; x.font = '600 34px Figtree';
    let y = escrever(x, ABERTURA, 96, 240 + extra, 888, 46) + 28;
    x.font = '500 35px Figtree';
    CLAUSULAS.forEach((t, i) => { x.fillText(i + 1 + '.', 96, y); y = escrever(x, t, 150, y, 830, 46) + 20; });
    return y;
  };
  c.width = 1080; const y = corpo(); // primeira passagem só para medir
  c.height = y + Math.ceil(quem.length / 2) * 250 + 70;
  x.fillStyle = '#d8384f'; x.fillRect(0, 0, 1080, c.height);
  x.fillStyle = '#fff6ea'; x.beginPath(); x.roundRect ? x.roundRect(36, 36, 1008, c.height - 72, 40) : x.rect(36, 36, 1008, c.height - 72); x.fill();
  if (foto) { const q = 936 / 530, r = foto.width / foto.height, fw = r > q ? foto.height * q : foto.width, fh = fw / q; x.drawImage(foto, (foto.width - fw) / 2, (foto.height - fh) * .35, fw, fh, 72, 72, 936, 530); }
  corpo();
  quem.forEach(([nome, papel, ts], i) => {
    const px = 96 + (i % 2) * 464, base = y + 160 + (i >> 1) * 250, ps = ts.flat();
    const x0 = Math.min(...ps.map(p => p[0])), x1 = Math.max(...ps.map(p => p[0])), y0 = Math.min(...ps.map(p => p[1])), y1 = Math.max(...ps.map(p => p[1]));
    const e = Math.min(400 / (x1 - x0 || 1), 140 / (y1 - y0 || 1), 2.4);
    x.strokeStyle = '#27306b'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round';
    for (const t of ts) { x.beginPath(); t.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](px + 10 + (a - x0) * e, base - 12 - (y1 - b) * e)); x.stroke(); }
    x.strokeStyle = '#3b1526'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, base); x.lineTo(px + 424, base); x.stroke();
    x.fillStyle = '#3b1526'; x.font = '600 31px Figtree'; x.fillText(nome + (papel ? `, ${papel}` : ''), px, base + 44);
  });
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  ficheiro = new File([blob], 'contrato-de-namoro.jpg', {type: 'image/jpeg'});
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
body.addEventListener('scroll', () => { body.scrollTop = body.scrollLeft = 0; });
const ja = ensaio ? 0 : ler();
if (ja) { desde = ja; body.classList.add('juntos'); $('festa').querySelector('h1').textContent = 'Olá, namorada.'; $('festa').querySelector('p').textContent = 'Namoramos oficialmente há'; ir('festa'); }
else ir(ensaio || Date.now() >= ABRE ? 'carta' : 'espera');
tic(); carregarFilme();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
