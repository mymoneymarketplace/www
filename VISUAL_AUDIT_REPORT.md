# Visual audit report

Design-system standardization of mymoneymarketplace.com: all **139 sitemap pages**, desktop
(1280×900) and mobile (390×844), before (`main` at the start of this work) and after (this
branch). Companion documents: `DESIGN_SYSTEM.md`, `EDITORIAL_PUBLISHING_GUIDE.md`,
`IMAGE_LICENSES.csv`.

## 1. Method

* `scripts/qa/visual-audit.js` loads every sitemap URL from disk in Chromium (no network; any
  external request is blocked) at both viewports, takes a first-screen screenshot and records
  metrics: document width vs viewport (horizontal scroll), H1 count/size/font, body type,
  button colours, header/breadcrumb/footer markup, images (broken, missing alt, content photos),
  tables wider than the viewport, CTAs, forms, console errors.
* `scripts/qa/interaction-check.js` (23 checks): mobile menu open/close/Escape/accordion on 4
  page types, desktop dropdown on hover and keyboard focus, skip-link target, inline vs sidebar
  TOC, wide tables scroll inside wrappers, both calculators (defaults, sliders in sync, invalid
  input → error and no stale result, recalculation, reset), the header partner button, no
  uncaught page errors.
* `scripts/qa/seo-diff.py`: title, meta description, canonical, robots, `og:url`, JSON-LD, H1
  and internal links of every page against `origin/main`.
* `npm test` (calculator math, 10 tests) and `node scripts/content-audit.js` (data integrity).
* An **independent inspection** by a separate reviewer given the code and the rendered pages,
  not the author's conclusions (§6).

Before/after screenshots (first screen) for representative pages of each template are in
`docs/visual-audit/` (`<page>.desktop.jpg`, `<page>.mobile.jpg`).

## 2. Findings before the change

| Area | Finding |
| --- | --- |
| Header | 3 different header implementations (`header` 123 pages, `site-header` 15, `sticky-header` 1), different link sets, and the logo hotlinked from an external CDN on every page. |
| Navigation | No dropdowns; mobile menus differed per template; 82 pages had a header button (16 to partner/affiliate URLs, 66 to `/business-loans/`). |
| Breadcrumbs | 4 markup variants (`nav.breadcrumb` 122, `div.breadcrumb-bar` 15, `div.breadcrumb` 1, none on the homepage). |
| Typography | 5 desktop H1 sizes (32, 36, 40, 42, 44 px). |
| Buttons | Mixed primary/secondary styles per template. |
| Photography | No self-hosted photos. 21 SBA pages hotlinked Pexels banners (several reused across pages, one showing an unrelated scene, several with alt text that did not match the photo). |
| Mobile | 24 pages with tables wider than the phone viewport (most already scrolled inside wrappers; standardized). |
| Markup | 15 credit-card pages had a malformed canonical `<link>` (missing `>`) that swallowed the `og:url` tag and printed a stray `>` above the header. |
| Bugs | `featured-card` links rendered as inline elements (broken borders); topic chips invisible on white backgrounds; `/business-loans/` header script tied to the old header. |

## 3. What changed

* **One design system** (`assets/mmm.css`, tokens and contrast in `DESIGN_SYSTEM.md`) loaded on
  every page; Inter; navy/green/lime palette taken from the existing logo; WCAG AA contrast checked.
* **Shared chrome** (`scripts/lib/chrome.js`): one header with the navigation *Credit Cards,
  Business Loans, HELOC, Real Estate, Resources* (desktop dropdowns, keyboard operable; mobile
  drawer with accordions), one breadcrumb component, one footer with a single disclosure, skip link.
  The **existing logo is kept** (same artwork, now self-hosted in `assets/brand/`).
* **Templates A–H** (`DESIGN_SYSTEM.md` §5): A homepage (new discovery-hub layout), B product,
  C editorial article/guide (key takeaways, TOC, photos, FAQ, sources, disclosed CTAs), D credit
  cards, E SBA (data, tables and quizzes untouched), F hubs, G calculators, H legal.
* **Editorial pipeline**: `scripts/build-editorial.js` builds module pages and fails on
  title/meta length, missing dates or featured photo, broken internal links, unknown CTA
  brands, or H1 count ≠ 1. `EDITORIAL_PUBLISHING_GUIDE.md` documents the module format for the
  daily automation.
* **Legacy pages** are not regenerated (generators reset dates). `scripts/apply-design-system.js`
  swaps header, breadcrumbs and footer and adds the hero photo idempotently; the SBA page
  generators call it automatically.
