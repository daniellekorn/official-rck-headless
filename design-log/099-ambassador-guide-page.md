# 099 — The ambassadors' guide page (/ambassadors, /ambassadors/he)

**Status:** built locally 2026-12-13, not committed or published. Waiting for Yosef's review. The Hebrew wording is a draft that still needs a fluent reader.
**Date:** 2026-12-13
**Author:** claude-session (Yosef directing)
**Related:** #091 (campaign page), #094 (campaign page in Hebrew), #090 / #095 (private preview cookie)

## Problem

The campaign's ambassadors get their guide as two Canva PDFs (4 and 9 pages). Those are hard to read on a phone, and nobody can copy a message out of them. Yosef wants one page, open only to ambassadors, that:
- walks them through the guide with a good flow;
- has buttons at the top to jump to any section;
- will later hold a question bot.

He wants a version in each language, like the campaign page.

## Decision

- **Two addresses, one component:** `/ambassadors` and `/ambassadors/he` both render `src/components/AmbassadorView.astro` with `lang`. This follows the pattern from #094: Hebrew sits on `<main dir="rtl">` only, and an "עברית" / "English" switch keeps the reader at the same section.
- **The link plus a code.** The address can be shared freely. Each ambassador also gets a code.
  - The code is the Wix environment variable **`AMBASSADOR_CODE`**, so it can be changed in the dashboard without any code change. Matching ignores case and spaces.
  - A correct code sets an httpOnly cookie holding a SHA-256 hash of the code, never the code itself. When the office changes the code, every old cookie stops matching and the page locks again.
  - The check runs on the server (`src/lib/ambassador-access.ts`), so the guide's content never reaches someone without the code.
  - On the dev server, with no variable set, the code is `ambassador`.
  - These pages are always `noindex` and `private, no-cache`.
