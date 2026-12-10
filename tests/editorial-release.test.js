'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const V = require('../scripts/lib/release-validation');
const { runRelease } = require('../scripts/prepare-editorial-release');

function fixture(t) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mmm-release-test-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const write = (file, data) => { const p = path.join(root, file); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };
    return { root, write };
}
const TODAY = '2026-12-10';
function articleFixture(t, options = {}) {
    const f = fixture(t), route = '/business-loans/document-test/';
    const page = { path: route, type: 'article', title: 'Business documents', metaDesc: 'Prepare records for your application.', h1: 'Business documents', kicker: 'Business financing', dek: 'Prepare your records.', body: '<h2 id="prepare">Prepare records</h2><p>Useful educational text.</p>', crumbs: [['Business loans', '/business-loans/'], ['Documents', null]], published: TODAY, modified: TODAY, image: 'documents', faqs: [{ q: 'What records?', a: 'Ask for the current checklist.' }], sources: [{ title: '7(a) loans', publisher: 'SBA', url: 'https://www.sba.gov/loans/7a-loans/', accessed: TODAY }], ...options };
    f.write('content/pages/documents.js', 'module.exports = ' + JSON.stringify(page));
    const image = { files: ['documents.webp'], width: 1, height: 1, alt: 'Document on a desk', pages: [route], license: 'CC0 1.0', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/', landing_url: 'https://stocksnap.io/photo/example' };
    f.write('data/images.json', JSON.stringify({ documents: image }));
    f.write('IMAGE_LICENSES.csv', 'key,files,pages,license,license_url,landing_url\n' + ['documents', 'documents.webp', route, image.license, image.license_url, image.landing_url].join(',') + '\n');
    // A tiny WebP file; validation checks nonempty physical bytes and its container signature.
    f.write('assets/img/documents.webp', Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64'));
    const request = { id: 'test-release', publication_date: TODAY, articles: [{ module: 'content/pages/documents.js' }], trust_pages: [] };
    return { ...f, page, request, route };
}
function renderedFixture(f) {
    const p = f.page;
    const graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'Article', datePublished: p.published, dateModified: p.modified, mainEntityOfPage: V.SITE + p.path }, { '@type': 'FAQPage', mainEntity: p.faqs }] };
    const html = `<html><head><title>${p.title}</title><meta name="description" content="${p.metaDesc}"><link rel="canonical" href="${V.SITE + p.path}"><script type="application/ld+json">${JSON.stringify(graph)}</script></head><body><h1>${p.h1}</h1><main>${p.body}</main></body></html>`;
    f.write(p.path.slice(1) + 'index.html', html);
    for (const url of ['business-loans', 'resources']) f.write(url + '/index.html', `<main><a href="${p.path}">Read the guide</a></main>`);
    for (const url of ['equipment-financing', 'line-of-credit', 'working-capital']) f.write(url + '/index.html', `<main><p>Prepare an application using the <a href="${p.path}">document checklist</a>.</p></main>`);
    f.write('sitemap.xml', `<urlset><url><loc>${V.SITE + p.path}</loc></url></urlset>`);
    return html;
}

test('publication dates use Eastern time and reject impossible, future and mismatched dates', t => {
    assert.equal(V.easternDate(new Date('2026-12-11T02:00:00Z')), TODAY);
    assert.equal(V.validDate('2026-02-30'), false);
    const f = articleFixture(t);
    assert.equal(V.validateRequest(f.root, f.request, TODAY).length, 1);
    assert.throws(() => V.validateRequest(f.root, { ...f.request, publication_date: '2026-12-11' }, TODAY), /no later than today/);
    assert.throws(() => V.validateRequest(f.root, { ...f.request, publication_date: '2026-12-09' }, TODAY), /current Eastern date/);
    f.write('content/pages/documents.js', 'module.exports = ' + JSON.stringify({ ...f.page, published: '2026-12-09' }));
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /differs from release/);
    assert.throws(() => V.validateRequest(f.root, { ...f.request, publication_date: '2026-12-09' }, TODAY), /current Eastern date/);
});

test('duplicate canonical paths and source-module path traversal cannot pass', t => {
    const f = articleFixture(t);
    f.write('content/pages/duplicate.js', 'module.exports = ' + JSON.stringify(f.page));
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /collides/);
    assert.throws(() => V.validateRequest(f.root, { ...f.request, articles: [{ module: 'content/pages/../../outside.js' }] }, TODAY), /Invalid editorial module path/);
});

