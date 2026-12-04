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

function renderHome({ C, icon, hubSection }) {
    const hero = pick(C, 'home-hero', 'tile-sba');
    const helocImg = pick(C, 'heloc');
    const bizImg = pick(C, 'tile-business', 'business-loans');
    const reImg = pick(C, 'tile-realestate', 'real-estate-financing');
    const split = (img, flip, inner) => `<div class="feature-split${flip ? ' feature-split--flip' : ''}">${img ? C.picture(img, { sizes: '(max-width: 900px) 100vw, 560px' }) : ''}<div>${inner}</div></div>`;
    return `<section class="home-hero"><div class="home-hero__arc" aria-hidden="true"></div><div class="home-hero__inner">
<div><p class="kicker kicker--light">Financial education &amp; comparison</p>
<h1>Compare financial products. <em>Make smarter money decisions.</em></h1>
<p class="home-hero__lede">Plain-English guides to credit cards, business loans, SBA financing, home equity and real estate investor loans, free to use.</p>
<nav class="home-hero__chips" aria-label="Popular topics">
<a href="/credit-cards/">${icon('credit-card', 16)}Credit cards</a><a href="/business-loans/">${icon('briefcase', 16)}Business loans</a><a href="/heloc/">${icon('house', 16)}HELOCs</a><a href="/calculators/">${icon('calculator', 16)}Calculators</a>
</nav></div>
${hero ? C.picture(hero, { eager: true, sizes: '(max-width: 900px) 0px, 560px', noCaption: true }) : ''}
</div></section>
<main id="main">
<section class="home-cats" aria-labelledby="cats-h"><div class="wrap">
<h2 id="cats-h" class="visually-hidden">Browse by category</h2>
<div class="home-cats__panel">${CATS.map(([h, ic, t, s, v]) => `<a class="cat" href="${h}"><span class="tile__icon${v ? ' tile__icon--' + v : ''}">${icon(ic, 28)}</span>${t}<small>${s}</small></a>`).join('')}</div>
<p class="home-cats__more">More topics: ${MORE.map(([h, t]) => `<a href="${h}">${t}</a>`).join(' · ')}</p>
</div></section>
${hubSection({ id: 'guides', title: 'Popular guides', desc: 'Start with the questions readers ask most.', href: '/resources/', more: 'Browse all guides', cols: 4, items: [
        { href: '/heloc/', kicker: 'Home equity', title: 'HELOC Guide for 2027', desc: 'How HELOCs work, what lenders check and how to compare offers.' },
        { href: '/real-estate-financing/', kicker: 'Real estate', title: 'Real Estate Investor Financing', desc: 'DSCR, fix-and-flip, bridge and construction loans compared.' },
        { href: '/sba-loans/requirements/', kicker: 'SBA loans', title: 'SBA Loan Requirements', desc: 'Credit, equity injection, eligibility and documents.' },
        { href: '/business-loans/', kicker: 'Business loans', title: 'Compare Business Loans', desc: 'Term loans, lines of credit, equipment and working capital.' },
    ] })}
<section class="section section--alt" id="credit-cards"><div class="wrap">
<div class="section-head"><div><h2>Find a credit card for how you spend</h2><p>Browse cards by type, or by the work you do.</p></div><a class="more link-arrow" href="/credit-cards/">All credit cards ${icon('arrow-right', 16)}</a></div>
<div class="grid grid--3">${CARD_TYPES.map(([h, ic, t, d]) => `<a class="tile tile--row" href="${h}"><span class="tile__icon">${icon(ic, 24)}</span><span><strong>${t}</strong><span>${d}</span></span></a>`).join('')}</div>
</div></section>
<section class="section"><div class="wrap">
${split(helocImg, false, `<p class="kicker">Home equity</p><h2>See how much of your home equity you could borrow</h2>
<p>A HELOC lets you borrow against your home as you need it. Lenders usually cap total borrowing at a percentage of the home&rsquo;s value, so the line depends on your balance, your home&rsquo;s value and the lender&rsquo;s limit.</p>
<ul class="checklist"><li>How lines are sized and what lenders check</li><li>Draw-period vs. repayment-period payments</li><li>HELOC vs. cash-out refinance, side by side</li></ul>
<p class="actions"><a class="btn btn--primary" href="/calculators/heloc/">Try the HELOC calculator</a> <a class="btn btn--secondary" href="/heloc/">Read the HELOC guide</a></p>`)}
</div></section>
<section class="section section--alt"><div class="wrap">
${split(bizImg, true, `<p class="kicker">Business financing</p><h2>Understand business loans before you apply</h2>
<p>Compare term loans, lines of credit, equipment financing and SBA loans: what each is for, how lenders evaluate your business and which documents to have ready.</p>
<ul class="checklist"><li>SBA requirements and 18 industry guides built on public SBA loan data</li><li>Equipment, working capital and line-of-credit guides</li></ul>
<p class="actions"><a class="btn btn--primary" href="/business-loans/">Compare business loans</a> <a class="btn btn--secondary" href="/sba-loans/">Explore SBA loans</a></p>`)}
</div></section>
<section class="section"><div class="wrap">
${split(reImg, false, `<p class="kicker">Real estate investing</p><h2>Finance rental and investment properties</h2>
<p>Investor loans are underwritten on the property as much as the borrower. Learn how DSCR, fix-and-flip, bridge and construction loans work, then check whether a rental&rsquo;s rent covers its payment.</p>
<p class="actions"><a class="btn btn--primary" href="/calculators/dscr/">Try the DSCR calculator</a> <a class="btn btn--secondary" href="/real-estate-financing/">Read the investor guide</a></p>`)}
</div></section>
<section class="section section--alt" aria-labelledby="partners-h"><div class="wrap">
<div class="section-head"><div><h2 id="partners-h">Ready to explore offers?</h2><p>These affiliated companies review requests directly. Using them is optional; our guides are free either way.</p></div></div>
<div class="grid grid--3 partner-grid">${C.ctaPanel('heloc', 'home', 'home')}${C.ctaPanel('lendmate', 'home', 'home')}${C.ctaPanel('fundrock', 'home', 'home')}</div>
</div></section>
<section class="section" aria-labelledby="trust-h"><div class="wrap">
<div class="section-head"><div><h2 id="trust-h">Why trust My Money Marketplace</h2></div></div>
<div class="trust">
<div><span class="tile__icon">${icon('shield-check', 26)}</span><p><strong>Relationships disclosed</strong>We name our affiliated companies and label every partner link.</p></div>
<div><span class="tile__icon tile__icon--navy">${icon('chart-column', 26)}</span><p><strong>Sourced data</strong>SBA lending statistics come from public SBA loan-level data, cited on each page.</p></div>
<div><span class="tile__icon tile__icon--lime">${icon('book-open', 26)}</span><p><strong>Education first</strong>Guides explain how products work and what lenders check before you apply.</p></div>
</div></div></section>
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
