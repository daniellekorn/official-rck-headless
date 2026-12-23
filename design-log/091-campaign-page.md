# 091 — Campaign page ("Torah Together")

**Status:** public since 2026-12-03; after the dinner, see the addendum of 2026-12-23. Donating: `donateUrl` is now the CauseMatch campaign page and `donationsOpen` defaults to on (#100, released 2026-12-14). The Give card's receipt tabs, amount chips and You give / RCK receives count were replaced by drop-downs per way to give (#100, 2026-12-14).
**Date:** 2026-12-02
**Author:** claude-session (Yosef directing)
**Related:** #090 (Summer Kollel page, the model for this one), #089 (on-site sign-up), #083 (pop-up, campaign mode), #042 (Nedarim Plus donate page)

## Background

The yearly campaign runs on CauseMatch, with a gala dinner, ambassadors who fundraise, and flyers and videos spread across WhatsApp. An earlier session weighed the options: link straight to CauseMatch, embed it, or build our own page. It recommended a page of our own that sends donations onward (CauseMatch keeps live progress and payment). Yosef chose a separate page, built like the Summer Kollel page: several sections, the campaign banner, sign-up forms, the same scroll movement, in the campaign's green.

Sources: the Canva website and mobile banners ("Torah Together", 2027), the 28th Gala Dinner invitation (English and Hebrew), last year's "Donate now" and "Become an ambassador" flyers (wording only, not their purple), the dinner's Google Form, last year's dinner photos (photographer's Drive folder), Yosef's campaign photo folder, and the old campaign video on /community.

## Design

- **`/campaign`** (`src/pages/campaign.astro`), with the site's Nav, Footer and fonts, in a green and gold sampled from the banners (`#99c564` spring, `#30683b` forest, `#1d4527` deep, gold `#d9b25c`/`#f3d98f`). Sections:
  1. **Opening:** the Canva banner (wide on computers, square on phones) on moving planes: a faded beis medrash photo, a green and gold light, and drifting leaves. The flyers' white language button turns the banner to Hebrew. Below it, three ways to take part: the dinner, ambassadors, and Donate (gold; first on phones).
  2. **Together (the signature, the only pinned section):** "Torah *Learning / Growing / Building* Together". Scrolling grows a vine with a leaf for each word, and each third brings its word, its line and its photo.
  3. **Numbers:** 28 years, 20 kollel families, 90+ shiurim, 1,000 hours, 7 minyanim, counting up. From last year's donate flyer.
  4. **The dinner:** date, hall (links to Maps), reception and seated times, the singer, Register, WhatsApp, and the invitation flipping English/Hebrew. Then a loop of last year's dinner photos.
  5. **Ambassadors:** "Join the team", with "Learning together. Growing together. Building together.", the "We make it easy" list from last year's flyer, and Join the team.
  6. **A loop of community photos.**
  7. **Give, the special button:** amount chips. "You give ₪360 → RCK receives ₪720" counts up when an amount is picked (when `matchRatio` > 1). "Donate ₪360" goes to `donateUrl`; for our /donate it carries `?amount=`. Bank transfer details fold out.
  8. **The video** (YouTube, loads on tap) with a centre-out wipe.
  9. **Thank you to our Campaign Pillars**, from the banner's list.
  10. **Close:** "Torah Together" on night green, with the three buttons again.

  A floating gold **Donate** pill shows from the end of the opening, except while the Give section is on screen.
