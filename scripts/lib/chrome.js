/**
 * chrome.js: the single source of the global site chrome and shared
 * components (DESIGN_SYSTEM.md). Used by build-editorial.js, build-404.js and
 * apply-design-system.js, so every page renders the same header, navigation,
 * breadcrumbs, footer, photos and partner CTA panels.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { icon } = require('./icons');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = 'https://mymoneymarketplace.com';
const CSS_VERSION = '20261207';
// Legacy absolute logo URL is still referenced by existing JSON-LD (unchanged).
const LOGO_URL = 'https://assets.cdn.filesafe.space/ViERfxWPyzGokVuzinGu/media/69ded38080b446d0fb84f50e.png';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- Navigation (only live destinations) ---------- */
const NAV = [
    { label: 'Credit Cards', href: '/credit-cards/', match: '/credit-cards/', links: [
        ['Cash back cards', '/credit-cards/cash-back/', 'Earn money back on everyday spending'],
        ['Travel rewards cards', '/credit-cards/travel-rewards/', 'Points and miles for trips'],
        ['0% APR cards', '/credit-cards/0-apr/', 'Intro APR on purchases'],
        ['Balance transfer cards', '/credit-cards/balance-transfer/', 'Move high-interest debt'],
        ['Business credit cards', '/credit-cards/business/', 'Cards for business spending'],
        ['Cards by profession', '/credit-cards/#audiences', 'Nurses, teachers, drivers and more'],
    ], all: ['All credit cards', '/credit-cards/'] },
    { label: 'Business Loans', href: '/business-loans/', match: ['/business-loans/', '/sba-loans/', '/equipment-financing/', '/line-of-credit/', '/working-capital/'], links: [
        ['Business loans guide', '/business-loans/', 'Compare business financing types'],
        ['SBA loans', '/sba-loans/', '7(a), 504 and microloans by industry'],
        ['Equipment financing', '/equipment-financing/', 'Finance machinery and vehicles'],
        ['Business line of credit', '/line-of-credit/', 'Flexible revolving capital'],
        ['Working capital', '/working-capital/', 'Cover payroll and cash-flow gaps'],
    ], all: ['All business financing', '/business-loans/'] },
    { label: 'HELOC', href: '/heloc/', match: ['/heloc/', '/calculators/heloc/'], links: [
        ['HELOC guide', '/heloc/', 'How a home equity line of credit works'],
        ['HELOC requirements', '/heloc/requirements/', 'What lenders check'],
        ['HELOC vs. cash-out refinance', '/heloc/heloc-vs-cash-out-refinance/', 'Which fits your situation'],
        ['HELOC calculator', '/calculators/heloc/', 'Estimate how much you can borrow'],
    ], all: ['Home equity hub', '/heloc/'] },
    { label: 'Real Estate', href: '/real-estate-financing/', match: ['/real-estate-financing/', '/calculators/dscr/'], links: [
        ['Investor financing guide', '/real-estate-financing/', 'DSCR, fix-and-flip, bridge, construction'],
        ['DSCR calculator', '/calculators/dscr/', 'Check a rental’s debt coverage'],
    ], all: ['Real estate financing', '/real-estate-financing/'] },
    { label: 'Resources', href: '/resources/', match: ['/resources/', '/calculators/', '/personal-loans/', '/savings/'], links: [
        ['All guides & resources', '/resources/', 'Every guide by topic'],
        ['Financial calculators', '/calculators/', 'HELOC and DSCR calculators'],
        ['Personal loans', '/personal-loans/', 'Consolidation, home improvement, medical'],
        ['Savings accounts', '/savings/', 'High-yield savings, money market, CDs'],
    ], all: ['Browse all resources', '/resources/'] },
];

function isCurrent(item, route) {
    const m = Array.isArray(item.match) ? item.match : [item.match];
    // Calculators hub belongs to Resources; specific calculators to their topic.
    if (route.startsWith('/calculators/') && route !== '/calculators/') return m.includes(route);
    return m.some(x => route.startsWith(x));
}

