#!/usr/bin/env node
/**
 * apply-design-system.js: brings every legacy (generator-built) page onto the
 * shared My Money Marketplace design system WITHOUT regenerating it.
 *
 * Why a post-processor: the legacy generators reset datePublished to today and
 * drop later fixes (Clarity tag, trailing slashes) when re-run, so the
 * content of those pages is left exactly as it is. This script only swaps the
 * page chrome and adds presentation hooks:
 *   - <head>: appends the shared assets (favicon, theme colour, /assets/mmm.css)
 *     as the LAST stylesheet so it overrides the page's inline <style>.
 *   - header, mobile menu, breadcrumbs and footer: replaced with the canonical
 *     partials from scripts/lib/chrome.js (same markup as editorial pages).
 *   - <body>: class="mmm mmm-legacy t-<template>".
 *   - hero photo: when data/images.json maps a photo to this route, the hero
 *     becomes a split layout with a local responsive WebP; the SBA Pexels
 *     hotlinked banner is replaced by the self-hosted copy with its credit.
 *
 * Never touched: <title>, meta description, canonical, robots, JSON-LD,
 * body copy, tables, quizzes, in-page CTAs and their UTM/data attributes.
 *
 * Idempotent: every injected block is wrapped in <!--mmm:x--> markers and is
 * replaced in place on re-runs. Pages built by scripts/build-editorial.js
 * (body class "mmm" without "mmm-legacy") are skipped.
 *
 * Usage: node scripts/apply-design-system.js [--check] [--report out.json] [routes...]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./lib/chrome');
const HEADER_CTAS = require('../data/header-ctas.json');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'assets', 'scripts', 'content', 'data', 'tests', 'docs', '.claude', '.github']);

function walk(dir, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) walk(path.join(dir, e.name), out); }
        else if (e.name === 'index.html') out.push(path.join(dir, e.name));
    }
    return out;
}
const routeOf = f => { const d = path.relative(ROOT, path.dirname(f)).split(path.sep).join('/'); return d ? `/${d}/` : '/'; };

function template(route) {
    if (/^\/(privacy|terms|disclosures|contact)\/$/.test(route)) return 'legal';
    if (route === '/sba-loans/' || route === '/credit-cards/') return 'hub';
    if (route.startsWith('/sba-loans/')) return 'sba';
    if (route.startsWith('/credit-cards/')) return 'cards';
    return 'product';
}

const decode = s => s.replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&#8217;/g, '’').replace(/&mdash;/g, '—').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const strip = s => decode(s.replace(/<[^>]+>/g, ''));
const escItems = items => items.map(([l, h]) => [C.esc(l), h]);
const localHref = h => h.replace(/^https?:\/\/(www\.)?mymoneymarketplace\.com/, '') || '/';

/** Visible breadcrumb trail -> [[label, href|null], ...] */
function parseCrumbs(block) {
    const items = [];
    const re = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>|<(?:li|span)[^>]*class="current"[^>]*>([\s\S]*?)<\/(?:li|span)>|<span(?![^>]*class="[^"]*sep)[^>]*>([\s\S]*?)<\/span>|<li(?![^>]*class="sep")(?![^>]*class="current")[^>]*>(?!\s*<a)([\s\S]*?)<\/li>/g;
    for (const m of block.matchAll(re)) {
        if (m[1]) items.push([strip(m[2]), localHref(m[1])]);
        else { const t = strip(m[3] || m[4] || m[5] || ''); if (t && t !== '/' && t !== '›' && t !== '>') items.push([t, null]); }
    }
    if (items.length && items[items.length - 1][1]) items[items.length - 1][1] = null; // last item = current page
    return items;
}

/** Replace a marker-wrapped block, or return null if the markers are absent. */
function replaceMarked(html, name, fresh) {
    const re = new RegExp(`<!--mmm:${name}-->[\\s\\S]*?<!--/mmm:${name}-->`);
    return re.test(html) ? html.replace(re, () => fresh) : null;
}

const HEADER_RE = /(?:<!--\s*(?:=+\s*)?HEADER\s*(?:=+\s*)?-->\s*|<!-- Header -->\s*)?<header class="(?:header|site-header|sticky-header)"[\s\S]*?<\/header>\s*/i;
const MOBILE_RE = /(?:<!-- Mobile Menu -->\s*)?<div id="mobileMenu"[^>]*>[\s\S]*?<\/div>\s*/;
const CRUMB_RE = /(?:<!--\s*(?:=+\s*)?BREADCRUMB\s*(?:=+\s*)?-->\s*|<!-- Breadcrumb -->\s*)?(?:<div class="breadcrumb">\s*<div class="breadcrumb-inner">[\s\S]*?<\/div>\s*<\/div>|<div class="breadcrumb-bar">\s*<div class="breadcrumb">[\s\S]*?<\/div>\s*<\/div>|<nav class="breadcrumb"[\s\S]*?<\/nav>)\s*/;
const FOOTER_RE = /(?:<!--\s*(?:=+\s*)?FOOTER\s*(?:=+\s*)?-->\s*|<!-- Footer -->\s*)?<footer[\s\S]*?<\/footer>/i;

