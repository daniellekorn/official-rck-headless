# 096 — Uploads wait for the admin's approval; one skill from Canva link to flyer and form

**Status:** accepted — skill, site code, and "Save changes as draft first" on five collections done 2026-12-03 (`TorahSheets` taken back out the same day, see the *Which collections?* answer). Approval emails to Yosef on since 2026-12-03 (see *How does Yosef hear something is waiting?*). The helper role and the preview pages (which need a release, on hold) are still to do; see *Rollout*.
**Date:** 2026-12-03
**Author:** claude-session (Yosef directing)
**Related:** #089 (on-site sign-up), #090 (private preview key), #054/#055 (the upload skill), #084 (flyer link line)

## Background

Two skills did the office's site work: `rck-website-uploads` (Canva link → flyer, Torah sheet, …) and `rck-event-signup` (sign-up forms, #089). Yosef wants to hand one skill to a helper: they send a Canva link, Claude walks them through where it goes, the title, whether it needs a sign-up form and everything the form needs, then puts up the flyer and creates the form. And **nothing goes live until Yosef approves it**, after seeing a private preview.

## Questions and Answers

- **Q:** Keep two skills, or one?
  **A:** One. A helper installs one zip; the flyer flow asks about a form and runs the form questions before a single read-back. `rck-event-signup` is folded into `rck-website-uploads` (`flows/signup-form.md`, `reference/form-schema.md`, `reference/google-forms.md`) and removed.
- **Q:** How is approval enforced — by the skill, or by Wix?
  **A:** By Wix. The CMS has "Save changes as draft first" (the Draft Items plugin) per collection: new items and edits to live items go to `<collection>__drafts`, the site reads only the published collection, and a role without **Publish** can't make them live. The alternative — the skill writing flyers switched off (`isActive: false`) for Yosef to tick on — relied on the skill behaving, didn't cover collections without an on/off field, and couldn't hold a changed picture back while the old one stays up.
- **Q:** Which collections?
  **A:** Everything the skill writes except Torah sheets: `Flyers`, `SignupForms`, `YouthPrograms`, `PastEvents`, `DaveningTimes` (`GATED_COLLECTIONS` in `src/lib/drafts.ts`). Not `EventSignups`: the site writes sign-ups there itself. `TorahSheets` was switched on with the rest and removed the same day (Yosef: no approval needed for Torah sheets, and the person who uploads Torah Bytes keeps working as before, with the copy of the skill he already has). The skill writes sheets straight to `TorahSheets`.
