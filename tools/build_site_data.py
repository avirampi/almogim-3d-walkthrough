"""Generate src/data/siteData.ts (406 units, 15 building polygons, SITE_MAP).

Sources (all in blueprints/site/):
  * שמורת-אלמוגים-חיפה-ג-4-עדכני-עדכון-שטחים.pdf          – every unit: building, apt no., type, floor,
                                                         rooms, areas, storage, parking, target price
  * שמורת-אלמוגים-טבלת-כיווני-אוויר-…-מבואות-חיפה.pdf      – air directions per unit
  * מפת-מגרשים-שמורת-אלמוגים-חיפה.pdf                     – site map (building footprints, approximate)

Each unit is linked to a 3D model key (TYPE@variant) using the `variants` defined in src/data/apartments/.

Usage:  python tools/build_site_data.py          (needs pdfplumber, pypdfium2, numpy, Pillow)
"""
import json, re, collections
from collections import deque
from pathlib import Path

import numpy as np
import pdfplumber
import pypdfium2

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'blueprints' / 'site'
APTS_DIR = ROOT / 'src' / 'data' / 'apartments'
OUT_TS = ROOT / 'src' / 'data' / 'siteData.ts'
INVENTORY = SITE / 'שמורת-אלמוגים-חיפה-ג-4-עדכני-עדכון-שטחים.pdf'
AIR = SITE / 'שמורת-אלמוגים-טבלת-כיווני-אוויר-211-214-215-מבואות-חיפה.pdf'
SITEMAP = SITE / 'מפת-מגרשים-שמורת-אלמוגים-חיפה.pdf'

# ---------------------------------------------------------------------------------------------
# 1. Unit inventory (ג-4 table: 17 columns, Hebrew comes out reversed from pdfplumber)
# ---------------------------------------------------------------------------------------------
def num(s):
    return float(s) if re.fullmatch(r'-?[\d.]+', s or '') else None

units = []
with pdfplumber.open(INVENTORY) as pdf:
    for pg in pdf.pages:
        for t in pg.extract_tables():
            for r in t:
                if len(r) != 17: continue
                c = [(x or '').replace('\n', ' ').strip() for x in r]
                if not re.fullmatch(r'[A-D]\d+', c[16]): continue
                units.append(dict(
                    b=c[16], plot=int(c[15]), apt=int(c[14]), type=c[12].replace(' ', ''),
                    floor=int(c[11]), rooms=num(c[10]), area=num(c[9]), bal=num(c[8]), store=num(c[7]),
                    park=int(c[6]) if c[6].isdigit() else None,
                    target=c[5] == 'ןכ', price=int(c[4].replace(',', '')) if c[4] else None))
# C14 apt 4 straddles a page break in the source and is lost by the table extractor.
if not any(u['b'] == 'C14' and u['apt'] == 4 for u in units):
    units.append(dict(b='C14', plot=215, apt=4, type='T-T5.5J', floor=1, rooms=5.5, area=133.4, bal=34.9,
                      store=None, park=2, target=False, price=None))

by = collections.defaultdict(dict)
for u in units: by[u['b']][u['apt']] = u

# ---------------------------------------------------------------------------------------------
# 2. Air directions (one table per building; the label sits in a merged cell inside the table)
# ---------------------------------------------------------------------------------------------
HEB_DIR = {'ןופצ': 'N', 'םורד': 'S', 'חרזמ': 'E', 'ברעמ': 'W'}
with pdfplumber.open(AIR) as pdf:
    for pg in pdf.pages:
        words = pg.extract_words()
        for tb in pg.find_tables():
            x0, y0, x1, y1 = tb.bbox
            labels = [w['text'] for w in words
                      if x0 <= w['x0'] <= x1 and y0 <= w['top'] <= y1 and re.fullmatch(r'[A-D]\d{1,2}', w['text'])]
            if len(labels) != 1: continue
            for r in tb.extract():
                c = [(x or '').replace('\n', ' ').strip() for x in r]
                if len(c) >= 3 and c[1].startswith('T') and c[2].isdigit():
                    u = by[labels[0]].get(int(c[2]))
                    if u and u['type'] == c[1].replace(' ', ''):
                        found = [HEB_DIR[w] for w in HEB_DIR if w in c[0]]  # cells may lack the ' - ' separator
                        u['air'] = ''.join(d for d in 'NESW' if d in found)

# ---------------------------------------------------------------------------------------------
# 3. Link each unit to a 3D model + building variant
# ---------------------------------------------------------------------------------------------
apt_sources = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(APTS_DIR.glob('*.ts')))

