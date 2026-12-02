# 094 — The campaign page in Hebrew (/campaign/he)

**Status:** trial — on branch `trial/event-signup` with #091, dev server only. Nothing published, nothing written to the live CMS. **The Hebrew wording is a draft and needs a fluent Hebrew reader (Rabbi Horwitz or the office) before it goes live.**
**Date:** 2026-12-02
**Author:** claude-session (Yosef directing)
**Related:** #091 (the campaign page), #084 (two-language flyers), #083 (pop-up), #092 (prefetch)

## Problem

Many of the people the campaign reaches read Hebrew first, and the Israeli donors are the ones who want ILS receipts. The rest of the site is English, apart from the two-language flyers (#084). The campaign page needed a Hebrew version that works as well as the English one without putting the rest of the site at risk.

## Decision

**A second address for the same page: `/campaign/he`.** The page moved into `src/components/CampaignView.astro`, which takes `lang="en" | "he"`. Both `src/pages/campaign.astro` and `src/pages/campaign/he.astro` are thin wrappers: they read the `CampaignPage` row, send visitors to /donate while `isLive` is off, and render the view. So a design change is made once and shows in both languages, and the Hebrew page can't go public before the English one.

- **Right to left on this page only.** `<main>` (and the floating Donate pill) carry `lang="he" dir="rtl"`; `<html>`, the menu, the footer and the pop-up stay English and left to right. `Layout.astro` is unchanged. Layout rules use logical sides (`margin-inline-start`, `inset-inline-end`), the reveal slides are mirrored, and the opening's green light is mirrored so it sits behind the logo on the right. The photo loop keeps `dir="ltr"` (it only has pictures, and its slide assumes left to right). Hebrew isn't letter-spaced. Phone numbers and the email keep `dir="ltr"`.
- **The Hebrew logo** (תורה יחדיו, `public/campaign/torah-yachdav.webp`, transparent, 1400×927) comes from page 2 of the "Website Banner 2027" Canva design, exported from a throwaway copy (DAHckxrYphw, can be deleted). The shimmer's mask now follows whichever logo is showing (`--cp-logo`).
- **Wording lives in code first,** in `src/lib/campaign-he.ts`: `CAMPAIGN_HE` (content) and `CAMPAIGN_UI` (labels and buttons, both languages). No new CMS fields were made. If the office later wants to edit the Hebrew, a field named like an English one plus `He` (`heroIntroHe`, `dinnerTextHe`, `ambassadorStepsHe` one per line, `pillar1TextHe`…) wins over the built-in Hebrew without code. Links, dates, times, numbers, amounts, photos, the video and the Campaign Pillars' names are shared with the English page.
- **The switch.** A small "עברית" / "English" button sits level with the dates chip, on the far side. It opens the other page **at the section being read**: the page's sections have ids (`top`, `together`, `numbers`, `dinner`, `ambassador`, `give`, `thanks`), the click adds the current one as `#…`, and the page jumps there again once it has fully loaded (the browser's own jump lands short while the page is still streaming). Nobody is moved to the other language automatically. Once that switch has scrolled out of sight, a floating copy appears in the bottom corner opposite the floating Donate button, so the other language is one tap away anywhere on the page.
- **The dinner flyer** starts on its Hebrew side on the Hebrew page.
- **The home page's campaign strip alternates languages:** "Join our campaign · Donate now!" (to `/campaign`), then "הצטרפו לקמפיין · תרמו עכשיו!" (to `/campaign/he`), and so on. Each copy is its own link; the moving links are for mouse and touch, and two still links (one per language) serve keyboards and screen readers. The Hebrew wording is built in, or `bannerTextHe`.
- **Links into it.** A campaign or dinner flyer whose title is in Hebrew only now opens `/campaign/he` from the pop-up (`ownPageFor` in `src/lib/popup.ts`). The menu's Campaign link stays `/campaign` and is highlighted on both pages, and a campaign pop-up doesn't cover either page.

### Alternatives considered

- **One address that flips in place.** A shared link would always open in English, the page would carry both languages, and rearranging the page right to left while someone reads is where layouts break. The flyers still flip in place, because there it's just two pictures.
- **Hebrew touches on the English page only** (Hebrew tag line, receipt notes). Cheaper, but it doesn't feel like a page made for Hebrew readers.
- **Making `<html>` right to left.** It would mirror the English menu and footer too. Left for a later all-Hebrew site, if ever.
- **Hebrew CMS fields now.** Doubles the office's form before anyone has asked to edit the Hebrew. The `…He` fields can be added later without code.

### Limits

- When the office changes English wording in the row, the Hebrew doesn't follow; it needs the matching `…He` field (or a code change).
- Wix's SEO tags aren't told about the two languages (no `hreflang` alternates), since the `seo-tags` slot belongs to Wix's own tags on static pages.

## Implementation Results

Built 2026-12-02, not committed. Checked on the dev server:
- `/campaign/he` at 1440 and phone (375) widths: every section right to left, no sideways scroll on phones, the Hebrew logo with its shimmer, the dinner flyer opening in Hebrew, the "Other" amount, the receipt tabs and hints in Hebrew.
- The switch both ways, landing on `#give` and `#ambassador` at the section's top.
- `/campaign` unchanged apart from the "עברית" switch.
- Type check: only the existing `index.astro` error.

## Addendum — published privately (2026-12-02)

Renumbered from #093: `main` had already used #093 (parallel CMS requests) when this branch was merged into it.

Yosef asked to publish the campaign privately and keep it from the public until he says. The live site's build has `isLive` off (it defaults to on only on the dev server, and the `CampaignPage` row isn't in the live CMS), so `/campaign` and `/campaign/he` still send visitors to /donate, and the menu link and home strip stay hidden. `campaignVisibleFor` in `src/lib/campaign.ts` also lets through anyone holding the site's private preview cookie, set by opening any page with `?preview=<SK_PREVIEW_KEY>`: the same key and cookie as the Summer Kollel's coworker link (#090), so one link shows both. Those responses are marked private and noindex by the middleware. To go public: switch `isLive` on in the CMS row (or set the default) and publish.

## Addendum — sitemap (2026-12-02)

`/sitemap-index.xml` (#087) now reads page files in subfolders too, so `/campaign/he` is listed (pages made from a template, like `events/[slug]`, still aren't). Both campaign pages are listed only while the campaign is public (`isLive` in the `CampaignPage` row), checked on each request, so switching the campaign on in the CMS adds them without a code change. Before this, `/campaign` was listed even while hidden (it redirected to /donate) and `/campaign/he` never was.
