# 088 - Page loader: the logo's pages turn while the next page loads

**Status:** accepted
**Date:** 2026-12-01
**Author:** claude-session (yosef directing)

## Problem

Moving between pages sometimes leaves the old page frozen for a moment while the server renders the next one (it fetches from the Wix CMS on every request). Nothing tells the visitor anything is happening. Yosef asked for a premium, Apple-style loader built from the RCK logo, with the book's pages turning until the page arrives.

## Decision

- **A see-through navy veil with the light logo** (`src/components/PageLoader.astro`, placed first in `<body>` by `Layout.astro`). The veil is translucent navy with a light blur, denser behind the logo, so the current page stays visible until the next one replaces it. The logo is 213 px wide (43vw on phones). The full logo stays up, letters included, and gold pages turn quickly from the right of the book onto the left: three leaves, 720 ms each, 240 ms apart, the first turning the moment the loader appears. In Hebrew (`dir=rtl`) the pages turn left-to-right, as in a Hebrew book.
- **Logo layers are cut from `public/logo-vertical-light.png`**, not redrawn, so the logo stays the real one (rck-brand: don't rebuild it). `public/loader/` holds the letters, the wordmark, each side's pages, and `leaf.webp` (the inner right page alone). All share one canvas centred on the spine, so turning the leaf 180° about the centre lands it exactly on the left page. To regenerate after a logo change: split the PNG by colour saturation (gold vs white) and crop round the spine.
- **It only appears when a page is actually slow.** A click on an internal link starts a 220 ms timer; if the new page has replaced the old one by then, nothing shows. Skipped for new-tab and modifier clicks, downloads, file links (PDFs etc.), other sites, same-page anchors, any click another script already cancelled, and links marked `data-no-loader`.
- **Hand-off to the new page: the browser's cross-document view transition** (`@view-transition { navigation: auto }`). Once the new page is fully drawn, the browser fades from the old page, loader included, into it over 0.38 s. A `pageswap` listener skips the transition whenever the loader wasn't showing, so fast page changes look exactly as before. Browsers without support (Firefox today) just cut to the new page.
- **Failsafes:** the old page drops the loader after 15 s (a cancelled navigation) and on back/forward-cache restore.
- **Reduced motion:** no turning; the wordmark breathes gently instead.
- **Dev preview:** on the dev server, add `?loader` to any page URL to show it for 10 s, since local pages load too fast for it to appear on its own.
- No CMS involvement: it's structure, not content.

### Alternatives considered

- **Astro's `<ClientRouter />` (view transitions)** would give a client-side router with loading events, but it changes the lifecycle of every inline script on the site (they'd need `astro:page-load` handlers), which is a large, risky change for a visual nicety.
- **Showing the loader on every first visit** until `load` fires: rejected, it would make the site feel slower, not faster.

### Revised the same day

The first version was fully opaque navy, and the letters faded and blurred away for 1.4 s before the pages started turning (1.65 s per turn). Yosef found that wrong for this site: pages usually load fast, so the logo appeared and the page changed before any page had turned. Replaced with the faster, see-through version above, a third smaller.

The first hand-off also redrew the loader on the new page: a `sessionStorage` flag, read by an inline script at the top of `<head>`, painted it from the first frame and then faded it out. It flashed solid colour, because the page streams in and the loader comes first in `<body>`. The first frame could be the veil over a page with nothing in it yet. Replaced by the view transition, which waits for the new page to render. Don't reintroduce a first-frame overlay.

## Verification

Checked on the dev server on 2026-12-01: forcing the leaving state shows the full logo over the blurred, still-visible page, with the leaves turning right to left; the stage measures 213 px; the `@view-transition` rule is active and `pageswap` is supported in the pane's Chromium. The cross-fade itself can only be seen on a real slow navigation (the live site).

## Implementation Results