- **Without the code:**
  - a full-screen campaign background;
  - the code box;
  - "Not an ambassador yet? Sign up" (CauseMatch's sign-up, `ambassadorUrl`);
  - "Back to the campaign page".
  A wrong code shakes the box and says so.
- **The guide, in the order of the 9-page Canva guide:**
  1. Why it matters
  2. Get ready
  3. Who to ask
  4. How people give
  5. Day by day
  6. The phone call
  7. Messages
  8. Questions
- **How the page works:**
  - A sticky row of section buttons shows which section you are in, and scrolls sideways on phones.
  - Every ready-made message has a **Copy** button. Copied messages keep `[Name]` and `[page link]` for the ambassador to fill in.
  - Phone numbers are tap-to-call.
- **Content lives in code** (`src/lib/ambassador-guide.ts`), in English and Hebrew, like `campaign-he.ts`. This is a short-lived page for two weeks a year, and the Canva guides are the source. It isn't worth adding CMS fields until the office asks to edit it. Dates, amounts and contact details come from the `CampaignPage` row where it has them.
- **The question bot** gets a marked place in the last section: "Ask a question — coming soon". It will be wired up once an Anthropic API account is chosen. That plan is unchanged: Haiku 5.5, answering from one fact sheet (`campaign-bot/campaign-facts.md`).
- **The way in from the campaign page:** under "Become an ambassador now" on both campaign pages, a quieter line reads "Already an ambassador? Open your guide →".

### Alternatives considered

- **A Wix members area / log-in per ambassador.** Too heavy for 50 people over two weeks, and each would need an account.
- **A secret link alone.** Links get forwarded, and it can't be changed without changing what's been sent.
- **A client-side code check.** The guide would be in the page for anyone who looks at the source.
- **Embedding the Canva PDFs.** Not readable on phones, and nothing can be copied out of them.

### Limits

- A single shared code: anyone given the code can pass it on. Changing `AMBASSADOR_CODE` locks everyone out until they get the new one.
- No limit on guesses. The wrong-code answer is slowed slightly. With a code of 8+ characters this is fine for a two-week page.

## Implementation Results

Built 2026-12-13. Not committed or published: Yosef reviews first. Checked on the dev server at 1280px and on a phone (375px), in both languages:
- **Locked screen:** a wrong code gives the error and the shake. The dev code opens the guide, and one code opens both languages. Sign-up and back links are in place.
- **Section buttons:** the row follows the site menu as it slides, marks the current section, and jumps on click.
- **Copy buttons:** work.
- **Hebrew:** right to left, with `90+` kept left to right.
- **Layout:** no sideways scroll on phones.
- **Campaign page:** shows "Already signed up as an ambassador? Open your ambassador guide →" under the sign-up button.
- **Type check:** only the existing `index.astro` error.

Before publishing:
- set `AMBASSADOR_CODE` in the Wix dashboard. Without it, the live page stays locked to everyone.
- `npm run check:design-log` flags `AMBASSADOR_CODE` only because the new files aren't in git yet.

**Restyle, 2026-12-13 (Yosef: "looks too AI").** The page now uses the campaign page's look:
- **Corners:** nearly square (0.125rem) on buttons, tabs, labels and fields; 0.5rem on boxes.
- **Removed:** arrows, round number badges, tick circles, the star, the timeline dots and the frosted-glass card.
- **Lists:** marked with the campaign page's short gold line.
- **Opening:** the campaign page's spring-green background with a pale glow behind the logo, so the dark-green logo reads.
- **Locked screen:** the code box sits on a light card for the same reason.

**Swipe cards, 2026-12-13 (Yosef: "too overwhelmingly long"). Superseded the same day by the campaign-style rebuild below.** Sections 1–7 each became one row of cards. Readers swipe sideways, or tap the gold bars under the row.
- **How many show:** three cards at a time on a computer, two on a tablet, and one plus the edge of the next on a phone.
- **What changed in the content:** nothing was cut; it's only regrouped. The day-by-day plan was briefly three cards; it went back to rows (see the follow-up below).
- **Questions:** that section stays as two boxes.
- **The bars:** the script builds them, so their styles are `:global`.
- **Result:** the page is about 7,400px tall on both phone and desktop.
- **Rejected alternatives:** full-screen slides (harder to scan) and fold-open sections.

**Follow-up, 2026-12-13.**
- **Card heights:** cards in a row are all the same height again, at Yosef's choice.
- **Section numbers:** the "01, 02" style became a single handwritten, slightly tilted digit, in the same fonts as the campaign page's "Coming Soon!" / "בקרוב!" note:
  - English uses the handwriting font stack ("Bradley Hand" and so on).
  - Hebrew uses Gveret Levin, loaded for the digits only.

**Follow-up, 2026-12-13 (2).**
- **Day by day:** back to one row per day, top to bottom, with launch day highlighted. Yosef found it clearer than cards. The golden rules sit under it. `days.groups` is no longer used.
- **Phone script:** [Name] in "Say it in your own words" is now a box to type in. Copy takes the text with the name filled in, and Clear empties the box.
- **No pop-up:** the site's pop-up flyer doesn't show on `/ambassadors` or `/ambassadors/he`. It's a private tool page, so it's skipped in `PromoPopup.astro` the same way event sign-up pages are.
- **Ways to give, by country:** checked against https://causematch.com/rck2026 (13 Dec).
  - Israel and the US give on the ambassador's CauseMatch page (ILS or USD).
  - The UK gives through Achisomoch.
  - Canada gives through Israel Gives. This is new: the guide had Israel Gives with no country. "How people give" now has a Canada card, and the bot's facts (`campaign-bot/campaign-facts.md` §6a) have the full table.
- **Messages fill in:** the messages' [Name] and [page link] are now boxes to type in, and [at the shiur / …] is a dropdown. Each card has Copy and Clear.
  - Boxes for the same placeholder share their value within a section, so a name or page link typed once fills all nine messages. Clear empties those boxes in every message.
  - Nothing typed is saved: a reload empties the boxes.

**Campaign-style rebuild, 2026-12-13 (Yosef: "still looking too AI... more like the campaign page", "cut down, never compromising on important info").** The guide now uses the campaign page's own patterns, and the swipe cards and boxed cards are gone:
- **Layout:** open two-column sections, with text set straight on the background.
- **Why it matters:** a real photo (`shiur.jpg`). The numbers are the campaign page's own band (`ImpactStats` with the CampaignPage stats), replacing the guide's four stat tiles.
- **Headings and labels:**
  - leaf-green Oswald subheads;
  - gold-dash lists;
  - square chip labels;
  - underlined tabs for the section links and for the messages, which now show one message at a time;
  - a forest band with one row per donor country for "How people give";
  - the campaign page's yellow "Coming Soon!" sticky note where the bot will go.
- **Removed duplicates:**
  - the separate "If you do one thing" box, now folded into step 3;
  - the step-3 name list, which repeated Who to ask;
  - the "RCK in three sentences" label;
  - the four stat tiles.
- **Kept:** every date, link, receipt rule and message.
- **Follow-ups the same day:**
  - the three opening facts are back in boxes;
  - the intro line ("Last year, ambassadors raised 97.4%...") is gone;
  - the section buttons are square buttons with a "Jump to" label and handwritten numbers;
  - the talking points now read "Refer to the Kollel as RCK" and "Explain the impact RCK is having on people, on the community and on you", the shekel-amounts point is gone, and "Name RCK's rabbonim" became "RCK is unique: a community kollel model, but in Israel!" (also in the bot's facts §5.7);
  - "Your line" is now "Find your line - use it everywhere. For example:".
  - the photo and the numbers band are gone from "Why it matters": the campaign page's numbers (still the CMS stats) now sit inside the "Explain the impact" point, and the example line and the "Your line" box sit to the side of the text, starting level with the paragraph (below it on phones);
  - under the example, a "Your line" box where ambassadors write their own line. It is kept in that browser (`localStorage`, key `rck-ambassador-line`) until they press Clear or empty the box. It is the only thing the guide saves; the message fill-ins are still not saved.
  - a fourth talking point: "Something for everybody: RCK has shiurim and programs for men, women and children - and is always adding more!"
  - Get ready: step 1 is now "Set up your page and set your goal", shown faded with a big hand-drawn tick (done at sign-up; `done: true` in the guide data); step 3 is "Compile a list of 20 names".
  - Get ready ("Three steps before you begin:"): 1 set up your page and goal (ticked as done), 2 "Create your personal tagline and go-to message", 3 compile a list of 20 names. "Give first" and "Set your goal" are gone.
  - Who to ask: the subtitle is gone. "Are you a new or returning ambassador?" with two buttons. New shows how to build a list; Returning opens with "We'll send you your list from last year" and adds last year's donors to the list and to the top of the order. The choice is kept on the device (`localStorage`, key `rck-ambassador-type`).
  - How people give: a gold note under Israel and the US for when a donor gets stuck or is asked for an ID number: they're paying in shekels (which needs a teudat zehut) and should switch to USD. Also in the bot's facts §6a.
  - "The phone call" and "Messages" are one section, "How to ask" (#ask), so the guide has seven sections. Typing a name in the phone script now also fills the [Name] boxes in the messages, since they share a section.
  - How people give: the name-in-the-note explanation moved up, as a box between Israel and the US and the other options ("Pounds, Canadian dollars or a bank transfer?"), and it says why: the CauseMatch page takes only dollars and shekels. The opening paragraph names the RCK Summer Kollel.
  - How people give is light now (pale green, no dark band). A white panel for Israel and the US, with the two currencies (USD and ILS, each with its receipt) side by side and the "if a donor gets stuck" note under them. Then "Any other currency, or a bank transfer" with the name-in-the-note explanation, and three cards side by side: UK, Canada, Bank transfer, each with its link or details and a Copy button. Guide data: `give.main` and `give.others` replace `give.ways`.
- **Review pass, 13 Dec 2026 (evening):**
  - the opening's "Start the guide" button is now "Download a short PDF guide". The PDF paths live in `GUIDE_PDF` (`ambassador-guide.ts`); until a file is set, the button reads "PDF coming soon";
  - on phones, the row of section buttons is replaced by one line that rolls (like a rolling pin) from "Jump to" to the section being read. Swiping it up or down goes to the next or previous section; tapping it opens the full list;
  - the example line and "Your line" box sit in one soft panel; Copy for the example is a text button;
  - Who to ask: the buttons read "New ambassador / Click here" and "Returning ambassador / Click here" (the question above them is gone); the notes are plain text with a bold lead, no box;
  - How people give: back on the opening's green (lighter than the old dark band), one drop-down per way to give (Israel and the US open at first; any or all can be open), with the "any other currency" note between the first and the rest;
  - Day by day: the schedule starts with "Now until the dinner" (the CauseMatch page is already taking gifts) and drops Fri 25 and Motzei Shabbos 26. Each row has its dates, and the row for today (Israel time) gets a fine gold line and a "Today" tag; launch day keeps only its badge. Also in the bot's facts §5.5;
  - How to ask: the section subtitle and the phone call's subtitle are gone.
- **Review pass, 13 Dec 2026 (late):**
  - Day by day is a three-week calendar on screens 900px and wider (Sunday to Shabbos, from December 13; the plan's `from`/`to` dates place each item, and items spanning days stretch across them). Phones keep the list. Today is marked in the campaign green in both (a dot by the date in the calendar). The golden rules sit under the calendar in two columns;
  - launch day's badge sits on the day's line, or right under it, never indented;
  - the opening's date boxes take "|" in their text where a phone breaks the line; on phones "Every gift doubled" is one centred line;
  - the phone section list is slightly see-through;
  - text buttons (Copy, Clear) have no underline;
  - bot facts: gifts are accepted already, and for a few days after the close.
- **Calendar, second pass (13 Dec 2026):** the calendar shows Sunday to Thursday only (nothing in the plan falls on Friday or Shabbos), so rows are shorter and January 1–2 are gone; each date carries its day name; every item is white, and today is marked only by a green dot by the date (the phone list keeps the green row). The golden rules moved to the top of How to ask, above the phone call.
- **Calendar dropped (13 Dec 2026):** Yosef preferred the list, so Day by day is the list on every screen (today's row in green); the calendar entries above no longer apply. The golden rules stay at the top of How to ask.
- **How to ask rebuilt (13 Dec 2026):** golden rules rewritten (personal message "voice note, text or call"; "Focus on the opportunity, not a favor"; "Reach out to your closest five" dropped). The phone call and messages are one block: the ways to ask down the side ("Out loud": phone call, voice note; "In writing": first text, reminder, final hours, WhatsApp group, social media post), the chosen message in an editable box. Edits are kept per message in `localStorage` (`rck-ambassador-msg-<lang>-<id>`); "Back to the original" forgets them; Clear empties the box. Their name and the ambassador's page link are typed once above; Copy puts them in place of `[Name]` / `[your page link]` (`[שם]` / `[הקישור לדף שלכם]`); the link is kept in `localStorage` (`rck-ambassador-link`). Dropped: the personal version, before Shabbos, Motzei Shabbos, the thank-you, and "When to pick up the phone". Messages point to rckollel.com. Data: `ask.list` in `ambassador-guide.ts` (the `call` and `messages` objects are gone). Bot facts §5.6 and §7 match.
- **How to ask, live fill-in (13 Dec 2026):** the name and page link now appear in every message as they are typed (each box keeps its template with the placeholders behind it; the typed name, as a whole word, maps back to `[Name]` when the box is edited). The link has a "Clear link" button and the note "Your link is kept on this device"; the "Copy puts these in" note is gone. "Then wait for the answer" is gone; "If they say maybe" ends "Then set a reminder to call back." Written messages end "To get a better sense of the amazing things RCK is doing: rckollel.com". New golden rule: "Make it personal: share why RCK matters to you, and why it's a great opportunity."
- **How to ask, redesigned (13 Dec 2026):** the messages sit in one green panel (the opening's green). Down the side: the hint, the ways to ask in big type (the chosen one white with the gold dash), and the page link as an underlined field with "Clear link". Beside it, a phone: a "To:" bar with their name (and a gold circle with its first letter), then the chosen message as an outgoing chat bubble you can type in, with Back to the original, Clear and a round Copy button. "If they say maybe" is a reply bubble under the phone call. Links in the bubble are underlined. Phones stack the panel.
- **Golden rules and the line (13 Dec 2026):** the golden rules are a short numbered list (handwritten numbers), with the title beside it on wide screens. The example line is a quotation card in the opening's green with a large gold quote mark and a round Copy button; "Your line" sits in the white part below it.

## Addendum: RCK Bot (14 Dec 2026)

- **The Questions section is gone.** In its place, **RCK Bot** sits in the corner of the unlocked guide (`src/components/AmbassadorBot.astro`): a mini soda bottle of cola with an RCK label and fine print. Its eyes follow the mouse, it leans toward the cursor, hops when the mouse comes close, wiggles at a fast pass or a quick scroll, and amuses itself (hop, wiggle, flip, look around) when left alone. Every visit greets with a speech bubble straight away (minimizable; changed 14 Dec from first-visit-only); clicking the bottle pops its cap and opens the chat. Phones get the chat as a bottom sheet. Reduced motion turns the movement off.
- **The chat** keeps the conversation only in this browser tab (`sessionStorage` `rck-bot-chat`); nothing is stored on the server. Starter questions, a "New chat" button, and a "Prefer a person? Rabbi Dovid Horwitz" line (WhatsApp and phone) under the box.
- **The endpoint** `src/pages/api/ambassador-bot.ts` answers only visitors holding the ambassador cookie, with **Claude Haiku 5.5** (`@anthropic-ai/sdk`), streamed, thinking off, low effort, at most 900 tokens per answer, the last 12 turns, a light per-visitor brake (40 requests per 10 minutes). The key is the Wix environment variable **`ANTHROPIC_API_KEY`**; without it the bot replies "not switched on yet" with Rabbi Horwitz's number.
- **What it knows**, in order of trust: the live guide (`GUIDE`, both languages, so edits to the page reach the bot automatically), the campaign page (`getCampaignPage()`, so CMS edits do too), `campaign-bot/campaign-facts.md`, and `campaign-bot/site-facts.md` (a hand-written summary of the website, 13 Dec 2026). Its rules are `campaign-bot/bot-instructions.md`. It links to the website's own pages wherever they help.
- **Settled with Yosef (13 Dec 2026):** the name is "Torah Together" only; dinner reception 19:15, free, anyone who registers (link: /campaign#dinner); the campaign closes at midnight Israel time at the end of Tuesday 29 December; the goal is ₪2,000,000; for every shekel or dollar given RCK has raised a matching one from generous sponsors, thanked at /campaign#thanks.
- **Sign out (14 Dec 2026):** adding `?signout` to the guide's address (`/ambassadors?signout`, `/ambassadors/he?signout`) deletes the access cookie and shows the locked screen again, for shared devices and for checking the sign-in page. The language buttons now carry the campaign page's half-arrows icon.
- **No Anthropic SDK on the server (14 Dec 2026):** the first release with `@anthropic-ai/sdk` took the whole live site down (500 on every page) for about three minutes; the SDK pulls `node:child_process`, `node:fs`, `node:worker_threads` and more into the server bundle, which the Wix runtime can't load. Rolled back, then `/api/ambassador-bot` was rewritten to call the Messages API with plain `fetch` and read the stream itself. Before adding any server dependency, build and compare the `node:` imports in `dist/` against the last good build (`wix preview` doesn't work for this site, see #090).
- **No `clientAddress` on Wix (14 Dec 2026):** reading Astro's `clientAddress` throws on the Wix runtime, so `/api/ambassador-bot` answered 500 to everyone. The brake now reads `cf-connecting-ip` / `x-forwarded-for` first and tries `clientAddress` only inside a `try`.

## Addendum — automatic end on January 1 (2026-12-14)

See [#101](101-campaign-automatic-end.md). From `campaignEnd` (default 2027-01-01, midnight Israel time) the campaign is off as if `isLive` were unticked, and `isLive` off now also closes the ambassadors' guide (both languages → /donate) and stops the bot answering. The private preview link still opens everything.
- **Phone fixes (14 Dec 2026):** the bottle's gradients and clip path now live in their own zero-size `svg.rbot-defs`, never hidden; on phones the corner bottle is `display:none` while the chat is open, and gradients inside it stopped painting, so the header bottle showed white with a stray cap rim. Phone scroll bubbles are larger (20–28px), five in the first 0.65s of scrolling down, then another burst every ~1.8s while it continues.

## Addendum: the PDF guides (14 Dec 2026) — released 2026-12-14 (Yosef: "Commit and publish"), commit 29936f1

- **The "Download a short PDF guide" button now works** in both languages. The files are Yosef's 4-page Canva guides ("NEW Ambassador guide 2026, 4 pages", English `DAHdrxuq8Bw`, Hebrew `DAHdr8p4DPo`), exported as PDF (regular quality) and saved as `public/ambassadors/rck-ambassador-guide-2026.pdf` and `…-2026-he.pdf`; `GUIDE_PDF` points to them.
- **Links in the PDFs are clickable.** Canva's export had none, so link areas were added over the printed addresses afterwards (PyMuPDF): every `rckollel.com/campaign` (→ `/campaign`, or `/campaign/he` in the Hebrew file), the Achisomoch line (→ donate.achisomoch.org/1164) and the Israel Gives line (→ `GIVING_LINKS.israelGives`). Phone numbers are left as plain text.
- **If the Canva guide changes,** export it again and re-add the links; a fresh Canva export has none.
- **Limit:** files in `public/` aren't behind the ambassador code. Anyone with the exact address can download them. They hold nothing that isn't on the public campaign page except the ready-made messages.
- **Friendlier bot (14 Dec 2026):** `bot-instructions.md` gained a "Your personality" section (cheerful, encouraging, WhatsApp-friend tone, at most one emoji), natural-Hebrew rules (plural address, "RCK" never "ה־RCK"), and "Giving: get these right" (Achisomoch takes pounds; give bank details directly; one clear way per donor). The fact sheet's bank-transfer row now says Rabbi Horwitz is for the receipt, which the bot had read as "ask him how to pay".
- **The bot reads the whole live site (14 Dec 2026):** `src/lib/site-knowledge.ts` gathers what every public page shows from the same CMS loaders the pages use (home, learn, events, past events, davening, this week's computed weekday and Shabbos times, youth, team, community, Summer Kollel, donate, contact, WhatsApp groups, history, Torah sheet titles), strips media and bookkeeping fields, and turns rich text into plain text. Flyers are pictures, so each flyer image is read once by Claude Haiku 5.5 (vision, by URL) into `flyerSays`, kept in server memory by image URL; a changed flyer has a new URL and is read again. The bundle (~33k characters before flyer wording) is kept 10 minutes, or 1 minute while flyer reads are still pending (the first build waits at most 9 s for them). An unreadable flyer isn't retried until the server restarts. Source order for the bot: guide, campaign page, fact sheet, live website, then `site-facts.md`, now "notes from the office" for what the site doesn't say. Alternatives considered: hand-copying page text into site-facts.md (goes stale the moment the office edits), and storing flyer transcriptions in the CMS (more work for the office).
- **Saved flyer readings (14 Dec 2026):** `campaign-bot/flyer-readings.json` holds the bot's reading of every flyer on the site, keyed by image URL. The server starts with it, so a restart costs nothing and the first answer isn't slowed; only new or changed flyers (new URL) are read live. `npm run bot:flyers` refreshes the file: it signs in to the live guide with `AMBASSADOR_CODE` from `.env.local` and calls `GET /api/ambassador-bot?flyers=1` (same code check as the bot), which reads any new flyers with the key that stays in Wix and returns the readings for the flyers now on the site, so flyers that are gone drop out of the file. Commit and publish after refreshing. The bot's instructions also gained a natural-English rule to match the Hebrew one.
- **Rabbi Horwitz only for the campaign (15 Dec 2026, Yosef):** answers no longer end with his details. The bot gives them only for campaign and fundraising questions it can't answer, when something went wrong, or when someone asks for a person about the campaign; general RCK questions go to the contact page or the person the site names. The error line no longer mentions him, and the campaign-over line points to the contact page. The fixed "Prefer a person?" line under the chat box is unchanged.
- **Shabbos times stated plainly (15 Dec 2026):** asked in Hebrew when Mincha is, the bot gave the right time but said it didn't have this Shabbos's. The office notes still told it weekly times were left out, and nothing told it which Shabbos is coming. Both notes are corrected, and every request now carries the coming Shabbos's parsha, date and times from `getComputedShabbosSchedule()` next to the current date.
- **Answer language and weekday times (15 Dec 2026):** live tests showed some Hebrew questions answered in English, and the days of the week mixed up in Hebrew. The server now decides the answer's language from the question's letters (the page's language breaks a tie), and each request also carries today and tomorrow in both languages and this week's weekday minyanim.
- **The bot thinks before answering (16 Dec 2026, Yosef):** adaptive thinking at medium effort, still Claude Haiku 5.5, replacing "thinking off, low effort, at most 900 tokens". Some Hebrew answers contradicted themselves or ignored the instructions (candle lighting, giving from London, chavrusa). The thinking isn't shown; the typing animation covers the wait. The limit is now 4,000 tokens because thinking counts toward it. If Hebrew is still weak, the next step is a stronger model, at a much higher price per question; ask Yosef first.
- **Faster answers (16 Dec 2026, Yosef: too long a wait):** medium effort took 3 to 12 seconds to start. Thinking stays on, now at low effort; the campaign page is read once per question instead of twice; and when the 10-minute copy of the website expires, the old copy (up to an hour old) answers while a new one is built.
