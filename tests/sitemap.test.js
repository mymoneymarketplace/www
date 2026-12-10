'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
    currentEasternDate, isValidDate, resolveLastmod, normalizeDateMap,
    parseExistingSitemapDates, loadEditorialDates, collectSitemapEntries,
    lastmodForFile, classify, buildSitemap, validateXml, SITE_BASE,
} = require('../scripts/build-sitemap');

const TODAY = '2026-12-10';

function entry(route, lastmod) {
    const urlPath = route === '/' ? '/' : route.replace(/\/$/, '');
    return { url: SITE_BASE + (urlPath === '/' ? '/' : `${urlPath}/`), urlPath, lastmod, ...classify(urlPath) };
}

function fixture(t) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mmm-sitemap-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    function write(relative, text = '<html><body>fixture</body></html>') {
        const filename = path.join(root, relative);
        fs.mkdirSync(path.dirname(filename), { recursive: true });
        fs.writeFileSync(filename, text);
        return filename;
    }
    return { root, write };
}

test('publication fallback follows Eastern date across UTC midnight and daylight saving time', () => {
    assert.equal(currentEasternDate(new Date('2026-12-11T02:00:00Z')), '2026-12-10');
    assert.equal(currentEasternDate(new Date('2026-12-11T05:00:00Z')), '2026-12-11');
    assert.equal(currentEasternDate(new Date('2026-07-11T03:59:59Z')), '2026-07-10');
    assert.equal(currentEasternDate(new Date('2026-07-11T04:00:00Z')), '2026-07-11');
});

test('lastmod accepts real calendar dates and rejects invalid or future values', () => {
    assert.equal(isValidDate('2024-02-29'), true);
    for (const invalid of ['2026-02-29', '2026-04-31', '2026-13-01', '2026-1-01', 'today', null]) {
        assert.equal(isValidDate(invalid), false, String(invalid));
        assert.throws(() => resolveLastmod('/article/', {
            today: TODAY, editorialDates: { '/article/': invalid },
        }), /Invalid lastmod/);
    }
    assert.throws(() => resolveLastmod('/article/', {
        today: TODAY, editorialDates: { '/article/': '2026-12-11' },
    }), /Future lastmod/);
});

test('editorial modified date corrects an inflated existing sitemap date', () => {
    assert.equal(resolveLastmod('/heloc/requirements/', {
        today: TODAY,
        editorialDates: new Map([['/heloc/requirements', '2026-12-04']]),
        existingDates: { '/heloc/requirements/': TODAY },
        legacyModified: { '/heloc/requirements/': '2026-12-09' },
    }), '2026-12-04');
});

test('legacy content changes use explicit dates; unchanged routes retain prior dates', () => {
    const options = {
        today: TODAY,
        existingDates: new Map([['/business-loans', '2026-12-04'], ['/contact', '2026-11-01']]),
        legacyModified: { '/business-loans/': TODAY },
    };
    assert.equal(resolveLastmod('/business-loans/', options), TODAY);
    assert.equal(resolveLastmod('/contact/', options), '2026-11-01');
    assert.equal(resolveLastmod('/new-guide/', options), TODAY);
    assert.throws(() => normalizeDateMap({ '/contact': '2026-12-11' }, { today: TODAY }), /Future lastmod/);
});

test('previous sitemap dates normalize routes and reject corrupt dates', () => {
    const xml = buildSitemap([entry('/', '2026-12-04'), entry('/contact/', '2026-11-01')]);
    const dates = parseExistingSitemapDates(xml, { today: TODAY });
    assert.deepEqual([...dates], [['/', '2026-12-04'], ['/contact', '2026-11-01']]);
    assert.throws(() => parseExistingSitemapDates(xml.replace('2026-11-01', '2026-02-30'), { today: TODAY }), /Invalid lastmod/);
    assert.throws(() => parseExistingSitemapDates(xml.replace('2026-11-01', '2026-12-11'), { today: TODAY }), /Future lastmod/);
    assert.throws(() => parseExistingSitemapDates('<broken-sitemap>', { today: TODAY }), /Invalid existing sitemap/);
    assert.throws(() => normalizeDateMap({ '/contact': '2026-11-01', '/contact/': '2026-11-02' }, { today: TODAY }), /Conflicting/);
});

