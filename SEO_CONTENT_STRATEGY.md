# SEO Content Strategy: mymoneymarketplace.com (from December 2026)

This is the operating guide for every page published after the December 2026 recovery release, including the daily automated publishing. Read `SEO_RECOVERY_REPORT.md` and `SEO_URL_INVENTORY.csv` first. **Do not recreate anything the inventory marks REMOVE or HELD.**

## 1. Positioning
My Money Marketplace is a **financial education and comparison site**. Its commercial purpose is to bring in organic visitors and route qualified prospects to three affiliated financing brands. It must say so plainly; it is not an independent reviewer of those brands.

| Brand | Destination (verified live 2026-12-04) | Editorial share (target, not a quota) | Topics |
|---|---|---:|---|
| National HELOC | https://nationalheloc.com/ | ~40% | HELOCs, qualification, rates and costs, equity calculations, HELOC vs. alternatives, business-purpose equity, strategies, calculators |
| Lendmate Capital | https://lendmatecapital.com/ | ~30% | Business loans, SBA, revenue-based funding, lines of credit, equipment, working capital, business credit cards, refinancing, acquisition financing |
| FundRock Capital | https://fundrockcapital.com/ | ~25% | DSCR, investment property, fix-and-flip, bridge, ground-up construction, commercial, rental financing, investor calculators |
| General education | — | ~5% | Personal loans, savings, consumer credit cards where they support the site |

National HELOC's site covers HELOCs, fixed home equity loans and investment-property equity, with a "Grow My Business" path. FundRock lends in 48 states + DC. Re-check each destination before routing a new topic to it. If a brand does not offer the product an article is about, do not send readers there.

## 2. Architecture (only link to pages that exist)
```
/                                   Home
/resources/                         Resources hub (all sections)
  /heloc/                           HELOCs & Home Equity (pillar)
    /heloc/requirements/
    /heloc/heloc-vs-cash-out-refinance/
  /business-loans/                  Business Financing hub
    /equipment-financing/  /line-of-credit/  /working-capital/
  /sba-loans/                       SBA hub (+ 18 industry, 12 scenario, 12 state pages)
  /real-estate-financing/           Real Estate Financing (pillar)
  /credit-cards/                    Credit Cards hub (14 categories + 57 audience pages)
  /calculators/                     Calculators hub
    /calculators/heloc/  /calculators/dscr/
  /personal-loans/  /savings/       General education
```
New HELOC articles go under `/heloc/<slug>/`, investor articles under `/real-estate-financing/<slug>/`, calculators under `/calculators/<slug>/`, and business articles under `/business-loans/<topic>/` (topics, never places). After adding a page, link it from its section hub, `/resources/`, and at least 3 related pages.

## 3. How to publish a page
1. **Check for overlap.** Search `SEO_URL_INVENTORY.csv`, `content/pages/` and the sitemap for a page with the same search intent. If one exists, improve it instead of creating a near-duplicate. One intent, one URL.
2. **Validate demand** with DataForSEO for the topic (not keyword variants of an existing page).
3. **Write a module** in `content/pages/<slug>.js` (schema, photo rules and an example module: `EDITORIAL_PUBLISHING_GUIDE.md`; design reference: `DESIGN_SYSTEM.md`), then run:
   ```
   node scripts/build-editorial.js        # renders pages; fails on broken links, title >60, meta >155
   node scripts/build-sitemap.js
   node scripts/content-audit.js          # must add no new CRITICAL/HIGH
   ```
4. Use CTA tokens `{{CTA:heloc:<key>}}`, `{{CTA:lendmate:<key>}}`, `{{CTA:fundrock:<key>}}`. They add the affiliation notice, `rel="nofollow sponsored noopener"`, UTMs (`utm_source=mmm&utm_medium=referral&utm_campaign=<page-slug>&utm_content=<key>`) and the `data-cta` label used by Clarity tracking. Never hand-write a partner link without the disclosure.
5. Commit, open a PR into `main`, merge, and confirm the live URL returns 200.

