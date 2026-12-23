# 083 — Site-wide promo pop-up (weekly featured shiur + campaign)

**Status:** accepted — buttons for campaign and Summer Kollel flyers changed 2026-12-02 (addendum at the end); the "once per browsing session" rule (Q&A below) was superseded 2026-11-29 by first-visit-anywhere + every home-page load; see the addendum at the end
**Date:** 2026-10-14
**Author:** claude-session (Yosef directing)
**Related:** [#010](010-flyers-cms-collection.md), [#012](012-learn-page.md), [#031](031-flyer-image-lightbox.md), [#045](045-flyer-image-cdn-scaling.md)

## Background

RCK wants to put one thing in front of every visitor, on whichever page they
land on. Most weeks that's a featured shiur from `/learn`; during a fundraising
campaign it's the campaign (a flyer or a video) with a donate link.

## Design

One component, `src/components/PromoPopup.astro`, mounted in
`src/layouts/Layout.astro` so every page gets it. `getActivePopup()` in
`src/lib/popup.ts` picks the mode on every request (the site is SSR, so dates
take effect without a redeploy) and returns one `PopupConfig` shape for both:

1. **Campaign** — an `isActive` row in the new `PopupCampaigns` collection whose
   `startDate`–`endDate` contains today (Israel time). Wins over the shiur.
2. **Weekly featured flyer** — the active, unexpired `learning` **or `events`**
   row in `Flyers` whose new `featuredWeekOf` date falls in this Sun–Sat week
   (Israel time). One slot per week across both categories; ties → lowest
   `displayOrder`. Lookup is `getFeaturedFlyer()` in `src/lib/flyers.ts`.
3. Neither → nothing renders.

Schemas are in `CONTRIBUTING.md` (Flyers table + `PopupCampaigns` section).

| | Shiur (`learning` flyer) | Event (`events` flyer) | Campaign |
|---|---|---|---|
| On-screen text | none on the flyer — only the button | same | same (`heading` is the screen-reader label, default "Support RCK") |
| Media | flyer `imageUrl` (CDN-scaled) | same | `image`, or `youtubeUrl` when `mediaType = video` |
| Button | "Learn with us!" → `/learn`, whose carousel leads with the featured flyer | "Join us!" → `/events`, whose carousel leads with the featured flyer | `buttonLabel` (default "Donate now!") → `buttonUrl`, new tab |
| × | closes it | closes it | collapses to a "Donate" tab that reopens it |
| Later pages in the session | nothing | nothing | the "Donate" tab |
| Landing directly on the button's page | no pop-up (counts as first page) | same | n/a |

Look (Yosef): just the flyer — no card, frame, or heading around it. A **white**
button strip with **black** text runs along the flyer's bottom edge, set in the
menu bar's font (Onest / `--font-sans`, medium weight, normal case — matching
the Nav links). It replaced an earlier gold strip with white uppercase Oswald
text. A round white × sits on the flyer's top corner. Desktop: the bare flyer
bottom-right (wider for 16:9 video). Under 640px: full screen on a 65% navy
backdrop (lighter than first shipped, so the page shows through and it reads as
a pop-up) with a 3rem × in the screen corner, page scroll locked while open. On
a video the strip sits *under* the player so it doesn't cover it. The minimized
campaign "Donate" tab matches the strip (white, black Onest text).

## Questions and Answers

- **Q:** Rotate the shiur automatically through the Learning flyers, or have the office pick?
  **A:** Office picks (Yosef). A date field rather than a `featured` checkbox, so weeks can be lined up in advance and the Sunday switchover needs nobody. No flyer dated for this week = no pop-up, not a fallback — an unexpected flyer is worse than none.
- **Q:** "Only on the first page" — per session, per week, or once ever?
  **A:** Per browsing session, in `sessionStorage`. The key is `rck-popup-<kind>-<rowId>`, so a new week's flyer or a new campaign is unseen even mid-session. Set when the pop-up is *shown*, not when it's closed, so page two never shows it. Landing on `/learn` (shiur mode) shows nothing but still counts as the first page. If storage is blocked the pop-up can't remember, and shows on each page.
- **Q:** Why a separate `PopupCampaigns` collection instead of another `Flyers` category?
  **A:** A campaign has its own button text, external link, video, and date range — none of which a flyer has — and a `Flyers` category would also put it on a page grid.
