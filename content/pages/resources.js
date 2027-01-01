// Resources hub: rendered by the hub template as photo article cards
// (images resolve automatically from data/images.json by route).
const section = (id, title, desc, cards, more) => ({ id, title, desc, alt: false, items: cards.map(([href, t, d]) => ({ href, title: t, desc: d })), ...(more || {}) });

module.exports = {
    path: '/resources/',
    type: 'hub',
    title: 'Financial Guides & Calculators | My Money Marketplace',
    metaDesc: 'Every My Money Marketplace guide in one place: HELOCs and home equity, business and SBA loans, real estate investor loans, credit cards and calculators.',
    kicker: 'Resources',
    h1: 'Financial Guides &amp; Calculators',
    dek: 'Plain-English guides to borrowing, organized by what you are trying to do. Each guide explains how the product works and what lenders check before you apply.',
    crumbs: [['Resources', null]],
    published: '2026-12-04',
    modified: '2026-12-04',
    intro: `<nav class="home-hero__chips topic-chips" aria-label="Jump to a topic"><a href="#home-equity">HELOCs &amp; Home Equity</a><a href="#business">Business Financing</a><a href="#sba">SBA Loans</a><a href="#real-estate">Real Estate</a><a href="#cards">Credit Cards</a><a href="#calculators">Calculators</a><a href="#guides">Personal Finance</a></nav>`,
    sections: [
        section('home-equity', 'HELOCs &amp; Home Equity', 'Borrowing against the equity in your home: how lines are sized, what they cost, and how they compare with refinancing.', [
            ['/heloc/', 'HELOC Guide for 2027', 'How a home equity line of credit works, start to finish.'],
            ['/heloc/requirements/', 'HELOC Qualification Requirements', 'Equity, credit, DTI, documents and property rules.'],
            ['/heloc/heloc-vs-cash-out-refinance/', 'HELOC vs. Cash-Out Refinance', 'Which way to tap equity, with a worked example.'],
            ['/calculators/heloc/', 'HELOC Calculator', 'How much home equity can you borrow?'],
        ]),
        section('business', 'Business Financing', 'Funding for operating businesses: what each product is for and how lenders evaluate it.', [
            ['/business-loans/', 'Compare Business Loans', 'Overview of business loan types and how to qualify.'],
            ['/equipment-financing/', 'Equipment Financing', 'Loans and leases for machinery, vehicles and technology.'],
            ['/line-of-credit/', 'Business Line of Credit', 'Revolving credit for cash-flow gaps.'],
            ['/working-capital/', 'Working Capital Loans', 'Short-term funding for operating expenses.'],
            ['/credit-cards/business/', 'Business Credit Cards', 'Separate business spending and manage float.'],
        ]),
        section('sba', 'SBA Loans', 'SBA-guaranteed financing by scenario, with industry guides built on public SBA loan data.', [
            ['/sba-loans/', 'SBA Loans Hub', 'All SBA guides, including 18 industry pages.'],
            ['/sba-loans/requirements/', 'SBA Loan Requirements', 'The complete qualification guide.'],
            ['/sba-loans/startups/', 'SBA Loans for Startups', 'Options for new businesses and what lenders expect.'],
            ['/sba-loans/business-acquisition/', 'SBA Loans for Business Acquisition', 'Financing the purchase of an existing business.'],
            ['/sba-loans/franchise/', 'SBA Loans for Franchises', 'Franchise Directory status and deal mechanics.'],
            ['/sba-loans/bad-credit/', 'SBA Loans with Bad Credit', 'Compensating factors and alternatives.'],
            ['/sba-loans/no-collateral/', 'SBA Loans with No Collateral', 'How collateral and personal guarantees work.'],
            ['/sba-loans/after-bankruptcy/', 'SBA Loan After Bankruptcy', 'Chapter 7, 11 and 13 considerations.'],
            ['/sba-loans/self-employed/', 'SBA Loans for the Self-Employed', 'Sole proprietor documentation.'],
            ['/sba-loans/women/', 'SBA Loans for Women-Owned Businesses', 'Programs and resources.'],
            ['/sba-loans/veterans/', 'SBA Loans for Veterans', 'Veteran-focused programs and fee relief.'],
            ['/sba-loans/minority/', 'SBA Loans for Minority-Owned Businesses', '8(a), MBDA and CDFI resources.'],
            ['/sba-loans/disaster/', 'SBA Disaster Loans', 'EIDL timelines and bridge funding.'],
        ]),
        section('real-estate', 'Real Estate Financing', 'Financing for investors: rentals, flips, bridge, construction and commercial property.', [
            ['/real-estate-financing/', 'Real Estate Investor Financing for 2027', 'DSCR, fix-and-flip, bridge, construction and commercial loans.'],
            ['/calculators/dscr/', 'DSCR Calculator', 'Does the rent cover the payment?'],
        ]),
        section('cards', 'Credit Cards', 'Card comparisons by feature and by the people who use them.', [
            ['/credit-cards/', 'Credit Cards Hub', 'All card categories and audience guides.'],
            ['/credit-cards/cash-back/', 'Cash Back Cards', 'Flat-rate, tiered and rotating categories.'],
            ['/credit-cards/travel-rewards/', 'Travel Rewards Cards', 'Points, miles and transfer partners.'],
            ['/credit-cards/balance-transfer/', 'Balance Transfer Cards', 'Intro APR periods and transfer fees.'],
            ['/credit-cards/no-annual-fee/', 'No Annual Fee Cards', 'Rewards without a yearly fee.'],
            ['/credit-cards/credit-builder/', 'Credit Builder Cards', 'Starting or rebuilding credit.'],
            ['/credit-cards/nurses/', 'Credit Cards for Nurses', 'Shift work, commuting and everyday spending.'],
            ['/credit-cards/photographers/', 'Credit Cards for Photographers', 'Gear, travel and software spending.'],
            ['/credit-cards/attorneys/', 'Credit Cards for Attorneys', 'Travel and professional expenses.'],
            ['/credit-cards/veterans/', 'Credit Cards for Veterans', 'Benefits and protections for service members.'],
            ['/credit-cards/seniors/', 'Credit Cards for Seniors', 'Simple rewards and fraud protection.'],
        ]),
        section('calculators', 'Financial Calculators', 'Run the numbers before you talk to a lender.', [
            ['/calculators/heloc/', 'HELOC Calculator', 'Maximum line and draw-period payment.'],
            ['/calculators/home-equity-loan/', 'Home Equity Loan Payment Calculator', 'Fixed monthly payments, total interest and upfront costs.'],
            ['/calculators/dscr/', 'DSCR Calculator', 'Debt service coverage for rental loans.'],
            ['/calculators/', 'All Calculators', 'Every calculator in one place.'],
        ]),
        section('guides', 'Personal Finance Guides', 'Consumer borrowing and saving.', [
            ['/personal-loans/', 'Personal Loans', 'How personal loans work and how to compare them.'],
            ['/personal-loans/debt-consolidation/', 'Debt Consolidation Loans', 'When consolidating actually saves money.'],
            ['/personal-loans/home-improvement/', 'Home Improvement Loans', 'Unsecured options vs. home equity.'],
            ['/personal-loans/bad-credit/', 'Personal Loans for Bad Credit', 'What to expect and what to avoid.'],
            ['/savings/', 'Savings Accounts', 'How savings account types differ.'],
        ]),
    ],
};

