/**
 * The campaign page's content (design-log #091): one row in the `CampaignPage`
 * collection, edited by the office each year. Until that row exists, the page
 * runs on the defaults below, which carry this year's wording from the Canva
 * flyers ("Torah Together", the 28th Gala Dinner, last year's ambassador and
 * donate flyers). A field set in the row wins over its default; an empty
 * field falls back to it.
 *
 * Photos can be site paths (/campaign/…) or Wix URLs.
 */
import { items, auth } from "./wix-cms-admin";

export interface CampaignPillar {
	/** "Learning", "Growing", "Building": the word before "Together". */
	word: string;
	text: string;
	photo: string;
}
export interface CampaignStat {
	value: string;
	label: string;
}

export interface CampaignPage {
	/** The page, and its link in the menu, exist only while true. */
	isLive?: boolean;
	campaignTitle?: string;
	/** "December 27–29". Empty → not shown. */
	campaignDates?: string;
	heroIntro?: string;

	pillars?: CampaignPillar[];
	stats?: CampaignStat[];

	videoId?: string;
	/** When the row's `videoId` starts showing: "YYYY-MM-DD HH:MM", Israel time (#091). Empty → at once. */
	videoFrom?: string;
	/** A small label on the video, e.g. "Last year's campaign video". Empty = none. */
	videoNote?: string;

	dinnerTitle?: string;
	dinnerDate?: string;
	/** The dinner's day as YYYY-MM-DD: until 17:00 that day, "Attend dinner" leads the top buttons and opens the sign-up form; after that it is not shown. */
	dinnerDay?: string;
	/** The first campaign day as YYYY-MM-DD: from four days before it, "Donate" leads; between the two, "Become an ambassador". */
	campaignStart?: string;
	/** The day the campaign switches itself off, as YYYY-MM-DD (Israel time, from midnight): the same as unticking `isLive` (#101). */
	campaignEnd?: string;
	dinnerVenue?: string;
	dinnerAddress?: string;
	dinnerReception?: string;
	dinnerSeated?: string;
	dinnerFeature?: string;
	dinnerText?: string;
	dinnerFlyer?: string;
	dinnerFlyerHebrew?: string;
	/** Where Register goes: the dinner's Google Form (already sent out this year). */
	dinnerSignupUrl?: string;
	dinnerPhotos?: string[];

	ambassadorTitle?: string;
	ambassadorText?: string;
	ambassadorSteps?: string[];
	ambassadorNote?: string;
	/** CauseMatch's ambassador sign-up. */
	ambassadorUrl?: string;

	donateTitle?: string;
	donateText?: string;
	/** Where Israel (₪) and US ($) donors give: the CauseMatch campaign page, where the donor picks ILS or USD (Yosef, 2026-12-14, #100). Empty → our /donate. */
	donateUrl?: string;
	/** Whether the donate controls (and the floating Donate button) show. Off: a "Coming Soon!" note instead. */
	donationsOpen?: boolean;
	/** Where UK donors give, for a UK tax receipt (Achisomoch). Empty = no UK option. */
	donateUrlUK?: string;
	/** Comma-separated shekel amounts for the chips. */
	donateAmounts?: string;
	/** 2 = every shekel doubled. Empty or 1 → no match shown. */
	matchRatio?: number;
	bankDetails?: string;

	pillarsTitle?: string;
	/** One family per line. The live list is in the CMS row (#091); the one below is only the fallback. */
	campaignPillars?: string;

	/** The green strip on the home page that links here. */
	bannerText?: string;
	/** Untick to hide the strip while the campaign is still on. */
	bannerOnHome?: boolean;

	/** Who to ask about donating or the campaign, shown in the Give section. */
	contactName?: string;
	contactPhone?: string;
	contactEmail?: string;
}

const P = "/campaign/photos/";