const heroMedia = key => `<!--mmm:heromedia-->${C.picture(key, { eager: true, sizes: '(max-width: 900px) 100vw, 520px', cls: 'mmm-hero-media' })}<!--/mmm:heromedia-->`;
const bannerMedia = (key, slim) => `<!--mmm:banner--><div class="mmm-banner-wrap${slim ? ' mmm-banner-wrap--slim' : ''}">${C.picture(key, { eager: !slim, sizes: '100vw', cls: 'mmm-banner' })}</div><!--/mmm:banner-->`;

function heroPhoto(html, route, report) {
    const key = C.imageForRoute(route);
    if (!key) return html;
    const img = C.images()[key];
    // SBA: hotlinked Pexels banner -> self-hosted responsive copy with recorded credit
    const banner = /<section class="hero-photo-banner"[\s\S]*?<\/section>\s*/;
    if (banner.test(html)) {
        report.photo = key;
        return html.replace(banner, () => bannerMedia(key) + '\n');
    }
    // Generic legacy hero: wrap its content in .hero-txt and add the photo beside it
    const m = html.match(/<section class="hero">\s*<div class="(container|hero-inner)">([\s\S]*?)<\/div>\s*<\/section>/);
    // Quiz/grid heroes keep their layout; a slim banner goes above them (desktop only, so the quiz stays first on phones)
    const quiz = html.match(/<section class="hero"[^>]*>(?=[\s\S]{0,400}?hero-grid)/);
    if (quiz) { report.photo = key; report.photoSlim = true; return html.replace(quiz[0], () => bannerMedia(key, true) + '\n' + quiz[0]); }
    if (!m) {
        const other = html.match(/<section class="hero"[^>]*>/); // other hero layouts: same slim banner above, layout untouched
        if (!other) { report.photoSkipped = 'no hero section'; return html; }
        report.photo = key; report.photoSlim = true;
        return html.replace(other[0], () => bannerMedia(key, true) + '\n' + other[0]);
    }
    report.photo = key;
    return html.replace(m[0], () => `<section class="hero hero--split"><div class="${m[1]}"><div class="hero-txt">${m[2]}</div>${heroMedia(key)}</div></section>`);
}

