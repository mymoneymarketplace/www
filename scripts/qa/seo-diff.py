#!/usr/bin/env python3
"""Compare SEO-critical tags of every sitemap page between a git ref and the working tree.
usage: python3 scripts/qa/seo-diff.py [ref=origin/main] [--json out.json]
Reports differences in: <title>, meta description, canonical, robots, og:url, JSON-LD (parsed),
the set of internal links (added/removed), and h1 text."""
import json, re, subprocess, sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ref = next((a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.json')), 'origin/main')
def show(path, rev):
    if rev is None:
        p = os.path.join(ROOT, path); return open(p, encoding='utf8').read() if os.path.exists(p) else None
    r = subprocess.run(['git', 'show', f'{rev}:{path}'], cwd=ROOT, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None
def routes(xml): return re.findall(r'<loc>https://mymoneymarketplace\.com(/[^<]*)</loc>', xml)
def tags(h):
    g = lambda p: (re.search(p, h, re.S | re.I) or [None, None])[1]
    lds = []
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
        try: lds.append(json.loads(m))
        except Exception as e: lds.append('INVALID:' + str(e))
    body = h[h.find('<body'):]
    links = set(re.findall(r'href="(/[^"#?]*)', body))
    return dict(title=g(r'<title>(.*?)</title>'), desc=g(r'<meta name="description" content="([^"]*)"'),
                canonical=g(r'<link rel="canonical" href="([^"]*)"'), robots=g(r'<meta name="robots" content="([^"]*)"'),
                og_url=g(r'<meta property="og:url" content="([^"]*)"'), jsonld=lds, links=links,
                h1=re.sub(r'<[^>]+>|\s+', ' ', g(r'<h1[^>]*>(.*?)</h1>') or '').strip())
old_r = routes(show('sitemap.xml', ref)); new_r = routes(show('sitemap.xml', None))
out = {'ref': ref, 'sitemap_old': len(old_r), 'sitemap_new': len(new_r), 'sitemap_same': old_r == new_r, 'pages': {}}
for r in new_r:
    f = (r.strip('/') + '/index.html') if r != '/' else 'index.html'
    a, b = show(f, ref), show(f, None)
    if a is None: out['pages'][r] = {'new_page': True}; continue
    ta, tb = tags(a), tags(b); d = {}
    for k in ('title', 'desc', 'canonical', 'robots', 'og_url', 'jsonld', 'h1'):
        if ta[k] != tb[k]: d[k] = {'old': ta[k], 'new': tb[k]}
    rem, add = sorted(ta['links'] - tb['links']), sorted(tb['links'] - ta['links'])
    if rem: d['links_removed'] = rem
    if add: d['links_added'] = add
    if d: out['pages'][r] = d
if '--json' in ' '.join(sys.argv):
    json.dump(out, open(sys.argv[-1], 'w'), indent=1, default=list)
print(f"sitemap: {out['sitemap_old']} -> {out['sitemap_new']} URLs, identical list: {out['sitemap_same']}")
from collections import Counter
c = Counter(k for d in out['pages'].values() for k in d)
print('pages with differences by field:', dict(c))