export const CAMPAIGN_DEFAULTS: Required<CampaignPage> = {
	// Public since 2026-12-03 (Yosef). A CampaignPage row with isLive unticked switches it off.
	isLive: true,
	campaignTitle: "Torah Together",
	campaignDates: "December 27–29",
	heroIntro:
		"Since 1998, we've been growing together. Come to the dinner, join the team of ambassadors, or give, and be part of what we build next.",

	pillars: [
		{
			word: "Learning",
			text: "Over 90 shiurim every week and 1,000 hours of Torah, for every age and every level. Chavrusas, chaburos, night seder and a summer kollel.",
			photo: `${P}learning-table.jpg`,
		},
		{
			word: "Growing",
			text: "Programs for children, teens, men and women. Hundreds of families connected through our learning and our events.",
			photo: `${P}kids-prizes.jpg`,
		},
		{
			word: "Building",
			text: "Building the Torah community of Ra'anana. One family at a time. We're doing this together.",
			photo: `${P}shiur.jpg`,
		},
	],
	stats: [
		{ value: "28", label: "Years of Torah" },
		{ value: "20", label: "Kollel families" },
		{ value: "90+", label: "Shiurim every week" },
		{ value: "1,000", label: "Hours of Torah a week" },
		{ value: "7", label: "Daily minyanim" },
	],

	videoId: "TUAYUbxZCHY",
	videoFrom: "",
	videoNote: "Last year's campaign video",

	dinnerTitle: "28th Year Gala Dinner",
	dinnerDate: "Sunday, 20 December 2026",
	dinnerDay: "2026-12-20",
	campaignStart: "2026-12-27",
	// From midnight on this day (Israel time) the campaign is over: as if isLive were off (Yosef, 2026-12-14).
	campaignEnd: "2027-01-01",
	dinnerVenue: "Noela Hasharon Hall",
	dinnerAddress: "3 Mishol Gil, Kfar Saba",
	dinnerReception: "19:15",
	dinnerSeated: "20:00",
	dinnerFeature: "Featuring singer Menachem Herman",
	dinnerText:
		"Join us for an evening for the entire community! Seated dinner, music, dancing and celebrating 28 years of Torah Together! Advanced registration is required.",
	dinnerFlyer: "/campaign/dinner-en.jpg",
	dinnerFlyerHebrew: "/campaign/dinner-he.jpg",
	dinnerSignupUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc3W6UwFp7d1uvL3wizR7ERSyIxzB5KGmARCCJyFkYEG5P-Ug/viewform",
	// The December 2026 dinner, plus one kept from the year before: the rabbi on
	// someone's shoulders (`dinner-lift`, Yosef, 2026-12-23).
	dinnerPhotos: [
		`${P}dinner26-program.jpg`,
		`${P}dinner26-tables.jpg`,
		`${P}dinner26-speech.jpg`,
		`${P}dinner26-dancing.jpg`,
		`${P}dinner26-music.jpg`,
		`${P}dinner26-rabbis.jpg`,
		`${P}dinner-lift.jpg`,
		`${P}dinner26-circle.jpg`,
		`${P}dinner26-stage.jpg`,
		`${P}dinner26-together.jpg`,
		`${P}dinner26-hall.jpg`,
		`${P}dinner26-line.jpg`,
	],

	ambassadorTitle: "Become an ambassador",
	ambassadorText:
		"A campaign is more than raising money. It's sharing what RCK means with the people around you. Ambassadors choose a goal and reach out to friends, family, colleagues and neighbors to help reach it.",
	ambassadorSteps: [
		"Your own personal fundraising link",
		"Ready-written WhatsApp and email messages",
		"Simple tips for the conversation",
		"Guidance and support the whole way",
	],
	ambassadorNote:
		"No experience? No problem! If you speak from the heart, you'll do great. Plus, we provide you with an ambassador guide and are with you every step of the way.",
	ambassadorUrl: "https://causematch.com/rck2026-signup",

	donateTitle: "Double your impact",
	donateText:
		"During the campaign every gift is matched, so whatever you give does twice as much: keeping the beis medrash open, the shiurim running and the community growing.",
	donationsOpen: true,
	donateUrl: "https://causematch.com/rck2026",
	donateUrlUK: "https://donate.achisomoch.org/1164",
	donateAmounts: "180, 360, 540, 1000, 1800",
	matchRatio: 2,
	bankDetails: "Halichot Shalom Ra'anana\nBank Mizrahi, branch 423\nAccount 105801",

	pillarsTitle: "Thank you to our Campaign Pillars",
	campaignPillars: [
		"Ricky & Evan Neumann & Families",
		"Daniel Cohen & Family",
		"Peter Veres & Family",
		"Shulamit Yativ & Family",
		"Eli Ausubel & Family",
		"Uri Cohen & Family",
		"Melissa Shwebel & Family",
		"Yirmie Elkus & Family",
		"Paul Vesely & Family",
		"Paul Friedman & Family",
		"Robbie Hilkowitz & Family",
		"Eli Spitalnik & Family",
		"Neil Maurice & Family",
		"Ilan Chasen & Family",
		"Uriel Gochin & Family",
		"Dovid Horwitz & Family",
		"Moshe Horwitz & Family",
	].join("\n"),

	bannerText: "Join our campaign · Donate now!",
	bannerOnHome: true,

	contactName: "Rabbi Dovid Horwitz",
	contactPhone: "054-571-0582",
	contactEmail: "dovidhorwitz@gmail.com",
};

