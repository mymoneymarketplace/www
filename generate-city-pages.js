#!/usr/bin/env node
// RETIRED 2026-12-04 -- SEO recovery.
//
// This script used to mass-generate ~212 /business-loans/<city>-<state>/ pages
// from one template plus vendored FAQ text. Those pages were near-duplicate
// location doorway pages and were removed from the site (see
// SEO_RECOVERY_REPORT.md and SEO_URL_INVENTORY.csv). Generation is disabled on
// purpose. The original implementation is in git history (tag
// pre-seo-cleanup-2026-12-04). Do NOT restore it, and do not build any other
// generator that stamps out city or state pages from a shared template.
'use strict';
console.error('generate-city-pages.js is retired: mass location-page generation is disabled. See SEO_CONTENT_STRATEGY.md.');
process.exit(1);
