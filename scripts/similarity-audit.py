#!/usr/bin/env python3
"""Main-content similarity audit for mymoneymarketplace.com.

Strips shared template elements (head, header, nav, breadcrumb, footer,
scripts, styles, JSON-LD, related-links sections) and compares the remaining
main content using 5-word shingles. For each page, reports:
  - words: main-content word count
  - max_sim: highest Jaccard similarity to any other page in the same cluster
  - nn: nearest neighbour URL
  - unique_ratio: share of the page's shingles that appear on NO other page
    in the cluster (a direct measure of standalone content)
Usage: python3 scripts/similarity-audit.py > data/similarity-audit.csv
"""
import os, re, sys, csv, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STRIP = [r'<head\b.*?</head>', r'<script\b.*?</script>', r'<style\b.*?</style>',
         r'<header\b.*?</header>', r'<footer\b.*?</footer>', r'<nav\b.*?</nav>',
         r'<section class="related[^"]*".*?</section>', r'<!--.*?-->']

def main_text(html):
    for p in STRIP:
        html = re.sub(p, ' ', html, flags=re.S | re.I)
    txt = re.sub(r'<[^>]+>', ' ', html)
    txt = re.sub(r'&[a-z#0-9]+;', ' ', txt)
    return re.findall(r"[a-z0-9$%']+", txt.lower())

def shingles(words, k=5):
    return {' '.join(words[i:i+k]) for i in range(max(0, len(words) - k + 1))}

def cluster_of(url):
    parts = url.strip('/').split('/')
    if not parts[0]:
        return 'home'
    if parts[0] == 'sba-loans' and len(parts) == 3:
        return 'sba-state-industry'
    return parts[0]

pages = {}
for dp, dn, fn in os.walk(ROOT):
    if '/.git' in dp or 'node_modules' in dp or '/.claude' in dp:
        continue
    if 'index.html' in fn:
        rel = os.path.relpath(dp, ROOT)
        url = '/' if rel == '.' else '/' + rel + '/'
        html = open(os.path.join(dp, 'index.html'), encoding='utf-8').read()
        if re.search(r'http-equiv="refresh"', html, re.I):
            continue  # redirect stub
        w = main_text(html)
        pages[url] = (w, shingles(w))

clusters = collections.defaultdict(list)
for u in pages:
    clusters[cluster_of(u)].append(u)

out = csv.writer(sys.stdout)
out.writerow(['url', 'cluster', 'words', 'max_sim', 'nearest_neighbour', 'unique_ratio'])
for c, urls in sorted(clusters.items()):
    freq = collections.Counter()
    for u in urls:
        freq.update(pages[u][1])
    for u in sorted(urls):
        s = pages[u][1]
        best, nn = 0.0, ''
        for v in urls:
            if v == u: continue
            t = pages[v][1]
            if not s or not t: continue
            j = len(s & t) / len(s | t)
            if j > best: best, nn = j, v
        uniq = sum(1 for x in s if freq[x] == 1) / len(s) if s else 0
        out.writerow([u, c, len(pages[u][0]), f'{best:.3f}', nn, f'{uniq:.3f}'])