- **Q:** How does the button show the visitor *that* flyer on `/learn`?
  **A:** The carousel at the top of `/learn` always leads with this week's featured flyer (`pickFeaturedFlyer` in `learn.astro`; the rest keep `displayOrder`), so it's the first thing on the page for every visitor, pop-up or not. A first build deep-linked to the grid (`/learn#flyer-<_id>`, scrolling ~3000px down and ringing the card) — Yosef preferred the carousel; don't reach for the grid anchor again. If one is ever needed, anchor by `_id`, not `slugify(title)`, which strips Hebrew titles to empty.
- **Q:** Video hosting and autoplay?
  **A:** YouTube (`extractYouTubeId`, same as Past Events), via `youtube-nocookie.com`, `autoplay=1&mute=1&loop=1`. Browsers only allow *muted* autoplay, so there's an Unmute button driving the player through `postMessage` (`enablejsapi=1`). The iframe `src` is set on open and removed on minimize, so a closed pop-up never loads YouTube and minimizing stops playback.

Event flyers were added after first ship (Yosef): the office wanted to put an
event (e.g. a trip) in the weekly slot. It reuses `featuredWeekOf` rather than a
second field, so "one featured flyer per week" stays a single rule — an event
week simply replaces the shiur that week. Event flyers usually carry a
`removeAfter`; one that expires mid-week drops out of the pop-up the next
morning like everywhere else, leaving no pop-up for the rest of that week.