* **Photography**: 140 licensed photos, self-hosted as responsive WebP (480/960/≤1440 px) with
  width/height, alt text, lazy loading below the fold, a visible credit, and a licence record
  each (§5).
* **Lead generation**: partner panels for National HELOC, Lendmate Capital and FundRock Capital
  use the existing CTA tokens and UTM convention (`utm_source=mmm&utm_medium=referral`),
  `rel="nofollow sponsored noopener"` and `data-cta` for Clarity, are labelled as affiliated,
  and are limited to two per article; no pop-ups.

## 4. Results after the change

| Check | Before | After |
| --- | --- | --- |
| Header / breadcrumb / footer implementations | 3 / 4 / several | 1 / 1 / 1 |
| Desktop H1 sizes | 5 | 2 (42 px on content pages; 52 px on the homepage, `/calculators/` and `/resources/`) |
| Pages with horizontal scroll (desktop + mobile) | 0 | 0 |
| Tables wider than a phone, not in a scroll wrapper | — | 0 |
| Images without alt text | 0 | 0 |
| Externally hotlinked images (logo, Pexels) | 139 pages | 0 |
| Pages with a relevant licensed photo | 0 self-hosted (21 hotlinked) | 135 of 139 (legal/contact pages intentionally without) |
| Broken images | logo on every page in the offline audit (external host) | 0 (the homepage hero is intentionally not rendered on phones and is reported by the metric as unloaded) |
| Uncaught JavaScript errors | `/business-loans/` on scroll | 0 |
| Interaction checks | — | 23/23 pass |
| Calculator tests | — | 10/10 pass |
| Content audit CRITICAL / HIGH | 1 / 4 | 1 / 4 (same pre-existing SBA cross-page wording findings; none new) |

Content-audit MEDIUM count went from 51 to 39 because the shared navigation and footer
change the word counts the check uses, not because content was rewritten.

## 5. Photography and licence verification

* Sources: Openverse (CC0 1.0 only was used: StockSnap and rawpixel collections), 15 Pexels
  photos already used by the SBA pages (Pexels License, now self-hosted and each used on one
  page only), and one owner-supplied AI-generated image (`/heloc/`, licence as stated by the
  owner). No Google Images, no unlicensed sources.
* `scripts/images/imagetool.py` refuses any licence other than CC0, Public Domain Mark or CC BY,
  downloads the original, crops and encodes WebP, and writes the record (source id, landing
  page, creator, licence and URL, modifications, retrieval date, pages) to `data/images.json`
  and `IMAGE_LICENSES.csv`.
* Every photo was looked at: watermarked rawpixel downloads were replaced, photos of named
  identifiable people were replaced (to avoid any implied endorsement on pages with offers),
  alt text was rewritten to describe what is actually in the photo, and no photo is reused on
  an unrelated page.
* Licences were checked against the Openverse API records at download time. The reviewer
  could not re-check them against the provider websites (no network access in the review
  sandbox).

## 6. SEO changes (all intentional, documented)

Verified with `scripts/qa/seo-diff.py` and independently by the inspection:

* Sitemap: identical 139 URLs. `robots.txt`, `CNAME`: unchanged. No URL changes.
* Titles, meta descriptions, canonicals, `lang`: **unchanged on every page**. Every page has
  exactly one H1. No internal link was removed from any page (navigation and footer add links).
* Homepage: H1 wording "Compare Financial Products — Make Smarter Money Decisions" →
  "Compare financial products. Make smarter money decisions." (same words); `WebSite`
  `SearchAction` removed from JSON-LD because the site has no `/search` endpoint; robots meta
  `index, follow, max-image-preview:large` added; page content expanded into a category hub.
* Editorial pages (`/heloc/` and its two guides, `/real-estate-financing/`, the two calculators):
  Article JSON-LD gains `image` and `og:image` uses the featured photo instead of the logo.
* `/resources/`: JSON-LD name `&amp;` → `&` (double escaping fixed).
* 15 credit-card pages: malformed canonical tag closed; canonical value unchanged; `og:url`
  becomes visible to parsers again.
* Breadcrumb **markup** is unified; visible trails are unchanged and BreadcrumbList JSON-LD is
  untouched.
* Header buttons: the 16 partner/affiliate buttons (CardRatings on 15 card pages, Lendmate on
  `/business-loans/`) are kept in the new header with the same URL, label and `rel`
  (`data/header-ctas.json`). The 66 internal "Compare" buttons pointed to `/business-loans/`,
  which stays linked from the *Business Loans* navigation item on every page.
