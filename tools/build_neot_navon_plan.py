"""Generate src/data/neotNavonPlan.ts: Neot Navon plots and the other developers' building footprints,
in the walkthrough's site frame (metres, x East, y North, same frame as BUILDINGS in siteData.ts).

Sources (git-ignored, see tools/fetch_developer_docs.py):
  blueprints/shbiro-218/תשריט-חיפה-דרום.pdf                       zoning plan 304-0086512 (1:1250, Israeli grid)
  blueprints/almogim-shmurat/מפת-שכונה-שמורת-אלמוגים-חיפה.pdf      illustrated neighbourhood masterplan

Method
  1. Zoning plan: the sheet's own Israeli-grid ticks give metres; each plot is the orange fill around its
     number label. → every plot's extent on the Israeli grid (ITM).
  2. Site frame ↔ ITM: a similarity fit of Almogim's 15 buildings (plots 211/214/215) to those plots.
     Used only to cut search windows and to check that every footprint lands inside its plot.
  3. Neighbourhood map → site frame: an affine fit of the 15 dark-green Almogim buildings on the map to the
     same buildings in siteData.ts (RMS ≈ 0.9 m). Grey/pink roofs inside each plot become footprints.
  4. Building ids come from the developers' own plans (Shbiro 218 development plan, 222/223 renders);
     Eshel's towers are the two large footprints. Eshel's other numbers are not published.

Usage:  python tools/build_neot_navon_plan.py      (needs pypdfium2, numpy, opencv-python-headless, poppler pdftotext)
"""
import json, re, subprocess
from pathlib import Path

import cv2
import numpy as np
import pypdfium2

ROOT = Path(__file__).resolve().parent.parent
ZONING = ROOT / 'blueprints' / 'shbiro-218' / 'תשריט-חיפה-דרום.pdf'
NEIGH_MAP = ROOT / 'blueprints' / 'almogim-shmurat' / 'מפת-שכונה-שמורת-אלמוגים-חיפה.pdf'
SITE_TS = ROOT / 'src' / 'data' / 'siteData.ts'
OUT_TS = ROOT / 'src' / 'data' / 'neotNavonPlan.ts'

# Which plot each placed project occupies, and the building ids by approximate site position (x, y).
PLACE = {
    'shbiro-218': (218, {'B3': (188, 73), 'C': (232, 74), 'B2': (274, 73), 'B4': (158, 38), 'B1': (303, 42),
                         'B5': (164, -1), 'D2': (205, 1), 'A': (245, 7), 'D1': (305, 4)}),
    'shbiro-222': (222, {'22': (167, 392), '23': (143, 414), '24': (139, 457), '21': (167, 457)}),
    'shbiro-223': (223, {'12': (240, 399), '11': (235, 455)}),
    'eshel-2183/207': (207, {'207-1': (-166, 133)}),
    'eshel-2183/208': (208, {'208-1': (-167, 6)}),
}
MIN_AREA_M2, MIN_SIDE_M = 150, 8
# Every other residential plot of the plan and who holds it (Israel Land Authority tender results, see
# src/data/neotNavonPlots.ts for sources). Almogim (211/214/215) is modelled separately.
PLOT_PROJECT = {
    201: 'topaz', 202: 'zn', 203: 'eshel-2241', 204: 'y-alon', 205: 'eshel-2241', 206: 'y-alon',
    207: 'eshel-2183', 208: 'eshel-2183', 209: 'sela-sea-sun', 210: 'sela-sea-sun', 212: 'sela-sea-sun',
    213: 'sela-sea-sun', 216: 'sharabat-hifa', 217: 'ila-217', 218: 'shbiro-218', 219: 'shbiro-rental',
    220: 'shbiro-rental', 221: 'sela-sea-sun', 222: 'shbiro-222', 223: 'shbiro-223', 224: 'hanan-mor-b',
    225: 'hanan-mor-b', 226: 'hanan-mor-a', 227: 'hanan-mor-a', 228: 'shoval-touch', 229: 'shoval-touch',
    230: 'shbiro-rental', 231: 'shbiro-rental',
}
# Footprints per plot as traced from the map (frozen so a change in the source or the method is noticed).
EXPECTED_COUNT = {
    204: 5, 205: 6, 206: 6, 207: 6, 208: 6, 209: 6, 210: 5, 212: 6, 213: 4, 216: 6, 217: 8, 218: 9, 219: 4,
    220: 5, 221: 4, 222: 4, 223: 2, 224: 6, 225: 6, 226: 5, 227: 7, 228: 7, 229: 7, 230: 3, 231: 3,
}
# A footprint this large is a tower: every published tower here is 700–920 m², every midrise under 560 m².
TOWER_MIN_AREA_M2 = 600