**Per-flyer button link (`Flyers.popupLink`, Text, optional).** Added when the
office featured "Dor L'Dor for Boys" (a `learning` row) but wanted the button to
open its program on `/youth`, not `/learn`. `popupLinkOverride()` in
`src/lib/popup.ts` accepts a site path (`/youth#dor-ldor-for-boys`, kept in the
tab) or a full http(s) URL (external → new tab, unless it's rckollel.com). Any
other value is ignored so a typo falls back to the category page instead of a
broken link. The label stays "Learn with us!" / "Join us!". The "no pop-up
when you land on the button's page" rule compares the path only, so landing on
`/youth` suppresses a `/youth#…` link. The destination page's carousel is not
reordered for an override — only `/learn` and `/events` lead with the featured
flyer.

**Exact-time windows (`Flyers.featuredFrom` / `featuredUntil`, Date & time,
optional).** Added when the office wanted Penimiyus HaTorah until Wednesday
20:00 and then Dor L'Dor for Girls until Motzei Shabbos 20:00 — a mid-week
switch the Sunday-to-Saturday `featuredWeekOf` can't express. In
`pickFeaturedFlyer`, a row whose window covers `now` wins; otherwise the week
pick applies. `featuredUntil` is required (a window with no end is ignored, so
a forgotten field can't pin a flyer forever); an empty `featuredFrom` means
"already started". Chosen over scheduling CMS edits at the switch times (a
Claude scheduled task) because the site evaluates the window on every request
— no dependency on a Mac being awake at 20:00. Caveat: Wix's CDN can hold the
homepage HTML for ~25 min (#020), so the homepage may switch late; other pages
switch on time.

## Trade-offs

- The office has to remember to date next week's flyer — mitigated by a weekly Sunday reminder (a scheduled Claude task, outside this repo) that asks Yosef for the following Sunday's pick and writes `featuredWeekOf` via the Wix MCP.
- Overlapping campaigns aren't ranked; the first row returned wins. Documented as "avoid overlapping dates".

## Verification

To be filled in after ship: shiur mode, campaign (flyer + video), mobile
full-screen, empty-CMS (no pop-up, no errors), Hebrew-titled deep link.

## Addendum (2026-11-29) — automatic event run-up, default flyer, new frequency

**Order of precedence** in `pickFeaturedFlyer` (`src/lib/flyers.ts`), first match wins:
1. a `featuredFrom`–`featuredUntil` window covering now;
2. **an upcoming event in its automatic run-up** (`autoFeaturedEvent`);
3. this week's `featuredWeekOf` pick;
4. **a default flyer** (`popupDefaultUntil` ≥ today).
A campaign (`PopupCampaigns`) still beats all four.

**Automatic event run-up (Yosef).** An `events` row's `removeAfter` is taken
as its event day (the upload skill already sets it that way). The run-up
starts on the Sunday of the event's week — or, for a Sunday or Monday event,
3 days before it (`eventRunUpStart`) — and ends with the event day. Several
in their run-up → the soonest event, so the slot hands over the morning after
each one. Weighed and rejected: one "biggest event" per week (small events get
nothing) and a random event per visit (inconsistent, needs per-visit state).
Done in the site rather than the Sunday reminder so it needs no one online.
Event runs-ups beat the weekly shiur pick on purpose. Risk: a `removeAfter`
that isn't the event day features it at the wrong time (the Gala Dinner was
set to Jan 1 for a Dec 20 dinner — corrected) — `noAutoPopup` opts a flyer
out.

**Default flyer (`popupDefaultUntil`, Date).** Lowest priority; added so the
Gala Dinner fills every gap until the dinner without beating explicit picks.

**Frequency (supersedes the session-only Q&A above).** Opens **every time the
home page loads** (Yosef's call — it was briefly once per visit, but he wants
everyone landing on or returning to `/` to see it, even if they closed it a
moment ago). Elsewhere, only on a visitor's first-ever visit
(`localStorage["rck-popup-visited"]` unset), once, on whatever page they land
on (`sessionStorage` key `rck-popup-<kind>-<rowId>`). A campaign shows its
"Donate" tab wherever the full pop-up isn't due. Landing on the button's own
page records nothing, so the next page still counts as first.

## Addendum — flyers with a page of their own (2026-12-02, not committed)

Yosef: the campaign flyer's pop-up should go to the campaign page once it's built and published, and any Summer Kollel flyer to the Summer Kollel page.
- **Featured flyer:** with no `popupLink`, a flyer whose title names Summer Kollel (English or Hebrew) sends "Join us!" to `/summer-kollel` while that page's CMS row exists (#090). A flyer naming Torah Together, the campaign or the gala dinner goes to `/campaign` (the dinner to `/campaign#dinner`) while `CampaignPage.isLive` is on (#091). Otherwise the button still goes to `/events` or `/learn`. `popupLink` still wins.
- **Campaign pop-up (`PopupCampaigns`):** `buttonUrl` is no longer required. Empty, it goes to `/campaign` while the campaign page is live. A site path in it (`/campaign`) now opens in the same tab; only outside links open a new tab.


## Addendum — full screen for a video pop-up (2026-12-21)

Yosef: people should be able to make the campaign video full screen on a phone, and much larger on a computer. A video pop-up now has a button at the video's bottom corner. **Phones:** "Full screen" asks the browser for real full screen on the video (Android also tries to turn sideways). Where that isn't allowed (iPhone Safari, or nothing within half a second) the pop-up enlarges instead, with "Turn your phone sideways for a bigger picture" while upright; sideways, it nearly fills the screen. **Computers:** "Enlarge" centres the video as large as the window allows (16:9, the "Donate now!" strip still under it) on a dark backdrop; "Smaller", Escape or a click on the backdrop put it back in the corner. It stays muted until Unmute is pressed (Yosef). × closes as before, from either size.

## Addendum — sharing the video (2026-12-22)

A video pop-up has one small share icon beside Unmute (`src/components/ShareVideo.astro`, also on the video on the campaign page, #091): tapping it shows small WhatsApp, Facebook and "more" icons ("more" is the phone's own share menu, or copy link where there is none). Icons only, no worded buttons (Yosef). It sends the **YouTube link** with the button's donate link after it. Yosef wanted it to play inside WhatsApp and Facebook. Sending the video file itself was weighed and dropped: a wait to load it, and apps often drop the text with the donate link. The YouTube link must stay first in the message, since WhatsApp previews the first link. Facebook takes only the link and may open YouTube to play it.

## Addendum: green button with the flame (2026-12-23)

The small button a minimized campaign video leaves behind is now green with the CauseMatch flame, matching the menu's Campaign button, in place of the white one with a heart (#105).

## Addendum — steps aside for a page's own video (2026-12-23)

On computers the corner pop-up covered part of the Summer Kollel videos (#090), and both played at once. Now, when someone presses play on either of them, the page sends a `rck:video-play` event and the pop-up does what its × does: a campaign shrinks to its Donate tab, and its video stops. Other videos on the site don't send the event.

## Addendum — no campaign pop-up on /summer-kollel (2026-12-23)

Same day, Yosef: the campaign's Donate tab covered the Summer Kollel page's floating Apply button, and the pop-up caused too many issues there. `PromoPopup` now renders nothing on `/summer-kollel` while the active pop-up is a campaign; every other page is unchanged, and someone who lands on Summer Kollel first still gets it on the next page. A shiur or event pop-up can still open there, and still steps aside when a video plays (the addendum above).
