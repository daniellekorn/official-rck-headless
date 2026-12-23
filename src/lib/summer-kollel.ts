/**
 * The Summer Kollel page's content (design-log #090): one row in the
 * `SummerKollelPage` collection, edited by the office each year. Photos and
 * videos the row points at can be site paths (/summer-kollel/…) or Wix URLs.
 */
import { items, auth } from "./wix-cms-admin";

/**
 * Whether the Summer Kollel page is public on the live site (design-log #090).
 * While false, the live site has no Summer Kollel: /summer-kollel sends
 * visitors to /learn, and the menu link, the sky-blue banner and the sitemap entry are
 * left out. The dev server always shows it, so it can still be worked on.
 * Flip to true (and publish) the day it should go public.
 */
export const SUMMER_KOLLEL_PUBLIC = true;
export const summerKollelVisible = SUMMER_KOLLEL_PUBLIC || import.meta.env.DEV;

/**
 * Private preview while it is hidden: a visitor who opened
 * /summer-kollel?preview=<SK_PREVIEW_KEY> (the key is a Wix env variable, set
 * with `wix env set`, never in this public repo) sees the page, the menu link
 * and the banner, in that browser only. The middleware checks the key, keeps
 * it in a cookie and marks those responses private and noindex.
 */
export const SK_PREVIEW_COOKIE = "sk_preview";
export const summerKollelVisibleFor = (locals: App.Locals) => summerKollelVisible || locals.skPreview === true;

export interface ScheduleItem {
	/** 24-hour "HH:MM", Israel time. */
	time: string;
	label: string;
	note?: string;
	photo?: string;
}
export interface Include {
	title: string;
	text: string;
}
export interface Quote {
	quote: string;
	name?: string;
	detail?: string;
	/** YouTube link: the quote then sits beside this video, after the main one. */
	video?: string;
}
export interface ChavrusaSlot {
	time: string;
	days?: string;
	who?: string;
}
export interface LifePhoto {
	photo: string;
	caption?: string;
}

export interface SummerKollelPage {
	year?: number;
	yearLabel?: string;
	dates?: string;
	registrationOpen?: boolean;
	signupSlug?: string;
	closedNote?: string;
	heroLine1?: string;
	heroLine2?: string;
	heroIntro?: string;
	returnTitle?: string;
	returnText?: string;
	paidItems?: string;
	includes?: Include[];
	audience?: string;
	schedule?: ScheduleItem[];
	scheduleNote?: string;
	scheduleTitle?: string;
	videoTagline?: string;
	videoCredit?: string;
	testimonials?: Quote[];
	life?: LifePhoto[];
	roshKollelName?: string;
	roshKollelRoles?: string;
	roshKollelPhoto?: string;
	shabbosTitle?: string;
	shabbosText?: string;
	shabbosPhoto?: string;
	contactEmail?: string;
	/** "Learn with a bachur": community chavrusas with the kollel (#090). */
	chavrusaTitle?: string;
	chavrusaText?: string;
	chavrusaSlots?: ChavrusaSlot[];
	chavrusaNote?: string;
	chavrusaClosedNote?: string;
	chavrusaContact?: string;
	chavrusaSlug?: string;
	chavrusaFlyer?: string;
	chavrusaPhoto?: string;
	chavrusaBannerText?: string;
	chavrusaHighlight?: string;
	chavrusaLead?: string;
	chavrusaWho?: string;
	chavrusaShiurTitle?: string;
	chavrusaShiurText?: string;
	chavrusaEvening?: { time: string; label: string; note?: string }[];
	flyerImage?: string;
	bannerText?: string;
	bannerOnHome?: boolean;
	bannerOnLearn?: boolean;
}

export async function getSummerKollelPage(): Promise<SummerKollelPage | null> {
	try {
		const { items: rows } = await auth.elevate(items.query)("SummerKollelPage").limit(1).find();
		return (rows[0] as SummerKollelPage) ?? null;
	} catch (err) {
		console.error("SummerKollelPage query failed:", err);
		return null;
	}
}

/** "14:45" → hours as a number (14.75). Bad values → NaN. */
export function hoursOf(time: string): number {
	const m = /^(\d{1,2}):(\d{2})$/.exec(time?.trim() ?? "");
	return m ? Number(m[1]) + Number(m[2]) / 60 : NaN;
}

/** "14:45" → "2:45 pm"; morning times without the suffix noise ("8:15 am"). */
export function clockLabel(time: string): string {
	const h = hoursOf(time);
	if (Number.isNaN(h)) return time;
	const hh = Math.floor(h);
	const mm = String(Math.round((h - hh) * 60)).padStart(2, "0");
	return `${((hh + 11) % 12) + 1}:${mm} ${hh < 12 ? "am" : "pm"}`;
}

/** Schedule entries with valid times, in time order. */
export function sortedSchedule(page: SummerKollelPage | null): ScheduleItem[] {
	return (page?.schedule ?? [])
		.filter((s) => s?.label && !Number.isNaN(hoursOf(s.time)))
		.sort((a, b) => hoursOf(a.time) - hoursOf(b.time));
}
