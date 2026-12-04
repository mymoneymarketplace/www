#!/usr/bin/env node
/**
 * build-editorial.js -- render hand-authored editorial pages
 * (resources hub, HELOC, real estate financing, calculators) from
 * content/pages/*.js into <path>/index.html.
 *
 * Each content module exports one page object:
 *   {
 *     path: '/heloc/',                     // trailing slash, required
 *     title, metaDesc,                     // <=60 / <=155 chars (editorial rule)
 *     h1, kicker, dek,
 *     crumbs: [['Resources','/resources/'], ...]   // Home is implicit; current page last (no href)
 *     published: 'YYYY-MM-DD', modified: 'YYYY-MM-DD',
 *     type: 'article' | 'hub' | 'calculator',
 *     body: '<html>',                      // may contain {{CTA:brand:key}} tokens
 *     faqs: [{q, a}],                      // optional; emitted as FAQPage JSON-LD
 *     related: [{href, title, desc}],      // only pages that exist (checked at build)
 *     extraHead, extraScript               // optional
 *   }
 *
 * CTA tokens: {{CTA:heloc:<key>}}, {{CTA:lendmate:<key>}}, {{CTA:fundrock:<key>}}.
 * Every CTA carries the affiliation disclosure, rel="nofollow sponsored noopener",
 * UTM parameters, and a data-cta label used by /assets/site.js click tracking.
 *
 * Usage: node scripts/build-editorial.js          # build all
 *        node scripts/build-editorial.js --check  # build to memory, verify links only
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://mymoneymarketplace.com';
const LOGO = 'https://assets.cdn.filesafe.space/ViERfxWPyzGokVuzinGu/media/69ded38080b446d0fb84f50e.png';
const CONTENT_DIR = path.join(ROOT, 'content', 'pages');

const BRANDS = {
    heloc: {
        name: 'National HELOC', url: 'https://nationalheloc.com/',
        heading: 'Explore HELOC options',
        text: 'National HELOC reviews home equity requests and shows HELOC and fixed home equity options from one application. Rates, line amounts and eligibility depend on your property, credit and income, and are set by the lender.',
        button: 'Explore HELOC Options',
    },
    lendmate: {
        name: 'Lendmate Capital', url: 'https://lendmatecapital.com/',
        heading: 'Compare business funding options',
        text: 'Lendmate Capital reviews business funding requests, including term loans, lines of credit, SBA and equipment financing. Amounts, rates and timing are set during review and are not guaranteed.',
        button: 'Compare Business Funding Options',
    },
    fundrock: {
        name: 'FundRock Capital', url: 'https://fundrockcapital.com/',
        heading: 'Explore investment property financing',
        text: 'FundRock Capital is a private real estate lender offering DSCR, fix-and-flip, bridge, new construction and commercial financing for investors. Terms depend on the property, the deal and the borrower.',
        button: 'Explore Investment Property Financing',
    },
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ENT = { '&rsquo;': '\u2019', '&lsquo;': '\u2018', '&ldquo;': '\u201c', '&rdquo;': '\u201d', '&mdash;': '\u2014', '&ndash;': '\u2013', '&times;': '\u00d7', '&divide;': '\u00f7', '&rarr;': '\u2192', '&nbsp;': ' ', '&amp;': '&' };
const decode = s => String(s).replace(/&[a-z]+;/g, e => ENT[e] || e);
const stripTags = s => decode(String(s).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

function cta(brandKey, key, pageSlug) {
    const b = BRANDS[brandKey];
    if (!b) throw new Error(`unknown CTA brand ${brandKey}`);
    const href = `${b.url}?utm_source=mmm&amp;utm_medium=referral&amp;utm_campaign=${pageSlug}&amp;utm_content=${key}`;
    return `<div class="cta-box">
    <h3>${b.heading}</h3>
    <p>${b.text}</p>
    <a class="cta-btn" href="${href}" rel="nofollow sponsored noopener" target="_blank" data-cta="${brandKey}-${pageSlug}-${key}">${b.button} &rarr;</a>
    <p class="affil">Affiliated company: My Money Marketplace has an affiliated business relationship with ${b.name} and may benefit if you use its services. This is not an independent recommendation. <a href="/disclosures/">Disclosures</a>.</p>
</div>`;
}

function header() {
    return `<header class="header">
    <div class="header-inner">
        <a href="/" class="header-logo"><img src="${LOGO}" alt="My Money Marketplace" width="180" height="32"></a>
        <nav class="header-nav">
            <a href="/credit-cards/" class="header-link">Credit Cards</a>
            <a href="/business-loans/" class="header-link">Business Loans</a>
            <a href="/heloc/" class="header-link">HELOC</a>
            <a href="/real-estate-financing/" class="header-link">Real Estate</a>
            <a href="/resources/" class="header-link">Resources</a>
            <button class="mobile-toggle" aria-label="Menu"><span></span><span></span><span></span></button>
        </nav>
    </div>
</header>`;
}

function footer() {
    return `<footer class="footer">
    <div class="container">
        <div class="footer-grid">
            <div><h4>Home Equity &amp; Real Estate</h4><a href="/heloc/">HELOC Guide</a><a href="/calculators/heloc/">HELOC Calculator</a><a href="/real-estate-financing/">Real Estate Investor Financing</a><a href="/calculators/dscr/">DSCR Calculator</a></div>
            <div><h4>Business Financing</h4><a href="/business-loans/">Business Loans</a><a href="/sba-loans/">SBA Loans</a><a href="/equipment-financing/">Equipment Financing</a><a href="/line-of-credit/">Line of Credit</a><a href="/working-capital/">Working Capital</a></div>
            <div><h4>Consumer</h4><a href="/credit-cards/">Credit Cards</a><a href="/personal-loans/">Personal Loans</a><a href="/savings/">Savings</a><a href="/resources/">All Resources</a></div>
            <div><h4>About</h4><p>My Money Marketplace publishes financial education and comparison guides. We have affiliated business relationships with Lendmate Capital, National HELOC and FundRock Capital, and we may receive compensation when you click links to partner products. We do not originate loans and do not provide financial, legal or tax advice.</p><a href="/disclosures/">Disclosures</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a></div>
        </div>
    </div>
    <div class="footer-bottom"><div class="container">&copy; 2026 My Money Marketplace. All rights reserved.</div></div>
</footer>`;
}

const CLARITY = `<script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "xmyn125cca");</script>`;

function render(p) {
    const url = SITE + p.path;
    const slug = p.path.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
    const body = p.body.replace(/\{\{CTA:(\w+):([\w-]+)\}\}/g, (_, b, k) => cta(b, k, slug));
    const crumbs = [['Home', '/'], ...p.crumbs];
    const crumbHtml = crumbs.map((c, i) => i === crumbs.length - 1
        ? `<li><span aria-current="page">${esc(c[0])}</span></li>`
        : `<li><a href="${c[1]}">${esc(c[0])}</a></li>`).join('');
    const graph = [
        { '@type': 'Organization', name: 'My Money Marketplace', url: SITE + '/', logo: LOGO },
        { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: SITE + (c[1] || p.path) })) },
    ];
    if (p.type === 'hub') {
        graph.push({ '@type': 'CollectionPage', name: p.h1, description: p.metaDesc, url });
    } else {
        graph.push({ '@type': 'Article', headline: p.h1, description: p.metaDesc,
            author: { '@type': 'Organization', name: 'My Money Marketplace', url: SITE + '/' },
            publisher: { '@type': 'Organization', name: 'My Money Marketplace', logo: { '@type': 'ImageObject', url: LOGO } },
            datePublished: p.published, dateModified: p.modified, mainEntityOfPage: url });
    }
    if (p.type === 'calculator') {
        graph.push({ '@type': 'WebApplication', name: p.h1, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
    }
    if (p.faqs && p.faqs.length) {
        graph.push({ '@type': 'FAQPage', mainEntity: p.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) } })) });
    }
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
    const faqHtml = (p.faqs && p.faqs.length) ? `<section class="faq"><div class="narrow"><h2>Frequently asked questions</h2>
${p.faqs.map(f => `<details><summary>${esc(f.q)}</summary><div><p>${f.a}</p></div></details>`).join('\n')}
</div></section>` : '';
    const relHtml = (p.related && p.related.length) ? `<section class="related"><div class="container"><h2>Related resources</h2><div class="card-grid">
${p.related.map(r => `<a class="rcard" href="${r.href}"><strong>${r.title}</strong><span>${r.desc}</span></a>`).join('\n')}
</div></div></section>` : '';
    const dateLine = p.type === 'hub' ? '' :
        `<p class="byline">By the My Money Marketplace editorial team &middot; Published ${fmtDate(p.published)}${p.modified !== p.published ? ` &middot; Updated ${fmtDate(p.modified)}` : ''}</p>`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${CLARITY}
    <title>${esc(p.title)}</title>
    <meta name="description" content="${esc(p.metaDesc)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${p.type === 'hub' ? 'website' : 'article'}">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(p.metaDesc)}">
    <meta property="og:url" content="${url}">
    <meta property="og:site_name" content="My Money Marketplace">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/site.css">
    <script type="application/ld+json">${ld}</script>
${p.extraHead || ''}</head>
<body>
${header()}
<nav class="breadcrumb" aria-label="Breadcrumb"><div class="container"><ol>${crumbHtml}</ol></div></nav>
<section class="hero"><div class="narrow">
    ${p.kicker ? `<span class="kicker">${esc(p.kicker)}</span>` : ''}
    <h1>${p.h1}</h1>
    <p class="dek">${p.dek}</p>
    ${dateLine}
</div></section>
<article class="prose"><div class="narrow">
${body}
</div></article>
${faqHtml}
${relHtml}
${footer()}
${p.extraScript || ''}
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

function fmtDate(d) {
    const [y, m, day] = d.split('-').map(Number);
    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + day + ', ' + y;
}

function exists(href) {
    if (!href.startsWith('/') || href.startsWith('//')) return true;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean.endsWith('/')) return false;
    return fs.existsSync(path.join(ROOT, clean, 'index.html'));
}

function main() {
    const check = process.argv.includes('--check');
    const pages = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith('.js')).sort()
        .map(f => require(path.join(CONTENT_DIR, f)));
    const planned = new Set(pages.map(p => p.path));
    const problems = [];
    for (const p of pages) {
        if (!/^\/.*\/$/.test(p.path)) problems.push(`${p.path}: path must start and end with /`);
        if (p.title.length > 60) problems.push(`${p.path}: title ${p.title.length} chars (>60)`);
        if (p.metaDesc.length > 155) problems.push(`${p.path}: metaDesc ${p.metaDesc.length} chars (>155)`);
        const html = render(p);
        for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
            const h = m[1];
            if (h.startsWith('/assets/')) continue;
            if (!(planned.has(h.split('#')[0]) || exists(h))) problems.push(`${p.path}: broken internal link ${h}`);
        }
        if (!check) {
            const out = path.join(ROOT, p.path, 'index.html');
            fs.mkdirSync(path.dirname(out), { recursive: true });
            fs.writeFileSync(out, html);
        }
    }
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`${check ? 'checked' : 'built'} ${pages.length} editorial pages`);
}

if (require.main === module) main();
module.exports = { render, BRANDS };
