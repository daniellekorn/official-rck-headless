# Sign-up form format

Mirrors `src/lib/event-signup.ts` and the `SignupForms` / `EventSignups` sections of `CONTRIBUTING.md`. Field names are exact — a misspelled one is ignored without an error.

## `SignupForms` — one row per event

Written to `SignupForms__drafts`; it goes live when approved (`reference/wix.md`).

| Field | Type | Value |
|---|---|---|
| `title` | Text | Event name in English, as on the flyer |
| `titleHebrew` | Text | Event name in Hebrew. Empty = an English-only form: no עברית button, and every other `…Hebrew` field stays empty |
| `slug` | Text | The link: lowercase English words joined by `-`. Unique |
| `flyer` | Reference → `Flyers` | The flyer row's `_id` (a plain string). Empty only for a form another page hosts (the Summer Kollel application, `SummerKollelPage.signupSlug`) |
| `isOpen` | Boolean | `true` |
| `closesAt` | Date and time | Optional. ISO time, e.g. `2026-12-03T21:59:00Z` for end of Thursday in Israel (winter, UTC+2). Leave out to close after the flyer's `removeAfter` day |
| `questions` | Array | The questions, in order — below |
| `contactNote` | Text | Optional. "Questions? WhatsApp … or call …" |
| `contactNoteHebrew` | Text | Optional. The same in Hebrew |
| `notifyEmails` | Text | Optional. Who gets an email for every sign-up **besides RCKollel@gmail.com, which always gets them**, comma-separated: `devorah@example.com`. Each email has the new sign-up, everyone so far with totals, and the full list as a CSV attachment |
| `submitLabel`, `submitLabelHebrew` | Text | Optional. Words for the button instead of "Sign up", e.g. `Apply` / `הגשת בקשה` for an application |
| `doneTitle`, `doneTitleHebrew` | Text | Optional. Heading after sending instead of "Your form has successfully been submitted", e.g. `Application received` |
| `doneText`, `doneTextHebrew` | Text | Optional. A line under that heading, e.g. `Be"H we look forward to being in touch.` Empty: no line |

## Questions

Each question is an object:

| Key | Needed | Value |
|---|---|---|
| `id` | yes | Short English key, unique in the form: `name`, `phone`, `attending`, `diet`. Never change it after sign-ups exist |
| `type` | yes | One of the types below |
| `label` | yes | The question in English |
| `labelHebrew` | with Hebrew | The question in Hebrew. Leave out on an English-only form |
| `required` | no | `true` if it must be answered |
| `options` | `choice`, `multi` | `[{ "value", "label", "labelHebrew", "price" }]` — `value` is a short English key, `price` is shekels per person (leave out when free) |
| `min`, `max` | `people`, `number` | Limits. `people` defaults to 1–10 |
| `help`, `helpHebrew` | no | A short hint under the question |

### Types

| `type` | Shows as | Goes to |
|---|---|---|
| `firstname` | text box | with `lastname`, the Name column. Every new form, always required. Goes to the card payment as the first name |
| `lastname` | text box | with `firstname`, the Name column. Every new form, always required. Goes to the card payment as the last name |
| `name` | text box | the Name column, in one box. Older forms only: new forms use `firstname` + `lastname`. A form with none of the three gets this one added |
| `phone` | phone box | the Phone column |
| `email` | email box | the Email column |
| `people` | − / + counter | the People column. Multiplies every price. At most one per form |
| `choice` | pick one (cards) | answers. A required question with a single option (the price stand-in) comes ticked; otherwise nothing is ticked |
| `multi` | pick any (cards) | answers. Prices of all ticked options add up |
| `yesno` | Yes / No | answers |
| `text` | one-line box | answers |
| `longtext` | paragraph box | answers |
| `number` | number box | answers |
| `date` | date picker | answers |

**Not supported:** file upload, a question shown only after a certain answer, a seat limit or waitlist, time of day, rating scales, grids. Offer the nearest type (a time → `text`; a 1–5 scale → `choice`).

### Payment

