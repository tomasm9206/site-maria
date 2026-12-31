"""Gera public/barra.png: moldura a ponto de cruz, como nos lenços dos namorados do Minho. Uso: python3 bordado.py"""
from PIL import Image, ImageDraw
CORES = {'v': (201, 38, 62), 'a': (43, 74, 155), 'g': (58, 125, 78), 'o': (232, 169, 44), 'r': (232, 106, 134)}
ESC = 4  # pontos desenhados em grande e reduzidos no fim
def ponto(d, x, y, t, cor):
    """Um ponto de cruz: dois traços, o de cima um pouco mais claro"""
    m = t * .14; esc = tuple(int(c * .82) for c in cor); w = max(1, round(t * .36))
    d.line((x + m, y + t - m, x + t - m, y + m), fill=esc + (255,), width=w)
    d.line((x + m, y + m, x + t - m, y + t - m), fill=cor + (255,), width=w)
def bordar(linhas, px):
    """linhas: lista de strings; px: tamanho final de cada ponto"""
    h, w = len(linhas), max(map(len, linhas)); t = px * ESC
    im = Image.new('RGBA', (w * t, h * t), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for j, l in enumerate(linhas):
        for i, c in enumerate(l):
            if c in CORES: ponto(d, i * t, j * t, t, CORES[c])
    return im.resize((w * px, h * px), Image.LANCZOS)
# Moldura 9 fatias: cantos de 11 pontos com coração, lados com 24 pontos que se repetem
FAIXA = [  # 24 x 11, repete-se na horizontal
    'a.a.a.a.a.a.a.a.a.a.a.a.',
    '.a.a.a.a.a.a.a.a.a.a.a.a',
    '........................',
    '..vv.vv..........r......',
    '.vvvvvvv...g....rrr...g.',
    '.vvvvvvv....g..rrorr.g..',
    '..vvvvv......g..rrr.g...',
    '...vvv........gg.r.g....',
    '....v...........ggg.....',
    '........................',
    'v.v.v.v.v.v.v.v.v.v.v.v.',
]
CANTO = [
    'a.a.a.a.a.a',
    '.a.a.a.a.a.',
    'a..........',
    '.a..o...o..',
    'a..ooo.ooo.',
    '.a.ooooooo.',
    'a...ooooo..',
    '.a...ooo...',
    'a.....o....',
    '.a.........',
    'a.........v',
]
def rodar(m): return [''.join(l[i] for l in reversed(m)) for i in range(len(m[0]))]
def moldura(px):
    n = len(CANTO); k = len(FAIXA[0]); T = (2 * n + k)
    g = [['.'] * T for _ in range(T)]
    def cola(m, x, y):
        for j, l in enumerate(m):
            for i, c in enumerate(l): g[y + j][x + i] = c
    c1 = CANTO; c2 = [l[::-1] for l in CANTO]
    cola(c1, 0, 0); cola(c2, n + k, 0); cola(c1[::-1], 0, n + k); cola(c2[::-1], n + k, n + k)
    # os corações dos cantos ficam sempre de pé
    for (x, y) in ((0, n + k), (n + k, n + k)):
        cor = [l[2:10] for l in CANTO[3:9]]
        for j in range(3, 9):
            for i in range(2, 10): g[y + n - 1 - j][x + (i if x == 0 else n - 1 - i)] = '.'
        for j, l in enumerate(cor):
            for i, c in enumerate(l): g[y + 2 + j][x + (2 if x == 0 else 1) + i] = c
    cola(FAIXA, n, 0)
    baixo = [FAIXA[10], FAIXA[9]] + [l for l in FAIXA[3:9]] + [FAIXA[2], FAIXA[1], FAIXA[0]]
    cola(baixo, n, n + k)
    lado = rodar(rodar(rodar(FAIXA)))
    # nos lados, a faixa roda; em baixo mantém-se de pé
    cola([l for l in lado], 0, n); cola([l[::-1] for l in lado], n + k, n)
    return bordar([''.join(l) for l in g], px), n * px, k * px
im, canto, faixa = moldura(6)
im.quantize(64, method=Image.Quantize.FASTOCTREE).save('../public/barra.png', optimize=True)
print('barra', im.size, 'canto', canto, 'faixa', faixa)