test('image record cannot hide missing bytes, disallowed license or missing page usage', t => {
    const f = articleFixture(t);
    f.write('assets/img/documents.webp', '');
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /missing or empty image/);
    let manifest = JSON.parse(fs.readFileSync(path.join(f.root, 'data/images.json')));
    manifest.documents.license = 'CC BY-NC 4.0';
    f.write('data/images.json', JSON.stringify(manifest));
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /license must be/);
    manifest.documents.license = 'CC0 1.0'; manifest.documents.pages = ['/another-page/'];
    f.write('data/images.json', JSON.stringify(manifest));
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /does not register this page/);
});

test('existing semicolon-separated licensed asset lists are accepted without weakening filename matching', t => {
    const f = articleFixture(t);
    const manifest = JSON.parse(fs.readFileSync(path.join(f.root, 'data/images.json')));
    manifest.documents.files.push('documents-large.webp');
    f.write('data/images.json', JSON.stringify(manifest));
    f.write('assets/img/documents-large.webp', fs.readFileSync(path.join(f.root, 'assets/img/documents.webp')));
    const csv = fs.readFileSync(path.join(f.root, 'IMAGE_LICENSES.csv'), 'utf8').replace('documents,documents.webp,', 'documents,documents.webp; documents-large.webp,');
    f.write('IMAGE_LICENSES.csv', csv);
    assert.equal(V.validateRequest(f.root, f.request, TODAY).length, 1);
    f.write('IMAGE_LICENSES.csv', csv.replace('documents-large.webp,', 'unregistered.webp,'));
    assert.throws(() => V.validateRequest(f.root, f.request, TODAY), /filenames disagree/);
});

test('rendered validation rejects orphan pages and does not count repeated navigation links', t => {
    const f = articleFixture(t), html = renderedFixture(f);
    const selected = V.validateRequest(f.root, f.request, TODAY);
    assert.equal(V.validateRendered(f.root, selected).discovery[0].contextual_inbound.length, 3);
    f.write('working-capital/index.html', `<header><p><a href="${f.route}">Navigation</a></p></header><footer><p><a href="${f.route}">Footer</a></p></footer>`);
    assert.throws(() => V.validateRendered(f.root, selected), /found 2/);
    f.write('working-capital/index.html', `<p><a href="${f.route}">Application guide</a></p>`);
    f.write(f.route.slice(1) + 'index.html', html.replace(V.SITE + f.route, V.SITE + '/wrong/'));
    assert.throws(() => V.validateRendered(f.root, selected), /incorrect canonical/);
});

test('calculator releases are validated separately without adding article count or requiring photography', t => {
    const f = articleFixture(t, { path: '/calculators/example/', type: 'calculator', image: null });
    const request = { ...f.request, maintenance: true, articles: [], calculator_pages: f.request.articles };
    const selected = V.validateRequest(f.root, request, TODAY);
    assert.equal(selected.filter(s => s.article).length, 0);
    assert.equal(selected.filter(s => s.calculator).length, 1);
    assert.throws(() => V.validateRequest(f.root, { ...request, maintenance: false }, TODAY), /maintenance: true/);
});

test('audit comparison preserves legacy findings but catches changed HIGH details and requested-page failures', () => {
    const legacy = { check: 'structural', page: '/legacy', severity: 'HIGH', finding: 'Missing field "old"' };
    const changed = { ...legacy, finding: 'Missing field "new"' };
    const harmless = { ...legacy, page: '/other', severity: 'LOW' };
    assert.deepEqual(V.newBlockingFindings([legacy], [legacy, harmless]), []);
    assert.deepEqual(V.newBlockingFindings([legacy], [changed]), [changed]);
    assert.deepEqual(V.newBlockingFindings([legacy], [legacy], ['/legacy/']), [legacy]);
    assert.throws(() => V.auditFindings('# Content Audit Report\n| Total issues | 1 |\n'), /incomplete/);
});

