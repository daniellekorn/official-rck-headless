# 104 — Home page asks for the campaign with everything else

**Status:** released 2026-12-22 (Yosef: "ok, release it")
**Date:** 2026-12-22
**Author:** claude-session (Yosef directing)
**Related:** [#093](093-parallel-cms-and-light-logos.md) (CMS requests run together), [#091](091-campaign-page.md) (campaign strip on the home page), [#029](029-hero-media-sequence.md) (header videos), [#102](102-campaign-images-speed.md) (lighter images)

## Problem

Yosef asked whether any page could be faster, without losing any quality in how the site looks or behaves. The home page was the slowest of 12 measured. Its campaign strip read the CampaignPage row only after the page's four other CMS requests had finished, one more round trip on every visit.

## Decision

`getCampaignPage()` joins the `Promise.all` in `src/pages/index.astro`. Nothing visible changes.

### Tried and rejected

- **Holding back the second header video** until the first can play through. Compared on the live page with only that script swapped: at 10 Mbit/s the page was no faster, and at 1.6 Mbit/s the first video started about half a second sooner at best, part of it from the test method. The fades were smooth either way. Not worth changing a sequence that works.

### Left alone (Yosef, 2026-12-22)

- The dinner flyers stay as resized in #102, and the Community aerial photo stays at its current size: no further recompression.

## Verification

Home page server time on the dev server, old and new code in alternating blocks, 15 loads each: median 0.89 s → 0.67 s. The page's visible text and images are the same as with the old code. Type check: only the existing `index.astro` error.
