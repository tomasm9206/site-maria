# site-maria

Site estático em `public/`, publicado na Vercel (https://para-a-maria.vercel.app). Os textos e as horas mudam-se no topo de `public/site.js`.

- `/` mostra a contagem e a 01-01-2027, às 02:00 de Portugal continental, pede o código.
- `/?ensaio` salta a contagem e pede o código. Não guarda a resposta.
- Ao mudar o filme, a foto ou os tipos de letra, muda também o número em `C` no topo de `public/sw.js`.
- A foto está cifrada em `foto.cifrada`; `decifrar.mjs` abre-a na publicação com a variável `FOTO_CHAVE`.
- `filme/` tem o código da animação (three.js) e da banda sonora. `tudo.sh` gera `filme.mp4` depois de `npm i` e de `npx esbuild film.js --bundle --outfile=b.js`. Precisa dos dois ficheiros `.woff2` de `public/`.
