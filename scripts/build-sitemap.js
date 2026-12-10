#!/usr/bin/env node
/**
 * build-sitemap.js — regenerate mmm-site/sitemap.xml from the file tree.
 *
 * Walks mmm-site/ for every index.html (skipping node_modules, data, scripts,
 * docs, worker, and any dotfile directory), maps each to its canonical URL
 * under https://mymoneymarketplace.com, and emits a sitemaps.org v0.9 XML
 * file with lastmod/changefreq/priority for every page.
 *
 * Usage:
 *   node scripts/build-sitemap.js              # write sitemap.xml
 *   node scripts/build-sitemap.js --dry-run    # print URL + metadata table only
 *   node scripts/build-sitemap.js --legacy-modified path/to/dates.json
 *
 * lastmod reflects content changes, never checkout or renderer filesystem times.
 * Editorial modules supply their modified date. Legacy pages retain their prior
 * sitemap date unless an explicit route-to-date JSON override records a content
 * change. Previously unseen legacy URLs use the current Eastern calendar date.
 *
 * Output: mmm-site/sitemap.xml (overwritten).
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_BASE = 'https://mymoneymarketplace.com';
const OUT_PATH = path.join(ROOT, 'sitemap.xml');

// Directories skipped when walking for index.html.
const SKIP_DIRS = new Set([
    'node_modules', 'data', 'scripts', 'docs', 'worker', 'assets', 'content',
]);

// Hub pages (weekly + high priority).
const HUB_PATHS = new Set([
    '/',
    '/sba-loans',
    '/credit-cards',
    '/business-loans',
    '/personal-loans',
    '/savings',
    '/resources',
    '/heloc',
    '/real-estate-financing',
    '/calculators',
]);

// Trust pages (yearly + lower priority).
const TRUST_PATHS = new Set([
    '/privacy', '/terms', '/contact', '/disclosures', '/about', '/editorial-standards',
]);

// ─────────── walk ───────────

function walkForIndexFiles(dir, out = []) {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
    for (const entry of entries) {
        if (entry.isDirectory()) {
            if (entry.name.startsWith('.')) continue;
            if (SKIP_DIRS.has(entry.name)) continue;
            walkForIndexFiles(path.join(dir, entry.name), out);
        } else if (entry.isFile() && entry.name === 'index.html') {
            out.push(path.join(dir, entry.name));
        }
    }
    return out;
}

function fileToPath(absPath, root = ROOT) {
    const rel = path.relative(root, absPath).split(path.sep).join('/');
    if (rel === '..' || rel.startsWith('../') || path.isAbsolute(rel)) {
        throw new Error(`Page is outside the site root: ${absPath}`);
    }
    const stripped = rel.replace(/\/?index\.html$/, '');
    return stripped === '' ? '/' : `/${stripped}`;
}

function fileToUrl(absPath, root = ROOT) {
    const p = fileToPath(absPath, root);
    // Trailing-slash canonical form. GitHub Pages 301s /path -> /path/, so /path/
    // is the served URL and must be what we advertise in sitemap + canonicals.
    if (p === '/') return `${SITE_BASE}/`;
    return `${SITE_BASE}${p}/`;
}

// ─────────── classification ───────────

function classify(urlPath) {
    urlPath = normalizeUrlPath(urlPath);
    // urlPath is like "/" or "/sba-loans" or "/sba-loans/restaurants" etc.
    if (HUB_PATHS.has(urlPath)) {
        return {
            changefreq: 'weekly',
            priority: urlPath === '/' ? '1.0' : '0.9',
            kind: urlPath === '/' ? 'homepage' : 'hub',
        };
    }
    if (TRUST_PATHS.has(urlPath)) {
        return { changefreq: 'yearly', priority: '0.4', kind: 'trust' };
    }

    // /sba-loans/<industry or scenario>/<state> → 0.7
    if (/^\/sba-loans\/[^/]+\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'monthly', priority: '0.7', kind: 'state-x-industry' };
    }

    // /sba-loans/<slug> — industry or scenario landing.
    if (/^\/sba-loans\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'monthly', priority: '0.8', kind: 'sba-landing' };
    }

    // /credit-cards/<slug> — profession or category.
    if (/^\/credit-cards\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'monthly', priority: '0.6', kind: 'cc-slug' };
    }

    // /business-loans/<topic> — educational articles; city generation is retired.
    if (/^\/business-loans\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'monthly', priority: '0.6', kind: 'business-article' };
    }

    // /personal-loans/<slug>
    if (/^\/personal-loans\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'monthly', priority: '0.6', kind: 'pl-slug' };
    }

    // Any other top-level single-segment page (e.g. /equipment-financing, /line-of-credit,
    // /working-capital, /savings already caught above).
    if (/^\/[^/]+$/.test(urlPath)) {
        return { changefreq: 'weekly', priority: '0.8', kind: 'root-hub' };
    }

    // Fallback — should be rare.
    return { changefreq: 'monthly', priority: '0.5', kind: 'other' };
}

// ─────────── lastmod ───────────

function currentEasternDate(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(now);
    const get = type => parts.find(part => part.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
}

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function assertLastmod(value, today, label) {
    if (!isValidDate(today)) throw new Error(`Invalid publishing date: ${today}`);
    if (!isValidDate(value)) throw new Error(`Invalid lastmod for ${label}: ${value}`);
    if (value > today) throw new Error(`Future lastmod for ${label}: ${value} is after ${today}`);
    return value;
}

function normalizeUrlPath(value) {
    if (typeof value !== 'string' || !value.startsWith('/') || /[?#\\]/.test(value)) {
        throw new Error(`Invalid sitemap route: ${value}`);
    }
    return value.replace(/\/+$/, '') || '/';
}

function normalizeDateMap(values, { today = currentEasternDate(), label = 'date map' } = {}) {
    const pairs = values instanceof Map ? values.entries() : Object.entries(values || {});
    const result = new Map();
    for (const [route, date] of pairs) {
        const normalized = normalizeUrlPath(route);
        assertLastmod(date, today, `${label} ${normalized}`);
        if (result.has(normalized) && result.get(normalized) !== date) {
            throw new Error(`Conflicting lastmod dates for ${normalized}`);
        }
        result.set(normalized, date);
    }
    return result;
}

function parseExistingSitemapDates(xml, { today = currentEasternDate() } = {}) {
    const xmlErrors = validateXml(String(xml));
    if (xmlErrors.length) throw new Error(`Invalid existing sitemap: ${xmlErrors.join('; ')}`);
    const dates = new Map();
    for (const match of String(xml).matchAll(/<url>\s*([\s\S]*?)<\/url>/g)) {
        const loc = match[1].match(/<loc>\s*([^<]+?)\s*<\/loc>/);
        const lastmod = match[1].match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/);
        if (!loc || !lastmod) throw new Error('Existing sitemap entry is missing loc or lastmod');
        const url = new URL(loc[1].replace(/&amp;/g, '&'));
        if (url.origin !== SITE_BASE) continue;
        const route = normalizeUrlPath(url.pathname);
        const date = assertLastmod(lastmod[1], today, `existing sitemap ${route}`);
        if (dates.has(route) && dates.get(route) !== date) {
            throw new Error(`Conflicting existing sitemap dates for ${route}`);
        }
        dates.set(route, date);
    }
    return dates;
}

function readExistingSitemapDates(sitemapPath, options) {
    try {
        return parseExistingSitemapDates(fs.readFileSync(sitemapPath, 'utf8'), options);
    } catch (error) {
        if (error.code === 'ENOENT') return new Map();
        throw error;
    }
}

function loadEditorialDates(contentDir, { today = currentEasternDate() } = {}) {
    const dates = new Map();
    if (!fs.existsSync(contentDir)) return dates;
    for (const name of fs.readdirSync(contentDir).filter(name => name.endsWith('.js')).sort()) {
        const filename = path.resolve(contentDir, name);
        delete require.cache[require.resolve(filename)];
        const page = require(filename);
        if (!page.path || page.modified == null) continue;
        const route = normalizeUrlPath(page.path);
        const date = assertLastmod(page.modified, today, `editorial module ${name}`);
        if (dates.has(route)) throw new Error(`Duplicate editorial route: ${route}`);
        dates.set(route, date);
    }
    return dates;
}

/** Pure date selection: pass normalized route-to-date maps or plain objects. */
function resolveLastmod(urlPath, {
    today = currentEasternDate(), editorialDates = new Map(),
    legacyModified = new Map(), existingDates = new Map(),
} = {}) {
    const route = normalizeUrlPath(urlPath);
    // Editorial dates take precedence, even when correcting an inflated prior date.
    for (const [label, values] of [
        ['editorial module', editorialDates], ['explicit legacy change', legacyModified],
        ['existing sitemap', existingDates],
    ]) {
        const dates = values instanceof Map ? values : new Map(Object.entries(values || {}));
        const key = dates.has(route) ? route : (route === '/' ? '/' : `${route}/`);
        if (dates.has(key)) return assertLastmod(dates.get(key), today, `${label} ${route}`);
    }
    return assertLastmod(today, today, `new page ${route}`);
}

