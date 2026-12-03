"""Download the relevant Almogim plan PDFs into project/blueprints/site/.
Usage: python fetch_plans.py            (relevant types only)
       python fetch_plans.py --all      (every PDF in urls.txt)
"""
import http.cookiejar, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
OUT = PROJECT / "blueprints" / "site"
PAGE = "https://almogim.co.il/project-mishtaken/almogim-reserve-haifa-reduced-price/"
RELEVANT = re.compile(r"T-T3H|T-T5G|T-T5\.5F|T-T5I|T-T5C|כיווני-אוויר|מפת-מגרשים|מפת-שכונה")

urls = [u.strip() for u in (OUT / "urls.txt").read_text(encoding="utf-8").splitlines() if u.strip()]
if "--all" not in sys.argv:
    urls = [u for u in urls if RELEVANT.search(u)]

jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
opener.addheaders = [
    ("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"),
    ("Accept-Language", "he,en;q=0.8"),
    ("Referer", PAGE),
]
opener.open(PAGE).read()  # pick up session cookies like a browser visit

ok = bad = 0
for u in urls:
    name = urllib.parse.unquote(u.rsplit("/", 1)[1])
    dest = OUT / name
    if dest.exists() and dest.read_bytes()[:4] == b"%PDF":
        ok += 1
        continue
    try:
        data = opener.open(urllib.parse.quote(u, safe=":/")).read()
    except Exception as e:
        print("FAIL", name, e); bad += 1; continue
    if data[:4] != b"%PDF":
        print("NOT PDF (blocked?)", name); bad += 1; continue
    dest.write_bytes(data); ok += 1
    print(f"ok  {len(data)//1024:>6} KB  {name}")
    time.sleep(0.5)
print(f"\nDone: {ok} PDFs, {bad} failed, of {len(urls)}")
