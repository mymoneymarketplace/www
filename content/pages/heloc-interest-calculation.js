module.exports = {
  "path": "/heloc/interest-calculation/",
  "type": "article",
  "title": "HELOC Interest Calculation: A Daily Balance Worksheet",
  "metaDesc": "Estimate interest on changing HELOC balances, compare statement methods and separate interest from principal and fees.",
  "kicker": "HELOC",
  "h1": "How to Calculate HELOC Interest: A Daily Balance Worksheet",
  "dek": "A practical worksheet for estimating the interest charge when withdrawals and payments change the balance during a billing cycle.",
  "crumbs": [
    [
      "HELOC",
      "/heloc/"
    ],
    [
      "How to Calculate HELOC Interest: A Daily Balance Worksheet",
      null
    ]
  ],
  "published": "2026-12-26",
  "modified": "2026-12-26",
  "image": "heloc-draw-period",
  "takeaways": [
    "The contractual balance method and day-count basis matter.",
    "A credit limit is different from an outstanding balance.",
    "Changing balances and rates can change interest even within a cycle.",
    "An interest estimate is not necessarily the required payment."
  ],
  "body": "\n<h2 id=\"terms\">Find the rate and balance method</h2>\n<p>A home equity line of credit allows repeated borrowing against your home. Interest generally depends on outstanding debt and the terms of the agreement rather than the unused limit. Many plans use variable rates, so the rate and balance can both change. The <a href=\"https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/\">CFPB's HELOC overview</a> explains how the draw and repayment periods differ. Our <a href=\"/heloc/rates/\">rate guide</a> explains the index and margin.</p>\n<p>Review the agreement and statement for the periodic rate, calculation basis, posting dates, rounding rules and treatment of fees. Some plans apply a daily rate to a daily balance; other balance computation methods exist. The federal Regulation Z <a href=\"https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/g/\">home-equity model clauses</a> illustrate alternative methods. Do not apply the worksheet below to a plan that specifies a different method.</p>\n<h2 id=\"example\">Illustrative daily-balance worksheet</h2>\n<p>Assume a 30-day billing period, a constant hypothetical 9% nominal annual rate, a 365-day basis, no fees or compounding, and a plan charging interest on the outstanding principal each day. Assume a draw of $5,000 is posted on day 11 and a principal payment of $3,000 is posted on day 21. The daily rate under these assumptions is 0.09 divided by 365.</p>\n<table class=\"t\"><thead><tr><th>Days</th><th>Principal</th><th>Balance × days</th></tr></thead><tbody><tr><td>1–10</td><td>$10,000</td><td>$100,000</td></tr><tr><td>11–20</td><td>$15,000</td><td>$150,000</td></tr><tr><td>21–30</td><td>$12,000</td><td>$120,000</td></tr><tr><td>Total</td><td></td><td>$370,000</td></tr></tbody></table>\n<p>Multiply the sum of balance-days by 0.09 ÷ 365. The estimated interest is <strong>$91.23</strong>. The average daily principal is $370,000 ÷ 30, or approximately $12,333.33. Using only the ending $12,000 balance would yield about $88.77 under the same daily-rate assumptions, missing the temporary higher balance. These are examples, not quoted rates or a statement calculation for every HELOC.</p>\n<h2 id=\"rate-change\">When a rate changes mid-cycle</h2>\n<p>Break the ledger into intervals whenever a draw, principal credit or applicable rate changes. Calculate each interval's balance × days × its daily rate; sum the unrounded results before rounding. Confirm the actual day-count convention and whether a lender rounds daily or at the statement level. A payment that includes interest does not reduce principal by its full amount.</p>\n<p>For planning, the <a href=\"/calculators/heloc/\">HELOC calculator</a> provides a simplified monthly estimate, not a transaction-level billing reconciliation. Keep separate columns for interest, fees and principal; our <a href=\"/heloc/statement-errors/\">statement review checklist</a> covers how to document an unexplained difference.</p>\n<h2 id=\"payments\">Distinguish accrued interest from what is due</h2>\n<p>An interest charge does not necessarily equal the minimum payment. The agreement may require principal, fees or other amounts as well. Payments can rise as a line moves into its repayment period or when rates increase. Review the <a href=\"/heloc/draw-period/\">draw-period guide</a> and test your budget against an illustrative higher balance or rate. Falling behind can put the home at risk.</p>\n<h2 id=\"checklist\">Questions to ask about the calculation</h2>\n<ul class=\"checklist\"><li>Which balances and dates enter the formula?</li><li>Which annual or periodic rate applies to each balance, and when does it change?</li><li>How are fees, payment allocations and rounding handled?</li><li>What is the contractual minimum due, separately from accrued interest?</li></ul>\n<p>Use your own records privately and ask the lender to reconcile the result. Do not submit account details to this website.</p>\n{{CTA:heloc:interest-calculation}}",
  "faqs": [
    {
      "q": "Do I pay interest on the full HELOC limit?",
      "a": "Generally interest depends on what you have borrowed; separate fees may apply even when a line is unused."
    },
    {
      "q": "Can I estimate interest from my closing balance?",
      "a": "Only as a rough approximation; transaction dates, rate changes and the contractual balance method can alter the charge."
    },
    {
      "q": "Does estimated interest equal the payment due?",
      "a": "Not necessarily. The agreement can require principal, fees and other amounts."
    },
    {
      "q": "Why can two months with the same ending balance differ?",
      "a": "Different daily balances, rates, cycle lengths or charges may produce different results."
    }
  ],
  "sources": [
    {
      "title": "What is a HELOC?",
      "publisher": "CFPB",
      "url": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/",
      "accessed": "2026-12-26"
    },
    {
      "title": "Regulation Z Appendix G: home equity model balance clauses",
      "publisher": "CFPB",
      "url": "https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/g/",
      "accessed": "2026-12-26"
    }
  ],
  "related": [
    {
      "href": "/heloc/rates/",
      "title": "HELOC rates",
      "desc": "Understand rate changes."
    },
    {
      "href": "/heloc/statement-errors/",
      "title": "Statement review",
      "desc": "Reconcile payments and credits."
    },
    {
      "href": "/calculators/heloc/",
      "title": "HELOC calculator",
      "desc": "Estimate borrowing and payments."
    }
  ]
};

module.exports.body += "<p>When an agreement requires an initial advance larger than the planned expense, our <a href=\"/heloc/minimum-draw/\">minimum draw worksheet</a> compares the resulting balance and interest.</p>";

module.exports.body += "<p>Before forecasting a new rate, compare the written <a href=\"/heloc/rate-caps/\">maximum rate and adjustment limits</a> with the assumed index movement.</p>";
