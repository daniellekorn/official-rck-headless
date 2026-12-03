# Talking to Wix

Read this **before your first write**. **Use the Wix connector** (the MCP tools) — it's authenticated and knows the site. The docs links at the bottom are for when it isn't enough. Don't web-search for Wix API details.

## Most things go in as a draft

These collections wait for the admin's approval before anything shows on the site:

| Collection | Its drafts |
|---|---|
| `Flyers` | `Flyers__drafts` |
| `SignupForms` | `SignupForms__drafts` |
| `YouthPrograms` | `YouthPrograms__drafts` |
| `PastEvents` | `PastEvents__drafts` |
| `DaveningTimes` | `DaveningTimes__drafts` |

The site reads only the published collection. **Never write to the published collection** — Wix refuses it anyway. Write to the drafts collection, then the item waits until someone with Publish permission publishes it (`flows/approve.md`).

**Check before your first write** to one of these. Read the collection (`GET /wix-data/v2/collections/{id}`). If its `plugins` has no `DRAFT_ITEMS` entry, approval isn't switched on for it: stop and say this one isn't set up for approval yet, and that it's worth asking Yosef. Never write it live instead.

**`TorahSheets` is the exception: it goes straight live, no approval.** Create the row in `TorahSheets` itself, and change one with a PATCH on `TorahSheets` (below, with the published collection id). No draft, no hand-over message — just verify it on the site.

Media uploads (images and PDFs in the Media Manager) aren't drafts and don't need approval — nothing shows on the site until a row points at them.

### A new item

Create it in the drafts collection. It keeps the same `_id` when it's published, so a sign-up form can point at a draft flyer's `_id`.

```
POST /wix-data/v2/items
{ "dataCollectionId": "Flyers__drafts", "dataItem": { "data": { … } } }
```

### Changing an item that's already up

The live version stays up, unchanged, until the change is approved.

1. Look in the drafts collection for a draft with this `_id` first. If there is one, a change is already waiting — patch that draft (step 3).
2. Otherwise make a draft copy of the live item: `POST /wix-data/v2/items/create-draft` `{ "dataCollectionId": "Flyers", "dataItemId": "<id>" }` (the **published** id).
3. **PATCH** the draft, naming only the fields that change:

```
PATCH /wix-data/v2/items/{dataItemId}
{
  "dataCollectionId": "Flyers__drafts",
  "patch": {
    "dataItemId": "{dataItemId}",
    "fieldModifications": [
      { "fieldPath": "imageUrl", "action": "SET_FIELD",
        "setFieldOptions": { "value": "https://static.wixstatic.com/media/…" } }
    ]
  }
}
```

Other actions: `REMOVE_FIELD`, `INCREMENT_FIELD`.

**`PUT` is a full replace**: *"After an item is updated, it only contains the fields included in the `dataItem.data` payload in the request."* Never send a partial `PUT` — it once wiped a sheet's title, parsha and PDF. PATCH avoids that.

### Taking something down

A hide (`isActive`/`active` → false, or a flyer's `removeAfter` → yesterday) is a change like any other: a draft, waiting for approval. Deleting a live item can only be done by someone with Publish permission; if you aren't allowed, say the admin will have to do it.

### Old pictures

When a change swaps a picture, **don't delete the old one**: it's still on the live site until the change is approved. The approver tidies up (`flows/approve.md`).

### Removing pictures

`POST /site-media/v1/bulk/files/delete` with `{ "fileIds": ["f477b1_abc…~mv2.jpg"] }`. The file id is the part after `/media/` in a `static.wixstatic.com` URL, or after `wix:image://v1/` (up to the next `/`) in an internal reference. Leave out `permanent`: the files go to the Media Manager's trash, where they can be restored.

Before deleting, query the collection and its drafts for the file id (in `imageUrl`, `flyerImage` and the rest) — **never remove a file a live row or another draft still uses**: the site shows a broken picture with no error.

## Endpoints

| Job | Call |
|---|---|
| Read a collection's settings | `GET /wix-data/v2/collections/{id}` |
| Read rows | `POST /wix-data/v2/items/query` — `{ dataCollectionId, query }` (published or drafts id) |
| Create a draft | `POST /wix-data/v2/items` on the drafts id |
| Draft copy of a live item | `POST /wix-data/v2/items/create-draft` — published id |
| **Change part of a draft** | `PATCH /wix-data/v2/items/{dataItemId}` on the drafts id |
| Throw a draft away | `DELETE /wix-data/v2/items/{dataItemId}?dataCollectionId=<drafts id>` |
| Publish a draft (admin) | `POST /wix-data/v2/items/publish-draft` — `{ dataCollectionId: <published id>, dataItemId }` |
| Import a file by URL | `POST /site-media/v1/files/import` — `{ url, mimeType, displayName, parentFolderId }` |
| Remove files (to the trash) | `POST /site-media/v1/bulk/files/delete` — `{ fileIds }` |
| List media folders | `GET /site-media/v1/folders` |

Images can also go through the connector's dedicated image-upload tool, which accepts chat attachments as well as URLs and returns a `wixstatic.com` URL. PDFs can't — they need the import endpoint.

## Importing a file is not instant

**The MIME type.** The import needs either a `mimeType` in the request or a file extension in `displayName` or `url`. A Canva export URL often has neither, so **set `mimeType` explicitly** (`application/pdf`, `image/jpeg`) and give `displayName` a real extension.

**It comes back `PENDING`.** The file is still processing and isn't usable yet. Wait until it's ready (re-read the file descriptor), then write the row. A row pointing at a file that isn't there renders a broken card.

## Field formats — read a row first

Before your first write to a collection, read one existing row. The **value format** for media fields is only reliably learned by looking, and getting it wrong fails silently:

- `Flyers.imageUrl` — a **plain public URL** (`https://static.wixstatic.com/media/…`). A `wix:image://` value renders a broken image.
- `TorahSheets.pdfFile`, `canvaPdfBackup` — Document fields, which **do** take Wix's internal reference format.
- `TorahSheets.pdfThumbnail` — an Image field.

Mirror exactly what the existing row uses.

## The site's public URL

**Don't assume a domain.** Get the live URL from the Wix connector (the site-context call returns it). Guessing sends people to a page that doesn't exist — it happened, with `rckollel.org`.

The preview of what's waiting is `<site>/drafts`; a sign-up page's preview is `<site>/events/<slug>?draft`. Both open only in a browser that has the site's private preview key, so the person uploading usually can't see them — that's expected.

## When the connector isn't enough

If a call 404s, a shape is rejected, or the connector's docs search comes back empty, the REST reference is readable as plain markdown. **Append `.md` to any `dev.wix.com/docs/` URL.**

| For | Fetch |
|---|---|
| Index of everything | `https://dev.wix.com/docs/llms.txt` |
| Drafts and publishing | `https://dev.wix.com/docs/api-reference/business-solutions/cms/skills/cms-publishing-flow-visible-hidden.md` |
| All data-item endpoints | `https://dev.wix.com/docs/api-reference/business-solutions/cms/data-items.md` |
| Patch (partial update) | `…/cms/data-items/patch-data-item.md` |
| What an error code means | `https://dev.wix.com/docs/api-reference/business-solutions/cms/wix-data-error-codes.md` |
| Media Manager files | `https://dev.wix.com/docs/api-reference/assets/media/media-manager/files.md` |
| Importing a file | `…/media-manager/files/import-file.md` |

`llms-full.txt` also exists but it's ~38 MB — never fetch it.

This is a fallback, not the first move: it tells you the shape of a call, not the state of this site. The connector stays the way you actually read and write.
