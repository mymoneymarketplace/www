# Content Audit Report

_Generated: 2026-12-10T13:40:54.017Z · Duration: 0.8s · Pages scanned: 149_

## Summary

| Metric | Count |
| --- | ---: |
| Pages scanned | 149 |
| Pages with at least one issue | 25 |
| Total issues | 49 |
| CRITICAL | 1 |
| HIGH | 4 |
| MEDIUM | 38 |
| LOW | 6 |

### Issues per check

| Check | Issue count |
| --- | ---: |
| structural | 7 |
| cross-page-leakage | 37 |
| cta-correctness | 5 |

## Check: cross-page-leakage

37 issues.

- **[CRITICAL]** `/sba-loans/pet-care` — Industry term "daycare" (from /child-care/) appears in <title>: "SBA Loan for Pet Boarding, Grooming &amp; Daycare 2026 | My Money Marketplace"
  - _Fix:_ Rewrite <title> to remove "daycare"
- **[HIGH]** `/sba-loans/auto-body` — Industry term "auto repair" (from /auto-repair/) in <h3>: "Growing faster than general auto repair"
  - _Fix:_ Rewrite h3 to remove "auto repair"
- **[HIGH]** `/sba-loans/cpas` — Industry term "book of business" (from /insurance-agencies/) in program-card text: "Right for: rarely used; CPA firm capital is almost entirely intangible (book of business, staff, technology subscription..."
  - _Fix:_ Update programsContext.fits in config
- **[HIGH]** `/sba-loans/pet-care` — Industry term "veterinary" (from /veterinarians/) in <h3>: "Distinct from veterinary medicine"
  - _Fix:_ Rewrite h3 to remove "veterinary"
- **[HIGH]** `/sba-loans/pet-care` — Industry term "daycare" (from /child-care/) in program-card text: "Right for: facility buildouts for boarding and daycare, acquisitions, multi-location expansion...."
  - _Fix:_ Update programsContext.fits in config
