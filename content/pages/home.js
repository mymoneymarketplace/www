// Homepage: premium discovery experience (owner brief, 2026-12). Title, meta
// description, canonical, og:image (logo) and Organization/WebSite/BreadcrumbList
// JSON-LD are unchanged from the previous homepage, and so is the H1 wording: the
// display line "Make your next money move count." is complementary copy, not a
// second H1. Interactive pieces (estimator, tabs, financing scroll) are progressive
// enhancements in /assets/home.js; without JavaScript every panel and link is
// visible as ordinary HTML. Section-by-section notes: DESIGN_SYSTEM.md section 10.
const F = require('../../assets/calc/finance.js');

const pick = (C, ...keys) => keys.find(k => C.images()[k]) || null;
const money = n => F.money(n);

const CATS = [
    ['/credit-cards/', 'Credit Cards', 'Cash back, travel, business'],
    ['/business-loans/', 'Business Loans', 'Term loans, lines, equipment'],
    ['/sba-loans/', 'SBA Loans', '7(a), 504 and industry data'],
    ['/heloc/', 'HELOCs', 'Borrow against home equity'],
    ['/real-estate-financing/', 'Real Estate', 'DSCR, fix-and-flip, bridge'],
    ['/calculators/', 'Calculators', 'HELOC and DSCR tools'],
];
const MORE = [['/personal-loans/', 'Personal loans'], ['/savings/', 'Savings accounts'], ['/equipment-financing/', 'Equipment financing'],
    ['/line-of-credit/', 'Business lines of credit'], ['/working-capital/', 'Working capital'], ['/resources/', 'All guides']];
const CARD_TYPES = [
    ['/credit-cards/cash-back/', 'Cash back cards', 'Earn a percentage back on everyday spending.'],
    ['/credit-cards/travel-rewards/', 'Travel rewards cards', 'Points and miles for flights and hotels.'],
    ['/credit-cards/balance-transfer/', 'Balance transfer cards', 'Move high-interest debt to a lower intro rate.'],
    ['/credit-cards/no-annual-fee/', 'No annual fee cards', 'Keep a card open without a yearly cost.'],
    ['/credit-cards/business/', 'Business credit cards', 'Separate business spending and earn rewards.'],
    ['/credit-cards/#audiences', 'Cards by profession', 'Picks for nurses, contractors, freelancers and more.'],
];
const SBA_INDUSTRIES = [['restaurants', 'Restaurants'], ['dentists', 'Dentists'], ['veterinarians', 'Veterinarians'], ['child-care', 'Child care'],
    ['franchise', 'Franchises'], ['plumbing-hvac', 'Plumbing &amp; HVAC'], ['beauty-salons', 'Beauty salons'], ['physicians', 'Physicians']];

// Illustrative calculator examples, computed with the same functions the calculators run.
const EST = { homeValue: 650000, mortgageBalance: 280000, cltvPct: 80 };
const est = F.heloc({ ...EST, draw: 0, ratePct: 0, repayYears: 10 });
const DSCR_EX = { rent: 2400, loan: 220000, ratePct: 7, amortYears: 30, taxesYearly: 3000, insuranceYearly: 1200, hoaMonthly: 0, target: 1.25 };
const dscrEx = F.dscr(DSCR_EX);

const arrow = '<span class="hx-arrow" aria-hidden="true">&rarr;</span>';

function partnerHref(C, brand, key) {
    return `${C.BRANDS[brand].url}?utm_source=mmm&amp;utm_medium=referral&amp;utm_campaign=home&amp;utm_content=${key}`;
}
function partnerLink(C, brand, key, label, cls) {
    return `<a class="${cls}" href="${partnerHref(C, brand, key)}" rel="nofollow sponsored noopener" target="_blank" data-cta="${brand}-home-${key}">${label} ${arrow}</a>`;
}
const affil = (C, brand) => `<p class="hx-affil">Affiliated company: My Money Marketplace has an affiliated business relationship with ${C.BRANDS[brand].name}. This link is provided as a resource for visitors exploring financing options and is not an independent recommendation. <a href="/disclosures/">Disclosures</a>.</p>`;

