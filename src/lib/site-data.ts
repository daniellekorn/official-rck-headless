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
 */
export function startSiteData() {
	return {
		theme: getThemeSettings(),
		youthPrograms: getYouthPrograms(),
		team: getTeam(),
		contact: getContactInfo(),
		popup: getActivePopup(),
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
