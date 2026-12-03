# 089 — Event sign-up on the site, built from the CMS

**Status:** released (2026-12-03). Amended by #096: the skill is now part of `rck-website-uploads` and forms wait for approval as drafts. Amended 2026-12-03 (addendum below): new forms have separate first- and last-name boxes, and always ask phone and email.
**Date:** 2026-12-01
**Author:** claude-session (Yosef directing)
**Related:** #042 (Nedarim Plus card form), #083 (pop-up), #084 (flyer flip and link line), #085 (flyer backdrop)

## Background

Event sign-ups go through Google Forms: people leave the site, land on a plain form, can't see the flyer, and pay at the door. Yosef wants sign-up (and sometimes payment) on the site with the fewest taps, without jumping to another page, and with a form that can be minimized to look at the flyer without losing what was typed. He also wants a skill so he, or someone else with their own Claude, can create a new event's sign-up from a flyer plus a Google Form or a list of questions, without code.

## Design

- **Two private CMS collections** (read/write ADMIN; schemas in `CONTRIBUTING.md`):
  - `SignupForms`: one row per event, holding the flyer reference, `slug`, `isOpen`, `closesAt`, `questions` (JSON array), and the contact line in English and Hebrew.
  - `EventSignups`: one row per sign-up, written by `/api/signup`.
  
  A new sign-up is a new `SignupForms` row. No code and no deploy.
