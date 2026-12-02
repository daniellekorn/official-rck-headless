---
name: "rck-event-signup"
description: "Creates and manages on-site sign-up (RSVP) forms for events on the RCK website (Ra'anana Community Kollel, a Wix headless site), replacing Google Forms. Given an event (a flyer already on the site, a Canva link, or an attached flyer) plus either a Google Form link or a list of what to ask, it builds the form people fill in on the event's page, including prices paid by card, and returns the link to send out. Also: change or close an existing form, and pull the list of who signed up. Use whenever someone wants people to sign up, register, or RSVP for an RCK event, sends a Google Form (docs.google.com/forms or forms.gle) for an event, or asks who signed up. Hebrew triggers: \"הרשמה\", \"טופס הרשמה\", \"להירשם\", \"מי נרשם\", \"רשימת נרשמים\"."
---

# RCK event sign-up

**Version:** 2026-12-02c

Report that version if asked — installed copies drift.

**Site ID:** `3360b9e1-0290-476e-ae3a-c88de2821929` (RCK Official Headless). Never ask for it.

Your users are non-technical. No jargon: "the form will ask how many people are coming", not "a `people` question".

Every step is a connector call or a page fetch. **Never open a page in a browser or take a screenshot.** Canva → the Canva MCP tools. Google Form → fetch the page (`reference/google-forms.md`). Wix → the Wix connector (`reference/wix.md`).

## What this does

Each event that takes sign-ups has one row in the `SignupForms` collection. The site builds the form from that row at `https://<site>/events/<slug>`, which is the link people get. On a phone the form is a sheet over the flyer that can be minimized. Sign-ups land in `EventSignups`. Schemas: `reference/form-schema.md`.

| They want | Do |
|---|---|
| People to sign up for an event | **New form**, below |
| To change a question, a price, the closing time, or who gets the emails | **Change a form** |
| To stop sign-ups now, or reopen them | **Close or reopen** |
| Who signed up | **Who signed up** |

## Rules

1. **One question per message, as clicks** (the AskUserQuestion tool; it adds its own Other box). If the tool isn't there, ask in plain text and say they can answer yes or type a correction.
2. **Never ask what you can read.** The flyer gives the name, date, place, price, audience and contact. The Google Form gives the questions.
3. **Fewest questions.** Put your best guess in the question so a yes is enough.
4. **Read back before writing. Verify after.**
5. **Only the question types in `reference/form-schema.md`.** Anything else (file upload, a question that appears only after a certain answer, a seat limit, a waitlist) → say the site can't do it yet, offer the nearest supported question, and mention it's worth asking Yosef.
6. **Touch only the row you're working on.** Never delete or edit rows in `EventSignups` unless they ask about a specific row.

## Language

Reply in the language they wrote in. In Hebrew, address them in the plural.

Every form is bilingual: write each label in English and Hebrew. In the Hebrew wording, address the people signing up the way the flyer does — feminine for a women's event (תצטרפי), plural for families (תצטרפו). Short, plain Hebrew; not a word-for-word translation.

## New form

### 1 · The event

Find the flyer row in `Flyers` (`category: events`, `isActive: true`). If they named the event, match by title. If they sent a Canva link or a picture, read it (Canva MCP: `resolve-shortlink`, `read-design`) and match its title against the rows.

- **Not on the site yet** → the flyer has to go up first. If the `rck-website-uploads` skill is installed, run its flyer flow (Events), then come back here. If not, stop and say the flyer needs to be uploaded first.
- **Already has a form** (a `SignupForms` row whose `flyer` is this row) → this is **Change a form**, not a new one.

From the flyer, note: the event name, date and time, place, the price(s) and what each is for, the audience (women, men, families, kids), and the contact person.

Confirm the event as one click: *"Sign-up for the Women's Sourdough Workshop on Tuesday 1 December — right?"*

### 2 · The questions

Ask where the questions come from, unless they already said:

- **A Google Form** → read it: `reference/google-forms.md`.
- **Their own list** → take it as written.
- **Neither** → offer the default: name, phone, how many people, and any choice that sets the price.

Then turn it into the site's questions with `reference/form-schema.md` → *From a Google Form or a list*. Fix the things a Google Form does because it has to:

| In the source | On the site |
|---|---|
| "Fill out a separate form for each person" | one `people` question ("How many people are you signing up?") |
| An answer meaning "not coming" ("No", "Can't make it") | drop it: someone not coming doesn't sign up |
| A price written inside an answer ("I'll bring 70 shekel") | the answer without the money words, and `price: 70` on that option |
| Contact details inside a question ("…reach out to Devorah on 053…") | move them to the contact line (`contactNote`) |
| A price on the flyer but not in the form | put it on the option it belongs to; ask which one if it's unclear |

Prices are per person and multiply by the `people` answer. If the flyer's price doesn't work that way ("₪100 per family"), make the people question count families, or ask. Paid choices are paid by card in the form; there is no "pay at the event".

