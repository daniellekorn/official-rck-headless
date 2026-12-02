# 095 — Faster private previews: Back/Forward, Summer Kollel loading

**Status:** implemented — 2026-12-02
**Date:** 2026-12-02
**Author:** claude-session (Yosef directing)
**Related:** #090 (Summer Kollel private preview link), #091/#094 (campaign page), #089 (sign-up layer), #092/#093 (site speed)

## Problem

Yosef found the private Summer Kollel and campaign pages laggy when clicking onto and away from them. Measured on a dev server with a test preview key:

- **Every page was `Cache-Control: private, no-store` for a preview visitor**, not only the private pages. The preview cookie lasts 90 days and applies site-wide. `no-store` forbids the browser from keeping any copy, so every Back/Forward had to ask the server again: **0.9–1.2 s**, against ~0.1 s for a normal visitor. Preloading (#092) still worked.
- **/summer-kollel asked the CMS three times in a row**: the page row, then the application form, then the chavrusa form. Server time was 1.5–1.9 s against 0.7–1.1 s for other pages.
- **Hidden sign-up layers downloaded their flyer up front.** `EventSignup` always loaded its flyer eagerly, plus a "backdrop" image that, for flyers stored on the site, is the full file. The /summer-kollel application layer pulled the 488 KB `flyer-2027d.jpg` on every visit, although it only shows when someone opens the form. Event layers on /events did the same.
- **Heavy Summer Kollel images:** the header `logo.png` (1400 px wide, 158 KB, shown at ≤ 346 px) and the Rosh Kollel cutout `rabbi-stohl-cutout.png` (760 px, 423 KB, shown at ~200 px).

## Decision

- **Preview responses send `private, no-cache`** (was `private, no-store`). `private` still keeps any shared cache (CDN) from storing a preview-rendered page; `no-cache` lets the preview visitor's own browser keep a copy and revalidate it. Back/Forward and the back/forward cache work again. `X-Robots-Tag: noindex, nofollow` is unchanged.
- **/summer-kollel fetches both sign-up forms together** with `Promise.all`, after the page row (the slugs come from it).
- **`EventSignup` takes `eager` (default `true`).** On an event's own page (/events/<slug>) the flyer is the main content and still loads at once. `SignupLayer` passes `eager={false}`: the flyer and its backdrop are lazy, and since the layer is `display: none` until opened, they download only when it opens.
- **Lighter images, same look:** `public/summer-kollel/logo.webp` (1040 px, 55 KB, 3× display) replaces `logo.png` in the page. `rabbi-stohl-cutout.png` is resized in place to 480 px (208 KB, still ~2.2× display) and keeps its name, because the CMS row points at that path. A 256-colour version (60 KB) was tried and rejected: blotchy skin tones.

### Not changed

- The campaign page's two dinner flyers (English and Hebrew sides of one flip card, ~350 KB each) are already lazy. On big screens they load early because the page is short. Deferring the hidden side until the card flips was left for later.

## Verification

On the dev server with a test preview key: preview Back/Forward 0.9–1.2 s → 0.07 s. /summer-kollel images on arrival: desktop 1.53 MB → 0.73 MB, phone 1.38 MB → 0.58 MB. Server time 1.5–1.9 s → ~1.1 s. The application form still shows its flyer when opened, and the logo and cutout render correctly. Type check: only the existing `index.astro` error.
