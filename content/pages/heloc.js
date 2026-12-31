module.exports = {
    path: '/heloc/',
    type: 'article',
    title: 'HELOC Guide for 2027: How Home Equity Lines Work',
    metaDesc: 'How a HELOC works in 2027: draw and repayment periods, CLTV limits, what lenders check, true costs, and how to compare HELOC offers before you apply.',
    kicker: 'HELOCs & Home Equity',
    h1: 'HELOC Guide for 2027: How a Home Equity Line of Credit Works',
    dek: 'A plain-English guide to borrowing against your home: how the line is sized, what lenders check, what it really costs, and when a HELOC is the wrong tool.',
    crumbs: [['Resources', '/resources/'], ['HELOC Guide', null]],
    published: '2026-12-04',
    modified: '2026-12-10',
    heroActions: [{ label: 'Calculate your equity', href: '/calculators/heloc/', style: 'primary' }, { label: 'Read the guide', href: '#guide', style: 'secondary' }],
    // Category-hub presentation (layout only; title, H1, dates and the guide below are unchanged)
    category: {
        label: 'HELOC',
        topics: [
            { title: 'Start here', desc: 'How a HELOC works', href: '#what' },
            { title: 'Rates &amp; costs', desc: 'Index, margin and fees', href: '#costs' },
            { title: 'Eligibility', desc: 'What lenders check', href: '/heloc/requirements/' },
            { title: 'Comparisons', desc: 'HELOC vs. cash-out refi', href: '/heloc/heloc-vs-cash-out-refinance/' },
            { title: 'Calculator', desc: 'Estimate your line', href: '/calculators/heloc/' },
        ],
        lead: { href: '/heloc/requirements/', kicker: 'Eligibility', title: 'HELOC qualification requirements for 2027', desc: 'Equity, credit, debt-to-income and the documents lenders review before they approve a line.' },
        guides: [
            { href: '/heloc/closing-costs/', title: 'HELOC closing costs and fees', desc: 'Compare opening charges, recurring fees and the cost of closing early.' },
            { href: '/heloc/documents-checklist/', title: 'HELOC application document checklist', desc: 'Organize income, property and mortgage records before applying.' },
            { href: '/heloc/heloc-vs-cash-out-refinance/', title: 'HELOC vs. cash-out refinance', desc: 'Compare two ways to borrow against your home.' },
            { href: '/calculators/heloc/', title: 'HELOC borrowing calculator', desc: 'Estimate your maximum line and payments.' },
            { href: '#costs', title: 'What drives HELOC rates and costs', desc: 'Variable rates, margins and fees explained.' },
            { href: '/real-estate-financing/', title: 'Real estate investor financing', desc: 'When a rental or flip needs a different loan.' },
        ],
        guideTitle: 'How a home equity line of credit works',
    },
    takeaways: [
        'A HELOC is a revolving line secured by your home, usually in second position behind your existing mortgage.',
        'Lenders size the line with a combined loan-to-value (CLTV) cap; many cap it somewhere between 80% and 90% for a primary residence.',
        'Most HELOCs have a variable rate (an index plus a margin), so payments can change.',
        'Payments usually rise when the draw period ends and repayment of principal begins.',
    ],
    sources: [
        { title: 'Publication 936, Home Mortgage Interest Deduction', publisher: 'Internal Revenue Service', url: 'https://www.irs.gov/publications/p936', accessed: '2026-12-04' },
    ],
    body: `
<div class="toc"><strong>In this guide</strong><ol>
<li><a href="#what">What a HELOC is</a></li>
<li><a href="#sizing">How lenders size your line</a></li>
<li><a href="#qualify">What lenders check</a></li>
<li><a href="#costs">Rates and costs</a></li>
<li><a href="#phases">Draw and repayment periods</a></li>
<li><a href="#compare">HELOC vs. other options</a></li>
<li><a href="#business">Using home equity for a business</a></li>
<li><a href="#2027">Planning for 2027</a></li>
</ol></div>

<h2 id="what">What a HELOC is</h2>
<p>A home equity line of credit (HELOC) is a revolving credit line secured by your home. The lender approves a maximum line, and you draw what you need, when you need it, during a set <strong>draw period</strong>. You pay interest only on the balance you have actually drawn, not on the full line.</p>
<p>Because the line is secured by your property, HELOCs usually carry lower rates than unsecured credit such as credit cards or personal loans. The trade-off is the collateral: if you cannot repay, the lender can foreclose. That single fact should shape how much you borrow and what you use the money for.</p>
<p>Most HELOCs sit in <strong>second position</strong> behind your existing first mortgage, which means you keep your current mortgage and its rate. That is the main reason homeowners with a low first-mortgage rate often look at a HELOC instead of refinancing.</p>

<h2 id="sizing">How lenders size your line</h2>
<p>Lenders size a HELOC with the <strong>combined loan-to-value ratio (CLTV)</strong>: everything secured by the home, divided by the home&rsquo;s value. The lender sets a maximum CLTV, and your line is whatever room is left under that cap after your existing mortgage.</p>
<div class="callout"><p><strong>Formula:</strong> Maximum line = (Home value &times; maximum CLTV) &minus; existing mortgage balance(s)</p>
<p><strong>Example:</strong> A $500,000 home with a $250,000 mortgage and an 80% CLTV cap: $500,000 &times; 0.80 = $400,000, minus $250,000 = a maximum line of about <strong>$150,000</strong>. At an 85% cap, the same home supports about $175,000.</p></div>
<p>Many lenders cap CLTV somewhere between 80% and 90% for an owner-occupied primary residence. Caps are usually lower for second homes and investment properties, and some lenders do not offer HELOCs on investment properties at all. The appraised value the lender uses, not the value you have in mind, sets the ceiling, so treat online value estimates as a starting point.</p>
<p>Run your own numbers with our <a href="/calculators/heloc/">HELOC borrowing calculator</a>.</p>

{{CTA:heloc:after-sizing}}

<h2 id="qualify">What lenders check</h2>
<p>HELOC underwriting looks at the property and the borrower. Exact thresholds vary by lender and change over time, so treat these as the factors to prepare rather than fixed cut-offs. We cover each one in more depth in <a href="/heloc/requirements/">HELOC qualification requirements</a>.</p>
<p>When you are ready to assemble the records, use the <a href="/heloc/documents-checklist/">HELOC application document checklist</a> to track requested periods, missing pages and follow-up questions.</p>
<ul>
<li><strong>Equity and CLTV.</strong> You need enough equity that the new line fits under the lender&rsquo;s CLTV cap.</li>
<li><strong>Credit history.</strong> Higher scores generally unlock higher CLTV limits and lower rate margins. Recent late payments, especially on a mortgage, weigh heavily.</li>
<li><strong>Debt-to-income ratio (DTI).</strong> Lenders compare your monthly debt payments, including an assumed payment on the new line, with your verified income.</li>
<li><strong>Income documentation.</strong> Expect pay stubs and W-2s, or tax returns if you are self-employed. Some lenders offer alternative documentation programs, usually with tighter limits or higher pricing.</li>
<li><strong>Property type and occupancy.</strong> Single-family primary residences are the easiest to finance; condos, multi-unit homes, rural properties and investment properties can face extra rules.</li>
<li><strong>Title and existing liens.</strong> The lender confirms that the title is clear apart from your first mortgage.</li>
</ul>

<h2 id="costs">Rates and costs</h2>
<p>For a comparison built around your expected balance and borrowing period, work through our <a href="/heloc/closing-costs/">HELOC closing costs and fees guide</a>.</p>
<p>Most HELOCs carry a <strong>variable rate</strong> made up of an index plus a margin. The index is commonly the prime rate, which tends to move when the Federal Reserve changes its policy rate. The margin is set at approval, based on your credit, CLTV and the lender&rsquo;s pricing, and normally stays fixed for the life of the line. When the index moves, your rate and payment move with it.</p>
<p>When you compare offers, look beyond the headline rate:</p>
<div class="table-wrap"><table>
<tr><th>Cost item</th><th>What to ask</th></tr>
<tr><td>Introductory rate</td><td>How long it lasts and what the rate becomes afterwards (index + margin)</td></tr>
<tr><td>Margin</td><td>The fixed amount added to the index. It drives your long-run cost more than any teaser rate does.</td></tr>
<tr><td>Rate caps</td><td>The lifetime maximum rate, and whether there are periodic caps</td></tr>
<tr><td>Closing costs</td><td>Appraisal, title, recording and origination fees, and whether the lender pays any of them</td></tr>
<tr><td>Ongoing fees</td><td>Annual fees, inactivity fees, minimum-draw requirements</td></tr>
<tr><td>Early-closure fee</td><td>Some lenders charge a fee if you close the line within the first few years, often to recapture closing costs they paid</td></tr>
<tr><td>Fixed-rate option</td><td>Whether you can lock part of the balance at a fixed rate, and what that costs</td></tr>
</table></div>
<p>Interest on home equity debt is generally tax-deductible only when the money is used to buy, build or substantially improve the home that secures the loan, and only within IRS limits. Using a HELOC for other purposes, such as debt consolidation or a business, usually does not create a mortgage-interest deduction. Confirm your situation with a tax professional.</p>

<h2 id="phases">Draw and repayment periods</h2>
<p>A HELOC has two phases. During the <strong>draw period</strong>, often around 10 years, you can borrow, repay and borrow again, and many lenders require only interest payments. During the <strong>repayment period</strong>, often 10 to 20 years, you can no longer draw, and the balance is amortized, so you pay principal plus interest.</p>
<div class="callout warn"><p><strong>Plan for payment shock.</strong> Moving from interest-only to fully amortizing payments can raise the monthly payment sharply, even if rates are unchanged. If you carry a large balance late in the draw period, model the repayment-period payment before it arrives.</p></div>
<p>Federal rules give you a three-business-day right to cancel (rescind) a HELOC secured by your principal residence after closing. The lender must give you the details in writing.</p>

<h2 id="compare">HELOC vs. other ways to tap equity</h2>
<div class="table-wrap"><table>
<tr><th></th><th>HELOC</th><th>Home equity loan</th><th>Cash-out refinance</th></tr>
<tr><td>How you receive funds</td><td>Revolving line, draw as needed</td><td>Lump sum</td><td>Lump sum</td></tr>
<tr><td>Rate type</td><td>Usually variable</td><td>Usually fixed</td><td>Fixed or adjustable</td></tr>
<tr><td>Effect on first mortgage</td><td>Kept as is</td><td>Kept as is</td><td>Replaced with a new, larger mortgage</td></tr>
<tr><td>Best fit</td><td>Costs spread over time or uncertain in size</td><td>One known expense, payment certainty</td><td>When the new first-mortgage rate is acceptable for the whole balance</td></tr>
</table></div>
<p>For a deeper comparison, read <a href="/heloc/heloc-vs-cash-out-refinance/">HELOC vs. cash-out refinance</a>.</p>

<h2 id="business">Using home equity for a business</h2>
<p>Some business owners use a HELOC to fund working capital, equipment or a business purchase because the rate can be lower than unsecured business credit. It can work, but understand the trade-offs first:</p>
<ul>
<li><strong>Your home becomes business collateral.</strong> If the business struggles, the risk lands on your house.</li>
<li><strong>Underwriting is personal.</strong> The lender qualifies you on your personal income and credit, not the business&rsquo;s cash flow.</li>
<li><strong>Some lenders restrict business use</strong> or treat it differently. Disclose the purpose honestly.</li>
<li><strong>Interest is usually not deductible as mortgage interest</strong> when the money funds a business. Business-interest treatment may apply instead; ask a tax professional how to trace and document the use of funds.</li>
</ul>
<p>Compare the HELOC against business financing that does not put your home on the line, such as an <a href="/line-of-credit/">unsecured business line of credit</a>, <a href="/equipment-financing/">equipment financing</a> secured by the equipment itself, or an <a href="/sba-loans/">SBA loan</a>.</p>

<h2 id="2027">Planning a HELOC in 2027</h2>
<p>We do not forecast where HELOC rates will be in 2027; nobody can know that with confidence. What you can control is how resilient your plan is to rate changes:</p>
<ol>
<li><strong>Stress-test the payment.</strong> Work out your payment if the rate were 2 to 3 percentage points higher than your starting rate, and during the repayment period.</li>
<li><strong>Compare margins, not teaser rates.</strong> The margin follows you for the life of the line.</li>
<li><strong>Borrow for a purpose, not a limit.</strong> An approved line is not a target. Draw only what the project needs.</li>
<li><strong>Get at least two or three quotes.</strong> Pricing, CLTV caps and fees vary meaningfully between lenders.</li>
<li><strong>Read the fee schedule</strong> for annual, inactivity and early-closure fees before you sign.</li>
</ol>

{{CTA:heloc:end}}
`,
    faqs: [
        { q: 'How much can I borrow with a HELOC?', a: 'Lenders typically take your home value, multiply it by their maximum combined loan-to-value ratio (often 80% to 90% for a primary residence), and subtract your existing mortgage balance. A $500,000 home with a $250,000 mortgage and an 80% cap supports a line of about $150,000. Use the <a href="/calculators/heloc/">HELOC calculator</a> to estimate yours.' },
        { q: 'Is HELOC interest fixed or variable?', a: 'Most HELOCs have a variable rate equal to an index, commonly the prime rate, plus a margin set at approval. Some lenders let you lock all or part of your balance at a fixed rate, sometimes for a fee.' },
        { q: 'Does a HELOC replace my current mortgage?', a: 'No. A HELOC is usually a second lien that sits behind your existing first mortgage, so your current mortgage rate and terms stay the same. A cash-out refinance, by contrast, replaces your first mortgage.' },
        { q: 'What happens when the HELOC draw period ends?', a: 'You can no longer draw new funds, and the remaining balance is usually repaid over the repayment period with principal and interest payments. That can raise the monthly payment significantly compared with interest-only payments during the draw period.' },
        { q: 'Is HELOC interest tax-deductible?', a: 'Generally only when the funds are used to buy, build or substantially improve the home that secures the line, and within IRS limits. Money used for other purposes usually does not qualify for the mortgage-interest deduction. Consult a tax professional about your situation.' },
        { q: 'Can I use a HELOC to fund my business?', a: 'Often yes, but your home becomes the collateral for a business risk, the lender qualifies you on personal income and credit, and some lenders restrict business use. Compare it against business financing that does not require your home as collateral.' },
    ],
    related: [
        { href: '/heloc/requirements/', title: 'HELOC qualification requirements', desc: 'Equity, credit, DTI and documents lenders review.' },
        { href: '/heloc/heloc-vs-cash-out-refinance/', title: 'HELOC vs. cash-out refinance', desc: 'Which way of tapping equity fits your situation.' },
        { href: '/calculators/heloc/', title: 'HELOC borrowing calculator', desc: 'Estimate your maximum line and draw-period payment.' },
        { href: '/real-estate-financing/', title: 'Real estate investor financing', desc: 'DSCR, fix-and-flip, bridge and construction loans.' },
    ],
};