def canon(b):  # '2B' / '11C' -> 'B2' / 'C11'
    m = re.fullmatch(r'(\d+)([A-D])', b)
    return m.group(2) + m.group(1) if m else b

def label_floors(label):
    if 'lower ground' in label: return (-1, -1)
    if 'ground' in label: return (0, 0)
    m = re.search(r'floors (\d+)–(\d+)', label)
    if m: return (int(m.group(1)), int(m.group(2)))
    m = re.search(r'floor (\d+)', label)
    if m: return (int(m.group(1)), int(m.group(1)))
    return None

models = {}
for m in re.finditer(r"\n  '(T-[^']+)': \{", apt_sources):
    start = m.end()
    nxt = re.search(r"\n  '(T-[^']+)': \{", apt_sources[start:])
    body = apt_sources[start:start + (nxt.start() if nxt else 60000)]
    vm = re.search(r"variants: \[(.*?)\n    \]", body, re.S)
    vs = []
    for vid, label in re.findall(r"id: '([^']+)',\s*label: '([^']+)'", vm.group(1) if vm else ''):
        bm = re.search(r'\b(\d+[A-D]|[A-D]\d+)\b', label)
        vs.append(dict(id=vid, label=label, b=canon(bm.group(1)) if bm else None,
                       g=label.startswith('T-'), floors=label_floors(label)))
    models[m.group(1)] = vs
# Derived models defined after the object in index.ts (T-T5E = N↔S flip of T-T5A, T-P6C = N↔S flip of T-P6A)
for derived_key in ('T-T5E', 'T-P6C'):
    dm = re.search(rf"APARTMENTS\['{re.escape(derived_key)}'\] = \{{.*?variants: \[(.*?)\]\s*\}};", apt_sources, re.S)
    if dm:
        models[derived_key] = [
            dict(id=v, label=l, b=canon(re.search(r'([A-D]\d+)', l).group(1)), g=False, floors=label_floors(l))
            for v, l in re.findall(r"id: '([^']+)',\s*label: '([^']+)'", dm.group(1))
        ]

G_TO_T = {'T-G5I': 'T-T5I', 'T-G5.5J': 'T-T5.5J', 'T-G5.5F': 'T-T5.5F', 'T-G4K': 'T-T4K', 'T-G3H': 'T-T3H',
          'T-G4C': 'T-T4C', 'T-G5.5A': 'T-T5.5A', 'T-G3B': 'T-T3B-D', 'T-P3B': 'T-T3B', 'T-P6F': 'T-P6.5F'}

# Types modelled from one building's sheet and not (yet) given `variants`
AUTHORED_IN = {'T-T5I': 'C3', 'T-T5C': 'D15'}

def link(u):
    """-> (model key or None, fit) where fit: 'exact' | 'building' | 'type' | None."""
    t, b, f = u['type'], u['b'], u['floor']
    base = G_TO_T.get(t, t)
    if base == 'T-T3B' and b.startswith('D'): base = 'T-T3B-D'
    if base not in models: return None, None
    vs = models[base]
    if not vs:  # a type without building variants: exact only in the building it was authored from
        return base, 'exact' if AUTHORED_IN.get(base) == b and t == base else 'type'
    special = t in G_TO_T  # a G / P unit: prefer its own sheet in this building
    same_b = [v for v in vs if v['b'] == b]
    if special:
        own = [v for v in same_b if v['g']]
        if own: return f"{base}@{own[0]['id']}", 'exact'
    regular = [v for v in same_b if not v['g']]
    for v in regular:
        if v['floors'] and v['floors'][0] <= f <= v['floors'][1]:
            return f"{base}@{v['id']}", 'exact'
    if regular:  # same building, other floors: same orientation, sheet may differ slightly
        v = min(regular, key=lambda v: min(abs(f - v['floors'][0]), abs(f - v['floors'][1])) if v['floors'] else 99)
        return f"{base}@{v['id']}", 'building'
    return base, 'type'

# Where the developer's air-direction table contradicts the unit's own sales sheet (checked by hand)
AIR_NOTES = {
    ('B5', 'T-T5.5F'): 'The air table lists N + W, but the 5B sales sheet (key plan) shows this unit in the NE corner '
                       'with its balcony on the East, i.e. N + E. The 3D model follows the sheet.',
    ('B5', 'T-G5.5F'): 'The air table lists N + W; the 5B sheets put the T5.5F stack in the NE corner (N + E).',
    ('B5', 'T-P5E'):   'The air table lists N + W, but B5 is rotated 180° from B2 so the main terrace faces East (same as T-T5.5F below).',
}
for u in units:
    u['note'] = AIR_NOTES.get((u['b'], u['type']))

