# My Money Marketplace design system

One stylesheet, one set of partials, every page. This document is the reference
for anyone (person or automation) who builds or edits a page on
mymoneymarketplace.com.

| Piece | File | What it is |
| --- | --- | --- |
| Stylesheet | `assets/mmm.css` | Tokens, base, layout, global chrome, components, templates, legacy normalization. Loaded **last** in `<head>` on every page. |
| Partials | `scripts/lib/chrome.js` | Header, navigation, breadcrumbs, footer, head assets, responsive `<picture>`/`<img>`, partner CTA panel, disclosure text. |
| Icons | `scripts/lib/icons.js` | 30 Lucide icons (ISC licence, `assets/brand/LICENSE-lucide.txt`) inlined as SVG, `aria-hidden`. |
| Editorial builder | `scripts/build-editorial.js` | Renders `content/pages/*.js` modules (homepage, hubs, guides, calculators). See `EDITORIAL_PUBLISHING_GUIDE.md`. |
| Legacy applicator | `scripts/apply-design-system.js` | Puts the 130 generator-built pages (credit cards, SBA, product, legal) on the same chrome without regenerating their content. Idempotent. |
| Calculator module | `assets/calc/finance.js` | Pure calculation + validation shared by the pages and `tests/calculators.test.js`. |
| Photos | `data/images.json`, `assets/img/`, `IMAGE_LICENSES.csv` | Every photo with its source, licence and the pages it is used on. Managed with `scripts/images/imagetool.py`. |
| Brand assets | `assets/brand/` | Logo (the existing logo, trimmed of its transparent margin, no redesign), favicons cut from the logo's own mark. |

Benchmark: NerdWallet-style discovery hub (owner direction): friendly, calm,
category-led, editorial photography, clean article previews, natural rather than
aggressive conversion. Inspiration only; the identity below is our own (navy +
green + lime from our logo).

---

## 1. Tokens

All values live in `:root` in `assets/mmm.css`. Use the variables, never raw hex,
in new CSS.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `--navy-800` | `#12294b` | Brand navy (logo wordmark). Hub/home hero background, footer. |
| `--navy-900` | `#0b1f3a` | Headings on light backgrounds. |
| `--navy-700` / `-100` / `-50` | `#1d3b66` / `#e6ecf5` / `#f3f6fb` | Secondary icon tiles, HELOC partner accent, subtle fills. |
| `--green-600` | `#008254` | **Action colour**: primary buttons (unchanged from the previous site). |
| `--green-700` / `-800` | `#006b45` / `#00553a` | Links, hover states, kicker text. |
| `--green-200` / `-100` / `-50` | `#bfe3d1` / `#ddf2e8` / `#eff8f3` | Borders on hover, mint hero gradient, icon tiles. |
| `--lime-400` / `-500` / `-100` | `#9ccb5b` / `#7fb241` / `#eef6e2` | Logo accent: emphasis on navy, FundRock accent, chart series. |
| `--ink` / `--ink-2` / `--ink-3` | `#14213a` / `#3d4a5f` / `#5b677a` | Body text / secondary text / captions and meta. |
| `--line` / `--line-2` | `#dbe2ea` / `#e9eef3` | Borders, dividers. |
| `--surface` | `#f6f8fa` | Alternate section background. |
| `--amber-*`, `--red-700`, `--blue-*` | | Warnings, errors, informational callouts only. |

Measured WCAG 2.x contrast (all AA or better for their use):
ink on white 16.0:1 · ink-2 on white 9.0:1 · ink-3 on white 5.7:1 · ink-3 on surface 5.4:1 ·
white on green-600 button 4.9:1 · green-700 link on white 6.6:1 · white on navy-800 14.5:1 ·
lime-400 on navy-800 7.7:1 · green-700 on mint 6.1:1.

### Type

Font: **Inter** (Google Fonts, 400–800), system-ui fallback. Base 17px / 1.7.

| Token | Value | Use |
| --- | --- | --- |
| `--fs-display` | `clamp(34px, 4.6vw, 52px)` | Homepage H1 only |
| `--fs-h1` | `clamp(30px, 3.6vw, 42px)` | Page H1 (all other templates) |
| `--fs-h2` | `clamp(24px, 2.4vw, 30px)` | Section headings |
| `--fs-h3` / `--fs-h4` | 20px / 17px | Card and sub-section headings |
| `--fs-lg` / `--fs-base` / `--fs-sm` / `--fs-xs` | 19 / 17 / 14 / 12.5px | Dek, body, UI, captions |