// December 2026 HELOC editorial integration
module.exports.sections.find(s => s.id === 'home-equity').items.push(...[{"href":"/heloc/rates/","title":"HELOC rates in 2027","desc":"Compare variable pricing, fees and illustrative monthly payments."},{"href":"/heloc/heloc-vs-home-equity-loan/","title":"HELOC vs. home equity loan","desc":"Compare a revolving line and a lump-sum loan."}]);

module.exports.sections.find(s=>s.id==='home-equity').items.push({"href":"/heloc/draw-period/","title":"HELOC draw and repayment periods","desc":"Plan for payment changes before the line stops accepting new draws."});
module.exports.sections.find(s=>s.id==='real-estate').items.push({"href":"/real-estate-financing/dscr-loans/","title":"DSCR rental property loans","desc":"Understand qualifying rent, cash flow and the investor loan file."});

// December 10 recovery articles, grouped by their distinct educational intent.
module.exports.sections.find(s => s.id === "home-equity").items.push(...[{"href":"/heloc/closing-costs/","title":"HELOC closing costs and fees","desc":"Compare upfront, ongoing and early-closure costs with a worked example."},{"href":"/heloc/documents-checklist/","title":"HELOC documents checklist","desc":"Build an organized application file and resolve common document gaps."}]);
module.exports.sections.find(s => s.id === "business").items.push(...[{"href":"/business-loans/documents-checklist/","title":"Business loan documents checklist","desc":"Prepare financial records, a use-of-funds plan and a repayment forecast."}]);
module.exports.sections.find(s => s.id === "real-estate").items.push(...[{"href":"/real-estate-financing/rental-property-cash-flow/","title":"Rental property cash flow","desc":"Account for vacancy, operating costs, debt payments and repair reserves."}]);
module.exports.modified = "2026-12-10";

