# Flow — a youth program's flyer

Collection `YouthPrograms`, one row per program; everything on `/youth` comes from here. Writing: `reference/wix.md`.

**This flow only replaces the flyer of a program already on the youth page.** Never add a program (a new section), rename one, change its description, contact or photos, hide it, or delete it. If they want any of that: say it's Yosef's to do on the youth page, nothing has changed, and they can message him. Don't write a row for it, even as a draft.

- An ongoing kids' or teens' program **not on the page** → that's a new section: Yosef's.
- A **one-off** for kids (Chanukah mesibah, trip, Lag BaOmer bonfire) → an Events flyer with an audience tag: `flows/flyer.md`.
- Never a `Flyers` row with `category: youth`: no page reads it.

## 1 · Which program

Read the published rows (`active: true`) and match the design's title to one. Name the row you found and confirm it: *"This is the new flyer for Dor L'Dor for Boys — right?"* (**Yes** · **No**).

No match → it's a new program: Yosef's (above). Stop there.

## 2 · Where its flyer comes from

**`linkedFlyerTitle` set** → this program shows the picture of the Learning flyer with that title, on both `/learn` and `/youth`. Replace **that Learning flyer's** picture instead: `flows/flyer.md` → *B — replacing a flyer's picture*. Say it changes both pages. Don't touch the youth row.

**Empty** → the picture is the youth row's own `flyerImage`; carry on below.

## 3 · Replace the picture

1. **The Canva link**, and which page.
2. **Read back** what's changing and what's staying:

   ```
   Program:  Dor L'Dor for Boys
   Changing: the flyer → page 1 of the new Canva design
   Staying:  everything else on the youth page
   ```

3. **Swap the image**: export a JPG, upload it, then a draft copy of the row and a PATCH of `flyerImage` on the draft (`reference/wix.md`).
4. **Keep the old image.** It stays on the live site until the change is approved.

`flyerImage` takes Wix's **internal reference** (`wix:image://v1/…`), not the plain public URL `Flyers.imageUrl` needs. Only the internal form carries `#originWidth`/`#originHeight`, which lets the page match the frame to the image's shape; a plain URL falls back to a fixed 3:4 crop. Read the row's current value and mirror its format.

## Verify

After approval (`flows/approve.md`), load `/youth` (real base URL from the Wix connector): the program's section shows the new flyer. For a linked flyer, check `/learn` too.
