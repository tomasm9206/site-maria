// O cartão da Carteira do iPhone (public/contrato.pkpass): um bilhete de barco da Maria para o Tomás.
// Um cartão tem de vir assinado com um certificado da Apple. Este é assinado pelo walletmcppass.com (2 grátis por dia).
// Uso: servir public/ em http://127.0.0.1:8124 e correr: CONTACTO=<o teu email> node cartao.js <pasta de trabalho>
// Sem CONTACTO só desenha as imagens e escreve o pedido, não envia nada.
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), vm = require('vm');
const sai = f => path.join(process.argv[2], f), SITIO = 'https://para-a-maria.vercel.app/';
const T = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/textos.js'), 'utf8') + ';({ABRE, ABERTURA, CLAUSULAS})');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({serviceWorkers: 'block'})).newPage();
  await p.goto(process.env.SITIO || 'http://127.0.0.1:8124/');
  const coracao = (w, h, alto, fundo) => p.evaluate(([w, h, alto, fundo]) => { // coração de Viana, ouro sobre esmalte vermelho, fundo transparente
    // em tão pequeno, a filigrana fina só suja: ficam os contornos, mais grossos, e as contas
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h;
    if (fundo) { const g = x.createRadialGradient(w / 2, h * .45, 0, w / 2, h / 2, w * .75); g.addColorStop(0, '#3a5bb0'); g.addColorStop(1, '#0d1a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    const [a, t, l, m] = VIANA.caixa, e = alto / m; x.save(); x.translate(w / 2, h / 2); x.scale(e, e); x.translate(-a - l / 2, -t - m / 2);
    const r = x.createLinearGradient(0, -260, 0, 190); r.addColorStop(0, '#f0506a'); r.addColorStop(1, '#b81b3c'); x.fillStyle = r;
    x.fill(new Path2D(VIANA.grossas[4])); x.fill(new Path2D(VIANA.grossas[0])); x.restore();
    x.save(); x.translate(w / 2, h / 2); x.scale(e, e); x.translate(-a - l / 2, -t - m / 2); x.lineCap = x.lineJoin = 'round';
    const o = x.createLinearGradient(0, -270, 0, 190); o.addColorStop(0, '#ffe08a'); o.addColorStop(.5, '#ffc53d'); o.addColorStop(1, '#f0a02a'); x.strokeStyle = x.fillStyle = o;
    const fora = VIANA.grossas.map((d, i) => [d, i]).filter(([d]) => d.length > 330).map(([d]) => d); x.lineWidth = 13; x.stroke(new Path2D(fora.join('')));
    x.beginPath(); for (let i = 6; i < VIANA.contas.length; i += 6) { const [q, y, k] = VIANA.contas.slice(i, i + 3), z = k * 1.7; if (k < 4 || k === 7) continue; x.moveTo(q + z, y); x.arc(q, y, z, 0, 7); } x.fill();
    x.restore(); return c.toDataURL('image/png').split(',')[1];
  }, [w, h, alto, fundo]);
  const logo = await coracao(120, 150, 138), logo27 = await coracao(74, 90, 88), icone = await coracao(174, 174, 146, true); await b.close();
  for (const [f, d] of Object.entries({logo, logo27, icone})) fs.writeFileSync(sai(f + '.png'), Buffer.from(d, 'base64'));
  const contador = SITIO + '?sim=' + (T.ABRE / 1000).toString(36);
  const pedido = {
    style: 'boardingPass', transit_type: 'Boat', organization_name: 'Contrato de namoro', description: 'Contrato de namoro da Maria e do Tomás', logo_text: 'Contrato de namoro',
    background_color: '#172b6b', foreground_color: '#fff6ea', label_color: '#f6c552',
    header_fields: [{key: 'desde', label: 'Desde', value: '1 jan 2027'}],
    primary_fields: [{key: 'maria', label: 'Passageira', value: 'MARIA'}, {key: 'tomas', label: 'Destino', value: 'TOMÁS'}],
    auxiliary_fields: [{key: 'hora', label: 'Embarque', value: '02:00'}, {key: 'cais', label: 'Cais', value: 'Viana do Castelo'}, {key: 'classe', label: 'Classe', value: 'Namorada'}],
    secondary_fields: [{key: 'lugar', label: 'Lugar', value: 'Ao lado do Tomás'}, {key: 'validade', label: 'Validade', value: 'Para sempre'}],
    back_fields: [
      {key: 'contrato', label: 'O contrato', value: T.ABERTURA},
      {key: 'clausulas', label: 'O que ficou combinado', value: T.CLAUSULAS.map((c, i) => `${i + 1}. ${c}`).join('\n')},
      {key: 'testemunhas', label: 'Testemunhas', value: 'Sandro e Ângela. Sandro diz que viu tudo. Ângela diz que não viu nada.'},
      {key: 'bagagem', label: 'Bagagem de mão', value: 'Um casaco para dois, batatas fritas para dois e o telemóvel carregado.'},
      {key: 'devolucoes', label: 'Trocas e devoluções', value: 'Não aceitamos.'},
      {key: 'contador', label: 'Há quanto tempo namoramos?', value: contador}
    ],
    barcode_message: contador, barcode_format: 'QR', barcode_alt_text: 'Há quanto tempo namoramos?',
    icon_png_b64: icone, logo_png_b64: logo, primary_logo_png_b64: logo27, generate_logo: false,
    // Perto do cais, a Carteira mostra o cartão no ecrã bloqueado (raio de cerca de 1 km)
    locations: [[41.6901, -8.8301], [41.693, -8.82]].map(([latitude, longitude]) => ({latitude, longitude, relevantText: 'Foi aqui que a Maria disse que sim.'})),
    // Sem data de embarque nem de validade: com uma data já passada, a Carteira esconde o cartão
    x402_ready: false
  };
  fs.writeFileSync(sai('pedido.json'), JSON.stringify(pedido, null, 1));
  if (!process.env.CONTACTO) return console.log('Só desenhei. Nada foi enviado.');
  const r = await fetch('https://walletmcppass.com/api/passes', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...pedido, contact_email: process.env.CONTACTO})}), j = await r.json();
  if (!r.ok) throw new Error(r.status + ' ' + JSON.stringify(j).slice(0, 900));
  fs.writeFileSync(sai('contrato.pkpass'), Buffer.from(await (await fetch(j.download_url)).arrayBuffer())); console.log('Cartão criado:', j.serial_number, j.pass_type_identifier);
})().catch(e => { console.error(e.message); process.exit(1); });
