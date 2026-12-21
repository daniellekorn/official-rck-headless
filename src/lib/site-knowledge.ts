import { getHomepage } from "./homepage";
import { getTeam } from "./team";
import { getFlyers, type Flyer } from "./flyers";
import { getPastEvents } from "./past-events";
import { getYouthPrograms } from "./youth-programs";
import { getCommunityPage, getCommunityMembers } from "./community";
import { getDaveningGrouped } from "./davening";
import { getComputedShabbosSchedule, getComputedWeekdaySchedule, upcomingTaanis } from "./zmanim-schedule";
import { getTorahSheets } from "./torah-sheets";
import { getSummerKollelPage } from "./summer-kollel";
import { getDonateConfig, getDonatePurposes } from "./donate";
import { getContactInfo } from "./contact-info";
import { getWhatsappGroups } from "./whatsapp-groups";
import { getHistory } from "./history";
import { ricosToPlainText } from "./ricos";
import saved from "../../campaign-bot/flyer-readings.json";

/**
 * Everything the public website shows, as text, for RCK Bot (design-log #099).
 * It reads the same CMS collections the pages render, so the bot is as up to
 * date as the site. Flyers are pictures: their wording (day, time, teacher,
 * place) is read once by Claude and kept in this server's memory, keyed by
 * the image address, so a new or changed flyer is read again automatically.
 *
 * Readings already made are saved in campaign-bot/flyer-readings.json
 * (`npm run bot:flyers` refreshes it from the live site), so a server restart
 * starts with them and only new or changed flyers are read. A flyer that's no
 * longer on the site is simply never looked up, and the next refresh drops it.
 *
 * The whole bundle is kept for 10 minutes, so the bot's prompt stays the same
 * between questions (prompt caching) and an office edit reaches it within
 * 10 minutes.
 */

const KEEP_MS = 10 * 60_000;
const STALE_MS = 60 * 60_000;
let kept: { at: number; text: string; keepMs: number } | null = null;
/** Kept only a minute while some flyers are still being read, so their wording joins soon. */
const PARTIAL_MS = 60_000;
let building: Promise<string> | null = null;

/** Fields that are pictures, media, layout or bookkeeping: nothing the bot can say. */
const DROP =
	/^_|image|photo|gallery|video|pdf|thumbnail|canva|aspect|sortorder|displayorder|featured|popup|theme|color|colour|isphoto|^active$|mosadid|apivalid|hostedpageurl|signupslug|raw$|noautopopup|linkedflyertitle|createddate|filename/i;
/** Fields holding Wix rich text. */
const RICH = new Set(["bio", "description", "blurb", "mealsDescription"]);

function clean(value: unknown, key = ""): unknown {
	if (value == null || value === "") return undefined;
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	if (RICH.has(key) && typeof value === "object") return ricosToPlainText(value) || undefined;
	if (Array.isArray(value)) {
		const out = value.map((v) => clean(v)).filter((v) => v !== undefined);
		return out.length ? out : undefined;
	}
	if (typeof value === "object") {
		const out: Record<string, unknown> = {};
		for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
			if (DROP.test(k)) continue;
			const c = clean(v, k);
			if (c !== undefined) out[k] = c;
		}
		return Object.keys(out).length ? out : undefined;
	}
	if (typeof value === "string" && /^wix:(image|video|document):/.test(value)) return undefined;
	return value;
}

const safeSync = <T>(fn: () => T): T | null => {
	try {
		return fn();
	} catch {
		return null;
	}
};

const json = (v: unknown) => JSON.stringify(clean(v) ?? null);

/* ── Flyer wording, read by Claude ─────────────────────────────────────── */

const flyerText = new Map<string, Promise<string>>();
/** Flyers whose reading has finished, read or not (a failed one isn't tried again until the server restarts). */
const flyerDone = new Set<string>();

// Start with the saved readings.
for (const [url, text] of Object.entries((saved as { readings?: Record<string, string> }).readings ?? {})) {
	if (!text) continue;
	flyerText.set(url, Promise.resolve(text));
	flyerDone.add(url);
}

async function readFlyer(url: string, apiKey: string): Promise<string> {
	try {
		const res = await fetch("https://api.anthropic.com/v1/messages", {
			method: "POST",
			headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
			body: JSON.stringify({
				model: "claude-haiku-5-5",
				max_tokens: 500,
				thinking: { type: "disabled" },
				output_config: { effort: "low" },
				messages: [
					{
						role: "user",
						content: [
							{ type: "image", source: { type: "url", url } },
							{
								type: "text",
								text: "This is a flyer from RCK (Ra'anana Community Kollel). Write out what it says, as short plain lines: what it is, who teaches or leads it, who it's for, the days and times, the place, the language, the cost, how to sign up or join, and any contact. Copy names, times and numbers exactly. Leave out decoration and anything you can't read. No introduction.",
							},
						],
					},
				],
			}),
		});
		if (!res.ok) throw new Error(`${res.status} ${await res.text().catch(() => "")}`);
		const data = (await res.json()) as { content?: { type: string; text?: string }[] };
		return (data.content ?? []).map((b) => (b.type === "text" ? b.text : "")).join("").trim();
	} catch (err) {
		console.error("[site-knowledge] flyer", url, err);
		return "";
	}
}

