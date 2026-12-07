// Homepage: a discovery hub (owner-approved direction: friendly, category-led,
// editorial; not a lender landing page). Title, meta description, canonical,
// og:image (logo) and Organization/WebSite/BreadcrumbList JSON-LD are kept from
// the previous homepage. The WebSite SearchAction was removed because the site
// has no /search endpoint (documented in VISUAL_AUDIT_REPORT.md).
const pick = (C, ...keys) => keys.find(k => C.images()[k]) || null;

const CATS = [
    ['/credit-cards/', 'credit-card', 'Credit Cards', 'Cash back, travel, business', ''],
    ['/business-loans/', 'briefcase', 'Business Loans', 'Term loans, lines, equipment', 'navy'],
    ['/sba-loans/', 'landmark', 'SBA Loans', '7(a), 504 and industry data', ''],
    ['/heloc/', 'house', 'HELOCs', 'Borrow against home equity', 'lime'],
    ['/real-estate-financing/', 'building-2', 'Real Estate', 'DSCR, fix-and-flip, bridge', 'navy'],
    ['/calculators/', 'calculator', 'Calculators', 'HELOC and DSCR tools', 'lime'],
];
const MORE = [['/personal-loans/', 'Personal loans'], ['/savings/', 'Savings accounts'], ['/equipment-financing/', 'Equipment financing'],
    ['/line-of-credit/', 'Business lines of credit'], ['/working-capital/', 'Working capital'], ['/resources/', 'All guides']];
const CARD_TYPES = [
    ['/credit-cards/cash-back/', 'percent', 'Cash back cards', 'Earn a percentage back on everyday spending.'],
    ['/credit-cards/travel-rewards/', 'trending-up', 'Travel rewards cards', 'Points and miles for flights and hotels.'],
    ['/credit-cards/balance-transfer/', 'wallet', 'Balance transfer cards', 'Move high-interest debt to a lower intro rate.'],
    ['/credit-cards/no-annual-fee/', 'piggy-bank', 'No annual fee cards', 'Keep a card open without a yearly cost.'],
    ['/credit-cards/business/', 'store', 'Business credit cards', 'Separate business spending and earn rewards.'],
    ['/credit-cards/#audiences', 'users', 'Cards by profession', 'Picks for nurses, contractors, freelancers and more.'],
];

