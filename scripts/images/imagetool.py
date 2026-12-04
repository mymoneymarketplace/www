#!/usr/bin/env python3
"""Image sourcing + optimisation tool for mymoneymarketplace.com.

Every photo on the site goes through this tool so that its source, licence and
attribution are recorded in data/images.json and IMAGE_LICENSES.csv.

Sources it understands:
  * Openverse (api.openverse.org): openly licensed images. Only CC0, Public
    Domain Mark and CC BY are accepted (no NC/ND, and no BY-SA so cropping
    cannot create share-alike obligations).
  * Pexels: an existing photo already used on the site (Pexels License).
  * owner: an image supplied by the site owner (provenance recorded as given).

Commands
  search  "<query>" [--n 12] [--sheet out.jpg]      list candidates + contact sheet
  add     <openverse_id> <key> --alt "..." [--pages /a/,/b/] [--aspect 3:2] [--focus 0.5,0.5]
  add-pexels <pexels_id> <key> --alt "..." --photographer "Name" [...]
  add-owner  <file> <key> --alt "..." --provenance "..." [...]
  csv     rebuild IMAGE_LICENSES.csv from data/images.json

Output: assets/img/<key>-<w>.webp for w in (480, 960, 1440) that the source
supports, plus data/images.json entries consumed by build scripts.
"""
import argparse, csv, datetime, io, json, os, sys, urllib.parse, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MANIFEST = os.path.join(ROOT, 'data', 'images.json')
CSV_OUT = os.path.join(ROOT, 'IMAGE_LICENSES.csv')
IMG_DIR = os.path.join(ROOT, 'assets', 'img')
WIDTHS = (480, 960, 1440)
OK_LICENSES = {'cc0', 'pdm', 'by'}
LICENSE_URLS = {'cc0': 'https://creativecommons.org/publicdomain/zero/1.0/',
                'pdm': 'https://creativecommons.org/publicdomain/mark/1.0/'}
UA = {'User-Agent': 'mmm-imagetool/1.0'}


def get(url, binary=False, tries=5):
    import time, urllib.error
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:  # Openverse rate limit: back off and retry
            if e.code != 429 or i == tries - 1:
                raise
            time.sleep(int(e.headers.get('Retry-After') or 0) or 15 * (i + 1))


def load():
    return json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}


def update(key, entry):
    """Locked read-modify-write so parallel runs cannot clobber each other."""
    import fcntl
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST + '.lock', 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        m = load(); m[key] = entry; save(m)


def save(m):
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    json.dump(dict(sorted(m.items())), open(MANIFEST, 'w'), indent=1, ensure_ascii=False)
    write_csv(m)