// December 2026 HELOC editorial integration
module.exports.category.guides.push(...[{"href":"/heloc/rates/","title":"HELOC rates in 2027","desc":"Compare variable pricing, fees and illustrative monthly payments."},{"href":"/heloc/heloc-vs-home-equity-loan/","title":"HELOC vs. home equity loan","desc":"Compare a revolving line and a lump-sum loan."}]);
module.exports.related.push(...[{"href":"/heloc/rates/","title":"HELOC rates in 2027","desc":"Compare variable pricing, fees and illustrative monthly payments."},{"href":"/heloc/heloc-vs-home-equity-loan/","title":"HELOC vs. home equity loan","desc":"Compare a revolving line and a lump-sum loan."}]);
module.exports.body += "<p>Explore our <a href=\"/heloc/rates/\">2027 HELOC rates and costs guide</a> or compare a <a href=\"/heloc/heloc-vs-home-equity-loan/\">HELOC with a home equity loan</a> before you borrow.</p>";

// December 8 editorial integration
module.exports.category.guides.push({"href":"/heloc/draw-period/","title":"HELOC draw and repayment periods","desc":"Plan for payment changes before the line stops accepting new draws."});
module.exports.related.push({"href":"/heloc/draw-period/","title":"HELOC draw and repayment periods","desc":"Plan for payment changes before the line stops accepting new draws."});
module.exports.body += '<p>For a worked example of payment changes, read our <a href="/heloc/draw-period/">HELOC draw and repayment periods guide</a>.</p>';