One H1 per page (enforced by the editorial builder). Headings keep a strict order.

### Space, shape, layout

* Spacing scale (4px base): `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64 · `--s9` 96.
* Radius: `--r-sm` 6 (inputs, tags) · `--r-md` 10 (cards, buttons, tables) · `--r-lg` 14 (photos, panels) · `--r-pill`.
* Shadow: `--sh-1` resting, `--sh-2` hover/raised. Cards are flat with a border at rest.
* Containers: `--w-page` 1200 (`.wrap`), `--w-wide` 960, `--w-prose` 720 (`.wrap--prose`, article body), gutter 24.
* Header height `--header-h` 68 (sticky). `scroll-padding-top` keeps anchors clear of it.

### Breakpoints

| Width | Change |
| --- | --- |
| ≤ 1080px | Article sidebar drops below; inline "In this guide" TOC appears. |
| ≤ 1024px | Header switches to the mobile drawer; 4/3-column grids become 2. |
| ≤ 900px | Split heroes stack (photo first on legacy heroes); feature splits stack. |
| ≤ 640px / 560px | Single-column grids; partner panels and their buttons go full width. |
| ≤ 480px | Homepage category panel becomes 2 columns. |

---

## 2. Global chrome (every page)

Generated only by `scripts/lib/chrome.js`; never hand-edit header/footer HTML in a page.
Each block is wrapped in marker comments (`<!--mmm:header-->…<!--/mmm:header-->`,
`crumbs`, `footer`, `head`, `main`, `banner`, `heromedia`) so it can be re-rendered
in place.

* **Head assets**: favicon set (`/favicon.ico`, 32px PNG, Apple touch icon), `theme-color` `#12294b`, `/assets/mmm.css?v=<version>`. Bump `CSS_VERSION` in `chrome.js` when `mmm.css` changes.
* **Header** (`.mmm-header`): skip link → `#main`, logo (`/assets/brand/logo-80.webp`, 150×40 display), primary navigation in the fixed order **Credit Cards · Business Loans · HELOC · Real Estate · Resources**, each with a dropdown of live pages only, and one tool button ("Calculators"). No partner CTA in the header. Current section gets `aria-current` and a green underline.
  * Desktop: dropdowns open on hover and keyboard focus (`:focus-within`).
  * ≤1024px: hamburger toggles a full-height drawer (`.is-open`, `aria-expanded`, body scroll lock); top-level items expand as accordions; Escape closes. Logic in `assets/site.js`.
* **Breadcrumbs** (`.mmm-crumbs`): directly under the header on every page except the homepage. Last item is `aria-current="page"`. The visible trail must match the page's BreadcrumbList JSON-LD (the applicator rebuilds it from the page's existing trail; JSON-LD is not touched).
* **Footer** (`.mmm-footer`): navy, logo + one-line description, four link columns (Credit cards, Business, Home & real estate, Company) and the site-wide disclosure (owner-approved wording, 2026-12-07: free education platform; no referral fees, affiliate commissions or other compensation from featured financial companies; affiliated business relationships with National HELOC, Lendmate Capital and FundRock Capital, linked as resources; not a lender; educational, not financial, legal or tax advice).

---

## 3. Components

All class names below are in `assets/mmm.css` §5.

