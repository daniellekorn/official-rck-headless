# 102 — Lighter menu logo and campaign images

**Status:** released 2026-12-14 (Yosef: "Yes, release")
**Date:** 2026-12-14
**Author:** claude-session (Yosef directing)
**Related:** [#091](091-campaign-page.md) / [#094](094-campaign-page-hebrew.md) (campaign page), [#093](093-parallel-cms-and-light-logos.md) and [#095](095-private-pages-speed.md) (earlier speed work, which left the campaign dinner flyers for later)

## Problem

Yosef found the campaign page slow to open. Measured on the live site in Chromium (cache off, 10 Mbit/s):

- **The server is not the cause.** /campaign takes about 0.8–1.0 s on the server, the same as other pages, and makes one CMS call (the CampaignPage row) besides the shared site data.
- **The browser downloads too much.** /campaign pulled 1.8 MB on a computer and 1.1 MB on a phone, against 0.5–0.75 MB for Team or Donate. The main picture finished 2.5–3.8 s after the click.
- **The menu logo `logo-horizontal-dark.png` is 3208 px wide and 168 KB, shown at 174 px wide**, on every page. On /campaign and /donate it was the last big thing to load.
- **The campaign title logos** (`torah-together.webp`, `torah-yachdav.webp`) are 1400 px and ~185 KB, shown at 525 px.
- **The dinner flyers** (`dinner-en.jpg`, `dinner-he.jpg`) are 1400 × 1980 and ~350 KB each, shown at 543 px. They are lazy, but on a computer the page is short enough that both load straight away.

## Decision

Same look, smaller files:

- **New `public/logo-horizontal-dark.webp`** (600 px, 20 KB, about 3× display), used by `Nav.astro`. The PNG stays in `public/` for anything outside the site that links to it.
- **Title logos resized in place** to 1050 px (2× display): 114 KB and 121 KB. Same names; the `width`/`height` in `campaign-he.ts` updated to match.
- **Dinner flyers resized in place** to 1100 × 1556 (2× display), JPEG quality 84: 214 KB and 207 KB. Same names, because `campaign.ts` and the CMS row point at them.

Saving: about 150 KB on every page (the menu logo); on /campaign about 500 KB on a computer and 220 KB on a phone.

### Not changed

- The YouTube thumbnail (`maxresdefault`, 106 KB) stays: the smaller YouTube sizes would look soft on sharp screens.
- The hidden side of the flyer flip card still loads with the shown side.

## Verification

Screenshots of the live page and the test copy at 1366 px and 390 px look the same (top of the page and the dinner flyer). Every image loads. Type check: only the existing `index.astro` error.
