# 100 — Campaign Give section: the ambassadors' ways to give, for donors

**Status:** released 2026-12-14 (Yosef: "commit, build and publish"). Donations are open: `donateUrl` is CauseMatch and `donationsOpen` defaults to on.
**Date:** 2026-12-14
**Author:** claude-session (Yosef directing)
**Related:** [#091](091-campaign-page.md) (campaign page; this replaces its amount card), [#094](094-campaign-page-hebrew.md) (Hebrew page), [#099](099-ambassador-guide-page.md) (ambassadors' guide, "How people give")

## Problem

Yosef: the campaign page's donation section should mirror "How people give" in the ambassadors' guide, but set and worded for people donating now. The old Give card (receipt tabs, amount chips, "You give ₪360 → RCK receives ₪720", "Donate now", a bank fold-out) only covered Israel, the US and the UK, and didn't match what ambassadors tell donors.

## Decision

- **Same shape as the guide:** on the Give section's green, one drop-down per way to give; any or all can be open.
  1. **Israel and the US** (`$ ₪`) (closed at first since 2026-12-14; see the last addendum): "Click Donate now and choose your currency", USD with a US tax-deductible receipt, ILS with an Israeli section 46 receipt, a gold **Donate now** button to `donateUrl` (new tab), and the guide's ID-number note, spoken to the donor ("No teudat zehut? Switch the currency to USD").
  2. A note between the first and the rest: "Giving in pounds, Canadian dollars or by bank transfer?" The campaign page takes only dollars and shekels; if an ambassador asked you to give, write their name in the note so the gift counts toward their goal.
  3. **UK** (`£`): Achisomoch, `donateUrlUK` (falls back to the guide's link).
  4. **Canada** (`CA$`): Israel Gives (new on the campaign page; the guide's link).
  5. **Bank transfer:** `bankDetails`, with a Copy button.
- **Donor wording, not ambassador wording:** the guide says "send the Achisomoch link"; the page says "give through Achisomoch" with a link to click. Only the bank details keep a Copy button.
- **Wording in code** (`CAMPAIGN_UI.give` in `src/lib/campaign-he.ts`, English and Hebrew), like the rest of the page's labels (#094). Links come from the `CampaignPage` row where it has them; the Canada link is shared with the guide (`GIVING_LINKS` in `src/lib/ambassador-guide.ts`).
- **Kept:** "Every gift doubled" over the drop-downs (when `matchRatio` > 1), the heading, text and contact line on the left, the "Coming Soon!" note and the `donationsOpen` switch, the floating Donate button.
- **Gone:** the receipt tabs, amount chips, "Other" box, the You give / RCK receives count and its script. `donateAmounts` is no longer read; the field can stay in the CMS unused.

## Alternatives considered

- **Keep the amount card and add Canada and the bank as extra tabs.** Closer to the old page, but it wouldn't match what ambassadors tell donors, which is what was asked.
- **Copy buttons on every link, as in the guide.** Ambassadors copy links to send; donors click them.

## Open

- ~~`donateUrl` is still RCK's IsraelGives page.~~ Done: see the addendum.

## Verification

- `/campaign` and `/campaign/he` at 1280 wide, controls shown by hand: drop-downs open and close, Donate now goes to `donateUrl`, UK and Canada links right, Hebrew right to left, bank Copy says "Copied!" / "הועתק!" and copies the three lines. `astro check` clean for these files.

## Addendum — Donate now goes to CauseMatch; donations on (2026-12-14)

Yosef: "Donate now" under shekels and dollars went to the wrong place, not "our CauseMatch page". The `donateUrl` default is now the CauseMatch campaign page, `https://causematch.com/rck2026` (the address already in the bot's facts and #099), in place of RCK's IsraelGives page. Israel Gives stays as the Canada option. Yosef also asked to turn donations on: `donationsOpen` defaults to on, so the drop-downs, "Every gift doubled" and the floating Donate button show. Both changes are local until released.

Yosef liked the guide's green better: the Give section's background is now the guide's "How people give" gradient (#5e9c3a → #4c8634 → #3d702d with a pale highlight top corner) in place of the dark forest-to-deep one.

Checked: on `/campaign` and `/campaign/he` Donate now → causematch.com/rck2026, UK → Achisomoch, Canada → Israel Gives. The ambassadors' guide doesn't use `donateUrl`: its Israel/US option has no link (ambassadors send their own CauseMatch page), UK → `donateUrlUK` / Achisomoch, Canada → Israel Gives. Nothing to change there.

## Addendum — all drop-downs closed at first (2026-12-14)

Yosef: don't have Israel and the US open when the visitor arrives. All four drop-downs now start closed. (Also fixed: the bank Copy button shared the class `cpg-copy` with the left-hand text column, so the column got the button's outline and its pale hover box; the button is now `cpg-copy-btn`.)

## Addendum: donate links labelled "website" (2026-12-22)

CauseMatch lists a link's `utm_` values in its donation export. The site's two CauseMatch donate buttons now carry `utm_source=website`, `utm_campaign=rck2026` and `utm_medium` = `campaign_page` or `popup` (`src/lib/donate-link.ts`). A link that already has a `utm_source` is left alone. The "Share the video" messages keep the plain link, since those gifts come from a friend's message, and the ambassadors' links are untouched.

## Addendum: "leaves" label (2026-12-23)

`utm_medium` can also be `leaves`, for the falling leaves (#105).