module.exports.body += "\n<p>For a separate household and operating-business cash forecast, see our <a href=\"/heloc/business-use/\">HELOC business-use risk worksheet</a>.</p>\n";
module.exports.modified = "2026-12-11";

module.exports.category.guides.unshift({"href":"/heloc/business-use/","title":"Using a HELOC for a business","desc":"Test a business cash gap against the household repayment budget."});

module.exports.category.guides.unshift({"href":"/heloc/appraisal-and-home-value/","title":"HELOC appraisals and home value","desc":"See how a change in valuation affects the line limit."});
module.exports.modified = "2026-12-12";

module.exports.category.guides.unshift({"href":"/heloc/credit-line-freeze/","title":"HELOC freeze or limit reduction","desc":"Understand restricted draws and make a liquidity backup plan."});
module.exports.modified = '2026-12-13';

module.exports.body += "<p>When replacing your first mortgage while keeping a home equity line, read our guide to <a href=\"/heloc/refinance-subordination/\">refinancing with an existing HELOC</a>.</p>";
module.exports.modified = '2026-12-15';
module.exports.category.guides.unshift({"href":"/heloc/refinance-subordination/","title":"Refinancing with an existing HELOC","desc":"Compare keeping, closing or paying off a second lien and prepare for subordination."});

module.exports.category.guides.unshift({"href":"/heloc/fixed-rate-conversion/","title":"HELOC fixed-rate conversion","desc":"Compare fixed segments, variable balances and the total payment.","image":"heloc-draw-period"});
module.exports.modified = '2026-12-16';

