// Visual audit: every sitemap page at desktop 1280 and mobile 390, served from disk (no network).
// Records layout metrics + first-screen screenshots. usage: node scripts/qa/visual-audit.js <outdir> [root]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2]; const ROOT = process.argv[3] || '/home/user/www';
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
const urls = [...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/mymoneymarketplace\.com(\/[^<]*)<\/loc>/g)].map(m => m[1]);
fs.mkdirSync(OUT + '/shots', { recursive: true });
const metricsFn = () => {
  const cs = e => e ? getComputedStyle(e) : null;
  const h1 = document.querySelector('h1'), body = document.body, p = document.querySelector('main p, article p, section p, p');
  const btnSel = 'a.btn, button, .btn, a[class*="cta"], a[class*="button"], .apply-btn, .cta-button';
  const btnColors = [...new Set([...document.querySelectorAll(btnSel)].filter(e => e.offsetParent).map(e => cs(e).backgroundColor).filter(c => c !== 'rgba(0, 0, 0, 0)'))];
  const imgs = [...document.images];
  const wide = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1 && cs(e).position !== 'fixed').slice(0, 3).map(e => e.tagName + '.' + (e.className || '').toString().slice(0, 30));
  const main = document.querySelector('main, article, .container, .content') || body;
  const fontFams = [...new Set([...document.querySelectorAll('h1,h2,h3,p,a,li,td,button')].slice(0, 400).map(e => cs(e).fontFamily.split(',')[0].replace(/"/g, '')))];
  const header = document.querySelector('header'); const footer = document.querySelector('footer');
  return {
    docW: document.documentElement.scrollWidth, vw: window.innerWidth, height: document.documentElement.scrollHeight,
    overflowEls: wide,
    h1Count: document.querySelectorAll('h1').length, h1Size: h1 ? cs(h1).fontSize : null, h1Font: h1 ? cs(h1).fontFamily.split(',')[0] : null,
    bodySize: p ? cs(p).fontSize : null, bodyLH: p ? cs(p).lineHeight : null, pColor: p ? cs(p).color : null,
    fonts: fontFams, btnColors,
    header: !!header, headerH: header ? Math.round(header.getBoundingClientRect().height) : 0,
    logo: (document.querySelector('header img') || {}).src || (header && header.querySelector('.logo,[class*="logo"]') ? 'text-logo' : null),
    navLinks: header ? [...header.querySelectorAll('nav a, .nav a, .header-nav a')].map(a => a.textContent.trim()).filter(Boolean).slice(0, 12) : [],
    footer: !!footer, footerLinks: footer ? footer.querySelectorAll('a').length : 0,
    breadcrumb: !!document.querySelector('nav[aria-label*="readcrumb"], .breadcrumb, .breadcrumbs'),
    images: imgs.length, imgsNoAlt: imgs.filter(i => !i.hasAttribute('alt')).length, brokenImgs: imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src).slice(0, 3),
    contentImgs: imgs.filter(i => !i.closest('header,footer') && i.naturalWidth > 200).length,
    tables: document.querySelectorAll('table').length,
    tablesOverflow: [...document.querySelectorAll('table')].filter(t => t.getBoundingClientRect().width > window.innerWidth).length,
    mainW: Math.round(main.getBoundingClientRect().width), textMaxW: p ? Math.round(p.getBoundingClientRect().width) : 0,
    ctas: document.querySelectorAll('a[href*="lendmatecapital.com"],a[href*="nationalheloc.com"],a[href*="fundrockcapital.com"],a[href*="cardratings.com"]').length,
    forms: document.querySelectorAll('form').length, inputs: document.querySelectorAll('input,select').length,
    radius: [...new Set([...document.querySelectorAll('[class*="card"]')].slice(0, 30).map(e => cs(e).borderRadius))],
  };
};
(async () => {
  const b = await chromium.launch();
  const results = {};
  for (const [label, vp] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
    await ctx.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.hostname !== 'mmm.test') return route.abort();
      let f = path.join(ROOT, decodeURIComponent(u.pathname));
      if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) return route.fulfill({ status: 404, contentType: 'text/html', body: fs.readFileSync(path.join(ROOT, '404.html')) });
      route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
    const page = await ctx.newPage();
    for (const u of urls) {
      const errs = []; const onErr = e => errs.push(e.message); page.on('pageerror', onErr);
      const r = await page.goto('http://mmm.test' + u, { waitUntil: 'load' });
      await page.waitForTimeout(80);
      const m = await page.evaluate(metricsFn);
      m.status = r.status(); m.errors = errs; page.off('pageerror', onErr);
      (results[u] ||= {})[label] = m;
      const slug = (u.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home');
      await page.screenshot({ path: `${OUT}/shots/${slug}.${label}.jpg`, type: 'jpeg', quality: 55, fullPage: label === 'desktop' ? false : false });
    }
    await ctx.close();
  }
  fs.writeFileSync(OUT + '/metrics.json', JSON.stringify(results, null, 1));
  await b.close();
  console.log('pages', Object.keys(results).length);
})();