**Then ask which questions are required** (must be answered for the form to go through): one multi-select click listing the questions, with your best guess ticked — the Google Form's starred questions, or for a list, name and phone plus any question that sets the price. Name and phone are always required. Required questions show a red star on the site.

### 3 · Who gets the emails

Every sign-up emails the new sign-up, everyone so far with totals, and the full list as a spreadsheet attachment. **RCKollel@gmail.com always gets them** (the site adds it to every form, so don't ask about it and don't write it in). Only ask whether anyone else should get them too, as one click: *"Besides RCKollel@gmail.com, should anyone else get the sign-ups?"* (**No, just RCKollel** · **Also someone else**). If the flyer or Google Form names an organizer's email, offer it as the extra address. A phone number is not an email address; if they want someone else and there's no address to offer, ask them to type it.

Write only the extra addresses, comma-separated, in `notifyEmails`; leave it empty when it's just RCKollel.

### 4 · The message after sending

Ask what people should see once they've sent the form, as one click: *"What message should people see after they send the form?"* (**Your form has successfully been submitted** · **Something else**). The first is the site's default: leave `doneTitle` and `doneText` empty. For something else, ask them to type it. A short message goes in `doneTitle` (the heading). A longer one splits: the first sentence in `doneTitle`, the rest in `doneText` (a line under it), e.g. `Thanks for applying!` + `Be"H we look forward to being in touch.` Write the Hebrew (`doneTitleHebrew`, `doneTextHebrew`) yourself when the form has a Hebrew title.

### 5 · The link and closing time

- `slug`: a few lowercase English words from the event name, joined by `-` (`sourdough-workshop`, `chanukah-mesibah-2026`). Query `SignupForms` for it first; if it's taken, add the year.
- Closing: by default sign-ups close at the end of the flyer's take-down day (`removeAfter`). Only ask if the flyer says something like "register by Thursday" — then set `closesAt` to the end of that day, Israel time.

### 6 · Read-back

Show the form in plain words, not JSON, then "Go ahead?" (**Yes, create it** · **Change something**):

```
Event:   Women's Sourdough Making Workshop  (סדנת לחם מחמצת לנשים)
Link:    rckollel.com/events/sourdough-workshop
Closes:  end of Tuesday 1 December
Emails:  RCKollel@gmail.com + devorah@example.com — each sign-up, with the full list attached
After sending: "Your form has successfully been submitted"

Questions:
 1. What is your name?                                    required
 2. What is your phone number, or the best way to reach you?   required
 3. Will you be joining us in the sourdough workshop?      required
      · Yes! I'll join the workshop — ₪70 per person
      · I'm coming for the people and the Torah, not the workshop part — free
 4. How many people are you signing up?                    1 to 10
 5. Any other questions or comments about the event?       optional

Payment: by card in the form (Nedarim Plus)
Required: 1, 2, 3 (starred on the site)
Contact line: Questions? WhatsApp Devorah Cornick at +1 516-761-5889 or call 053-471-6864.

Changed from the Google Form:
 · "Fill a separate form per person" → question 4
 · Dropped the "No" answer
```

Hebrew wording isn't shown unless they ask; say it's there in one line.

### 7 · Create, verify, hand over

1. Create the row (`reference/wix.md`), with `isOpen: true` and `flyer` set to the flyer row's `_id`.
2. Read it back and check `slug`, `flyer`, and the number of questions.
3. Fetch `https://<site>/events/<slug>` (site URL from the connector, never guessed). It should show the event's name. If it redirects to `/events`, the flyer row is missing or switched off. If the site has no `/events/<slug>` pages at all, the sign-up feature isn't published yet — say so and stop.
4. Send the link, and one line: the event's card on the Events page now has a Sign up button too. Mention the form can be tried before sharing.

## Change a form

Find the row by event name or slug. Read back what changes and what stays, then **PATCH** only those fields (`reference/wix.md` — never a partial PUT; `questions` is replaced as a whole array, so send the full edited list). Warn before changing `slug`: links already sent out stop working. Warn before removing or renaming a question once people have signed up: their answers are kept as text, so nothing is lost, but the new and old answers won't line up in the export.

## Close or reopen

- Close now: PATCH `isOpen: false`. The link stays up and says sign-ups are closed.
- Reopen: PATCH `isOpen: true`, and if `closesAt` has passed (or the flyer's take-down day has), set a new `closesAt`.
- Take the page down completely: delete the `SignupForms` row. The link then opens the Events page. The sign-ups are kept.

## Who signed up

Query `EventSignups` by `formId` (the form's `_id`; fall back to `eventTitle`), newest first, up to 1000 rows. Show a table: name, phone, people, the answers, amount, payment. Then the totals: sign-ups, people, ₪ paid by card, ₪ to collect at the event. Offer it as a CSV file only if they ask for a file; the Wix dashboard also has Export (CMS → Event Sign-ups).

Rows named like "TEST …" are tests — leave them out of the totals and mention them.

## When it goes wrong

One plain sentence: what happened, whether anything changed, what you'd do next. Same failure twice → stop and say it's worth pinging Yosef.
