module.exports = {
    path: '/calculators/heloc/',
    type: 'calculator',
    title: 'HELOC Calculator: How Much Home Equity Can You Borrow?',
    metaDesc: 'Free HELOC calculator: estimate your maximum home equity line from home value, mortgage balance and CLTV limit, plus interest-only and repayment payments.',
    kicker: 'Financial Calculators',
    h1: 'HELOC Calculator: How Much Home Equity Can You Borrow?',
    dek: 'Estimate your maximum line of credit and see what a draw would cost each month during the draw and repayment periods.',
    crumbs: [['Resources', '/resources/'], ['Calculators', '/calculators/'], ['HELOC Calculator', null]],
    published: '2026-12-04',
    modified: '2026-12-04',
    body: `
<form class="calc" id="heloc-calc" data-clarity-mask="true" novalidate onsubmit="return false">
<div class="calc__inputs"><h2>Your numbers</h2>
<div class="field"><label for="hv">Estimated home value</label><div class="input"><span>$</span><input id="hv" name="hv" type="text" inputmode="decimal" value="500,000" aria-describedby="hv-err" autocomplete="off"></div><input type="range" data-for="hv" min="50000" max="2000000" step="5000" value="500000" aria-label="Estimated home value slider" tabindex="-1"><span class="err" id="hv-err" role="alert"></span></div>
<div class="field"><label for="mb">Mortgage balance(s) owed</label><div class="input"><span>$</span><input id="mb" name="mb" type="text" inputmode="decimal" value="250,000" aria-describedby="mb-err mb-hint" autocomplete="off"></div><span class="hint" id="mb-hint">Include any existing second mortgage or HELOC balance.</span><span class="err" id="mb-err" role="alert"></span></div>
<div class="field"><label for="cltv">Lender CLTV limit</label><div class="input"><select id="cltv" name="cltv" aria-describedby="cltv-hint"><option value="75">75%</option><option value="80" selected>80%</option><option value="85">85%</option><option value="90">90%</option></select></div><span class="hint" id="cltv-hint">Many lenders cap combined loan-to-value between 80% and 90%.</span></div>
<div class="field"><label for="draw">Amount you plan to draw</label><div class="input"><span>$</span><input id="draw" name="draw" type="text" inputmode="decimal" value="50,000" aria-describedby="draw-err" autocomplete="off"></div><input type="range" data-for="draw" min="0" max="500000" step="1000" value="50000" aria-label="Amount you plan to draw slider" tabindex="-1"><span class="err" id="draw-err" role="alert"></span></div>
<div class="field"><label for="rate">Assumed interest rate</label><div class="input"><input id="rate" name="rate" type="text" inputmode="decimal" value="8.5" aria-describedby="rate-err rate-hint" autocomplete="off"><span>%</span></div><input type="range" data-for="rate" min="2" max="15" step="0.125" value="8.5" aria-label="Assumed interest rate slider" tabindex="-1"><span class="hint" id="rate-hint">Annual rate. Most HELOC rates are variable.</span><span class="err" id="rate-err" role="alert"></span></div>
<div class="field"><label for="rterm">Repayment period</label><div class="input"><select id="rterm" name="rterm"><option value="10">10 years</option><option value="15">15 years</option><option value="20" selected>20 years</option></select></div></div>
<div class="calc__actions"><button type="reset" class="btn btn--secondary btn--sm" id="calc-reset">Reset to example</button></div>
</div>
<div class="calc__results" aria-live="polite">
<div><p class="label">Estimated maximum line</p><p class="calc__big" id="o-line">–</p><p class="calc__sub" id="o-line-sub"></p></div>
<div class="calc__bar" aria-hidden="true"><i id="b-mb" style="background:var(--navy-700)"></i><i id="b-line" style="background:var(--green-600)"></i><i id="b-rest" style="background:var(--lime-400)"></i></div>
<div class="calc__legend" aria-hidden="true"><span><i style="background:var(--navy-700)"></i>Mortgage owed</span><span><i style="background:var(--green-600)"></i>Available line</span><span><i style="background:var(--lime-400)"></i>Equity lenders keep as a cushion</span></div>
<div class="calc__rows">
<div><span>Current equity</span><b id="o-eq">–</b></div>
<div><span>Interest-only payment on your draw</span><b id="o-io">–</b></div>
<div><span>Repayment-period payment</span><b id="o-amort">–</b></div>
<div><span>Payment change when repayment starts</span><b id="o-jump">–</b></div>
</div>
<p class="calc__note" id="o-note"></p>
<p class="calc__disclaimer">Estimates only, not a loan offer. Lenders set CLTV limits, rates and terms from an appraisal and full underwriting. The rate you enter is an assumption; most HELOC rates are variable and change over time.</p>
</div>
</form>

<h2>How this calculator works</h2>
<p>Lenders size a HELOC with the <strong>combined loan-to-value ratio (CLTV)</strong>. The calculator multiplies your home value by the CLTV limit you choose and subtracts what you already owe:</p>
<div class="callout"><p><strong>Maximum line = home value &times; CLTV limit &minus; mortgage balance(s)</strong></p></div>
<p>It then estimates two payments on the amount you plan to draw:</p>
<ul>
<li><strong>Interest-only payment</strong>: draw amount &times; rate &divide; 12. Many HELOCs allow interest-only payments during the draw period.</li>
<li><strong>Repayment-period payment</strong>: the standard amortizing payment that repays the draw over the repayment period you choose, at the same rate. In practice your rate may differ by then.</li>
</ul>
<p>The gap between those two numbers is the &ldquo;payment shock&rdquo; many borrowers feel when the draw period ends. Try raising the rate by 2 to 3 points to see how sensitive your plan is.</p>

<h2>Reading your result</h2>
<ul>
<li><strong>Negative or very small line:</strong> your mortgage is already near the CLTV limit. A higher-CLTV lender, paying down principal, or waiting for appreciation are the usual paths.</li>
<li><strong>Line larger than you need:</strong> you do not have to request the maximum. A smaller line can help your debt-to-income ratio, because many lenders assume the full line is drawn.</li>
<li><strong>Payment feels tight at a higher rate:</strong> consider a fixed-rate option or a home equity loan for payment certainty.</li>
</ul>
<p>Next, check the <a href="/heloc/requirements/">HELOC qualification requirements</a> or read the full <a href="/heloc/">HELOC guide</a>.</p>

{{CTA:heloc:calculator}}
`,
    extraScript: `<script src="/assets/calc/finance.js"></script>
<script>
(function(){
  var C=window.MMMCalc, f=document.getElementById('heloc-calc'), $=function(i){return document.getElementById(i);};
  var IDS=['hv','mb','cltv','draw','rate','rterm'], MAP={hv:'homeValue',mb:'mortgageBalance',cltv:'cltvPct',draw:'draw',rate:'ratePct',rterm:'repayYears'};
  function show(errors){IDS.forEach(function(id){var e=$(id+'-err'); if(!e) return; var msg=errors[MAP[id]]||''; e.textContent=msg; $(id).closest('.input').classList.toggle('is-invalid',!!msg); $(id).setAttribute('aria-invalid',msg?'true':'false');});}
  function calc(){
    var inp={}; IDS.forEach(function(id){inp[MAP[id]]=$(id).value;});
    var r=C.heloc(inp); show(r.ok?{}:r.errors);
    if(!r.ok){['o-line','o-eq','o-io','o-amort','o-jump'].forEach(function(i){$(i).textContent='–';}); $('o-line-sub').textContent=''; var n=$('o-note'); n.textContent='Check the highlighted fields to see your estimate.'; n.className='calc__note is-warn'; ['b-mb','b-line','b-rest'].forEach(function(i){$(i).style.width='0';}); return;}
    var x=r.inputs, m=C.money;
    $('o-line').textContent=m(r.maxLine); $('o-line-sub').textContent='at a '+x.cltvPct+'% combined loan-to-value limit';
    $('o-eq').textContent=m(r.equity); $('o-io').textContent=m(r.interestOnly)+'/mo'; $('o-amort').textContent=m(r.repayment)+'/mo';
    $('o-jump').textContent=(r.paymentIncrease>=0?'+':'')+m(r.paymentIncrease)+'/mo';
    var hv=x.homeValue, mbw=Math.min(100,x.mortgageBalance/hv*100), lw=Math.min(100-mbw,r.maxLine/hv*100);
    $('b-mb').style.width=mbw+'%'; $('b-line').style.width=lw+'%'; $('b-rest').style.width=Math.max(0,100-mbw-lw)+'%';
    var note=$('o-note'); note.className='calc__note';
    if(r.rawLine<=0){note.textContent='At this CLTV limit your current balance leaves no room for a line.'; note.className='calc__note is-warn';}
    else if(r.drawExceedsLine){note.textContent='Your planned draw is larger than the estimated maximum line of '+m(r.maxLine)+'.'; note.className='calc__note is-warn';}
    else note.textContent='Current CLTV: '+Math.round(r.cltvNow)+'%. After drawing '+m(x.draw)+': '+Math.round(r.cltvAfterDraw)+'%.';
  }
  f.addEventListener('input',function(e){var t=e.target; if(t.type==='range'){var o=$(t.getAttribute('data-for')); o.value=Number(t.value).toLocaleString('en-US');} else {var s=f.querySelector('input[type=range][data-for="'+t.id+'"]'); if(s){var v=Number(String(t.value).replace(/[$,%\\s]/g,'')); if(isFinite(v)) s.value=v;}} calc();});
  f.addEventListener('change',calc);
  f.addEventListener('reset',function(){setTimeout(function(){f.querySelectorAll('input[type=range]').forEach(function(s){var o=$(s.getAttribute('data-for')); s.value=Number(String(o.value).replace(/,/g,''));}); calc();},0);});
  calc();
})();
</script>`,
    faqs: [
        { q: 'What CLTV should I use in the HELOC calculator?', a: 'Many lenders cap combined loan-to-value between 80% and 90% for a primary residence. Start with 80% for a conservative estimate, then check what lenders you are considering actually offer for your credit profile.' },
        { q: 'Why does the calculator show $0 available?', a: 'Your existing mortgage balance is above the CLTV limit you selected, so there is no room for a line under that limit. Try a higher CLTV only if lenders you are considering offer it.' },
        { q: 'Is the interest-only payment what I will actually pay?', a: 'It is an estimate at the rate you entered. Most HELOC rates are variable, some lenders require principal payments during the draw period, and the rate during repayment may differ.' },
    ],
    related: [
        { href: '/heloc/', title: 'HELOC guide for 2027', desc: 'How HELOCs work, costs and comparisons.' },
        { href: '/heloc/requirements/', title: 'HELOC requirements', desc: 'Credit, DTI, documents and property rules.' },
        { href: '/calculators/dscr/', title: 'DSCR calculator', desc: 'For rental property financing.' },
    ],
};

// December 2026 HELOC editorial integration
module.exports.body += "<p>For help interpreting these estimates, see <a href=\"/heloc/rates/\">HELOC rates and payment scenarios</a> and <a href=\"/heloc/heloc-vs-home-equity-loan/\">the comparison with fixed home equity loans</a>.</p>";

module.exports.body += '<p>Compare estimated interest-only and amortizing payments in our <a href="/heloc/draw-period/">draw and repayment planning guide</a>.</p>';
