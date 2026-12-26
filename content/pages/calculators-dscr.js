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
    modified: '2026-12-10',
    body: `
<form class="calc" id="dscr-calc" data-clarity-mask="true" novalidate onsubmit="return false">
<div class="calc__inputs"><h2>The rental</h2>
<div class="field"><label for="rent">Monthly rent</label><div class="input"><span>$</span><input id="rent" name="rent" type="text" inputmode="decimal" value="2,600" aria-describedby="rent-err rent-hint" autocomplete="off"></div><input type="range" data-for="rent" min="500" max="15000" step="25" value="2600" aria-label="Monthly rent slider" tabindex="-1"><span class="hint" id="rent-hint">Use the lease or an appraiser’s market-rent estimate.</span><span class="err" id="rent-err" role="alert"></span></div>
<div class="field"><label for="loan">Loan amount</label><div class="input"><span>$</span><input id="loan" name="loan" type="text" inputmode="decimal" value="280,000" aria-describedby="loan-err" autocomplete="off"></div><input type="range" data-for="loan" min="50000" max="2000000" step="5000" value="280000" aria-label="Loan amount slider" tabindex="-1"><span class="err" id="loan-err" role="alert"></span></div>
<div class="field"><label for="rate">Assumed interest rate</label><div class="input"><input id="rate" name="rate" type="text" inputmode="decimal" value="7.5" aria-describedby="rate-err rate-hint" autocomplete="off"><span>%</span></div><input type="range" data-for="rate" min="3" max="14" step="0.125" value="7.5" aria-label="Assumed interest rate slider" tabindex="-1"><span class="hint" id="rate-hint">Annual rate.</span><span class="err" id="rate-err" role="alert"></span></div>
<div class="field"><label for="term">Amortization</label><div class="input"><select id="term" name="term"><option value="30" selected>30 years</option><option value="25">25 years</option><option value="20">20 years</option><option value="io">Interest-only</option></select></div></div>
<div class="field"><label for="tax">Annual property taxes</label><div class="input"><span>$</span><input id="tax" name="tax" type="text" inputmode="decimal" value="4,200" aria-describedby="tax-err" autocomplete="off"></div><span class="err" id="tax-err" role="alert"></span></div>
<div class="field"><label for="ins">Annual insurance</label><div class="input"><span>$</span><input id="ins" name="ins" type="text" inputmode="decimal" value="1,800" aria-describedby="ins-err" autocomplete="off"></div><span class="err" id="ins-err" role="alert"></span></div>
<div class="field"><label for="hoa">Monthly HOA dues</label><div class="input"><span>$</span><input id="hoa" name="hoa" type="text" inputmode="decimal" value="0" aria-describedby="hoa-err" autocomplete="off"></div><span class="err" id="hoa-err" role="alert"></span></div>
<div class="field"><label for="target">Target DSCR</label><div class="input"><select id="target" name="target" aria-describedby="target-hint"><option value="1.0">1.00</option><option value="1.1">1.10</option><option value="1.2">1.20</option><option value="1.25" selected>1.25</option></select></div><span class="hint" id="target-hint">Many lenders look for 1.00 to 1.25 or higher.</span></div>
<div class="calc__actions"><button type="reset" class="btn btn--secondary btn--sm" id="calc-reset">Reset to example</button></div>
</div>
<div class="calc__results" aria-live="polite">
<div><p class="label">Debt service coverage ratio</p><p class="calc__big" id="o-dscr">–</p><p class="calc__sub" id="o-dscr-sub"></p></div>
<div class="calc__bar" aria-hidden="true"><i id="b-pi" style="background:var(--navy-700)"></i><i id="b-esc" style="background:var(--navy-200)"></i><i id="b-cf" style="background:var(--green-600)"></i></div>
<div class="calc__legend" aria-hidden="true"><span><i style="background:var(--navy-700)"></i>Principal &amp; interest</span><span><i style="background:var(--navy-200)"></i>Taxes, insurance, HOA</span><span><i style="background:var(--green-600)"></i>Rent left over</span></div>
<div class="calc__rows">
<div><span>Principal &amp; interest</span><b id="o-pi">–</b></div>
<div><span>Total PITIA</span><b id="o-pitia">–</b></div>
<div><span>Rent minus PITIA</span><b id="o-cf">–</b></div>
<div><span>Max loan at target DSCR</span><b id="o-max">–</b></div>
</div>
<p class="calc__note" id="o-note"></p>
<p class="calc__disclaimer">Estimates only, not a loan offer. Lenders set rent, rate, reserve and DSCR requirements during underwriting. Cash flow shown is before vacancy, repairs and management.</p>
</div>
</form>

<div class="callout"><p><strong>Turn the ratio into a complete budget.</strong> This calculator's rent-minus-PITIA result is before vacancy, repairs, management and replacement reserves. Follow the <a href="/real-estate-financing/rental-property-cash-flow/">rental property cash flow example</a> to estimate the amount available after those costs and reserve allocations.</p></div>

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
    extraScript: `<script src="/assets/calc/finance.js"></script>
