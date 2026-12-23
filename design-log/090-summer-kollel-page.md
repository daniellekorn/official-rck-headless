# 090 — Summer Kollel page, Learn dropdown, and banners

**Status:** released; public (hidden for about an hour on 2026-12-03, then public again)
**Date:** 2026-12-01
**Author:** claude-session (Yosef directing)
**Related:** #089 (on-site sign-up), #083 (pop-up), #084 (flyer flip), #085 (flyer backdrop)

## Background

The Summer Kollel is back for a second year. Yosef wants one permanent page with everything about it: why to come, what's included, the daily schedule, testimonials, videos and photos, and the application. The flyer is secondary. He chose a page of its own, listed under "Learn with Us" in the menu, plus a banner on the Learn and home pages while applications are open. He asked for the page to be built with the scroll-craft skill but stay in the site's styling.

## Design

- **`/summer-kollel`** (`src/pages/summer-kollel.astro`), built with the site's Nav, Footer, fonts and navy/gold. Sections:
  1. Opening: the night-seder video as a silent background, the headline and intro, and a photo card. The planes move at different rates on scroll.
  2. "We're back. Year 2" with three photos from last summer.
  3. "All expenses paid" and what's included.
  4. **The day:** the only pinned section.
  5. The testimonial video, with space for a quote.
  6. A sideways photo strip, "Beyond the beis medrash".
  7. The Rosh Kollel.
  8. "Applications are open" on night navy.

  A fixed Apply pill shows between the opening and the close. The scroll-craft brief (grammar, feeling curve, peak) is in `scrollcraft/builds/summer-kollel/BRIEF.md`. The engine isn't used; the page's own script drives the motion.
- **The day (signature move):**
  - Scroll position is the clock. A large readout moves from the first schedule time to the last, and each entry's photo crossfades in.
  - A gold arc carries a sun that becomes a moon after dusk.
  - The section's background moves from morning cream through a warm afternoon and amber dusk to the site's navy at night. The text switches to white once the background is dark.
  - Without JavaScript, or with reduced motion, it's a plain schedule list.
- **Content is one CMS row**, `SummerKollelPage` (read ANYONE, write ADMIN; schema in `CONTRIBUTING.md`). It holds the dates, year label, headline, intro, return text, paid items, inclusions, audience, schedule, schedule note, testimonial video tagline and credit, quotes, the photo strip, the Rosh Kollel, contact email, flyer image, banner text and the two banner switches.
  - Photos and videos can be site paths or Wix URLs.
  - The schedule takes 24-hour times and is sorted by time.
  - An empty quote shows a dashed "space for a quote" box on the dev server only.
- **Media** lives in `public/summer-kollel/`:
  - `hero.mp4` (1280×480, top overlay strip cropped off, 30fps, no audio) and `hero-m.mp4` (square crop for phones).
  - `testimonial.mp4`: 61s from the 1:43 original, four soundbites cut at silences with short audio fades.
  - The posters, the photos at 1800w and 900w (`-m`), the flyer, and a crop of Rabbi Stohl from the flyer.
  - The cut script and filter are in `scrollcraft/builds/summer-kollel/lab/`.
