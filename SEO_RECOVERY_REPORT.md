# SEO Recovery Report: mymoneymarketplace.com

- **Release date:** 2026-12-04
- **Repository:** `mymoneymarketplace/www` (GitHub Pages, deploys from `main`)
- **Rollback checkpoint:** production `main` @ `e004ef2` (still in `main`'s history; the `pre-seo-cleanup-2026-12-04` tag could not be pushed from the release environment and exists only locally)
- **Companion files:** `SEO_URL_INVENTORY.csv` (every URL, disposition, reason, status), `SEO_CONTENT_STRATEGY.md` (publishing rules for the daily automation)

> Read this file, the inventory and the strategy before publishing or regenerating anything.
> The cleanup below must not be repeated or undone by automation.

---

## 1. Performance context (owner-supplied, Google Search Console)

| Month (2026) | Impressions | Clicks |
|---|---:|---:|
| June | 17,225 | 13 |
| July | 27,471 | 57 |
| August | 17,368 | 40 |
| September | 150 | 1 |
| October | 257 | 4 |
| November | 235 | 4 |

The collapse happened between 17 and 18 August 2026 (696 → 3 impressions). Weekly impressions since early November show a small upward trend (20 → 52 → 80 → 85).

DataForSEO Labs (US, 2026-12-04) shows only **22 ranked keywords** for the domain, best positions on `/credit-cards/instacart-shoppers/` (#13) and `/sba-loans/after-bankruptcy/` (#23). **No business-loan city page ranks for anything.**

## 2. Forensic findings

### 2.1 Nothing in this repository was deployed on 18 August
- GitHub Pages deployments (`gh api repos/.../deployments`) all come from `main`. The last production deploy before this release was **2026-07-15 22:20 UTC** (`e004ef2`).
- Four commits dated 2026-08-18 exist only on the **`master`** branch: dead-GA removal, affiliate `rel` fixes, new audit checks, skill docs. `master` was **never deployed** (confirmed live: `/sba-loans/dentists/florida/`, which exists only on `master`, returned 404 on 2026-12-04).
- **Conclusion:** the 18 August drop was not triggered by a site change. It is consistent with an algorithmic re-evaluation of the site (for example a core or spam system update) or a manual action. **This release does not assume a penalty.** The owner should check, in Search Console, **Security & Manual Actions → Manual actions**, and compare 18 August against the Google Search Status Dashboard incident history.

### 2.2 Risk factors present on the live site (the probable causes)
1. **Scaled location doorway pages.** 212 of 343 sitemap URLs (62%) were `/business-loans/<city>-<st>/` pages stamped from one template. After normalizing the city name, ~45% of every page's main-content 5-word shingles were shared by at least half of all city pages, and the median page had only ~31% content not found on any other city page. That "unique" part was mostly city-name sentences and 5 generic FAQs. This matches Google's doorway and scaled-content-abuse spam policies.
2. **Content lifted from a parasite network.** City and profession FAQ/meta content was copied from a `mymoneymarketplace.github.io` page network (retired to redirect stubs 2026-07-15). The homepage and credit-card hub still linked to those github.io pages.
3. **Misleading structured data.** Every city page declared a `LocalBusiness` named "Lendmate Capital -- <City> Business Loans" with an `areaServed` city, implying physical local offices that do not exist.
4. **Unsupported claims.** City pages and the business-loan hub promised "same-day approvals", "550+ credit", "24 hours" and "$0 fee" without a source; the homepage claimed "200+ products reviewed", "updated monthly" and "editorial independence" while the site is affiliated with the lenders it promotes.
5. **Indexing API misuse.** `scripts/index-pages.js` pushed 355 ordinary pages to Google's Indexing API (123 on Apr 22, **202 on Apr 23** despite the documented 195/day cap, 30 on Jul 15). Google documents the Indexing API only for `JobPosting` and `BroadcastEvent` pages.
6. **Dead analytics placeholder.** `GA_MEASUREMENT_ID` gtag snippets shipped on 350+ live pages (fixed on `master` in August, never deployed until now). Not an SEO cause, but a quality and trust defect.

## 3. What this release changed

### 3.1 Removed (212 URLs)
- All 212 `/business-loans/<city>-<st>/` pages deleted. GitHub Pages cannot issue 301/410, and no page is a genuine equivalent for a city query. Redirecting 212 cities to the hub would be a soft-404 pattern, so these URLs now return **HTTP 404** with a custom `/404.html` (noindex) that points visitors to the business-financing guides.
- Full list with reasons: `SEO_URL_INVENTORY.csv` (`disposition = REMOVE`).

### 3.2 Mass location generation disabled
- `generate-city-pages.js` replaced with a stub that exits with an error. Vendored inputs `data/city-parasite-content.json` and `data/tier1-cities.json` deleted.
- `scripts/generate-state-industry-page.js` no longer emits city-link sections.
- **15 SBA state × industry pages** built on `master` (batches 2–4) but never deployed were **held back**: removed from the tree and from `STATE_INDUSTRIES` in `scripts/sba-internal-links.js`. They are recoverable from commits `438c8f6`, `802530f`, `ad1b3cc`. The 12 state pages already live were kept.

### 3.3 Internal links repaired
| Location | Fix |
|---|---|
| `/business-loans/` | 24-link "Business Loans by City" grid and "See All 200+ Cities" removed, replaced with a 9-card Business Financing Guides grid. 4 product cards that linked to the hub itself now go to `/equipment-financing/`, `/line-of-credit/`, `/working-capital/`, `#loan-types`. Dead `#` footer links now go to privacy/terms/contact/disclosures. |
| 12 live SBA state pages | City-link sections removed (75 links). |
| SBA parent pages (auto-repair, dentists, insurance-agencies, physicians, plumbing-hvac, landscaping, beauty-salons, child-care) | Links to held state pages removed; empty state sections removed; auto-repair intro re-pointed to Texas. |
| Homepage | 3 links to retired github.io parasite pages replaced; Equipment card fixed; footer category links pointed at real category pages. |
| `/credit-cards/` | Featured link to a github.io parasite page repointed to `/credit-cards/cash-back/`. |

After the release: 0 internal links point to removed or held URLs, 0 links to github.io, and the audit's `internal-link-validity` check reports 0 dead links across 139 pages.

### 3.4 Sitemap
- **Before:** 343 URLs (live production sitemap). **After:** 139 URLs.
- 343 − 212 city pages + 8 new pages = 139. No city URLs remain. `robots.txt` unchanged (`Allow: /`, sitemap reference).

### 3.5 Canonical, robots and technical checks
- All 139 pages carry a self-referencing, trailing-slash canonical and a matching `og:url` (audit `structural` check: 0 HIGH findings). No page carries `noindex` except `/404.html`.
- No `GA_MEASUREMENT_ID` or gtag code remains anywhere in the repo.
- The content audit (`node scripts/content-audit.js`) shows the same 1 CRITICAL and 4 HIGH findings as the production checkpoint: pre-existing SBA cross-page-leakage items on `/sba-loans/pet-care/`, `/sba-loans/auto-body/` and `/sba-loans/cpas/`. **The release introduces no new blocking findings.**
- Audit tooling: `/assets/*.css|js` treated as file assets (not dead links); `404.html` excluded from page audits; `nationalheloc.com` and `fundrockcapital.com` added to `AFFILIATE_HOSTS`, so every link to them must carry `rel="nofollow sponsored"`.

### 3.6 Lead generation and analytics
- **Existing conversion paths preserved:** all Lendmate CTAs on SBA, business and credit-card pages; CardRatings links on card category pages; the `lead-capture-worker` forms on `/contact/` and `/savings/`.
- **Destinations verified live (HTTP 200, 2026-12-04, via DataForSEO crawler):**
  - `nationalheloc.com`: HELOC, fixed equity loan and investment-property equity, with a "Grow My Business" path.
  - `lendmatecapital.com`: business funding, lines of credit, term loans, 0% business credit programs.
  - `lendmatecapital.com/compare-credit-cards`: card comparison used by profession pages.
  - `fundrockcapital.com`: DSCR, fix-and-flip, new construction, bridge and commercial loans in 48 states + DC.
- **New routing:** HELOC pages and calculator → National HELOC; real-estate guide and DSCR calculator → FundRock Capital; business pages → Lendmate (unchanged).
- **Outbound click tracking:** `/assets/site.js` (now loaded on every page) records Microsoft Clarity custom events `outbound_nationalheloc`, `outbound_lendmate`, `outbound_fundrock`, `outbound_cardratings`, plus session tags `outbound_brand`, `outbound_cta` and `outbound_page`. It uses the existing Clarity project (`xmyn125cca`); no Google Analytics ID was invented. **To view:** Clarity → Dashboard/Recordings → filter by Custom events.
- **Affiliation disclosure:** `/disclosures/` now names National HELOC, Lendmate Capital and FundRock Capital as affiliated companies whose links are not independent recommendations. The site-wide footer disclosure on all 139 pages names the three affiliated brands. Every new CTA carries an inline "Affiliated company" notice.

### 3.7 New architecture (8 pages)
| URL | Purpose | Routes to |
|---|---|---|
| `/resources/` | Hub for all seven sections (live links only) | — |
| `/heloc/` | HELOC Guide for 2027 (pillar) | National HELOC |
| `/heloc/requirements/` | HELOC qualification requirements | National HELOC |
| `/heloc/heloc-vs-cash-out-refinance/` | Comparison with worked example | National HELOC |
| `/real-estate-financing/` | DSCR, fix-and-flip, bridge, construction, commercial | FundRock |
| `/calculators/` | Calculator hub | — |
| `/calculators/heloc/` | How much home equity can you borrow? | National HELOC |
| `/calculators/dscr/` | DSCR calculator | FundRock |

All built by `scripts/build-editorial.js` from `content/pages/*.js`, using a shared template with breadcrumbs (plus BreadcrumbList JSON-LD), Article/CollectionPage/WebApplication and FAQPage JSON-LD, related resources, a disclosed CTA and a mobile menu. Calculator math was browser-tested (HELOC $500k × 80% − $250k = $150,000; DSCR $2,600 ÷ $2,458 = 1.06). The primary navigation on every page is now: Credit Cards · Business Loans · HELOC · Real Estate · Resources (applied by `scripts/update-nav.py`, and in all generators).

### 3.8 Owner override (2026-12-04)
All 57 credit-card profession pages and 14 category pages are **preserved** (no deletion, consolidation or redirects), as are the SBA industry pages and core product pages. Content-accuracy issues on them are logged as IMPROVE in the inventory.

## 4. Production verification
See section 6, which is filled in after deployment. Nothing is reported as removed or published unless the live check confirms it.

## 5. Outstanding issues (priority order)
1. **Search Console actions (owner):** check Manual Actions; submit the new `sitemap.xml`; use URL Inspection on `/heloc/` and `/resources/`. Removed city URLs will drop out as Google recrawls and sees 404s. Do not use the Removals tool for them unless they need to disappear immediately.
2. **Stop using the Indexing API for ordinary pages.** `scripts/index-pages.js` should not be run for these pages; rely on the sitemap and normal crawling.
3. **Credit-card accuracy pass:** category pages carry April 2026 offer data (welcome bonuses, intro APRs, fees, star ratings). Several premium-card fees appear outdated, and profession FAQs contain unverifiable earning claims (for example "accounting software codes as internet services and earns 5%"). Verify against issuer terms or rephrase structurally.
4. **Thin core product pages:** `/equipment-financing/`, `/line-of-credit/`, `/working-capital/` (~480 words each) need genuine expansion.
5. **Pre-existing audit findings:** fix the SBA leakage items on pet-care, auto-body and cpas.
6. **`master` branch:** its useful commits are merged into `main` by this release. Retire `master` so nobody works on an undeployed branch again.
7. **Held SBA state pages (15):** re-evaluate only after recovery is confirmed, one at a time, with keyword demand and unique data (see strategy).

## 6. Production verification results (2026-12-04)
Release: PR mymoneymarketplace/www#1, merge commit `2ba86f6`. The GitHub Pages deployment of `2ba86f6` completed at 18:11 UTC (`last-modified` 18:12 UTC on live pages). Checks ran via the DataForSEO on-page crawler between 18:13 and 18:15 UTC.

| Check | Result |
|---|---|
| Deployed tree (`2ba86f6`) | 139 `index.html` pages; **0** `business-loans/<city>-<st>/` files. GitHub Pages serves only files in the deployed tree, so every removed path falls through to `/404.html`. |
| Removed city URLs, fetched live | **8 of 212** fetched individually after the deploy: akron-oh, new-york-ny, yonkers-ny, los-angeles-ca, houston-tx, miami-fl, chicago-il, washington-dc. All returned **HTTP 404** with the custom 404 page (5,071 bytes). The other 204 were not fetched one by one; their removal is confirmed by the deployed tree above. |
| `/sitemap.xml` | HTTP 200, **26,212 bytes**, byte-for-byte the same size as the 139-URL sitemap in `main` (the old 343-URL sitemap was 65,414 bytes). 0 city URLs in that file. |
| New pages (8) | `/resources/`, `/heloc/`, `/heloc/requirements/`, `/heloc/heloc-vs-cash-out-refinance/`, `/real-estate-financing/`, `/calculators/`, `/calculators/heloc/`, `/calculators/dscr/`: all **HTTP 200**, self-canonical, H1 and meta as built. |
| `/business-loans/` | HTTP 200; 0 city links; guides grid present; "AFFILIATED FUNDING PARTNER" box; no GA placeholder; `/assets/site.js` loaded. |
| Homepage | HTTP 200; 0 links to github.io; 0 city links; links to `/heloc/`; footer names FundRock Capital; no `GA_MEASUREMENT_ID`. |
| `/disclosures/` | HTTP 200; names National HELOC, Lendmate Capital and FundRock Capital. |
| Kept pages sampled | `/credit-cards/instacart-shoppers/`, `/sba-loans/after-bankruptcy/` (the two best-ranking URLs) and `/sba-loans/restaurants/texas/`: all HTTP 200, unchanged canonicals. |
| Held SBA state page | `/sba-loans/dentists/florida/`: 404 (never deployed, still not deployed). |

Follow-up commit (after this section was written): replaced the unsupported "Get funded in 24 hours" meta/og description and the "same-day funding" hero line on `/business-loans/`.