const filled = (v: unknown) => v !== undefined && v !== null && !(typeof v === "string" && !v.trim()) && !(Array.isArray(v) && v.length === 0);

/**
 * Whether this visitor sees the campaign (page, menu link, home strip): when
 * it's on (`isLive`), or for someone holding the site's private preview link
 * (`?preview=<SK_PREVIEW_KEY>`, the same key as the Summer Kollel's; see
 * src/middleware.ts). The live site keeps it hidden from everyone else.
 */
export const campaignVisibleFor = (page: { isLive?: boolean }, locals: App.Locals) =>
	page.isLive === true || locals.skPreview === true;

/** Whether today (Israel time) is on or after `end` (YYYY-MM-DD). No valid date → never over. */
export function campaignOver(end: unknown, now = new Date()): boolean {
	if (typeof end !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(end.trim())) return false;
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
	return today >= end.trim();
}

/**
 * Whether the row's video is still waiting for its start time (Israel time).
 * Empty → not waiting. A time we can't read → waiting, so a typo never shows
 * a video early.
 */
export function videoWaiting(from: unknown, now = new Date()): boolean {
	if (!filled(from)) return false;
	const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/.exec(String(from).trim());
	if (!m) return true;
	const clock = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(now);
	return clock < `${m[1]} ${m[2]}`;
}

/**
 * The row merged over the defaults. `early` (a visitor with the private preview
 * link) shows a video that is still waiting for its `videoFrom`. A missing
 * collection or row → the defaults.
 */
export async function getCampaignPage(early = false): Promise<typeof CAMPAIGN_DEFAULTS> {
	let row: Record<string, unknown> = {};
	try {
		const { items: rows } = await auth.elevate(items.query)("CampaignPage").limit(1).find();
		row = (rows[0] as Record<string, unknown>) ?? {};
	} catch {
		// No collection yet: the defaults carry the page.
	}
	return mergeCampaign(row, early);
}

export function mergeCampaign(source: Record<string, unknown>, early = false, now = new Date()): typeof CAMPAIGN_DEFAULTS {
	const row = { ...source };
	// Until then the built-in video stays, with its own tag.
	if (!early && videoWaiting(row.videoFrom, now)) {
		delete row.videoId;
		delete row.videoNote;
	}
	const out: Record<string, unknown> = { ...CAMPAIGN_DEFAULTS };
	for (const [k, v] of Object.entries(row)) if (!k.startsWith("_") && filled(v)) out[k] = v;
	// The "last year's video" tag belongs to the built-in video only: a new
	// video from the CMS shows no tag unless the row gives it one.
	if (out.videoId !== CAMPAIGN_DEFAULTS.videoId && !filled(row.videoNote)) out.videoNote = "";
	// The automatic end (#101): from `campaignEnd` the campaign is off everywhere
	// isLive is read (page, menu link, home strip, pop-up, sitemap, ambassadors' guide).
	if (campaignOver(out.campaignEnd)) out.isLive = false;
	return out as typeof CAMPAIGN_DEFAULTS;
}

const perRequest = new WeakMap<object, ReturnType<typeof getCampaignPage>>();

/** The same row, asked for once per page view however many components need it (the menu, the header's leaves). */
export function campaignFor(locals: App.Locals): ReturnType<typeof getCampaignPage> {
	let page = perRequest.get(locals);
	if (!page) perRequest.set(locals, (page = getCampaignPage()));
	return page;
}

export function parseAmounts(raw: string | undefined): number[] {
	return (raw ?? "")
		.split(",")
		.map((s) => Number(s.replace(/[^\d.]/g, "")))
		.filter((n) => Number.isFinite(n) && n > 0);
}
