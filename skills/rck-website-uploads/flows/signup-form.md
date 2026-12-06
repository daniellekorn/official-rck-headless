# Flow — sign-up forms

Collection `SignupForms`, one row per event that takes sign-ups. The site builds the form from the row at `<site>/events/<slug>` — the link people get — and the event's card on `/events` gets a Sign up button. Sign-ups land in `EventSignups`. Field names, question types and the Google Form mapping: `reference/form-schema.md`. Writing: `reference/wix.md` (a draft, waiting for approval).

| They want | Do |
|---|---|
| A form for an event | **A — a new form** |
| To change a question, a price, the closing time, or who gets the emails | **B — change a form** |
| To stop sign-ups, or reopen them | **C — close or reopen** |
| Who signed up | **D — who signed up** |

## Rules for forms

- **Only the question types in `reference/form-schema.md`.** Anything else (file upload, a question shown only after a certain answer, a seat limit, a waitlist) → say the site can't do it yet, offer the nearest supported question, and mention it's worth asking Yosef.
- A form is in English, plus Hebrew if they want it (step 10). With Hebrew, write every label, answer, contact line and the message after sending in Hebrew too. Without it, leave every `…Hebrew` field empty, `titleHebrew` included: the form then shows no עברית button. In the Hebrew, address the people signing up the way the flyer does — feminine for a women's event (תצטרפי), plural for families (תצטרפו). Short, plain Hebrew, not word-for-word.
- Never edit or delete rows in `EventSignups` unless they ask about a specific row.

## A — a new form

### The event

Coming from `flows/flyer.md`, the flyer is already known — skip to the questions.

Otherwise find its row in `Flyers` (`category: events`), published or in `Flyers__drafts`. Match by the title they give, or read their Canva link and match its title.

- **Not on the site and not waiting** → the flyer goes up first: run `flows/flyer.md` (Events), which comes back here.
- **Already has a form** (a `SignupForms` row, or draft, whose `flyer` is this row) → this is **B**, not a new one.

From the flyer note: the event's name, date and time, place, prices and what each is for, audience, contact person, and any "register by" day.

### Every form starts with these four

Put them first on every new form, in this order, without asking about them:

| Question | `type` | `id` | Required |
|---|---|---|---|
| First name · שם פרטי | `firstname` | `firstname` | always — can't be changed |
| Last name · שם משפחה | `lastname` | `lastname` | always — can't be changed |
| Phone number · מספר טלפון | `phone` | `phone` | always — can't be changed |
| Email · מייל | `email` | `email` | yes, unless they untick it in step 6 |

If they ask to drop one or make name or phone optional, say in one line that every form keeps these so the office can always reach people, and go on. Email can be made optional, never removed. A Google Form's own name, phone or email questions become these four, not extra questions.

### The questions to ask them

Three cards and one typed answer. Put your best guess from the flyer in each question so a yes is enough, and skip any they already answered. A form for a flyer they've just described starts here, after the flyer's card.

**Card 1 — the setup:** steps 1, 4, 7 and 8.

**Then the typed answer** (not after **Just the basics** with no extra email), in one message: the Google Form link, or what to ask in their own words, plus the extra email address if they picked **Also someone else**. Turn each thing they describe into a question. Anything in it that answers a step below (email rather than phone, a price) settles that step: don't ask it again. If it contradicts the flyer (another price), that goes on the next card as a confirmation.

**Card 2 — the questions** (steps 2, 3, 5, 10, and any confirmation from the typed answer), up to 4, skipping what's settled. Leftovers go on card 3.

**Card 3 — required answers** (step 6), once every question is settled — never before. It's the last card before the read-back.

**Sign-ups close** (step 9) isn't asked: show the default in the read-back, where they can change it.

The steps:

1. **Where the questions come from.** *"What should the form ask? You can send a Google Form to copy, or tell me in your own words."* (**I'll send a Google Form** · **I'll describe it** · **Just the basics**)
   - Google Form → read it: `reference/google-forms.md`.
   - Describe → ask them to write what they want to know from people, in any words. Turn each thing into a question.
   - Just the basics → the four above, and anything on the flyer that sets the price.