module.exports.category.guides.unshift({"href":"/heloc/selling-home-with-heloc/","title":"Selling a home with a HELOC","desc":"Estimate sale proceeds, arrange payoff and confirm closure.","image":"heloc-heloc-vs-cash-out-refinance"});
module.exports.modified = '2026-12-17';

module.exports.category.guides.unshift({"href":"/heloc/debt-consolidation/","title":"HELOC debt consolidation costs and risks","desc":"Compare total interest, payoff terms and secured-debt risk.","image":"heloc-draw-period"});
module.exports.modified = '2026-12-18';

module.exports.category.guides.unshift({"href":"/heloc/home-renovation/","title":"HELOC for home renovations","desc":"Budget staged draws, project contingency and repayment.","image":"heloc-heloc-vs-cash-out-refinance"});

module.exports.category.guides.unshift({"href":"/heloc/right-of-rescission/","title":"HELOC right of rescission","desc":"Count the cancellation days and prepare a documented funding timeline.","image":"heloc-documents-checklist"});

module.exports.category.guides.unshift({"href":"/heloc/investment-property/","title":"Investment property HELOC","desc":"Compare collateral, rental equity and cash-flow risk.","image":"dscr-rental-loans"});

module.exports.category.guides.unshift({"href":"/heloc/interest-tax-deduction/","title":"HELOC interest and tax deductions","desc":"Trace the use of each draw and organize records before tax filing.","image":"heloc-documents-checklist"});
module.exports.modified = '2026-12-22';

