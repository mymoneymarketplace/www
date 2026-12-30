module.exports = {
  "path": "/real-estate-financing/balloon-payment/",
  "type": "article",
  "title": "Commercial Mortgage Balloon Payments: Maturity Guide",
  "metaDesc": "Distinguish loan term from amortization, estimate a commercial mortgage balloon balance and model refinancing gaps before maturity.",
  "kicker": "Real Estate Financing",
  "h1": "Commercial Mortgage Balloon Payments: A Maturity Planning Worksheet",
  "dek": "A property may cover every scheduled installment and still face a large balance when its loan matures. Model the remaining principal and refinance gap before the deadline.",
  "crumbs": [
    [
      "Real Estate Financing",
      "/real-estate-financing/"
    ],
    [
      "Balloon payments",
      null
    ]
  ],
  "published": "2026-12-23",
  "modified": "2026-12-23",
  "image": "dscr-rental-loans",
  "takeaways": [
    "Loan maturity and the amortization period are separate contract terms.",
    "A balloon payment can remain even when every monthly installment is paid on time.",
    "Future property value, income, pricing and lender terms affect potential refinancing.",
    "Plan cash, sale and refinancing alternatives early rather than assuming an extension."
  ],
  "body": "<h2 id=\"term\">Separate maturity from amortization</h2>\n<p>A commercial mortgage can have payments calculated over a longer amortization period than its contractual maturity. Scheduled installments reduce some principal, but the remaining balance becomes due at maturity. This is different from a fully amortizing loan whose scheduled payments repay the debt by its final due date. An interest-only loan may leave the original principal outstanding.</p>\n<p>The <a href=\"https://www.occ.gov/news-issuances/bulletins/2024/bulletin-2024-29.html\">Office of the Comptroller of the Currency's refinance-risk bulletin</a> describes loans with principal outstanding at maturity as particularly exposed to refinancing risk. It addresses supervised banks; it is not a promise of terms available to any borrower.</p>\n<h2 id=\"example\">Estimate a balloon balance</h2>\n<p>Consider a hypothetical $300,000 fixed-rate mortgage at 6% nominal annual interest, with monthly principal and interest calculated over 25 years but maturity immediately after installment 60. Assume no fees, extra principal, changes in rate or payment timing. The monthly rate is 0.5%; the amortizing payment is principal multiplied by the monthly rate divided by one minus (one plus the monthly rate) raised to the negative 300th power. Apply that full-precision payment over 60 installments to estimate the balance.</p>\n<table class=\"t\"><thead><tr><th>Illustrative contract assumption</th><th>Amount</th></tr></thead><tbody><tr><td>Original principal</td><td>$300,000</td></tr><tr><td>Monthly principal and interest (rounded)</td><td>$1,933</td></tr><tr><td>Contractual maturity</td><td>60 months</td></tr><tr><td>Remaining principal after installment 60 (rounded)</td><td>$269,796</td></tr></tbody></table>\n<p>Taxes, insurance and other property costs are separate. A real dated payoff may include accrued interest, fees or other contractual charges. Request a current amortization schedule and confirm the final due date and payment convention.</p>\n<h2 id=\"gap\">Stress-test refinance proceeds</h2>\n<p>Imagine that at maturity a replacement lender would advance only $245,000 gross and the transaction requires $6,000 of closing expenses. Net proceeds are $239,000, leaving an illustrative funding gap of $30,796 against the projected balloon. If the investor has $20,000 of available cash, some of that gap remains unfunded. Lower income, higher rates or lower collateral value can change a refinance outcome; the assumed replacement loan is not an approval.</p>\n<p>Start with both a property budget and the proposed financing terms. The <a href=\"/real-estate-financing/rental-property-cash-flow/\">rental cash-flow worksheet</a> helps distinguish actual operating cash from the mortgage payment. The <a href=\"/real-estate-financing/dscr-loans/\">DSCR rental financing guide</a> explains how coverage and lender definitions differ. A lower monthly payment alone does not demonstrate that a refinance is feasible.</p>\n<h2 id=\"calendar\">Build a maturity calendar</h2>\n<p>Work backward from the contractual maturity rather than from a hoped-for closing date. Request updated debt balances and review the note, covenants and collateral documents. Prepare rent rolls, leases, property financials, insurance records and reserve information as applicable. Ask potential providers about documentation and valuation requirements before committing to a transaction. Set a separate decision deadline for a sale or additional equity if refinancing proceeds are insufficient.</p>\n<p>Review notice requirements and the actual terms of any extension option; do not rely on a verbal assurance. Compare temporary financing only with a realistic repayment plan using the <a href=\"/real-estate-financing/bridge-loans/\">bridge loan exit worksheet</a>. An extension or bridge loan can add costs and may only defer the same maturity risk.</p>\n<h2 id=\"options\">Compare possible repayment sources</h2><ul class=\"checklist\"><li>Cash repayment: verify how much unrestricted liquidity remains after payoff.</li><li>Refinance: compare net proceeds, new monthly payments, costs and future maturity.</li><li>Sale: estimate net proceeds after costs, other obligations and realistic timing.</li><li>Extension: confirm written eligibility, fees, new maturity and conditions.</li></ul><p>FundRock Capital is an affiliated financing resource, not an independent recommendation. Review written loan terms and obtain qualified legal or financial guidance where needed.</p>\n{{CTA:fundrock:balloon-maturity}}",
  "faqs": [
    {
      "q": "Does a balloon mean I missed monthly payments?",
      "a": "No. A loan can be current and still have principal due at contractual maturity."
    },
    {
      "q": "Is amortization the same as the loan term?",
      "a": "No. Amortization describes how scheduled payments reduce principal; the term determines when the debt matures."
    },
    {
      "q": "Can I always refinance a balloon payment?",
      "a": "No. Future underwriting, property value, cash flow and market conditions affect refinance availability."
    },
    {
      "q": "Can a lender extend the maturity automatically?",
      "a": "Do not assume so. Verify the written option, conditions and lender approval process."
    },
    {
      "q": "Is the projected principal balance my payoff quote?",
      "a": "No. Obtain a dated payoff that includes applicable accrued interest and charges."
    }
  ],
  "sources": [
    {
      "title": "Commercial Lending: Refinance Risk",
      "publisher": "Office of the Comptroller of the Currency",
      "url": "https://www.occ.gov/news-issuances/bulletins/2024/bulletin-2024-29.html",
      "accessed": "2026-12-23"
    }
  ],
  "related": [
    {
      "href": "/real-estate-financing/dscr-loans/",
      "title": "DSCR rental financing",
      "desc": "Compare coverage and underwriting assumptions."
    },
    {
      "href": "/real-estate-financing/rental-property-cash-flow/",
      "title": "Rental property cash flow",
      "desc": "Build a property operating budget."
    },
    {
      "href": "/real-estate-financing/bridge-loans/",
      "title": "Bridge loan exit planning",
      "desc": "Model temporary financing and exit risk."
    }
  ]
};

module.exports.body += "<p>For a separate test of principal supported by annual NOI at refinance, compare the <a href=\"/real-estate-financing/debt-yield/\">debt yield worksheet</a>.</p>";
module.exports.modified = '2026-12-27';

module.exports.body += "<p>When construction debt has an interest reserve, assess its exhaustion date separately from maturity using our <a href=\"/real-estate-financing/construction-interest-reserve/\">interest reserve worksheet</a>.</p>";
