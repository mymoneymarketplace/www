module.exports = {
  "path": "/calculators/business-loan-payment/",
  "type": "calculator",
  "title": "Business Loan Payment Calculator | My Money Marketplace",
  "metaDesc": "Estimate monthly principal and interest, total scheduled payments and total interest for a fixed-rate business loan with monthly installments.",
  "kicker": "Financial Calculators",
  "h1": "Business Loan Payment Calculator",
  "dek": "Model monthly principal and interest for a fully amortizing fixed-rate business loan using your own assumptions.",
  "crumbs": [
    [
      "Resources",
      "/resources/"
    ],
    [
      "Calculators",
      "/calculators/"
    ],
    [
      "Business Loan Payment",
      null
    ]
  ],
  "published": "2026-12-25",
  "modified": "2026-12-25",
  "image": null,
  "body": "<p>These starting values are hypothetical, not a current offer or approval. Enter the principal, contractual annual fixed interest rate (not APR) and number of monthly installments.</p>\n<div class=\"calc\" id=\"business-loan-calc\" data-clarity-mask=\"true\">\n<div class=\"calc__inputs\"><h2>Your loan assumptions</h2>\n<div class=\"field\"><label for=\"bl-amount\">Loan principal</label><div class=\"input\"><input id=\"bl-amount\" type=\"text\" inputmode=\"decimal\" value=\"60,000\" aria-describedby=\"bl-amount-hint bl-amount-err\" autocomplete=\"off\" data-clarity-mask=\"true\"><span>$</span></div><span class=\"hint\" id=\"bl-amount-hint\">Amount financed; no separate fee is included.</span><span class=\"err\" id=\"bl-amount-err\" role=\"alert\"></span></div>\n<div class=\"field\"><label for=\"bl-rate\">Annual nominal fixed interest rate</label><div class=\"input\"><input id=\"bl-rate\" type=\"text\" inputmode=\"decimal\" value=\"12\" aria-describedby=\"bl-rate-hint bl-rate-err\" autocomplete=\"off\" data-clarity-mask=\"true\"><span>%</span></div><span class=\"hint\" id=\"bl-rate-hint\">Contractual annual rate, not APR.</span><span class=\"err\" id=\"bl-rate-err\" role=\"alert\"></span></div>\n<div class=\"field\"><label for=\"bl-term\">Repayment term</label><div class=\"input\"><input id=\"bl-term\" type=\"text\" inputmode=\"numeric\" value=\"24\" aria-describedby=\"bl-term-hint bl-term-err\" autocomplete=\"off\" data-clarity-mask=\"true\"><span>months</span></div><span class=\"hint\" id=\"bl-term-hint\">Whole monthly installments, from 1 to 480.</span><span class=\"err\" id=\"bl-term-err\" role=\"alert\"></span></div>\n<div class=\"calc__actions\"><button type=\"button\" id=\"bl-reset\" class=\"btn btn--secondary btn--sm\">Reset to example</button></div></div>\n<div class=\"calc__results\" aria-live=\"polite\" aria-atomic=\"true\"><div><p class=\"label\">Estimated monthly principal &amp; interest</p><p class=\"calc__big\" id=\"bl-payment\">–</p></div><div class=\"calc__rows\"><div><span>Total scheduled loan payments</span><b id=\"bl-total\">–</b></div><div><span>Total interest</span><b id=\"bl-interest\">–</b></div></div><p class=\"calc__note\" id=\"bl-note\"></p><p class=\"calc__disclaimer\">Estimates only. Constant rate, equal monthly end-of-period payments and no fees, balloon or extra payments. Actual rounding and final installments can differ.</p></div></div>\n<noscript><p>JavaScript is required for the interactive estimate. The formula below explains the calculation.</p></noscript>\n<h2 id=\"formula\">How the payment is calculated</h2><p>For a positive rate, M = P × r ÷ [1 − (1 + r)<sup>−n</sup>], where P is principal, r is the monthly rate (the entered nominal fixed annual interest rate as a percentage divided by 1,200, not APR), and n is the number of monthly installments. At zero interest, M = P ÷ n. Total scheduled payments are the unrounded monthly payment multiplied by n; total interest equals total payments less principal. The displayed amounts are rounded only after calculation.</p>\n<p>For example, a hypothetical $60,000 loan at 12% nominal annual interest for 24 months gives an estimated monthly payment of $2,824.41, total scheduled payments of $67,785.80 and interest of $7,785.80. At zero interest, the same loan would have $2,500 monthly payments and zero interest.</p>\n<h2 id=\"scope\">When this estimate applies</h2><p>The <a href=\"https://www.sba.gov/loans/7a-loans/\">SBA describes repayment of many 7(a) term loans</a> in monthly principal-and-interest installments, and distinguishes fixed and variable rates. This calculator is not an SBA eligibility or program-specific tool. It excludes variable rates, daily or weekly payments, factor rates, lines of credit, balloon payments and separately paid fees. A longer term at the same positive fixed rate typically decreases the monthly installment while increasing total interest.</p>\n<p>Compare net cash received and all charges separately using the <a href=\"/business-loans/factor-rate-vs-apr/\">financing cost worksheet</a>. The result is not APR. Add scheduled payments to the <a href=\"/business-loans/cash-flow-forecast/\">business cash flow forecast</a> and reconcile the payment with the actual written agreement. This calculator performs arithmetic in the browser, does not submit or store the entered figures, and masks the calculator area from session replay.</p>",
  "extraScript": "<script src=\"/assets/calc/finance.js\"></script>\n<script src=\"/assets/calc/business-loan-payment.js\"></script>",
  "faqs": [
    {
      "q": "Can I enter a zero rate?",
      "a": "Yes. Principal is divided by the whole-month term and interest is zero."
    },
    {
      "q": "Does the calculator estimate APR?",
      "a": "No. Use the contractual fixed annual interest rate. Fees and APR are separate."
    },
    {
      "q": "Can I estimate a line of credit or daily payment?",
      "a": "No. It models only equal monthly fully amortizing fixed-rate installments."
    }
  ],
  "sources": [
    {
      "title": "7(a) loans: Repayment",
      "publisher": "SBA",
      "url": "https://www.sba.gov/loans/7a-loans/",
      "accessed": "2026-12-25"
    }
  ],
  "related": [
    {
      "href": "/business-loans/cash-flow-forecast/",
      "title": "Cash flow forecast",
      "desc": "Map repayment dates."
    },
    {
      "href": "/business-loans/factor-rate-vs-apr/",
      "title": "Financing cost comparison",
      "desc": "Compare net proceeds and fees."
    },
    {
      "href": "/calculators/",
      "title": "All calculators",
      "desc": "Explore the other tools."
    }
  ]
};
