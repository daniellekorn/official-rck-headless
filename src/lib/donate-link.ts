/**
 * Labels a CauseMatch donate link so a gift made through it shows as "website"
 * in CauseMatch's donation export (design-log/100). Any other link, or one that
 * already has its own label, comes back unchanged.
 */
export function websiteDonateLink(href: string, place: "campaign_page" | "popup" | "leaves"): string {
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return href; // a page of ours, like /campaign
	}
	if (!/(^|\.)causematch\.com$/.test(url.hostname) || url.searchParams.has("utm_source")) return href;
	url.searchParams.set("utm_source", "website");
	url.searchParams.set("utm_medium", place);
	url.searchParams.set("utm_campaign", "rck2026");
	return url.href;
}