module.exports.sections.find(s => s.id === 'home-equity').items.unshift({"href":"/heloc/business-use/","title":"HELOC for Business Funding: 2027 Risk Worksheet","desc":"Model late receipts and household repayment separately.","image":"heloc-documents-checklist"});
module.exports.sections.find(s => s.id === 'real-estate').items.unshift({"href":"/real-estate-financing/fix-and-flip-loans/","title":"2027 Fix-and-Flip Financing Budget","desc":"Compare acquisition, rehab draw timing and exit costs.","image":"cc-contractors"});
module.exports.modified = "2026-12-11";

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/appraisal-and-home-value/","title":"HELOC appraisals and home value","desc":"See how a change in valuation affects the line limit.","image":"heloc-requirements"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/line-of-credit-vs-term-loan/","title":"Business line of credit vs. term loan","desc":"Compare seasonal borrowing and amortizing financing with examples.","image":"line-of-credit"});
module.exports.modified = "2026-12-12";

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/credit-line-freeze/","title":"HELOC freeze or limit reduction","desc":"Prepare for restricted draws and understand notice rules.","image":"heloc-draw-period"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/bridge-loans/","title":"Real estate bridge loan exit planning","desc":"Budget temporary financing and stress-test repayment.","image":"real-estate-financing"});
module.exports.modified = '2026-12-13';

module.exports.sections.find(s=>s.id==='business').items.unshift(...[{"href":"/business-loans/cash-flow-forecast/","title":"Business loan cash flow forecast","desc":"Model receipts, debt payments and cash reserves before borrowing.","image":"resources"},{"href":"/business-loans/personal-guarantee/","title":"Business loan personal guarantees","desc":"Understand the scope of a guarantee, collateral and possible release.","image":"sba-business-acquisition"}]);
module.exports.modified = '2026-12-14';

module.exports.sections.find(s => s.id === 'home-equity').items.unshift({"href":"/heloc/refinance-subordination/","title":"Refinancing with an existing HELOC","desc":"Compare keeping, closing or paying off a second lien and prepare for subordination."});
module.exports.sections.find(s => s.id === 'real-estate').items.unshift({"href":"/real-estate-financing/construction-loans/","title":"Ground-up construction loan draw planning","desc":"Build a cost-to-complete budget and model delayed draws and exit funding."});

module.exports.sections.find(s => s.id === 'home-equity').items.unshift({"href":"/heloc/fixed-rate-conversion/","title":"HELOC fixed-rate conversion","desc":"Compare fixed segments, variable balances and the total payment.","image":"heloc-draw-period"});
module.exports.sections.find(s => s.id === 'business').items.unshift({"href":"/business-loans/equipment-loan-vs-lease/","title":"Equipment loan vs. lease","desc":"Compare cash outlay, end-of-term buyouts and residual value.","image":"equipment-financing"});
module.exports.modified = '2026-12-16';

module.exports.sections.find(s => s.id === 'home-equity').items.unshift({"href":"/heloc/selling-home-with-heloc/","title":"Selling a home with a HELOC","desc":"Estimate sale proceeds, arrange payoff and confirm closure.","image":"heloc-heloc-vs-cash-out-refinance"});
module.exports.sections.find(s => s.id === 'business').items.unshift({"href":"/business-loans/refinancing-existing-debt/","title":"Refinancing existing business debt","desc":"Compare dated payoffs, monthly cash flow and remaining costs.","image":"resources"});
module.exports.modified = '2026-12-17';

module.exports.sections.find(s => s.id === 'home-equity').items.unshift({"href":"/heloc/debt-consolidation/","title":"HELOC debt consolidation costs and risks","desc":"Compare total interest, payoff terms and secured-debt risk.","image":"heloc-draw-period"});
module.exports.sections.find(s => s.id === 'real-estate').items.unshift({"href":"/real-estate-financing/rental-purchase-reserves/","title":"Rental purchase cash and reserves","desc":"Estimate closing cash, initial repairs and liquidity.","image":"dscr-rental-loans"});
module.exports.modified = '2026-12-18';

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/home-renovation/","title":"HELOC for home renovations","desc":"Budget staged draws, project contingency and repayment.","image":"heloc-heloc-vs-cash-out-refinance"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/collateral/","title":"Business loan collateral","desc":"Prepare an asset schedule and compare collateral scope.","image":"equipment-financing"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/right-of-rescission/","title":"HELOC right of rescission","desc":"Count the cancellation days and prepare a documented funding timeline.","image":"heloc-documents-checklist"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/cap-rate-vs-cash-on-cash/","title":"Cap rate vs. cash-on-cash return","desc":"Separate property income from financed investor cash flow.","image":"dscr-rental-loans"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/investment-property/","title":"Investment property HELOC","desc":"Compare collateral, rental equity and cash-flow risk.","image":"dscr-rental-loans"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/factor-rate-vs-apr/","title":"Factor rate vs. APR","desc":"Compare net proceeds, total payments and annualized costs.","image":"resources"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/interest-tax-deduction/","title":"HELOC interest and tax deductions","desc":"Trace the use of each draw and organize records before tax filing.","image":"heloc-documents-checklist"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/prepayment-penalties/","title":"Business financing prepayment costs","desc":"Compare dated payoff quotes, early-payment fees and remaining cash reserves.","image":"business-loan-documents-checklist"});
module.exports.modified = '2026-12-22';