function estimator(C) {
    const owed = EST.mortgageBalance / EST.homeValue * 100, line = est.maxLine / EST.homeValue * 100;
    const field = (id, label, k, min, max, step, v) => `<div class="hx-field">
<label for="hx-${id}">${label}</label>
<div class="hx-field__num"><span aria-hidden="true">$</span><input id="hx-${id}" type="text" inputmode="numeric" autocomplete="off" value="${v.toLocaleString('en-US')}" data-k="${k}"></div>
<input class="hx-range" type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-for="hx-${id}" aria-label="${label} slider">
</div>`;
    return `<section class="hx-est" id="estimator" aria-labelledby="hx-est-h">
<div class="hx-est__head"><p class="hx-est__kicker">Home equity estimator</p><a class="hx-est__full" href="/calculators/heloc/">Full HELOC calculator ${arrow}</a></div>
<h2 id="hx-est-h">How much could you borrow?</h2>
<form class="hx-est__form" onsubmit="return false" novalidate>
<div class="hx-est__pair">
${field('hv', 'Estimated home value', 'homeValue', 100000, 2000000, 5000, EST.homeValue)}
${field('mb', 'All home loan balances', 'mortgageBalance', 0, 1500000, 5000, EST.mortgageBalance)}
</div>
<div class="hx-field hx-field--cltv">
<label for="hx-cltv">Hypothetical combined loan-to-value <output for="hx-cltv" data-out="cltv">${EST.cltvPct}%</output></label>
<input class="hx-range" id="hx-cltv" type="range" min="60" max="90" step="5" value="${EST.cltvPct}" data-k="cltvPct" aria-describedby="hx-cltv-note">
<span class="hx-field__hint" id="hx-cltv-note">Hypothetical 60&ndash;90% range, not an offer. Each lender, including our affiliate, sets its own limit, often lower.</span>
</div>
</form>
<div class="hx-est__result" aria-live="polite" aria-atomic="true">
<span>Estimated borrowing potential</span>
<strong data-out="line">${money(est.maxLine)}</strong>
</div>
<div class="hx-bar" aria-hidden="true"><i class="hx-bar__owed" style="width:${owed.toFixed(1)}%"></i><i class="hx-bar__line" style="width:${line.toFixed(1)}%"></i></div>
<ul class="hx-legend">
<li><i class="hx-key hx-key--owed"></i>Balances <b data-out="owed">${money(EST.mortgageBalance)}</b></li>
<li><i class="hx-key hx-key--line"></i>Potential line <b data-out="line2">${money(est.maxLine)}</b></li>
<li><i class="hx-key hx-key--kept"></i>Equity kept <b data-out="kept">${money(EST.homeValue * (1 - EST.cltvPct / 100))}</b></li>
</ul>
<p class="hx-est__note">Illustrative estimate only, not an approval or a loan offer. Lenders also review credit, income and the property, so the amount available to you could be lower or zero.</p>
<div class="hx-est__actions">
${partnerLink(C, 'heloc', 'estimator', 'Explore HELOC options', 'hx-est__partner')}
</div>
${affil(C, 'heloc')}
</section>`;
}

function hero(C) {
    const img = pick(C, 'home-hero', 'home');
    return `<section class="hx-hero" aria-labelledby="hx-h1">
<div class="hx-hero__inner">
<div class="hx-hero__text">
<h1 id="hx-h1" class="hx-eyebrow">Compare financial products. Make smarter money decisions.</h1>
<p class="hx-display"><span class="hx-line"><span>Make your next</span></span> <span class="hx-line"><span>money move</span></span> <span class="hx-line"><span><em>count.</em></span></span></p>
<p class="hx-lede">Explore smarter ways to borrow, invest and grow.<span class="hx-lede__more"> Discover financing options, compare financial products and make more informed decisions.</span></p>
<p class="hx-actions"><a class="hx-btn" href="#discover">Explore your options ${arrow}</a><a class="hx-textlink" href="/calculators/heloc/">Calculate your home equity ${arrow}</a></p>
<nav class="hx-quick" aria-label="Browse by category">${CATS.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
</div>
<div class="hx-hero__media">
${img ? C.picture(img, { eager: true, sizes: '(max-width: 900px) 100vw, 56vw', noCaption: true, cls: 'hx-hero__photo' }) : ''}
${estimator(C)}
</div>
</div>
</section>`;
}

