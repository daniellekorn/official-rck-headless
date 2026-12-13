# 101 — The campaign switches itself off on January 1

**Status:** released 2026-12-14 (Yosef: "Yes, publish")
**Date:** 2026-12-14
**Author:** claude-session (Yosef directing)
**Related:** [#091](091-campaign-page.md) (campaign page, `isLive`), [#094](094-campaign-page-hebrew.md) (Hebrew page), [#099](099-ambassador-guide-page.md) (ambassadors' guide and RCK Bot), [#100](100-campaign-give-ways-to-give.md) (donations open)

## Problem

Yosef asked what happens to the campaign pages after the campaign. Nothing did: there was no end date, so after the campaign closes (midnight at the end of Tuesday 29 December) the page would have kept saying the campaign is on and taking donations, and the ambassadors' guide (and, once switched on, its paid bot) would have stayed open, until someone remembered to untick `isLive` and change `AMBASSADOR_CODE`. He wants it automatic, on January 1.

## Decision

- **New field `campaignEnd`** (`YYYY-MM-DD`, default `2027-01-01`). From midnight that day, Israel time, `getCampaignPage()` returns `isLive: false`. Because everything that shows the campaign reads `isLive` through that one function, the end reaches all of it with no other change: `/campaign` and `/campaign/he` go to /donate (302), the menu's Campaign link, the home strip, the pop-up's campaign link and the sitemap entries go.
- **The ambassadors' guide closes with the campaign.** `/ambassadors` and `/ambassadors/he` now check `campaignVisibleFor` like the campaign pages and send visitors to /donate. This also applies when `isLive` is unticked by hand, which before left the guide open. The bot's API answers anyone with access with a short "the campaign is over" message (English or Hebrew) instead of calling Claude, so it costs nothing after the end.
- **The private preview link still opens everything** (`?preview=<SK_PREVIEW_KEY>`), so the office can look at the pages after the end and prepare next year's.
- **Nothing is deleted.** Next year: new dates (including a new `campaignEnd`) and content, and the pages come back.
- **To run longer:** put a later date in a `CampaignPage` row's `campaignEnd` (a row value wins over the default). An empty value falls back to the default, not to "never".

## Alternatives considered

- **End on the last campaign day (30 December).** Yosef chose January 1, which leaves a couple of days for late gifts and stragglers.
- **A "thank you, we reached X" page after the end** in place of the redirect. Nicer, but needs wording and the final numbers; can come later.

## Verification

- The date check against fixed times: 23:59 on 31 December Israel time → still on; 00:00 on 1 January → over; an empty or malformed date → never over.
- On the dev server with the end date set to today for a moment: all four pages → /donate, the menu link gone; the bot API refused (no code). Set back to 2027-01-01: all four pages 200 again, menu link back.
