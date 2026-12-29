module.exports = {
  "path": "/real-estate-financing/debt-yield/",
  "type": "article",
  "title": "Commercial Real Estate Debt Yield: Loan Sizing Worksheet",
  "metaDesc": "Calculate commercial real estate debt yield from annual net operating income and debt, and compare loan sizing with DSCR and LTV.",
  "kicker": "Real Estate Financing",
  "h1": "Commercial Real Estate Debt Yield: A Loan Sizing Worksheet",
  "dek": "Use property income per dollar of debt to test a commercial loan amount independently of the proposed interest rate and amortization.",
  "crumbs": [
    [
      "Real Estate Financing",
      "/real-estate-financing/"
    ],
    [
      "Debt yield",
      null
    ]
  ],
  "published": "2026-12-27",
  "modified": "2026-12-27",
  "image": "real-estate-financing",
  "takeaways": [
    "Debt yield divides annual net operating income by the specified debt amount.",
    "It does not measure the scheduled payment or appraised value.",
    "A hypothetical yield threshold can be inverted to estimate a loan sizing constraint.",
    "Compare income downside, coverage and collateral constraints separately."
  ],
  "body": "<h2 id=\"definition\">What debt yield measures</h2><p>Debt yield expresses annual net operating income (NOI) as a percentage of the debt being analyzed. The <a href=\"https://www.occ.gov/publications-and-resources/publications/comptrollers-handbook/files/commercial-real-estate-lending/pub-ch-commercial-real-estate.pdf#page=47\">OCC Commercial Real Estate Lending handbook</a> describes it as a leverage measure that does not depend on interest rate, repayment period or capitalization rate. The handbook is bank supervisory guidance, not a universal lender threshold.</p><p>Confirm the lender's definition of underwritten NOI and whether the denominator includes only the proposed senior loan or other debt. Use annual income and a consistent debt amount. Review signed leases and receipts in the <a href=\"/real-estate-financing/rent-roll/\">rent roll worksheet</a> and reconcile operating expenses before using projected income.</p>\n<h2 id=\"worksheet\">Calculate and invert the ratio</h2><p>Assume a commercial property generates $96,000 in annual underwritten NOI and the proposed senior debt is $1,000,000. Debt yield equals $96,000 divided by $1,000,000, or 9.6%. For a hypothetical 10% sizing requirement, divide the NOI by 0.10 to obtain $960,000. The difference from the requested amount is $40,000. These are chosen assumptions, not actual terms or minimum standards.</p><table class=\"t\"><thead><tr><th>Illustrative annual NOI</th><th>Yield on $1 million debt</th><th>Debt at assumed 10% yield</th></tr></thead><tbody><tr><td>$96,000</td><td>9.6%</td><td>$960,000</td></tr><tr><td>$84,000</td><td>8.4%</td><td>$840,000</td></tr><tr><td>$72,000</td><td>7.2%</td><td>$720,000</td></tr></tbody></table><p>Lower income reduces the loan amount supported by the hypothetical ratio even if the rate stays the same. If a proposed loan is zero, debt yield is undefined; if NOI is negative, a positive yield target cannot support positive debt with this calculation.</p>\n<h2 id=\"other-tests\">Compare three different sizing constraints</h2><p>Suppose the property is valued at $1,300,000, annual debt service on a proposed $1 million loan is $80,000 and NOI is $96,000. The commercial DSCR is 1.20, loan-to-value is approximately 76.92%, and debt yield is 9.6%. Each ratio uses a different denominator. The <a href=\"/real-estate-financing/dscr-loans/\">DSCR guide</a> explains why some residential investor products instead use a rent-to-housing-payment convention; do not substitute that convention into the commercial NOI calculation.</p><p>For a hypothetical 70% LTV limit, value implies $910,000; for the assumed 10% debt yield, NOI implies $960,000. Of those two constraints, $910,000 is lower, but the payment at that amount would still need to pass the applicable coverage test. Do not assume either figure is an approval. Rates, loan structure, property conditions, sponsor support and other criteria may further constrain debt.</p>\n<h2 id=\"not-return\">Do not confuse debt yield with investor return</h2><p>Cap rate compares NOI with property value; cash-on-cash return compares investor cash flow with invested cash. The <a href=\"/real-estate-financing/cap-rate-vs-cash-on-cash/\">property return worksheet</a> separates these measures. Debt yield is neither a lender's contractual interest rate nor a prediction of investor profit.</p><p>If a loan has a balloon, its maturity balance and the income or value at refinance can differ from today's assumptions. Use the <a href=\"/real-estate-financing/balloon-payment/\">maturity worksheet</a> separately to evaluate a potential funding gap.</p>\n<h2 id=\"checklist\">Loan sizing review checklist</h2><ul class=\"checklist\"><li>Confirm the annual NOI definition and document rent and expenses.</li><li>Identify which debt belongs in the denominator.</li><li>Compare multiple hypothetical yield and downside assumptions.</li><li>Check DSCR, LTV, maturity exposure and the actual lender terms separately.</li></ul><p>This is a calculation aid for commercial investment financing; it is not a valuation, loan offer or individualized recommendation.</p>{{CTA:fundrock:debt-yield}}",
  "faqs": [
    {
      "q": "Is debt yield the same as DSCR?",
      "a": "No. Debt yield divides annual NOI by debt principal, while commercial DSCR divides annual NOI by annual debt service."
    },
    {
      "q": "Does a higher interest rate change debt yield?",
      "a": "Not directly if NOI and the debt amount remain unchanged. It can change scheduled debt service and DSCR."
    },
    {
      "q": "Is there a universal minimum debt yield?",
      "a": "No. Criteria depend on the lender, property type, market and underwriting approach."
    },
    {
      "q": "Can I use gross rent instead of NOI?",
      "a": "No. Use the relevant underwritten annual net operating income after applicable operating expenses."
    }
  ],
  "sources": [
    {
      "title": "Commercial Real Estate Lending, version 2.0, Debt Yield",
      "publisher": "Office of the Comptroller of the Currency",
      "url": "https://www.occ.gov/publications-and-resources/publications/comptrollers-handbook/files/commercial-real-estate-lending/pub-ch-commercial-real-estate.pdf#page=47",
      "accessed": "2026-12-27"
    }
  ],
  "related": [
    {
      "href": "/real-estate-financing/dscr-loans/",
      "title": "DSCR loans",
      "desc": "Understand coverage and payment conventions."
    },
    {
      "href": "/real-estate-financing/rent-roll/",
      "title": "Rent roll review",
      "desc": "Verify rental income inputs."
    },
    {
      "href": "/real-estate-financing/cap-rate-vs-cash-on-cash/",
      "title": "Property return measures",
      "desc": "Distinguish investor returns from leverage."
    }
  ]
};

module.exports.body += "<p>A favorable debt yield does not resolve environmental conditions; use our <a href=\"/real-estate-financing/environmental-due-diligence/\">environmental due diligence checklist</a> before relying on acquisition timing.</p>";