module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/borrowing-base/","title":"Business borrowing base","desc":"Calculate eligible collateral, reserves and available credit.","image":"working-capital"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/balloon-payment/","title":"Commercial mortgage balloon payments","desc":"Estimate maturity balances and refinancing gaps.","image":"dscr-rental-loans"});
module.exports.modified = '2026-12-23';

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/statement-errors/","title":"HELOC statement errors","desc":"Reconcile draws and payment credits and prepare a billing inquiry.","image":"heloc-draw-period"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/loan-covenants/","title":"Business loan covenants","desc":"Build a reporting calendar and test financial headroom.","image":"resources"});
module.exports.modified = '2026-12-24';

module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/debt-schedule/","title":"Business debt schedule","desc":"Reconcile debt balances and map maturities.","image":"business-loan-documents-checklist"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/rent-roll/","title":"Rent roll review","desc":"Reconcile leases and receipts, and map expirations.","image":"dscr-rental-loans"});
module.exports.sections.find(s=>s.id==='calculators').items.push({"href":"/calculators/business-loan-payment/","title":"Business Loan Payment Calculator","desc":"Estimate fixed monthly principal and interest and total scheduled payments."});
module.exports.modified='2026-12-25';

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href": "/heloc/interest-calculation/", "title": "HELOC interest calculation", "desc": "Estimate interest across changing daily balances.", "image": "heloc-draw-period"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href": "/business-loans/seasonal-working-capital/", "title": "Seasonal working capital", "desc": "Model peak cash gaps and the timing of repayment.", "image": "working-capital"});

module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/break-even-sales/","title":"Business loan break-even sales","desc":"Estimate incremental collected sales needed to cover a payment.","image":"business-loan-documents-checklist"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/debt-yield/","title":"Commercial real estate debt yield","desc":"Size debt against annual NOI and compare other constraints.","image":"real-estate-financing"});
module.exports.modified='2026-12-27';

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href": "/heloc/application-denied/", "title": "HELOC application denied", "desc": "Read the notice, reconcile the stated reasons and organize next steps.", "image": "heloc-documents-checklist"});

module.exports.sections.find(s=>s.id==='business').items.unshift({"href": "/business-loans/bank-statement-reconciliation/", "title": "Business loan bank statement reconciliation", "desc": "Separate operating receipts from other credits and reconcile cash balances.", "image": "business-loan-documents-checklist"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/joint-ownership/","title":"HELOC joint ownership and signatures","desc":"Separate credit applicants, property owners and collateral signatures.","image":"heloc-documents-checklist"});

module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/environmental-due-diligence/","title":"Commercial property environmental due diligence","desc":"Plan environmental review milestones, contingency and financing timing.","image":"real-estate-financing"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/minimum-draw/","title":"HELOC minimum draw and balance rules","desc":"Compare planned expenses with advance minimums and unused-line fees.","image":"heloc-draw-period"});
module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/construction-interest-reserve/","title":"Construction loan interest reserve","desc":"Project reserve depletion and test delay and rate scenarios.","image":"cc-construction-workers"});

module.exports.sections.find(s=>s.id==='home-equity').items.unshift({"href":"/heloc/rate-caps/","title":"HELOC rate caps and adjustment limits","desc":"Compare rate paths and stress-test the contractual ceiling.","image":"heloc-draw-period"});
module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/cash-conversion-cycle/","title":"Business cash conversion cycle","desc":"Measure inventory, receivable and payable days and operating funds tied up.","image":"working-capital"});

module.exports.sections.find(s=>s.id==='business').items.unshift({"href":"/business-loans/debt-service-coverage/","title":"Business debt service coverage","desc":"Reconcile operating cash and required payments.","image":"business-loan-documents-checklist"});

module.exports.sections.find(s=>s.id==='real-estate').items.unshift({"href":"/real-estate-financing/construction-retainage/","title":"Construction loan retainage","desc":"Reconcile lender holdbacks and contractor payment obligations.","image":"cc-construction-workers"});