function logoImg(h = 40) {
    return `<img src="/assets/brand/logo-${h === 40 ? 80 : 80}.webp" alt="My Money Marketplace" width="${Math.round(h * 299 / 80)}" height="${h}">`;
}

// cta (optional): a partner button carried over unchanged from a legacy page header
// { href, label, rel, cls } -- href/rel exactly as they were, so UTM/affiliate tracking is preserved.
function header(route = '/', cta = null) {
    const items = NAV.map((n, i) => {
        const cur = isCurrent(n, route);
        const panel = n.links.map(([t, h, d]) => `<a href="${h}">${esc(t)}<small>${esc(d)}</small></a>`).join('')
            + `<a class="all" href="${n.all[1]}">${esc(n.all[0])} &rarr;</a>`;
        return `<div class="mmm-nav__item"><a class="mmm-nav__link" href="${n.href}"${cur ? ' aria-current="true"' : ''} aria-haspopup="true" aria-expanded="false" data-nav="${i}">${esc(n.label)}${icon('chevron-down', 16)}</a><div class="mmm-nav__panel">${panel}</div></div>`;
    }).join('');
    return `<!--mmm:header--><a class="skip-link" href="#main">Skip to content</a>
<header class="mmm-header">
<div class="mmm-header__inner">
<a class="mmm-logo" href="/" aria-label="My Money Marketplace home">${logoImg(40)}</a>
<nav class="mmm-nav" aria-label="Primary">${items}${cta ? `<a class="mmm-nav__partner" href="${cta.href}" rel="${cta.rel}" data-cta="header-mobile">${cta.label}</a>` : ''}</nav>
<div class="mmm-header__tools">${cta ? `<a class="mmm-btn-partner" href="${cta.href}" rel="${cta.rel}" data-cta="header">${cta.label}</a>` : ''}<a class="mmm-btn-tool" href="/calculators/" aria-label="Financial calculators">${icon('calculator', 16)}<span>Calculators</span></a></div>
<button class="mmm-menu-btn" type="button" aria-label="Open menu" aria-expanded="false">${icon('menu', 24)}</button>
</div>
</header><!--/mmm:header-->`;
}

function crumbs(items) { // items: [[label, href|null], ...] including Home
    const li = items.map((c, i) => i === items.length - 1 || !c[1]
        ? `<li><span aria-current="page">${c[0]}</span></li>`
        : `<li><a href="${c[1]}">${c[0]}</a></li>`).join('');
    return `<!--mmm:crumbs--><nav class="mmm-crumbs" aria-label="Breadcrumb"><ol>${li}</ol></nav><!--/mmm:crumbs-->`;
}

// Superset of every disclosure the legacy page footers carried (advertiser disclosure from the card pages,
// SBA origination note from the SBA/product pages, "not a lender" note from the business-loans hub).
const DISCLOSURE = '<strong>Disclosure:</strong> My Money Marketplace is a free financial education and information platform designed to help individuals, business owners and real estate investors make informed financial decisions. We do not receive referral fees, affiliate commissions or other compensation from the financial companies featured on our platform. My Money Marketplace has affiliated business relationships with National HELOC, Lendmate Capital and FundRock Capital. Links to these companies are provided as resources for visitors exploring financing options. My Money Marketplace is not a lender and does not make lending decisions. We do not originate loans, including SBA loans; SBA loan applications are processed through SBA-authorized lenders. Information provided on this website is for educational purposes and does not constitute financial, legal or tax advice. Rates, terms and eligibility are set by each provider and can change without notice; review the full terms on the provider&rsquo;s website before applying.';

