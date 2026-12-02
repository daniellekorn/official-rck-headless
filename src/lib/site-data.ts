import { getThemeSettings } from "./theme";
import { getYouthPrograms } from "./youth-programs";
import { getTeam } from "./team";
import { getContactInfo } from "./contact-info";
import { getActivePopup } from "./popup";

/**
 * CMS data that every page needs (colours, menu, footer, pop-up), started all
 * at once when a page request arrives instead of one after another as each
 * component renders. Astro renders the page, then the layout, then the nav,
 * footer and pop-up in order, so awaiting each query where it's used made
 * every page pay for ~5 CMS round trips in a row. See design-log/093.
 *
 * Each getter catches its own errors and returns a fallback, so these promises
 * never reject: starting one that nobody awaits (a redirect) is harmless.
 *
 * Results are also kept in this server's memory for 30 seconds, so most page
 * requests skip these queries entirely. The cost: an office edit to colours,
 * menu (team, youth programs), footer (contact info) or pop-up can take up to
 * 30 s to show. Yosef accepted that trade-off. Empty or failed results aren't
 * kept, so a CMS hiccup can't hide content for the full 30 s. See #093.
 */
const KEEP_MS = 30_000;
const kept = new Map<string, { at: number; value: Promise<unknown> }>();

function remembered<T>(key: string, load: () => Promise<T>): Promise<T> {
	const now = Date.now();
	const hit = kept.get(key);
	if (hit && now - hit.at < KEEP_MS) return hit.value as Promise<T>;
	const entry = { at: now, value: load() };
	kept.set(key, entry);
	// The getters return null / [] when the CMS is empty or a query fails;
	// don't hold on to that, try again on the next request.
	entry.value.then((v) => {
		const empty = v == null || (Array.isArray(v) && v.length === 0);
		if (empty && kept.get(key) === entry) kept.delete(key);
	});
	return entry.value as Promise<T>;
}

export function startSiteData() {
	return {
		theme: remembered("theme", getThemeSettings),
		youthPrograms: remembered("youthPrograms", getYouthPrograms),
		team: remembered("team", getTeam),
		contact: remembered("contact", getContactInfo),
		popup: remembered("popup", () => getActivePopup()),
	};
}

export type SiteData = ReturnType<typeof startSiteData>;

/**
 * This request's site-wide data. Started by src/middleware.ts for page
 * requests; started on first use if the middleware didn't (so a component
 * never ends up without data).
 */
export function siteData(locals: App.Locals): SiteData {
	return (locals.site ??= startSiteData());
}
