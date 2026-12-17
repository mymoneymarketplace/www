module.exports = {
    path: '/heloc/heloc-vs-cash-out-refinance/',
    type: 'article',
    title: 'HELOC vs. Cash-Out Refinance: Which Fits in 2027?',
    metaDesc: 'HELOC or cash-out refinance? Compare how each affects your first-mortgage rate, closing costs, payment risk and total interest, with a worked example.',
    kicker: 'HELOCs & Home Equity',
    h1: 'HELOC vs. Cash-Out Refinance',
    dek: 'Both let you turn home equity into cash. The right choice usually comes down to one question: what happens to the rate on your existing mortgage?',
    crumbs: [['Resources', '/resources/'], ['HELOC Guide', '/heloc/'], ['HELOC vs. Cash-Out Refinance', null]],
    published: '2026-12-04',
    modified: '2026-12-04',
    body: `
<h2>The core difference</h2>
<p>A <strong>HELOC</strong> adds a second, revolving credit line on top of your existing mortgage. Your first mortgage, and its rate, stays untouched. A <strong>cash-out refinance</strong> replaces your existing mortgage with a new, larger first mortgage and pays you the difference in cash. Your entire mortgage balance moves to the new rate.</p>
<div class="table-wrap"><table>
<tr><th></th><th>HELOC</th><th>Cash-out refinance</th></tr>
<tr><td>Existing mortgage</td><td>Kept</td><td>Paid off and replaced</td></tr>
<tr><td>Rate applies to</td><td>Only the amount you draw</td><td>The whole new mortgage balance</td></tr>
<tr><td>Rate type</td><td>Usually variable</td><td>Fixed or adjustable</td></tr>
<tr><td>How you get funds</td><td>Draw as needed during the draw period</td><td>One lump sum at closing</td></tr>
<tr><td>Closing costs</td><td>Often lower; some lenders cover part</td><td>Typically similar to a purchase mortgage</td></tr>
<tr><td>Payment</td><td>Often interest-only during draw, then amortizing</td><td>Fully amortizing from the start</td></tr>
<tr><td>Typical maximum</td><td>Lender CLTV cap, often 80% to 90%</td><td>Program LTV cap, e.g. 80% on many conventional primary-residence cash-outs</td></tr>
</table></div>

<h2>Why your current rate decides most cases</h2>
<p>If your existing mortgage rate is <strong>lower</strong> than today&rsquo;s cash-out refinance rate, refinancing raises the rate on money you have already borrowed. A HELOC leaves that low-rate balance alone and prices only the new money. If your existing rate is <strong>higher</strong> than available refinance rates, a cash-out refinance can lower the rate on the old balance <em>and</em> raise cash at the same time.</p>
<div class="callout"><p><strong>Worked example (illustrative rates, not quotes).</strong> You owe $300,000 at 3.5% and need $60,000.</p>
<p><em>Option A, HELOC:</em> keep $300,000 at 3.5%; borrow $60,000 on a HELOC at, say, 8.5% variable. The blended rate on $360,000 is about <strong>4.3%</strong>.</p>
<p><em>Option B, cash-out refinance:</em> new $360,000 mortgage at, say, 6.75%. All $360,000 now costs <strong>6.75%</strong>.</p>
<p>Even though the HELOC rate is higher, the HELOC costs far less in total interest because the $300,000 keeps its 3.5% rate. Reverse the starting rates and the answer flips.</p></div>
<p>To compare your own case, calculate a <strong>blended rate</strong>: (old balance &times; old rate + new money &times; new rate) &divide; total balance, and compare it with the cash-out rate. Then add each option&rsquo;s closing costs.</p>

{{CTA:heloc:mid}}

<h2>When a HELOC usually fits better</h2>
<ul>
<li>Your first-mortgage rate is below current refinance rates.</li>
<li>Costs will arrive over time, such as a phased renovation or tuition, or the total is uncertain.</li>
<li>You want access to funds as a backstop rather than an immediate lump sum.</li>
<li>You can absorb a variable payment, or the lender offers a fixed-rate lock option.</li>
</ul>

<h2>When a cash-out refinance usually fits better</h2>
<ul>
<li>Current refinance rates are at or below your existing mortgage rate.</li>
<li>You need one large, known amount and want a fixed, fully amortizing payment.</li>
<li>You also want to change the loan term or remove an adjustable-rate mortgage.</li>
<li>You prefer one loan and one payment over a first mortgage plus a second lien.</li>
</ul>

<h2>Risks that apply to both</h2>
<p>Both are secured by your home. Missing payments puts the property at risk, and borrowing up to the limit leaves little cushion if home values fall. Converting unsecured debt, such as credit cards, into home-secured debt lowers the rate but raises the stakes. It helps only if the spending that created the debt has stopped.</p>
<p>For a deeper look at the HELOC side, including draw-period payment shock, read the <a href="/heloc/">HELOC guide</a> and check <a href="/heloc/requirements/">HELOC requirements</a>.</p>
`,
    faqs: [
        { q: 'Is a HELOC cheaper than a cash-out refinance?', a: 'It depends mainly on your existing mortgage rate. If it is below current refinance rates, a HELOC is usually cheaper overall because only the new money carries the higher rate. If refinance rates are below your current rate, a cash-out refinance can cost less.' },
        { q: 'Can I have a HELOC and then refinance later?', a: 'Yes, but when you refinance your first mortgage the HELOC lender must agree to stay in second position (subordinate), or the HELOC must be paid off at closing. Ask about subordination policy up front.' },
        { q: 'Which is faster, a HELOC or a cash-out refinance?', a: 'Timelines depend on the lender, the valuation method and your documentation. HELOCs are often simpler transactions, but neither is guaranteed to close within a specific number of days.' },
        { q: 'How much can I take out with a cash-out refinance?', a: 'Each loan program sets a maximum loan-to-value. Many conventional cash-out refinances on a primary residence cap at 80% of the appraised value, minus your existing balance. Government and portfolio programs have their own limits.' },
    ],
    related: [
        { href: '/heloc/', title: 'HELOC guide for 2027', desc: 'How a HELOC works end to end.' },
        { href: '/calculators/heloc/', title: 'HELOC borrowing calculator', desc: 'Estimate your line and payment.' },
        { href: '/heloc/requirements/', title: 'HELOC requirements', desc: 'What lenders check before approving a line.' },
    ],
};

// December 2026 HELOC editorial integration
module.exports.body += "<p>Keeping your first mortgage may also be possible with a lump-sum equity loan. Read our <a href=\"/heloc/heloc-vs-home-equity-loan/\">HELOC versus home equity loan comparison</a> and <a href=\"/heloc/rates/\">guide to HELOC pricing</a>.</p>";

module.exports.body += "<p>If you already have a line and want to refinance the first mortgage, the lien priority creates a separate decision. See <a href=\"/heloc/refinance-subordination/\">refinancing with an existing HELOC</a>.</p>";
module.exports.modified = '2026-12-15';

module.exports.body += "<p>For a planned home sale rather than a refinance, the <a href=\"/heloc/selling-home-with-heloc/\">HELOC payoff and closing guide</a> explains how to estimate proceeds.</p>";
module.exports.modified = '2026-12-17';
