import { defineMiddleware } from "astro:middleware";
import { startSiteData } from "./lib/site-data";
import { SK_PREVIEW_COOKIE } from "./lib/summer-kollel";

/** Env vars arrive on `locals` on the Wix runtime; the dev server keeps .env.local in import.meta.env. */
const readEnv = (locals: unknown, key: string): string | undefined => {
	const v = (locals as Record<string, unknown> | undefined)?.[key];
	if (typeof v === "string" && v) return v;
	const fromProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key];
	return fromProcess || (import.meta.env as Record<string, string | undefined>)[key] || undefined;
};

// 301s from the old WordPress site (rckollel.com, 13 URLs total) to their
// closest equivalent here. The domain doesn't change, so these have to live on
// *this* site: the moment rckollel.com points at Wix the WordPress install is
// gone and every one of these paths hard-404s — Google results, bookmarks, and
// every link ever shared in a community WhatsApp group.
//
// This is code rather than Wix's dashboard URL-redirect manager because that
// manager doesn't see routes served by a headless CLI site.
//
// Keys are written without a trailing slash; the lookup below strips it, so
// both `/rck-about` and WordPress's canonical `/rck-about/` match. Fragments in
// the targets survive the redirect — browsers carry them over from Location.
//
// Old-site page map (scanned 2026-08-26 via its sitemap + WP REST API):
// there were no posts, and no published URLs outside this list.
const LEGACY_REDIRECTS: Record<string, string> = {
	// About → the homepage history section tells the same 1998-origins story.
	"/rck-about": "/#history",

	// Minyanim → daily + Shabbat/Chag tefilah schedules.
	"/rck-minyanim": "/daven",

	// Four separate old shiurim pages all collapse into one filterable /learn.
	"/rck-all-shiurim": "/learn",
	"/rck-english-shiurim": "/learn",
	"/rck-hebrew-shiurim": "/learn",
	"/rck-learn-torah": "/learn",

	"/rck-community-outreach": "/community",
	"/rck-parsha-sheet": "/torah-sheets",

	// No standalone gallery page here — the old one mixed learning programs,
	// children's programs and the Annual Dinner, while galleries now sit inside
	// the pages they belong to. Home is the honest generic landing spot.
	"/rck-gallery": "/",

	// NOTE: the next two old pages were video archives with no equivalent on
	// this site — ~70 Torah Bytes parsha videos and 11 Choshen Mishpat shiurim
	// from Rabbi Yogel. These targets keep them from 404ing, but they are the
	// closest topical match, not the same content. If those archives ever get
	// rebuilt here, repoint these two.
	"/rck-torah-tidbits": "/torah-sheets#torah-bytes",
	"/rck-choshen-mishpat": "/learn",

	// Empty stub page on the old site whose only real link was "Learn with us".
	"/new-at-rck": "/events",
};

export const onRequest = defineMiddleware(async (context, next) => {
	const path = context.url.pathname.replace(/\/+$/, "") || "/";
	const target = LEGACY_REDIRECTS[path];

	// 301 (not 308) because these are GET-only legacy pages and 301 is what SEO
	// tooling and Google Search Console expect for a permanent move.
	if (target) return context.redirect(target, 301);

	// Page requests: start the CMS queries every page needs (colours, menu,
	// footer, pop-up) now, so they run alongside the page's own queries
	// instead of one after another. Not for API routes or files. See #093.
	if (context.request.method === "GET" && !path.startsWith("/api/") && !/\.[a-z0-9]+$/i.test(path)) {
		context.locals.site = startSiteData();
	}

	// Summer Kollel private preview (#090): ?preview=<key> turns it on for this
	// browser, ?preview=off turns it off. Pages only; the key never appears in code.
	const key = readEnv(context.locals, "SK_PREVIEW_KEY");
	const asked = context.url.searchParams.get("preview");
	if (asked === "off") context.cookies.delete(SK_PREVIEW_COOKIE, { path: "/" });
	else if (key && key.length >= 12) {
		if (asked === key) {
			context.cookies.set(SK_PREVIEW_COOKIE, key, { path: "/", maxAge: 60 * 60 * 24 * 90, httpOnly: true, secure: true, sameSite: "lax" });
			context.locals.skPreview = true;
		} else if (context.cookies.get(SK_PREVIEW_COOKIE)?.value === key) {
			context.locals.skPreview = true;
		}
	}

	const response = await next();
	if (context.locals.skPreview) {
		// Never let a shared cache (CDN) keep or index a page rendered for a
		// preview visitor. `private, no-cache` rather than `no-store`: the
		// preview browser may keep its own copy, so Back/Forward and preloaded
		// pages stay instant (no-store made every Back/Forward on the whole
		// site re-ask the server, ~1 s). See #095.
		try {
			response.headers.set("Cache-Control", "private, no-cache");
			response.headers.set("X-Robots-Tag", "noindex, nofollow");
		} catch {
			/* immutable headers (e.g. some redirects): nothing to protect there */
		}
	}
	return response;
});