test('trust additions and topical business articles retain intended metadata', () => {
    for (const route of ['/about', '/about/', '/editorial-standards/']) {
        assert.deepEqual(classify(route), { changefreq: 'yearly', priority: '0.4', kind: 'trust' });
    }
    assert.deepEqual(classify('/business-loans/application-documents/'), {
        changefreq: 'monthly', priority: '0.6', kind: 'business-article',
    });
    assert.equal(classify('/business-loans/').kind, 'hub');
    assert.equal(classify('/credit-cards/teachers/').priority, '0.6');
    assert.equal(classify('/sba-loans/restaurants/').priority, '0.8');
});

test('checkout times and footer rewrites cannot inflate lastmod; repeated builds are identical', t => {
    const { root, write } = fixture(t);
    const home = write('index.html');
    const legacy = write('contact/index.html');
    write('business-loans/application-documents/index.html');
    write('content/pages/documents.js', "module.exports = { path: '/business-loans/application-documents/', modified: '2026-12-09' };\n");
    write('content/pages/home.js', "module.exports = { path: '/' };\n");
    write('sitemap.xml', buildSitemap([entry('/', '2026-12-04'), entry('/contact/', '2026-11-01')]));
    const before = collectSitemapEntries(root, { today: TODAY });
    const firstXml = buildSitemap(before.entries);
    assert.deepEqual(validateXml(firstXml, 3), []);
    assert.equal(before.entries.find(page => page.urlPath === '/business-loans/application-documents').lastmod, '2026-12-09');
    write('sitemap.xml', firstXml);

    // Simulate a new checkout and a shared-footer rebuild on the next day.
    for (const filename of [home, legacy]) {
        fs.writeFileSync(filename, '<html><body>unchanged article<footer>new shared footer</footer></body></html>');
        fs.utimesSync(filename, new Date('2026-12-11T15:00:00Z'), new Date('2026-12-11T15:00:00Z'));
    }
    const after = collectSitemapEntries(root, { today: '2026-12-11' });
    assert.equal(buildSitemap(after.entries), firstXml);
    assert.equal(lastmodForFile(legacy, { root, today: '2026-12-11', existingDates: { '/contact': '2026-11-01' } }), '2026-11-01');

    // The file walk includes only pages that actually exist; a stale sitemap URL
    // must not recreate removed location content or leak a route into the output.
    write('sitemap.xml', buildSitemap([...after.entries, entry('/business-loans/removed-city/', '2026-01-01')]));
    const withoutRemovedPage = collectSitemapEntries(root, { today: '2026-12-11' });
    assert.equal(withoutRemovedPage.entries.length, 3);
    assert.equal(withoutRemovedPage.entries.some(page => page.url.includes('removed-city')), false);
});

test('editorial updates are reloaded and invalid dates stop the build', t => {
    const { root, write } = fixture(t);
    const contentDir = path.join(root, 'content', 'pages');
    write('about/index.html');
    write('content/pages/about.js', "module.exports = { path: '/about/', modified: '2026-12-09' };\n");
    assert.equal(loadEditorialDates(contentDir, { today: TODAY }).get('/about'), '2026-12-09');
    write('content/pages/about.js', "module.exports = { path: '/about/', modified: '2026-12-10' };\n");
    assert.equal(collectSitemapEntries(root, { today: TODAY }).entries[0].lastmod, TODAY);
    write('content/pages/about.js', "module.exports = { path: '/about/', modified: '2026-12-11' };\n");
    assert.throws(() => collectSitemapEntries(root, { today: TODAY }), /Future lastmod/);
});