* Footer disclosure: one shared text that includes every statement from the old footers
  (advertiser disclosure, SBA origination note, not-a-lender note).
* Clarity (`xmyn125cca`) unchanged on every page. The retired city pages were not regenerated;
  no Indexing API use.

## 7. Independent inspection

A separate reviewer re-checked SEO tags of all pages, partner links, images and licences,
calculator math, the post-processor and rendering of all 140 HTML files at both widths. It
flagged three blockers, all fixed on this branch: an unstable build state (fixed: a clean
export of the commit rebuilds byte-identically), header partner buttons removed (restored), and a
weaker advertiser disclosure (restored as a superset). Should-fix items fixed: calculator sliders
starting at the wrong position, the `/business-loans/` script error, a bogus photographer link,
photos of named individuals, DSCR edge cases. Not possible in the sandbox: re-verifying licences
on provider sites, Lighthouse on the real network, screen-reader testing.

## 8. Remaining issues

* Some photos are only a loose match for niche pages (e.g. Disney families, medical students,
  remote workers, Uber drivers) and some sources are small (≈700–1,000 px); replace when better
  licensed photos are available.
* The `/heloc/` photo is an owner-supplied AI-generated image; its licence record is the owner's
  statement.
* Content-audit CRITICAL/HIGH findings on `/sba-loans/pet-care/`, `/auto-body/`, `/cpas/` are
  pre-existing wording issues in SBA page content (not changed by this work).
* Card-category pages still link to CardRatings comparison pages for offers; no rates or card
  data were added or changed.

## 9. Per-page inventory

Template letters as in `DESIGN_SYSTEM.md`. "Before" lists issues found on `main`; "After" is the
result of the after-audit (desktop and mobile).

