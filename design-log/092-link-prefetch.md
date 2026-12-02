# 092 — Preload pages when a visitor is about to click

**Status:** implemented — released 2026-12-02
**Date:** 2026-12-02
**Author:** claude-session (Yosef directing)
**Related:** #020 (HTML can't be cached), #088 (page loader)

## Problem

Moving between pages feels slow. Measured 2026-12-02 with curl: our HTML takes **0.9–1.8 s** to arrive on every request, while a hashed CSS file from the same host takes 0.09 s. So the time is spent on the server, not the network. Every request renders the page fresh on Wix's server, with several CMS queries, and some requests also pay a cold start (`x-wix-code-baas-cold-request: true`, ~1.2 s). For comparison, denverkollel.org (WordPress with a page cache) serves pages in ~0.18 s, and in 0.4–0.6 s when forced to build fresh. We can't cache HTML (#020), so the render can't be skipped. It can only start earlier.

## Decision

`Layout.astro` emits a `<script type="speculationrules">` block that **prefetches** (doesn't prerender) same-site page links with `eagerness: "moderate"`. On desktop that means a short hover; on phones, Chrome's tap-start and viewport heuristics. The render then runs while the visitor is still moving towards the link, and the click uses the already-fetched page. The #088 loader still covers any click that beats the prefetch.

Excluded: `/api/*`, any path with a dot (PDFs, images, `sitemap-index.xml`), `[download]` links, and anything marked `data-no-prefetch`.

Prefetch, not prerender, because prerender would run each page's scripts (pop-up timers, sign-up draft timers, the loader) for pages the visitor may never open.

### Alternatives considered

- **Astro's built-in `prefetch` (hover strategy, `<link rel=prefetch>`)** works in more browsers, but its hover trigger doesn't fire before a tap on phones, where most visitors are. Its reuse also depends on HTTP caching, which our HTML doesn't allow.
- **Cache HTML for ~60 s at the CDN.** This would be the biggest speed-up, but office edits would take up to a minute to appear, and #020 found Wix overrides our `Cache-Control`. Left for later.
- **Running each page's CMS queries in parallel.** This doesn't conflict with prefetching and would also help. Not done yet.

### Limits

Chrome, Edge and Samsung Internet only. Safari (all iPhones) and Firefox ignore the tag and behave exactly as before. Each prefetch is a real server render, so hovering costs a request even when nobody clicks. "Moderate" keeps that to links someone is clearly heading for.
