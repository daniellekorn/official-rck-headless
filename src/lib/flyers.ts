import { items, auth } from "./wix-cms-admin";
import { getDraftById } from "./drafts";

const COLLECTION_ID = "Flyers";

export type FlyerCategory = "schedules" | "learning" | "youth" | "events";

export interface Flyer {
	_id: string;
	title: string;
	category: FlyerCategory;
	/**
	 * Tags field in the CMS — always an array, always lowercase (normalized on read, so
	 * "Daily" and "daily" in the CMS are one tag). Templates re-capitalize for display.
	 */
	subCategory?: string[];
	pdfUrl?: string;
	/**
	 * The public image URL the page renders. Note the collection *also* has an
	 * `image` field, deliberately not read here — 25 of 26 shipped rows carry the
	 * same URL in both, but only this one reaches the page, so a row with `image`
	 * alone renders the "Flyer coming soon" placeholder. See #010's addendum.
	 */
	imageUrl?: string;
	/**
	 * The Hebrew version of the same flyer, as a public image URL. When set, the
	 * card opens on `imageUrl` and a button flips it over to this. See
	 * design-log #084.
	 */
	imageUrlHebrew?: string;
	/** Hebrew title, shown when the card is on its Hebrew side. */
	titleHebrew?: string;
	/**
	 * The link printed on the flyer (usually its QR code) — shown as a line under
	 * the title. Resolved by `flyerLink()` in ./flyer-link. See design-log #084.
	 */
	linkUrl?: string;
	/** Words for that line; when empty they're chosen from the kind of link. */
	linkText?: string;
	linkTextHebrew?: string;
	isActive?: boolean;
	displayOrder?: number;
	removeAfter?: Date | string;
	/**
	 * Exact title of a `category = "learning"` row whose images/PDF this
	 * row should mirror instead of keeping its own — lets the office update one
	 * flyer (in Learning) and have it reflect here too. Falls back to this row's
	 * own `imageUrl`/`pdfUrl` when unset or when no learning row matches. See
	 * design-log #057.
	 */
	linkedFlyerTitle?: string;
	/**
	 * Sunday (Israel time) of the week this `learning` or `events` flyer is the
	 * site-wide pop-up ("Learn with us!" / "Join us!"). Any date inside the Sun–Sat week counts,
	 * so a mistyped Monday still lands in the right week. See design-log #083.
	 */
	featuredWeekOf?: Date | string;
	/**
	 * Optional destination for the pop-up's button when this flyer is featured,
	 * overriding the category default (/learn or /events) — e.g.
	 * "/youth#dor-ldor-for-boys". A site path, or a full https:// URL (opens in
	 * a new tab). See design-log #083.
	 */
	popupLink?: string;
	/**
	 * Optional exact time window (date-time fields) for featuring this flyer,
	 * e.g. Wednesday 20:00 → Saturday 20:00. A row whose window covers "now"
	 * beats any `featuredWeekOf` pick. `featuredUntil` is required for a window
	 * (so a forgotten end can't feature a flyer forever); an empty
	 * `featuredFrom` means "from now". See design-log #083.
	 */
	featuredFrom?: Date | string;
	featuredUntil?: Date | string;
	/**
	 * `events` rows only: keep this flyer out of the automatic event run-up
	 * (`autoFeaturedEvent`) — for flyers whose `removeAfter` isn't really the
	 * event's day, like a season overview. See design-log #083.
	 */
	noAutoPopup?: boolean;
	/**
	 * Make this flyer the default pop-up through this date (inclusive, Israel
	 * time) — shown only when nothing else applies: no timed window, no event
	 * in its run-up, no `featuredWeekOf` pick. E.g. the Gala Dinner until the
	 * dinner. See design-log #083.
	 */
	popupDefaultUntil?: Date | string;
}

/** Both language versions are uploaded, so the card flips between them. */
export function isBilingual(flyer: Pick<Flyer, "imageUrl" | "imageUrlHebrew">): boolean {
	return Boolean(flyer.imageUrl && flyer.imageUrlHebrew);
}

/** Today's date as YYYY-MM-DD in Israel time, regardless of where the server runs. */
export function israelDateStr(d: Date): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jerusalem",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(d);
}

