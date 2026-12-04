module.exports = {
    path: '/calculators/dscr/',
    type: 'calculator',
    title: 'DSCR Calculator for Rental Property Loans',
    metaDesc: 'Free DSCR calculator for rental properties: enter rent, loan amount, rate, taxes, insurance and HOA to see your debt service coverage ratio and payment.',
    kicker: 'Financial Calculators',
    h1: 'DSCR Calculator for Rental Property Loans',
    dek: 'See whether a rental&rsquo;s rent covers its full housing payment, the test DSCR lenders use instead of your personal income.',
    crumbs: [['Resources', '/resources/'], ['Calculators', '/calculators/'], ['DSCR Calculator', null]],
    published: '2026-12-04',
    modified: '2026-12-04',
    body: `
<div class="calc" id="dscr-calc">
  <div class="calc-grid">
    <div><label for="rent">Monthly rent ($)</label><input id="rent" type="number" min="0" step="25" value="2600" inputmode="decimal"></div>
    <div><label for="loan">Loan amount ($)</label><input id="loan" type="number" min="0" step="1000" value="280000" inputmode="decimal"></div>
    <div><label for="rate">Assumed interest rate (%)</label><input id="rate" type="number" min="0" max="30" step="0.125" value="7.5" inputmode="decimal"></div>
    <div><label for="term">Amortization (years)</label><select id="term"><option value="30" selected>30</option><option value="25">25</option><option value="20">20</option><option value="io">Interest-only</option></select></div>
    <div><label for="tax">Annual property taxes ($)</label><input id="tax" type="number" min="0" step="100" value="4200" inputmode="decimal"></div>
    <div><label for="ins">Annual insurance ($)</label><input id="ins" type="number" min="0" step="100" value="1800" inputmode="decimal"></div>
    <div><label for="hoa">Monthly HOA dues ($)</label><input id="hoa" type="number" min="0" step="10" value="0" inputmode="decimal"></div>
    <div><label for="target">Target DSCR</label><select id="target"><option value="1.0">1.00</option><option value="1.1">1.10</option><option value="1.2">1.20</option><option value="1.25" selected>1.25</option></select></div>
  </div>
  <div class="calc-out" aria-live="polite">
    <div class="stat"><span>Principal &amp; interest</span><strong id="o-pi">&ndash;</strong></div>
    <div class="stat"><span>Total PITIA</span><strong id="o-pitia">&ndash;</strong></div>
    <div class="stat"><span>DSCR</span><strong id="o-dscr">&ndash;</strong></div>
    <div class="stat"><span>Max loan at target DSCR</span><strong id="o-max">&ndash;</strong></div>
  </div>
  <p class="calc-note" id="o-note"></p>
  <p class="calc-note">Estimates only, not a loan offer. Lenders decide which rent figure to use (lease or appraiser market rent), set their own DSCR minimums, and price loans from full underwriting.</p>
</div>

<h2>The formula</h2>
<div class="callout"><p><strong>DSCR = monthly rent &divide; monthly PITIA</strong></p>
<p>PITIA = principal and interest + property taxes &divide; 12 + insurance &divide; 12 + HOA dues.</p></div>
<p>A DSCR of <strong>1.00</strong> means the rent exactly covers the payment. Above 1.00, the property produces more rent than the payment requires; below 1.00, you would be covering a shortfall each month. Many lenders look for 1.00 to 1.25 or higher for their standard pricing, and some accept lower ratios with a larger down payment or a higher rate.</p>
<p>The &ldquo;max loan at target DSCR&rdquo; figure works backwards: it finds the largest loan whose PITIA still meets your target ratio at the rate and amortization you entered. It does not account for the lender&rsquo;s loan-to-value limit, which may be lower.</p>

<h2>Common reasons a DSCR comes in lower than expected</h2>
<ul>
<li><strong>The lender uses market rent, not your projection.</strong> Appraisers estimate market rent; for vacant properties that is usually the figure used.</li>
<li><strong>Taxes reset after purchase.</strong> In many areas, property taxes are reassessed on sale. Use the expected post-purchase tax figure, not the seller&rsquo;s.</li>
<li><strong>Insurance quotes vary widely</strong> by location, especially in high-risk areas. Get a real quote early.</li>
<li><strong>Interest-only payments</strong> improve DSCR on paper, but some lenders qualify on the amortizing payment.</li>
</ul>
<p>Learn how DSCR loans compare with other investor financing in our <a href="/real-estate-financing/">real estate investor financing guide</a>.</p>

{{CTA:fundrock:calculator}}
`,
    extraScript: `<script>
(function(){
  var $=function(id){return document.getElementById(id);};
  var fmt=function(n){return '$'+Math.round(n).toLocaleString('en-US');};
  function pi(L,r,t){var i=r/12; if(t==='io') return L*i; var n=(+t)*12; return i>0?L*i/(1-Math.pow(1+i,-n)):L/n;}
  function calc(){
    var rent=+$('rent').value||0, L=+$('loan').value||0, r=(+$('rate').value||0)/100, t=$('term').value;
    var esc=(+$('tax').value||0)/12+(+$('ins').value||0)/12+(+$('hoa').value||0), tgt=+$('target').value;
    var p=pi(L,r,t), pitia=p+esc, d=pitia>0?rent/pitia:0;
    var unit=pi(1,r,t), maxPI=rent/tgt-esc, maxL=unit>0&&maxPI>0?maxPI/unit:0;
    $('o-pi').textContent=fmt(p)+'/mo';
    $('o-pitia').textContent=fmt(pitia)+'/mo';
    $('o-dscr').textContent=d.toFixed(2);
    $('o-max').textContent=fmt(maxL);
    var cf=rent-pitia;
    $('o-note').textContent=(d>=tgt?'Meets':'Below')+' your target of '+tgt.toFixed(2)+'. Rent minus PITIA: '+(cf<0?'-':'')+fmt(Math.abs(cf))+'/mo (before vacancy, repairs and management).';
  }
  ['rent','loan','rate','term','tax','ins','hoa','target'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc);});
  calc();
})();
</script>`,
    faqs: [
        { q: 'What DSCR do lenders require?', a: 'It varies by lender and program. Many look for 1.00 to 1.25 or higher for standard pricing; some allow ratios below 1.00 with more down payment, more reserves or a higher rate.' },
        { q: 'Does DSCR include vacancy and maintenance?', a: 'The standard DSCR used for qualifying usually compares gross rent with PITIA and does not deduct vacancy, repairs or management. Your own cash-flow analysis should include those costs.' },
        { q: 'Is DSCR the same as cash flow?', a: 'No. DSCR is a coverage ratio for underwriting. A property can have a DSCR above 1.00 and still lose money once vacancy, repairs, capital expenses and management are counted.' },
    ],
    related: [
        { href: '/real-estate-financing/', title: 'Real estate investor financing', desc: 'DSCR, flip, bridge and construction loans.' },
        { href: '/calculators/heloc/', title: 'HELOC calculator', desc: 'Estimate a line from your home equity.' },
        { href: '/calculators/', title: 'All calculators', desc: 'Borrowing and qualification tools.' },
    ],
};