| Component | Markup | Notes |
| --- | --- | --- |
| Buttons | `.btn.btn--primary` (green), `.btn--secondary` (outline), `.btn--light` (on navy), `.btn--sm`, `.btn--block` | 44px min height. One primary per view. |
| Text link with arrow | `.link-arrow` + `icon('arrow-right')` | "See all" links in section heads. |
| Kicker / tag | `.kicker` (uppercase green label), `.kicker--light` on navy, `.tag` | Category label above titles. |
| Photo | `C.picture(key, {eager, sizes, cls, noCaption})` → `figure.photo` with credit `figcaption` | Width/height always set (no CLS). Lazy unless `eager`. |
| Article card | `articleCard({href,title,desc,kicker,image})` → `a.acard` | Photo (decorative alt, the title carries meaning) + kicker + title + description. Image resolves from `data/images.json` by route. |
| Tile | `a.tile` with `.tile__icon(--navy/--lime)`; `.tile--row` horizontal | Icon tiles for categories and tools. |
| Category panel | `.home-cats__panel` with `a.cat` | Homepage only; overlaps the hero. |
| Feature split | `.feature-split(--flip)` | Photo + copy + checklist + actions. |
| Checklist / pros-cons | `ul.checklist(--x)`, `.proscons` | Icons via CSS, no images. |
| Table | `div.table-wrap > table.t` | Wrapper scrolls horizontally on small screens; page never scrolls sideways. Editorial builder wraps tables automatically. |
| Callout | `.callout`, `.callout.warn`, `.callout.tip` | Formulas, caveats, tips. |
| Key takeaways | `section.takeaways` | Top of articles (`takeaways: []` in a module). |
| Table of contents | `nav.toc` (inline, ≤1080px) + sidebar "On this page" | Auto-built from `<h2 id>`. |
| Stats / bar chart | `.stats > .stat`, `.barchart` (`{{BARS:…}}` token) | Only sourced numbers. |
| FAQ | `section.faq-block > details/summary` | Mirrors FAQPage JSON-LD. |
| Sources | `section.sources > ol` | Title, publisher, URL, accessed date. |
| Partner CTA panel | `C.ctaPanel(brand, key, pageSlug)` / `{{CTA:brand:key}}` | See §5. |
| Form field | `.field > label + .input(.input--prefix/suffix) + .hint + .err[role=alert]` | `aria-invalid` + `aria-describedby` set by the page script. |
| Calculator | `form.calc > .calc__inputs + .calc__results(.calc__big, .calc__bar, .calc__legend, .calc__rows, .calc__note, .calc__disclaimer)` | Structure informed by the 21st.dev "Calculator Widget" pattern (inputs left, headline result + breakdown right), rebuilt in plain HTML/CSS. |
| Byline / disclosure strip | `.byline`, `.disclosure-strip` | Dates are shown when content has them. |

Icons: call `icon(name, size)` from `scripts/lib/icons.js`; add a new icon by
copying its path data from `lucide-static` (same version) into that file.

---

## 4. Page templates

| ID | Template | Built by | Structure |
| --- | --- | --- | --- |
| A | Homepage | `content/pages/home.js` (`type: 'home'`) | Dedicated composition, documented in §10 (final, approved 2026-12). Not a template for other pages. |
| B | Financial product page | legacy pages + applicator (`t-product`), editorial `type: 'guide'` | Header, crumbs, mint hero (split with photo when one is mapped), content sections, in-page CTA, FAQ, related. |
| C | Editorial article | `content/pages/*.js` (`type: 'article'`/`'guide'`) | Crumbs → editorial head (kicker, serif H1, dek, byline with dates, actions) → featured photo → key takeaways → body (tables, charts, examples, contextual photos, disclosed CTA) → FAQ → sources, with a sticky rail on desktop (auto TOC from the H2s + calculators) → related resources list. With a `category` field the page renders as a category hub (§9). |
| D | Credit card pages | legacy + applicator (`t-cards`) | Same chrome; hero with profession/category photo when mapped; card reviews, comparison tables and CardRatings links unchanged. All 72 URLs preserved. |
| E | SBA industry pages | legacy + applicator (`t-sba`), generators hooked | Self-hosted photo strip with credit → hero with the 6-question quiz → SBA data stats (sourced from SBA FOIA data) → programs → lenders → FAQ. Data and quizzes unchanged. |
| F | Resource hubs | `type: 'hub'` | Navy hub hero (+photo) → optional intro (topic chips) → sections of article cards → optional prose. |
| G | Calculators | `type: 'calculator'` | Text hero → `form.calc` tool → explanation prose → FAQ → sources → related. Math in `assets/calc/finance.js`, tested in `tests/calculators.test.js`. |
| H | Legal pages | legacy + applicator (`t-legal`) | Text hero, narrow prose, "Last updated" date. |

Body classes: `mmm t-<type>` (editorial) and `mmm mmm-legacy t-<template>` (legacy).
§7 of `mmm.css` normalizes legacy markup (containers, hero, buttons, cards,
tables, FAQ, CTA bands) under `.mmm-legacy` so page content renders in the
system without rewriting it.

---

## 5. Partner lead-generation components

