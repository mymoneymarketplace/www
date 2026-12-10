'use strict';

// Release checks supplement, rather than replace, the existing editorial renderer.
const fs = require('node:fs');
const path = require('node:path');
const SITE = 'https://mymoneymarketplace.com';
const BLOCKING = new Set(['CRITICAL', 'HIGH']);
const SKIP = new Set(['.git', 'node_modules', 'data', 'scripts', 'tests', 'content', 'assets', 'worker', 'guides', '.claude']);

function invariant(ok, message) { if (!ok) throw new Error(message); }
function easternDate(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const part = type => parts.find(p => p.type === type).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
}
function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + 'T12:00:00Z');
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}
function inside(root, relative) {
    invariant(typeof relative === 'string' && relative.length > 0 && !path.isAbsolute(relative), 'A repository-relative path is required');
    const absolute = path.resolve(root, relative);
    invariant(absolute.startsWith(path.resolve(root) + path.sep), `Path escapes repository: ${relative}`);
    if (fs.existsSync(absolute)) {
        invariant(fs.realpathSync(absolute).startsWith(fs.realpathSync(root) + path.sep), `Symlink escapes repository: ${relative}`);
    }
    return absolute;
}
function text(value) { return typeof value === 'string' && value.trim().length > 0; }
function httpsUrl(value) {
    try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; }
}
function csvRecords(input) {
    const rows = []; let row = [], field = '', quoted = false;
    for (let i = 0; i < input.length; i++) {
        const c = input[i];
        if (c === '"') {
            if (quoted && input[i + 1] === '"') { field += '"'; i++; } else quoted = !quoted;
        } else if (c === ',' && !quoted) { row.push(field); field = ''; }
        else if ((c === '\n' || c === '\r') && !quoted) {
            if (c === '\r' && input[i + 1] === '\n') i++;
            row.push(field); if (row.some(Boolean)) rows.push(row); row = []; field = '';
        } else field += c;
    }
    invariant(!quoted, 'IMAGE_LICENSES.csv has an unterminated quoted field');
    if (field || row.length) { row.push(field); rows.push(row); }
    const headers = rows.shift() || [];
    return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] || ''])));
}
function licenseKind(label, url) {
    if (!httpsUrl(url)) return null;
    const u = new URL(url);
    if (u.hostname !== 'creativecommons.org' && u.hostname !== 'www.creativecommons.org') return null;
    if (/^CC0(?:\s|$)/i.test(label) && /^\/publicdomain\/zero\/1\.0\/?$/.test(u.pathname)) return 'cc0';
    if (/^(?:PDM|PUBLIC DOMAIN MARK)(?:\s|$)/i.test(label) && /^\/publicdomain\/mark\/1\.0\/?$/.test(u.pathname)) return 'pdm';
    if (/^(?:CC\s+)?BY\s+[1-4]\.0$/i.test(label) && /^\/licenses\/by\/[1-4]\.0\/?$/.test(u.pathname)) return 'by';
    return null;
}
function validateImage(root, page, manifest, licenses) {
    invariant(text(page.image) && manifest[page.image], `${page.path}: registered featured image required`);
    const image = manifest[page.image];
    const kind = licenseKind(image.license || '', image.license_url || '');
    invariant(kind, `${page.path}: image license must be CC0, Public Domain Mark or CC BY`);
    invariant(text(image.alt) && httpsUrl(image.landing_url), `${page.path}: image alt text and source landing URL required`);
    invariant(Array.isArray(image.pages) && image.pages.includes(page.path), `${page.path}: image manifest does not register this page`);
    invariant(Number.isInteger(image.width) && image.width > 0 && Number.isInteger(image.height) && image.height > 0, `${page.path}: invalid image dimensions`);
    invariant(Array.isArray(image.files) && image.files.length > 0, `${page.path}: image files required`);
    if (kind === 'by') invariant(text(image.creator) && text(image.attribution), `${page.path}: CC BY attribution required`);
    const matches = licenses.filter(r => r.key === page.image);
    invariant(matches.length === 1, `${page.path}: exactly one IMAGE_LICENSES.csv record required`);
    const record = matches[0];
    invariant(record.license === image.license && record.license_url === image.license_url && record.landing_url === image.landing_url, `${page.path}: image licensing records disagree`);
    // Existing registrations use both whitespace and semicolon-separated lists.
    invariant(record.files.split(/[;\s]+/).filter(Boolean).sort().join(' ') === [...image.files].sort().join(' '), `${page.path}: licensed image filenames disagree`);
    invariant(record.pages.split(/[;\s]+/).includes(page.path), `${page.path}: licensing CSV omits page usage`);
    for (const file of image.files) {
        invariant(typeof file === 'string' && /^[a-zA-Z0-9_.-]+\.webp$/.test(file), `${page.path}: invalid image filename`);
        const filePath = inside(root, 'assets/img/' + file);
        invariant(fs.existsSync(filePath) && fs.statSync(filePath).isFile() && fs.statSync(filePath).size > 12, `${page.path}: missing or empty image ${file}`);
        const fd = fs.openSync(filePath, 'r'); const header = Buffer.alloc(12);
        try { fs.readSync(fd, header, 0, 12, 0); } finally { fs.closeSync(fd); }
        invariant(header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP', `${page.path}: image is not a WebP file: ${file}`);
    }
}
function readModule(root, relative) {
    invariant(typeof relative === 'string' && /^content\/pages\/[a-zA-Z0-9_-]+\.js$/.test(relative), `Invalid editorial module path: ${relative}`);
    const file = inside(root, relative);
    invariant(fs.existsSync(file) && fs.statSync(file).isFile(), `Missing editorial module: ${relative}`);
    delete require.cache[require.resolve(file)];
    return require(file);
}
function validateRequest(root, request, today = easternDate()) {
    invariant(request && typeof request === 'object' && !Array.isArray(request), 'Release request must be an object');
    invariant(typeof request.id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(request.id), 'Release request id is required (1-80 safe characters)');
    invariant(validDate(request.publication_date) && request.publication_date <= today, 'publication_date must be a real date no later than today in America/New_York');
    invariant(Array.isArray(request.articles), 'Release request articles must be an array');
    invariant(request.trust_pages === undefined || Array.isArray(request.trust_pages), 'trust_pages must be an array');
    invariant(request.calculator_pages === undefined || Array.isArray(request.calculator_pages), 'calculator_pages must be an array');
    invariant(request.maintenance === undefined || typeof request.maintenance === 'boolean', 'maintenance must be boolean');
    invariant(request.articles.length > 0 || request.maintenance === true, 'Empty article releases require maintenance: true');
    const entries = [...request.articles.map(e => ({ ...e, article: true })), ...(request.trust_pages || []).map(e => ({ ...e, article: false })), ...(request.calculator_pages || []).map(e => ({ ...e, article: false, calculator: true }))];
    invariant(entries.length === 0 || request.publication_date === today, 'publication_date must match the current Eastern date for page additions; refresh unfinished drafts after the day changes');
    const modules = new Set(), paths = new Set();
    const manifest = entries.length ? JSON.parse(fs.readFileSync(inside(root, 'data/images.json'), 'utf8')) : {};
    const licenses = entries.length ? csvRecords(fs.readFileSync(inside(root, 'IMAGE_LICENSES.csv'), 'utf8')) : [];
    const selected = entries.map(entry => {
        invariant(entry && typeof entry.module === 'string', 'Every requested page needs a module path');
        invariant(!modules.has(entry.module), `Duplicate requested module: ${entry.module}`); modules.add(entry.module);
        const p = readModule(root, entry.module);
        invariant(p && typeof p === 'object', `${entry.module}: expected an exported page object`);
        invariant(typeof p.path === 'string' && /^\/(?:[a-z0-9][a-z0-9-]*\/)+$/.test(p.path), `${entry.module}: invalid canonical page path`);
        invariant(!paths.has(p.path), `Duplicate requested path: ${p.path}`); paths.add(p.path);
        if (entry.article) invariant(p.type === 'article', `${p.path}: only type article counts as a publication`);
        if (entry.calculator) invariant(p.type === 'calculator', `${p.path}: calculator_pages must use type calculator`);
        for (const key of ['title', 'metaDesc', 'h1', 'kicker', 'dek', 'body']) invariant(text(p[key]), `${p.path}: ${key} required`);
        invariant(p.title.length <= 60 && p.metaDesc.length <= 155, `${p.path}: title/meta description exceeds renderer limits`);
        invariant(validDate(p.published) && validDate(p.modified) && p.published <= p.modified && p.modified <= today, `${p.path}: invalid or future publication/modification date`);
        invariant(p.published === request.publication_date, `${p.path}: published date differs from release publication_date; existing-page updates belong in a maintenance request without page additions`);
        invariant(Array.isArray(p.crumbs) && p.crumbs.length > 0, `${p.path}: breadcrumbs required`);
        if (entry.article || entry.calculator) {
            invariant(Array.isArray(p.faqs) && p.faqs.length > 0 && p.faqs.every(f => text(f.q) && text(f.a)), `${p.path}: complete nonempty FAQs required`);
            invariant(Array.isArray(p.sources) && p.sources.length > 0 && p.sources.every(s => text(s.title) && text(s.publisher) && httpsUrl(s.url) && validDate(s.accessed) && s.accessed <= today), `${p.path}: complete authoritative source records required`);
        }
        if (!entry.calculator || p.image) validateImage(root, p, manifest, licenses);
        return { ...entry, page: p };
    });
    // A different module must never silently overwrite a requested canonical URL.
    if (selected.length) for (const file of fs.readdirSync(path.join(root, 'content/pages')).filter(f => f.endsWith('.js'))) {
        const relative = 'content/pages/' + file;
        if (modules.has(relative)) continue;
        const p = readModule(root, relative);
        invariant(!paths.has(p.path), `${relative}: canonical path collides with requested page ${p.path}`);
    }
    return selected;
}
function htmlPages(root) {
    const out = [];
    function walk(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
            if (e.isDirectory() && !SKIP.has(e.name)) walk(path.join(dir, e.name));
            else if (e.isFile() && e.name === 'index.html') {
                const file = path.join(dir, e.name), relative = path.relative(root, file).replace(/\\/g, '/');
                const url = relative === 'index.html' ? '/' : '/' + relative.slice(0, -'index.html'.length);
                out.push({ url, file, html: fs.readFileSync(file, 'utf8') });
            }
        }
    }
    walk(root); return out;
}
function decode(s) {
    return String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([a-f0-9]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
function attributes(tag) {
    return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g)].map(m => [m[1].toLowerCase(), decode(m[3])]));
}
function withoutChrome(html) {
    return html.replace(/<(header|footer|nav|aside|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
}
function linksTo(html, target) {
    return [...html.matchAll(/<a\b[^>]*>/gi)].some(m => {
        const href = attributes(m[0]).href;
        if (!href) return false;
        try { const u = new URL(href, SITE); return u.origin === SITE && u.pathname === target; } catch { return false; }
    });
}
function sitemapUrls(root) {
    const xml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const urls = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => decode(m[1].trim()));
    invariant(urls.length > 0, 'Sitemap contains no URLs');
    invariant(new Set(urls).size === urls.length, 'Sitemap contains duplicate URLs');
    return urls;
}
function validateRendered(root, selected) {
    const pages = htmlPages(root), byUrl = new Map(pages.map(p => [p.url, p]));
    const urls = sitemapUrls(root), discovery = [];
    for (const item of selected) {
        const p = item.page, rendered = byUrl.get(p.path);
        invariant(rendered, `${p.path}: generated HTML missing`);
        const html = rendered.html;
        const canonical = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0])).filter(a => a.rel === 'canonical');
        invariant(canonical.length === 1 && canonical[0].href === SITE + p.path, `${p.path}: incorrect canonical URL`);
        const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
        invariant(title && decode(title[1]) === p.title, `${p.path}: generated title differs from source`);
        const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]));
        invariant(metas.filter(m => m.name === 'description').length === 1 && metas.find(m => m.name === 'description').content === p.metaDesc, `${p.path}: generated meta description differs from source`);
        invariant(!metas.some(m => m.name === 'robots' && /noindex/i.test(m.content || '')), `${p.path}: page is noindex`);
        invariant((html.match(/<h1\b[^>]*>/gi) || []).length === 1, `${p.path}: generated page must have one H1`);
        invariant(urls.includes(SITE + p.path), `${p.path}: missing from sitemap`);
        const graphs = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m => {
            const parsed = JSON.parse(m[1]); return parsed['@graph'] || [parsed];
        });
        const article = graphs.find(g => g['@type'] === 'Article');
        invariant(article && article.datePublished === p.published && article.dateModified === p.modified && article.mainEntityOfPage === SITE + p.path, `${p.path}: structured article metadata mismatch`);
        if (!item.article && !item.calculator) continue;
        invariant(graphs.some(g => g['@type'] === 'FAQPage' && Array.isArray(g.mainEntity) && g.mainEntity.length === p.faqs.length), `${p.path}: FAQ structured data mismatch`);
        const hub = '/' + p.path.split('/')[1] + '/';
        for (const url of new Set([hub, '/resources/'])) invariant(byUrl.has(url) && linksTo(withoutChrome(byUrl.get(url).html), p.path), `${p.path}: missing content link from ${url}`);
        if (item.calculator) {
            invariant(graphs.some(g => g['@type'] === 'WebApplication' && g.url === SITE + p.path), `${p.path}: calculator structured data mismatch`);
            discovery.push({ path: p.path, hub, contextual_inbound: [] });
            continue;
        }
        const inbound = pages.filter(other => other.url !== p.path && other.url !== hub && other.url !== '/resources/' && [...withoutChrome(other.html).matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)].some(m => linksTo(m[0], p.path))).map(other => other.url);
        invariant(inbound.length >= 3, `${p.path}: needs contextual paragraph links from 3 additional pages; found ${inbound.length}`);
        discovery.push({ path: p.path, hub, contextual_inbound: inbound });
    }
    return { sitemap_count: urls.length, discovery };
}
function auditFindings(report) {
    invariant(report.startsWith('# Content Audit Report'), 'Content audit did not produce the expected report');
    let check = null; const findings = [];
    for (const line of report.split(/\r?\n/)) {
        const heading = line.match(/^## Check: (.+)$/); if (heading) check = heading[1];
        const finding = line.match(/^- \*\*\[(CRITICAL|HIGH|MEDIUM|LOW)\]\*\* `([^`]+)` — (.+)$/);
        if (finding && check) findings.push({ check, severity: finding[1], page: finding[2], finding: finding[3] });
    }
    const count = report.match(/^\| Total issues \| (\d+) \|$/m);
    invariant(count && Number(count[1]) === findings.length, 'Content audit report findings are incomplete or unrecognized');
    return findings;
}
function newBlockingFindings(before, after, alwaysCheckPaths = []) {
    const signature = f => JSON.stringify([f.page, f.check, f.severity, f.finding]);
    const known = new Set(before.map(signature));
    const requested = new Set(alwaysCheckPaths.map(p => p.replace(/\/$/, '')));
    return after.filter(f => BLOCKING.has(f.severity) && (!known.has(signature(f)) || requested.has(f.page.replace(/\/$/, ''))));
}

module.exports = { SITE, invariant, easternDate, validDate, inside, validateRequest, validateRendered, auditFindings, newBlockingFindings, sitemapUrls };