function footer() {
    const col = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
    return `<!--mmm:footer--><footer class="mmm-footer">
<div class="mmm-footer__top">
<div class="mmm-footer__brand">${logoImg(40)}<p>Clear, practical guides to credit cards, business financing, home equity and real estate investing, with calculators to check the numbers yourself.</p></div>
${col('Credit Cards', [['All credit cards', '/credit-cards/'], ['Cash back', '/credit-cards/cash-back/'], ['Travel rewards', '/credit-cards/travel-rewards/'], ['0% APR', '/credit-cards/0-apr/'], ['Business cards', '/credit-cards/business/']])}
${col('Business', [['Business loans', '/business-loans/'], ['SBA loans', '/sba-loans/'], ['Equipment financing', '/equipment-financing/'], ['Line of credit', '/line-of-credit/'], ['Working capital', '/working-capital/']])}
${col('Home &amp; Real Estate', [['HELOC guide', '/heloc/'], ['HELOC requirements', '/heloc/requirements/'], ['HELOC calculator', '/calculators/heloc/'], ['Investor financing', '/real-estate-financing/'], ['DSCR calculator', '/calculators/dscr/']])}
${col('Company', [['All resources', '/resources/'], ['Personal loans', '/personal-loans/'], ['Savings', '/savings/'], ['About us', '/about/'], ['Editorial standards', '/editorial-standards/'], ['Contact', '/contact/'], ['Disclosures', '/disclosures/'], ['Privacy', '/privacy/'], ['Terms', '/terms/']])}
</div>
<div class="mmm-footer__legal"><div><p>${DISCLOSURE} <a href="/disclosures/">Read our disclosures</a>.</p><p>&copy; 2026 My Money Marketplace. All rights reserved.</p></div></div>
</footer><!--/mmm:footer-->`;
}

/** <head> additions shared by every page (stylesheet, icons, theme). */
function headAssets() {
    return `<!--mmm:head--><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/favicon-32.png"><link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png"><meta name="theme-color" content="#12294b"><link rel="stylesheet" href="/assets/mmm.css?v=${CSS_VERSION}"><!--/mmm:head-->`;
}

/* ---------- Photography ---------- */
let IMAGES = null;
function images() {
    if (!IMAGES) {
        const f = path.join(ROOT, 'data', 'images.json');
        IMAGES = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
    }
    return IMAGES;
}
function resetImages() { IMAGES = null; }
function imageForRoute(route) {
    const m = images();
    const k = Object.keys(m).find(k => (m[k].pages || [])[0] === route) || Object.keys(m).find(k => (m[k].pages || []).includes(route));
    return k || null;
}
function credit(img) {
    if (img.source === 'owner') return '';
    const by = img.creator ? (img.creator_url ? `<a href="${esc(img.creator_url)}" rel="nofollow noopener" target="_blank">${esc(img.creator)}</a>` : esc(img.creator)) : '';
    const src = img.landing_url ? `<a href="${esc(img.landing_url)}" rel="nofollow noopener" target="_blank">${esc(provName(img.provider))}</a>` : esc(provName(img.provider));
    const lic = img.license_url ? `<a href="${esc(img.license_url)}" rel="nofollow noopener" target="_blank">${esc(img.license)}</a>` : esc(img.license);
    return `Photo${by ? ': ' + by : ''} via ${src} (${lic})`;
}
function provName(p) { return ({ stocksnap: 'StockSnap', rawpixel: 'rawpixel', flickr: 'Flickr', wikimedia: 'Wikimedia Commons', pexels: 'Pexels' })[p] || p; }
/**
 * picture(key, {sizes, eager, cls, caption}) -> <figure> with srcset.
 * eager=true for the LCP hero image; everything else lazy-loads.
 */
