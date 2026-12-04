#!/usr/bin/env python3
"""Site-wide header navigation update (2026-12-04 architecture change).
Primary nav becomes: Credit Cards | Business Loans | HELOC | Real Estate | Resources.
Personal Loans and Savings stay reachable from footers and /resources/.
Idempotent. Applies to page HTML and to generator templates.
Usage: python3 scripts/update-nav.py [files...]  (default: whole site + generators)"""
import os, re, sys

NEW = [('/heloc/', 'HELOC'), ('/real-estate-financing/', 'Real Estate'), ('/resources/', 'Resources')]

def fix_block(block):
    if 'href="/resources/"' in block:
        return block
    # anchor for Business Loans (keep its attributes as the template)
    m = re.search(r'([ \t]*)<a href="/business-loans/"([^>]*)>Business Loans</a>', block)
    if not m:
        return block
    indent, attrs = m.group(1), m.group(2)
    attrs = re.sub(r'\s*class="active"', '', attrs)
    sep = '\n' if indent else ''
    new = ''.join(f'{sep}{indent}<a href="{h}"{attrs}>{l}</a>' for h, l in NEW)
    block = block[:m.end()] + new + block[m.end():]
    block = re.sub(r'\n?[ \t]*<a href="/(personal-loans|savings)/"(?: class="header-link")?>(Personal Loans|Savings)</a>', '', block)
    return block

def fix(text):
    text = re.sub(r'<nav class="(?:header-nav|nav-links)"[^>]*>.*?</nav>', lambda m: fix_block(m.group(0)), text, count=1, flags=re.S)
    text = re.sub(r'<div id="mobileMenu" class="mobile-menu">.*?</div>', lambda m: fix_block(m.group(0)), text, count=1, flags=re.S)
    return text

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sys.argv[1:]
if not files:
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if not d.startswith('.') and d not in ('node_modules', 'data', 'docs')]
        files += [os.path.join(dp, f) for f in fn if f == 'index.html' or (f.startswith('generate-') and f.endswith('.js'))]
changed = 0
for f in files:
    t = open(f, encoding='utf-8').read()
    n = fix(t)
    if n != t:
        open(f, 'w', encoding='utf-8').write(n); changed += 1
print('nav updated in', changed, 'files')
