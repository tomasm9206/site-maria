# site-maria

Site estático em `public/`, publicado na Vercel (https://para-a-maria.vercel.app).

- Os textos e as horas mudam-se em `public/textos.js`.
- **Em cada publicação, muda o número em `C` no topo de `public/sw.js`.** Sem isso, quem já abriu o site continua a ver a versão guardada no telemóvel. Se mudares o filme, a foto ou o cartaz, dá-lhes também outro nome.
- `/` mostra a contagem e a 01-01-2027, às 02:00 de Portugal continental, pede o código. Segurar o dedo 3 segundos em cima de Santa Luzia pede-o antes da hora.
- `/?ensaio` salta a contagem e pede o código. Não guarda nada.
- `/?sim=…` é o endereço do QR do contrato: abre o contador de namoro, com a data do “sim” lá dentro. Depois do “sim”, o site fica também com este endereço.
- `lembrar.txt` serve para o servidor pôr um biscoito no telemóvel de quem disse que sim. O Safari apaga o que um site guarda ao fim de 7 dias de uso sem lhe tocar, mas os biscoitos postos pelo servidor não entram nessa limpeza.
- A foto está cifrada em `foto.cifrada`; `decifrar.mjs` abre-a na publicação com a variável `FOTO_CHAVE`.

## Ficheiros de `public/`

- `contrato.pkpass`: o cartão para a Carteira do iPhone. É igual para toda a gente, por isso não leva as assinaturas nem a foto. Vem sempre da rede. Para mudar os textos dele, muda `desenhos/cartao.js` e gera outro.
- `mundo.js` e `mundo.css`: céu, barco, gaivotas, fogo de artifício e sons.
- `cenas.js` e `cenas.css`: as páginas, por ordem.
- `contrato.js`: desenha o contrato assinado numa imagem.
- `ceu.js`: as estrelas verdadeiras de Viana do Castelo, a qualquer hora. `coracao.js`: o coração de Viana. `qr.js`: o QR.
- `site.js` e `estilo.css`: versão antiga. Só servem telemóveis que ainda a tenham guardada.

## Como se geraram os desenhos

`desenhos/` tem os programas e as licenças. `ceu.py` usa os dados do d3-celestial (`npm pack d3-celestial`), `coracao.py` faz o coração, `bordado.py` faz `barra.png` e `imagens.js` faz `partilha.jpg` e `icone.png`. `cartao.js` faz `contrato.pkpass`, que tem de ser assinado com um certificado da Apple: quem o assina é o walletmcppass.com, com 2 cartões grátis por dia.

`filme/` tem o código da animação (three.js) e da banda sonora. `tudo.sh` gera `filme.mp4` depois de `npm i` e de `npx esbuild film.js --bundle --outfile=b.js`. Precisa dos tipos de letra `caprasimo.woff2` e `figtree.woff2` de `public/`.

Tipos de letra: Caprasimo, Figtree e La Belle Aurore, com licença SIL Open Font License.