- **Movement** reuses #090's vocabulary: `data-depth` planes on scroll, `data-cp-word` words that arrive once, a wipe, CSS photo loops that run only near the screen, and the site's `data-reveal`. Reduced motion turns them off. Unlike Summer Kollel, the page leads with Donate in the first screen, because on match day people come from WhatsApp to give.
- **Content:** one `CampaignPage` row (schema in `CONTRIBUTING.md`), **merged over defaults in `src/lib/campaign.ts`**. Every field is optional, so the office only fills in what changes each year. This differs from `SummerKollelPage`, which redirects when its row is missing. Here the page runs on the defaults until the row exists.
- **Switch:** `isLive`. Off, or no row on the live site, means `/campaign` redirects to /donate and the menu link is hidden. The default is on only for the dev server (`import.meta.env.DEV`), so releasing the code shows nothing until the office switches it on.
- **Home page strip:** `CampaignBanner.astro`, a green strip with gold leaves under the home hero, running "Join our campaign · Donate now!" (`bannerText`) in a loop like the Summer Kollel strip (#090), linking to /campaign. It shows while `isLive` and `bannerOnHome` isn't off, above the Summer Kollel strip when both are on.
- **Menu:** a green "Campaign" link with a leaf, beside Donate on computers and above Donate in the phone menu, while `isLive`. The priority-collapse menu (#048) absorbs the width.
- **Forms:** two `SignupForms` rows (#089), opened in the layer: `gala-dinner` (`#dinner-signup`) and `campaign-ambassador` (`#join`).
  - The dinner form is the Google Form "28th Gala Dinner": email, name, phone, how many (1–6). The "Sorry, can't make it" answer is dropped, as with sourdough (#089), since someone not coming doesn't register.
  - The ambassador form asks name, phone, email, a goal (₪1,000–₪10,000 or "Not sure yet") and notes.
  - Setting `ambassadorUrl` sends the button to an outside sign-up (e.g. CauseMatch's) instead.
- **No live CMS writes during the trial.** Until their rows are made in Wix, both forms exist in code (`DEV_CAMPAIGN_FORMS`) and only on the dev server: `getSignupFormBySlug` falls back to them in DEV. `/api/signup` saves sign-ups to forms whose id starts `dev-` in `.signups-dev.jsonl` (gitignored), never to `EventSignups` and never by email. On the live site those forms don't exist.
- **Assets** in `public/campaign/`: the banners and invitation exported from Canva (JPG), and 27 photos at 1800px with 900px `-m` copies (about 9 MB in all).

## Q&A

- **Q:** Why are the defaults in code, when the rule is "content in the CMS"?
  **A:** Yosef asked that nothing be published or seen while it's a trial, and creating the collection and rows would write to the live site. The defaults are also a safety net: the office only fills in what changes. Once the row exists, the CMS wins field by field.
- **Q:** Why "28 years" and not `yearsOfDevotion()` (#058)?
  **A:** The site's count turns over in November and gives 29 now, but the dinner is billed as the "28th Year Gala Dinner". The campaign copy follows the flyers. **Decided (Yosef, 2026-12-02): 28 years** on the campaign page. `yearsOfDevotion()` elsewhere on the site is unchanged.
- **Q:** Is the match really ×2?
  **A:** **Decided (Yosef, 2026-12-02): yes, ×2.** `matchRatio` defaults to 2.
- **Q:** Ambassador sign-up: our form or CauseMatch's?
  **A:** Our form by default (the office keeps a list and can follow up). `ambassadorUrl` switches it to CauseMatch's without code.

## Going live (checklist, not done)

1. Create `CampaignPage` (read ANYONE, write ADMIN), one row, with `isLive` on, `campaignDates` and `donateUrl` (CauseMatch). `matchRatio` (2) and the 28 years are already the defaults.
2. Create the two `SignupForms` rows from `DEV_CAMPAIGN_FORMS` (`gala-dinner`, `campaign-ambassador`), with `isOpen` on.
3. Optionally, a `PopupCampaigns` row (#083) pointing at `/campaign`.
4. Release.

## Addendum — second round: fewer sections, outside sign-ups (2026-12-02)

Yosef: "There are too many sections - can we cut them down." What changed:

- **No big header.** Its background photo was briefly used as the Summer Kollel header, then put back (Yosef: "change summer kollel hero back to previous picture"); #090 is unchanged. The page opens with the title "Torah Together" (gold "Together"), the three-"together" line, the intro and three plain buttons (Donate, Come to the dinner, Become an ambassador), **with the campaign video beside them**. The video comes first because Yosef wanted it early; it has no title ("What your support builds" was dropped). No arrows on buttons ("Arrows are always AI looking"). The Canva banner images are no longer used on the page.
- **Together** is no longer pinned (it was too tall, left a gap and caught the scroll): three cards, photo + "Learning/Growing/Building Together" + a line.
- **Numbers** reuse the home page's `ImpactStats` band, recoloured green, so they count up on first scroll and replay on hover, as on the home page.
- **Dinner:** no "Join us" kicker, no WhatsApp button, Yosef's wording for the text. **Register goes to the Google Form** already sent out (`dinnerSignupUrl`), so there's one list this year.
- **Ambassadors:** "Become an ambassador", one photo and one column (paragraph, a "We make it easy" card, the note without its side rule). "Become ambassador now" goes to **CauseMatch** (`ambassadorUrl`, `https://causematch.com/rck2026-signup`).
- **Removed:** the community photo loop (Summer Kollel's), the closing section, the pinned vine.
- **Give** is titled "Double your impact" (was "Just want to give?"). `donateUrl` will be the CauseMatch campaign page (link to come); until then it falls back to /donate with the amount.
- **Campaign Pillars** now looks like the Canva banner page: spring-green gradient, the gold leaf corners and the title lettering cut from the Canva export (`corner-tr.png`, `corner-bl.png`, `pillars-title.png`), families in two columns.
- **Menu:** the Campaign link carries the CauseMatch flame (`/campaign/causematch-icon.png`) instead of a leaf.
- **Forms:** the two `SignupForms` rows and the dev-only fallback (`DEV_CAMPAIGN_FORMS`, `.signups-dev.jsonl`) are gone; the page uses no #089 form. CMS fields `dinnerSignupSlug`, `ambassadorSignupSlug`, `bannerImage*` and `videoTagline` were dropped; `dinnerSignupUrl` added (CONTRIBUTING updated).

**Third round (same day):**
- The title is the **Torah Together logo** from the Canva banner (`public/campaign/torah-together.webp`, 1400 wide, transparent). It existed only inside the banner, so a one-page copy of "Website Banner 2027" was made in Canva ("Torah Together logo (for website, can delete)"), reduced to the logo, and exported with a transparent background; the original banner is untouched.
- The **video** stands out: a gold edge with a white mat, a deep shadow, a deep shadow that follows its rounded shape (a forest-green panel offset behind it and a dark glow were dropped: Yosef didn't like them; the wipe's open clip-path is wide enough not to cut the shadow square); a larger play button with a halo. The corner leaves in the opening are gone.
- **Buttons** follow /summer-kollel: flat gold (`#ecc462`), square corners, a thin outline for the second ones, no gloss. Same for Register, Become ambassador now, Donate now and the floating Donate.
- "Building Together" reads: "Building the Torah community of Ra'anana. One family at a time. We're doing this together."
- **Numbers:** small counts (7 minyanim) now run at ~70 ms a step instead of stretching over 1.5 s, so they move like the others. This is in `ImpactStats`, so the home page band gets it too.
- "Last year's dinner" label removed (the photos stay).
- **Ambassadors:** no white box; "We make it easy" is a plain heading over a two-column list. The photo is the grandfather learning with children (`grandpa-kids`).
- **Campaign Pillars** back to the first version's look (light background, gold sprig, text title) (the "With gratitude" line was later removed), names centred in three columns between two gold rules. The Canva corner/title images are no longer used.
- **Home strip:** no white leaf between repeats. While the campaign strip shows, the Summer Kollel strip is hidden on the home page (Yosef: "Campaign should take precedence for now"); the Learn page's Summer Kollel strip is unaffected.

- **Video tag:** a small dark-green tag on the video's cover reads "Last year's campaign video" (`videoNote`, new field). It disappears once the video plays. It belongs to the built-in video only: when the CMS row gets a different `videoId` and no `videoNote`, no tag shows, so a new video never carries last year's label.

- **Dates:** the campaign runs December 27–29 (Yosef). `campaignDates` defaults to "48 hours · December 27–29", shown as a green chip above the logo and a gold chip above "Double your impact".

- **Header background:** the banner's green (spring green top left to forest bottom right) with a pale glow behind the logo and soft light bubbles, drawn in CSS (no image); the small bright bubbles drift slowly (off for reduced motion). Text and the outline buttons there are white.

**Fourth round (2026-12-02):**
- **Receipts (Rabbi Horwitz's instructions):** the Give card opens with "Tax receipt for: Israel ₪ / USA $ / UK £". Israel and USA both go to `donateUrl` (CauseMatch), with a line under the button saying to choose ILS or USD there; the amounts show ₪ or $. UK goes to `donateUrlUK` (Achisomoch, new tab) with £. Until `donateUrl` is set, Israel and USA fall back to our /donate, which takes shekels only, so the CauseMatch link must be in before going live. The ×2 match is shown for all three. **Decided (Yosef, 2026-12-02): UK gifts through Achisomoch count toward the match, so ×2 stays for the UK.**
- **Contact line** under "Double your impact": Rabbi Dovid Horwitz, phone and email (`contactName`, `contactPhone`, `contactEmail`). The bank line reads "Prefer to give offline by bank transfer?".
- **Tag lines** ("Learning / Growing / Building Together"): bold white with "Together" in the banner's gold, a soft dark shadow, no box (a boxed version was tried and dropped). One line with gold dots when the column has room, otherwise stacked.
- **Intro:** "Since 1998, we've been growing together. Come to the dinner, join the team of ambassadors, or give, and be part of what we build next."
- **Top buttons follow the calendar** (superseded: see the addendum "Top buttons: dinner form, then stays") (Israel time, `dinnerDay` / `campaignStart`): until the dinner, "Attend dinner" (gold) · Become an ambassador · Donate; after it, Become an ambassador (gold) · Donate; from December 27, Donate (gold) · Become an ambassador. All on one line when there's room, otherwise all stacked at one width, never two and one. `?day=YYYY-MM-DD` previews a day on the dev server only.

- **The logo shimmers.** A slow, faint band of light (1.8s) sweeps across the Torah Together logo right away when it comes into view or the page scrolls past it (at most every 4 seconds), and whenever the mouse moves over it. It's cut to the logo's own shape (a CSS mask of the same image), so the light never spills onto the green. Off for visitors who turn motion down.

- **"Other" amount on the donate card.** After the amount chips, an "Other" chip opens a box for any amount; the You give / RCK receives sums and the Donate link follow what's typed, and Enter goes to donate.

- **Dinner flyer flip fixed.** Its wrapper was missing the flip-card markers (`data-bilingual`, `data-flyer-id`, `data-view`, #084), so the button did nothing and showed both "עברית" and "English". It now flips and names only the other language.

- **Hebrew version built (#094).** The page now lives in `src/components/CampaignView.astro`; `src/pages/campaign.astro` and `src/pages/campaign/he.astro` render it in English and Hebrew. Earlier mentions of `src/pages/campaign.astro` as the page itself now mean that component. The Hebrew page is no longer on hold.

- **Donate section restyled (it read as a generic app widget).** No card: the controls sit on the green, start-aligned. "Every gift doubled" in gold as the headline instead of a ×2 badge; square-cornered amount chips (chosen = gold); "[You give] ₪360 → [RCK receives] ₪720" on one line with gold label strips, as the flyer sets "RECEPTION 19:15" (stacked, without the arrow, when narrow); the receipt choice as plain words, the chosen one underlined in gold, placed first (under the headline) because it decides the currency and where Donate goes. "Other" turns into the amount box in its own place in the row, and the receipt note keeps two lines' room, so neither moves the section or the text beside it.

**Going live, revised:** (1) create `CampaignPage` with `isLive` on and `donateUrl` (CauseMatch); the dates are already in the defaults; (2) optionally a `PopupCampaigns` row (#083); (3) release. No `SignupForms` rows are needed.

Checked on the dev server at 1440 and 375 widths: every section renders, the numbers count, the Register / ambassador links point out in new tabs, no sideways scroll on phones. Type check: only the existing `index.astro` error.

## Addendum — collection created, empty (2026-12-02)

> **Note (2026-12-19):** it now has one row; see the last addendum.

`CampaignPage` now exists in the live CMS, in the **Special Pages** folder, with no rows. Fields: every English field in `CampaignPage` (`src/lib/campaign.ts`) with its type (`pillars`, `stats`, `dinnerPhotos`, `ambassadorSteps` as Array; `matchRatio` Number; `isLive`, `bannerOnHome` Boolean; the rest Text), plus `title` ("Internal name") as the display field, as on `SummerKollelPage`. Permissions: read ANYONE, write ADMIN. The `…He` fields were left out; add one when a Hebrew line needs changing. With no row, `getCampaignPage()` falls back to the defaults, so `isLive` stays off in production. Going-live step (1) is now: **add the row** with `isLive` on and `donateUrl`.

## Implementation Results

Built 2026-12-02, not committed. Checked on the dev server at 1440, 1280, 1536 and phone (375) widths:
- the planes, the banner flip to Hebrew, and the pinned vine section through all three words;
- the numbers counting up, the dinner flyer flip and the photo loops;
- the amount chips and the doubling count, and the floating pill;
- the dinner sign-up end to end (saved to `.signups-dev.jsonl`), and the ambassador layer opening from `#join`.

Type check: no new errors (the one existing error is in `index.astro`).

## Addendum — donation links from Rabbi Horwitz (2026-12-02)

Israel (₪) and US ($) donors now go to RCK's IsraelGives page (`donateUrl` default, `https://secured.israelgives.org/give/makedonation?MakeDonation=1&AmutaGovId=580340693`), which takes ₪, $, £ and € and gives Israeli, US and UK tax receipts. This replaces the CauseMatch campaign link the page was waiting for, so where this entry says `donateUrl` is CauseMatch, read IsraelGives. UK donors stay on Achisomoch (`https://donate.achisomoch.org/1164`, already the `donateUrlUK` default). Ambassadors still sign up on CauseMatch. If this year's matching runs through CauseMatch, gifts made on IsraelGives may not count toward it; Rabbi Horwitz's call.

## Addendum — donations closed for now; dates without "48 hours" (2026-12-02)

Yosef: until there's a CauseMatch link for the campaign, nobody should be able to donate from the page. New `donationsOpen` (default off; a CMS field can switch it on): while off, the Give section keeps its heading, text and contact line, and in place of the controls shows a yellow sticky note reading "Coming Soon!" ("בקרוב!" on the Hebrew page). The English is in the device's handwriting-style font (Bradley Hand on Apple, Segoe Print on Windows); the Hebrew is in Hebrew cursive, Gveret Levin from Google Fonts, loaded on the Hebrew page only and only for those letters. The controls (receipt choice, amounts, sum, "Donate now", hint, bank details) stay in the page, hidden, so switching on brings them back unchanged; "Every gift doubled" is left out too and returns with them. The floating Donate button isn't shown while off; the hero's Donate button stays, since it only scrolls to the section. The IsraelGives link above is therefore not reachable yet; when the CauseMatch link comes, decide which link `donateUrl` holds and switch `donationsOpen` on.

The dates were never 48 hours: `campaignDates` is now "December 27–29" ("27–29 בדצמבר").


## Addendum — Campaign takes Donate's place on phones (2026-12-02)

Yosef: on a phone nothing pointed to the campaign until you opened the ☰ menu. Options weighed: a floating button at the bottom of the screen (built and tried, then dropped as too fussy), a strip under the header, the pop-up, a hero button. Chosen, "keep it simple": the one compact button in the header (`data-mobile-donate` in `Nav.astro`), shown whenever the full Contact/Campaign/Donate row doesn't fit, is a green **Campaign** button (→ /campaign) while the campaign is on (`campaignVisibleFor`), and the gold **Donate** button otherwise. So it switches back by itself when the campaign ends. Wherever the full row fits, nothing changes: Campaign and Donate sit side by side. Donate stays in the ☰ menu throughout.

## Addendum — public (2026-12-03)

Yosef: "publish campaign page with all its details now for public". `isLive` now defaults to on (no CMS row exists, so the default rules), and the release made /campaign and /campaign/he public, with the menu link, the home strip (which takes the Summer Kollel strip's place on the home page) and both pages in the sitemap. Donating stays closed (`donationsOpen` off, "Coming Soon!") until the CauseMatch link comes and Yosef says. To take the page down without code: add a `CampaignPage` row with `isLive` unticked.

## Addendum — Top buttons: dinner form, then stays (2026-12-07) (partly superseded: see "after the dinner")

Yosef: the top "Attend dinner" button should open the dinner sign-up form directly, not scroll to the dinner section; from the evening of the dinner it should only scroll down to the dinner section, and stay rather than disappear; the gold button then becomes "Become an ambassador", and four days before the campaign begins, "Donate". Now (Israel time):
- until 17:00 on `dinnerDay`: Attend dinner (gold, opens `dinnerSignupUrl` in a new tab) · Become an ambassador · Donate;
- from 17:00 on `dinnerDay`: Become an ambassador (gold) · Attend dinner (→ #dinner) · Donate;
- from four days before `campaignStart` (December 23 this year): Donate (gold) · Become an ambassador · Attend dinner (→ #dinner).
17:00 was chosen as "the evening" (reception is 19:15). `?day=YYYY-MM-DD&time=HH:MM` previews a moment on the dev server only. The dinner section's own "Register for the dinner" button is unchanged.

## Addendum — the chip says "Campaign"; the dinner button says its date (2026-12-07)

Yosef worried that the "December 27–29" chip at the top, right above "Attend dinner", reads as the dinner's dates. Now the chip above the logo reads "Campaign · December 27–29" ("הקמפיין · 27–29 בדצמבר"; the label is in code, the dates still from `campaignDates`), and until the dinner evening the top dinner button carries the dinner's date, worked out from `dinnerDay`: "Attend dinner · Dec 20" / "בואו לדינר · 20.12". From the evening it's plain "Attend dinner" again. The Give section's date line is unchanged.

## Addendum — the home strip invites to the dinner until the dinner day (2026-12-07)

Yosef: the home page's moving strip should say "Attend the gala dinner!" in place of "Donate now!" now, and switch back to donating on the day of the dinner. `CampaignBanner.astro` now runs "Join our campaign · Attend the gala dinner!" / "הצטרפו לקמפיין · בואו לדינר החגיגי!" (in code, linking to `/campaign#dinner` and `/campaign/he#dinner`) while today (Israel time) is before `dinnerDay`; from that day it's `bannerText` again. `?day=YYYY-MM-DD` previews a day on the dev server.


## Addendum — Give section rebuilt as the ambassadors' ways to give (2026-12-14)

See [#100](100-campaign-give-ways-to-give.md). The receipt tabs, amount chips, "Other" box and the You give / RCK receives count described above are gone. The Give section now has one drop-down per way to give, as in the ambassadors' guide: Israel and the US (Donate now → `donateUrl`), UK (Achisomoch), Canada (Israel Gives) and bank transfer. `donateAmounts` is no longer read. `donationsOpen`, "Coming Soon!", "Every gift doubled" and the floating Donate button work as before.

## Addendum — automatic end on January 1 (2026-12-14)

See [#101](101-campaign-automatic-end.md). From `campaignEnd` (default 2027-01-01, midnight Israel time) the campaign is off as if `isLive` were unticked, and `isLive` off now also closes the ambassadors' guide (both languages → /donate) and stops the bot answering. The private preview link still opens everything.

## Addendum — the Campaign Pillars' names live in the CMS (2026-12-19)

Yosef: the names need to be easy to edit, the look stays as it is, and two families come off the list. `CampaignPage` now has its one row ("Torah Together 2026") with `campaignPillars` (17 families, one per line), and `isLive` and `bannerOnHome` ticked so the row doesn't read as switching them off. Every other field is empty and keeps its built-in wording. The list in `src/lib/campaign.ts` is only the fallback and matches. The RCK Bot's `campaign-facts.md` no longer carries its own copy; it uses the live `campaignPillars`.

## Addendum — this year's video, on a timer (2026-12-20)

Yosef: this year's video should appear to everyone at a set time, with nothing to do by hand. New text field `videoFrom` on `CampaignPage` ("YYYY-MM-DD HH:MM", Israel time). Before it, the row's `videoId` and `videoNote` are ignored and the built-in (last year's) video shows; the pages are server-rendered on every visit, so it changes over by itself. The private preview link shows the new video early. A time that can't be read keeps the video hidden. Chosen over a scheduled CMS edit, which depends on a computer being awake.

## Addendum — share the video (2026-12-22)

On the campaign video, as on the pop-up, in both languages: one small share icon (right-hand corner, since the RCK logo is in the left; it drops below YouTube's title bar once the video plays; the `videoNote` tag moved to the bottom corner to make room) that opens WhatsApp, Facebook and "more" icons. Same component and reasons as the pop-up's (#083, last addendum). The wording is in `ShareVideo.astro`; the links follow `videoId` and `donateUrl`.

## Addendum: leaves and strip wording (2026-12-23)

Through Wednesday, December 30, 2026 the home strip gives the campaign's dates (`campaignDates`) in both languages instead of `bannerText`, and leaves fall over the headers of the other pages, not this one (#105).

## Addendum: after the dinner (2026-12-23)

Yosef: with the dinner over, the top "Attend dinner" button goes, and the dinner section's "Register for the dinner" button becomes a box in the same gold: "Thank you to all those who attended the dinner!" / "תודה לכל מי שהשתתף בדינר!" (in code). The invitation text above it (`dinnerText`) gives way to a line looking back on the evening ("What a beautiful evening! A packed room…"); graying out the invitation was tried first and wasn't clear. All change at 17:00 on `dinnerDay`, and come back when a new `dinnerDay` is set. This replaces the 2026-12-07 rule that the top button stays and scrolls to the section.

The photo loop now shows eleven photos of this year's dinner, chosen from the photographer's 276 (`dinner26-*.jpg`), plus one Yosef asked to keep from last year, the rabbi on someone's shoulders (`dinner-lift.jpg`). Photos with donors' names and amounts readable on the screen were left out.

Later the same day, Yosef: a gray sign, slightly slanted, hangs over the dinner's date, place and times: "SOLD OUT!" / "אזלו הכרטיסים!". It appears with the thank-you, from 17:00 on `dinnerDay`.

Also: the opening text no longer invites people to the dinner, and the page's gold floating Donate pill gives way while the minimized video's green one (#083) sits in the same corner.
