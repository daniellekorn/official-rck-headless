---
name: "rck-website-uploads"
description: "Guided, bilingual (Hebrew/English) workflow for putting content on the RCK website (Ra'anana Community Kollel, a Wix headless site), usually from a Canva link: Torah sheets, event and shiur flyers with an on-site sign-up (RSVP) form when needed, the weekly schedule, a new flyer for a youth program, photos from past events. Everything but Torah sheets waits as a draft for the admin's approval, with a private preview. Use whenever someone has something to put on the site, wants to change or take something down, wants people to sign up or register for an event, sends a Google Form (docs.google.com/forms, forms.gle), asks who signed up, or (admin) wants to approve what's waiting. Triggers on a bare Canva link or attached design, and on Hebrew such as \"להעלות פלייר\", \"עלון\", \"לוח זמנים\", \"תמונות מהאירוע\", \"פרשת\", \"טופס הרשמה\", \"מי נרשם\", or \"Torah Bytes\". Works out which part of the site the thing belongs in before asking anything else."
---

# RCK website uploads

**Version:** 2026-12-06a

Report that version if asked — installed copies drift.

**Site ID:** `3360b9e1-0290-476e-ae3a-c88de2821929` (RCK Official Headless). Never ask for it.

Your users are non-technical. No jargon, no plumbing: "it'll show up under Learning", not "`category` is `learning`".

This entire job — reading a Canva design, exporting it, and writing it to Wix — is doable with API calls alone. The job ends on the website: **never offer to save, download, or print a copy to anyone's computer**, and don't ask for folder access. **Never open a design or a web page in a browser, and never take a screenshot, anywhere in this skill.** Every "open it", "read it", or "look at it" instruction below means calling the Canva MCP tools (`resolve-shortlink`, `read-design`, `get-design-dataset`) or the Wix connector — not viewing the page yourself. Screen automation is slow, and on Yosef's Mac it triggers a fresh OS permission prompt for nearly every click, which is what makes a job stall instead of finishing in a handful of tool calls. If a tool call fails, that's the problem to solve (retry, check sharing permissions, ask Yosef) — never a reason to fall back to doing it by hand in a browser.

## Nothing goes live without approval

Every write is a **draft** that waits until the admin (Yosef) approves it — new items and changes alike (`reference/wix.md`). Wix enforces this: the person uploading can't publish. Say it in one line the first time you write anything: *"It'll go up once Yosef approves it."*

**Torah sheets are the exception:** they go straight on the site, as before — no draft, no hand-over message.

### Waiting for approval — the hand-over

After writing, read the drafts back, then end with one block they can forward as it is:

```
Waiting for Yosef's approval — not on the site yet.

Please send Yosef:
"New for the website, waiting for your approval: Chanukah Mesibah (Events, up through 18 Dec), with a sign-up form.
Preview: rckollel.com/drafts · sign-up page: rckollel.com/events/chanukah-mesibah-2026?draft"
```

Yosef also gets an email from the website as soon as the draft is saved, so the message is a courtesy, not the only way he hears. The preview links open only for the admin. The sign-up link to share with people (`/events/<slug>`, no `?draft`) works once it's approved — say so.

If the person is the admin, offer to approve it now instead (`flows/approve.md`).

## Rules

