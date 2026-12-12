# 098 — Sign-ups also go to the organiser's Google Sheet

**Status:** in progress (built, not released)
**Date:** 2026-12-12
**Author:** claude-session (Yosef directing)
**Related:** [#089](089-event-signup-on-site.md) (on-site sign-up), [#090](090-summer-kollel-page.md) (Summer Kollel application)

## Problem

Rabbi Stohl gets the Summer Kollel applications. He wants to work with the list the way he did with Google Forms: one spreadsheet, new names added by themselves, and him free to colour cells, add notes and columns. The organiser email (#089) attaches a fresh CSV each time, so anything he marks in one copy is gone in the next, and the CMS needs a Wix login.

## Decision

- **Applicants still sign up only through the site's form, and every sign-up is still saved to `EventSignups` first.** The CMS stays the record.
- **A form with `sheetUrl` also sends its list to a Google Sheet** after each sign-up (`src/lib/signup-sheet.ts`, called from `/api/signup` alongside the email). One way only: nothing in the Sheet comes back to the site.
- **A small Apps Script project writes to the Sheet** (`scripts/google-sheet/signup-sheet.gs`), deployed as a web app. `sheetUrl` is that web app's URL; it is server-only (not in the form's browser config).
- **The site sends the form's whole list each time; the Sheet adds only IDs it hasn't had** (the CMS `_id`, remembered in a hidden `_sent` tab). So the organiser's colours, notes, sorting, extra columns and deleted rows are kept; anyone missed while Google was down arrives with the next sign-up; and people who applied before the Sheet existed are filled in by the first one.
- **Columns are found by their heading in row 1.** Signed up (Israel time, `YYYY-MM-DD HH:MM`), Name, Phone, Email, People (only if the form asks), one per question, payment columns (only if anything was priced). No Language column (Yosef). A new question starts a new column. Renaming a heading the site uses starts a fresh column for it. New cells are plain text, so phone numbers keep their leading 0.
- **A shared secret** (`SIGNUP_SHEET_SECRET`, a Wix env variable; the same value is pasted into the script) stops anyone else posting to the Sheet.
- "TEST…" sign-ups are left out on the live site, as in the email; the dev server sends them, for testing.
- A Sheet failure never fails the sign-up: `/api/signup` answers `sheet: "sent" | "no-sheet" | "not-configured" | "failed"`.

## Questions

- **Q:** Why not a real Google Form, which he could edit himself?
  **A:** Applicants would leave the site's page and design (Yosef wants sign-up on the site, #089). He wants to work with the *list*; the questions change about once a year and go through Yosef. A "Questions" tab that drives the site's form could be added later if he wants to edit them himself.
- **Q:** Whose Google account?
  **A:** Yosef's own Drive for now (Yosef), shared with Rabbi Stohl as editor. The script runs as its owner. Moving it to RCKollel later: transfer ownership, deploy the script again under the new owner, and put the new URL in `sheetUrl`.
- **Q:** Zapier / Wix Automations / a Google service account?
  **A:** Apps Script is free, needs no extra account or API key on the site, and runs under the Sheet owner's Google account.

## Setup (per form)

1. A Google Sheet, and a new project at script.google.com under the same account → paste `signup-sheet.gs`, set `SHEET_ID` and `SECRET`. (A separate project, not Extensions → Apps Script, so the Sheet's editors can't read the secret.)
2. Deploy → New deployment → Web app, Execute as **Me**, access **Anyone**; approve Google's permission screen.
3. Put the web app URL in the form's `sheetUrl` (`SignupForms`).
4. Share the Sheet with the organiser (specific people only: it holds phone numbers and references).

## Implementation Results (2026-12-12)

- Summer Kollel: Sheet "RCK Summer Kollel – Applications" and Apps Script project "RCK sign-ups to Sheet" in Yosef's Drive (postelnek@gmail.com), web app deployed (version 1). `SignupForms.sheetUrl` added to the collection and set on the `summer-kollel` row (via the Draft Items create-draft → patch → publish-draft flow; the collection rejects direct writes). `SIGNUP_SHEET_SECRET` set with `wix env set`.
- The script is a standalone project (script.google.com), not bound to the Sheet: Extensions → Apps Script opens a new tab, and a standalone project also keeps the secret out of the Sheet's editors' reach.
- The Summer Kollel Sheet's headings (A1:K1) are protected, "Only you" (Yosef). Editors can't rename them or delete those columns; the script runs as Yosef, so it still writes. A heading the site adds later (a new question) isn't covered until the protected range is widened.
- Site code not yet released and not shared with Rabbi Stohl yet. Until the release, the live site doesn't send; the first sign-up after it brings the Sheet up to date.

## Verification

A wrong secret gets `{"ok":false,"error":"forbidden"}`. A TEST application on the dev server (email off) returned `sheet: "sent"`; the Sheet got the four existing applications (backfill) plus the test, one column per question, phone numbers intact. The test row was then deleted from `EventSignups` and the Sheet.