Brands: **National HELOC** (home equity), **Lendmate Capital** (business funding),
**FundRock Capital** (investment property). We do not access their repositories.

* One component: `C.ctaPanel(brand, key, pageSlug)` (or the `{{CTA:brand:key}}` body token).
* URL convention preserved: `?utm_source=mmm&utm_medium=referral&utm_campaign=<pageSlug>&utm_content=<key>`.
* `rel="nofollow sponsored noopener"`, `target="_blank"`, `data-cta="<brand>-<slug>-<key>"` (read by the Clarity outbound tracking in `assets/site.js`, unchanged).
* Every panel carries the affiliation sentence and a link to `/disclosures/`.
* Placement rules (non-intrusive): no pop-ups, no sticky bars, no header CTA; at most two panels per article (one mid-article after the reader has the context, one at the end); homepage shows the three brands once, in their own clearly labelled section.
* Legacy in-page CTAs (CardRatings links, Lendmate panels with their existing UTM values) are restyled only; their `href`, `rel` and attributes are not changed.

---

## 6. Photography

* Must be relevant to the page, show real-world context (people, workplaces, homes), and be diverse across the site. A photo is not reused on unrelated pages; within a topic cluster the hub may reuse a child page's photo as a card thumbnail.
* Accepted sources: Openverse results under **CC0, Public Domain Mark or CC BY** (no NC/ND/SA), photos already on the site under the **Pexels License** (now self-hosted), and **owner-supplied** images with their provenance recorded. Never Google Images; never invent licence details.
* Pipeline: `python3 scripts/images/imagetool.py add <openverse_id> <key> --alt "…" --pages /route/ --aspect 3:2 --focus x,y` → crops, resizes to 480/960/1440 WebP (q76), records source, creator, licence, landing URL, modifications and date in `data/images.json`, and regenerates `IMAGE_LICENSES.csv`.
* Markup: always through `C.picture()`/`C.imgTag()`: `srcset` + `sizes`, explicit `width`/`height`, `loading="lazy"` except the hero (`fetchpriority="high"`), descriptive `alt` (decorative `alt=""` only on card thumbnails whose title is the link text).
* Credits: CC BY and Pexels photos show a credit caption (creator, source, licence link) under the photo; the full record is in `IMAGE_LICENSES.csv`.

---

## 7. Rules for changes

1. Edit `assets/mmm.css` or `scripts/lib/*.js`, never a page's chrome by hand.
2. Rebuild: `npm run build` (editorial → applicator → 404 → sitemap).
3. Test: `npm test` (calculator math) and `node scripts/qa/interaction-check.js` (menus, calculators, tables).
4. Audit: `node scripts/content-audit.js`: no new CRITICAL/HIGH.
5. Do not change URLs, canonicals, titles, meta descriptions or JSON-LD as a side effect of design work; document any intended change in `VISUAL_AUDIT_REPORT.md`.

## 9. Editorial refinement (2026-12, approved; applies to every interior page)

Direction: category-led discovery with an editorial hierarchy. CSS: section 9 of `assets/mmm.css`; markup: `scripts/build-editorial.js` (editorial pages) and `scripts/apply-design-system.js` (legacy pages).

- **Type.** Page and section headlines (`h1`, `h2`) use **Source Serif 4** (SIL OFL, self-hosted in `assets/fonts/`, `font-display:swap`, no preload). UI text, `h3`/`h4`, the footer, rails, takeaways and calculator panels stay in the sans font. Sizes: `--fs-display` clamp(40–68px), `--fs-h1` clamp(34–54px), `--fs-h2` clamp(26–34px).
- **Surfaces.** Flat: square corners (`--r-*: 2px`), hairline rules (`--rule`), one pale sage panel colour (`--sage`), no card shadows (`--sh-1: none`). Green is reserved for kickers, links and the primary button.
- **Article** (`layoutArticle`): editorial head → photo → takeaways → body; desktop rail with "On this page" built from every `<h2>` (ids are assigned automatically when missing; leading "1." numbering is stripped from TOC labels) plus the calculators box; related resources as a ruled list (`.ed-list`).
- **Category hub** (`layoutCategory`, enabled by a `category` object on the module, e.g. `/heloc/`): sage hero panel with photo → topic strip (`.ed-strip`, 3–6 topics) → "Start with the essentials" (lead feature + guide list) → the full guide that lives at that URL, with its title, H1 and dates unchanged.
- **Credit card guides** (legacy, applicator): "Credit cards" kicker over the H1, the advertiser-disclosure line under it, and the general "Compare card types" table (no rates, fees or offers; issuer terms note). Markers `mmm:cardkicker`, `mmm:carddisc`, `mmm:cardtypes` keep the applicator idempotent.
- **Footer on legacy pages:** footer headings are reset so legacy `h2` styles cannot enlarge them.

