"""Download the public documents of every Neot Navon project into blueprints/<project-id>/.

The document list is read from the `doc(kind, title, url)` calls in src/data/projects.ts, so the
registry stays the single source of truth.

Usage:  python tools/fetch_developer_docs.py                       (all projects)
        python tools/fetch_developer_docs.py shbiro-222 eshel-2183 (only these projects)
        python tools/fetch_developer_docs.py --kind floorplan      (only one document kind)
Standard library only. Files already downloaded are skipped.
"""
import re, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / 'src' / 'data' / 'projects.ts'
OUT = ROOT / 'blueprints'

args = sys.argv[1:]
kind_filter = None
if '--kind' in args:
    i = args.index('--kind'); kind_filter = args[i + 1]; del args[i:i + 2]
wanted = set(args)

src = REGISTRY.read_text(encoding='utf-8')
consts = dict(re.findall(r"^const (\w+) = '([^']+)';", src, re.M))
TOKEN = re.compile(r"\bid: (?:'([^']+)'|(ALMOGIM_PROJECT_ID)),"
                   r"|doc\(\s*'(\w+)',\s*(['\"])(.*?)\4,\s*[`']([^`']+)[`'],?\s*\)", re.S)
docs, project = [], None
for m in TOKEN.finditer(src):
    if m[1] or m[2]:
        project = m[1] or 'almogim-shmurat'
    elif project:
        url = re.sub(r'\$\{(\w+)\}', lambda k: consts[k[1]], m[6])
        docs.append((project, m[3], m[5], url))

docs = [x for x in docs if (not wanted or x[0] in wanted) and (not kind_filter or x[1] == kind_filter)]
opener = urllib.request.build_opener()
opener.addheaders = [('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'),
                     ('Accept-Language', 'he,en;q=0.8')]
ok = bad = 0
for project, kind, title, url in docs:
    dest = OUT / project / urllib.parse.unquote(url.rsplit('/', 1)[1])
    if dest.exists() and dest.stat().st_size > 1000:
        ok += 1; continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        data = opener.open(urllib.parse.quote(url, safe=':/')).read()
    except Exception as e:
        print(f'FAIL {project:<16} {title}: {e}'); bad += 1; continue
    if dest.suffix == '.pdf' and data[:4] != b'%PDF':
        print(f'NOT PDF (blocked?) {project:<16} {title}'); bad += 1; continue
    dest.write_bytes(data); ok += 1
    print(f'ok  {len(data) // 1024:>6} KB  {project:<16} {kind:<10} {title}')
    time.sleep(0.5)
print(f'\nDone: {ok} files, {bad} failed, of {len(docs)}')