function apply(html, route) {
    const report = { route, changes: [] };
    if (/<body class="mmm t-/.test(html)) return { html, report: { route, skipped: 'editorial page' } };
    const tpl = template(route);
    report.template = tpl;

    // 1. head assets (last in <head>); drop legacy favicon links so there is one set
    const ha = C.headAssets();
    let out = replaceMarked(html, 'head', ha);
    if (out === null) {
        out = html.replace(/\s*<link rel="(?:shortcut )?icon"[^>]*>/g, '').replace(/\s*<link rel="apple-touch-icon"[^>]*>/g, '');
        out = out.replace('</head>', `${ha}\n</head>`);
        report.changes.push('head');
    }

    // 2. body class
    out = out.replace(/<body[^>]*>/, `<body class="mmm mmm-legacy t-${tpl}">`);

    // 3. header + mobile menu
    // legacy header partner button (affiliate/UTM link) is kept: recorded registry first, else read from the legacy header
    const hm0 = out.match(HEADER_RE);
    let cta = HEADER_CTAS[route] || null;
    if (!cta && hm0) {
        const c = [...hm0[0].matchAll(/<a([^>]*)href="(https?:\/\/[^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)].find(c => !/mymoneymarketplace\.com/.test(c[2]) && !/<img/.test(c[4]));
        if (c) cta = { href: c[2], label: strip(c[4]), rel: ((c[1] + c[3]).match(/rel="([^"]*)"/) || [])[1] || 'nofollow sponsored' };
    }
    if (cta) report.headerCta = cta.href;
    const hdr = C.header(route, cta);
    const again = replaceMarked(out, 'header', hdr);
    if (again !== null) out = again.replace(/(?:<!--[^>]*JAVASCRIPT[\s\S]*?-->\s*)?<script>\s*const header = document\.querySelector\('\.sticky-header'\);[\s\S]*?<\/script>\s*/, '');
    else {
        const hm = out.match(HEADER_RE);
        if (!hm) throw new Error(`${route}: no legacy header found`);
        // record header CTAs that are being removed, and whether the page keeps a link to the same host
        const ctas = [...hm[0].matchAll(/<a[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
            .filter(c => !/mymoneymarketplace\.com/.test(c[1]) && !/<img/.test(c[2]));
        out = out.replace(HEADER_RE, '').replace(MOBILE_RE, '');
        // inline scripts that styled the removed legacy header would throw on a null element
        out = out.replace(/(?:<!--[^>]*JAVASCRIPT[\s\S]*?-->\s*)?<script>\s*const header = document\.querySelector\('\.sticky-header'\);[\s\S]*?<\/script>\s*/, '');
        report.removedHeaderCtas = ctas.map(c => {
            const host = new URL(c[1].replace(/&amp;/g, '&')).host;
            return { label: strip(c[2]), href: c[1], hostStillLinkedOnPage: out.includes(host) };
        });
        out = out.replace(/(<body[^>]*>)\s*/, `$1\n${hdr}\n`);
        report.changes.push('header');
    }

    // 4. breadcrumbs: rebuild from the visible trail, place directly under the header
    const prev = out.match(/<!--mmm:crumbs-->[\s\S]*?<!--\/mmm:crumbs-->/);
    if (prev) out = out.replace(prev[0], () => C.crumbs(escItems(parseCrumbs(prev[0])))); // re-run: re-render same trail
    else {
        const cm = out.match(CRUMB_RE);
        if (!cm) throw new Error(`${route}: no breadcrumb found`);
        const items = parseCrumbs(cm[0]);
        if (!items.length || items[0][0] !== 'Home') throw new Error(`${route}: unexpected breadcrumb ${JSON.stringify(items)}`);
        report.crumbs = items.map(i => i[0]);
        out = out.replace(CRUMB_RE, '');
        out = out.replace('<!--/mmm:header-->', `<!--/mmm:header-->\n${C.crumbs(escItems(items))}`);
        report.changes.push('crumbs');
    }

    // 4b. skip-link target directly after the breadcrumbs (legacy pages have no <main>)
    if (!/<!--mmm:main-->/.test(out) && !/id="main"/.test(out)) {
        out = out.replace('<!--/mmm:crumbs-->', '<!--/mmm:crumbs-->\n<!--mmm:main--><span id="main" tabindex="-1"></span><!--/mmm:main-->');
        report.changes.push('skip-target');
    }

    // 5. footer
    const again3 = replaceMarked(out, 'footer', C.footer());
    if (again3 !== null) out = again3;
    else {
        if (!FOOTER_RE.test(out)) throw new Error(`${route}: no footer found`);
        out = out.replace(FOOTER_RE, () => C.footer());
        report.changes.push('footer');
    }

    // 6. hero photo
    if (!/<!--mmm:(heromedia|banner)-->/.test(out)) {
        const before = out;
        out = heroPhoto(out, route, report);
        if (out !== before) report.changes.push('photo');
    } else {
        const key = C.imageForRoute(route);
        if (key) {
            out = replaceMarked(out, 'heromedia', heroMedia(key)) || out;
            out = replaceMarked(out, 'banner', bannerMedia(key, /mmm-banner-wrap--slim/.test(out))) || out;
            report.photo = key;
        }
    }
    // 7. the external logo is no longer rendered in the page chrome; JSON-LD keeps it unchanged.
    return { html: out, report };
}

function main() {
    const args = process.argv.slice(2);
    const check = args.includes('--check');
    const ri = args.indexOf('--report');
    const reportFile = ri >= 0 ? args[ri + 1] : null;
    const only = args.filter((a, i) => !a.startsWith('--') && !(ri >= 0 && i === ri + 1));
    const files = walk(ROOT).filter(f => !only.length || only.includes(routeOf(f)));
    const reports = [], errors = [];
    let changed = 0;
    for (const f of files) {
        const route = routeOf(f);
        if (route.startsWith('/404')) continue;
        const html = fs.readFileSync(f, 'utf8');
        try {
            const r = apply(html, route);
            reports.push(r.report);
            if (r.html !== html) { changed++; if (!check) fs.writeFileSync(f, r.html); }
        } catch (e) { errors.push(e.message); }
    }
    if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(reports, null, 1));
    const legacy = reports.filter(r => !r.skipped);
    console.log(`${check ? 'checked' : 'applied'}: ${legacy.length} legacy pages, ${changed} ${check ? 'would change' : 'changed'}, ${legacy.filter(r => r.photo).length} with hero photo`);
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
}

if (require.main === module) main();
module.exports = { apply, parseCrumbs, template };