- **Q:** Wix's own "Preview item" for drafts?
  **A:** Needs a dynamic item page built in the Wix editor; this site has none. So the site has its own preview: `/drafts` and `/events/<slug>?draft`, behind the existing private preview key (#090).
- **Q:** Can helpers add youth programs?
  **A:** No (Yosef). `flows/youth-program.md` only replaces the flyer of a program already on `/youth`; when the program mirrors a Learning flyer (`linkedFlyerTitle`), it replaces that Learning flyer, which changes both pages. A new program, any other edit, or a take-down is Yosef's. Wix can't split "create" from "edit" per role, so the skill enforces this, and approval is the backstop: a new program written anyway would still wait for Yosef.
- **Q:** Can helpers add minyan times (Selichos, a special week)?
  **A:** No (Yosef). `flows/times.md` only explains the computed times; the helper role gets View only on `DaveningTimes`, so Wix refuses a write. `DaveningTimes` keeps the draft setting, so the admin's own changes there also go through Publish.
- **Q:** Do thrown-away drafts leave clutter?
  **A:** Draft rows are a few KB and visible on `/drafts` and in the dashboard. Their uploaded pictures aren't: they'd stay in the Media Manager. So throwing a draft away (`flows/approve.md`) also sends the pictures only it used to the Media Manager trash, and approving a picture change does the same for the old picture (Yosef).
- **Q:** How does Yosef hear something is waiting?
  **A:** Four Wix Automations, one per collection, each named "Website: … waiting for approval". Each uses the CMS trigger **Item added** on `<collection>__drafts` (Flyers, SignupForms, YouthPrograms, PastEvents) and emails Yosef's site contact (postelnek@gmail.com) a fixed message linking to `/drafts`. Tested 2026-12-03: saving a new draft and making a draft copy of a live item (`create-draft`, a change) both send it. Patching a draft that's already waiting doesn't, so it's one email per item. Not "the site owner": Yosef is a collaborator, so owner emails go to another account. The emails are Wix marketing emails (they can take a few minutes and land in Gmail's Promotions tab). The helper's hand-over message stays as a second signal. Considered and not needed: a webhook the skill calls, and a scheduled Claude check of the drafts.
- **Q:** One question per message, or several at once?
  **A:** Several (Yosef, after a dry run on 2026-12-03). One click per message took 14 clicks and 2 typed answers for a flyer with a sign-up form. Now the skill asks in cards of up to 4 click questions (the tool's limit): everything it can already ask goes in one card, and only questions that depend on an earlier answer wait for the next. A flyer with a form is about 4 cards (required answers come last, #089 addendum), 1 typed answer and the read-back. The closing day isn't asked; it's in the read-back to correct. The route goes on its own card only when it's unclear or the date has passed.
- **Q:** What role does a helper get?
  **A:** A custom collaborator role with CMS **Edit Drafts** and Media Manager upload, given **View** + **Create & edit drafts** (no Publish, no Delete) in each gated collection's permissions. Not admin: admins always have full CMS access and could publish their own drafts. The steps are in `skills/README.md`. By default the plugin lets every CMS editor publish (`managePublishStatus: CMS_EDITOR`), so the per-role permissions are what make it a lock.
- **Q:** A form asked "name and phone, always". Yosef wants "email and/or phone".
  **A:** `normalize()` in `src/lib/event-signup.ts` now requires a name and at least one of phone/email: a form with neither gets a required phone; with both optional, the first is made required. An optional phone may be left empty (server and browser).

## Design

- **Site** (`src/lib/drafts.ts`):
  - `getDrafts` / `getDraftById` read `<collection>__drafts`.
  - `canSeeDrafts(locals)` is true for the preview-key cookie, and always on the dev server.
  - `getFlyerById(id, { draft })` and `getSignupFormBySlug(slug, { draft })` prefer the draft and fall back to the live row.
- **`/drafts`** lists everything waiting:
  - Flyers as their cards, each marked new or a change, with its section, take-down day, and a link to its sign-up page preview.
  - Forms whose flyer is already live.
  - Titles of the other collections' drafts.
  - Anyone without the key is sent to `/`. It's left out of the sitemap.
- **`/events/<slug>?draft`** shows the draft form on the draft flyer, with a banner. The form's `preview` prop makes sending do nothing: no card charge, no `/api/signup`. Without the key, `?draft` is ignored.
- **Skill** (`rck-website-uploads`, version 2026-12-03a):
  - Writes only to drafts collections (`reference/wix.md`): a new item is a POST to the drafts collection; a change is `create-draft` then a PATCH on the draft. It never deletes a superseded picture, since the live item still uses it.
  - Before its first write it checks the collection has the Draft Items plugin, and stops if not rather than writing live.
  - Ends every job with a ready-to-forward message for Yosef, with the preview links.
  - `flows/approve.md` is the admin's job: list the drafts, preview, multi-select, `publish-draft` (flyers before their forms), check live.
- **Form questions** (`flows/signup-form.md`), one click each:
  1. where the questions come from (Google Form, their own description, or the basics)
  2. phone / email / both (the name question is always *First and last name*, since the card payment splits it)
  3. one sign-up for several people
  4. price
  5. anything else to ask
  6. which answers are required
  7. the message after sending, drafted from the flyer with the event's details
  8. who else gets the emails
  9. closing day

## Rollout

1. Done 2026-12-03: the five gated collections have the plugin (`<collection>__drafts`), switched on through `POST /wix-data/v2/collections/add-draft-items-plugin`. The live site still shows every page's content (it reads only the published collections). From now on, any older copy of the skill that writes straight to a published collection is refused by Wix, so everyone needs version 2026-12-03a or later.
2. Create the helper role and collection permissions (dashboard), and invite the helper.
3. The `/drafts` and `?draft` pages, and email-only forms, go live with the next release (on hold, together with #089's sign-up pages).
4. Done 2026-12-03: the four approval-email automations (dashboard → Automations). To add or change who gets them, edit each automation's **Send an email** step.

Editing in the Wix dashboard changes too: an edit to a gated collection is saved as a draft, and the admin clicks **Publish** (or Save & Publish).

## Verification

On the dev server, a draft form in `SignupForms__drafts` (email required, phone optional) showed on `/drafts` and at `/events/<slug>?draft`. Sending it with name and email only showed the custom thank-you, with no request to `/api/signup`. Without `?draft` the link redirected to `/events`. The test draft was deleted.

Approval emails, 2026-12-03: a new draft in `Flyers__drafts` sent "Waiting for your approval: a new flyer" to postelnek@gmail.com (a few minutes late). A draft copy of a live flyer (a change) sent it too, within a minute. All test drafts were deleted. The other three automations are the same apart from the collection and wording, and were read back from Wix, not tested with a draft.

Helper dry run, 2026-12-03: Yosef played a helper with a Canva flyer whose event had passed. The skill caught the past date and the earlier flyer, saved a flyer draft and a linked sign-up form draft, and both showed on `/drafts` and `/events/sourdough-workshop-2026?draft` on the dev server. Findings: too many single questions (above), no rule for one price for everyone (now: a required choice with one priced option, `flows/signup-form.md`), and an English-only thank-you on a form with Hebrew questions left Hebrew visitors with the default. Now the skill asks whether the form has a Hebrew version at all (Yosef): yes → everything in Hebrew, the message after sending included; no → an English-only form with no עברית button (empty `titleHebrew`, as the Summer Kollel application already does).