New pages inherit all of this from the module fields; do not add page-level CSS.

## 10. Homepage experience (final, approved 2026-12)

The homepage (`/`) has its own composition. It is built from `content/pages/home.js` by `scripts/build-editorial.js`, styled by section 10 of `assets/mmm.css` (every rule scoped to `body.t-home`) and enhanced by `assets/home.js` (loaded deferred on the homepage only, after `assets/calc/finance.js`). Interior templates are unaffected.

### Section order
1. **Header**: the shared header. On the homepage only, it gets a translucent, blurred background once the page scrolls (solid white where `backdrop-filter` is unsupported), and the desktop dropdowns fade in over 180ms.
2. **Hero**: about 45% text and 55% photo (16:10), max width 1360px, columns vertically centred. At 1440×900 the headline, photo, estimate and both conversion actions fit above the fold. On tablet and phone (≤900px) the wrappers dissolve (`display:contents`) and the order becomes eyebrow H1 → display line → photo → lede → primary button → scrollable category chips → estimator. Below 560px the lede shows only its first sentence (the rest stays in the HTML) and the secondary "Calculate your home equity" link is hidden because the estimator follows directly.
   - The H1 keeps the established wording ("Compare financial products. Make smarter money decisions.") and is styled as the eyebrow.
   - "Make your next money move count." is display copy in a `<p>`, not a second H1.
   - Photo: `home-hero` (licensed, eager, `fetchpriority="high"`).
3. **Home equity estimator** (`#estimator`): a light, compact white card (3px green top rule, hairline shadow, 368px wide) that overlaps only the lower right of the photo on desktop. Home value and loan balances sit side by side; the result reads on one line; the partner button is full width; "Full HELOC calculator" is in the card's header row. On tablet and phone it sits in normal flow after the hero copy; below 560px the two dollar sliders are hidden (the text fields remain) to keep it short.
   - The illustrative CLTV is 80% by default. The 60–90% slider is labelled **hypothetical**, with the note that it is not an offer and that each lender, including our affiliate, sets its own limit, often lower. Keep that wording, the "Illustrative estimate only…" note and the affiliate disclosure.
   - It calls `MMMCalc.heloc` with `draw:0`, the same function as `/calculators/heloc/`.
   - The server renders the default example ($650,000 home value, $280,000 balances, 80% → $240,000), so it is correct without JavaScript.
   - It links to the full calculator and to National HELOC, with the affiliate disclosure and `utm_content=estimator`.
4. **Discovery tabs** (`#discover`): four goals, built as WAI-ARIA tabs with arrow, Home and End keys.
   - An inline one-line script adds `.is-js` to the section. Without JavaScript, all four panels render one after another and the inert tab buttons are hidden.
5. **Editorial bento**: the HELOC Guide for 2027 as the lead story, a calculator feature, then three supporting stories (business, real estate, credit cards).
6. **Financing** (`#financing`): three affiliated companies.
   - On desktop with JavaScript, a sticky photo panel changes as each section crosses the middle of the viewport (IntersectionObserver, no scroll hijacking).
   - On mobile, or without JavaScript, each section shows its own photo.
   - Links keep `utm_campaign=home&utm_content=home`, `rel="nofollow sponsored noopener"` and the standard affiliate disclosure.
7. **Tools** (navy): HELOC and DSCR previews whose numbers are computed at build time from `finance.js`, labelled as illustrative example inputs. Nothing on the page shows rates or offers.
8. **Resources** (`#resources`): a different composition for each topic (feature plus list, list plus SBA industry chips, navy text block, card-type grid, a row of further topics). Each topic group is a `<details class="hx-acc" open>` whose `<summary>` holds the `<h3>`. It is open in the HTML (desktop and no-JS show everything and the summary does not toggle there); an inline script collapses the groups at ≤760px so phones scan topic names first. Every link stays in the HTML; a `#credit-cards` link opens its group.
9. **Trust**: four editorial points. No counts, awards, testimonials or badges.
10. **Footer**: the shared footer, unchanged.