/** The flyers' wording, waiting at most `waitMs`; slower ones fill in for the next build. */
async function flyerWords(flyers: Flyer[], apiKey: string | undefined, waitMs: number): Promise<Map<string, string>> {
	const words = new Map<string, string>();
	const jobs = flyers
		.filter((f) => f.imageUrl)
		.map(async (f) => {
			const url = f.imageUrl!;
			if (!flyerText.has(url)) {
				if (!apiKey) return; // no key (local): saved readings only
				flyerText.set(url, readFlyer(url, apiKey).finally(() => flyerDone.add(url)));
			}
			const t = await flyerText.get(url)!;
			if (t) words.set(f._id, t);
		});
	await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, waitMs))]);
	return words;
}

/**
 * Every flyer now on the site with its reading (reading any that are new),
 * for `npm run bot:flyers` to save. Flyers that are gone aren't included, so
 * saving this replaces the old file.
 */
export async function currentFlyerReadings(apiKey: string): Promise<Record<string, string>> {
	const lists = await Promise.all((["learning", "events", "schedules", "youth"] as const).map((c) => getFlyers(c).catch(() => [] as Flyer[])));
	const flyers = lists.flat();
	await flyerWords(flyers, apiKey, 90_000);
	const out: Record<string, string> = {};
	for (const f of flyers) {
		const url = f.imageUrl;
		if (!url || out[url]) continue;
		const t = await (flyerText.get(url) ?? Promise.resolve(""));
		if (t) out[url] = t;
	}
	return out;
}

/* ── The bundle ────────────────────────────────────────────────────────── */

async function build(apiKey: string | undefined): Promise<{ text: string; complete: boolean }> {
	const safe = <T>(p: Promise<T>, fallback: T) => p.catch(() => fallback);
	const [home, team, learning, events, schedules, youthFlyers, past, youth, community, members, davening, sheets, summer, donate, purposes, contact, groups, history] =
		await Promise.all([
			safe(getHomepage(), null),
			safe(getTeam(), []),
			safe(getFlyers("learning"), []),
			safe(getFlyers("events"), []),
			safe(getFlyers("schedules"), []),
			safe(getFlyers("youth"), []),
			safe(getPastEvents(), []),
			safe(getYouthPrograms(), []),
			safe(getCommunityPage(), null),
			safe(getCommunityMembers(), []),
			safe(getDaveningGrouped(), null),
			safe(getTorahSheets(), []),
			safe(getSummerKollelPage(), null),
			safe(getDonateConfig(), null),
			safe(getDonatePurposes(), []),
			safe(getContactInfo(), null),
			safe(getWhatsappGroups(), []),
			safe(getHistory(), []),
		]);

	const allFlyers = [...learning, ...events, ...schedules, ...youthFlyers];
	const words = await flyerWords(allFlyers, apiKey, 9000);
	const flyers = (list: Flyer[]) =>
		list.map((f) => ({
			title: f.title,
			titleHebrew: f.titleHebrew,
			tags: f.subCategory,
			link: f.linkUrl,
			showsUntil: f.removeAfter,
			flyerSays: words.get(f._id),
		}));

	// Torah sheets: titles only, grouped by series (there are many).
	const sheetTitles: Record<string, string[]> = {};
	for (const s of sheets) (sheetTitles[s.series] ??= []).push(s.title);

	const complete = !apiKey || allFlyers.every((f) => !f.imageUrl || flyerDone.has(f.imageUrl));
	const part = (title: string, path: string, data: unknown) => `## ${title} (${path})\n${json(data)}`;
	const text = [
		"Live content of rckollel.com, read from the website's CMS just now. Flyers are pictures; `flyerSays` is their wording as read from the picture. Link pages as https://www.rckollel.com + the path.",
		part("Home page", "/", home),
		part("Learn: shiurim, chaburos and learning programs", "/learn", flyers(learning)),
		part("Events: upcoming", "/events", flyers(events)),
		part("Events: past events", "/events", past),
		part("Davening times this week (worked out from the zmanim, as the page shows them)", "/daven", {
			weekday: safeSync(() => {
				const week = getComputedWeekdaySchedule();
				return { ...week, taanis: upcomingTaanis(week.taanis) };
			}),
			shabbos: safeSync(getComputedShabbosSchedule),
			fromCms: davening,
		}),
		part("Schedules (flyers)", "/daven", flyers(schedules)),
		part("Youth programs", "/youth", youth),
		part("Youth flyers", "/youth", flyers(youthFlyers)),
		part("Team: rabbis and avreichim", "/team", team),
		part("Community: meals, gabbai, taharas hamishpacha, beis din", "/community", community),
		part("Community members", "/community", members),
		part("Summer Kollel", "/summer-kollel", summer),
		part("Donate (outside the campaign)", "/donate", { config: donate, purposes }),
		part("Contact details", "/contact", contact),
		part("WhatsApp groups", "/", groups),
		part("History", "/", history),
		part("Torah sheets (titles by series)", "/torah-sheets", sheetTitles),
	].join("\n\n");
	return { text, complete };
}

/**
 * The site as text for the bot; rebuilt every 10 minutes. For up to an hour after
 * that the old text still answers at once while the new one is built behind it, so
 * nobody waits for the rebuild.
 */
export async function siteKnowledge(apiKey: string | undefined): Promise<string> {
	if (kept && Date.now() - kept.at < kept.keepMs) return kept.text;
	building ??= build(apiKey)
		.then(({ text, complete }) => {
			kept = { at: Date.now(), text, keepMs: complete ? KEEP_MS : PARTIAL_MS };
			return text;
		})
		.finally(() => {
			building = null;
		});
	if (kept && Date.now() - kept.at < STALE_MS) {
		building.catch((err) => console.error("[site-knowledge]", err));
		return kept.text;
	}
	return building;
}
