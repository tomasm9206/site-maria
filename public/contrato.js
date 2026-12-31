// O contrato: uma imagem com moldura bordada, o céu dessa hora, as assinaturas e um QR para o contador
const SITIO = 'https://para-a-maria.vercel.app/';
const data = (ms, o) => new Intl.DateTimeFormat('pt-PT', {...FUSO, ...o}).format(ms);
const dia = ms => data(ms, {day: 'numeric', month: 'long', year: 'numeric'}), hora = ms => data(ms, {hour: '2-digit', minute: '2-digit'});

// Datas a festejar. O 67 é da casa.
function proximaFesta(t, agora = Date.now()) {
  const mais = (a, m) => { const d = new Date(t); d.setFullYear(d.getFullYear() + a); d.setMonth(d.getMonth() + m); return +d; }, D = 864e5;
  const l = [['67 horas', t + 67 * 36e5, 1], ['1 mês', mais(0, 1)], ['67 dias', t + 67 * D], ['100 dias', t + 100 * D], ['6 meses', mais(0, 6)], ['67 semanas', t + 67 * 7 * D], ['67 meses', mais(0, 67)]];
  for (let a = 1; a < 80; a++) l.push([a + (a > 1 ? ' anos' : ' ano'), mais(a, 0)]);
  const [nome, q, comHora] = l.filter(m => m[1] > agora).sort((a, b) => a[1] - b[1])[0];
  return `${nome} de namoro, a ${data(q, {day: 'numeric', month: 'long', ...(new Date(q).getFullYear() !== new Date(agora).getFullYear() && {year: 'numeric'})})}${comHora ? ' às ' + hora(q) : ''}`;
}

function coracao(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 1.5, cy, cx - s * .8, cy - s, cx, cy - s * .25); x.bezierCurveTo(cx + s * .8, cy - s, cx + s * 1.5, cy, cx, cy + s); x.fill();
}
function escrever(x, txt, px, y, larg, alt) {
  let l = '';
  for (const p of txt.split(' ')) { if (l && x.measureText(l + ' ' + p).width > larg) { x.fillText(l, px, y); y += alt; l = p; } else l = l ? l + ' ' + p : p; }
  x.fillText(l, px, y); return y + alt;
}
const imagem = async u => { const i = new Image(); i.src = u; try { await i.decode(); return i; } catch { return null; } };
function encaixar(x, im, px, py, w, h, foco, luz, zoom) { // recorta a imagem ao tamanho pedido; luz: clareia-a um pouco
  const iw = im.naturalWidth, ih = im.naturalHeight, q = w / h, r = iw / ih, fw = (r > q ? ih * q : iw) / zoom, fh = fw / q, lado = zoom > 1 ? .2 : .5;
  x.save(); x.beginPath(); x.roundRect ? x.roundRect(px, py, w, h, 18) : x.rect(px, py, w, h); x.clip();
  const por = () => x.drawImage(im, (iw - fw) * lado, (ih - fh) * foco, fw, fh, px, py, w, h);
  por(); if (luz) { x.globalCompositeOperation = 'screen'; x.globalAlpha = luz; por(); } x.restore();
}
function mapaDoCeu(x, cx, cy, R, ms) {
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#152457'); g.addColorStop(1, '#060b28'); x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const {marias} = desenharCeu(x, ms, {alt0: Math.PI / 2, az0: Math.PI, s: R / 2, cx, cy, linhas: .3, tam: 1.3}), ve = marias.every(Boolean);
  if (ve) {
    const [a, b, c] = marias; x.lineCap = 'round'; x.strokeStyle = '#f6c552'; x.lineWidth = 5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(b[0], b[1], 30, 0, 7); x.stroke();
  }
  x.restore();
  x.strokeStyle = '#d99a22'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R + 3, 0, 7); x.stroke();
  x.fillStyle = '#d99a22'; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; x.beginPath(); x.arc(cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14), 4, 0, 7); x.fill(); }
  x.fillStyle = '#fff'; x.font = '700 22px Figtree'; x.textAlign = 'center';
  for (const [l, dx, dy] of [['N', 0, -1], ['S', 0, 1], ['E', -1, 0], ['O', 1, 0]]) x.fillText(l, cx + dx * (R - 20), cy + dy * (R - 20) + 8);
  x.textAlign = 'left'; return ve;
}