- **[MEDIUM]** `/sba-loans/accounting` — Industry term "cpa firm" (from /cpas/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/auto-body` — Industry term "auto repair" (from /auto-repair/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/auto-body` — Industry term "mechanical repair" (from /auto-repair/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/auto-repair` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/auto-repair/texas` — Industry term "restaurant" (from /restaurants/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/beauty-salons` — Industry term "medspa" (from /personal-care/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/beauty-salons` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/child-care` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/chiropractors` — Industry term "dental" (from /dentists/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/chiropractors` — Industry term "physician" (from /physicians/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/chiropractors` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/cpas` — Industry term "book of business" (from /insurance-agencies/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/dentists` — Industry term "restaurant" (from /restaurants/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/dentists` — Industry term "veterinary" (from /veterinarians/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/landscaping` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/personal-care` — Industry term "physician" (from /physicians/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/personal-care` — Industry term "hair salon" (from /beauty-salons/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/pet-care` — Industry term "veterinary" (from /veterinarians/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/pet-care` — Industry term "daycare" (from /child-care/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/pet-care` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/physicians` — Industry term "restaurant" (from /restaurants/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/physicians` — Industry term "dental" (from /dentists/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/physicians` — Industry term "veterinary" (from /veterinarians/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/plumbing-hvac` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/restaurants` — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/specialty-trades` — Industry term "landscaping" (from /landscaping/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/specialty-trades` — Industry term "plumbing" (from /plumbing-hvac/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/specialty-trades` — Industry term "hvac" (from /plumbing-hvac/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/veterinarians` — Industry term "daycare" (from /child-care/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/veterinarians/california` — Industry term "dental" (from /dentists/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/veterinarians/california` — Industry term "auto repair" (from /auto-repair/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording
- **[MEDIUM]** `/sba-loans/veterinarians/california` — Industry term "pet care" (from /pet-care/) appears in body prose (outside links and headings)
  - _Fix:_ Review context — may be legitimate reference or may need rewording

## Check: structural

7 issues.

- **[MEDIUM]** `/calculators` — Low word count: 613 words (<800)
  - _Fix:_ Expand editorial content or evaluate whether page has enough substance
- **[MEDIUM]** `/sba-loans/bad-credit` — Missing non-origination disclosure on SBA page
  - _Fix:_ Add "MMM does not originate SBA loans..." text somewhere on the page
- **[MEDIUM]** `/sba-loans/business-acquisition` — Missing non-origination disclosure on SBA page
  - _Fix:_ Add "MMM does not originate SBA loans..." text somewhere on the page
- **[MEDIUM]** `/sba-loans/franchise` — Missing non-origination disclosure on SBA page
  - _Fix:_ Add "MMM does not originate SBA loans..." text somewhere on the page
- **[MEDIUM]** `/sba-loans/no-collateral` — Missing non-origination disclosure on SBA page
  - _Fix:_ Add "MMM does not originate SBA loans..." text somewhere on the page
- **[MEDIUM]** `/sba-loans/startups` — Missing non-origination disclosure on SBA page
  - _Fix:_ Add "MMM does not originate SBA loans..." text somewhere on the page
- **[LOW]** `/sba-loans` — 4 empty or "#" anchor(s) present (excluding quiz-result placeholder)
  - _Fix:_ Replace with real URLs or remove

## Check: cta-correctness

5 issues.

- **[LOW]** `/sba-loans/bad-credit` — Lendmate URL missing utm_content: https://lendmatecapital.com/?utm_source=mmm&utm_medium=referral&utm_campaign=sba-bad-credit-closing-
  - _Fix:_ Add utm_content for attribution
- **[LOW]** `/sba-loans/business-acquisition` — Lendmate URL missing utm_content: https://lendmatecapital.com/?utm_source=mmm&utm_medium=referral&utm_campaign=sba-business-acquisitio
  - _Fix:_ Add utm_content for attribution
- **[LOW]** `/sba-loans/franchise` — Lendmate URL missing utm_content: https://lendmatecapital.com/?utm_source=mmm&utm_medium=referral&utm_campaign=sba-franchise-closing-c
  - _Fix:_ Add utm_content for attribution
- **[LOW]** `/sba-loans/no-collateral` — Lendmate URL missing utm_content: https://lendmatecapital.com/?utm_source=mmm&utm_medium=referral&utm_campaign=sba-no-collateral-closi
  - _Fix:_ Add utm_content for attribution
- **[LOW]** `/sba-loans/startups` — Lendmate URL missing utm_content: https://lendmatecapital.com/?utm_source=mmm&utm_medium=referral&utm_campaign=sba-startups-closing-ct
  - _Fix:_ Add utm_content for attribution

## Prioritized action list

Top 25 issues to fix first (by severity):

1. **[CRITICAL]** `/sba-loans/pet-care` _(cross-page-leakage)_ — Industry term "daycare" (from /child-care/) appears in <title>: "SBA Loan for Pet Boarding, Grooming &amp; Daycare 2026 | My Money Marketplace"
2. **[HIGH]** `/sba-loans/auto-body` _(cross-page-leakage)_ — Industry term "auto repair" (from /auto-repair/) in <h3>: "Growing faster than general auto repair"
3. **[HIGH]** `/sba-loans/cpas` _(cross-page-leakage)_ — Industry term "book of business" (from /insurance-agencies/) in program-card text: "Right for: rarely used; CPA firm capital is almost entirely intangible (book of business, staff, technology subscription..."
4. **[HIGH]** `/sba-loans/pet-care` _(cross-page-leakage)_ — Industry term "veterinary" (from /veterinarians/) in <h3>: "Distinct from veterinary medicine"
5. **[HIGH]** `/sba-loans/pet-care` _(cross-page-leakage)_ — Industry term "daycare" (from /child-care/) in program-card text: "Right for: facility buildouts for boarding and daycare, acquisitions, multi-location expansion...."
6. **[MEDIUM]** `/calculators` _(structural)_ — Low word count: 613 words (<800)
7. **[MEDIUM]** `/sba-loans/accounting` _(cross-page-leakage)_ — Industry term "cpa firm" (from /cpas/) appears in body prose (outside links and headings)
8. **[MEDIUM]** `/sba-loans/auto-body` _(cross-page-leakage)_ — Industry term "auto repair" (from /auto-repair/) appears in body prose (outside links and headings)
9. **[MEDIUM]** `/sba-loans/auto-body` _(cross-page-leakage)_ — Industry term "mechanical repair" (from /auto-repair/) appears in body prose (outside links and headings)
10. **[MEDIUM]** `/sba-loans/auto-repair` _(cross-page-leakage)_ — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
11. **[MEDIUM]** `/sba-loans/auto-repair/texas` _(cross-page-leakage)_ — Industry term "restaurant" (from /restaurants/) appears in body prose (outside links and headings)
12. **[MEDIUM]** `/sba-loans/bad-credit` _(structural)_ — Missing non-origination disclosure on SBA page
13. **[MEDIUM]** `/sba-loans/beauty-salons` _(cross-page-leakage)_ — Industry term "medspa" (from /personal-care/) appears in body prose (outside links and headings)
14. **[MEDIUM]** `/sba-loans/beauty-salons` _(cross-page-leakage)_ — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
15. **[MEDIUM]** `/sba-loans/business-acquisition` _(structural)_ — Missing non-origination disclosure on SBA page
16. **[MEDIUM]** `/sba-loans/child-care` _(cross-page-leakage)_ — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
17. **[MEDIUM]** `/sba-loans/chiropractors` _(cross-page-leakage)_ — Industry term "dental" (from /dentists/) appears in body prose (outside links and headings)
18. **[MEDIUM]** `/sba-loans/chiropractors` _(cross-page-leakage)_ — Industry term "physician" (from /physicians/) appears in body prose (outside links and headings)
19. **[MEDIUM]** `/sba-loans/chiropractors` _(cross-page-leakage)_ — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
20. **[MEDIUM]** `/sba-loans/cpas` _(cross-page-leakage)_ — Industry term "book of business" (from /insurance-agencies/) appears in body prose (outside links and headings)
21. **[MEDIUM]** `/sba-loans/dentists` _(cross-page-leakage)_ — Industry term "restaurant" (from /restaurants/) appears in body prose (outside links and headings)
22. **[MEDIUM]** `/sba-loans/dentists` _(cross-page-leakage)_ — Industry term "veterinary" (from /veterinarians/) appears in body prose (outside links and headings)
23. **[MEDIUM]** `/sba-loans/franchise` _(structural)_ — Missing non-origination disclosure on SBA page
24. **[MEDIUM]** `/sba-loans/landscaping` _(cross-page-leakage)_ — Industry term "sba franchise directory" (from /franchise/) appears in body prose (outside links and headings)
25. **[MEDIUM]** `/sba-loans/no-collateral` _(structural)_ — Missing non-origination disclosure on SBA page

## Observations

- Issue distribution: structural: 7, cross-page-leakage: 37, cta-correctness: 5
- 25 of 149 pages (16.8%) flagged at least one issue.
- Pages with the most issues:
  - `/sba-loans/pet-care`: 6 issues
  - `/sba-loans/auto-body`: 3 issues
  - `/sba-loans/chiropractors`: 3 issues
  - `/sba-loans/physicians`: 3 issues
  - `/sba-loans/specialty-trades`: 3 issues
  - `/sba-loans/veterinarians/california`: 3 issues
  - `/sba-loans/bad-credit`: 2 issues
  - `/sba-loans/beauty-salons`: 2 issues
  - `/sba-loans/business-acquisition`: 2 issues
  - `/sba-loans/cpas`: 2 issues