/**
 * A flyer is expired once the day *after* its `removeAfter` date has begun (Israel time).
 * So a flyer set to remove after June 2 still shows all of June 2 and disappears June 3.
 * Empty `removeAfter` = never expires. An unparseable value is treated as never-expires
 * (fail open) so a bad date hides nothing silently.
 */
function isExpired(removeAfter: Flyer["removeAfter"], now: Date): boolean {
	if (!removeAfter) return false;
	const date = removeAfter instanceof Date ? removeAfter : new Date(removeAfter);
	if (Number.isNaN(date.getTime())) return false;
	return israelDateStr(date) < israelDateStr(now);
}

/**
 * A CMS date as YYYY-MM-DD in Israel time. Date-only fields arrive as a plain
 * "YYYY-MM-DD" string (kept as-is — re-parsing it as UTC midnight could shift
 * the day); date-time fields arrive as a Date or ISO string. Unparseable →
 * undefined.
 */
export function cmsDateStr(value: Date | string | undefined): string | undefined {
	if (!value) return undefined;
	if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? undefined : israelDateStr(date);
}

/** Add `days` to a YYYY-MM-DD string, calendar-only (no time zone involved). */
export function addDays(dateStr: string, days: number): string {
	const d = new Date(`${dateStr}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
}

/** The Sunday that starts `now`'s week, as YYYY-MM-DD in Israel time. */
export function israelWeekStart(now: Date): string {
	const today = israelDateStr(now);
	const weekday = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = Sunday
	return addDays(today, -weekday);
}

/**
 * First day (Israel time) of an event's automatic pop-up run-up: the Sunday of
 * the event's week, or — for a Sunday or Monday event, whose own week has
 * barely started — 3 days before it (Thursday / Friday).
 */
export function eventRunUpStart(eventDay: string): string {
	const weekday = new Date(`${eventDay}T00:00:00Z`).getUTCDay(); // 0 = Sunday
	return weekday <= 1 ? addDays(eventDay, -3) : addDays(eventDay, -weekday);
}

/**
 * The event flyer the pop-up shows automatically right now, or null. An
 * `events` row's `removeAfter` is its event day; from `eventRunUpStart` through
 * that day it's in its run-up. Several in their run-up → the soonest event, so
 * the slot hands over to the next event the morning after each one. Opt out
 * per flyer with `noAutoPopup`. Expired rows never reach here (`getFlyers`).
 */
function autoFeaturedEvent(flyers: Flyer[], now: Date): Flyer | null {
	const today = israelDateStr(now);
	let best: { flyer: Flyer; day: string } | null = null;
	for (const flyer of flyers) {
		if (flyer.category !== "events" || flyer.noAutoPopup) continue;
		const day = cmsDateStr(flyer.removeAfter);
		if (!day || day < today || eventRunUpStart(day) > today) continue;
		// Strict `<` keeps the earlier row on a tie — flyers arrive in displayOrder.
		if (!best || day < best.day) best = { flyer, day };
	}
	return best?.flyer ?? null;
}

/** A CMS date-time as epoch ms, or undefined when empty/unparseable. */
function cmsInstant(value: Date | string | undefined): number | undefined {
	if (!value) return undefined;
	const t = (value instanceof Date ? value : new Date(value)).getTime();
	return Number.isNaN(t) ? undefined : t;
}

/**
 * The featured flyer right now among already-fetched flyers, or null. In
 * order: a flyer whose `featuredFrom`–`featuredUntil` window covers `now`;
 * else an upcoming event in its automatic run-up (`autoFeaturedEvent`); else
 * this week's `featuredWeekOf` pick; else a default flyer (`popupDefaultUntil`). Ties
 * go to the lowest `displayOrder` — `getFlyers` already returns them in that
 * order. See design-log #083.
 */
export function pickFeaturedFlyer(flyers: Flyer[], now = new Date()): Flyer | null {
	const t = now.getTime();
	const timed = flyers.find((f) => {
		const until = cmsInstant(f.featuredUntil);
		if (until === undefined) return false;
		const from = cmsInstant(f.featuredFrom);
		return (from === undefined || from <= t) && t < until;
	});
	if (timed) return timed;

	const event = autoFeaturedEvent(flyers, now);
	if (event) return event;

	const start = israelWeekStart(now);
	const end = addDays(start, 6);
	const weekPick = flyers.find((f) => {
		const d = cmsDateStr(f.featuredWeekOf);
		return d !== undefined && d >= start && d <= end;
	});
	if (weekPick) return weekPick;

	const today = israelDateStr(now);
	return (
		flyers.find((f) => {
			const d = cmsDateStr(f.popupDefaultUntil);
			return d !== undefined && d >= today;
		}) ?? null
	);
}

/**
 * This week's featured flyer for the site-wide pop-up — a `learning` or an
 * `events` row (one slot per week across both). See design-log #083.
 */
export async function getFeaturedFlyer(now = new Date()): Promise<Flyer | null> {
	const [learning, events] = await Promise.all([getFlyers("learning"), getFlyers("events")]);
	const candidates = [...learning, ...events].sort(
		(a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
	);
	return pickFeaturedFlyer(candidates, now);
}

async function queryActiveByCategory(category?: FlyerCategory): Promise<Flyer[]> {
	const elevated = auth.elevate(items.query);
	let q = elevated(COLLECTION_ID).eq("isActive", true).ascending("displayOrder").limit(100);
	if (category) q = q.eq("category", category);
	const { items: results } = await q.find();
	return results as Flyer[];
}

export async function getFlyers(category?: FlyerCategory, subCategory?: string): Promise<Flyer[]> {
	try {
		const results = await queryActiveByCategory(category);
		const now = new Date();
		// The subCategory filter runs in memory (not in the query) so it can be
		// case-insensitive — the DB's hasSome is not, and office-entered tags mix case.
		const wanted = subCategory?.toLowerCase();
		let flyers = (results as Flyer[])
			.filter((f) => !isExpired(f.removeAfter, now))
			.map((f) => ({ ...f, subCategory: normalizeTags(f.subCategory) }))
			.filter((f) => !wanted || f.subCategory?.includes(wanted));

		// Resolve linkedFlyerTitle: a row outside "learning" can mirror a learning
		// row's image/pdf instead of keeping its own upload (design-log #057).
		// "learning" rows are the source of truth, so they never chase a link.
		if (category !== "learning" && flyers.some((f) => f.linkedFlyerTitle)) {
			const learning = await queryActiveByCategory("learning");
			const byTitle = new Map(learning.map((f) => [f.title?.trim().toLowerCase(), f]));
			flyers = flyers.map((f) => {
				if (!f.linkedFlyerTitle) return f;
				const source = byTitle.get(f.linkedFlyerTitle.trim().toLowerCase());
				return source
					? {
							...f,
							imageUrl: source.imageUrl,
							imageUrlHebrew: source.imageUrlHebrew,
							pdfUrl: source.pdfUrl,
						}
					: f;
			});
		}

		return flyers;
	} catch (err) {
		console.error(`[flyers] query failed:`, err);
		return [];
	}
}

/**
 * Tags come back lowercased, trimmed, and deduped, so identity is case-insensitive
 * everywhere downstream. Rows saved before the field became Tags may hold a plain
 * string; empty stays undefined so templates can use simple truthiness guards.
 */
function normalizeTags(value: unknown): string[] | undefined {
	const raw = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
	const tags = [
		...new Set(
			raw
				.filter((t): t is string => typeof t === "string")
				.map((t) => t.trim().toLowerCase())
				.filter(Boolean),
		),
	];
	return tags.length > 0 ? tags : undefined;
}

export function uniqueSubCategories(flyers: Flyer[]): string[] {
	return [...new Set(flyers.flatMap((f) => f.subCategory ?? []))].sort();
}

/**
 * Descriptive alt text for specific flyers, keyed by their exact CMS title
 * (including quirks like "." instead of ":" and Hebrew suffixes — these must
 * match the Flyers collection's title field verbatim). Titles not listed here
 * fall back to the caller's default.
 */
const FLYER_ALT_TEXT: Record<string, string> = {
	"TGIF Shiur & Breakfast":
		"TGIF Shiur & Breakfast flyer — men's Halacha shiur with breakfast, Friday mornings, Ra'anana",
	"Beyond the Surface. Penimiyus HaTorah":
		"Beyond the Surface: Penimiyus HaTorah flyer — men's shiur on Chassidus and Torah's inner dimension, Thursday nights, Ra'anana",
	"Daf Yomi with Rabbi Horwitz":
		"Daf Yomi with Rabbi Horwitz flyer — Daf Yomi shiur, Sunday–Thursday nights, with RCK founder Rabbi Dovid Horwitz, Ra'anana",
	"Daf Yomi with Rav Rabi":
		"Daf Yomi with Rav Rabi flyer — English Daf Yomi shiur, daily mornings, with Rav Aharon Rabi, Ra'anana",
	"Dor L'Dor for Boys":
		"Dor L'Dor for Boys flyer — father-son Torah learning night, Motzei Shabbos, Ra'anana",
	"Dor L'Dor for Girls":
		"Dor L'Dor for Girls flyer — mother-daughter Torah learning night, Motzei Shabbos, with Mrs. Devora Cornick, Ra'anana",
	"Foundations. Gemara B'iyun":
		"Foundations: Gemara B'iyun flyer — in-depth Gemara shiur, Sunday and Tuesday mornings, Ra'anana",
	"Kitzur Shulchan Aruch Yomi":
		"Kitzur Shulchan Aruch Yomi flyer — daily halacha shiur, mornings, with Rabbi Yisroel Zaslow, Ra'anana",
	"Learn & Grow Chaburos for Kids":
		"Learn & Grow Chaburos for Kids flyer — weekly Torah chaburos for boys grades 1–6, Sun/Mon/Wed afternoons, with Rav Avraham Aharon Mandelbaum, Ra'anana",
	"Living Inspired for Men":
		"Living Inspired for Men flyer — men's mussar shiur, Monday nights, with Rabbi Isaac Bernstein, Ra'anana",
	"Living Inspired for Women":
		"Living Inspired for Women flyer — women's mussar shiur, Tuesday nights, Ra'anana",
	"Matmonim":
		"Matmonim flyer — Gemara, Daf Yomi, and machshava shiur, daily mornings, Ra'anana",
	"Mishna Yomi":
		"Mishna Yomi flyer — daily Mishna shiur, mornings, with Rav Itamar Gibli, Ra'anana",
	"Night Seder Program":
		"Night Seder Program flyer — men's Halacha and Gemara night seder, Sunday nights, Ra'anana",
	"Practical Halacha for Women":
		"Practical Halacha for Women flyer — women's halacha shiur, Monday nights, Ra'anana",
	"Thursday Night Learning לימוד ליל שישי":
		"Thursday Night Learning flyer — men's mishmar-style learning covering Daf Yomi, Halacha, Parsha, and Chassidus, Thursday nights, Ra'anana",
	"Women's Parsha Shiur":
		"Women's Parsha Shiur flyer — women's Torah portion shiur, Tuesday mornings, Ra'anana",
	"דף יומי עם רב מרגי":
		"Daf Yomi shiur flyer — daily morning Daf Yomi, Ra'anana",
	"הלכות ברכות":
		"Hilchos Brachos shiur flyer — halacha shiur on the laws of blessings, Tuesday/Wednesday mornings, Ra'anana",
	"לימוד סדר ערב":
		"Night seder learning flyer — evening Torah learning, Sunday nights, Ra'anana",
	"Community Schedule": "RCK's weekly minyan and shiur schedule, Ra'anana",
	"Daf Yomi Schedule": "RCK's Daf Yomi shiur schedule, Ra'anana",
};

/** Looks up descriptive alt text for a flyer by its exact title, falling back to `fallback` if unmatched. */
export function flyerAlt(title: string | undefined, fallback: string): string {
	if (!title) return fallback;
	return FLYER_ALT_TEXT[title] ?? fallback;
}

/**
 * One flyer by its row id, expired or not — the event sign-up page (#089)
 * still opens after the event, to say sign-ups are closed. Null when the row
 * is missing or switched off.
 *
 * `draft`: the private preview (#096) — the flyer's pending draft if it has
 * one (switched on or not), otherwise the live row.
 */
export async function getFlyerById(id: string, opts: { draft?: boolean } = {}): Promise<(Flyer & { expired: boolean }) | null> {
	try {
		const draft = opts.draft ? await getDraftById<Flyer>("Flyers", id) : null;
		const elevated = auth.elevate(items.query);
		const flyer = draft ?? ((await elevated(COLLECTION_ID).eq("_id", id).eq("isActive", true).limit(1).find()).items[0] as Flyer | undefined);
		if (!flyer) return null;
		return { ...flyer, subCategory: normalizeTags(flyer.subCategory), expired: isExpired(flyer.removeAfter, new Date()) };
	} catch (err) {
		console.error("getFlyerById failed:", err);
		return null;
	}
}
