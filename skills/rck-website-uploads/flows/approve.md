# Flow — approving what's waiting

For the admin. Everything the skill writes waits as a draft (`reference/wix.md`); this puts it live. Triggers: "approve", "what's waiting", "publish the pending flyers", "אישור", "מה ממתין".

Only someone with **Publish** permission on the collection can do this. Wix enforces it: if a publish is refused, nothing changed — say that approving is for the admin, and stop.

## 1 · What's waiting

Query every drafts collection: `Flyers__drafts`, `SignupForms__drafts`, `YouthPrograms__drafts`, `PastEvents__drafts`, `DaveningTimes__drafts`. (Torah sheets go straight live and never wait; helpers can't write minyan times, so a draft there is yours.) For each draft, check the published collection for the same `_id`: there → a **change** to something live; not there → **new**.

List them in plain words, grouped, one line each:

```
Waiting for approval

Flyers
 1. Chanukah Mesibah — new · Events · up through 18 Dec · with a sign-up form
 2. Daf Yomi shiur — change: new picture

Past events
 3. Chanukah Mesibah 5786 — new · 12 photos
```

Then the preview: *"See them as they'll look: <site>/drafts"* — and for each form, `<site>/events/<slug>?draft`. The preview only opens in a browser that has the site's private preview key (the same link as the Summer Kollel preview); opened elsewhere it just goes to the home page.

A flyer and its form are approved together — one line, one choice.

Nothing waiting → say so in one line.

## 2 · Which to approve

One multi-select click listing the items (up to 4 per question, up to 4 questions in the same card), with **all of them** ticked: *"Which should go live?"* Then one read-back of exactly what will go live, and "Go ahead?" (**Yes, publish** · **Change something**).

Items left unticked stay waiting. To throw one away instead, they say so: delete the draft (`reference/wix.md` → *Throw a draft away*). That's permanent for a new item — confirm it first; for a change, the live version stays as it is.

**Throwing a draft away also removes its pictures.** Take every Media Manager file the draft points at (`imageUrl`, `imageUrlHebrew`, `flyerImage`, `flyerImageHebrew`, `gallery`, a PDF) that the live row doesn't also use, and no other row or draft uses, and delete them (`reference/wix.md` → *Removing pictures*). Name them in the confirmation: *"…and its picture, which nothing else uses."*

## 3 · Publish

`POST /wix-data/v2/items/publish-draft` with the **published** collection id and the item's `_id`. Flyers before their forms, so a form's link works the moment it's live. A change replaces the live item with the draft; the draft is then gone.

## 4 · Check it live

For each item, load its page (real base URL from the Wix connector) — `/events`, `/learn`, `/daven`, `/youth`, or `/events/<slug>` — and run the *Verify* steps in its flow. Give it about half a minute.

Then hand over in one block: what went live, and for each sign-up form the link to send out, `<site>/events/<slug>`.

A change that swapped a picture leaves the old one in the Media Manager: once you've checked nothing else uses it, delete it (`reference/wix.md` → *Removing pictures*) and say so in the hand-over.
