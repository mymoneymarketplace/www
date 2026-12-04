#!/usr/bin/env node
// Builds /404.html (served by GitHub Pages with HTTP 404 for any missing URL,
// including the retired /business-loans/<city>-<st>/ pages). noindex.
'use strict';
const fs = require('fs'), path = require('path');
const { render } = require('./build-editorial.js');
let html = render({
    path: '/404/', type: 'hub', title: 'Page Not Found | My Money Marketplace',
    metaDesc: 'The page you requested is not available. Browse our business financing, SBA, HELOC, real estate and credit card guides.',
    h1: 'Page not found', kicker: '404',
    dek: 'This page does not exist or has been retired. Our city-by-city business loan pages were consolidated into our main business financing guides.',
    crumbs: [['Page not found', null]], published: '2026-12-04', modified: '2026-12-04',
    body: `<div class="card-grid">
<a class="rcard" href="/business-loans/"><strong>Business Loans</strong><span>Compare business loan types and how to qualify.</span></a>
<a class="rcard" href="/sba-loans/"><strong>SBA Loans</strong><span>SBA guides by scenario and industry.</span></a>
<a class="rcard" href="/heloc/"><strong>HELOC Guide</strong><span>How home equity lines of credit work.</span></a>
<a class="rcard" href="/real-estate-financing/"><strong>Real Estate Financing</strong><span>DSCR, fix-and-flip, bridge and construction loans.</span></a>
<a class="rcard" href="/credit-cards/"><strong>Credit Cards</strong><span>Card comparisons by category and audience.</span></a>
<a class="rcard" href="/resources/"><strong>All Resources</strong><span>Every guide and calculator.</span></a>
</div>`,
});
html = html.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">')
    .replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '')
    .replace(/<script type="application\/ld\+json">.*?<\/script>/s, '');
fs.writeFileSync(path.join(__dirname, '..', '404.html'), html);
console.log('wrote 404.html');