function picture(key, o = {}) {
    const img = images()[key];
    if (!img) return '';
    const files = img.files;
    const w = f => parseInt(f.match(/-(\d+)\.webp$/)[1], 10);
    const srcset = files.map(f => `/assets/img/${f} ${w(f)}w`).join(', ');
    const mid = files.find(f => w(f) >= 900) || files[files.length - 1];
    const ratio = img.height / img.width;
    const width = w(files[files.length - 1]);
    const attrs = o.eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
    const cap = credit(img);
    return `<figure class="photo${o.cls ? ' ' + o.cls : ''}"><img src="/assets/img/${mid}" srcset="${srcset}" sizes="${o.sizes || '(max-width: 900px) 100vw, 560px'}" width="${width}" height="${Math.round(width * ratio)}" alt="${esc(img.alt)}" ${attrs}>${o.noCaption ? '' : (cap ? `<figcaption>${cap}</figcaption>` : '')}</figure>`;
}
function imgTag(key, o = {}) { // bare <img> for cards
    const img = images()[key];
    if (!img) return '';
    const w = f => parseInt(f.match(/-(\d+)\.webp$/)[1], 10);
    const small = img.files.find(f => w(f) >= 480) || img.files[0];
    const srcset = img.files.map(f => `/assets/img/${f} ${w(f)}w`).join(', ');
    return `<img src="/assets/img/${small}" srcset="${srcset}" sizes="${o.sizes || '(max-width: 640px) 100vw, 380px'}" width="480" height="${Math.round(480 * img.height / img.width)}" alt="${o.decorative ? '' : esc(img.alt)}" loading="lazy" decoding="async">`;
}

/* ---------- Affiliated partner CTA panel ---------- */
const BRANDS = {
    heloc: { name: 'National HELOC', url: 'https://nationalheloc.com/', icon: 'house', heading: 'Explore HELOC options',
        text: 'National HELOC reviews home equity requests and shows HELOC and fixed home equity options from one application. Rates, line amounts and eligibility depend on your property, credit and income, and are set by the lender.',
        button: 'Explore HELOC options' },
    lendmate: { name: 'Lendmate Capital', url: 'https://lendmatecapital.com/', icon: 'briefcase', heading: 'Compare business funding options',
        text: 'Lendmate Capital reviews business funding requests, including term loans, lines of credit, SBA and equipment financing. Amounts, rates and timing are set during review and are not guaranteed.',
        button: 'Compare business funding options' },
    fundrock: { name: 'FundRock Capital', url: 'https://fundrockcapital.com/', icon: 'building-2', heading: 'Explore investment property financing',
        text: 'FundRock Capital is a private real estate lender offering DSCR, fix-and-flip, bridge, new construction and commercial financing for investors. Terms depend on the property, the deal and the borrower.',
        button: 'Explore investment property financing' },
};
function ctaPanel(brandKey, key, pageSlug, over = {}) {
    const b = BRANDS[brandKey];
    if (!b) throw new Error(`unknown CTA brand ${brandKey}`);
    const href = `${b.url}?utm_source=mmm&amp;utm_medium=referral&amp;utm_campaign=${pageSlug}&amp;utm_content=${key}`;
    return `<aside class="cta-panel cta-panel--${brandKey}" aria-label="Affiliated partner">
<div class="cta-panel__icon">${icon(b.icon, 26)}</div>
<div><h3>${over.heading || b.heading}</h3><p>${over.text || b.text}</p>
<a class="btn btn--primary" href="${href}" rel="nofollow sponsored noopener" target="_blank" data-cta="${brandKey}-${pageSlug}-${key}">${over.button || b.button} ${icon('arrow-right', 18)}</a></div>
<p class="affil">Affiliated company: My Money Marketplace has an affiliated business relationship with ${b.name}. This link is provided as a resource for visitors exploring financing options and is not an independent recommendation. <a href="/disclosures/">Disclosures</a>.</p>
</aside>`;
}

module.exports = { SITE, LOGO_URL, NAV, header, footer, crumbs, headAssets, picture, imgTag, imageForRoute, images, resetImages, credit, ctaPanel, BRANDS, esc, icon, DISCLOSURE };