- **Question types** (`QUESTION_TYPES` in `src/lib/event-signup.ts`): `name`, `firstname`, `lastname` (addendum below), `phone`, `email`, `people`, `choice`, `multi`, `yesno`, `text`, `longtext`, `number`, `date`.
  - `name`, `phone` and `email` fill the matching columns. Name is always asked, and phone, email or both (#096; originally name and phone always).
  - `people` is a − / + counter that multiplies prices.
  - `choice` and `multi` options may carry a per-person `price`.
  - Everything else is saved as readable "Question? Answer" lines in `EventSignups.answers`, so the CSV export makes sense.
  - The server re-validates against the row and works out the amount itself. Neither the answers nor the price is trusted from the browser.
- **One page per event: `/events/<slug>`** (`src/pages/events/[slug].astro`). It's the link that goes out on WhatsApp. It shows the flyer with the panel already open. The site pop-up (#083) doesn't render there.
- **After the event** (Yosef asked):
  - The link keeps working. It shows the flyer with "Sign-ups are closed" and a link to upcoming events.
  - The form closes when `isOpen` is unticked, when `closesAt` passes, or, with no `closesAt`, after the flyer's `removeAfter` day (Israel time).
  - The flyer leaves `/events` on its own as before, taking the Sign up button with it.
  - Deleting the form row, or switching off or deleting the flyer, makes the link go to `/events`.
  - Sign-ups stay in `EventSignups` until someone deletes them.
  - On the dev server forms stay open, and `?closed` previews the closed page.
- **`EventSignup.astro`** = flyer + panel.
  - On phones and tablets (<1024px) the panel is a sheet over the flyer. It minimizes to a white bar that names the event, with "Sign up" or "Continue signing up" above the name. Tapping the visible flyer minimizes first, and a second tap opens the lightbox.
  - On computers: flyer left, sticky panel right.
  - The sign-up button is pinned to the panel's bottom (`.su-foot`, it submits via `form=`). While more is below, a fade and a shadow show it (`data-more`).
- **Nothing typed is lost:** a per-event draft in `localStorage` (`rck-signup-draft-<slug>`) survives minimizing, closing and reloading, and is cleared on success. Name, phone and email are remembered (`rck-signup-me`) to prefill the next event.
- **On `/events`** a card whose flyer has an open form gets a gold "Sign up" button instead of its link line. It opens the same component in a full-screen layer and `pushState`s `/events/<slug>`, so Back closes it and a copied link opens the page.
- **English and Hebrew** flip like a two-language flyer (#084):
  - The panel uses the same white `FlipToggle` in its top right, labelled with the other language. It turns halfway, switches language and direction, and turns back.
  - The event's own words come from the row's `*Hebrew` fields (`data-en` / `data-he`). The panel's own words are in the component.
  - The root is a `data-bilingual` card with the flyer's id, so a two-language flyer (rendered with `FlyerFlip`) turns with it.
- **Payment** inside the panel uses the Nedarim Plus card iframe and `FinishTransaction2`, the same protocol and `DonatePage` credentials as #042.
  - `Comment` carries the event name and head count and `Param1` the slug, so payments can be told apart in the Nedarim dashboard.
  - ~~"Pay at the event" is the other choice.~~ Removed 2026-12-01: card only (see the addendum below).
  - The card is charged first, then the sign-up is saved with the returned reference.
- **Organizer emails** (Yosef asked): `SignupForms.notifyEmails` (comma-separated). After each saved sign-up, `/api/signup` sends one email through Resend (`src/lib/signup-email.ts`, same service and `RESEND_API_KEY` as `/api/contact`, #014). The email holds the new sign-up, everyone so far with totals (people, ₪ by card, ₪ to collect; "TEST…" rows left out), and the full list as a UTF-8 CSV attachment with a BOM so Excel shows Hebrew. Since 2026-12-03 the CSV has one column per question of that form (Yosef): `answerColumns` matches the saved "Question? Answer" lines back to the form's questions; a line matching no current question (renamed or removed) goes to an "Other answers" column. The CMS keeps the one `answers` field, since one collection serves every form. One email per sign-up carries both the individual sign-up and the running summary, so no scheduled digest is needed. A failed email never fails the sign-up. The skill asks for the address(es) when it creates a form.
- **Background:** the flyer's own colors, blurred and faded behind the page (a 48px CDN variant, like #085). It is `position: fixed; z-index: -1`. The root must *not* be `isolation: isolate`, or the phone sheet drops under the footer.

## Questions and Answers

- **Q:** Google Forms or on the site?
  **A:** On the site for public event sign-ups. Google Forms stays fine for internal or complicated one-offs, and the flyer link line still accepts Google Form links.
- **Q:** Wix Forms or CMS collections?
  **A:** CMS. The site has no Wix Forms forms, and each event would first need one built in the dashboard by hand. A skill can write a CMS row through the Wix connector, and the collections export to CSV.
- **Q:** Questions as JSON in one field, or a row per question in another collection?
  **A:** JSON (`questions`, Array). The skill writes it, so hand-editing is rare. One row per event keeps an event's form in one place, and a second collection would need ordering and linking.
- **Q:** Settings on the `Flyers` row or a separate collection?
  **A:** Separate (`SignupForms`). A form has its own lifecycle (open/closed, questions) and only a few flyers have one. The first trial build kept them in code, which meant a deploy per event. That ruled it out for a skill.
- **Q:** The sourdough Google Form asked people to "fill out a separate form for each person", and had a "No" answer.
  **A:** Replaced by a `people` counter. "No" was dropped, since someone not coming has no reason to sign up.
- **Q:** Teudat Zehut for payments?
  **A:** Not asked (`Zeout: ""`). It's unknown whether Nedarim Plus accepts a non-donation charge without it. Check with the first real test on the live site.
- **Q:** What a form can't do without code.
  **A:** File uploads, questions that depend on earlier answers, seat limits or waitlists, per-question prices that don't scale with people. The skill should flag these and suggest the nearest supported question.

## Open before release

- The dev server never charges: on localhost the panel is in test mode and pretends the card went through. The first real charge must be a small test on the live site.
- A row's "paid by card" comes from the browser's Nedarim response. Before relying on it, add Nedarim Plus's `CallBack` to a server route to confirm payments, or cross-check with the Nedarim dashboard.
- The Nedarim card box loads in the language the panel had when it first opened.
- **Organizer emails need Resend on the live site.** Check that `RESEND_API_KEY` is set (`wix env`), and that the sending domain is verified in Resend. Without a verified domain, Resend's test sender only delivers to the Resend account owner's own address, not to organizers. Set `SIGNUP_FROM_EMAIL` (or reuse `CONTACT_FROM_EMAIL`).
- Old sign-ups are kept indefinitely. Decide whether to delete personal details some time after an event.

## The skill

Since #096: `flows/signup-form.md` in `skills/rck-website-uploads`, which writes the row as a draft for approval. Originally `skills/rck-event-signup` (README in `skills/`). It finds the event's flyer row (or sends them to `rck-website-uploads` to put it up first), reads the questions from a public Google Form (the `FB_PUBLIC_LOAD_DATA_` JSON in the page, or the page text) or from a list, converts them with `reference/form-schema.md`, reads back in plain words, and writes the `SignupForms` row through the Wix connector. It also changes and closes forms and summarizes `EventSignups`. It works for anyone with the Wix connector and editor access to the site, but only after this code is released: until then `/events/<slug>` doesn't exist on the live site, and the skill says so and stops.

## Verification

Local dev (`npm run dev -- --port 4322`), phone and desktop sizes:

- The sourdough form renders from its `SignupForms` row, converted from the Google Form.
- The sheet minimizes to the named bar, and a draft survives a reload.
- The price follows the head count (₪70 → ₪140).
- A test-mode card sign-up saved a row to `EventSignups` with `amount` 140 computed on the server and the answers as readable lines.
- `?closed` shows the closed page.
- On `/events` the Sign up button opens the layer, the address changes, and Back closes it.
- Hebrew flips the row's own Hebrew wording.

### Addendum: shared layer, button wording, forms without a flyer (2026-12-01, #090)

- The "sign up over the page" layer moved from `events.astro` into `src/components/SignupLayer.astro`, with a `url` prop: `/events/<slug>` on /events, `#apply` on /summer-kollel. A layer whose url is a `#hash` opens on load when the page's address has that hash.
- `SignupForms` gained four optional fields: `submitLabel` / `submitLabelHebrew` (the button, the panel heading and the minimized bar, instead of "Sign up") and `doneTitle` / `doneTitleHebrew` (instead of "You're signed up").
- A form can have no `flyer` when another page hosts it (the Summer Kollel application). Its own `/events/<slug>` link then goes to /events, and it closes only by `isOpen` or `closesAt`.
- The thank-you line shows the head count only when the form has a `people` question.

### Addendum: card only, required stars, chavrusa form (2026-12-01, Yosef)

- **No "pay at the event".** A priced form takes the card in the form; the payment radios are gone and the legend reads "Payment by card *". (Without a Nedarim Plus mosad configured the sign-up is still saved, unpaid.)
- **Required questions carry a red star** after the label; the "(optional)" tags are gone.
- The skill (version 2026-12-02a) asks which questions are required before building a form.
- A second form lives on /summer-kollel: `summer-kollel-chavrusa` (community members asking for a chavrusa with a bachur), created switched off (`isOpen: false`). See #090.

### Addendum: the office always gets the emails (2026-12-02, Yosef)

- RCKollel@gmail.com gets every sign-up email from every form: `OFFICE_EMAIL` in `src/lib/signup-email.ts` is always added to the recipients (deduplicated). `notifyEmails` now only adds people. So a form with no `notifyEmails` (the sourdough trial) still emails the office.
- The skill (2026-12-02b) no longer asks who gets the emails; it asks only whether anyone besides RCKollel should get them too.
- Recipients set (Yosef): the community chavrusa form → also issbern@gmail.com; the Summer Kollel application → also rabbistohl@gmail.com (both rows keep rckollel@gmail.com written in too; harmless).

### Addendum: drafts expire after 10 minutes (2026-12-02, Yosef)

Yosef came back an hour later and his unsent answers were still in the form; he wanted a cap. A draft now carries the time of its last change and is cleared when the form opens more than 10 minutes later (`DRAFT_TTL_MS` in `EventSignup.astro`; first set to 30, then 10 at Yosef's request); drafts saved before this change (undated) are cleared too. Minimizing to look at the flyer, closing and reopening within the 10 minutes still keeps everything. Separate, unchanged: after a sign-up is actually sent, name / phone / email are remembered on that device to prefill the next form (`rck-signup-me`).

## Implementation Results

- `6c9a9f5` — built and committed on `trial/event-signup` (2026-12-01); `npm run build` passes. Not released (Yosef: "build but don't publish to the public yet").
- `1c22128` — ninth round: card only, required stars, chavrusa form and section, sharper header (2026-12-01). Built, not released.

## Addendum — no small label above the form title (2026-12-02)

The small gold label above every form's title ("Sign up", or the form's `submitLabel`, e.g. "Apply") is gone on all forms. Yosef: the title already says what the form is ("Summer Kollel application", "Sign up for …"). The button and the minimized bar still use `submitLabel`; the `kicker` strings stay in the translations, unused.

## Addendum — English-only forms (2026-12-02)

The עברית/English button on a form now shows only when the form has a Hebrew title (`titleHebrew`). Leaving `titleHebrew` empty makes a form English-only. Yosef: the Summer Kollel application doesn't need Hebrew, so its `titleHebrew` was cleared; other forms keep theirs and are unchanged.

## Addendum — thank-you line after sending (2026-12-02)

New optional `SignupForms` fields `doneText` / `doneTextHebrew` (Text): a line of thanks shown under the heading once someone sends the form. Empty means no line, so existing forms are unchanged. Yosef asked for it on the Summer Kollel application: heading "Thanks for applying!", line "Be"H we look forward to being in touch."

The default heading after sending is now "Your form has successfully been submitted" (Hebrew "הטופס נשלח בהצלחה"), replacing "You're signed up" (Yosef, 2026-12-02). The sign-up skill (2026-12-02c) now asks what message people should see after sending, offering that default first.

## Addendum — the four questions every form has, and answer types (2026-12-03)

Helpers miss things a form needs, so the skill now decides them (Yosef):

- **Every new form starts with** first name, last name, phone and email. Name and phone are always required and the helper can't change that; email is required unless the helper unticks it. Two name boxes rather than one, so people give both.
- New question types `firstname` and `lastname` (two boxes). Together they fill the sign-up's Name column, and they go to Nedarim Plus as the first and last name instead of splitting one box at the first space. Forms with the old one-box `name` keep working unchanged.
- **Which answers are required is asked last**, once every question is settled, over the whole list.
- **The skill picks each question's answer type** from what it asks: a fixed set of answers ("Will you be attending?" Yes / No / Maybe) is buttons, never a typed box; open answers are a text or paragraph box. When it can't tell, it asks the helper. Buttons, not a drop-down menu: on a phone every answer is visible at once (Yosef, after seeing them).
- On a paid form, "Free" now shows only on a question where some answer has a price, so a Yes / No / Maybe question doesn't read "Free" on every button.
- A required choice question no longer comes with its first answer ticked, so someone who skips "Will you be attending?" isn't counted as Yes. Only a question with a single answer (the one-price stand-in) comes ticked.
- Tested 2026-12-03 on the dev server with a draft form: two name boxes, "Enter your first name." / "Enter your last name." when empty, Yes / No / Maybe as buttons with nothing ticked and no "Free"; the server joins the names into "Sara Cohen". The test draft was deleted.
