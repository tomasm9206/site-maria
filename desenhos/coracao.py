"""Gera o coração de Viana em filigrana: linhas grossas, voltas finas e contas. Imprime public/coracao.js."""
import math, json, sys
from shapely.geometry import Polygon, LineString, Point
from shapely import affinity
def base(n=240):
    p = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = 16.5 * math.sin(t) ** 3; y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        p.append((x, y))
    return p
torce = lambda p: [(x + (.024 * y * y if y > 0 else 0), y * (1.06 if y > 0 else 1)) for x, y in p]
cor = Polygon(torce(base())).buffer(0)
flama = Polygon([(x * .46, -y * .62 - 15.2) for x, y in base()]).buffer(0)
flama = affinity.translate(flama, 0, 1.4).difference(cor.buffer(.55))
flama = max(flama.geoms, key=lambda q: q.area) if hasattr(flama, 'geoms') else flama
suave = lambda g, k: g.buffer(k, join_style=1)
def maior(g): return max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g
def caminho(poly, tol=.05):
    pts = list(poly.simplify(tol).exterior.coords)[:-1]; n = len(pts)
    m = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    f = lambda p: f'{p[0]*10:.0f} {p[1]*10:.0f}'
    d = 'M' + f(m(pts[-1], pts[0]))
    for i in range(n): d += 'Q' + f(pts[i]) + ' ' + f(m(pts[i], pts[(i + 1) % n]))
    return d + 'Z'
def espiral(cx, cy, r, ang, s):
    """Volta de filigrana: semicírculos cada vez mais pequenos"""
    ux, uy = math.cos(ang), math.sin(ang); x, y = cx - ux * r, cy - uy * r; d = f'M{x*10:.0f} {y*10:.0f}'; sinal = 1; q = r
    for k in range(5):
        x += ux * 2 * q * sinal; y += uy * 2 * q * sinal; d += f'A{q*10:.0f} {q*10:.0f} 0 0 {1 if s>0 else 0} {x*10:.0f} {y*10:.0f}'
        sinal = -sinal; q *= .72
    return d
def anel(poly, passo, r, fase=0):
    l = LineString(poly.exterior.coords); n = round(l.length / passo); o = []
    for i in range(n):
        a = l.interpolate((i + fase) / n, normalized=True); b = l.interpolate(((i + fase) / n + .004) % 1, normalized=True)
        o.append(espiral(a.x, a.y, r, math.atan2(b.y - a.y, b.x - a.x) + (.5 if i % 2 else -.5), 1 if i % 2 else -1))
    return o
def contas(poly, passo, r):
    l = LineString(poly.exterior.coords); n = round(l.length / passo)
    return [(p.x, p.y, r) for p in (l.interpolate(i / n, normalized=True) for i in range(n))]
grossas, finas, bolas = [], [], []
fora = maior(cor.union(flama.buffer(.1)))
for g, ks in ((cor, (0, -.95, -5.0, -5.8)), (flama, (0, -.75))):
    for k in ks: grossas.append(caminho(maior(suave(g, k))))
finas += anel(maior(suave(cor, -2.95)), 3.75, 1.72)
dentro = maior(suave(cor, -5.8)); X0, Y0, X1, Y1 = dentro.bounds
for px, py, r, a, q in ((-6.6, -4.3, 2.35, .6, 1), (6.9, -4.3, 2.35, 2.55, -1), (-4.5, .9, 1.45, 1.2, -1), (5.3, .9, 1.45, 1.9, 1), (2.9, 9.0, 1.7, 1.2, 1), (-1.2, 6.6, 1.3, .5, -1), (5.2, 5.6, 1.2, 2.4, 1)):
    if dentro.contains(Point(px, py).buffer(r * .8)): finas.append(espiral(px, py, r, a, q))
    else: print('fora', px, py, file=sys.stderr)
finas += anel(maior(suave(flama, -2.35)), 2.75, 1.22)
bolas += [c for c in contas(maior(suave(cor, .75)), 1.35, .5) if not flama.buffer(.6).contains(Point(c[0], c[1]))]
bolas += [c for c in contas(maior(suave(flama, .65)), 1.25, .44) if not cor.buffer(.6).contains(Point(c[0], c[1]))]
limpas = []
for c in bolas:
    if all(math.hypot(c[0] - o[0], c[1] - o[1]) > (c[2] + o[2]) * .95 for o in limpas): limpas.append(c)
bolas = limpas
# flor ao centro
cx, cy = .45, 2.3
for i in range(8):
    a = i * math.pi / 4; q = 1.62; px, py = cx + math.cos(a) * q, cy + math.sin(a) * q
    e = affinity.rotate(affinity.scale(Point(px, py).buffer(1), 1.12, .56), math.degrees(a), origin=(px, py)); grossas.append(caminho(e, .08))
bolas += [(cx, cy, .7)] + [(cx + math.cos(i * math.pi / 4 + .39) * 2.75, cy + math.sin(i * math.pi / 4 + .39) * 2.75, .28) for i in range(8)]
bolas.append((0, -26.6 if False else flama.bounds[1] - 1.5, .8))
b = lambda: [round(v * 10) for c in bolas for v in c]
x0 = min(c[0] - c[2] for c in bolas); x1 = max(c[0] + c[2] for c in bolas); y0 = min(c[1] - c[2] for c in bolas); y1 = max(c[1] + c[2] for c in bolas)
vb = [math.floor(x0 * 10) - 6, math.floor(y0 * 10) - 6, math.ceil((x1 - x0) * 10) + 12, math.ceil((y1 - y0) * 10) + 12]
js = '// Gerado por desenhos/coracao.py: coração de Viana em filigrana\nconst VIANA=' + json.dumps(dict(caixa=vb, grossas=grossas, finas=finas, contas=b()), separators=(',', ':')) + ';'
print(js); print(len(js), 'bytes', len(grossas), len(finas), len(bolas), vb, file=sys.stderr)