# ---------------------------------------------------------------------------------------------------------
# 1. Zoning plan → plots on the Israeli grid
# ---------------------------------------------------------------------------------------------------------
html = subprocess.run(['pdftotext', '-bbox', str(ZONING), '-'], capture_output=True, text=True, check=True).stdout
words = [(float(a), float(b), float(c), float(d), t) for a, b, c, d, t in
         re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', html)]
# Grid ticks: eastings along the bottom edge (19xxxx), northings along the left edge (74xxxx).
ticks_e = sorted({((w[0] + w[2]) / 2, int(w[4])) for w in words if re.fullmatch(r'19\d{4}', w[4]) and w[1] > 2000})
ticks_n = sorted({((w[1] + w[3]) / 2, int(w[4])) for w in words if re.fullmatch(r'74\d{4}', w[4]) and w[0] < 100})
ke, be = np.polyfit([p for p, _ in ticks_e], [v for _, v in ticks_e], 1)
kn, bn = np.polyfit([p for p, _ in ticks_n], [v for _, v in ticks_n], 1)
assert abs(ke - 125 / 283) < 0.002 and abs(kn + 125 / 283) < 0.002, (ke, kn)  # 1:1250 sheet
E = lambda x: ke * x + be
N = lambda y: kn * y + bn

img = np.asarray(pypdfium2.PdfDocument(str(ZONING))[0].render(scale=1).to_pil().convert('RGB')).astype(int)
R, G, B = img[..., 0], img[..., 1], img[..., 2]
orange = ((R > 230) & (G > 95) & (G < 160) & (B < 60)).astype(np.uint8)
orange = cv2.morphologyEx(orange, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8), iterations=2)
cs, _ = cv2.findContours(orange, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
filled = np.zeros_like(orange)
cv2.drawContours(filled, cs, -1, 1, -1)
filled = cv2.morphologyEx(filled, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n_lab, lab = cv2.connectedComponents(filled)

plots = {}
for w in words:
    if not re.fullmatch(r'2\d\d', w[4]) or w[0] > 3270 or w[3] - w[1] < 20:
        continue
    cx, cy = int((w[0] + w[2]) / 2), int((w[1] + w[3]) / 2)
    win = lab[cy - 15:cy + 16, cx - 15:cx + 16]
    ids = win[win > 0]
    if not len(ids):
        continue  # plot drawn without orange fill (public / other use)
    ys, xs = np.nonzero(lab == np.bincount(ids).argmax())
    plots[int(w[4])] = dict(e0=E(xs.min()), e1=E(xs.max() + 1), n0=N(ys.max() + 1), n1=N(ys.min()))
# Plots 201–203 (residential over commerce / employment) are drawn yellow with purple hatching.
mixed = (((R > 225) & (G > 190) & (G < 225) & (B > 95) & (B < 135)) | ((R > 95) & (R < 130) & (G < 20) & (B > 95) & (B < 130)))
mixed = cv2.morphologyEx(mixed.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8), iterations=2)
mixed = cv2.morphologyEx(mixed, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n_mix, lab_mix = cv2.connectedComponents(mixed)
for w in words:
    if not re.fullmatch(r'20[123]', w[4]) or w[3] - w[1] < 20:
        continue
    cx, cy = int((w[0] + w[2]) / 2), int((w[1] + w[3]) / 2)
    win = lab_mix[cy - 25:cy + 26, cx - 25:cx + 26]
    ids = win[win > 0]
    if not len(ids):
        continue
    ys, xs = np.nonzero(lab_mix == np.bincount(ids).argmax())
    plots[int(w[4])] = dict(e0=E(xs.min()), e1=E(xs.max() + 1), n0=N(ys.max() + 1), n1=N(ys.min()))
assert set(range(201, 232)) <= set(plots), sorted(set(range(201, 232)) - set(plots))

# ---------------------------------------------------------------------------------------------------------
# 2. Almogim buildings (site frame) ↔ their plots (ITM): similarity with a uniform building setback
# ---------------------------------------------------------------------------------------------------------
site_src = SITE_TS.read_text(encoding='utf-8')
alm = [(b, int(p), np.array(json.loads(poly))) for b, p, poly in
       re.findall(r'\{"id": "(\w+)", "plot": (\d+), .*?"poly": (\[\[.*?\]\]), "label"', site_src)]
assert len(alm) == 15
rows, rhs = [], []
for plot in (211, 214, 215):
    P = np.vstack([poly for _, p, poly in alm if p == plot])
    pl = plots[plot]
    for site, itm, sign, ax in [(P[:, 0].min(), pl['e0'], 1, 0), (P[:, 0].max(), pl['e1'], -1, 0),
                                (P[:, 1].min(), pl['n0'], 1, 1), (P[:, 1].max(), pl['n1'], -1, 1)]:
        rows.append([site, ax == 0, ax == 1, -sign]); rhs.append(itm)
(s_itm, tx, ty, setback), *_ = np.linalg.lstsq(np.array(rows, float), np.array(rhs), rcond=None)
to_itm = lambda p: np.asarray(p) * s_itm + [tx, ty]
from_itm = lambda p: (np.asarray(p) - [tx, ty]) / s_itm

# ---------------------------------------------------------------------------------------------------------
# 3. Neighbourhood map → site frame (affine on the 15 Almogim buildings)
# ---------------------------------------------------------------------------------------------------------
SCALE = 3
mimg = np.asarray(pypdfium2.PdfDocument(str(NEIGH_MAP))[0].render(scale=SCALE).to_pil().convert('RGB')).astype(int)
R, G, B = mimg[..., 0], mimg[..., 1], mimg[..., 2]
dark = ((G < 95) & (R < 75) & (B < 85) & (G > R + 5)).astype(np.uint8)
dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
n, _, st, cen = cv2.connectedComponentsWithStats(dark)
big = [cen[i] for i in range(1, n) if st[i, 4] > 1500 and 0.55 * mimg.shape[0] < cen[i][1] < 0.8 * mimg.shape[0]]
C = np.array(big)
assert len(C) == 15, len(C)


def centroid(P):
    P = np.vstack([P, P[:1]]); x, y = P[:, 0], P[:, 1]; c = x[:-1] * y[1:] - x[1:] * y[:-1]; a = c.sum() / 2
    return np.array([((x[:-1] + x[1:]) * c).sum() / (6 * a), ((y[:-1] + y[1:]) * c).sum() / (6 * a)])


S = np.array([centroid(poly) for _, _, poly in alm])
Cf = C * [1, -1]
k = np.sqrt(((S - S.mean(0)) ** 2).sum() / ((Cf - Cf.mean(0)) ** 2).sum())
rough = (Cf - Cf.mean(0)) * k + S.mean(0)
match = [int(((S - p) ** 2).sum(1).argmin()) for p in rough]
assert len(set(match)) == 15
X = np.c_[C, np.ones(15)]
A, *_ = np.linalg.lstsq(X, S[match], rcond=None)
rms = float(np.sqrt((((X @ A) - S[match]) ** 2).sum(1).mean()))
assert rms < 1.5, rms
px_to_site = lambda p: np.c_[np.asarray(p, float), np.ones(len(p))] @ A
Ainv = np.linalg.inv(np.vstack([A.T, [0, 0, 1]]))
site_to_px = lambda p: (np.c_[np.asarray(p, float), np.ones(len(p))] @ Ainv.T)[:, :2]

mx, mn = np.maximum(np.maximum(R, G), B), np.minimum(np.minimum(R, G), B)
roof = (((mx - mn) < 22) & (mn > 125) & (mx < 235)) | ((R > 185) & (R - G > 30) & (R - G < 90) & (B - G > 5) & (B - G < 45))
roof = roof.astype(np.uint8)


def polygon_area(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


footprints = []
counts = {}
ids_by_plot = {plot: ids for plot, ids in PLACE.values()}
for plot, project in sorted(PLOT_PROJECT.items()):
    pl = plots[plot]
    ids = ids_by_plot.get(plot, {})
    corners = from_itm([[pl['e0'], pl['n0']], [pl['e1'], pl['n1']]])
    (x0, y0), (x1, y1) = site_to_px(corners).min(0).astype(int) - 6, site_to_px(corners).max(0).astype(int) + 6
    m = np.zeros_like(roof); m[y0:y1, x0:x1] = roof[y0:y1, x0:x1]
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    found = []
    for c in cs:
        poly = px_to_site(cv2.approxPolyDP(c, 2.5, True)[:, 0, :])
        w, h = np.ptp(poly, axis=0)
        if polygon_area(poly) < MIN_AREA_M2 or min(w, h) < MIN_SIDE_M:
            continue  # paths, strips, kiosks
        c_itm = to_itm(centroid(poly))
        if not (pl['e0'] - 3 <= c_itm[0] <= pl['e1'] + 3 and pl['n0'] - 3 <= c_itm[1] <= pl['n1'] + 3):
            continue  # a neighbouring plot's roof caught by the search window
        found.append(poly)
    named = {}
    for bid, exp in ids.items():
        d = [np.hypot(*(centroid(p) - exp)) for p in found]
        i = int(np.argmin(d)); assert d[i] < 12, (plot, bid, d[i])
        named[i] = bid
    for i, poly in enumerate(found):
        kind = 'tower' if polygon_area(poly) >= TOWER_MIN_AREA_M2 else 'midrise'
        footprints.append(dict(project=project, plot=plot, id=named.get(i), kind=kind,
                               area=round(polygon_area(poly)), poly=np.round(poly, 1).tolist()))
    counts[plot] = len(found)
for plot in (201, 202, 203):
    print(f'plot {plot}: {counts[plot]} footprints')
assert {p: n for p, n in counts.items() if p in EXPECTED_COUNT} == EXPECTED_COUNT, counts

# ---------------------------------------------------------------------------------------------------------
# 4. Emit TS
# ---------------------------------------------------------------------------------------------------------
plot_rows = []
for p in sorted(plots):
    pl = plots[p]
    (sx0, sy0), (sx1, sy1) = from_itm([[pl['e0'], pl['n0']], [pl['e1'], pl['n1']]])
    plot_rows.append(f"  {{ plot: {p}, itm: [{pl['e0']:.1f}, {pl['n0']:.1f}, {pl['e1']:.1f}, {pl['n1']:.1f}], "
                     f"site: [{sx0:.1f}, {sy0:.1f}, {sx1:.1f}, {sy1:.1f}] }},")
fp_rows = [f"  {{ project: '{f['project']}', plot: {f['plot']}, id: {json.dumps(f['id'])}, kind: '{f['kind']}', "
           f"areaM2: {f['area']}, poly: {json.dumps(f['poly'])} }},"
           for f in sorted(footprints, key=lambda f: (f['plot'], f['kind'] != 'tower', f['id'] or '~', -f['area']))]
OUT_TS.write_text('\n'.join([
    '/* @generated by tools/build_neot_navon_plan.py — do not edit by hand */',
    "import type { PlanFootprint, PlanPlot } from '../types/project';",
    '',
    '/** How the sources were tied to the site frame (see the tool for the method). */',
    f'export const PLAN_CALIBRATION = {{ mapToSiteRmsM: {rms:.2f}, siteToItmScale: {s_itm:.4f}, '
    f'siteToItmOffset: [{tx:.2f}, {ty:.2f}], almogimSetbackM: {setback:.2f} }} as const;',
    '',
    '/** Residential plots of zoning plan 304-0086512: bounding boxes on the Israeli grid and in the site frame [x0, y0, x1, y1]. */',
    'export const PLAN_PLOTS: PlanPlot[] = [', *plot_rows, '];',
    '',
    '/** Building footprints of every other plot, site frame. `id` is null where the developer has not published it; `kind` is tower when the footprint is ≥ 600 m². */',
    'export const PLAN_FOOTPRINTS: PlanFootprint[] = [', *fp_rows, '];', '',
]), encoding='utf-8')
import shutil
if shutil.which('npx'):
    subprocess.run(['npx', 'prettier', '--write', str(OUT_TS)], cwd=ROOT, check=False, capture_output=True)
print(f'wrote {OUT_TS.relative_to(ROOT)}: {len(plots)} plots, {len(footprints)} footprints on {len(counts)} plots, '
      f'map→site RMS {rms:.2f} m, site→ITM scale {s_itm:.4f}, setback {setback:.1f} m')

# ---------------------------------------------------------------------------------------------------------
# 5. Paving from the neighbourhood map → src/data/neotNavonPaving.ts
#    Asphalt (dark, unsaturated grey): every street, internal driveway and parking court the developers drew.
#    Paving (beige / pink): sidewalks, courtyards and footpaths. Polygons in the site frame, holes dropped.
# ---------------------------------------------------------------------------------------------------------
PAVING_TS = ROOT / 'src' / 'data' / 'neotNavonPaving.ts'
mx3, mn3, mean3 = mimg.max(2), mimg.min(2), mimg.mean(2)
asphalt = (((mx3 - mn3) < 16) & (mean3 > 50) & (mean3 < 105)).astype(np.uint8)
asphalt = cv2.morphologyEx(asphalt, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
asphalt = cv2.morphologyEx(asphalt, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
# Street names, trees and parking symbols break the map's streets into dashes. Bridge each gap along the
# street (closing with 36 m line kernels in 12 directions) but only inside the zoning plan's red road reserve,
# so a road is not widened and one the map leaves out is not brought back. Roundabout islands are kept.
zr, zg, zb = img[..., 0], img[..., 1], img[..., 2]
reserve = ((zr > 200) & (zg < 90) & (zb > 40) & (zb < 150)).astype(np.uint8)
reserve = cv2.morphologyEx(reserve, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
# map px → site → ITM → zoning px is affine: fit it on three points and warp the reserve onto the map
tri = np.array([[0, 0], [mimg.shape[1], 0], [0, mimg.shape[0]]], float)
e_n = to_itm(px_to_site(tri))
zpx = np.c_[(e_n[:, 0] - be) / ke, (e_n[:, 1] - bn) / kn]
M_map2zone = cv2.getAffineTransform(tri.astype(np.float32), zpx.astype(np.float32))
reserve = cv2.warpAffine(reserve, M_map2zone, (mimg.shape[1], mimg.shape[0]),
                         flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP)
px_per_m = 1 / np.sqrt(abs(np.linalg.det(A[:2, :2])))


def line_kernel(length_m, deg):
    n = int(length_m * px_per_m) | 1
    k = np.zeros((n, n), np.uint8)
    c, r = n // 2, n / 2
    dx, dy = np.cos(np.radians(deg)) * r, np.sin(np.radians(deg)) * r
    cv2.line(k, (int(round(c - dx)), int(round(c - dy))), (int(round(c + dx)), int(round(c + dy))), 1, 1)
    return k


islands = np.zeros_like(asphalt)
cs_, hier_ = cv2.findContours(asphalt, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
for i, c in enumerate(cs_):
    a_m2 = cv2.contourArea(c) / px_per_m ** 2
    per = cv2.arcLength(c, True)
    if hier_[0][i][3] != -1 and 30 < a_m2 < 900 and 4 * np.pi * cv2.contourArea(c) / per ** 2 > 0.6:
        cv2.drawContours(islands, [c], -1, 1, -1)
bridged = np.zeros_like(asphalt)
for deg in range(0, 180, 15):
    bridged |= cv2.morphologyEx(asphalt, cv2.MORPH_CLOSE, line_kernel(36, deg))
asphalt = asphalt | (bridged & reserve & (1 - islands))
paving = (((R > 200) & (G > 180) & (B > 150) & (R - B > 15) & (R - B < 70) & ((mx3 - mn3) < 70))
          | ((R > 190) & (R - G > 25) & (R - G < 70) & (G > 140) & (B > 130))).astype(np.uint8)
paving = cv2.morphologyEx(paving, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
# Only the neighbourhood itself: inside the ring road, below the legend / logo
(nx0, ny0), (nx1, ny1) = site_to_px(np.array([[-600, -470], [420, 1000]], float)).min(0).astype(int), \
                         site_to_px(np.array([[-600, -470], [420, 1000]], float)).max(0).astype(int)
area = np.zeros_like(asphalt)
area[max(ny0, 0):ny1, max(nx0, 0):nx1] = 1
legend_top = int(0.86 * mimg.shape[0])
area[legend_top:] = 0
area[: int(0.14 * mimg.shape[0])] = 0


def polys_of(mask, min_area_m2, eps_px):
    """Outer rings with their holes: [[outer, hole, …], …] (a street network encloses whole blocks)."""
    cs, hier = cv2.findContours(mask * area, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    if hier is None:
        return []
    ring = lambda c: px_to_site(cv2.approxPolyDP(c, eps_px, True)[:, 0, :].astype(float))
    fmt = lambda poly: [[round(float(x) * 2) / 2, round(float(y) * 2) / 2] for x, y in poly]
    out = []
    for i, c in enumerate(cs):
        if hier[0][i][3] != -1:
            continue  # a hole: emitted with its parent
        outer = ring(c)
        if len(outer) < 3 or polygon_area(outer) < min_area_m2:
            continue
        holes, j = [], hier[0][i][2]
        while j != -1:
            h = ring(cs[j])
            if len(h) >= 3 and polygon_area(h) >= 20:
                holes.append(fmt(h))
            j = hier[0][j][0]
        out.append([fmt(outer), *holes])
    return out


asphalt_polys = polys_of(asphalt, 40, 2.0)
ys_ = np.nonzero(area.any(1))[0]; xs_ = np.nonzero(area.any(0))[0]
(bx0, by1), (bx1, by0) = px_to_site(np.array([[xs_.min(), ys_.min()], [xs_.max(), ys_.max()]], float))
paving_bounds = [round(float(v)) for v in (bx0, by0, bx1, by1)]
paving_polys = polys_of(paving, 25, 2.0)
PAVING_TS.write_text('\n'.join([
    '/* @generated by tools/build_neot_navon_plan.py — do not edit by hand */',
    '',
    '/** Asphalt traced from the neighbourhood map: streets, internal driveways and parking courts (site metres). Each entry is [outer ring, …holes]. */',
    f'export const NEOT_NAVON_ASPHALT: [number, number][][][] = {json.dumps(asphalt_polys, separators=(",", ":"))};',
    '',
    '/** Area the map covers [x0, y0, x1, y1]: inside it the traced asphalt replaces drawn street strokes. */',
    f'export const NEOT_NAVON_PAVING_BOUNDS: [number, number, number, number] = {json.dumps(paving_bounds)};',
    '',
    '/** Light paving traced from the neighbourhood map: sidewalks, courtyards and footpaths (site metres). Each entry is [outer ring, …holes]. */',
    f'export const NEOT_NAVON_PAVING: [number, number][][][] = {json.dumps(paving_polys, separators=(",", ":"))};',
    '',
]), encoding='utf-8')
print(f'wrote {PAVING_TS.relative_to(ROOT)}: {len(asphalt_polys)} asphalt, {len(paving_polys)} paving polygons, '
      f'{PAVING_TS.stat().st_size // 1024} KB')
