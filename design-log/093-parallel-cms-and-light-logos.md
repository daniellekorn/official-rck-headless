# 093 — CMS requests run together; lighter logos

**Status:** implemented — 2026-12-02
**Date:** 2026-12-02
**Author:** claude-session (Yosef directing)
**Related:** #092 (link preloading, which measured the problem), #020 (HTML can't be cached), #028 (theme colours), #083 (pop-up)

## Problem

After #092, a page that's been preloaded skips the wait for the server's first byte, but the server still takes 1–1.6 s to *finish* the page. Astro renders in order: the page's own code first, then the layout (theme colours), then the nav (team + youth programs), footer (contact info) and pop-up. Each `await`ed its CMS query only when it got its turn, so every page paid for about 5–6 CMS round trips one after another. Four pages (Community, Daven, Donate, Events) also ran their own two queries in sequence.

Separately, the footer showed `logo-vertical-light.png` (2609×1612, 267 KB) at 112 px tall on every page, and `/daven` showed `logo-kba.png` (4000×4000, 1.7 MB) at 112 px square.

## Decision

- **`src/lib/site-data.ts`** starts the five site-wide queries (`getThemeSettings`, `getYouthPrograms`, `getTeam`, `getContactInfo`, `getActivePopup`) together and returns their promises. **`src/middleware.ts`** calls it as soon as a GET page request arrives (not `/api/*`, not file paths) and stores the result on `Astro.locals.site`. Layout, Nav, Footer and PromoPopup `await siteData(Astro.locals).<thing>` instead of calling the getters themselves, so those queries run alongside the page's own instead of after it. If the middleware didn't run, `siteData()` starts them on first use.
- **Team, Youth and Contact** read the same shared promises instead of repeating the query the nav/footer already made.
- **Community, Daven, Donate and Events** run their independent queries with `Promise.all`. Events includes the sign-up forms lookup (#089). Its `getDonateConfig()` stays after, because it's only needed when an event has sign-ups.
- **Safe to start early:** every one of those getters catches its own errors and returns a fallback, so a promise that nobody awaits (a redirect) can't cause an unhandled rejection. The Wix auth middleware is registered `order: "pre"`, so it has set up the Wix client before ours starts any query.
- **Logos:** `public/logo-vertical-light.webp` (544×336, 32 KB) and `public/logo-kba.webp` (336×336, 19 KB), which is 3× their display size so they stay sharp on retina phones. Both are lazy-loaded, with width/height so they don't shift the layout. The PNGs stay: #088's loader layers are cut from `logo-vertical-light.png`.

No CMS fields, content or editor workflow change. An office edit still shows on the next page load.

### Alternatives considered

- **Keep site-wide data in server memory for ~30 s.** Faster still, but an edit to colours, menu, footer or pop-up would take up to 30 s to appear, and Wix's server instances don't share memory, so two visitors could see different versions for a while. Not needed yet.

## Verification

Every page's text from the new build matched the live site line by line (the only difference was the Summer Kollel menu item, which shows only on dev servers by design). Measured on the local dev server, median of 3, full page: Team 1.58 → 0.97 s, Events 2.05 → 0.96 s, Daven 2.25 → 1.00 s, Community 1.83 → 1.02 s, Donate 1.94 → 0.87 s, Contact 1.53 → 1.00 s, home 1.54 → 1.33 s, Learn 1.46 → 1.31 s.
