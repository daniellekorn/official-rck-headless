# 087 - Search visibility: keyword copy, real headings, own sitemap

**Status:** implemented
**Date:** 2026-11-30
**Author:** claude-session (yosef directing)
**Related:** [#062](062-legacy-wordpress-301-redirects.md) (old-site URLs already 301 here)

## Problem

RCK didn't appear on Google for topic searches like "shiurim english raanana", "taharas hamishpacha raanana" or halacha questions. Search Console (via the Wix GSC API, 2026-11-30) showed the site only gets traffic for its own name: "raanana community kollel" ranks #1, while no topic search shows up at all.

What we found:

- **No sitemap, ever.** Wix's generated `/sitemap.xml` (and `pages-sitemap.xml`) return 404 on this headless site, even though robots.txt points at it. Site indexing is *on*: the site-wide SEO tags carry no `noindex`. Search Console is connected and verified (2026-10-21), but no sitemap was ever submitted and no indexing was ever requested. Google has had to find the inner pages through links alone.
- **Headings said nothing.** The home `<h1>` was only the logo (alt "RCK"). /learn, /daven and /community had headings like "Learn With Us" with no intro line, and the community topics (Taharas HaMishpacha, Beis Din…) were `<span>`s inside `<summary>`, so they weren't headings either.
- **The site name was "RCK Official Headless"**, which showed as `og:site_name` on every shared link.

Titles and meta descriptions were already good and stay owned by the Wix dashboard (see the comment in `Layout.astro`).

## Decision

- **Intro lines under the page headings** on Learn, Daven and Community, written for the words people search: English and Hebrew shiurim, minyan times, taharas hamishpacha shaalos, beis din. They're **hardcoded in the page files**, like the existing subtitles on /youth, /donate and /torah-sheets. They describe what each page *is*, which changes about as rarely as the page structure does, so they don't need a CMS field.
- **The home `<h1>` gets the full name** as screen-reader-only text after the logo. The visible "The Ra'anana Community Kollel" line under it is `aria-hidden` so screen readers don't read it twice.
- **Community FAQ topics become `<h2>`s** inside their `<summary>`. That's valid HTML, and the styles are identical because `global.css` gives h2 the same font and weight the class already set.
- **Our own sitemap at `/sitemap-index.xml`**, built from `src/pages/*.astro`, so a new page is listed automatically; `/programming` is left out because it only redirects. Wix reserves `/sitemap.xml` and `*-sitemap.xml`, so this is the path Wix's docs suggest for one you serve yourself. When Wix's own sitemap starts working, delete this route.
- **Richer organization structured data** in `Layout.astro`: description, url, logo, areaServed, languages, and alternate names.
- **Dashboard-side (done through the Wix API, not code):** site display name changed to "RCK Ra'anana Community Kollel".

## Still to do outside the code

- Done 2026-11-30: robots.txt now lists `sitemap-index.xml` next to Wix's `sitemap.xml` (set through the Wix Robots.txt API). Wix's Submit Sitemap call can only submit its own `/sitemap.xml`, which Google logs with 1 error while it 404s. Request Indexing failed with `GOOGLE_INDEXING_PERMISSION_MISSING`: the Google account linked to Wix never granted that permission.
- Still open: add `sitemap-index.xml` and request indexing in Search Console itself.
- Report the `/sitemap.xml` 404 to Wix.
- A Google Business Profile for the map results.

## Verification

Checked on the dev server on 2026-11-30. `/sitemap-index.xml` lists the 10 real pages on `https://www.rckollel.com`, with `/programming` left out. The home `<h1>` now reads "RCK – The Ra'anana Community Kollel…", and the five community topics are `<h2>`s that look the same as before. The new intro lines show under the Learn, Daven and Community headings. `npm run build` is clean, and `check:design-log` is clean. The site rename shows up live as `og:site_name`.

## Implementation Results

- `222a2b2` - shipped and released to rckollel.com on 2026-11-30.
