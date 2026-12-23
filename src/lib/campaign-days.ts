/**
 * When the campaign leaves and the dates on the home strip stop, to
 * the hour (Israel time): the end of Wednesday night, 30 December 2026 (Yosef,
 * 2026-12-23), a day after the campaign itself (December 27–29). They have no start: they show from the moment they're published.
 */
export const CAMPAIGN_CLOSES = "2026-12-31 00:00";

/** Now in Israel as "YYYY-MM-DD HH:MM". On the dev server `?day=` and `?time=` stand in for it. */
export function campaignNow(url: URL): string {
	const now = new Intl.DateTimeFormat("sv-SE", {
		timeZone: "Asia/Jerusalem",
		dateStyle: "short",
		timeStyle: "short",
	}).format(new Date());
	const day = import.meta.env.DEV ? url.searchParams.get("day") : null;
	if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return now;
	const time = url.searchParams.get("time") ?? "";
	return `${day} ${/^\d{2}:\d{2}$/.test(time) ? time : "12:00"}`;
}

export const campaignRunning = (url: URL) => campaignNow(url) < CAMPAIGN_CLOSES;
