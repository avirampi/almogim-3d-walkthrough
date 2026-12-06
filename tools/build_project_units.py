"""Generate src/data/projectUnits.ts: unit inventories of the other Neot Navon developers.

Almogim's 406 units stay in src/data/siteData.ts (tools/build_site_data.py). This script covers the
other projects whose unit tables are public, from the text tables saved under sources/neot-navon/:

  shbiro-218/<building>.csv   Shbiro plot 218 (lottery 1574), one CSV per building, copied from the
                              building pages https://shbiro.co.il/building-number/<b>-haifa/
  shbiro-222/pricelist.csv    Shbiro plot 222 (lottery 2025) price list (מחירון הגרלה 2025)
  shbiro-223/pricelist_raw.txt Shbiro plot 223 (lottery 2024) price list, raw RTL text rows
  eshel-2183/units.csv        Eshel HaYarden plots 207–208 (lottery 2183) ג'4, from tools/extract_eshel_g4.py

Known errors in the developer's own tables are fixed in FIXES below, each with a note that is
carried into the unit's `note` field, so the UI can show that a value was corrected.

Usage:  python tools/build_project_units.py      (standard library only)
"""
import csv, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'sources' / 'neot-navon'
OUT_TS = ROOT / 'src' / 'data' / 'projectUnits.ts'

HEB_DIR = {'צפון': 'N', 'מזרח': 'E', 'דרום': 'S', 'מערב': 'W', 'מפון': 'N'}  # 'מפון' is a typo on the A page


def air(s):
    found = {HEB_DIR[w] for w in HEB_DIR if w in (s or '')}
    return ''.join(d for d in 'NESW' if d in found)


def money(s):
    s = re.sub(r'[₪,\s"“”]', '', (s or '').replace('ף', ','))
    s = s.replace(',', '')
    return int(s) if s.isdigit() else None


def rooms_of(s):
    m = re.search(r'\d+(\.\d+)?', s or '')
    return float(m.group()) if m else None


units = []  # dicts in output order


def add(project, b, apt, floor, rooms, area, bal, store, park, price, air_s, note=None, kind='regular', target=True):
    units.append(dict(project=project, b=b, apt=apt, floor=floor, rooms=rooms, area=area, bal=bal,
                      store=store, park=park, price=price, air=air_s, note=note, kind=kind, target=target))


