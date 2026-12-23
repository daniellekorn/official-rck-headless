# 105 — Falling leaves for the campaign

**Status:** released 2026-12-23 (Yosef: "Commit and publish"); switches itself off after Wednesday, December 30, 2026
**Date:** 2026-12-23
**Author:** claude-session (Yosef directing)
**Related:** [#091](091-campaign-page.md) (campaign page and home strip), [#083](083-site-promo-popup.md) (pop-up button), [#090](090-summer-kollel-page.md) (Summer Kollel), [#100](100-campaign-give-ways-to-give.md) (donate link labels)

## Problem

Yosef: anyone arriving on the site should clearly see that the campaign is on, through Wednesday night.

## Decision

- **Leaves** (`src/components/CampaignLeaves.astro`) blow across the header, shimmering, some carrying words ("RCK Campaign", "Donate now", "Together", "Torah", "תורה"…). On the home page they vanish behind the moving green strip. A leaf with words opens the CauseMatch page in a new tab (`utm_medium=leaves`).
- **Where:** the home page, every page using `PageHeader` (fewer and smaller there), and Summer Kollel, whose leaves open `causematch.com/rck2026/rabbi-stohl-summer-kollel`. Not on the campaign or ambassadors pages, nor `/drafts`.
- **When:** from release until `CAMPAIGN_CLOSES` in `src/lib/campaign-days.ts` (midnight at the end of Dec 30), and only while the campaign is live in the CMS. On the dev server `?day=2026-12-31&time=00:00` previews a date.
- **Colours:** five greens and a few yellows. Yosef ruled out red, then orange.
- **Home strip:** while the campaign runs it says "Our campaign: December 27–29 · Donate now!" in English and Hebrew, instead of `bannerText`. The dates are `campaignDates`, as on the campaign page. (The first release said "through Wednesday, December 30"; Yosef corrected it the same day: the campaign is three days, 27–29.)
- **Minimized video button:** green with the CauseMatch flame, like the menu's Campaign button.

## Details that matter

- The words are drawn into the pictures (`scripts/campaign-leaves.py`), following the leaf's curve; live text over a leaf looked stuck on.
- Phones: only dark leaves carry words in the low headers, since yellow ones drowned the white text. The others are not downloaded.
- The header's text block lets clicks through to the leaves; its links and buttons still take their own.
- Hidden under reduced motion, paused when off screen.
- `campaignFor(locals)` shares one CampaignPage request between the menu and the header. Summer Kollel starts it before its other requests.
- `main` now clips sideways overflow (Youth has its own wrapper): elements waiting to slide in made Community, Youth and Summer Kollel wider than a phone screen. This predates the leaves.

## Verification

Dev server, median page time with leaves on / off: home 0.93 / 0.92 s, Learn 1.12 / 1.24 s, Summer Kollel 1.02 / 1.05 s. Leaf pictures: under 200 KB in all. Not tested on a real phone.
