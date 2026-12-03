# Skills

Claude skills shipped with this repo. A skill is a folder containing a `SKILL.md` plus reference files; Claude loads it automatically when a conversation matches its description.

## `rck-website-uploads`

A bilingual (Hebrew/English) guided workflow that lets a non-technical person put content on the site from a Canva link or an attachment, without touching the Wix dashboard and without knowing any field names.

It exists because the raw Wix MCP alone didn't work for the office: people weren't supplying the information Claude needed, and a mistyped parsha name fails **silently** — the sheet uploads, then quietly goes missing from the sidebar filters. The skill fixes that by asking short rounds of click questions (up to 4 per card), refusing to write until every answer is in hand, and looking every vocabulary value up in a bundled closed list instead of transliterating from memory.

```
rck-website-uploads/
  SKILL.md                   entry point: rules, language, triage, and a router to the flows
  flows/
    torah-sheet.md           adding a Torah sheet, end to end
    flyer.md                 adding a flyer, and replacing one's picture
    youth-program.md         a new flyer for a program already on /youth (no new programs)
    past-event.md            archiving something that already happened
    times.md                 minyan times — explain only; changes are the admin's
    take-down.md             hiding a flyer or a row, deleting a sheet
    signup-form.md           a sign-up form for an event: the questions, change, close, who signed up
    approve.md               (admin) listing what's waiting, publishing it
  reference/
    vocabulary.md            the closed lists, Hebrew ↔ site value
    wix.md                   drafts, endpoints, PATCH vs PUT, media formats, docs fallback
    form-schema.md           SignupForms and EventSignups fields, question types, Google → site mapping
    google-forms.md          reading a public Google Form without a browser
```

**Every write except a Torah sheet is a draft that waits for the admin's approval** (design-log [#096](../design-log/096-uploads-wait-for-approval.md)). The gated collections are set to "Save changes as draft first" in the Wix CMS; the skill writes to `<collection>__drafts`, and only someone with Publish permission can put it live. The admin previews what's waiting at `/drafts` (private preview key) and approves with `flows/approve.md` or in the Wix dashboard.

