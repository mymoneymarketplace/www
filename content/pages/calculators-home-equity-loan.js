module.exports = {
  path: '/calculators/home-equity-loan/',
  type: 'calculator',
  title: 'Home Equity Loan Payment Calculator | My Money Marketplace',
  metaDesc: 'Estimate fixed home equity loan payments, total interest, upfront fees and first-year principal reduction. Compare loan amounts and repayment terms.',
  kicker: 'Financial Calculators',
  h1: 'Home Equity Loan Payment Calculator',
  dek: 'Estimate the monthly payment and full-term borrowing cost of a fixed-rate, fully amortizing home equity loan, with upfront costs paid separately.',
  crumbs: [['Resources', '/resources/'], ['Calculators', '/calculators/'], ['Home Equity Loan Calculator', null]],
  published: '2026-12-10',
  modified: '2026-12-10',
  image: null,
  body: `
<p>The starting values below are an <strong>illustrative example, not current rates or a loan offer</strong>. Replace them with the amount, fixed interest rate, term and upfront costs in a written quote. This tool estimates principal and interest; it does not determine eligibility or available home equity.</p>
<form class="calc" id="home-equity-loan-calc" data-clarity-mask="true" novalidate>
<div class="calc__inputs"><h2>Your loan assumptions</h2>
<div class="field"><label for="hel-amount">Loan amount</label><div class="input"><span>$</span><input id="hel-amount" name="amount" type="text" inputmode="decimal" value="60,000" aria-describedby="hel-amount-hint hel-amount-err" autocomplete="off"></div><span class="hint" id="hel-amount-hint">Amount borrowed, excluding costs paid separately.</span><span class="err" id="hel-amount-err" role="alert"></span></div>
<div class="field"><label for="hel-rate">Annual fixed interest rate</label><div class="input"><input id="hel-rate" name="ratePct" type="text" inputmode="decimal" value="8" aria-describedby="hel-rate-hint hel-rate-err" autocomplete="off"><span>%</span></div><span class="hint" id="hel-rate-hint">Use the contractual interest rate, not an APR that includes fees.</span><span class="err" id="hel-rate-err" role="alert"></span></div>
<div class="field"><label for="hel-term">Repayment term</label><div class="input"><input id="hel-term" name="termYears" type="text" inputmode="numeric" value="15" aria-describedby="hel-term-hint hel-term-err" autocomplete="off"><span>years</span></div><span class="hint" id="hel-term-hint">Whole years, from 1 to 40. Actual available terms depend on the lender.</span><span class="err" id="hel-term-err" role="alert"></span></div>
<div class="field"><label for="hel-fees">Upfront closing costs paid separately</label><div class="input"><span>$</span><input id="hel-fees" name="closingCosts" type="text" inputmode="decimal" value="1,500" aria-describedby="hel-fees-hint hel-fees-err" autocomplete="off"></div><span class="hint" id="hel-fees-hint">Optional. Leave blank for $0. These costs are not added to principal.</span><span class="err" id="hel-fees-err" role="alert"></span></div>
<div class="calc__actions"><button type="reset" class="btn btn--secondary btn--sm">Reset to example</button></div>
</div>
<div class="calc__results" aria-live="polite" aria-atomic="true">
<div><p class="label">Estimated monthly principal &amp; interest</p><p class="calc__big" id="hel-payment">–</p></div>
<div class="calc__rows">
<div><span>Total scheduled loan payments</span><b id="hel-total">–</b></div>
<div><span>Total interest over the full term</span><b id="hel-interest">–</b></div>
<div><span>Total borrowing cost: interest + upfront costs</span><b id="hel-cost">–</b></div>
</div>
<h3>First 12 scheduled payments</h3>
<div class="calc__rows">
<div><span>Principal repaid</span><b id="hel-first-principal">–</b></div>
<div><span>Interest paid</span><b id="hel-first-interest">–</b></div>
<div><span>Remaining principal</span><b id="hel-balance">–</b></div>
</div>
<p class="calc__note" id="hel-note"></p>
<p class="calc__disclaimer">Estimates only. Assumes a constant rate, equal monthly payments and no extra payments or payment delays. Excludes property taxes, insurance, existing mortgage payments and fees not entered above. Actual payment rounding and the final installment may differ.</p>
</div>
</form>
<noscript><p>This calculator requires JavaScript. The formula and explanation below describe the estimate.</p></noscript>

<h2 id="how-it-works">How the payment is calculated</h2>
<p>Use the loan's interest rate for the payment calculation. The <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/">CFPB distinguishes the interest rate from APR</a>, which includes additional financing charges. You can compare APRs in written offers while modeling the payment with the contractual interest rate.</p>
<p>The calculator spreads the borrowed principal and interest over the selected number of monthly payments. For a positive fixed rate, the formula is <strong>M = P × r ÷ [1 − (1 + r)<sup>−n</sup>]</strong>: P is the loan amount, r is the annual interest rate divided by 1,200, and n is the number of years multiplied by 12. At 0% interest, the payment is simply P ÷ n.</p>
<p>Total scheduled payments equal the unrounded monthly estimate multiplied by the number of payments. Total interest is that total less the original principal. The borrowing-cost figure adds your entered upfront costs to interest. The original principal is repaid debt, so it is included in scheduled payments but not counted again as a borrowing cost.</p>
<p>The first-year breakdown follows the same schedule: each month's interest is calculated on the remaining principal, and the rest of the payment reduces that balance. At a fixed rate, the payment stays level while its principal and interest portions change.</p>

<h2 id="compare-terms">Compare terms over the same borrowing amount</h2>
<p>Try the same loan amount and rate with different repayment terms. A longer term can lower the monthly payment while increasing full-term interest. A shorter term can reduce interest but require more room in your monthly budget. The calculation assumes you keep the loan until its scheduled payoff; it does not estimate early-payoff charges or savings from extra payments.</p>
<p>Upfront costs do not change the payment in this model because you pay them separately. If an offer finances costs, include those financed costs in the loan amount and leave them out of the separately paid costs field. Your available cash proceeds would then be less than the financed balance. Ask the lender to identify each charge and avoid entering the same cost twice.</p>

<h2 id="limits-and-risk">What the result does not tell you</h2>
<p>The <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-loan-en-106/">CFPB explains that home equity loans use the home as collateral</a> and can include upfront costs. Failure to repay can lead to foreclosure. Add any existing mortgage payment, taxes, insurance and other household obligations when evaluating affordability.</p>
<p>This calculator models a fixed-rate loan that fully pays off through scheduled installments. It does not model adjustable rates, interest-only periods or balloon payments, and it does not calculate APR or tax deductions. Compare written disclosures and ask the lender to explain any features that differ from these assumptions.</p>
<p>A home equity loan generally delivers one lump sum, while a HELOC provides repeated access to a line under its terms. See the <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-home-equity-loan-and-a-home-equity-line-of-credit-heloc-en-247/">CFPB's product comparison</a> and our <a href="/heloc/heloc-vs-home-equity-loan/">HELOC versus home equity loan guide</a>. Use the separate <a href="/calculators/heloc/">HELOC calculator</a> for a borrowing-capacity estimate and line-of-credit payment scenarios.</p>
{{CTA:heloc:home-equity-loan-calculator}}
`,
  extraScript: '<script src="/assets/calc/finance.js"></script>\n<script src="/assets/calc/home-equity-loan.js"></script>',
  faqs: [
    { q: 'Does the monthly result include my existing mortgage?', a: 'No. It estimates only principal and interest on the new amount entered. Your existing mortgage and other household obligations must be included separately in your affordability review.' },
    { q: 'Should I enter the interest rate or APR?', a: 'Enter the contractual annual interest rate used to calculate interest on the balance. APR can incorporate certain financing charges and is a different comparison measure. This tool does not calculate APR.' },
    { q: 'Why do upfront costs not change the monthly payment?', a: 'The costs field assumes you pay those charges separately at closing. It adds them to full-term interest to show total borrowing cost. If costs are financed, include them in principal and do not enter them again as separately paid costs.' },
    { q: 'Can I use a 0% rate?', a: 'Yes. The calculation then divides principal equally across all scheduled payments and shows zero interest. Any separately entered upfront costs still appear in total borrowing cost. A 0% calculation is a mathematical scenario, not an available offer.' },
    { q: 'Does this tool estimate my maximum home equity loan?', a: 'No. It calculates payments on an amount you choose. Actual eligibility and maximum borrowing depend on the lender, property valuation, existing liens, credit, income and other underwriting factors.' },
    { q: 'Is a lower payment always the better loan?', a: 'No. Compare the payment, full-term interest, costs, repayment period and collateral risk. A longer term can make the monthly payment smaller while increasing the total interest paid.' },
  ],
  sources: [
    { title: 'What is the difference between a loan interest rate and the APR?', publisher: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/', accessed: '2026-12-10' },
    { title: 'What is a home equity loan?', publisher: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-loan-en-106/', accessed: '2026-12-10' },
    { title: 'What is the difference between a home equity loan and a HELOC?', publisher: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-home-equity-loan-and-a-home-equity-line-of-credit-heloc-en-247/', accessed: '2026-12-10' },
  ],
  related: [
    { href: '/heloc/heloc-vs-home-equity-loan/', title: 'HELOC vs. home equity loan', desc: 'Compare a revolving line with lump-sum borrowing.' },
    { href: '/calculators/heloc/', title: 'HELOC calculator', desc: 'Estimate a line size and draw-period or repayment payments.' },
    { href: '/heloc/closing-costs/', title: 'Home equity line costs', desc: 'Understand the different fee categories when comparing a line.' },
    { href: '/calculators/', title: 'All financial calculators', desc: 'Explore payment and rental financing tools.' },
  ],
};