# ---------------------------------------------------------------------------------------------
# Shbiro plot 218 — building pages (164 מחיר למשתכן units across 9 buildings)
# ---------------------------------------------------------------------------------------------
FIXES_218 = {
    ('A', 13): dict(rooms=5.0, note='Source lists 15 rooms; 128.15 m² matches the 5-room plan (corrected).'),
    ('A', 57): dict(price=1539933, air='SE', note='Source row is shifted (price ₪350, price in air column); '
                    'price taken from the air column, air from the same-plan neighbours (corrected).'),
    ('D2', 11): dict(price=1177163, air='ENW', note='Source row is shifted; price and air taken from the '
                     'identical D1 apt 11 (corrected).'),
    ('D2', 14): dict(price=1187742, store=None, air='ENW', note='Source row is shifted (storage "251 m²"); '
                     'price from the shifted column, storage unknown (corrected).'),
}
order_218 = ['A', 'B1', 'B2', 'B3', 'B4', 'B5', 'C', 'D1', 'D2']
for b in order_218:
    with open(SRC / 'shbiro-218' / f'{b}.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            apt = int(r['apt'])
            fix = FIXES_218.get((b, apt), {})
            try:
                store = float(r['storage'])
            except ValueError:
                store = None
            u = dict(rooms=rooms_of(r['rooms']), price=money(r['price']), air=air(r['air_directions']), store=store)
            u.update({k: v for k, v in fix.items() if k != 'note'})
            note = fix.get('note') or (None if u['air'] else 'Air directions missing in the source table.')
            add('shbiro-218', b, apt, int(r['floor']), u['rooms'], float(r['area_m2']), float(r['balcony_m2']),
                u['store'], 1, u['price'], u['air'], note)

# ---------------------------------------------------------------------------------------------
# Shbiro plot 222 — lottery 2025 price list (38 units). Building label "1D=21" → building "21".
# ---------------------------------------------------------------------------------------------
with open(SRC / 'shbiro-222' / 'pricelist.csv', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        b = r['building'].split('=')[1]
        garden = 'גן' in r['rooms'] or float(r['balcony_or_garden_m2']) > 60
        add('shbiro-222', b, int(r['apt']), int(r['floor']), rooms_of(r['rooms']), float(r['area_m2']),
            float(r['balcony_or_garden_m2']), float(r['storage_m2']), int(r['parking_count']),
            money(r['price']), air(r['air_directions']), kind='garden' if garden else 'regular')

# ---------------------------------------------------------------------------------------------
# Shbiro plot 223 — lottery 2024 price list (54 units), raw RTL rows
# ---------------------------------------------------------------------------------------------
TAIL = re.compile(r'\|\s*(\d)\s?(\d{1,2})([A-Z])\s?(\d+)\s+223\s+(\d+)=([A-Z])\s*$')
BODY = re.compile(r'^(\S+)\s+((?:\d+\s+)+?)([\d,]{7,})\s+([א-ת\-]+)(\d)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*$')
for line in (SRC / 'shbiro-223' / 'pricelist_raw.txt').read_text(encoding='utf-8').splitlines():
    if not line.strip() or line.startswith('#'):
        continue
    t = TAIL.search(line)
    if not t:
        raise SystemExit(f'223: cannot parse tail: {line}')
    rooms, floor, plan, apt, b = float(t[1]), int(t[2]), t[3], int(t[4]), t[5]
    head = line[:t.start()].strip()
    m = BODY.match(head)
    if m:
        price, air_s, park, store, bal, area = money(m[3]), air(m[4]), int(m[5]), float(m[6]), float(m[7]), float(m[8])
    else:  # one row (11-2) is split into three cells in the PDF
        p = [x.strip() for x in head.split('|')]
        price, air_s = money(p[0].split()[0]), air(p[0])
        park, store, bal, area = (int(p[2].split()[0]), *map(float, p[2].split()[1:4]))
    add('shbiro-223', b, apt, floor, rooms, area, bal, store, park, price, air_s, note=f'Plan {plan}')

# ---------------------------------------------------------------------------------------------
# Eshel HaYarden plots 207–208 (lottery 2183) — ג'4 table, extracted by tools/extract_eshel_g4.py
# Building ids are "<plot>-<building>" (each plot numbers its buildings 1–6). Price = target price after
# discount for מחיר מטרה units, list price for free-market units.
# ---------------------------------------------------------------------------------------------
with open(SRC / 'eshel-2183' / 'units.csv', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        floors = [int(x) for x in r['floor'].split(',')]
        floor = min(floors, key=abs)
        t = r['type']
        kind = 'garden' if 'G' in t else 'penthouse' if 'P' in t else 'regular'
        target = r['target'] == 'True'
        price = round(float(r['final'] if target and r['final'] else r['price']))
        note = f"Duplex, floors {min(floors)}–{max(floors)}" if len(floors) > 1 else None
        add('eshel-2183', f"{r['plot']}-{r['building']}", int(r['apt']), floor, float(r['rooms']), float(r['area']),
            float(r['bal']), float(r['store']) if r['store'] else None, int(float(r['park'])) if r['park'] else None,
            price, r['air'], note=note, kind=kind, target=target)

# ---------------------------------------------------------------------------------------------
# Checks against the totals the developer publishes
# ---------------------------------------------------------------------------------------------
from collections import Counter
cnt = Counter(u['project'] for u in units)
assert cnt == {'shbiro-218': 164, 'shbiro-222': 38, 'shbiro-223': 54, 'eshel-2183': 356}, cnt
mixE = Counter(u['rooms'] for u in units if u['project'] == 'eshel-2183')
assert mixE == {3.0: 84, 4.0: 108, 4.5: 5, 5.0: 51, 6.0: 100, 7.0: 8}, mixE  # summary table on page 1
assert sum(u['target'] for u in units if u['project'] == 'eshel-2183') == 285
mix223 = Counter(u['rooms'] for u in units if u['project'] == 'shbiro-223')
assert mix223 == {3.0: 18, 4.0: 27, 5.0: 9}, mix223  # lottery table on shbiro.co.il
mix222 = Counter(u['rooms'] for u in units if u['project'] == 'shbiro-222')
assert mix222 == {3.0: 17, 4.0: 14, 5.0: 7}, mix222
for u in units:
    assert u['rooms'] and 2 <= u['rooms'] <= 7, u
    assert u['price'] and 800_000 < u['price'] < 4_500_000, u
    assert 70 < u['area'] < 270, u
    assert len({(x['project'], x['b'], x['apt']) for x in units}) == len(units)

# ---------------------------------------------------------------------------------------------
# Emit TS
# ---------------------------------------------------------------------------------------------
def js(v):
    return json.dumps(v, ensure_ascii=False)


lines = [
    '/* @generated by tools/build_project_units.py — do not edit by hand */',
    "import type { ProjectUnitTuple } from '../types/project';",
    '',
    '/** [project, b, apt, floor, rooms, area, bal, store, park, price, air, kind, target, note] */',
    'export const PROJECT_UNITS_RAW: ProjectUnitTuple[] = [',
]
for u in units:
    row = [u['project'], u['b'], u['apt'], u['floor'], u['rooms'], u['area'], u['bal'], u['store'], u['park'],
           u['price'], u['air'], u['kind'], u['target'], u['note']]
    lines.append('  [' + ', '.join(js(v) for v in row) + '],')
lines += ['];', '']
OUT_TS.write_text('\n'.join(lines), encoding='utf-8')
# Match the repo's Prettier style so a rerun produces no diff (best-effort; needs `npm install`).
import shutil, subprocess
if shutil.which('npx'):
    subprocess.run(['npx', 'prettier', '--write', str(OUT_TS)], cwd=ROOT, check=False, capture_output=True)
print(f'wrote {OUT_TS.relative_to(ROOT)}: {len(units)} units ' + ', '.join(f'{k}={v}' for k, v in cnt.items()))