- **Application** = a `SignupForms` row (`slug: summer-kollel`) converted from last year's Google Form (name, age, phone, email, high school, yeshivas, shiur, next year's plans). It emails RCKollel@gmail.com.
  - It has no `flyer`: the page passes its own flyer image to the layer, and the form's own `/events/summer-kollel` link goes to /events.
  - It uses the new optional `submitLabel` ("Apply") and `doneTitle` ("Application received") fields (#089 addendum).
- **Apply** opens the shared `SignupLayer` (flyer + panel) over the page at `/summer-kollel#apply`. A shared `#apply` link opens it straight away.
- **Menu:** "Learn with Us" gets a dropdown: Shiurim & Chaburos (/learn) and Summer Kollel. Learn stays highlighted on /summer-kollel (a parent is active when the page matches any of its children).
- **Banners:** `SummerKollelBanner.astro`, a gold strip with navy text linking to the page. It sits under the home hero and under the Learn header. It shows when `bannerText` is set, `registrationOpen` isn't false, and that page's switch (`bannerOnHome` / `bannerOnLearn`) is on.

## Revision after first review (2026-12-01, Yosef)

Yosef: "the entire page is a mess… too many images… the words all over the place. Needs to be cleaner. Needs to be smaller." Plus specific notes. What changed:

- **Colors from the flyer:** sky blue `#3fa2dc` (light `#78c0e4`, pale `#d9effb`, deep `#1f74b8`), sunny yellow `#fcd84c`, and the icons' amber `#ffbd59`, sampled from the Canva export. They're page-scoped tokens (`--sk-*`); the rest of the site keeps rck-brand navy and gold. No cream, no mauve.
  - **The day's light** is blues only (pale sky → bright sky → royal → navy), because any yellow-to-blue blend turns gray or mauve. The sun, the dial and the photo frame carry the yellow.
- **The hero** shows the Summer Kollel title logo (Canva `DAHNRvrb31g`, `public/summer-kollel/logo.webp` since #095, was `logo.png`) and the dates in a sky tag, instead of a text kicker.
  - The headline is smaller and on two lines.
  - The hero is sized close to the video's own aspect, so it's upscaled less.
  - The video is slowed to about 60% (`setpts=1.65*PTS`), encoded at higher quality and dimmed.
  - Then, at Yosef's request: the photo card was removed, the yellow second line set at 60% of the headline, the dates tag made larger in white on deep sky, and the buttons moved to the bottom right, across from the intro (they drop under it on phones).
- **"All expenses paid"** shows the flyer's icons (house, plate, car, book), redrawn as SVG in `PaidIcon.astro`, beside each item on navy tags.
- **No dot separators** anywhere on the page or the banner.
- **Fewer, fuller sections:**
  - Rabbi Stohl is a card in the opening section, not his own section.
  - Shabbos is a yellow card inside "what's included" (`shabbosTitle`, `shabbosText`): two Shabbosim off, two in, hosted by local rabbeim and avreichim.
  - The return-photo collage and the Shabbos photo are gone.
  - The strip shows five photos.
  - Every heading is one size (`--sk-h2`) and left-aligned, with one section padding (`--sk-pad`).
  - The day is shorter (17vh per entry).
  - The page went from ~9,900px to ~6,700px tall at 1280×800.
- **Schedule:** added a 6:00–8:15 pm break.
- **Application:** added a required reference: the rebbe's name, and the rebbe's phone or email.
- **Banners** scroll in an endless loop (CSS marquee: two identical halves sliding by one half, paused on hover, still for reduced motion).

### Second round (Yosef)

- **"Year 2!"** uses the site's own `Highlight` component: a translucent yellow bar drawn low across the words. It was a solid yellow box before.
- **Rabbi Stohl** is a background-free cut-out (`rabbi-stohl-cutout.png`). It's cut from the 2× flyer export by flood-filling the flyer's blue from the top and side edges only, so the blue tie stays (`lab/cutout.py`); the original portrait carries a photographer's watermark on the suit, which the flyer hides. The photo is larger with no circle, and his head rises above the card's box (stacked photo-over-text on phones).
- **"What's included"** is a two-column list with yellow checks on a deeper blue band (white text at 4.5:1+). Shabbos is the list's last line, built from `shabbosTitle` / `shabbosText`.
- Text: "Year 2!", "enjoying Eretz Yisrael", "See a day in the Kollel".

### Third round (Yosef)

- **The day section, rebuilt.**
  - A full-size heading, "A day in the RCK Summer Kollel" (`scheduleTitle`).
  - One large picture, with the time, big and yellow, in a navy tag on its corner (under the picture on phones).
  - A horizontal timeline with a tick per entry and a sun that becomes a moon after 7:30 pm. It replaces the small arc.
  - No disclaimer line.
- **Honest pictures.** There are no photos of davening, breakfast or the mussar shiur, so those entries have no `photo` and show a name card (sun, sunset or moon icon) instead of an unrelated photo. The tag then shows only the time.
- **The quote:** a drawn yellow quote mark and a sky bar instead of typed quotation marks; no period, no credit line. The testimonial video uses its native controls only; the custom "Watch with sound" button is gone.

### Fourth round (Yosef)

- **Header:**
  - The dates tag is white with navy text, as on the flyer (the blue tag was disliked).
  - The words sit at the top of the header.
  - The buttons are on their own at the bottom right, below the words (left-aligned on phones).
- "For bachurim, post-shana aleph and above" moved into the "We're back" section, under its paragraph.
- **The day:** the semicircle came back (Yosef preferred it to a straight timeline). It sits in a column left of the picture on desktop and above it on phones. The big time tag stays on the picture.
- **The photo strip** has no words at all: photos only, in an endless loop (two identical halves, wrapped by one half).
  - It's driven by script: a slow 28px/s drift, paused while a mouse hovers.
  - It can be dragged or flicked sideways with a finger or mouse; a flick fades back into the drift, and holding still before release doesn't fling.
  - It has `touch-action: pan-y`, so vertical swipes are always the page's, and a touch that turns into a page scroll cancels the drag. It isn't a scroll box.
  - With reduced motion there's no drift, but dragging still works.
- **Touch scrolling, site-wide** (Yosef: a finger must never get stuck in a section):
  - It isn't a scroll box, so vertical swipes always reach the page.
  - The home page's history timeline used `touch-action: pan-x`, which forbids vertical panning that starts inside it, so swipes there couldn't scroll the page on tablets and up. It's now `pan-x pan-y` on the strip, its photos and its text.
  - The sign-up panel's `overscroll-behavior` is `auto`, so a swipe continues to the page at the panel's end.
  - Left alone: the Past Events scrubber's `touch-action: none` (an 8px desktop-only bar), and the carousels that already use `pan-y` with their own swipe handling.

### Fifth round (Yosef)

- **The day isn't pinned any more** (Yosef: once there, scrolling only moved the clock).
  - It's a normal-height section that scrolls past like any other.
  - The clock plays through the day by itself, about 2.5s per entry, only while the section is on screen. It holds at night, then loops, and pauses on mouse hover.
  - The picture is smaller (max 44rem × 24rem), and so are the time tag and the arc.
- **The closing "Applications are open" section was removed.**
  - "Applications are now open" is a yellow link in the "Year 2!" section that opens the application. When closed, it shows `closedNote`, and the hero's Apply goes to `#apply-section` (the Year 2 section).
  - The floating Apply button now shows from the end of the hero all the way down, and is larger on computers.
  - "Questions? <email>" sits at the bottom right of "All expenses paid". "See the flyer" was removed.
- The "What's included" headings are larger.

### Sixth round (Yosef)

- **The day moves only when the visitor moves it** (no autoplay):
  - drag the sun along the arc (finger or mouse; the pointer's angle around the arc's centre sets the time)
  - the ‹ › arrows, which glide to the previous or next entry; quick taps step on from the entry a glide is heading to, so none are lost
  - a sideways swipe on the picture
  - arrow keys on the focused arc, which is a `role="slider"`

  The arc and picture use `touch-action: pan-y`, so vertical swipes always scroll the page.
- The time tag is light and see-through: white at 78% with a backdrop blur, navy time, deep-sky am/pm.
- **Header:** the content sits lower (padding-top 9.5rem, hero a bit taller) and the title logo is 20% larger.

### Seventh round (Yosef)

- **Day section colors:**
  - The background goes from white (8:00) through pale and flyer sky blue to navy (21:30), blues only. The text turns white once it's dark.
  - "Summer Kollel" in the heading uses the site's offset `Highlight` in its default color, the same as "Year 2!" (Yosef). It was briefly solid flyer yellow, because the translucent wash tints toward lime over light blue. Until sunset its words are navy on the bar. As the sky goes deep blue (`--skd-dark`, 0 → 1 over a short band of background brightness), the bar fades out and the words turn yellow, so the in-between moment is brief and never khaki.
  - The arrows are yellow with navy chevrons; the arc track follows the text color.
- The heading lines up with the arc's left edge, over the centred arc + picture, with more space below it.

### Eighth round (Yosef): scrolling over the semicircle

The semicircle area, and only it, takes scroll gestures for the time:
- **Wheel/trackpad over the arc:** down = later, 1/1400 of the day per wheel delta unit. At 8:15 am or 9:30 pm the wheel isn't captured, so the page scrolls on.
- **Finger on the arc** (`touch-action: none`, the one exception to the site-wide never-trap rule, at Yosef's request): a swipe moves the time (up or right = later), and a tap jumps to that point.
- **Mouse:** still drags the sun by angle.

Everywhere else, the picture included, keeps normal page scrolling.

### Ninth round (Yosef)

- **Header:** "GROWING. LEARNING. IN ISRAEL." is sized by script to end where "SPEND YOUR SUMMER" ends, with a little more space between the lines.
- **Header video:** Yosef tried an HD clip from June 4 and preferred the original night-seder clip. Only a 1280px WhatsApp copy of it exists, so it is now the fullest first 7 seconds, slowed to 11.6 s, lightly denoised, scaled to 1920 with lanczos and sharpened, at crf 18 (`lab/cut-videos.sh`).
- **Photo strip:** no interaction at all. It always drifts slowly; touch and drag don't move it (`pointer-events: none`), so it can never catch a scroll.
- **Banners** (home, Learn): flyer sky blue with white words, no arrow.
- **Schedule:** "Mussar chabura with Rabbi Stohl" (CMS).
- **Learn with a bachur** (new section, before the photo strip): community members can ask for a chavrusa with one of the bachurim. Wording from the 2026 flyer ("Community Chavrusos Summer Kollel", page 1) and its Google Form. The section shows all year to build interest. Its sign-up (`SignupForms` `summer-kollel-chavrusa`, flyer beside it, `#chavrusa`) stays off until 1–2 months before the kollel: the section shows `chavrusaClosedNote` instead of the button. On the dev server, `?chavrusa` shows the open state. New `SummerKollelPage` fields: `chavrusaTitle`, `chavrusaText`, `chavrusaSlots`, `chavrusaNote`, `chavrusaClosedNote`, `chavrusaContact`, `chavrusaSlug`, `chavrusaFlyer` (CONTRIBUTING).
- **SEO:** Yosef asked to set it now. The Wix SEO API only lists the homepage and Wix's built-in pages; the headless pages get their entry when released, so the title and description below go in at release (Dashboard → SEO & GEO → SEO Settings).

### Tenth round (Yosef): a photo, not a video

Yosef didn't love the video as the header. It is now the still "Full Beis Medrish.jpg" from the Summer Kollel folder (16320×7532): a bright, full beis medrash with bachurim, community and kids. Desktop gets the whole frame at 2400 wide; phones get a 5:6 crop from the middle-right tables (`lab/hero-photo.py`). It keeps the parallax plane and a very slow 28 s push in and out (off for reduced motion). The hero videos are deleted.

### Eleventh round (Yosef): the chavrusa section, redone (superseded by the twelfth round)

Yosef: it "could look better, match better and flow better". Now white like its neighbours. On the left, `kids-chavrusa.jpg` (a bachur learning with a father and son) with a sky block offset behind it, as the Rosh Kollel card. On the right: the kicker; the heading with the site's yellow highlight on its last word ("bachur"); the text; both times side by side in one pale-sky split panel, as the flyer sets them; the Shiur Machshava line; then the button (or the closed note) and the contact on one row. New CMS field `chavrusaPhoto`.

### Twelfth round (Yosef): the chavrusa section from its flyer (cards revised in the thirteenth round)

Yosef wanted the section to carry the flyer's schedule and information. It is now the flyer as a section. A navy band, with the chavrusa photo faded in behind the heading: "Come LEARN with the RCK Summer Kollel" ("learn" yellow, as on the flyer) and "Just one hour can change your day!". Then three cards, as the flyer's panels:
- **White:** dates, "Let us set you up with a chavrusa!", "For men, teenagers and kids", both times split side by side, the sign-up button (or closed note), and Rabbi Bernstein's contact.
- **Sky:** "Join a Shiur Machshava", 7:55 PM every night between Mincha & Maariv, with Rabbi Stohl's cut-out photo and "Rosh Kollel".
- **Yellow:** "Evening schedule" with dotted leaders: Mincha 7:40, Shiur Machshava 7:55, Maariv 8:05, Chavrusa learning 8:20, Maariv 9:20.

Three across on wide screens, the white card full-width over the other two on tablets, stacked on phones. New CMS fields: `chavrusaHighlight`, `chavrusaLead`, `chavrusaWho`, `chavrusaShiurTitle`, `chavrusaShiurText`, `chavrusaEvening`. This supersedes the eleventh round's layout (white, photo beside the text).

### Thirteenth round (Yosef)

- Background photo: Yosef's own shot of a bachur learning with community members (`photos/chavrusa-bg.jpg`, the right side cropped off).
- Two cards, not three: the Shiur Machshava card is gone. The white chavrusa card is wider, without the dates. Before sign-up opens it shows a real-looking yellow button, "Sign-up coming soon!", not clickable (`chavrusaClosedNote`); its pulse was removed in the nineteenth round.
- The yellow evening card is now the flyer's sky blue, called "Daily schedule", yellow heading, white rows, each with an optional second line: Chavrusa learning 5:20 (teens and kids, Sun/Tues/Thurs), Mincha 7:40, Shiur Machshava 7:55 (with Rabbi Stohl), Maariv 8:05, Chavrusa learning 8:20.
- "For the community" is larger.
- The day section's afternoon and evening now match: community teens and kids 5:20–6:00, break until 7:40, Mincha 7:40, Shiur Machshava with Rabbi Stohl 7:55, Maariv 8:05, chavrusas with community members 8:20–9:20, then the Mussar chabura at 9:30.

### Fourteenth round (Yosef): one banner, two messages

After applications close the strip should go, then come back when community chavrusa sign-up opens, saying "Learn with the Summer Kollel. Sign up for a chavrusa now! Learn more". The strip now picks its message by itself: applications open (`registrationOpen` + the application form open) → `bannerText` to /summer-kollel; else chavrusa form open → `chavrusaBannerText` to `/summer-kollel#chavrusa-section`; else nothing. `bannerOnHome` / `bannerOnLearn` still allow it per page. So the office only switches forms on and off; the banner follows. Dev: `?skbanner=apply|chavrusa|none`.

### Sixteenth round (Yosef): header photo (reverted: back to the tenth round's "Full Beis Medrish" header, exactly as it was)

The header is now Yosef's photo of Rabbi Stohl's shiur around the table under the RCK sign (2000×923, `lab/hero-photo.py`; phones crop a 5:6 slice centred on Rabbi Stohl). It replaces "Full Beis Medrish.jpg" from the tenth round. Yosef found it grainy and dark: the source is denoised and lifted first (ffmpeg nlmeans + gamma 1.12, in `hero-photo.py`'s note), the photo is no longer dimmed to 85%, the heading and intro get a soft shadow. Yosef then asked for the navy overlay back, or a dotted one like the flyer's: dots were tried and dropped (Yosef: "remove dots - just do the fading navy overlay"). The header now has a navy overlay deepest at the bottom and fading out toward the top, plus a light navy wash on the left behind the words. Phones get a steadier wash. Then "lighter and more like daylight": the source is cooled (colour temperature 7600K at 60%) and lifted (gamma 1.3), and the navy overlay eased.

### Fifteenth round (Yosef): day section pictures

- Breakfast's name card shows a cereal box, Mincha's an open book (by label; other cards keep the sun / sunset / moon by time).
- New photos from Yosef: 9:15 morning seder (`photos/morning-seder.jpg`, a full beis medrash with bachurim, community and kids) and 3:00 second seder (`photos/second-seder.jpg`), and 8:20 chavrusas with community members (`photos/evening-chavrusa.jpg`).

### Seventeenth round (Yosef): the photo strip glitched while scrolling past

The strip was moved by a script every frame (and measured the layout each time); phones pause scripts during a scroll, so it froze and jumped. It is now a CSS animation (the track's two identical halves slide by half, looping), which the browser keeps running smoothly during scrolling; a small script only sets the duration from the strip's width (~28px/s), and only when the width really changes. Still no touch or mouse interaction; off for reduced motion.

### Eighteenth round (Yosef)

- **Strip still caught the scroll on phones** after the CSS change. Now a finger lands on the strip itself (no `pointer-events: none`), with `touch-action: pan-y` so vertical swipes are always the page's, `contain: paint`, and the loop pauses while the strip is off screen (IntersectionObserver, 200px margin). Desktop wheel scrolling over it was already normal. Not yet confirmed on a real phone. Yosef: still catches, on the computer too. Chrome (simulated trackpad) scrolls past cleanly, so likely Safari latching the trackpad gesture onto the strip's `overflow: hidden` box (a locked scroll container with content far wider than it). The strip and the chavrusa band (its photo is 118% wide) now use `overflow: clip`, which clips without making a scroll container.
- **"All expenses paid" tags on phones:** two to a row, equal width (Housing + Food, Tiyulim + Seforim).
- The header's pink bag and takeaway cups: an in-code clean-up was tried and dropped. Yosef supplied his own edit of the same photo (`scrollcraft/builds/summer-kollel/src/hero-edited.jpg`, kept out of git; 2000×960 once the empty area below it was cropped off), now the header; a second version of his edit replaced the first (bag gone, the tea cup kept).

### Nineteenth round (Yosef): scrolling stalled at the chavrusa section (Chrome)

Yosef (Chrome, trackpad): scrolling stops with the chavrusa cards on screen and needs a second swipe. Not reproducible headless, but two things there fit: the "Sign-up coming soon!" button's pulse animated `box-shadow` (repainted every frame on the main thread), and the day section's non-passive `wheel` listener on the semicircle, always attached, which can make Chrome hold every wheel event on the page for the main thread. Fixes: the pulse is removed (Yosef agreed; the button is plain), and the semicircle's wheel listener is attached only while a mouse is over it (`pointerenter` / `pointerleave`). Checked: over the semicircle the wheel still turns the clock without moving the page; elsewhere the page scrolls. Confirmed by Yosef in Chrome (2026-12-02): scrolling no longer catches. The strip's photos also decode off the main thread (`decoding="async"`).

### Twentieth round (Yosef): the marker on the semicircle turns from sun to moon

The marker starts as a sun with rays and, as the day goes on, becomes a half sun and finally a crescent moon at 9:30 pm, always flyer yellow (Yosef: "keep it the same color whole way through - just shape transitions"). A shadow disk slides across it (an SVG mask, `cx = 6 + 22·(1−p)²`, half covered around mid-day) and the rays shrink and fade by mid-day. It replaces the old separate moon circle that switched on at night. Revised after Yosef's look: the glow is on a wrapper so it follows the cut-out shape (it outlined the shadow disk before); the moon sits over the bar like the sun (Yosef didn't like the bar looking cut off by a sky-coloured disk, tried briefly), with a thin navy outline (SVG feMorphology dilate, 1.1) that fades in from late afternoon so it stands out against the yellow bar; the shadow moves as `cx = 5 + 23·(1−p)^1.5`, `cy = −4p` (a clear half sun mid-afternoon); and the disk grows to 1.5× by night so the crescent is about the size of the morning sun with its rays.

### Twenty-first round (Yosef): the Mussar chabura moves to the evening break

The day section's 7:55 slot, between Mincha and Maariv, is now "Mussar chabura with Rabbi Stohl" (it was "Shiur Machshava with Rabbi Stohl"); the separate 9:30 pm Mussar chabura is gone, and the chavrusas with community members run 8:20 until 9:30. The semicircle still ends at "9:30 pm": its right-hand label now shows the last item's "Until H:MM" when it has one (else its start time). The chavrusa section's Daily schedule card is unchanged (Shiur Machshava 7:55).

### Notes (2026-12-02)

- The day keeps both Mincha entries, 2:45 pm and 7:40 pm (Yosef).

## Questions and Answers

- **Q:** A section of the Learn page, or its own page?
  **A:** Its own page (Yosef). It's listed under Learn in the menu because the top-level menu is full.
- **Q:** Content in code or the CMS?
  **A:** CMS for every word, date and the schedule, so next summer is an office edit. Photos and videos ship in `public/` for now, and the row can point at Wix URLs instead.
- **Q:** The flyer's "June 16 – July 15" is from the copied 2026 design. Is it this year's?
  **A:** Used as given. `dates` is a CMS field; confirm before release. Confirmed for 2027: June 22 – July 21, changed on 2026-12-02 to June 16 – July 12.

## Open before release

- ~~Confirm the 2027 dates~~ June 22 – July 21 (Yosef, 2026-12-01; set in the CMS). Both flyers re-exported from Canva with the new dates (page 1 of each) as `flyer-2027.jpg` and `chavrusa-flyer-2027.jpg`, new names so browsers don't show the cached old ones; the old files are removed. The application flyer was re-exported again on 2026-12-02 with a new QR code (`flyer-2027b.jpg`, then again with another new QR code as `flyer-2027c.jpg`; previous files deleted). The chavrusa flyer too (`chavrusa-flyer-2027b.jpg`; previous deleted). On 2026-12-02 the dates changed to June 16 – July 12 (CMS `dates`); both flyers were re-exported from Canva with the new dates the same day (`flyer-2027d.jpg`, `chavrusa-flyer-2027c.jpg`; previous files deleted). The application flyer was re-exported once more that day with "In Israel.", "rebbeim" and the written link rckollel.com/summer-kollel (`flyer-2027e.jpg`; `flyer-2027d.jpg` deleted). Still open: the application deadline.
- The second testimonial quote.
- Wix dashboard SEO for /summer-kollel, set right after release (the page has no SEO entry in Wix before that). Text:
  - Title: "Summer Kollel in Israel for Bachurim | RCK Ra'anana"
  - Description: "Spend your summer growing and learning in Israel. RCK's Summer Kollel in Ra'anana: two sedarim a day, shiurim with Rabbi Raphael Stohl, chavrusas with the community, tiyulim and Shabbos in Ra'anana. All expenses paid. For bachurim post-shana aleph and above."
- Email sending (#089: Resend) for the application emails.
- Close applications when they end (`registrationOpen` off, or the application form's `isOpen` off): the strip disappears by itself.
- Switch on the chavrusa form (`summer-kollel-chavrusa` → `isOpen`) 1–2 months before the kollel: the strip comes back with the chavrusa message.

## Verification

Local dev at 1280×800 and 375×812:

- every section renders
- the day runs 8:15 am → 9:45 pm with photo changes, the dusk regrade and the moon
- the testimonial wipes in
- the photo strip drifts on its own and ignores touch (ninth round)
- the Apply pill shows between the opening and the close
- Apply and `#apply` open the layer with "Apply" wording and the eight questions
- a test application saved (`EventSignups`, "TEST application (delete me)"), with the email skipped because Resend isn't configured
- the Learn dropdown, and both banners

No console errors. Not checked on a real phone: autoplay of the background video under Low Power Mode, and the sticky section on iOS Safari.

## Implementation Results

- `6c9a9f5` — built and committed on `trial/event-signup` (2026-12-01); `npm run build` passes. Not released (Yosef: "build but don't publish to the public yet").
- `1c22128` — ninth round: card only, required stars, chavrusa form and section, sharper header (2026-12-01). Built, not released.

## Addendum — published hidden (2026-12-02)

Yosef wants the on-site sign-up forms and the Community page changes published, but not the Summer Kollel page or its banner yet. A code switch, `SUMMER_KOLLEL_PUBLIC` in `src/lib/summer-kollel.ts` (false), hides it on the live site: `/summer-kollel` redirects to `/learn` (302, not a 404, since the site has no styled 404 and the flyers' QR codes may be scanned early), and the menu link, the sky-blue banner and the sitemap entry are left out. The dev server always shows everything. Chosen over a CMS switch (Yosef declined); going public is one line plus a publish. The CMS content (dates, flyers, forms) is already final and unaffected.

## Addendum — private preview link (2026-12-02)

Yosef wants coworkers to see the page without it going public. `wix preview` didn't work for this site (its preview host answers "This domain isn't connected to a site", and the dashboard link needs a Wix login), so the live site has a private link instead: `/summer-kollel?preview=<SK_PREVIEW_KEY>`. The key is a Wix env variable (`wix env set`), never in this public repo. The middleware checks it and keeps it in an httpOnly cookie for 90 days, so that browser sees the page, the menu link and the banner; `?preview=off` clears it. Every response for a preview visitor is `Cache-Control: private, no-cache` (was `no-store` until #095, which made Back/Forward slow on every page) and `X-Robots-Tag: noindex, nofollow`. Everyone else still goes to /learn, and the sitemap still leaves the page out. To retire the link, change or remove the env variable. Submissions from the preview are real (CMS row and emails).

## Addendum — Learn menu opens on click (2026-12-02)

Yosef: clicking "Learn with Us" went straight to /learn, so Summer Kollel could never be picked from the menu. Now a menu whose own page is one of its choices, and that has more than one choice, opens its list on click instead (desktop dropdown and the phone menu's list); hover still opens the desktop dropdown. Today that's only Learn, and only while Summer Kollel shows (private link now, everyone once it's public); for the public it stays a plain link to /learn. Other menus are unchanged.

## Addendum — public (2026-12-03)

Yosef: publish the Summer Kollel page to everyone, but not the campaign page. `SUMMER_KOLLEL_PUBLIC` is now `true`: /summer-kollel, the Learn menu's "Summer Kollel" item (Learn now opens its list on click), the sky-blue banner on home and Learn (applications open), and the sitemap entry are live. The campaign stays hidden by its own CMS switch (`CampaignPage.isLive`); the private preview link (`SK_PREVIEW_KEY`) still shows the campaign to anyone holding it.

## Addendum — hidden again for a week (2026-12-03)

Yosef was asked to hide the whole Summer Kollel page for the next week. `SUMMER_KOLLEL_PUBLIC` is `false` again: /summer-kollel redirects to /learn, and the menu item, the sky-blue banner and the sitemap entry are gone. The private preview link still shows it. The CMS row and the `summer-kollel` sign-up form are unchanged (the form stays `isOpen`, reachable only through the preview). The campaign is unaffected (its own switch). To bring it back: set the switch to `true` and publish, on Yosef's word.

## Addendum — public again (2026-12-03, same evening)

Yosef was then told the page should stay public after all. `SUMMER_KOLLEL_PUBLIC` is `true` again; the page, menu item, banner and sitemap entry are back. Note: while it was hidden, the live site briefly showed the older (public) version for everyone, most likely because someone published from the Wix dashboard while checking the SEO issue. A dashboard publish can put back an earlier headless version; after one, check the live site against `main`.

## Addendum — a second testimonial video (2026-12-23)

Yosef: from the "RCK helped me choose neshama" section, people should be able to click to another video, the 2026 Summer Kollel film (YouTube `5NFfM72wHmk`), with its own quote, "The community was alive!". The section now holds one video at a time, each with its quote; a card ("See next", with the other video's picture and quote) switches between them in place, and leaving a video stops it. YouTube's player loads only when someone presses play (nocookie), so the page is no heavier.

An entry in `testimonials` can now carry `video` (a YouTube link): it shows as a video in the section, and entries without one stay cards underneath. No new CMS field, since `testimonials` is already an array of objects. Until an entry has a link, the 2026 video and quote come from the code's fallback, as the main tagline does.

Same day, Yosef: the 2026 video comes first, and "See next" leads to "RCK helped me choose neshama". Quotes with a video come before the main testimonial.

Same day, Yosef: on phones the "For the community" section ran off the right edge. The two time boxes don't wrap and stretched the grid 16px past the screen; its columns are now `minmax(0, …)` and the times scale with the phone's width.
