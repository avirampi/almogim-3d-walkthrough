"""Extract Eshel HaYarden's ג'4 unit table (lottery 2183, plots 207–208) to sources/neot-navon/eshel-2183/units.csv.

Input: blueprints/eshel-2183/הגרלה-2183-ג4-מעודכן-חתום.pdf (python tools/fetch_developer_docs.py eshel-2183).
Usage: python tools/extract_eshel_g4.py      (needs pdfplumber)
"""
import csv, re
from pathlib import Path
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / 'blueprints' / 'eshel-2183' / 'הגרלה-2183-ג4-מעודכן-חתום.pdf'
OUT = ROOT / 'sources' / 'neot-navon' / 'eshel-2183' / 'units.csv'
DIRS = {'ןופצ': 'N', 'חרזמ': 'E', 'םורד': 'S', 'ברעמ': 'W'}  # pdfplumber returns Hebrew reversed


def num(s):
    s = (s or '').replace(',', '').replace('\n', '').strip()
    return float(s) if re.fullmatch(r'-?\d+(\.\d+)?', s) else None


rows = []
with pdfplumber.open(PDF) as pdf:
    for pg in pdf.pages:
        for t in pg.extract_tables():
            for r in t:
                if len(r) != 17:
                    continue
                c = [(x or '').replace('\n', ' ').strip() for x in r]
                if not c[16].isdigit() or not c[13].isdigit():
                    continue
                found = {DIRS[w] for w in DIRS if w in c[0]}
                rows.append(dict(
                    serial=int(c[16]), building=c[15], plot=c[14], apt=int(c[13]), type=c[12][::-1] if re.search('[א-ת]', c[12]) else c[12],
                    floor=c[11], rooms=num(c[10]), area=num(c[9]), bal=num(c[8]), store=num(c[7]), park=num(c[6]),
                    price=num(c[5]), target=c[4] == 'ןכ', final=num(c[3]), permit_apt=c[1][::-1].replace('-מ', '').strip('-') if c[1] else '',
                    air=''.join(d for d in 'NESW' if d in found)))
# Building and plot cells are merged in the PDF: carry them down.
last = {}
for r in rows:
    for k in ('building', 'plot'):
        if r[k]:
            last[k] = r[k]
        else:
            r[k] = last.get(k, '')
OUT.parent.mkdir(parents=True, exist_ok=True)
with open(OUT, 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)
print(f'{len(rows)} rows -> {OUT.relative_to(ROOT)}')