module.exports.category.guides.unshift({"href":"/heloc/statement-errors/","title":"HELOC statement errors","desc":"Reconcile draws and payment credits and prepare a billing inquiry.","image":"heloc-draw-period"});

module.exports.category.guides.unshift({"href": "/heloc/interest-calculation/", "title": "HELOC interest calculation", "desc": "Estimate interest across changing daily balances.", "image": "heloc-draw-period"});

module.exports.category.guides.unshift({"href": "/heloc/application-denied/", "title": "HELOC application denied", "desc": "Read the notice, reconcile the stated reasons and organize next steps.", "image": "heloc-documents-checklist"});

module.exports.category.guides.unshift({"href":"/heloc/joint-ownership/","title":"HELOC joint ownership and signatures","desc":"Separate credit applicants, property owners and collateral signatures.","image":"heloc-documents-checklist"});

module.exports.category.guides.unshift({"href":"/heloc/minimum-draw/","title":"HELOC minimum draw and balance rules","desc":"Compare planned expenses with advance minimums and unused-line fees.","image":"heloc-draw-period"});

module.exports.category.guides.unshift({"href":"/heloc/rate-caps/","title":"HELOC rate caps and adjustment limits","desc":"Compare rate paths and stress-test the contractual ceiling.","image":"heloc-draw-period"});