**The admin is emailed when something starts waiting.** Four Wix Automations ("Website: … waiting for approval", one per gated collection) send "Waiting for your approval: …" to the admin's site contact when a draft is first saved; nothing in the skill does this. To change who gets them, edit each automation's **Send an email** step in the dashboard (#096).

**`SKILL.md` is the only file that loads on every activation**, so it stays short — rules that apply to every job, the triage that decides *which* job it is, and a table pointing at the one flow file needed. Each flow file is self-contained: its questions, its fields, and how to verify it, so you can read one top to bottom and see the whole flow. The two reference files are shared by all of them.

**Triage is the part that earns its place in `SKILL.md`.** Routing on the noun the person used doesn't work — `דף` covers a Torah sheet, a flyer, and a schedule — so the skill opens the design and routes on what it actually says, and rule 10 tells it to back out of a flow rather than keep narrowing inside the wrong one. See [#055](../design-log/055-upload-skill-triage.md).

Detail belongs in a flow file, not in `SKILL.md`.

**Write it like documentation: what to do and how, nothing else.** Lean, clear, concise — imperative sentences, tables over prose, no paragraph that exists to justify the line above it. Rationale goes in the design log, and that includes the softer forms of it: "previous attempts failed because…", "that's the reassurance", "worth naming outright". A bare consequence clause earns its place only when it changes what the model *does* ("a wrong value throws no error: the sheet uploads, then vanishes from the filters" → so look it up). Anything longer is for `design-log/054` and `055`.

### Sign-up forms

`flows/signup-form.md` builds the on-site sign-up form for an event (design-log [#089](../design-log/089-event-signup-on-site.md)), usually as part of putting up its flyer: from a Google Form or the person's own description, it starts every form with first name, last name, phone and email, picks each question's answer type (buttons for a fixed set of answers), and asks three cards (where the questions come from, payment, the message after sending, who gets the emails; then how many people, extra questions, a Hebrew version; last, which answers are required), shows the closing day in the read-back, and writes a `SignupForms` draft. It was a separate skill, `rck-event-signup`, until #096 folded it in so one skill takes a Canva link all the way to a flyer with its form.

`reference/form-schema.md` mirrors `QUESTION_TYPES` and the row shape in `src/lib/event-signup.ts`. **Change one, change the other in the same PR.**

### Keeping it accurate

`reference/vocabulary.md` mirrors `SEFER_PARSHIOS`, `CHAGIM_ORDER`, and `PIRKEI_AVOS_PERAKIM` in `src/lib/torah-sheets.ts`, and the flyer sections mirror `FlyerCategory` in `src/lib/flyers.ts`. **If you change any of those lists in code, update `vocabulary.md` in the same PR** — a skill that disagrees with the code is worse than no skill, because it teaches the wrong value confidently.

Adding a chag is the likeliest change — `CHAGIM_ORDER` has no "Other" bucket, so a day that isn't on it gets no filter button at all. `Rosh Chodesh` and `Yom Ha'atzmaut`/`Yom Yerushalayim` are the deliberate omissions (#054); everything else the office has asked for is on the list.

A subtler kind of drift, and the one that bit in #055: a value can be **spelled correctly and still render nowhere**, because the page that used to read it no longer does. `Flyers.category: youth` is the live example — `FlyerCategory` still accepts it, `/youth` stopped reading it in #017. So when a page stops consuming a collection or a category, check whether the skill still offers it. The check that catches this isn't "is the value in the union?" but **"which page renders a row with this value, and does that page still ask for it?"**

### Packaging and sharing

Claude Desktop takes a skill as a `.zip` whose **root is the skill folder**:

```bash
npm run skill:pack     # writes skills/rck-website-uploads-<version>.zip
```

The version comes from the `**Version:**` line at the top of `SKILL.md` — **bump it whenever you change the skill.** Because installed copies can drift (see below), a datestamped filename is how you tell "this is broken" from "you're three versions behind". The skill also reports its own version if you ask it.

The zip is **not committed** — it's a build artifact, and a stale one that disagrees with the source folder is exactly the kind of thing that teaches people the wrong value.

### Two ways to get it to people

**Send the zip** (what we do today). They install it themselves: Claude Desktop → Settings → Customize → Skills → upload. Uploading a new zip updates the installed skill in place (it shows as the next version, e.g. "v6 · current", with the older ones in a dropdown); check the **Version:** line in Files → `SKILL.md`. Remove `rck-event-signup` too: it's folded into this skill (#096). *"Custom skills you upload are private to your individual account"* — so everyone needs their own copy, **and nobody gets your fixes until you re-send and they re-upload.** That's the real cost of this route.

**Share it inside an organisation** (better, if it's available). On Team and Enterprise plans:

- An owner enables sharing in Organization settings → Skills — it's off by default — and you then share the skill with individuals. Recipients get it view-only, and *"if you update the skill later, recipients automatically get the updated version."*
- Or an owner uploads it org-wide, and it appears for everyone in Customize → Skills with nothing for them to install. *"Only owners can add or remove organization-wide skills"*; members can toggle it off but can't edit or delete it.

Either way the re-send problem disappears — you edit, they have it. **The catch is org membership, not plan features:** sharing only reaches people inside your own Claude organisation. For the Kollel office that means the Kollel needs its own Team plan with you in it. That's an admin decision, and it's much cheaper than any engineering alternative.

Hand out `INSTALL-for-editors.md` alongside the zip if you're on the manual route — it's the bilingual setup page, written for someone who has never installed anything in Claude before.


### Prerequisites on the user's side

- Claude Desktop, signed in
- The **Canva** connector enabled, signed in to an account with access to the RCK designs
- The **Wix** connector enabled, signed in to their own Wix account, invited to the RCK site with the helper role below — **not admin**: an admin can publish their own drafts
- Code execution enabled (Settings → Capabilities) — skills are greyed out without it

### The helper's Wix role (one-time, in the Wix dashboard)

1. **Roles & Permissions → Manage Roles → + Create New Role**, e.g. "Website helper". Under **CMS** tick **Edit Drafts** only. Under **Media Manager**, allow uploading. Nothing under Editor (any editor permission makes it an admin role).
2. In **each** of Flyers, SignupForms, YouthPrograms and PastEvents: **CMS → the collection → More Actions → Permissions & privacy → + Set permissions for specific roles** → that role → tick **View** and **Create & edit drafts**; leave **Publish** and **Delete** unticked. By default every CMS editor may publish, so this step is what makes the approval a lock. In **DaveningTimes**, give the role **View** only: helpers don't add or change minyan times, and Wix then refuses it even if asked.
3. **Invite** the person (Roles & Permissions → Invite People) with that role.
4. Send them the zip and `INSTALL-for-editors.md`.

If they should also see who signed up, give the role **View** on EventSignups too — it holds people's phone numbers and emails.