2. **The kind of answer each question takes.** Pick it from the question, without asking, whenever it's clear (*Answer types* below). Only when a question could go either way, ask on card 2, one question each: *"'Which night works for you?' — should people pick from a list, or type their answer?"* (**Pick from a list** · **Type it**). A list → its answers go on the next card if you can't read them from the flyer or their words, plus whether people may pick more than one.
3. **One sign-up for several people?** *"Can one person sign up a few people at once?"* (**Yes, ask how many** · **No, one per form**). Yes → a `people` question. For families, count families or people as the flyer prices it; ask if it's unclear.
4. **Payment.** *"Does it cost anything?"* (**Free** · **₪70 per person** (the flyer's price) · **Different prices for different choices**). Prices are per person, multiplied by the people question, and paid by card inside the form — there is no "pay at the event". A price lives only on an answer: one price for everyone → a required `choice` question with a single priced option (*"Sourdough workshop"* → *"I'll join the workshop — ₪70 per person"*), which the form ticks for them. Different prices → each priced thing becomes an option of a choice question; confirm each amount.
5. **Anything else to ask.** List the questions you have so far in one line, then: *"Anything else to ask?"* (multi-select, guessed from the event: e.g. **Children's ages** · **Dietary needs** · **Comments box** · **Nothing else**).
6. **Which answers are required — last.** Start with the whole form in one line, then one multi-select: *"Here are all the questions on your form. First name, last name and phone are always required. Which others should be required?"* List **Email** and every other question, with your guesses ticked: Email always, the Google Form's starred ones, and anything that sets the price or the number of people. The tool takes 4 options per question: with more, split them across up to 4 questions in the same card (`Questions 1-4`, `Questions 5-8`, …). Required questions get a red star.
7. **The message after sending.** Draft it from the flyer, with what people need to know once they've signed up — day, time, place, what to bring, who to contact. *"After sending, people will see: 'See you there! Tuesday 1 December, 7:30 pm at the Gochin home, Gordon 26.' OK?"* (**Yes** · **Just "Your form has successfully been submitted"**). First sentence → `doneTitle`, the rest → `doneText`. With a Hebrew version (step 10), write it in Hebrew too (`doneTitleHebrew`, `doneTextHebrew`): a form in Hebrew ends in Hebrew. The plain default → leave all four empty.
8. **Who gets the sign-ups by email.** Every sign-up emails the new sign-up, everyone so far with totals, and the full list as a spreadsheet. **RCKollel@gmail.com always gets them** (the site adds it — never ask about it or write it in). *"Besides RCKollel@gmail.com, should anyone else get the sign-ups?"* (**No, just RCKollel** · **Also someone else**). Offer an organizer's email from the flyer or Google Form as an option. A phone number isn't an email address; with nothing to offer, they type it with the typed answer. Extra addresses only, comma-separated, in `notifyEmails`.
9. **When sign-ups close.** Not asked — in the read-back: *"Closes: end of Tuesday 1 December (the event day)"*. A flyer that says "register by …" → that day instead. Event day = leave `closesAt` empty (it follows the flyer's take-down day). Another day → `closesAt` at the end of that day, Israel time.

10. **A Hebrew version.** *"Should the form also have a Hebrew version?"* (**Yes, English and Hebrew** · **No, English only**). Guess yes unless the flyer and the event are English-only. The language the helper writes to you in changes nothing: a helper working in Hebrew gets the same form, the same guesses and the same rules as one working in English. Yes → everything in Hebrew too, the message after sending included. No → no Hebrew anywhere in the form.

### Answer types

Match each question to how people answer it, so nobody types what they could tap:

| The question | `type` | Shows as |
|---|---|---|
| A fixed set of answers, one only — attending (Yes / No / Maybe), a meal, a time slot, a size, a session | `choice` | buttons, tap one |
| A fixed set, any number — which days, which activities | `multi` | buttons, tap any |
| Just Yes or No | `yesno` | two buttons |
| A short open answer — how they heard, a child's name, a school | `text` | one-line box |
| Something longer — comments, questions, allergies in detail | `longtext` | paragraph box |
| A count or an age (not the people coming) | `number` | number box |
| How many people they're signing up | `people` | − / + |
| A date | `date` | date picker |

Questions with a fixed set of answers are always buttons, even when the Google Form had a typed box for them ("Will you attend? ____" → Yes / No / Maybe).

Contact line: take it from the flyer ("Questions? WhatsApp Devorah at …") into `contactNote` / `contactNoteHebrew`, and show it in the read-back rather than asking.

### Tidying a Google Form

| In the Google Form | On the site |
|---|---|
| "Fill out a separate form for each person" | the people question from step 3 |
| An answer meaning "not coming" | drop it: someone not coming doesn't sign up |
| A price inside an answer ("I'll bring 70 shekel") | the answer without the money, and `price: 70` on that option |
| Contact details inside a question | move them to the contact line |
| A name question (one box, or first and last) | the first-name and last-name boxes |
| A phone or email question | the phone and email questions from *Every form starts with these four* |
| A typed box whose answers are really a short list ("Will you attend?") | a `choice` with those answers |

### The link

`slug`: a few lowercase English words from the event name joined by `-` (`sourdough-workshop`, `chanukah-mesibah-2026`). Query `SignupForms` and `SignupForms__drafts` for it; if taken, add the year.

### Read-back

The form in plain words, not JSON. After a flyer, this comes under the flyer's own read-back as one block, one "Go ahead?".

```
Sign-up form
Link:     rckollel.com/events/sourdough-workshop
Closes:   end of Tuesday 1 December
Emails:   RCKollel@gmail.com + devorah@example.com
After sending: "See you there!" / Tuesday 1 December, 7:30 pm at the Gochin home, Gordon 26.

Questions:
 1. First name                                            required
 2. Last name                                             required
 3. Phone number                                          required
 4. Email                                                 required
 5. Will you be joining the sourdough workshop?           required, buttons
      · Yes! I'll join the workshop — ₪70 per person
      · Coming for the people and the Torah, not the workshop — free
 6. How many people are you signing up?                   1 to 10
 7. Any questions or comments?                            paragraph box

Payment:  by card in the form
Contact line: Questions? WhatsApp Devorah Cornick at +1 516-761-5889.

Changed from the Google Form:
 · "Fill a separate form per person" → question 6
 · Dropped the "No" answer
```

With a Hebrew version, say in one line that the Hebrew is there too; show it only if asked. English only → say so in the read-back (*"Language: English only"*).

### Write and check

1. Create the row in `SignupForms__drafts` with `isOpen: true` and `flyer` = the flyer's `_id` (draft or live).
2. Read it back from `SignupForms__drafts`: check `slug`, `flyer`, and the number of questions.
3. Hand over as in `SKILL.md` → *Waiting for approval*. The preview link is `<site>/events/<slug>?draft`. The link to send out (`<site>/events/<slug>`) works only once it's approved — say so, so nobody shares it early.

## B — change a form

Find the row by event name or slug. Read back what changes and what stays, then change the draft (`reference/wix.md` → *Changing an item that's already up*). `questions` is replaced as a whole array: send the full edited list.

- Changing `slug` → warn: links already sent out stop working.
- Removing or renaming a question once people have signed up → warn: their answers are kept as text, but old and new won't line up in the export. Never change a question's `id`.

## C — close or reopen

- Close: `isOpen: false`. The link stays up and says sign-ups are closed.
- Reopen: `isOpen: true`, and if `closesAt` (or the flyer's take-down day) has passed, a new `closesAt`.

Both are changes, so they wait for approval like everything else. If it's urgent, say so in the message for Yosef.

## D — who signed up

Query `EventSignups` by `formId` (the form's `_id`; fall back to `eventTitle`), newest first, up to 1000 rows. A table: name, phone, email, people, answers, amount, payment. Then totals: sign-ups, people, ₪ paid by card. Rows named like "TEST …" are tests — leave them out and mention them. A file only if they ask (CSV); the Wix dashboard also has Export (CMS → Event Sign-ups).

If Wix refuses the read, their access doesn't include the sign-ups list — say the admin can pull it.