function renderHome({ C, icon }) {
    const hero = pick(C, 'home-hero', 'tile-sba');
    const story = (img, href, kicker, title, desc) => `<a class="ed-story" href="${href}">${img ? C.picture(img, { sizes: '(max-width: 900px) 100vw, 480px', noCaption: true }) : ''}<p class="kicker">${kicker}</p><strong>${title}</strong><span>${desc}</span></a>`;
    const list = items => `<ul class="ed-list">${items.map(([h, t, d]) => `<li><a href="${h}"><strong>${t}</strong><span>${d}</span></a></li>`).join('')}</ul>`;
    return `<div class="ed-wrap" style="padding-top:var(--s5)">
<section class="ed-panel ed-hero ed-hero--long home-ed-hero">
<div><p class="kicker">Financial education &amp; comparison</p>
<h1>Compare financial products. <em>Make smarter money decisions.</em></h1>
<p class="ed-hero__dek">Plain-English guides to credit cards, business loans, SBA financing, home equity and real estate investor loans, free to use.</p>
<p class="actions"><a class="btn btn--primary" href="/resources/">Explore the guides</a><a class="link-arrow" href="/calculators/">Run the numbers ${icon('arrow-right', 16)}</a></p></div>
${hero ? C.picture(hero, { eager: true, sizes: '(max-width: 900px) 100vw, 560px', noCaption: true }) : ''}
</section>
<nav class="ed-strip" style="--n:6" aria-label="Browse by category">${CATS.map(([h, , t, s]) => `<a href="${h}"><strong>${t}</strong><span>${s}</span></a>`).join('')}</nav>
<p class="home-more">More topics: ${MORE.map(([h, t]) => `<a href="${h}">${t}</a>`).join(' · ')}</p>
</div>
<main id="main">
<section class="ed-wrap ed-sec" id="guides" aria-labelledby="guides-h">
<div class="ed-head"><h2 id="guides-h">Make sense of your money</h2><a class="more" href="/resources/">Explore all resources &rarr;</a></div>
<div class="ed-stories">
${story(pick(C, 'heloc'), '/heloc/', 'Home equity', 'HELOC Guide for 2027', 'How HELOCs work, what lenders check and how to compare offers.')}
${story(pick(C, 'tile-business', 'business-loans'), '/business-loans/', 'Business funding', 'Compare business loans', 'Term loans, lines of credit, equipment and working capital, and what lenders look for.')}
${story(pick(C, 'tile-realestate', 'real-estate-financing'), '/real-estate-financing/', 'Real estate', 'Real estate investor financing', 'DSCR, fix-and-flip, bridge and construction loans compared.')}
</div></section>
<section class="ed-wrap ed-sec home-split" aria-labelledby="tools-h">
<div><div class="ed-head"><h2 id="tools-h">Tools for the big decisions</h2><a class="more" href="/calculators/">All calculators &rarr;</a></div>
${list([
        ['/calculators/heloc/', 'HELOC calculator', 'See how much of your home equity you could borrow, and what draw and repayment payments might be.'],
        ['/calculators/dscr/', 'DSCR calculator', 'Check whether a rental&rsquo;s rent covers its payment before you make an offer.'],
        ['/heloc/heloc-vs-cash-out-refinance/', 'HELOC vs. cash-out refinance', 'Two ways to borrow against your home, side by side.'],
    ])}</div>
<div><div class="ed-head"><h2 id="sba-h">Small business &amp; SBA</h2><a class="more" href="/sba-loans/">SBA loans &rarr;</a></div>
${list([
        ['/sba-loans/requirements/', 'SBA loan requirements', 'Credit, equity injection, eligibility and documents.'],
        ['/sba-loans/', 'SBA loans by industry', '18 industry guides built on public SBA loan-level data.'],
        ['/equipment-financing/', 'Equipment financing', 'How equipment loans and leases are structured.'],
    ])}</div>
</section>
<section class="ed-wrap ed-sec" id="credit-cards" aria-labelledby="cards-h">
<div class="ed-head"><div><h2 id="cards-h">Find a credit card for how you spend</h2><p>Browse cards by type, or by the work you do.</p></div><a class="more" href="/credit-cards/">All credit cards &rarr;</a></div>
<div class="ed-cols" style="--n:3">${CARD_TYPES.map(([h, , t, d]) => `<a href="${h}"><strong>${t}</strong><p>${d}</p></a>`).join('')}</div>
</section>
<section class="ed-wrap ed-sec" aria-labelledby="partners-h">
<div class="ed-head"><div><h2 id="partners-h">Ready to explore offers?</h2><p>These affiliated companies review requests directly. Using them is optional; our guides are free either way.</p></div></div>
<div class="grid grid--3 partner-grid">${C.ctaPanel('heloc', 'home', 'home')}${C.ctaPanel('lendmate', 'home', 'home')}${C.ctaPanel('fundrock', 'home', 'home')}</div>
</section>
<section class="ed-wrap ed-sec" aria-labelledby="trust-h">
<div class="ed-head"><h2 id="trust-h">Why trust My Money Marketplace</h2></div>
<div class="ed-cols" style="--n:3">
<div><strong>Relationships disclosed</strong><p>We name our affiliated companies and label every partner link.</p></div>
<div><strong>Sourced data</strong><p>SBA lending statistics come from public SBA loan-level data, cited on each page.</p></div>
<div><strong>Education first</strong><p>Guides explain how products work and what lenders check before you apply.</p></div>
</div></section>
</main>`;
}

module.exports = {
    path: '/',
    type: 'home',
    image: null, // og:image stays the logo, as before
    title: 'Compare Financial Products | My Money Marketplace',
    metaDesc: 'Compare credit cards, business loans, personal loans and savings accounts. Expert reviews and recommendations to help you make smarter financial decisions.',
    legacyTitle: true,
    h1: 'Compare financial products. Make smarter money decisions.',
    crumbs: [],
    renderHome,
};