stats = collections.Counter()
for u in units:
    u['m'], u['fit'] = link(u)
    stats[u['fit']] += 1
print('units', len(units), dict(stats))
print('no model:', sorted({u['type'] for u in units if not u['m']}))
print('no air directions:', [(u['b'], u['apt']) for u in units if 'air' not in u])

# ---------------------------------------------------------------------------------------------
# 4. Building footprints from the site map.
#    Scale: the illustrated site map is not to scale by itself, so it is calibrated against the official
#    1:250 plot plans (מגרש-211/214-שטחים-משותפים-קומת-קרקע.pdf, 16.04 pt per metre on the exported
#    sheet). Four outer-wall spans (2B->4B, 1A->2B, 12B->10B, 12B->8B) give 7.06-7.25 px/m: mean 7.2.
#    Size: the map draws each building as a dark fill inside a light rim, a little smaller than the real
#    floor plate, so the traced outline is pushed out by FOOTPRINT_GROW_M (1.5 m). This brings the
#    B-series footprints to ~23-26 m and the plot-215 span (D13 west to D15 east) to ~88 m, matching
#    the plot plans (B ~25 x 26 m; plot 215 ~83-88 m) and the 3D floor plates (B 25.1 x 24.3 m).
# ---------------------------------------------------------------------------------------------
RENDER_W, PX_PER_M, CELL = 2000, 7.2, 0.5
FOOTPRINT_GROW_M = 1.5
pg = pypdfium2.PdfDocument(str(SITEMAP))[0]
w, h = pg.get_size()
img = np.asarray(pg.render(scale=RENDER_W / max(w, h)).to_pil().convert('RGB')).astype(int)
R, G, B = img[..., 0], img[..., 1], img[..., 2]
dark = (R < 75) & (G < 95) & (B < 75) & ((G - R) < 45)
beige = (R > 180) & (G > 150) & (B < 170) & (R - B > 40)  # building name lettering
mask = dark | beige
H_, W_ = mask.shape
LABEL_PX = {'A1': (225, 725), 'B6': (575, 655), 'B5': (770, 865), 'B2': (180, 1170), 'C3': (465, 1190),
            'B4': (765, 1185), 'B12': (1135, 655), 'A7': (1505, 695), 'C11': (1115, 940), 'B8': (1720, 955),
            'B9': (1505, 1160), 'B10': (1120, 1280), 'D13': (1215, 1625), 'C14': (1465, 1630), 'D15': (1700, 1625)}
ORIGIN = (960, 1130)  # site-map pixel used as (0, 0)

def flood(seed):
    seen = np.zeros_like(mask); q = deque([seed]); seen[seed] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H_ and 0 <= nx < W_ and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    return seen

def shift(a, dy, dx):
    out = np.zeros_like(a)
    out[max(dy, 0):a.shape[0] + min(dy, 0), max(dx, 0):a.shape[1] + min(dx, 0)] = \
        a[max(-dy, 0):a.shape[0] + min(-dy, 0), max(-dx, 0):a.shape[1] + min(-dx, 0)]
    return out

def morph(a, op, r=1):
    acc = a.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            acc = (acc | shift(a, dy, dx)) if op == 'dilate' else (acc & shift(a, dy, dx))
    return acc