function pipelineFixture(t) {
    const f = fixture(t);
    f.write('data/releases/current.json', JSON.stringify({ id: 'maintenance-test', publication_date: TODAY, articles: [], trust_pages: [], maintenance: true }));
    f.write('index.html', '<html>LEGACY</html>');
    f.write('data/content-audit-report.md', 'Original report retained exactly.\n');
    f.write('scripts/content-audit.js', `const fs=require('node:fs');const path=require('node:path');const root=path.resolve(__dirname,'..');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');const errors=[];if(html.includes('LEGACY'))errors.push('- **[HIGH]** \x60/legacy\x60 — Known legacy issue');if(html.includes('REGRESSION'))errors.push('- **[CRITICAL]** \x60/\x60 — Newly introduced regression');fs.mkdirSync(path.join(root,'data'),{recursive:true});fs.writeFileSync(path.join(root,'data/content-audit-report.md'),'# Content Audit Report\\n| Total issues | '+errors.length+' |\\n## Check: structural\\n'+errors.join('\\n')+'\\n');`);
    f.write('scripts/audit-module.js', '// Included in production audit archive fixture.\n');
    f.write('scripts/build-editorial.js', `const fs=require('node:fs');if(fs.existsSync('data/fixture-new-html.txt'))fs.writeFileSync('index.html',fs.readFileSync('data/fixture-new-html.txt'));`);
    f.write('scripts/apply-design-system.js', '// Pipeline fixture: no chrome changes needed.\n');
    f.write('scripts/build-404.js', '// Pipeline fixture: no 404 changes needed.\n');
    f.write('scripts/build-sitemap.js', `require('node:fs').writeFileSync('sitemap.xml','<urlset><url><loc>${V.SITE}/</loc></url></urlset>');`);
    f.write('tests/calculators.test.js', `require('node:test')('calculator subprocess completed',()=>{});`);
    return f;
}

test('maintenance pipeline accepts known HIGH findings and repeated builds leave identical status', t => {
    const f = pipelineFixture(t), options = { root: f.root, requestFile: 'data/releases/current.json', today: TODAY };
    const first = runRelease(options);
    assert.equal(first.result, 'passed'); assert.equal(first.article_count, 0); assert.equal(first.calculator_count, 0);
    assert.equal(first.audit.baseline_findings, 1); assert.equal(first.audit.new_blocking_findings.length, 0);
    const statusFile = path.join(f.root, 'data/release-build-status.json'); const data = fs.readFileSync(statusFile, 'utf8');
    const second = runRelease(options);
    assert.deepEqual(second, first); assert.equal(fs.readFileSync(statusFile, 'utf8'), data);
    assert.equal(fs.readFileSync(path.join(f.root, 'data/content-audit-report.md'), 'utf8'), 'Original report retained exactly.\n');
});

test('production baseline detects a regression already present before the branch build', t => {
    const f = pipelineFixture(t);
    const git = args => execFileSync('git', args, { cwd: f.root, stdio: 'pipe' });
    git(['init', '-b', 'main']); git(['add', '.']);
    git(['-c', 'user.name=Release Fixture', '-c', 'user.email=release-fixture@example.test', 'commit', '-m', 'Known production baseline']);
    f.write('index.html', '<html>LEGACY REGRESSION</html>');
    const status = runRelease({ root: f.root, requestFile: 'data/releases/current.json', baselineRef: 'main', today: TODAY });
    assert.equal(status.result, 'failed'); assert.equal(status.errors[0].phase, 'content-audit');
    assert.equal(status.audit.baseline_findings, 1); assert.equal(status.audit.new_blocking_findings.length, 1);
    assert.equal(status.audit.new_blocking_findings[0].severity, 'CRITICAL');
    assert.equal(git(['rev-list', '--count', 'HEAD']).toString().trim(), '1', 'Build preparation must not create a commit');
});

test('a failed calculator test stops preparation and records the actual failed phase', t => {
    const f = pipelineFixture(t);
    f.write('tests/calculators.test.js', `const test=require('node:test');const assert=require('node:assert/strict');test('intentional failing fixture',()=>assert.equal(1,2));`);
    const status = runRelease({ root: f.root, requestFile: 'data/releases/current.json', today: TODAY });
    assert.equal(status.result, 'failed'); assert.equal(status.errors[0].phase, 'calculator-tests');
    assert.match(status.errors[0].message, /exited with status 1/);
    assert.equal(status.article_count, 0);
});
