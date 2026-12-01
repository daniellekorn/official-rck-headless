# Reading a Google Form

The form must be shared so anyone with the link can open it. Never open it in a browser.

## Get the questions

1. A `forms.gle/…` link redirects to `docs.google.com/forms/d/e/<id>/viewform`. Use the final URL.
2. **If you can run code:** download the page's HTML and read the JSON assigned to `FB_PUBLIC_LOAD_DATA_` (it ends at `;</script>`). In it:
   - `data[1][8]` — the form's title; `data[1][0]` — its description.
   - `data[1][1]` — the items, in order. Each item is `[itemId, title, description, typeCode, answers, …]`, and for a question `answers[0]` is `[entryId, options, required]`, where each option is `[label, …]` and `required` is `1` or `0`.
3. **If you can only fetch the page as text:** the questions appear in order; a `*` after a question means required, and the lines under a question are its options. Short answer and paragraph show no options.

Type codes (`typeCode`):

| Code | Google type | Code | Google type |
|---|---|---|---|
| 0 | Short answer | 7 | Grid |
| 1 | Paragraph | 8 | Section |
| 2 | Multiple choice | 9 | Date |
| 3 | Dropdown | 10 | Time |
| 4 | Checkboxes | 11 | Image |
| 5 | Linear scale | 12 | Video |
| 6 | Title / description | 13 | File upload |

Map them with `form-schema.md` → *From a Google Form or a list*.

## When it doesn't work

| What you see | Means | Do |
|---|---|---|
| A Google sign-in page | The form only allows people in an organisation, or needs sign-in | Ask them to set it so anyone with the link can respond, or paste the questions |
| "This form is no longer accepting responses" | The form is closed; the questions are hidden | Ask them to reopen it briefly, or paste the questions |
| An edit link (`…/edit`) | That's the owner's editing page | Ask for the link people fill in (Send → link) |

Don't change, submit, or respond to the Google Form.
