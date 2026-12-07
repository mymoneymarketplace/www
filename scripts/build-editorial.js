#!/usr/bin/env node
/**
 * build-editorial.js: renders content/pages/*.js into <path>/index.html with
 * the My Money Marketplace design system. Full schema and publishing process:
 * EDITORIAL_PUBLISHING_GUIDE.md. Short version:
 *
 *   {
 *     path: '/heloc/rates/',               // trailing slash, required, unique
 *     type: 'article' | 'guide' | 'calculator' | 'hub' | 'home',
 *     title, metaDesc,                     // <=60 / <=155 chars (build fails otherwise)
 *     kicker, h1, dek,                     // eyebrow, headline, standfirst
 *     crumbs: [['Resources','/resources/'], ['HELOC rates', null]],  // Home implicit
 *     published: 'YYYY-MM-DD', modified: 'YYYY-MM-DD',
 *     image: 'heloc-rates',                // key in data/images.json (optional; defaults to the image registered for this path)
 *     takeaways: ['...', '...'],           // optional Key takeaways box
 *     toc: true,                           // optional; auto table of contents from <h2 id="..."> (default true for article/guide)
 *     heroActions: [{label, href, style:'primary'|'secondary'}],     // optional (guide/hub)
 *     body: '<html with tokens>',          // see tokens below
 *     faqs: [{q, a}],                      // optional; visible FAQ + FAQPage JSON-LD
 *     sources: [{title, publisher, url}],  // optional; visible Sources list
 *     related: [{href, title, desc}],      // only live pages (verified at build)
 *     sections: [...]                      // hub/home only, see guide
 *     extraHead, extraScript               // optional raw HTML
 *   }
 *
 * Body tokens:
 *   {{CTA:heloc|lendmate|fundrock:<key>}}   disclosed partner panel (UTM + data-cta tracking)
 *   {{IMG:<image-key>|<optional caption>}}   contextual photo with credit
 *   {{BARS:<title>|<label>=<value>=<display>;...|<note>}}  accessible CSS bar chart
 * Tables are wrapped automatically for mobile scrolling.
 *
 * Usage: node scripts/build-editorial.js [--check]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./lib/chrome');
const { icon } = require('./lib/icons');

const ROOT = path.resolve(__dirname, '..');
const SITE = C.SITE;
const CONTENT_DIR = path.join(ROOT, 'content', 'pages');
const esc = C.esc;
const ENT = { '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”', '&mdash;': '—', '&ndash;': '–', '&times;': '×', '&divide;': '÷', '&rarr;': '→', '&nbsp;': ' ', '&amp;': '&' };
const decode = s => String(s).replace(/&[a-z]+;/g, e => ENT[e] || e);
const stripTags = s => decode(String(s).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

const CLARITY = `<script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "xmyn125cca");</script>`;

function fmtDate(d) {
    const [y, m, day] = d.split('-').map(Number);
    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + day + ', ' + y;
}
const slugOf = p => p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
const imgKey = p => p.image === null ? null : (p.image || C.imageForRoute(p.path));
function absImage(key) {
    const im = key && C.images()[key];
    if (!im) return null;
    const f = im.files.find(f => /-(9\d\d|1\d\d\d)\.webp$/.test(f)) || im.files[im.files.length - 1];
    return SITE + '/assets/img/' + f;
}

/* ---------- body tokens ---------- */
function bars(spec) {
    const [title, rows, note] = spec.split('|');
    const items = rows.split(';').map(r => r.split('=')).filter(r => r.length >= 2);
    const max = Math.max(...items.map(r => parseFloat(r[1])));
    const body = items.map(([label, v, disp]) => `<div class="row"><span>${label}</span><span class="bar" aria-hidden="true"><i style="width:${Math.max(2, (parseFloat(v) / max) * 100).toFixed(1)}%"></i></span><b>${disp || v}</b></div>`).join('');
    return `<figure class="barchart"><figcaption>${title}</figcaption>${body}${note ? `<p class="note">${note}</p>` : ''}</figure>`;
}
function renderBody(p) {
    const slug = slugOf(p.path);
    let b = p.body || '';
    b = b.replace(/<div class="toc">[\s\S]*?<\/div>/, ''); // legacy manual TOC: generated now
    b = b.replace(/\{\{CTA:(\w+):([\w-]+)\}\}/g, (_, br, k) => C.ctaPanel(br, k, slug));
    b = b.replace(/\{\{IMG:([\w-]+)(?:\|([^}]*))?\}\}/g, (_, k, cap) => {
        const html = C.picture(k, { sizes: '(max-width: 760px) 100vw, 720px' });
        if (!html) throw new Error(`${p.path}: unknown image ${k}`);
        return cap ? html.replace('<figcaption>', `<figcaption><span>${cap}</span> `) : html;
    });
    b = b.replace(/\{\{BARS:([^}]*)\}\}/g, (_, s) => bars(s));
    b = b.replace(/(<div class="table-wrap">)?\s*<table(?![^>]*data-nowrap)/g, (m, wrapped) => wrapped ? m : '<div class="table-wrap"><table');
    b = b.replace(/<\/table>(?!\s*<\/div>)/g, '</table></div>');
    return b;
}
function tocFrom(html) {
    return [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map(m => [m[1], stripTags(m[2]).replace(/^\d+\.\s+/, '')]);
}

/* ---------- partials ---------- */
function head(p, ld) {
    const url = SITE + p.path;
    const img = absImage(imgKey(p)) || C.LOGO_URL;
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
<meta property="og:type" content="${p.type === 'hub' || p.type === 'home' ? 'website' : 'article'}">
<meta property="og:title" content="${esc(p.ogTitle || p.title)}">
<meta property="og:description" content="${esc(p.metaDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="My Money Marketplace">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.ogTitle || p.title)}">
<meta name="twitter:description" content="${esc(p.metaDesc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
${C.headAssets()}
<script type="application/ld+json">${ld}</script>
${p.extraHead || ''}</head>`;
}

function jsonLd(p) {
    const url = SITE + p.path;
    const crumbs = [['Home', '/'], ...(p.crumbs || [])];
    const img = absImage(imgKey(p));
    const graph = [{ '@type': 'Organization', name: 'My Money Marketplace', url: SITE + '/', logo: C.LOGO_URL }];
    if (p.type === 'home') {
        graph.push({ '@type': 'WebSite', name: 'My Money Marketplace', url: SITE + '/' });
        graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }] });
    } else {
        graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: stripTags(c[0]), item: SITE + (c[1] || p.path) })) });
    }
    if (p.type === 'hub') {
        graph.push({ '@type': 'CollectionPage', name: p.h1Text || stripTags(p.h1), description: p.metaDesc, url });
    } else if (p.type !== 'home') {
        const art = { '@type': 'Article', headline: stripTags(p.h1), description: p.metaDesc,
            author: { '@type': 'Organization', name: 'My Money Marketplace', url: SITE + '/' },
            publisher: { '@type': 'Organization', name: 'My Money Marketplace', logo: { '@type': 'ImageObject', url: C.LOGO_URL } },
            datePublished: p.published, dateModified: p.modified, mainEntityOfPage: url };
        if (img) art.image = img;
        graph.push(art);
    }
    if (p.type === 'calculator') {
        graph.push({ '@type': 'WebApplication', name: stripTags(p.h1), url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
    }
    if (p.faqs && p.faqs.length) {
        graph.push({ '@type': 'FAQPage', mainEntity: p.faqs.map(f => ({ '@type': 'Question', name: stripTags(f.q), acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) } })) });
    }
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function byline(p) {
    if (p.type === 'hub' || p.type === 'home') return '';
    return `<p class="byline"><span>By <b>My Money Marketplace editorial team</b></span><span>Published ${fmtDate(p.published)}</span>${p.modified !== p.published ? `<span>Updated ${fmtDate(p.modified)}</span>` : ''}<span><a href="/disclosures/">Advertiser disclosure</a></span></p>`;
}
function actions(p) {
    if (!p.heroActions || !p.heroActions.length) return '';
    return `<div class="phero__actions">${p.heroActions.map(a => `<a class="btn btn--${a.style || 'primary'}" href="${a.href}"${a.rel ? ` rel="${a.rel}"` : ''}>${a.label}</a>`).join('')}</div>`;
}
function pageHero(p) {
    const k = imgKey(p);
    const photo = k ? C.picture(k, { eager: true, sizes: '(max-width: 900px) 100vw, 540px' }) : '';
    return `<section class="phero${photo ? '' : ' phero--text'}"><div class="phero__inner">
<div>${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ''}<h1>${p.h1}</h1><p class="dek">${p.dek}</p>${byline(p)}${actions(p)}</div>
${photo}
</div></section>`;
}
function faqBlock(p) {
    if (!p.faqs || !p.faqs.length) return '';
    return `<section class="faq-block" aria-labelledby="faq"><h2 id="faq">Frequently asked questions</h2>
${p.faqs.map(f => `<details><summary>${f.q}</summary><div><p>${f.a}</p></div></details>`).join('\n')}
</section>`;
}
function sourcesBlock(p) {
    if (!p.sources || !p.sources.length) return '';
    return `<section class="sources"><h2>Sources</h2><ol>${p.sources.map(s => `<li>${s.publisher ? esc(s.publisher) + ', ' : ''}<a href="${esc(s.url)}" rel="noopener" target="_blank">${s.title}</a>${s.accessed ? ` (accessed ${fmtDate(s.accessed)})` : ''}</li>`).join('')}</ol></section>`;
}
function articleCard(r, o = {}) {
    const k = r.image || C.imageForRoute(r.href.split('#')[0]);
    const img = k ? `<div class="acard__img">${C.imgTag(k, { decorative: true, sizes: o.sizes })}</div>` : '';
    return `<a class="acard${o.horizontal ? ' acard--h' : ''}" href="${r.href}">${img}<div class="acard__body">${r.kicker ? `<p class="kicker">${r.kicker}</p>` : ''}<strong>${r.title}</strong>${r.desc ? `<span>${r.desc}</span>` : ''}</div></a>`;
}
/* ---------- layouts ---------- */
// Tools box (right rail on desktop, in the reading flow on smaller screens). Topic from the path unless the module sets p.tools.
function toolsFor(p) {
    if (p.tools) return p.tools;
    if (p.path.startsWith('/heloc')) return { title: 'Estimate your home equity', text: 'See how much of your equity a lender could let you borrow, and what the payments might be.', label: 'Try the HELOC calculator', href: '/calculators/heloc/' };
    if (p.path.startsWith('/real-estate')) return { title: 'Check a rental&rsquo;s DSCR', text: 'See whether the rent covers the full payment, the test DSCR lenders use.', label: 'Try the DSCR calculator', href: '/calculators/dscr/' };
    return { title: 'Run the numbers', text: 'Free calculators for home equity and rental property loans.', label: 'See calculators', href: '/calculators/' };
}
function toolsBox(p) {
    const t = toolsFor(p);
    const links = (p.related || []).slice(0, 3).map(r => `<li><a href="${r.href}">${r.title}</a></li>`).join('');
    return `<aside class="ed-tools" aria-label="Tools and related guides"><h2>${t.title}</h2><p>${t.text}</p><a class="btn btn--primary" href="${t.href}">${t.label}</a>${links ? `<ul>${links}</ul>` : ''}</aside>`;
}
function articleGrid(p, o = {}) {
    let body = renderBody(p);
    // give unanchored section headings a stable id so every guide gets a contents list
    const seen = new Set([...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
    body = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => {
        let id = stripTags(t).toLowerCase().replace(/&[a-z]+;/g, '').replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-') || 'section';
        while (seen.has(id)) id += '-2';
        seen.add(id);
        return `<h2 id="${id}">${t}</h2>`;
    });
    const toc = p.toc === false ? [] : tocFrom(body);
    // a hand-written contents list at the top of the body duplicates the generated one
    if (toc.length >= 3) body = body.replace(/^\s*<div class="toc">[\s\S]*?<\/div>/, '');
    const tocItems = toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('') + (p.faqs && p.faqs.length ? '<li><a href="#faq">Frequently asked questions</a></li>' : '');
    const inlineToc = toc.length >= 3 ? `<nav class="toc toc--inline" aria-label="In this guide"><strong>In this guide</strong><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : '';
    const rail = toc.length >= 3 ? `<nav class="rail" aria-label="In this guide (sidebar)"><h2>In this guide</h2><ol>${tocItems}</ol></nav>` : '<div></div>';
    const tk = p.takeaways && p.takeaways.length ? `<section class="takeaways"><h2>Key takeaways</h2><ul class="checklist">${p.takeaways.map(t => `<li>${t}</li>`).join('')}</ul></section>` : '';
    const k = o.noPhoto ? null : imgKey(p);
    const photo = k ? C.picture(k, { eager: true, sizes: '(max-width: 760px) 100vw, 680px' }) : '';
    return `<div class="ed-article"${o.id ? ` id="${o.id}"` : ''}>
${rail}
<article class="prose">${photo}${tk}${inlineToc}
${body}
${faqBlock(p)}
${sourcesBlock(p)}
</article>
${toolsBox(p)}
</div>`;
}
function relatedList(p) {
    if (!p.related || !p.related.length) return '';
    return `<section class="ed-wrap ed-sec" aria-labelledby="related-h"><div class="ed-head"><h2 id="related-h">Related resources</h2></div>
<ul class="ed-list ed-list--flush">${p.related.map(r => `<li><a href="${r.href}"><strong>${r.title}</strong>${r.desc ? `<span>${r.desc}</span>` : ''}</a></li>`).join('')}</ul></section>`;
}
function layoutArticle(p) {
    if (p.category) return layoutCategory(p);
    return `<header class="ed-article-head">${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ''}<h1>${p.h1}</h1><p class="dek">${p.dek}</p>${byline(p)}${actions(p)}</header>
<main id="main">${articleGrid(p)}</main>
${relatedList(p)}`;
}
// Category hub (e.g. /heloc/): editorial introduction, topic strip, lead feature + supporting guides,
// then the full guide that lives at this URL (content, H1, title and dates unchanged).
function layoutCategory(p) {
    const c = p.category, k = imgKey(p);
    const strip = `<nav class="ed-strip" style="--n:${c.topics.length}" aria-label="${esc(c.label)} topics">${c.topics.map(t => `<a href="${t.href}"><strong>${t.title}</strong>${t.desc ? `<span>${t.desc}</span>` : ''}</a>`).join('')}</nav>`;
    const lk = c.lead.image || C.imageForRoute(c.lead.href);
    const lead = `<div class="ed-lead"><a class="ed-lead__feature" href="${c.lead.href}">${lk ? C.picture(lk, { sizes: '(max-width: 900px) 100vw, 680px', noCaption: true }) : ''}<p class="kicker" style="margin-top:var(--s4)">${c.lead.kicker || ''}</p><strong>${c.lead.title}</strong><span>${c.lead.desc}</span></a>
<ul class="ed-list">${c.guides.map(g => `<li><a href="${g.href}"><strong>${g.title}</strong><span>${g.desc}</span></a></li>`).join('')}</ul></div>`;
    return `<div class="ed-wrap" style="padding-top:var(--s5)">
<section class="ed-panel ed-hero${stripTags(p.h1).length > 48 ? ' ed-hero--long' : ''}"><div>${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ''}<h1>${p.h1}</h1><p class="ed-hero__dek">${p.dek}</p>${actions(p)}</div>
${k ? C.picture(k, { eager: true, sizes: '(max-width: 900px) 100vw, 560px' }) : ''}</section>
${strip}
<section class="ed-sec" style="padding-top:0" aria-labelledby="essentials-h"><div class="ed-head"><h2 id="essentials-h">${c.essentialsTitle || 'Start with the essentials'}</h2></div>${lead}</section>
</div>
<main id="main">
<header class="ed-article-head" id="guide" style="padding-top:var(--s8)"><p class="kicker">${c.guideKicker || 'The complete guide'}</p><h2 style="font-size:var(--fs-h1);max-width:22ch;margin:0">${c.guideTitle}</h2>${byline(p)}</header>
${articleGrid(p, { noPhoto: true })}
</main>
${relatedList(p)}`;
}
function layoutCalculator(p) {
    const body = renderBody(p);
    // calculator markup is the leading <form class="calc">; explanation follows in prose
    const i = body.indexOf('</form>');
    const tool = i > 0 ? body.slice(0, i + 7) : body, rest = i > 0 ? body.slice(i + 7) : '';
    return `<section class="phero phero--text"><div class="phero__inner"><div>${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ''}<h1>${p.h1}</h1><p class="dek">${p.dek}</p>${byline(p)}</div></div></section>
<div class="wrap" id="main" style="padding-top:var(--s6)">${tool}</div>
<div class="article article--single"><article class="prose">${rest}${faqBlock(p)}${sourcesBlock(p)}</article></div>
${relatedList(p)}`;
}
function hubSection(s) {
    const cards = (s.items || []).map(it => articleCard(it)).join('');
    const cols = s.cols || (s.items.length >= 4 ? 4 : s.items.length === 2 ? 2 : 3);
    return `<section class="section${s.alt ? ' section--alt' : ''}"${s.id ? ` id="${s.id}"` : ''}><div class="wrap">
<div class="section-head"><div><h2>${s.title}</h2>${s.desc ? `<p>${s.desc}</p>` : ''}</div>${s.href ? `<a class="more link-arrow" href="${s.href}">${s.more || 'See all'} ${icon('arrow-right', 16)}</a>` : ''}</div>
${cards ? `<div class="grid grid--${cols}">${cards}</div>` : ''}${s.html || ''}</div></section>`;
}
function layoutHub(p) {
    const k = imgKey(p);
    return `<section class="hub-hero"><div class="hub-hero__inner"><div>${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ''}<h1>${p.h1}</h1><p>${p.dek}</p>${actions(p)}</div>
${k ? C.picture(k, { eager: true, sizes: '(max-width: 900px) 100vw, 520px', noCaption: true }) : ''}</div></section>
<main id="main">${p.intro ? `<div class="wrap wrap--prose section--tight prose">${p.intro}</div>` : ''}
${(p.sections || []).map(hubSection).join('\n')}
${p.body ? `<div class="article article--single"><article class="prose">${renderBody(p)}${faqBlock(p)}</article></div>` : ''}
</main>
${k ? `<div class="wrap"><p class="photo-credit">${C.credit(C.images()[k])}</p></div>` : ''}`;
}
function layoutHome(p) {
    return p.renderHome({ C, icon, articleCard, hubSection, renderBody: () => renderBody(p) });
}

function render(p) {
    const crumbs = [['Home', '/'], ...(p.crumbs || [])];
    const main = p.type === 'home' ? layoutHome(p)
        : p.type === 'hub' ? layoutHub(p)
            : p.type === 'calculator' ? layoutCalculator(p)
                : layoutArticle(p);
    return `${head(p, jsonLd(p))}
<body class="mmm t-${p.type}">
${C.header(p.path)}
${p.type === 'home' ? '' : C.crumbs(crumbs.map(c => [esc(c[0]), c[1]]))}
${main}
${C.footer()}
${p.extraScript || ''}
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

function exists(href) {
    if (!href.startsWith('/') || href.startsWith('//')) return true;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean.endsWith('/')) return fs.existsSync(path.join(ROOT, clean));
    return fs.existsSync(path.join(ROOT, clean, 'index.html'));
}

function main() {
    const check = process.argv.includes('--check');
    const allowNoImage = process.argv.includes('--allow-missing-images'); // drafts only; CI/publishing must not pass it
    const pages = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith('.js')).sort()
        .map(f => require(path.join(CONTENT_DIR, f)));
    const planned = new Set(pages.map(p => p.path));
    const problems = [];
    for (const p of pages) {
        if (!/^\/(.*\/)?$/.test(p.path)) problems.push(`${p.path}: path must start and end with /`);
        if (p.title.length > 60 && !p.legacyTitle) problems.push(`${p.path}: title ${p.title.length} chars (>60)`);
        if (p.metaDesc.length > 155 && !p.legacyTitle) problems.push(`${p.path}: metaDesc ${p.metaDesc.length} chars (>155)`);
        if (p.type !== 'home' && p.type !== 'hub' && !(p.published && p.modified)) problems.push(`${p.path}: published/modified dates required`);
        if (!imgKey(p) && p.type !== 'calculator' && p.type !== 'home') {
            const msg = `${p.path}: no featured image (add one to data/images.json)`;
            if (allowNoImage) console.warn('warning: ' + msg); else problems.push(msg);
        }
        let html;
        try { html = render(p); } catch (e) { problems.push(e.message); continue; }
        for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
            const h = m[1];
            if (!(planned.has(h.split('#')[0]) || exists(h))) problems.push(`${p.path}: broken internal link ${h}`);
        }
        if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${p.path}: must have exactly one <h1>`);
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
module.exports = { render, BRANDS: C.BRANDS, articleCard };