function lastmodForFile(absPath, options = {}) {
    return resolveLastmod(fileToPath(absPath, options.root || ROOT), options);
}

// ─────────── XML emit ───────────

function xmlEscape(s) {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function buildSitemap(entries) {
    const lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    for (const e of entries) {
        lines.push('  <url>');
        lines.push(`    <loc>${xmlEscape(e.url)}</loc>`);
        lines.push(`    <lastmod>${e.lastmod}</lastmod>`);
        lines.push(`    <changefreq>${e.changefreq}</changefreq>`);
        lines.push(`    <priority>${e.priority}</priority>`);
        lines.push('  </url>');
    }
    lines.push('</urlset>');
    lines.push('');
    return lines.join('\n');
}

/**
 * Minimal well-formedness check: every <url> must have exactly one <loc>,
 * <lastmod>, <changefreq>, <priority>, and the urlset must open and close.
 */
function validateXml(xml, expectedCount) {
    const errs = [];
    if (!/^<\?xml /.test(xml)) errs.push('missing XML declaration');
    if (!/<urlset [^>]+>/.test(xml)) errs.push('missing <urlset> opening');
    if (!/<\/urlset>\s*$/.test(xml)) errs.push('missing <urlset> closing');
    const urlOpenCount = (xml.match(/<url>/g) || []).length;
    const urlCloseCount = (xml.match(/<\/url>/g) || []).length;
    const locCount = (xml.match(/<loc>/g) || []).length;
    const lastmodCount = (xml.match(/<lastmod>/g) || []).length;
    const cfCount = (xml.match(/<changefreq>/g) || []).length;
    const prCount = (xml.match(/<priority>/g) || []).length;
    if (urlOpenCount !== urlCloseCount) errs.push(`<url> open/close mismatch: ${urlOpenCount} vs ${urlCloseCount}`);
    if (locCount !== urlOpenCount) errs.push(`<loc> count mismatch: ${locCount} vs ${urlOpenCount} <url>s`);
    if (lastmodCount !== urlOpenCount) errs.push(`<lastmod> count mismatch`);
    if (cfCount !== urlOpenCount) errs.push(`<changefreq> count mismatch`);
    if (prCount !== urlOpenCount) errs.push(`<priority> count mismatch`);
    if (expectedCount != null && urlOpenCount !== expectedCount) errs.push(`expected ${expectedCount} entries, got ${urlOpenCount}`);
    return errs;
}

// ─────────── main ───────────

function collectSitemapEntries(root = ROOT, options = {}) {
    const today = options.today || currentEasternDate();
    const dateOptions = {
        today,
        editorialDates: options.editorialDates === undefined
            ? loadEditorialDates(path.join(root, 'content', 'pages'), { today })
            : normalizeDateMap(options.editorialDates, { today, label: 'editorial module' }),
        existingDates: options.existingDates === undefined
            ? readExistingSitemapDates(path.join(root, 'sitemap.xml'), { today })
            : normalizeDateMap(options.existingDates, { today, label: 'existing sitemap' }),
        legacyModified: normalizeDateMap(options.legacyModified, { today, label: 'explicit legacy change' }),
    };
    const absFiles = walkForIndexFiles(root);
    const entries = [];
    const kindCounts = new Map();

    for (const abs of absFiles) {
        const urlPath = fileToPath(abs, root);
        const url = fileToUrl(abs, root);
        const cls = classify(urlPath);
        const lastmod = resolveLastmod(urlPath, dateOptions);
        entries.push({ url, urlPath, lastmod, ...cls });
        kindCounts.set(cls.kind, (kindCounts.get(cls.kind) || 0) + 1);
    }

    // De-dup (paranoia) by url.
    const seen = new Set();
    const unique = [];
    for (const e of entries) {
        if (seen.has(e.url)) continue;
        seen.add(e.url);
        unique.push(e);
    }

    // Stable order: priority desc, then URL asc, for readable output.
    unique.sort((a, b) => {
        const pa = parseFloat(a.priority);
        const pb = parseFloat(b.priority);
        if (pa !== pb) return pb - pa;
        return a.url.localeCompare(b.url);
    });

    return { entries: unique, absFiles, kindCounts };
}

function main() {
    const dryRun = process.argv.includes('--dry-run');
    const legacyArgIndex = process.argv.indexOf('--legacy-modified');
    let legacyModified;
    if (legacyArgIndex !== -1) {
        const filename = process.argv[legacyArgIndex + 1];
        if (!filename || filename.startsWith('--')) throw new Error('--legacy-modified requires a JSON filename');
        legacyModified = JSON.parse(fs.readFileSync(path.resolve(filename), 'utf8'));
        if (!legacyModified || typeof legacyModified !== 'object' || Array.isArray(legacyModified)) {
            throw new Error('--legacy-modified must contain an object mapping routes to YYYY-MM-DD dates');
        }
    }
    const { entries: unique, absFiles, kindCounts } = collectSitemapEntries(ROOT, { legacyModified });

    const xml = buildSitemap(unique);
    const errs = validateXml(xml, unique.length);

    console.log(`index.html files found: ${absFiles.length}`);
    console.log(`Unique URLs:            ${unique.length}`);
    console.log('Kind breakdown:');
    for (const [k, n] of [...kindCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
        console.log(`  ${k.padEnd(20)} ${String(n).padStart(4)}`);
    }

    if (errs.length > 0) {
        console.error('\nXML validation errors:');
        for (const e of errs) console.error(`  - ${e}`);
        process.exit(1);
    }
    console.log('XML validates: OK');

    if (dryRun) {
        console.log('\nDRY RUN — first 10 URL entries:');
        for (const e of unique.slice(0, 10)) {
            console.log(`  ${e.priority}  ${e.changefreq.padEnd(8)}  ${e.lastmod}  ${e.url}`);
        }
        return;
    }

    fs.writeFileSync(OUT_PATH, xml, 'utf8');
    console.log(`\nWrote ${path.relative(ROOT, OUT_PATH)} (${unique.length} URLs, ${Buffer.byteLength(xml, 'utf8').toLocaleString()} bytes)`);
}

if (require.main === module) main();

module.exports = {
    walkForIndexFiles, fileToPath, fileToUrl, classify, lastmodForFile,
    currentEasternDate, isValidDate, resolveLastmod, normalizeDateMap,
    parseExistingSitemapDates, loadEditorialDates, collectSitemapEntries,
    buildSitemap, validateXml, SITE_BASE, SKIP_DIRS, HUB_PATHS, TRUST_PATHS,
};
