import type { APIRoute } from "astro";
import { summerKollelVisible } from "../lib/summer-kollel";
import { getCampaignPage } from "../lib/campaign";

// Our own sitemap, because the one Wix generates at /sitemap.xml returns a 404
// on this headless site even with indexing switched on, so Google has never
// had one. Wix reserves /sitemap.xml and every *-sitemap.xml path, which is
// why this one lives at /sitemap-index.xml. Once Wix's own sitemap works,
// this route can go. See design-log #087.
//
// Built from the page files themselves (subfolders included, so
// /campaign/he is listed), so a new page is listed without touching this
// file. Routes that only redirect, and pages made from a template
// (events/[slug]), are left out.
// Fixed rather than read from the request: behind Wix's proxy the request URL
// isn't guaranteed to carry the public domain.
const ORIGIN = "https://www.rckollel.com";
// /drafts redirects everyone but holders of the preview key (#096).
const REDIRECT_ONLY = new Set(["/programming", "/drafts"]);
// Hidden until it goes public (SUMMER_KOLLEL_PUBLIC, design-log #090).
const HIDDEN = new Set(summerKollelVisible ? [] : ["/summer-kollel"]);

// The campaign's two pages, listed only while the campaign is public
// (`isLive` in the CampaignPage row, design-log #091 and #094).
const CAMPAIGN = new Set(["/campaign", "/campaign/he"]);

const pageFiles = Object.keys(import.meta.glob("./**/*.astro"));
const allPaths = pageFiles
	.map((file) => file.replace(/^\.\//, "/").replace(/\.astro$/, ""))
	.map((path) => (path === "/index" ? "/" : path))
	.filter((path) => !path.includes("[") && !path.split("/").some((part) => part.startsWith("_")))
	.filter((path) => path !== "/404" && !REDIRECT_ONLY.has(path) && !HIDDEN.has(path))
	.sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

export const GET: APIRoute = async () => {
	const campaignPublic = (await getCampaignPage()).isLive === true;
	const paths = campaignPublic ? allPaths : allPaths.filter((path) => !CAMPAIGN.has(path));
	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...paths.map((path) => `  <url><loc>${ORIGIN}${path}</loc></url>`),
		"</urlset>",
		"",
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