<script>
(function(){
  var C=window.MMMCalc, f=document.getElementById('dscr-calc'), $=function(i){return document.getElementById(i);};
  var IDS=['rent','loan','rate','term','tax','ins','hoa','target'], MAP={rent:'rent',loan:'loan',rate:'ratePct',term:'amortYears',tax:'taxesYearly',ins:'insuranceYearly',hoa:'hoaMonthly',target:'target'};
  function show(errors){IDS.forEach(function(id){var e=$(id+'-err'); if(!e) return; var msg=errors[MAP[id]]||''; e.textContent=msg; $(id).closest('.input').classList.toggle('is-invalid',!!msg); $(id).setAttribute('aria-invalid',msg?'true':'false');});}
  function calc(){
    var inp={}; IDS.forEach(function(id){inp[MAP[id]]=$(id).value;}); if(inp.amortYears==='io') inp.amortYears=0;
    var r=C.dscr(inp); show(r.ok?{}:r.errors);
    if(!r.ok){['o-dscr','o-pi','o-pitia','o-cf','o-max'].forEach(function(i){$(i).textContent='–';}); $('o-dscr-sub').textContent=''; var n=$('o-note'); n.textContent='Check the highlighted fields to see your estimate.'; n.className='calc__note is-warn'; ['b-pi','b-esc','b-cf'].forEach(function(i){$(i).style.width='0';}); return;}
    var m=C.money, x=r.inputs;
    $('o-dscr').textContent=r.dscr.toFixed(2); $('o-dscr-sub').textContent=(r.meetsTarget?'Meets':'Below')+' your target of '+x.target.toFixed(2);
    $('o-pi').textContent=m(r.principalInterest)+'/mo'; $('o-pitia').textContent=m(r.pitia)+'/mo'; $('o-cf').textContent=m(r.cashFlow)+'/mo'; $('o-max').textContent=m(r.maxLoan);
    var base=Math.max(x.rent,r.pitia); $('b-pi').style.width=(r.principalInterest/base*100)+'%'; $('b-esc').style.width=(r.escrow/base*100)+'%'; $('b-cf').style.width=(Math.max(0,r.cashFlow)/base*100)+'%';
    var n=$('o-note'); n.className=r.meetsTarget?'calc__note':'calc__note is-warn';
    n.textContent=r.cashFlow<0?'Rent does not cover the full housing payment at these numbers.':'Rent covers PITIA '+r.dscr.toFixed(2)+' times. Cash flow is before vacancy, repairs and management.';
  }
  f.addEventListener('input',function(e){var t=e.target; if(t.type==='range'){var o=$(t.getAttribute('data-for')); o.value=Number(t.value).toLocaleString('en-US');} else {var s=f.querySelector('input[type=range][data-for="'+t.id+'"]'); if(s){var v=Number(String(t.value).replace(/[$,%\\s]/g,'')); if(isFinite(v)) s.value=v;}} calc();});
  f.addEventListener('change',calc);
  f.addEventListener('reset',function(){setTimeout(function(){f.querySelectorAll('input[type=range]').forEach(function(s){var o=$(s.getAttribute('data-for')); s.value=Number(String(o.value).replace(/,/g,''));}); calc();},0);});
  calc();
})();
</script>`,
    faqs: [
        { q: 'What DSCR do lenders require?', a: 'It varies by lender and program. Many look for 1.00 to 1.25 or higher for standard pricing; some allow ratios below 1.00 with more down payment, more reserves or a higher rate.' },
        { q: 'Does DSCR include vacancy and maintenance?', a: 'The standard DSCR used for qualifying usually compares gross rent with PITIA and does not deduct vacancy, repairs or management. Your own cash-flow analysis should include those costs.' },
        { q: 'Is DSCR the same as cash flow?', a: 'No. DSCR is a coverage ratio for underwriting. A property can have a DSCR above 1.00 and still lose money once vacancy, repairs, capital expenses and management are counted.' },
    ],
    related: [
        { href: '/real-estate-financing/rental-property-cash-flow/', title: 'Rental property cash flow', desc: 'See the full budget behind rent, operating expenses, debt payments and reserves.' },
        { href: '/real-estate-financing/', title: 'Real estate investor financing', desc: 'DSCR, flip, bridge and construction loans.' },
        { href: '/calculators/heloc/', title: 'HELOC calculator', desc: 'Estimate a line from your home equity.' },
        { href: '/calculators/', title: 'All calculators', desc: 'Borrowing and qualification tools.' },
    ],
};

module.exports.body += '<p>For help distinguishing the ratio from actual profitability, see our <a href="/real-estate-financing/dscr-loans/">DSCR loan and rental cash-flow guide</a>.</p>';
