# 103: Meta Pixel on the public pages

**Status:** Accepted
**Date:** 2026-12-22

## Context

RCK's video editor sent a Meta Pixel (ID `1071476432647751`) through the director, for the Torah Together campaign's ads, to go in the `<head>` of every page. (First recorded here as coming from CauseMatch; corrected 2026-12-22.) The instructions use Wix's Settings > Custom Code; this site's pages are rendered by our own code, so it goes in the shared layout.

## Decision

- `src/layouts/Layout.astro` carries the standard pixel code (`PageView` only). The ID and the page rule are in `src/lib/meta-pixel.ts`.
- **Left off:** `/ambassadors` (both languages), `/drafts`, any private-preview visit (the pixel sends the full address, and `?preview=` carries the key), and the dev server.
- Donations are made on CauseMatch, so this pixel sees visits here, not gifts. When checked on 2026-12-22, the CauseMatch page loaded a different pixel (`772298620198981`), not this one.

## Consequences

- Meta receives information about visitors. The site has no privacy or cookie notice; raised with Yosef.
- To remove it: delete `src/lib/meta-pixel.ts` and its uses in the layout.