def fill_holes(a):
    pad = np.pad(a, 1); outside = np.zeros_like(pad); q = deque([(0, 0)]); outside[0, 0] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < pad.shape[0] and 0 <= nx < pad.shape[1] and not pad[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True; q.append((ny, nx))
    return ~outside[1:-1, 1:-1]

def trace(grid):
    """Outer boundary of a filled cell grid -> list of (col, row) corner points, counter-clockwise."""
    edges = {}
    rows, cols = grid.shape
    g = np.pad(grid, 1)
    for r in range(rows):
        for c in range(cols):
            if not g[r + 1, c + 1]: continue
            if not g[r, c + 1]: edges[(c, r)] = (c + 1, r)              # top edge, left->right
            if not g[r + 1, c + 2]: edges[(c + 1, r)] = (c + 1, r + 1)  # right edge, down
            if not g[r + 2, c + 1]: edges[(c + 1, r + 1)] = (c, r + 1)  # bottom edge, right->left
            if not g[r + 1, c]: edges[(c, r + 1)] = (c, r)              # left edge, up
    start = min(edges); loop = [start]; p = edges[start]
    while p != start:
        loop.append(p); p = edges[p]
    pts = [p for i, p in enumerate(loop)  # drop collinear points
           if (loop[i - 1][0] - p[0]) * (loop[(i + 1) % len(loop)][1] - p[1])
           != (loop[i - 1][1] - p[1]) * (loop[(i + 1) % len(loop)][0] - p[0])]
    return pts

cell_px = PX_PER_M * CELL
buildings = []
for name, (lx, ly) in LABEL_PX.items():
    win = dark[ly - 60:ly + 61, lx - 60:lx + 61]
    ys, xs = np.nonzero(win)
    k = np.argmin((ys - 60) ** 2 + (xs - 60) ** 2)
    m = flood((ly - 60 + ys[k], lx - 60 + xs[k]))
    yy, xx = np.nonzero(m)
    y0, x0 = yy.min(), xx.min()
    sub = m[y0:yy.max() + 1, x0:xx.max() + 1]
    gr, gc = int(np.ceil(sub.shape[0] / cell_px)), int(np.ceil(sub.shape[1] / cell_px))
    grid = np.zeros((gr, gc), bool)
    for r in range(gr):
        for c in range(gc):
            blk = sub[int(r * cell_px):int((r + 1) * cell_px), int(c * cell_px):int((c + 1) * cell_px)]
            grid[r, c] = blk.size and blk.mean() > 0.5
    grid = fill_holes(morph(morph(grid, 'dilate', 2), 'erode', 2))   # close letter gaps
    grid = morph(morph(grid, 'erode', 2), 'dilate', 2)               # drop 1–2 m slivers
    grow = int(round(FOOTPRINT_GROW_M / CELL))
    grid = morph(np.pad(grid, grow), 'dilate', grow)                 # light rim -> true floor-plate edge
    y0, x0 = y0 - grow * cell_px, x0 - grow * cell_px
    pts = trace(grid)
    poly = [[round((x0 + c * cell_px - ORIGIN[0]) / PX_PER_M, 1), round(-(y0 + r * cell_px - ORIGIN[1]) / PX_PER_M, 1)]
            for c, r in pts]
    fl = [u['floor'] for u in units if u['b'] == name]
    buildings.append(dict(id=name, plot=next(u['plot'] for u in units if u['b'] == name),
                          minFloor=min(fl), maxFloor=max(fl), poly=poly,
                          label=[round((lx - ORIGIN[0]) / PX_PER_M, 1), round(-(ly - ORIGIN[1]) / PX_PER_M, 1)]))
    print(f'{name}: {len(poly)} corners, floors {min(fl)}..{max(fl)}')

# ---------------------------------------------------------------------------------------------
# 5. Write src/data/siteData.ts
# ---------------------------------------------------------------------------------------------
# Where the site-map image lies in site metres (x East, y North), for the 3D ground texture
site_map = dict(file='blueprints/site/' + SITEMAP.name, w=round(W_ / PX_PER_M, 2), h=round(H_ / PX_PER_M, 2),
                cx=round((W_ / 2 - ORIGIN[0]) / PX_PER_M, 2), cy=round(-(H_ / 2 - ORIGIN[1]) / PX_PER_M, 2))
KEYS = ['b', 'apt', 'floor', 'type', 'rooms', 'area', 'bal', 'store', 'target', 'price', 'air', 'm', 'fit', 'note', 'park']
rows = sorted(units, key=lambda u: (u['b'][0], int(u['b'][1:]), u['apt']))
unit_lines = ',\n'.join('  ' + json.dumps([u.get(k) for k in KEYS], ensure_ascii=False) for u in rows)
bld_lines = ',\n'.join('  ' + json.dumps(b, ensure_ascii=False) for b in buildings)
out_ts = (
    "/* @generated by tools/build_site_data.py — do not edit by hand */\n"
    "import type { BuildingDef, RawUnitTuple, SiteMapMeta } from '../types/site';\n\n"
    f"export const UNITS_RAW: RawUnitTuple[] = [\n{unit_lines}\n];\n\n"
    f"export const BUILDINGS: BuildingDef[] = [\n{bld_lines}\n];\n\n"
    f"export const SITE_MAP: SiteMapMeta = {json.dumps(site_map, ensure_ascii=False)};\n"
    "/* @end-generated */\n"
)
OUT_TS.write_text(out_ts, encoding='utf-8', newline='\n')
print('wrote', OUT_TS)