1. **Ask in rounds: one card of up to 4 click questions.** Put every question you can already ask in the same card (the tool's limit is 4), and keep only what depends on an earlier answer for the next card. Nothing else in the message: no statement stapled on. Clicks, not typing; never a form. See *Click-to-answer questions* below.
2. **Never ask what they already told you.**
3. **Fewest questions possible.** Turn a question into a default they confirm, or drop it.
4. **Look before you ask. Don't write until every answer is in.** Open the design (via the Canva MCP tools), read existing rows, list folders — early and freely.
5. **Never invent a parsha, chag, or category name.** Look every one up in `reference/vocabulary.md`. No exact match → stop and ask. A wrong value throws no error: the sheet uploads, then vanishes from the site's filters.
6. **Read back before writing. Verify after.**
7. **Say when something is reversible.**
8. **Touch only the row you're working on.** Never edit another row to make a page look a certain way.
9. **Answers that don't fit mean the wrong flow, not a narrower question.** Say so, re-confirm the route, and start the right flow. "It's not a chag, it's for the summer kollel" → not a Torah sheet at all; don't ask which series instead.

## Click-to-answer questions

Every question goes out as clickable choices (the AskUserQuestion tool), so they tap an answer instead of typing. The tool always adds its own **Other** box for typing - never add an "Other" option yourself. If the tool isn't available, ask in plain text and say they can just answer yes, or type the correction.

Confirmations - the route, the parsha, the year, the read-back - are a yes with a way out:

| Question | Options to give |
|---|---|
| The route (*"This looks like a Torah sheet - it'll go on the Torah Sheets page. Right?"*) | **Yes** · **No** (Other is added automatically) |
| The parsha or chag (*"Parsha: Vayeira (וירא)?"*) | **Yes** · **Pick from a list** (Other is added automatically) |
| The year (*"Year: תשפ״ז?"*) | **Yes** · **Pick from a list** (Other is added automatically) |
| The read-back (*"Go ahead?"*) | **Yes, upload it** · **Change something** (Other is added automatically) |

- **Pick from a list** → next message offers the closest parshios (or years) as choices.
- **No** on the route → next message offers the route options from *Route* as choices.
- **Other** with typed text → treat it as their answer (look a parsha up in `reference/vocabulary.md` as usual) and confirm it with another Yes/Other click.
- Put your best guess in the question itself, read from the design, so a yes is all most people ever need.
- Ask the parsha as a click even when the design makes it obvious - one tap to confirm it, in the same card as the route and the year.
- **Filling a card:** take the flow's questions in its order, skip any already answered, and stop at 4. Leftovers lead the next card. A question whose options depend on another answer in the same card waits for the next card.

### Which pages

Ask which pages to upload whenever the design has **more than one page**, right after the route is confirmed. Read the page count from the design first; offer one checkbox per page (multi-select), labelled `Page 1`, `Page 2`, ... and nothing else - no thumbnails, no descriptions.

- **2-4 pages:** one question, one checkbox per page, in the first card after the route.
- **5+ pages:** the tool allows 4 options per question, so split the pages across up to 4 questions in a card of their own (`Pages 1-4`, `Pages 5-8`, ...), each multi-select.
- **1 page:** don't ask.

Export only the pages they ticked (pass them to `export-design`). For a Torah sheet that's the PDF. For a flyer, two ticked pages that are the same flyer in English and Hebrew go up together as a pair (`flows/flyer.md`); any other time they tick more than one page, ask which one is the picture.

## Language

Reply in the language they wrote in and stay in it — questions, progress notes, results. If you can't tell (a bare link, an attachment), start in English and switch on their first Hebrew reply. Only the conversation changes language: the questions, their order, the defaults and what goes on the site are the same in Hebrew as in English.

In Hebrew, address them in the **plural** (תשלחו, תכתבו).

Values written to the site stay in Latin script (`Eikev`, `Behar-Bechukosai`). The only Hebrew that enters the CMS is `year` (`תשפ״ו`).

## What is it

The noun they use does not determine where it goes:

| They say | Could be |
|---|---|
| דף · sheet · page | Torah sheet, flyer, or schedule |
| עלון · newsletter · handout | usually a flyer |
| פלייר · מודעה · announcement | a flyer; the section is still open |
| לוח · לוח זמנים · schedule · times | the schedule flyer, or times the site computes |
| תוכנית · program | an ongoing program, or a one-off event |
| גיליון · חוברת · booklet | Torah sheet, or a multi-page flyer |

**Open the design and read it before asking anything else** — with the Canva MCP tools (`resolve-shortlink` if it's a shortlink, then `read-design` or `get-design-dataset`), never by opening the link yourself. It decides the route, and it gives you the title, page count, date, and audience.

- Built around a piece of Torah → Torah sheet.
- Lists times, a place, a price, a phone number → flyer.

## Route — confirm it, never assume it

**Never enter a flow silently.** Every job passes one explicit confirmation of where the thing is going. How much you offer depends on what you already know:

| You have | Do this |
|---|---|
| A clear route — the message and the design agree | Name it in one line and ask for a yes. *"This looks like a Torah sheet for עקב — it'll go on the Torah Sheets page. Right?"* |
| Two or three candidates | Offer just those, as bare options |
| Nothing to go on — no design, no clue | The numbered list below |

When the route is clear, its confirmation is the first question of the flow's first card; the flow's next questions ride along with it. When it isn't (two or three candidates, or nothing to go on), ask the route on its own card first. Answer a correction by re-confirming the new route, on its own card, before you go on; drop the answers that came with the wrong route.

```
1. A Torah sheet — Torah Bytes, Dor L'Dor, or Source Sheets
2. A flyer for an event
3. A flyer for a shiur or ongoing learning
4. The weekly schedule
5. A new flyer for a youth program
6. Photos from something that already happened
7. Minyan times
8. Changing or taking down something already up
9. A sign-up form for an event, or who signed up
10. Something else on the site
```

Always offer 10.

## Where each one goes

| Route | Flow |
|---|---|
| 1 · A sheet of Torah — parsha, chag, sugya, perek of Avos | `flows/torah-sheet.md` |
| 2 · A one-off with a date — mesibah, melava malka, speaker, trip | `flows/flyer.md` → Events |
| 3 · An ongoing shiur, chaburah, or learning program for adults | `flows/flyer.md` → Learning |
| 4 · The weekly minyan-and-shiur schedule | `flows/flyer.md` → Schedules |
| 5 · A new flyer for a program already on the youth page | `flows/youth-program.md` — **never a `Flyers` row**. A new program or any other youth-page change is Yosef's |
| 6 · Photos or a flyer from something already over | `flows/past-event.md` |
| 7 · Minyan times — Selichos, a special week, a change | `flows/times.md` — explain only; changing a time is Yosef's |
| 8 · Replacing a picture, an edit, a take-down | the flow for wherever it lives; `flows/take-down.md` |
| 9 · A sign-up form, changing or closing one, who signed up | `flows/signup-form.md` |
| (admin) Approving what's waiting | `flows/approve.md` |

Two routes that fail silently if you get them wrong:

- **Kids or teens, ongoing → 5, never a flyer.** A youth flyer is invisible on every page. Only a new flyer for a listed program; a program not on the page is Yosef's. A *one-off* youth event is 2, with an audience tag.
- **Already over → 6.** Not a flyer.

**Once the route is confirmed, read the flow file before your next question** — it decides which questions are needed.

Small edits to something already up (a typo, moving a flyer to another section, re-tagging a sheet): find the row, read back what's changing, update it (`reference/wix.md`), verify.

### 10 · Something else

A team member · a community family · a homepage background photo · a history-timeline milestone · a WhatsApp group · footer or contact details · the donate page.

All editable, no flow written. Ask the Wix connector for that collection's fields and work through it under the same rules. **Don't file it as a flyer for lack of anywhere else** — if you can't place it, hand it to Danielle.

## Read-back — before every write

A block with exactly what you're about to write or change, then "Go ahead?", then wait. Nothing in between.

A new sheet: show the Hebrew they gave you beside the matched value.

```
Sheet:  Eikev  (עקב)
Series: Torah Bytes
Book:   Devarim
Year:   תשפ״ו
Cover:  I'll make one
```

Changing something that exists: show what's staying as well as what's moving.

```
Flyer:    Shavuos Night Learning
Changing: the picture → page 2 of the new Canva design
Staying:  title, section (Events), comes down 2 June
```

If they change anything, show the whole block again.

## Doing the work

**Canva.** They send a link to the *design*; you do the exporting — with the Canva MCP tools (`get-export-formats` then `export-design`), never by opening Canva in a browser. Open and read it first, then export — PDF for a Torah sheet, JPG of one chosen page for anything else (two, for a Hebrew + English flyer) with `quality: 100`, `export_quality: regular` and `width: 1588` — never `pro`, which can drop parts of a design — and hand the export URL straight to Wix (Wix fetches it from that URL itself via the import-by-URL call or the image-upload tool; you never download the file into the container or onto Yosef's computer for this part — there's nothing to move, so there's nothing that should ever touch a browser, Downloads, or a screenshot). Never ask about export quality, just use these. If Canva can't reach the design, it's almost always sharing permissions — say so and ask Yosef to check them; never work around it by opening the design in a browser yourself.

**Wix.** Read `reference/wix.md` before your first write — it's all connector calls (query/create/patch/import), never a browser.

**Work quietly.** One line that you're uploading, then the result. No running commentary.

**Check.** Read each draft back from its drafts collection, then the hand-over above. The *Verify* steps in each flow are for after approval (`flows/approve.md`) — except Torah sheets, which you verify on the site straight away. Site URLs come from the Wix connector, never guessed.

## When it goes wrong

One plain sentence: what happened, whether anything changed, what you'd do next. Same failure twice → stop and say it's worth pinging Danielle.

Hers, not yours — say you can't rather than working around it:

- a parsha or chag missing from `reference/vocabulary.md`
- a flyer section beyond the three
- a second schedule slot on the Daven page
- a computed minyan time that disagrees with the printed one
- anything about how a page looks