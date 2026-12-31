// Gera public/partilha.jpg e public/icone.png a partir do próprio site.
// Uso: servir public/ em http://127.0.0.1:8124 e correr: node imagens.js (precisa do Playwright)
const {chromium} = require('playwright'), path = require('path'), sai = f => path.join(__dirname, '../public', f);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 1200, height: 630}, serviceWorkers: 'block'}), p = await c.newPage();
  await p.clock.install({time: new Date('2027-01-01T02:00:00Z')});
  await p.goto('http://127.0.0.1:8124/'); await p.clock.runFor(1500); await p.waitForTimeout(500);
  await p.evaluate(() => {
    document.querySelector('main').remove(); document.getElementById('aviso').remove(); document.getElementById('som').remove();
    acender(12); body.classList.add('juntos'); body.style.setProperty('--chao', '230px');
    body.insertAdjacentHTML('beforeend', `<div style="position:absolute;inset:26px 0 auto;display:flex;flex-direction:column;align-items:center;gap:10px"><div class="viana" style="height:235px">${filigrana()}</div><h1 style="font-size:104px">Para a Maria</h1></div>`);
  });
  await p.clock.runFor(4000); await p.waitForTimeout(900); await p.screenshot({path: sai('partilha.jpg'), type: 'jpeg', quality: 90});
  await p.setViewportSize({width: 180, height: 180});
  await p.evaluate(() => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512;
    const g = x.createRadialGradient(256, 230, 20, 256, 256, 380); g.addColorStop(0, '#2b4584'); g.addColorStop(1, '#070d2b'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const ms = Date.UTC(2027, 0, 1, 2), v = vista(ms); desenharCeu(x, ms, {alt0: v.alt0, az0: v.az0, s: 620, cx: 256, cy: 250, linhas: 0, tam: 1.5});
    const [a, t, w, h] = VIANA.caixa, e = 440 / h; x.save(); x.translate(256, 262); x.scale(e, e); x.translate(-a - w / 2, -t - h / 2);
    x.shadowColor = '#ffd36b'; x.shadowBlur = 46; const r = x.createLinearGradient(0, -260, 0, 190); r.addColorStop(0, '#f0506a'); r.addColorStop(1, '#a81736'); x.fillStyle = r;
    x.fill(new Path2D(VIANA.grossas[4])); x.fill(new Path2D(VIANA.grossas[0])); x.restore();
    const o = x.createLinearGradient(0, 40, 0, 480); o.addColorStop(0, '#ffe59a'); o.addColorStop(.5, '#ffc944'); o.addColorStop(1, '#eea32c');
    desenharViana(x, 256, 262, 440, o); body.innerHTML = ''; c.style.cssText = 'position:fixed;inset:0;width:180px;height:180px;z-index:99'; body.append(c);
  });
  await p.waitForTimeout(200); await p.screenshot({path: sai('icone.png')}); await b.close();
})();
