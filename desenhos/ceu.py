"""Gera public/ceu.js: estrelas e linhas verdadeiras (dados do d3-celestial), já na posição de 2027.
Uso: python3 ceu.py <pasta data do pacote d3-celestial>"""
import json, sys
import astropy.units as u
from astropy.coordinates import SkyCoord, PrecessedGeocentric
from astropy.time import Time
D = sys.argv[1]
EPOCA = PrecessedGeocentric(equinox=Time('J2027.0'), obstime=Time('J2027.0'))
def hoje(ra, dec):
    c = SkyCoord(ra * u.deg, dec * u.deg).transform_to(EPOCA)
    return c.ra.deg % 360, c.dec.deg
LIM = 4.6
E = []
for f in json.load(open(f'{D}/stars.6.json'))['features']:
    m = f['properties']['mag']; ra, dec = f['geometry']['coordinates']
    if m > LIM or dec < -48: continue
    bv = float(f['properties'].get('bv') or 0)
    E.append((ra, dec, m, 0 if bv < .15 else 1 if bv < .75 else 2 if bv < 1.25 else 3))
E.sort(key=lambda e: e[2])
ra, dec = hoje([e[0] for e in E], [e[1] for e in E])
estrelas = [n for (a, d, e) in zip(ra, dec, E) for n in (round(a * 20), round(d * 20), round((e[2] + 2) * 10), e[3])]
QUAIS = 'Ori Gem CMa CMi Tau Aur Leo Cnc UMa UMi Cas Cep Per And Ari Lep Vir Boo Dra Crv Lyn Tri Peg Psc Cet Eri Hya'.split()
linhas = []
for f in json.load(open(f'{D}/constellations.lines.json'))['features']:
    if f['id'] not in QUAIS: continue
    for l in f['geometry']['coordinates']:
        a, d = hoje([p[0] for p in l], [p[1] for p in l])
        linhas.append([n for p in zip(a, d) for n in (round(p[0] * 20), round(p[1] * 20))])
j = lambda x: json.dumps(x, separators=(',', ':'))
print('// Gerado por desenhos/ceu.py. Dados: d3-celestial, (c) 2015 Olaf Frohn, licença BSD-3 (desenhos/LICENCA-d3-celestial.txt)')
print('// ESTRELAS: ascensão reta x20, declinação x20, (magnitude + 2) x10, cor. Posições de 2027.')
print(open(__file__.replace('ceu.py','ceu-base.js')).read(),end='')
print(f'const ESTRELAS={j(estrelas)};\nconst LINHAS={j(linhas)};')
print(len(E), 'estrelas', len(linhas), 'linhas', file=sys.stderr)
