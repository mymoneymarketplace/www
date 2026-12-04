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
<div class="calc" id="heloc-calc">
  <div class="calc-grid">
    <div><label for="hv">Estimated home value ($)</label><input id="hv" type="number" min="0" step="1000" value="500000" inputmode="decimal"></div>
    <div><label for="mb">Mortgage balance(s) owed ($)</label><input id="mb" type="number" min="0" step="1000" value="250000" inputmode="decimal"></div>
    <div><label for="cltv">Lender CLTV limit</label><select id="cltv"><option value="0.75">75%</option><option value="0.8" selected>80%</option><option value="0.85">85%</option><option value="0.9">90%</option></select></div>
    <div><label for="draw">Amount you plan to draw ($)</label><input id="draw" type="number" min="0" step="1000" value="50000" inputmode="decimal"></div>
    <div><label for="rate">Assumed interest rate (%)</label><input id="rate" type="number" min="0" max="30" step="0.125" value="8.5" inputmode="decimal"></div>
    <div><label for="rterm">Repayment period (years)</label><select id="rterm"><option value="10">10</option><option value="15">15</option><option value="20" selected>20</option></select></div>
  </div>
  <div class="calc-out" aria-live="polite">
    <div class="stat"><span>Current equity</span><strong id="o-eq">&ndash;</strong></div>
    <div class="stat"><span>Estimated maximum line</span><strong id="o-line">&ndash;</strong></div>
    <div class="stat"><span>Interest-only payment on draw</span><strong id="o-io">&ndash;</strong></div>
    <div class="stat"><span>Repayment-period payment</span><strong id="o-amort">&ndash;</strong></div>
  </div>
  <p class="calc-note" id="o-note"></p>
  <p class="calc-note">Estimates only, not a loan offer. Lenders set CLTV limits, rates and terms from an appraisal and full underwriting. The rate you enter is an assumption; most HELOC rates are variable and will change over time.</p>
</div>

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
    extraScript: `<script>
(function(){
  var $=function(id){return document.getElementById(id);};
  var fmt=function(n){return (n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');};
  function calc(){
    var hv=+$('hv').value||0, mb=+$('mb').value||0, c=+$('cltv').value, d=+$('draw').value||0, r=(+$('rate').value||0)/100, n=(+$('rterm').value)*12;
    var line=hv*c-mb, eq=hv-mb, i=r/12;
    var io=d*i, am=i>0?d*i/(1-Math.pow(1+i,-n)):d/n;
    $('o-eq').textContent=fmt(eq);
    $('o-line').textContent=line>0?fmt(line):'$0';
    $('o-io').textContent=fmt(io)+'/mo';
    $('o-amort').textContent=fmt(am)+'/mo';
    var note='';
    if(line<=0) note='At this CLTV limit your current balance leaves no room for a line.';
    else if(d>line) note='Your planned draw is larger than the estimated maximum line of '+fmt(line)+'.';
    else note='Current CLTV: '+(hv?Math.round(mb/hv*100):0)+'%. After drawing '+fmt(d)+': '+(hv?Math.round((mb+d)/hv*100):0)+'%.';
    $('o-note').textContent=note;
  }
  ['hv','mb','cltv','draw','rate','rterm'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc);});
  calc();
})();
</script>`,
    faqs: [
        { q: 'What CLTV should I use in the HELOC calculator?', a: 'Many lenders cap combined loan-to-value between 80% and 90% for a primary residence. Start with 80% for a conservative estimate, then check what lenders you are considering actually offer for your credit profile.' },
        { q: 'Why is my estimated line negative?', a: 'Your existing mortgage balance is above the CLTV limit you selected, so there is no room for a line under that limit. Try a higher CLTV only if lenders you are considering offer it.' },
        { q: 'Is the interest-only payment what I will actually pay?', a: 'It is an estimate at the rate you entered. Most HELOC rates are variable, some lenders require principal payments during the draw period, and the rate during repayment may differ.' },
    ],
    related: [
        { href: '/heloc/', title: 'HELOC guide for 2027', desc: 'How HELOCs work, costs and comparisons.' },
        { href: '/heloc/requirements/', title: 'HELOC requirements', desc: 'Credit, DTI, documents and property rules.' },
        { href: '/calculators/dscr/', title: 'DSCR calculator', desc: 'For rental property financing.' },
    ],
};