async function desenharContrato({quando, assinaturas, primeira}) {
  await Promise.all(['60px Caprasimo', '500 34px Figtree', '700 34px Figtree'].map(f => document.fonts.load(f))).catch(() => {});
  const [foto, barra] = await Promise.all([imagem(FOTO), imagem('/barra.png')]);
  const W = 1140, M = 116, L = W - 2 * M, VERM = '#d3324b', TINTA = '#3b1526';
  const quem = ASSINAM.map((a, i) => [a[0], a[2], assinaturas[i] || []]).filter((a, i) => i < 2 || a[2].length);
  const qr = document.createElement('canvas');
  try { QrCreator.render({text: SITIO + '?sim=' + Math.round(quando / 1000).toString(36), radius: .3, ecLevel: 'M', fill: TINTA, background: null, size: 440}, qr); } catch {}

  const corpo = x => {
    let y = 128;
    desenharViana(x, W / 2, y + 115, 230); y += 230 + 98;
    x.textAlign = 'center'; x.fillStyle = VERM; x.font = '88px Caprasimo'; x.fillText('Contrato de namoro', W / 2, y); y += 66;
    x.fillStyle = TINTA; x.font = '500 34px Figtree'; y = escrever(x, ABERTURA, W / 2, y, L - 60, 48) + 6; x.textAlign = 'left';
    // a foto dos dois e, ao lado, a desta noite
    const fotos = [foto && [foto, .35, .4], primeira && [primeira, .4, 0]].filter(Boolean), fw = fotos.length > 1 ? (L - 28) / 2 : L;
    fotos.forEach(([im, foco, luz], i) => {
      const px = M + i * (fw + 28); encaixar(x, im, px, y, fw, 560, foco, luz, luz && primeira ? 1.25 : 1);
      x.save(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.setLineDash([16, 11]); x.lineCap = 'round'; x.beginPath(); x.roundRect ? x.roundRect(px + 14, y + 14, fw - 28, 532, 10) : x.rect(px + 14, y + 14, fw - 28, 532); x.stroke(); x.restore();
    });
    if (primeira) { x.fillStyle = TINTA; x.font = '700 28px Figtree'; x.textAlign = 'right'; x.fillText('A primeira foto de namorados', W - M, y + 604); x.textAlign = 'left'; y += 46; }
    y += fotos.length ? 560 + 84 : 50;
    CLAUSULAS.forEach((t, i) => {
      x.fillStyle = VERM; coracao(x, M + 28, y - 14, 33);
      x.fillStyle = '#fff'; x.font = '27px Caprasimo'; x.textAlign = 'center'; x.fillText(i + 1, M + 28, y - 5); x.textAlign = 'left';
      x.fillStyle = TINTA; x.font = '500 36px Figtree'; y = escrever(x, t, M + 84, y, L - 84, 48) + 26;
    });
    // o céu
    y += 4; const R = 205, tx = M + 2 * R + 62, larg = L - 2 * R - 62, ve = mapaDoCeu(x, M + R + 14, y + R, R, quando);
    x.fillStyle = VERM; x.font = '42px Caprasimo'; let q = escrever(x, 'O céu desta noite', tx, y + 62, larg, 48) + 6;
    x.fillStyle = TINTA; x.font = '500 30px Figtree'; q = escrever(x, `Viana do Castelo, ${dia(quando)}, ${hora(quando)}. Foi a esta hora que a Maria disse que sim.`, tx, q, larg, 41) + 12;
    if (ve) { x.fillStyle = '#a86a0c'; x.font = '700 30px Figtree'; escrever(x, 'A dourado, as Três Marias.', tx, q, larg, 41); }
    y += 2 * R + 40;
    // assinaturas
    quem.forEach(([nome, papel, ts], i) => {
      const px = M + (i % 2) * 474, base = y + 170 + (i >> 1) * 236, pt = ts.flat();
      const x0 = Math.min(...pt.map(p => p[0])), x1 = Math.max(...pt.map(p => p[0])), y0 = Math.min(...pt.map(p => p[1])), y1 = Math.max(...pt.map(p => p[1]));
      const e = Math.min(400 / (x1 - x0 || 1), 140 / (y1 - y0 || 1), 2.4);
      x.strokeStyle = '#27306b'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round';
      for (const t of ts) { x.beginPath(); t.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](px + 12 + (a - x0) * e, base - 14 - (y1 - b) * e)); x.stroke(); }
      x.strokeStyle = TINTA; x.lineWidth = 3; x.beginPath(); x.moveTo(px, base); x.lineTo(px + 434, base); x.stroke();
      x.fillStyle = TINTA; x.font = '700 31px Figtree'; x.fillText(nome + (papel ? `, ${papel}` : ''), px, base + 44);
    });
    y += Math.ceil(quem.length / 2) * 236 + 60;
    // contador
    if (qr.width) x.drawImage(qr, M, y, 220, 220);
    x.fillStyle = VERM; x.font = '40px Caprasimo'; q = escrever(x, 'Há quanto tempo namoramos?', M + 262, y + 56, L - 262, 46) + 4;
    x.fillStyle = TINTA; x.font = '500 30px Figtree'; q = escrever(x, 'Aponta a câmara ao quadrado e o contador responde.', M + 262, q, L - 262, 41) + 4;
    escrever(x, `A seguir: ${proximaFesta(quando, quando)}.`, M + 262, q, L - 262, 41);
    return y + 220;
  };
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = 1; const fim = corpo(x); // primeira passagem só para medir
  const n = Math.ceil((fim + 116 - 132) / 144), H = 132 + 144 * n, sobra = (H - fim - 116) / 2;
  c.width = W; c.height = H;
  x.fillStyle = '#fff6ea'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(140,95,60,.05)'; for (let i = 0; i < W; i += 6) x.fillRect(i, 0, 2, H); for (let i = 0; i < H; i += 6) x.fillRect(0, i, W, 2); // trama do linho
  if (barra) {
    const p = (a, b, w, h, dx, dy) => x.drawImage(barra, a, b, w, h, dx, dy, w, h), k = 66, F = 144, o = k + F;
    for (let i = 0; i < 7; i++) { p(k, 0, F, k, k + i * F, 0); p(k, o, F, k, k + i * F, H - k); }
    for (let i = 0; i < n; i++) { p(0, k, k, F, 0, k + i * F); p(o, k, k, F, W - k, k + i * F); }
    p(0, 0, k, k, 0, 0); p(o, 0, k, k, W - k, 0); p(0, o, k, k, 0, H - k); p(o, o, k, k, W - k, H - k);
  }
  x.translate(0, sobra); corpo(x);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
}