| Page | Template | Old header / breadcrumb | Before | Photo key | After |
| --- | --- | --- | --- | --- | --- |
| `/` | A home | header / none | header CTA | heloc | pass (hidden mobile hero, see note) |
| `/business-loans/` | B product | sticky-header / div.breadcrumb | h1 32px; header CTA | business-loans | pass |
| `/calculators/` | F hub | header / nav.breadcrumb | - | calculators | pass |
| `/calculators/dscr/` | G calculator | header / nav.breadcrumb | - | calculators-dscr | pass |
| `/calculators/heloc/` | G calculator | header / nav.breadcrumb | - | calculators-heloc | pass |
| `/contact/` | H legal | header / nav.breadcrumb | h1 40px | — | pass |
| `/credit-cards/` | F hub | site-header / div.breadcrumb-bar | h1 36px; header CTA; malformed canonical | cc | pass |
| `/credit-cards/0-apr/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-0-apr | pass |
| `/credit-cards/accountants/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-accountants | pass |
| `/credit-cards/airline-miles/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-airline-miles | pass |
| `/credit-cards/amazon-prime-members/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-amazon-prime-members | pass |
| `/credit-cards/amazon-sellers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-amazon-sellers | pass |
| `/credit-cards/attorneys/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-attorneys | pass |
| `/credit-cards/auto-mechanics/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-auto-mechanics | pass |
| `/credit-cards/bad-credit/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-bad-credit | pass |
| `/credit-cards/balance-transfer/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-balance-transfer | pass |
| `/credit-cards/business/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-business | pass |
| `/credit-cards/cash-back/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-cash-back | pass |
| `/credit-cards/college-students/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-college-students | pass |
| `/credit-cards/construction-workers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-construction-workers | pass |
| `/credit-cards/content-creators/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-content-creators | pass |
| `/credit-cards/contractors/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-contractors | pass |
| `/credit-cards/costco-members/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-costco-members | pass |
| `/credit-cards/credit-builder/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-credit-builder | pass |
| `/credit-cards/debt-consolidation/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-debt-consolidation | pass |
| `/credit-cards/dentists/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-dentists | pass |
| `/credit-cards/dining-out/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-dining-out | pass |
| `/credit-cards/disney-families/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-disney-families | pass |
| `/credit-cards/doctors/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-doctors | pass |
| `/credit-cards/doordash-drivers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-doordash-drivers | pass |
| `/credit-cards/electricians/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-electricians | pass |
| `/credit-cards/etsy-sellers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-etsy-sellers | pass |
| `/credit-cards/first-time-homebuyers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-first-time-homebuyers | pass |
| `/credit-cards/fitness-enthusiasts/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-fitness-enthusiasts | pass |
| `/credit-cards/food-truck-owners/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-food-truck-owners | pass |
| `/credit-cards/foodies/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-foodies | pass |
| `/credit-cards/freelancers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-freelancers | pass |
| `/credit-cards/frequent-flyers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-frequent-flyers | pass |
| `/credit-cards/gamers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-gamers | pass |
| `/credit-cards/gas-stations/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-gas-stations | pass |
| `/credit-cards/gas/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-gas | pass |
| `/credit-cards/groceries/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-groceries | pass |
| `/credit-cards/homeowners/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-homeowners | pass |
| `/credit-cards/hotel/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-hotel | pass |
| `/credit-cards/hvac-technicians/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-hvac-technicians | pass |
| `/credit-cards/instacart-shoppers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-instacart-shoppers | pass |
| `/credit-cards/insurance-agents/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-insurance-agents | pass |
| `/credit-cards/landscapers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-landscapers | pass |
| `/credit-cards/low-interest/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-low-interest | pass |
| `/credit-cards/medical-students/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-medical-students | pass |
| `/credit-cards/military/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-military | pass |
| `/credit-cards/new-parents/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-new-parents | pass |
| `/credit-cards/no-annual-fee/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-no-annual-fee | pass |
| `/credit-cards/no-foreign-fee/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-no-foreign-fee | pass |
| `/credit-cards/nurses/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-nurses | pass |
| `/credit-cards/online-shopping/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-online-shopping | pass |
| `/credit-cards/pet-owners/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-pet-owners | pass |
| `/credit-cards/pharmacists/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-pharmacists | pass |
| `/credit-cards/photographers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-photographers | pass |
| `/credit-cards/physical-therapists/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-physical-therapists | pass |
| `/credit-cards/plumbers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-plumbers | pass |
| `/credit-cards/premium/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-premium | pass |
| `/credit-cards/real-estate-agents/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-real-estate-agents | pass |
| `/credit-cards/recent-graduates/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-recent-graduates | pass |
| `/credit-cards/remote-workers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-remote-workers | pass |
| `/credit-cards/restaurant-owners/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-restaurant-owners | pass |
| `/credit-cards/rewards/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-rewards | pass |
| `/credit-cards/salon-owners/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-salon-owners | pass |
| `/credit-cards/seniors/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-seniors | pass |
| `/credit-cards/sports-fans/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-sports-fans | pass |
| `/credit-cards/startups/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-startups | pass |
| `/credit-cards/travel-nurses/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-travel-nurses | pass |
| `/credit-cards/travel-rewards/` | D credit card | site-header / div.breadcrumb-bar | wide table (mobile); h1 36px; header CTA; malformed canonical | cc-travel-rewards | pass |
| `/credit-cards/travelers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-travelers | pass |
| `/credit-cards/truck-drivers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-truck-drivers | pass |
| `/credit-cards/uber-drivers/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-uber-drivers | pass |
| `/credit-cards/veterans/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-veterans | pass |
| `/credit-cards/veterinarians/` | D credit card | header / nav.breadcrumb | h1 40px; header CTA | cc-veterinarians | pass |
| `/disclosures/` | H legal | header / nav.breadcrumb | h1 40px | — | pass |
| `/equipment-financing/` | B product | header / nav.breadcrumb | h1 40px; header CTA | equipment-financing | pass |
| `/heloc/` | C article | header / nav.breadcrumb | - | heloc | pass |
| `/heloc/heloc-vs-cash-out-refinance/` | C article | header / nav.breadcrumb | - | heloc-heloc-vs-cash-out-refinance | pass |
| `/heloc/requirements/` | C article | header / nav.breadcrumb | - | heloc-requirements | pass |
| `/line-of-credit/` | B product | header / nav.breadcrumb | h1 40px; header CTA | line-of-credit | pass |
| `/personal-loans/` | B product | header / nav.breadcrumb | h1 40px | personal-loans | pass |
| `/personal-loans/bad-credit/` | B product | header / nav.breadcrumb | h1 40px; header CTA | personal-loans-bad-credit | pass |
| `/personal-loans/debt-consolidation/` | B product | header / nav.breadcrumb | h1 40px; header CTA | personal-loans-debt-consolidation | pass |
| `/personal-loans/home-improvement/` | B product | header / nav.breadcrumb | h1 40px; header CTA | personal-loans-home-improvement | pass |
| `/personal-loans/medical/` | B product | header / nav.breadcrumb | h1 40px; header CTA | personal-loans-medical | pass |
| `/personal-loans/same-day/` | B product | header / nav.breadcrumb | h1 40px; header CTA | personal-loans-same-day | pass |
| `/privacy/` | H legal | header / nav.breadcrumb | h1 40px | — | pass |
| `/real-estate-financing/` | C article | header / nav.breadcrumb | - | real-estate-financing | pass |
| `/resources/` | F hub | header / nav.breadcrumb | - | resources | pass |
| `/savings/` | B product | header / nav.breadcrumb | h1 40px | savings | pass |
| `/sba-loans/` | F hub | header / nav.breadcrumb | h1 40px | sba | pass |
| `/sba-loans/accounting/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-accounting | pass |
| `/sba-loans/after-bankruptcy/` | E SBA | header / nav.breadcrumb | - | sba-after-bankruptcy | pass |
| `/sba-loans/auto-body/` | E SBA | header / nav.breadcrumb | h1 44px | sba-auto-body | pass |
| `/sba-loans/auto-repair/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-auto-repair | pass |
| `/sba-loans/auto-repair/texas/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-auto-repair-texas | pass |
| `/sba-loans/bad-credit/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-bad-credit | pass |
| `/sba-loans/beauty-salons/` | E SBA | header / nav.breadcrumb | h1 44px | sba-beauty-salons | pass |
| `/sba-loans/building-services/` | E SBA | header / nav.breadcrumb | h1 44px | sba-building-services | pass |
| `/sba-loans/business-acquisition/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-business-acquisition | pass |
| `/sba-loans/child-care/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-child-care | pass |
| `/sba-loans/chiropractors/` | E SBA | header / nav.breadcrumb | h1 44px | sba-chiropractors | pass |
| `/sba-loans/cpas/` | E SBA | header / nav.breadcrumb | h1 44px | sba-cpas | pass |
| `/sba-loans/dentists/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-dentists | pass |
| `/sba-loans/dentists/california/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-dentists-california | pass |
| `/sba-loans/dentists/texas/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-dentists-texas | pass |
| `/sba-loans/disaster/` | E SBA | header / nav.breadcrumb | wide table (mobile) | sba-disaster | pass |
| `/sba-loans/franchise/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-franchise | pass |
| `/sba-loans/insurance-agencies/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-insurance-agencies | pass |
| `/sba-loans/insurance-agencies/texas/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-insurance-agencies-texas | pass |
| `/sba-loans/landscaping/` | E SBA | header / nav.breadcrumb | h1 44px | sba-landscaping | pass |
| `/sba-loans/minority/` | E SBA | header / nav.breadcrumb | wide table (mobile) | sba-minority | pass |
| `/sba-loans/no-collateral/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-no-collateral | pass |
| `/sba-loans/personal-care/` | E SBA | header / nav.breadcrumb | h1 44px | sba-personal-care | pass |
| `/sba-loans/pet-care/` | E SBA | header / nav.breadcrumb | h1 44px | sba-pet-care | pass |
| `/sba-loans/physicians/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-physicians | pass |
| `/sba-loans/plumbing-hvac/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-plumbing-hvac | pass |
| `/sba-loans/requirements/` | E SBA | header / nav.breadcrumb | h1 44px | sba-requirements | pass |
| `/sba-loans/restaurants/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-restaurants | pass |
| `/sba-loans/restaurants/california/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-california | pass |
| `/sba-loans/restaurants/florida/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-florida | pass |
| `/sba-loans/restaurants/georgia/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-georgia | pass |
| `/sba-loans/restaurants/illinois/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-illinois | pass |
| `/sba-loans/restaurants/new-jersey/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-new-jersey | pass |
| `/sba-loans/restaurants/new-york/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-new-york | pass |
| `/sba-loans/restaurants/texas/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-restaurants-texas | pass |
| `/sba-loans/self-employed/` | E SBA | header / nav.breadcrumb | wide table (mobile) | sba-self-employed | pass |
| `/sba-loans/specialty-trades/` | E SBA | header / nav.breadcrumb | h1 44px | sba-specialty-trades | pass |
| `/sba-loans/startups/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-startups | pass |
| `/sba-loans/veterans/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-veterans | pass |
| `/sba-loans/veterinarians/` | E SBA | header / nav.breadcrumb | h1 44px; hotlinked photo | sba-veterinarians | pass |
| `/sba-loans/veterinarians/california/` | E SBA | header / nav.breadcrumb | hotlinked photo | sba-veterinarians-california | pass |
| `/sba-loans/women/` | E SBA | header / nav.breadcrumb | wide table (mobile); h1 44px | sba-women | pass |
| `/terms/` | H legal | header / nav.breadcrumb | h1 40px | — | pass |
| `/working-capital/` | B product | header / nav.breadcrumb | h1 40px; header CTA | working-capital | pass |