If any option has a `price`, the form takes payment **by card** inside the form (Nedarim Plus). There is no "pay at the event". Total = sum of the chosen options' prices × the `people` answer (× 1 with no `people` question). Nothing to set — don't add a payment question.

`required: true` questions show a red star (*) and must be answered before the form sends.

Every new form has `firstname`, `lastname` and `phone` (all required) and `email` (required unless they choose otherwise) — `flows/signup-form.md`. The site itself only insists on a name and one way to reach people: with no phone or email it adds a required phone question; with both optional, it makes the first one required.

## From a Google Form or a list

| Google Form question | `type` |
|---|---|
| Name ("What is your name?", or first and last) | `firstname` + `lastname` |
| Phone ("Phone number", "Best way to reach you") | `phone` |
| Email | `email` |
| "How many people / tickets / kids?" | `people` |
| Short answer | `text` (or `number` if it asks for a number) |
| Paragraph | `longtext` |
| Multiple choice, Dropdown | `choice` (a plain Yes/No pair → `yesno`) |
| Checkboxes | `multi` |
| Date | `date` |
| Time | `text` |
| Linear scale | `choice`, one option per number |
| Title, description, section, image, video | not a question: fold useful text into `help` or `contactNote`, otherwise drop |
| File upload, grid | not supported — rule 5 |

Keep the form's wording, lightly tidied: one question per label, no instructions buried in it, no money or contact details inside an answer. Use the form's "required" stars.

## Example — the sourdough workshop

A real form from before `firstname` / `lastname` (2026-12): it still has the one `name` box. A new form starts with the four questions in `flows/signup-form.md`.

```json
{
  "title": "Women's Sourdough Making Workshop",
  "titleHebrew": "סדנת לחם מחמצת לנשים",
  "slug": "sourdough-workshop",
  "flyer": "ea7f6685-b7c1-40e8-aeff-4fd48f711f25",
  "isOpen": true,
  "questions": [
    { "id": "name", "type": "name", "label": "First and last name", "labelHebrew": "שם פרטי ומשפחה", "required": true },
    { "id": "phone", "type": "phone", "label": "What is your phone number, or the best way to reach you?", "labelHebrew": "מספר טלפון, או הדרך הכי טובה להשיג אותך", "required": true },
    { "id": "attending", "type": "choice", "label": "Will you be joining us in the sourdough workshop?", "labelHebrew": "האם תצטרפי אלינו לסדנת המחמצת?", "required": true,
      "options": [
        { "value": "workshop", "label": "Yes! I'll join the workshop", "labelHebrew": "כן! אצטרף לסדנה", "price": 70 },
        { "value": "social", "label": "I'm coming for the people and the Torah, but not the workshop part", "labelHebrew": "אגיע בשביל האנשים והתורה, בלי חלק הסדנה" }
      ] },
    { "id": "people", "type": "people", "label": "How many people are you signing up?", "labelHebrew": "כמה משתתפות את רושמת?", "min": 1, "max": 10 },
    { "id": "comments", "type": "longtext", "label": "Any other questions or comments about the event?", "labelHebrew": "שאלות או הערות נוספות על האירוע?" }
  ],
  "contactNote": "Questions? WhatsApp Devorah Cornick at +1 516-761-5889 or call 053-471-6864.",
  "contactNoteHebrew": "שאלות? וואטסאפ לדבורה קורניק ‎+1 516-761-5889 או טלפון ‎053-471-6864."
}
```

From the Google Form: "fill a separate form per person" became the `people` question, the "No" answer was dropped, "I will bring 70 shekel" became `price: 70`, and Devorah's numbers moved out of the comments question into `contactNote`.

## `EventSignups` — one row per sign-up (the site writes these)

| Field | Value |
|---|---|
| `title` | Name |
| `eventTitle` | The form's `title` |
| `formId` | The form's `_id` |
| `phone`, `email` | From those questions |
| `people` | From the `people` question; 1 if none |
| `answers` | Every other answer, one "Question? Answer" per line |
| `amount` | ₪ due, worked out by the site |
| `payment` | `free` · `paid by card` · `pay at the event` |
| `paymentRef` | Nedarim Plus reference for a card payment |
| `language` | English or Hebrew |
