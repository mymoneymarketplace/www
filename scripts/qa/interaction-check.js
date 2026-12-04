#!/usr/bin/env node
/**
 * Browser interaction checks for the shared design system (serves the repo
 * from disk, no network). Uses the Playwright that is installed globally in
 * the build environment: `node scripts/qa/interaction-check.js`.
 *
 * Checks: mobile menu open/close + Escape, mobile accordion, desktop dropdown
 * on hover/focus, calculator invalid input -> error + dashes (no stale result),
 * edit -> recalculation, reset -> example values, wide tables scroll inside
 * their wrapper (no page-level horizontal scroll), skip link target exists.
 */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };

async function ctx(browser, viewport) {
    const c = await browser.newContext({ viewport });
    await c.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.host !== 'mmm.test') return r.abort();
        let p = path.join(ROOT, decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html';
        if (!fs.existsSync(p)) return r.fulfill({ status: 404, body: 'not found' });
        r.fulfill({ status: 200, body: fs.readFileSync(p), contentType: TYPES[path.extname(p)] || 'application/octet-stream' });
    });
    return c;
}
const text = (page, sel) => page.$eval(sel, e => e.textContent.trim());

(async () => {
    const browser = await chromium.launch();
    const errors = [];

    // ---- mobile chrome ----
    const m = await ctx(browser, { width: 390, height: 844 });
    const mp = await m.newPage();
    mp.on('pageerror', e => errors.push(e.message));
    for (const route of ['/', '/credit-cards/nurses/', '/sba-loans/restaurants/', '/heloc/']) {
        await mp.goto('http://mmm.test' + route);
        const btn = '.mmm-menu-btn';
        const navHidden = await mp.$eval('.mmm-nav', e => getComputedStyle(e).display === 'none' || e.getBoundingClientRect().height === 0 || getComputedStyle(e).visibility === 'hidden');
        await mp.click(btn);
        const open = await mp.$eval('.mmm-header', e => e.classList.contains('is-open'));
        const exp = await mp.$eval(btn, e => e.getAttribute('aria-expanded'));
        const navVisible = await mp.$eval('.mmm-nav', e => e.getBoundingClientRect().height > 100 && getComputedStyle(e).visibility !== 'hidden');
        await mp.click('.mmm-nav__item:first-child .mmm-nav__link');
        const acc = await mp.$eval('.mmm-nav__item:first-child', e => e.classList.contains('is-open') && e.querySelector('.mmm-nav__panel').getBoundingClientRect().height > 50);
        const stillHere = new URL(mp.url()).pathname === route;
        await mp.keyboard.press('Escape');
        const closed = await mp.$eval('.mmm-header', e => !e.classList.contains('is-open'));
        const hscroll = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        ok(`mobile menu ${route}`, navHidden && open && exp === 'true' && navVisible && acc && stillHere && closed && !hscroll,
            JSON.stringify({ navHidden, open, exp, navVisible, acc, stillHere, closed, hscroll }));
    }
    // wide tables scroll inside wrappers
    for (const route of ['/credit-cards/cash-back/', '/heloc/', '/sba-loans/startups/', '/real-estate-financing/']) {
        await mp.goto('http://mmm.test' + route);
        const r = await mp.evaluate(() => {
            const wide = [...document.querySelectorAll('table')].filter(t => t.scrollWidth > window.innerWidth);
            const wrapped = wide.every(t => { let e = t.parentElement; while (e && e !== document.body) { const o = getComputedStyle(e).overflowX; if (o === 'auto' || o === 'scroll') return true; e = e.parentElement; } return false; });
            return { wide: wide.length, wrapped, hscroll: document.documentElement.scrollWidth > window.innerWidth };
        });
        ok(`mobile tables ${route}`, r.wrapped && !r.hscroll, JSON.stringify(r));
    }

    // ---- desktop chrome ----
    const d = await ctx(browser, { width: 1280, height: 900 });
    const dp = await d.newPage();
    dp.on('pageerror', e => errors.push(e.message));
    await dp.goto('http://mmm.test/credit-cards/nurses/');
    await dp.hover('.mmm-nav__item:nth-child(2) .mmm-nav__link');
    await dp.waitForTimeout(250);
    const panelVis = await dp.$eval('.mmm-nav__item:nth-child(2) .mmm-nav__panel', e => getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0');
    ok('desktop dropdown on hover', panelVis);
    await dp.mouse.move(640, 700);
    await dp.focus('.mmm-nav__item:nth-child(3) .mmm-nav__link');
    await dp.keyboard.press('Tab');
    const focusInPanel = await dp.evaluate(() => !!document.activeElement.closest('.mmm-nav__panel'));
    ok('desktop dropdown keyboard focus reaches panel links', focusInPanel);
    const skip = await dp.evaluate(() => !!document.getElementById('main'));
    ok('skip-link target #main exists (legacy page)', skip);
    await dp.goto('http://mmm.test/heloc/');
    const tocHidden = await dp.$eval('.toc--inline', e => getComputedStyle(e).display === 'none').catch(() => true);
    ok('inline TOC hidden on desktop (sidebar TOC shown)', tocHidden);

    // ---- HELOC calculator ----
    await dp.goto('http://mmm.test/calculators/heloc/');
    const sl = await dp.evaluate(() => [...document.querySelectorAll('input[type=range]')].map(r => [r.dataset.for, Number(r.value), Number(document.getElementById(r.dataset.for).value.replace(/,/g, ''))]));
    ok('HELOC sliders start at the field values', sl.every(([, a, b]) => a === b), JSON.stringify(sl));
    ok('HELOC default line', (await text(dp, '#o-line')) === '$150,000', await text(dp, '#o-line'));
    await dp.fill('#hv', ''); await dp.type('#hv', 'abc');
    await dp.waitForTimeout(100);
    const hvErr = await dp.$eval('#hv', e => { const f = e.closest('.field'); const er = f && f.querySelector('.err'); return { msg: er ? er.textContent.trim() : '', inv: e.getAttribute('aria-invalid') }; });
    const lineAfterBad = await text(dp, '#o-line');
    ok('HELOC invalid input shows error, no stale result', /number/i.test(hvErr.msg) && hvErr.inv === 'true' && !/\$150,000/.test(lineAfterBad), JSON.stringify({ hvErr, lineAfterBad }));
    await dp.fill('#hv', '600000');
    await dp.waitForTimeout(100);
    ok('HELOC edit recalculates (600k home -> $230,000)', (await text(dp, '#o-line')) === '$230,000', await text(dp, '#o-line'));
    await dp.click('#heloc-calc button[type=reset], #heloc-calc .calc__reset');
    await dp.waitForTimeout(150);
    ok('HELOC reset restores example', (await text(dp, '#o-line')) === '$150,000' && (await dp.inputValue('#hv')).replace(/\D/g, '') === '500000', await text(dp, '#o-line'));

    // ---- DSCR calculator ----
    await dp.goto('http://mmm.test/calculators/dscr/');
    const sl2 = await dp.evaluate(() => [...document.querySelectorAll('input[type=range]')].map(r => [r.dataset.for, Number(r.value), Number(document.getElementById(r.dataset.for).value.replace(/,/g, ''))]));
    ok('DSCR sliders start at the field values', sl2.every(([, a, b]) => a === b), JSON.stringify(sl2));
    const dscr0 = await text(dp, '#o-dscr');
    ok('DSCR default ratio', /^1\.0[56]/.test(dscr0), dscr0);
    await dp.fill('#rent', '-5');
    await dp.waitForTimeout(100);
    const dErr = await dp.$eval('#rent', e => (e.closest('.field').querySelector('.err') || {}).textContent || '');
    ok('DSCR invalid rent shows error, no stale result', /at least|negative|number/i.test(dErr) && (await text(dp, '#o-dscr')) !== dscr0, dErr.trim());
    await dp.click('#dscr-calc button[type=reset], #dscr-calc .calc__reset');
    await dp.waitForTimeout(150);
    ok('DSCR reset restores example', (await text(dp, '#o-dscr')) === dscr0);

    // header partner button carried over from the legacy header (same href/rel)
    await dp.goto('http://mmm.test/business-loans/');
    await dp.evaluate(() => window.scrollTo(0, 800)); await dp.waitForTimeout(100);
    const pb = await dp.$eval('.mmm-btn-partner', e => ({ href: e.getAttribute('href'), rel: e.rel, vis: e.getBoundingClientRect().width > 0 })).catch(() => null);
    ok('business-loans header partner button kept', !!pb && /lendmatecapital\.com\?utm_source=mmm/.test(pb.href) && /sponsored/.test(pb.rel) && pb.vis, JSON.stringify(pb));
    ok('no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    await browser.close();
    const failed = results.filter(r => !r.pass).length;
    console.log(`\n${results.length - failed}/${results.length} checks passed`);
    process.exit(failed ? 1 : 0);
})();