const TABS = [
    { id: 'equity', label: 'Access home equity', img: 'cc-first-time-homebuyers', kicker: 'Home equity', title: 'Put the equity in your home to work',
        text: 'A HELOC or home equity loan lets you borrow against the value you have built in your home. Learn how lines are sized, what lenders check and how the costs compare with a cash-out refinance.',
        links: [['/heloc/', 'HELOC Guide for 2027'], ['/heloc/requirements/', 'HELOC qualification requirements'], ['/heloc/heloc-vs-cash-out-refinance/', 'HELOC vs. cash-out refinance']],
        cta: ['/calculators/heloc/', 'Estimate your home equity'] },
    { id: 'business', label: 'Grow my business', img: 'business-loans', kicker: 'Business funding', title: 'Fund the next stage of your business',
        text: 'Compare term loans, lines of credit, equipment financing and SBA loans: what each is for, how lenders evaluate a business and which documents to have ready.',
        links: [['/sba-loans/requirements/', 'SBA loan requirements'], ['/line-of-credit/', 'Business lines of credit'], ['/equipment-financing/', 'Equipment financing']],
        cta: ['/business-loans/', 'Compare business loans'] },
    { id: 'realestate', label: 'Invest in real estate', img: 'real-estate-financing', kicker: 'Real estate investing', title: 'Finance rental and investment property',
        text: 'Investor loans are underwritten on the property as much as the borrower. See how DSCR, fix-and-flip, bridge and construction loans work, then test a rental&rsquo;s numbers.',
        links: [['/real-estate-financing/', 'Real estate investor financing'], ['/calculators/dscr/', 'DSCR calculator'], ['/heloc/heloc-vs-cash-out-refinance/', 'Tapping equity for a down payment']],
        cta: ['/real-estate-financing/', 'Read the investor guide'] },
    { id: 'cards', label: 'Find a credit card', img: 'cc-online-shopping', kicker: 'Credit cards', title: 'Find a card that fits how you spend',
        text: 'Browse cards by type or by the work you do, and compare annual fees, rewards structures and intro rates before you apply.',
        links: [['/credit-cards/cash-back/', 'Cash back cards'], ['/credit-cards/travel-rewards/', 'Travel rewards cards'], ['/credit-cards/#audiences', 'Cards by profession']],
        cta: ['/credit-cards/', 'Browse credit cards'] },
];