### Mobile length
At 390px the page is 9,777px (was 15,011px, −35%) with no link removed: tighter section spacing (48px), smaller photos (2:1 panels and financing photos, 104px story thumbnails in a row layout), the bento calculator card and the calculator-hub tile hidden on phones (the navy tools section and its "All calculators" link cover them), and collapsed resource groups.

### Motion (21st.dev references reproduced natively; no React, Tailwind or Framer Motion)
| Effect | Reference | Implementation | Timing |
|---|---|---|---|
| Mask Reveal | @balick/mask-reveal | navy `::after` overlay wipes off the hero photo (`scaleX` 1→0) while the photo settles from `scale(1.04)`; the photo itself paints at once, so LCP is not delayed | 800ms, once; off below 761px |
| Vertical Cut Reveal | @cnippet-dev/vertical-cut-reveal | each display line slides up inside an `overflow:hidden` line box (CSS keyframes, no JavaScript) | 560ms, 80ms stagger |
| Animated Tabs | @kuratlielia/tabs | sliding indicator (`transform`) and panel crossfade; panels share one grid cell, so the height stays stable | 200ms / 250ms |
| Number Ticker | @danielpetho/basic-number-ticker | rAF tween from the value on screen; a new input restarts from there, so updates never queue; instant under reduced motion | 280ms |
| Sticky Scroll Reveal | Aceternity sticky-scroll-reveal | `position:sticky` and IntersectionObserver; crossfade between photos | 450ms |

All motion is disabled under `prefers-reduced-motion: reduce`.

The display lines are fixed (`white-space:nowrap`, one line each), so the font swap from the fallback to Source Serif 4 cannot change their height. This keeps CLS at 0.

### Performance budget
The homepage adds about 2.8 KB gzipped of `home.js` and 1.8 KB of `finance.js`, against a budget of 20 KB. There are no third-party requests beyond the existing Clarity tag. Below-the-fold photos are lazy-loaded.

Lighthouse 12 benchmark (local gzip server, Clarity blocked for consistency, median of 3 runs):

| Build | Device | Perf | LCP | CLS | TBT | JS | Images | Total | Requests |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|
| production (465f255) | mobile | 93 | 2.69 s | 0.000 | 0 ms | 1.5 KB | 293 KB | 366 KB | 14 |
| approved preview (e82cf9b) | mobile | 99 | 1.81 s | 0.000 | 0 ms | 6.0 KB | 337 KB | 464 KB | 18 |
| **final homepage** | mobile | 99 | 1.88 s | 0.001 | 0 ms | 6.4 KB | 435 KB | 563 KB | 22 |
| production (465f255) | desktop | 99 | 0.76 s | 0.000 | 0 ms | 1.5 KB | 378 KB | 451 KB | 17 |
| approved preview (e82cf9b) | desktop | 99 | 0.72 s | 0.000 | 0 ms | 6.0 KB | 516 KB | 643 KB | 24 |
| **final homepage** | desktop | 99 | 0.73 s | 0.000 | 0 ms | 6.4 KB | 516 KB | 645 KB | 24 |

(The mobile image total is higher than the preview because the shorter page brings more lazy photos inside the browser's preload distance; story thumbnails request the 480px file on phones.)

Lighthouse is a lab measurement. It does not measure real-user INP.

### Rules
- Keep the H1 wording, title, description, canonical and JSON-LD unless the owner approves a change.
- Only link to existing URLs.
- Partner links must go through the `partnerLink()` helper so UTM parameters, `rel`, `data-cta` and the disclosure stay consistent.
- New photos must come from `scripts/images/imagetool.py`, with recorded licences. The hero keeps `home-hero` (StockSnap, CC0) until a sharper licensed lifestyle photo is registered; swap it by registering the new image under the same key (≥1440px wide).
- The homepage is curated by hand. Daily publishing does not edit `content/pages/home.js`, `assets/home.js` or section 10 of `assets/mmm.css`; new articles are linked from their hub and `/resources/` instead (see `EDITORIAL_PUBLISHING_GUIDE.md`).
- Before release, run the homepage checks: estimator maths and ticker, tabs keyboard, financing observer, partner `rel`/UTM, one H1, reduced motion, no-JS, and the resource `<details>` behaviour.