## 4. Publishing standards (non-negotiable)
- **No programmatic location pages.** No city, state, county or ZIP pages, and no "<product> in <place>" templates. `generate-city-pages.js` is intentionally disabled. The 15 held SBA state pages are not to be republished in bulk; re-introduce one only if it has real keyword demand and unique data, and only after recovery is confirmed.
- **No template-swap articles.** If two drafts would differ mainly by an audience or keyword noun, write one article.
- **Every article must have** a clear topic and search intent, a place in the architecture, a breadcrumb, a disclosed CTA to the matching brand, useful FAQs (real questions, not keyword stuffing), 3+ contextual internal links, related resources, and accurate canonical (trailing slash).
- **Facts:** no invented rates, approval odds, timelines, lender counts or market statistics. Cite primary sources (CFPB, IRS, SBA, Fannie Mae, Federal Reserve) in the text when stating a rule. Prefer structural phrasing ("many lenders cap CLTV between 80% and 90%") over decaying numbers. Keep worked examples visibly marked as illustrative.
- **Forecasts:** "2027" articles may explain what drives rates and how to plan, but must not predict specific rates or requirements. Label any outlook as opinion and give its basis.
- **No copying** from National HELOC, Lendmate Capital, FundRock Capital or any other site.
- **Disclosure:** never describe an affiliated brand as independent, "top-rated" or "#1" without disclosing the relationship in the same block.
- **Dates:** `published` and `modified` must be real. Do not bump `modified` without a substantive edit. No "updated <Month Year>" badges.
- **Indexing:** do not use the Google Indexing API for these pages. Submit the sitemap in Search Console; use URL Inspection for priority pages.
- **Analytics:** Microsoft Clarity (`xmyn125cca`) is the only analytics layer. Outbound clicks are tracked automatically by `/assets/site.js`. Do not add placeholder analytics IDs.

## 5. Pace and cadence
Two to three articles a day is the stated capacity. Quality gates come before cadence: if a day's candidates overlap existing intents or lack demand, publish fewer. Suggested split of each 10 articles: 4 HELOC/home equity, 3 business/SBA, 2–3 real estate investor, 0–1 general.

## 6. 2027 topic queue (check inventory before writing; strike through when published)
| Priority | Topic | Proposed URL | Brand | Status |
|---|---|---|---|---|
| 1 | HELOC Guide for 2027 | /heloc/ | National HELOC | **Published 2026-12-04** |
| 1 | HELOC Qualification Requirements for 2027 | /heloc/requirements/ | National HELOC | **Published 2026-12-04** |
| 1 | HELOC vs. Cash-Out Refinance | /heloc/heloc-vs-cash-out-refinance/ | National HELOC | **Published 2026-12-04** |
| 1 | How Much Home Equity Can You Borrow? | /calculators/heloc/ | National HELOC | **Published 2026-12-04** (calculator) |
| 1 | Real Estate Investor Financing for 2027 | /real-estate-financing/ | FundRock | **Published 2026-12-04** |
| 1 | DSCR calculator | /calculators/dscr/ | FundRock | **Published 2026-12-04** |
| 2 | HELOC Rates in 2027: what drives them (no forecast numbers) | /heloc/rates/ | National HELOC | Queued |
| 2 | DSCR Loans in 2027 (deep dive: rent sources, reserves, prepay structures) | /real-estate-financing/dscr-loans/ | FundRock | Queued |
| 2 | SBA Loan Guide for 2027 | improve `/sba-loans/` hub rather than a new URL | Lendmate | Queued (improve existing) |
| 2 | Business Loan Requirements for 2027 | improve `/business-loans/` "How to qualify" section, or `/business-loans/requirements/` if intent differs from `/sba-loans/requirements/` | Lendmate | Queued |
| 2 | Fix-and-Flip Financing for 2027 | /real-estate-financing/fix-and-flip-loans/ | FundRock | Queued |
| 3 | HELOC vs. Home Equity Loan | /heloc/heloc-vs-home-equity-loan/ | National HELOC | Queued |
| 3 | Using a HELOC for a Business | /heloc/business-use/ | National HELOC | Queued |
| 3 | HELOC on an Investment Property | /heloc/investment-property/ | National HELOC / FundRock | Queued (verify NH product scope first) |
| 3 | Business Financing Options for 2027 | improve `/business-loans/` | Lendmate | Queued (improve existing) |
| 3 | Bridge Loans for Investors | /real-estate-financing/bridge-loans/ | FundRock | Queued |
| 3 | Ground-Up Construction Loans | /real-estate-financing/construction-loans/ | FundRock | Queued |
| 3 | Investment Property Financing Strategies | /real-estate-financing/strategies/ | FundRock | Queued |
| 3 | Equipment financing (expand existing thin page) | /equipment-financing/ | Lendmate | Queued (improve existing) |
| 3 | Fix-and-flip profit / ARV calculator | /calculators/fix-and-flip/ | FundRock | Queued |

## 7. Maintenance backlog (from the inventory)
- Verify or rephrase credit-card offer data (category pages, April 2026 stamps) and profession FAQ earning claims. Owner directive: keep these pages and improve them; do not delete them.
- Expand `/equipment-financing/`, `/line-of-credit/`, `/working-capital/`.
- Fix the pre-existing SBA cross-page-leakage findings (pet-care, auto-body, cpas).