function discover(C) {
    return `<section class="hx-discover" id="discover" aria-labelledby="hx-disc-h">
<script>document.getElementById('discover').classList.add('is-js')</script>
<div class="hx-wrap">
<div class="hx-sechead"><p class="hx-kicker">Start with a goal</p><h2 id="hx-disc-h">What&rsquo;s your next financial move?</h2></div>
<div class="hx-tabs" role="tablist" aria-label="Financial goals">${TABS.map((t, i) => `<button type="button" role="tab" id="hx-tab-${t.id}" aria-controls="hx-panel-${t.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${t.label}</button>`).join('')}<span class="hx-tabs__ind" aria-hidden="true"></span></div>
<div class="hx-panels">${TABS.map((t, i) => `<div class="hx-panel${i === 0 ? ' is-active' : ''}" role="tabpanel" id="hx-panel-${t.id}" aria-labelledby="hx-tab-${t.id}">
${C.picture(t.img, { sizes: '(max-width: 900px) 100vw, 640px', noCaption: true, cls: 'hx-panel__photo' })}
<div class="hx-panel__body"><p class="hx-kicker">${t.kicker}</p><h3>${t.title}</h3><p>${t.text}</p>
<ul class="hx-links">${t.links.map(([h, l]) => `<li><a href="${h}">${l} ${arrow}</a></li>`).join('')}</ul>
<a class="hx-btn" href="${t.cta[0]}">${t.cta[1]} ${arrow}</a></div>
</div>`).join('\n')}</div>
</div>
</section>`;
}

function bento(C) {
    const story = (cls, img, href, kicker, title, desc, sizes) => `<a class="hx-story ${cls}" href="${href}">${C.picture(img, { sizes, noCaption: true, cls: 'hx-story__photo' })}<span class="hx-story__body"><span class="hx-kicker">${kicker}</span><strong>${title} ${arrow}</strong><span>${desc}</span></span></a>`;
    return `<section class="hx-sec hx-wrap" id="guides" aria-labelledby="hx-guides-h">
<div class="hx-sechead hx-sechead--row"><div><p class="hx-kicker">Guides</p><h2 id="hx-guides-h">Make informed decisions.</h2></div><a class="hx-textlink" href="/resources/">Explore all resources ${arrow}</a></div>
<div class="hx-bento">
${story('hx-story--lead', pick(C, 'heloc'), '/heloc/', 'Home equity', 'HELOC Guide for 2027', 'How a home equity line of credit works, how lenders size the line, what it really costs and when a HELOC is the wrong tool.', '(max-width: 900px) 100vw, 860px')}
<a class="hx-toolcard" href="/calculators/"><span class="hx-kicker">Financial calculators</span><strong>Run the numbers before you apply.</strong><span>Estimate a home equity line, or check whether a rental&rsquo;s rent covers its payment.</span><span class="hx-toolcard__rows"><span>HELOC calculator</span><span>DSCR calculator</span></span><span class="hx-textlink">Open the calculators ${arrow}</span></a>
${story('', pick(C, 'tile-business', 'business-loans'), '/business-loans/', 'Business financing', 'Compare business loans', 'Term loans, lines of credit, equipment and working capital, and what lenders look for.', '(max-width: 760px) 104px, (max-width: 900px) 100vw, 420px')}
${story('', pick(C, 'tile-realestate', 'real-estate-financing'), '/real-estate-financing/', 'Real estate investing', 'Real estate investor financing', 'DSCR, fix-and-flip, bridge and construction loans compared.', '(max-width: 760px) 104px, (max-width: 900px) 100vw, 420px')}
${story('', pick(C, 'cc-cash-back'), '/credit-cards/', 'Credit cards', 'Compare credit cards', 'Cash back, travel, balance transfer and business cards, plus picks by profession.', '(max-width: 760px) 104px, (max-width: 900px) 100vw, 420px')}
</div>
</section>`;
}

const FIN = [
    { brand: 'heloc', img: 'home', n: '01', kicker: 'Home equity financing', offers: ['HELOCs', 'Fixed home equity options', 'One application'], button: 'Explore HELOC options', guide: ['/heloc/', 'Read the HELOC guide'] },
    { brand: 'lendmate', img: 'tile-sba', n: '02', kicker: 'Business funding', offers: ['Term loans', 'Lines of credit', 'SBA loans', 'Equipment financing'], button: 'Compare business funding options', guide: ['/business-loans/', 'Compare business loans'] },
    { brand: 'fundrock', img: 'calculators-dscr', n: '03', kicker: 'Real estate financing', offers: ['DSCR', 'Fix-and-flip', 'Bridge', 'New construction', 'Commercial'], button: 'Explore investment property financing', guide: ['/real-estate-financing/', 'Read the investor guide'] },
];

function financing(C) {
    return `<section class="hx-fin" id="financing" aria-labelledby="hx-fin-h">
<script>document.getElementById('financing').classList.add('is-js')</script>
<div class="hx-wrap">
<div class="hx-sechead"><p class="hx-kicker">Our affiliated companies</p><h2 id="hx-fin-h">Financing for every stage of your journey.</h2>
<p>When you are ready to look at offers, these affiliated companies review requests directly. Using them is optional; our guides and calculators are free either way.</p></div>
<div class="hx-fin__grid">
<div class="hx-fin__steps">${FIN.map((f, i) => {
        const b = C.BRANDS[f.brand];
        return `<article class="hx-fin__step${i === 0 ? ' is-active' : ''}" data-i="${i}" aria-labelledby="hx-fin-${f.brand}">
${C.picture(f.img, { sizes: '(max-width: 1024px) 100vw, 560px', noCaption: true, cls: 'hx-fin__inline' })}
<p class="hx-fin__n"><span>${f.n}</span> ${f.kicker}</p>
<h3 id="hx-fin-${f.brand}">${b.name}</h3>
<p>${b.text}</p>
<ul class="hx-chips">${f.offers.map(o => `<li>${o}</li>`).join('')}</ul>
<p class="hx-fin__actions">${partnerLink(C, f.brand, 'home', f.button, 'hx-btn')}<a class="hx-textlink" href="${f.guide[0]}">${f.guide[1]} ${arrow}</a></p>
${affil(C, f.brand)}
</article>`;
    }).join('\n')}</div>
<div class="hx-fin__visual" aria-hidden="true"><div class="hx-fin__sticky">${FIN.map((f, i) => `<div class="hx-fin__frame${i === 0 ? ' is-active' : ''}">${C.picture(f.img, { sizes: '(max-width: 1024px) 100vw, 560px', noCaption: true })}<span class="hx-fin__label"><b>${f.n}</b> ${C.BRANDS[f.brand].name} &middot; ${f.kicker}</span></div>`).join('')}
<ol class="hx-fin__dots">${FIN.map((f, i) => `<li${i === 0 ? ' class="is-active"' : ''}></li>`).join('')}</ol></div></div>
</div>
</div>
</section>`;
}

function tools() {
    const row = (k, v, cls = '') => `<span class="hx-prev__row${cls}"><span>${k}</span><b>${v}</b></span>`;
    return `<section class="hx-tools" aria-labelledby="hx-tools-h">
<div class="hx-wrap">
<div class="hx-sechead hx-sechead--row"><div><p class="hx-kicker">Calculators</p><h2 id="hx-tools-h">Know your numbers before you decide.</h2></div><a class="hx-textlink" href="/calculators/">All calculators ${arrow}</a></div>
<div class="hx-tools__grid">
<a class="hx-tool hx-tool--lead" href="/calculators/heloc/"><span class="hx-tool__head"><span class="hx-kicker">Home equity</span><strong>HELOC calculator</strong><span>Estimate your maximum line, then see interest-only and repayment payments side by side.</span></span>
<span class="hx-prev">${row('Home value', money(EST.homeValue))}${row('Mortgage balance', money(EST.mortgageBalance))}${row('Combined loan-to-value', EST.cltvPct + '%')}${row('Estimated line', money(est.maxLine), ' hx-prev__row--total')}</span>
<span class="hx-tool__go">Open the HELOC calculator ${arrow}</span></a>
<a class="hx-tool" href="/calculators/dscr/"><span class="hx-tool__head"><span class="hx-kicker">Rental property</span><strong>DSCR calculator</strong><span>Check whether a rental&rsquo;s rent covers its full monthly payment, and the loan that fits your target.</span></span>
<span class="hx-prev">${row('Monthly rent', money(DSCR_EX.rent))}${row('Payment, taxes &amp; insurance', money(dscrEx.pitia))}${row('DSCR', dscrEx.dscr.toFixed(2), ' hx-prev__row--total')}</span>
<span class="hx-tool__go">Open the DSCR calculator ${arrow}</span></a>
<a class="hx-tool hx-tool--hub" href="/calculators/"><span class="hx-tool__head"><span class="hx-kicker">All tools</span><strong>Calculator hub</strong><span>What each calculator answers, the inputs you need and how to read the results.</span></span>
<span class="hx-tool__go">Browse the calculators ${arrow}</span></a>
</div>
<p class="hx-tools__note">Previews use illustrative example inputs, not quoted rates or offers.</p>
</div>
</section>`;
}

function resources(C) {
    const list = items => `<ul class="hx-links">${items.map(([h, t]) => `<li><a href="${h}">${t} ${arrow}</a></li>`).join('')}</ul>`;
    // Each topic group is a <details> element: open in the HTML (no-JS and desktop show everything),
    // collapsed on small screens by the inline script below so mobile visitors scan topic names first.
    const acc = (title, body) => `<details class="hx-acc" open><summary><h3>${title}</h3></summary>${body}</details>`;
    return `<section class="hx-sec hx-wrap hx-res" id="resources" aria-labelledby="hx-res-h">
<div class="hx-sechead"><p class="hx-kicker">Explore by topic</p><h2 id="hx-res-h">Guides for the decisions that matter.</h2></div>
<div class="hx-res__equity">
<a class="hx-res__feature" href="/heloc/heloc-vs-cash-out-refinance/">${C.picture(pick(C, 'heloc-heloc-vs-cash-out-refinance'), { sizes: '(max-width: 900px) 100vw, 640px', noCaption: true })}<span class="hx-kicker">Home equity &amp; HELOCs</span><strong>HELOC vs. cash-out refinance: which costs less? ${arrow}</strong></a>
<div>${acc('Home equity &amp; HELOCs', list([['/heloc/', 'HELOC Guide for 2027'], ['/heloc/requirements/', 'HELOC qualification requirements'], ['/calculators/heloc/', 'HELOC calculator']]))}</div>
</div>
<div class="hx-res__biz">${acc('Small business &amp; SBA financing', `<div class="hx-res__bizgrid"><div>${list([['/business-loans/', 'Compare business loans'], ['/sba-loans/', 'SBA loans'], ['/sba-loans/requirements/', 'SBA loan requirements'], ['/line-of-credit/', 'Business lines of credit'], ['/working-capital/', 'Working capital'], ['/equipment-financing/', 'Equipment financing']])}</div>
<div class="hx-res__ind"><p class="hx-res__label">SBA guides by industry, built on public SBA loan-level data</p><ul class="hx-chips hx-chips--links">${SBA_INDUSTRIES.map(([s, t]) => `<li><a href="/sba-loans/${s}/">${t}</a></li>`).join('')}<li><a href="/sba-loans/">All industries ${arrow}</a></li></ul></div></div>`)}</div>
<div class="hx-res__pair">
<div class="hx-res__re">${acc('Real estate investing', `<p>DSCR, fix-and-flip, bridge and construction loans, and how investor lenders size a deal.</p>${list([['/real-estate-financing/', 'Real estate investor financing'], ['/calculators/dscr/', 'DSCR calculator']])}`)}</div>
<div class="hx-res__cards" id="credit-cards">${acc('Credit card comparisons', `<div class="hx-cardtypes">${CARD_TYPES.map(([h, t, d]) => `<a href="${h}"><strong>${t}</strong><span>${d}</span></a>`).join('')}</div><a class="hx-textlink" href="/credit-cards/">All credit cards ${arrow}</a>`)}</div>
</div>
<div class="hx-res__edu">${acc('Financial education', `<p>More topics: ${MORE.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</p>`)}</div>
<script>if(matchMedia('(max-width: 760px)').matches)[].forEach.call(document.querySelectorAll('#resources .hx-acc'),function(d){d.open=false})</script>
</section>`;
}

function trust() {
    const items = [
        ['Education first', 'Our guides explain how products work, what lenders check and what things cost before you apply anywhere.'],
        ['Relationships disclosed', 'We name our affiliated companies, label every link to them and explain the relationship.'],
        ['Useful tools, sourced data', 'Calculators show their inputs and math. SBA lending statistics come from public SBA loan-level data, cited on each page.'],
        ['Your decision, informed', 'Terms are set by each provider and change. We encourage comparing options and reading full terms before you commit.'],
    ];
    return `<section class="hx-trust" aria-labelledby="hx-trust-h">
<div class="hx-wrap">
<div class="hx-sechead hx-sechead--row"><div><p class="hx-kicker">How we work</p><h2 id="hx-trust-h">Why trust My Money Marketplace</h2></div><a class="hx-textlink" href="/disclosures/">Read our disclosures ${arrow}</a></div>
<ol class="hx-trust__grid">${items.map(([t, d], i) => `<li><span class="hx-trust__n">0${i + 1}</span><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>
</div>
</section>`;
}

function renderHome({ C }) {
    return `<main id="main" class="hx">
${hero(C)}
${discover(C)}
${bento(C)}
${financing(C)}
${tools()}
${resources(C)}
${trust()}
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
    extraScript: '<script src="/assets/calc/finance.js" defer></script>\n<script src="/assets/home.js" defer></script>',
    renderHome,
};