def write_csv(m):
    cols = ['key', 'files', 'pages', 'alt', 'source', 'source_id', 'title', 'creator', 'creator_url',
            'license', 'license_url', 'landing_url', 'provider', 'attribution', 'modifications', 'retrieved']
    with open(CSV_OUT, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(cols)
        for k, v in sorted(m.items()):
            w.writerow([k, ' '.join(v['files']), ' '.join(v.get('pages', []))] + [v.get(c, '') for c in cols[3:]])


def crop_resize(raw, key, aspect, focus):
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
    W, H = im.size
    if aspect:
        a, b = (float(x) for x in aspect.split(':'))
        target = a / b
        fx, fy = focus
        if W / H > target:  # too wide: crop width
            nw = int(H * target); x = int(min(max(fx * W - nw / 2, 0), W - nw)); im = im.crop((x, 0, x + nw, H))
        else:
            nh = int(W / target); y = int(min(max(fy * H - nh / 2, 0), H - nh)); im = im.crop((0, y, W, y + nh))
    W, H = im.size
    os.makedirs(IMG_DIR, exist_ok=True)
    files = []
    widths = [w for w in WIDTHS if w <= W] or [W]
    if W > widths[-1] and widths[-1] != W and W < 1440:
        widths.append(W)
    for w in widths:
        h = round(H * w / W)
        out = im.resize((w, h), Image.LANCZOS) if w != W else im
        name = f'{key}-{w}.webp'
        out.save(os.path.join(IMG_DIR, name), 'WEBP', quality=76, method=6)
        files.append(name)
    return files, W, H


def parse_common(a):
    return dict(alt=a.alt, pages=[p for p in (a.pages or '').split(',') if p], aspect=a.aspect,
                focus=tuple(float(x) for x in a.focus.split(',')))


def cmd_search(a):
    q = urllib.parse.quote(a.query)
    url = (f'https://api.openverse.org/v1/images/?q={q}&license=cc0,pdm,by&page_size={a.n}'
           f'&mature=false&size={a.size}' + (f'&aspect_ratio={a.ratio}' if a.ratio else '') + (f'&source={a.source}' if a.source else ''))
    d = get(url)
    res = [r for r in d['results'] if (r.get('license') in OK_LICENSES)]
    from PIL import Image, ImageDraw
    thumbs = []
    for i, r in enumerate(res):
        print(f"[{i}] {r['id']} {r['license']}{r.get('license_version') or ''} {r['provider']} {r.get('width')}x{r.get('height')} | {(r.get('title') or '')[:70]} | {r.get('creator')}")
        if a.sheet:
            try:
                t = Image.open(io.BytesIO(get(f"https://api.openverse.org/v1/images/{r['id']}/thumb/", True))).convert('RGB')
                t.thumbnail((300, 200)); c = Image.new('RGB', (300, 220), 'white'); c.paste(t, (0, 20))
                ImageDraw.Draw(c).text((4, 4), f'[{i}] {r["provider"][:12]}', fill='black'); thumbs.append(c)
            except Exception as e:  # noqa
                print('   thumb failed', e)
    if a.sheet and thumbs:
        cols = 4; rows = (len(thumbs) + cols - 1) // cols
        sheet = Image.new('RGB', (300 * cols, 220 * rows), 'white')
        for i, t in enumerate(thumbs):
            sheet.paste(t, ((i % cols) * 300, (i // cols) * 220))
        sheet.save(a.sheet, quality=70)


def cmd_add(a):
    d = get(f'https://api.openverse.org/v1/images/{a.id}/')
    lic = d['license']
    if lic not in OK_LICENSES:
        sys.exit(f'refused: licence {lic} is not cc0/pdm/by')
    try:
        raw = get(d['url'], True)
    except Exception:
        raw = get(f'https://api.openverse.org/v1/images/{a.id}/thumb/?full_size=true', True)
    c = parse_common(a)
    files, W, H = crop_resize(raw, a.key, c['aspect'], c['focus'])
    entry = dict(files=files, width=W, height=H, alt=c['alt'], pages=c['pages'], source='openverse', source_id=a.id,
                    title=d.get('title') or '', creator=d.get('creator') or '', creator_url=d.get('creator_url') or '',
                    license=f"{lic.upper()} {d.get('license_version') or ''}".strip(),
                    license_url=d.get('license_url') or LICENSE_URLS.get(lic, ''),
                    landing_url=d.get('foreign_landing_url') or '', provider=d.get('provider') or '',
                    attribution=d.get('attribution') or '', attribution_required=(lic == 'by'),
                    modifications=f'cropped to {c["aspect"]}, resized, converted to WebP' if c['aspect'] else 'resized, converted to WebP',
                    retrieved=datetime.date.today().isoformat())
    update(a.key, entry); print('added', a.key, files, entry['license'], entry['creator'])


def cmd_pexels(a):
    raw = get(f'https://images.pexels.com/photos/{a.id}/pexels-photo-{a.id}.jpeg?auto=compress&cs=tinysrgb&w=1600', True)
    c = parse_common(a)
    files, W, H = crop_resize(raw, a.key, c['aspect'], c['focus'])
    entry = dict(files=files, width=W, height=H, alt=c['alt'], pages=c['pages'], source='pexels', source_id=a.id,
                    title=a.title or '', creator=a.photographer or '', creator_url='',
                    license='Pexels License', license_url='https://www.pexels.com/license/',
                    landing_url=f'https://www.pexels.com/photo/{a.id}/', provider='pexels',
                    attribution=(f'Photo by {a.photographer} on Pexels' if a.photographer else 'Photo from Pexels'),
                    attribution_required=False, modifications='cropped, resized, converted to WebP; previously hotlinked',
                    retrieved=datetime.date.today().isoformat())
    update(a.key, entry); print('added', a.key, files)


def cmd_owner(a):
    c = parse_common(a)
    files, W, H = crop_resize(open(a.file, 'rb').read(), a.key, c['aspect'], c['focus'])
    entry = dict(files=files, width=W, height=H, alt=c['alt'], pages=c['pages'], source='owner', source_id=a.source_id or '',
                    title=a.title or '', creator=a.creator or 'Site owner', creator_url='', license=a.license,
                    license_url=a.license_url or '', landing_url=a.landing or '', provider='owner',
                    attribution='', attribution_required=False, modifications='cropped, resized, converted to WebP',
                    provenance=a.provenance, retrieved=datetime.date.today().isoformat())
    update(a.key, entry); print('added', a.key, files)


def main():
    p = argparse.ArgumentParser(); s = p.add_subparsers(dest='cmd', required=True)
    x = s.add_parser('search'); x.add_argument('query'); x.add_argument('--n', type=int, default=12)
    x.add_argument('--sheet'); x.add_argument('--size', default='large'); x.add_argument('--ratio', default='wide')
    x.add_argument('--source', default='stocksnap,rawpixel', help='comma list of Openverse providers; empty = all')
    def common(x):
        x.add_argument('key'); x.add_argument('--alt', required=True); x.add_argument('--pages')
        x.add_argument('--aspect', default='3:2'); x.add_argument('--focus', default='0.5,0.5')
    x = s.add_parser('add'); x.add_argument('id'); common(x)
    x = s.add_parser('add-pexels'); x.add_argument('id'); common(x); x.add_argument('--photographer'); x.add_argument('--title')
    x = s.add_parser('add-owner'); x.add_argument('file'); common(x)
    for k in ('provenance', 'license'):
        x.add_argument('--' + k, required=True)
    for k in ('license-url', 'landing', 'title', 'creator', 'source-id'):
        x.add_argument('--' + k)
    s.add_parser('csv')
    a = p.parse_args()
    {'search': cmd_search, 'add': cmd_add, 'add-pexels': cmd_pexels, 'add-owner': cmd_owner,
     'csv': lambda a: write_csv(load())}[a.cmd](a)


if __name__ == '__main__':
    main()
