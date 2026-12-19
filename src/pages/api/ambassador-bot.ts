import type { APIRoute } from "astro";
import { hasAccess } from "../../lib/ambassador-access";
import { GUIDE, GIVING_LINKS } from "../../lib/ambassador-guide";
import { getCampaignPage, campaignVisibleFor } from "../../lib/campaign";
import { siteKnowledge, currentFlyerReadings } from "../../lib/site-knowledge";
import { getComputedShabbosSchedule, getComputedWeekdaySchedule, publicWeekdayRows } from "../../lib/zmanim-schedule";
import instructions from "../../../campaign-bot/bot-instructions.md?raw";
import facts from "../../../campaign-bot/campaign-facts.md?raw";
import site from "../../../campaign-bot/site-facts.md?raw";

export const prerender = false;

/**
 * RCK Bot, the ambassadors' question bot (design-log #099). Only for visitors
 * holding the ambassador code. It answers from the live guide, the campaign
 * page and the two fact sheets in campaign-bot/, with Claude Haiku 5.5.
 * Nothing is stored: each request carries the conversation so far.
 *
 * The key is the Wix environment variable ANTHROPIC_API_KEY. Without it the
 * bot answers with a polite "not switched on yet".
 *
 * It calls the Messages API with plain fetch, not @anthropic-ai/sdk: with the
 * SDK in the server bundle, every page of the live site returned 500 on the
 * Wix runtime (14 Dec 2026).
 */

const MODEL = "claude-haiku-5-5";
const MAX_TURNS = 12;
const MAX_CHARS = 1500;

const readEnv = (locals: unknown, key: string): string | undefined => {
	const v = (locals as Record<string, unknown> | undefined)?.[key];
	if (typeof v === "string" && v) return v;
	const fromProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key];
	return fromProcess || (import.meta.env as Record<string, string | undefined>)[key] || undefined;
};

const NOT_ON = {
	en: "I'm not switched on yet, but I will be soon! Until then, Rabbi Dovid Horwitz is happy to help: [054-571-0582](tel:+972545710582) or [WhatsApp](https://wa.me/972545710582).",
	he: "עוד לא הפעילו אותי, אבל זה יקרה בקרוב! בינתיים הרב דוד הורוויץ ישמח לעזור: [054-571-0582](tel:+972545710582) או [וואטסאפ](https://wa.me/972545710582).",
};
const OOPS = {
	en: "Oops, I got a bit fizzy there. Please try again in a moment.",
	he: "אופס, משהו השתבש. נסו שוב עוד רגע.",
};
const ENDED = {
	en: "The campaign is over, so I'm off duty now. Thank you for everything you did! For anything else, [contact RCK](https://www.rckollel.com/contact).",
	he: "הקמפיין הסתיים, אז סיימתי את התפקיד. תודה על כל מה שעשיתם! לכל דבר אחר, [צרו קשר עם RCK](https://www.rckollel.com/contact).",
};
const BUSY = {
	en: "That's a lot of questions in a short time! Give me a minute and try again.",
	he: "הרבה שאלות בזמן קצר! תנו לי דקה ונסו שוב.",
};

/** A light brake per visitor, so one open tab can't run up the bill. Resets when the server restarts. */
const hits = new Map<string, number[]>();
function tooMany(id: string): boolean {
	const now = Date.now();
	const recent = (hits.get(id) ?? []).filter((t) => now - t < 10 * 60_000);
	recent.push(now);
	hits.set(id, recent);
	if (hits.size > 5000) hits.clear();
	return recent.length > 40;
}

const text = (body: string, status = 200) =>
	new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

type Turn = { role: "user" | "assistant"; content: string };

function cleanTurns(raw: unknown): Turn[] | null {
	if (!Array.isArray(raw)) return null;
	const turns = raw
		.filter((t): t is Turn => !!t && (t.role === "user" || t.role === "assistant") && typeof t.content === "string")
		.map((t) => ({ role: t.role, content: t.content.trim().slice(0, MAX_CHARS) }))
		.filter((t) => t.content)
		.slice(-MAX_TURNS);
	while (turns.length && turns[0].role !== "user") turns.shift();
	if (!turns.length || turns[turns.length - 1].role !== "user") return null;
	return turns;
}

/** Everything the bot knows, in the order the instructions rank it. Same text on every request, so it caches. */
async function knowledge(apiKey: string, page: Awaited<ReturnType<typeof getCampaignPage>>): Promise<string> {
	const live = await siteKnowledge(apiKey);
	const { dinnerPhotos: _p, dinnerFlyer: _f, dinnerFlyerHebrew: _fh, pillars: _pi, ...campaign } = page as Record<string, unknown>;
	return [
		instructions,
		"# 1. The live guide page (JSON; English and Hebrew)",
		JSON.stringify({ guide: GUIDE, givingLinks: GIVING_LINKS }),
		"# 2. The campaign page (JSON)",
		JSON.stringify(campaign),
		"# 3. The fact sheet",
		facts,
		"# 4. RCK in general: the live website",
		live,
		"# 5. RCK in general: notes from the office (things the website doesn't say)",
		site,
	].join("\n\n");
}

const israelDay = (locale: string, daysAhead = 0) =>
	new Intl.DateTimeFormat(locale, { timeZone: "Asia/Jerusalem", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(Date.now() + daysAhead * 86_400_000));

/** The day, with its Hebrew name too: asked in Hebrew, the bot mixed up the days of the week. */
const israelNow = () => {
	const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit" }).format(new Date());
	return `Now in Israel: ${israelDay("en-GB")} (${israelDay("he-IL")}), ${time}. Tomorrow: ${israelDay("en-GB", 1)} (${israelDay("he-IL", 1)}).`;
};

/** The weekday minyanim the Daven page is showing, one line per tefillah. */
function weekdayTimes(): string {
	try {
		const w = getComputedWeekdaySchedule();
		const lines = new Map<string, string[]>();
		for (const row of publicWeekdayRows(w)) {
			const key = `${row.service} (${row.daySpec})`;
			lines.set(key, [...(lines.get(key) ?? []), row.time]);
		}
		return ` RCK weekday minyanim, week of Sunday ${w.weekOf}: ${[...lines].map(([k, t]) => `${k} ${t.join(", ")}`).join("; ")}.`;
	} catch (err) {
		console.error("[ambassador-bot] weekday times", err);
		return "";
	}
}

/**
 * The Shabbos the Daven page is showing, spelled out. With only the dates in the
 * knowledge, the bot gave the right time but said it wasn't for this Shabbos.
 */
function comingShabbos(): string {
	try {
		const s = getComputedShabbosSchedule();
		const rows = (list: { label: string; time: string }[]) => list.map((r) => `${r.label} ${r.time}`).join(", ");
		return ` The coming Shabbos is ${s.parsha ? `Parshas ${s.parsha}, ` : ""}${s.dateLabel}. Its RCK times, final and correct: Friday: ${rows(s.fridayRows)}. Shabbos day: ${rows(s.dayRows)}.`;
	} catch (err) {
		console.error("[ambassador-bot] shabbos times", err);
		return "";
	}
}

export const POST: APIRoute = async (ctx) => {
	const { request, locals, cookies } = ctx;
	let body: { lang?: string; messages?: unknown };
	try {
		body = await request.json();
	} catch {
		return text("Invalid request.", 400);
	}
	const lang = body.lang === "he" ? "he" : "en";
	if (!(await hasAccess(locals, cookies))) return text("Not allowed.", 401);
	// Campaign over (#101): no more answers, so no more API costs.
	const page = await getCampaignPage();
	if (!campaignVisibleFor(page, locals)) return text(ENDED[lang]);

	const turns = cleanTurns(body.messages);
	if (!turns) return text("Invalid request.", 400);

	// Who is asking, for the brake. Wix's runtime has no clientAddress (reading it
	// throws, and took this route down with a 500 on 14 Dec), so the headers come first.
	const h = request.headers;
	let who = (h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0] || "").trim();
	if (!who) {
		try {
			who = ctx.clientAddress || "";
		} catch {
			/* not every runtime knows the address */
		}
	}
	who ||= "anon";
	if (tooMany(who)) return text(BUSY[lang], 429);

	const apiKey = readEnv(locals, "ANTHROPIC_API_KEY");
	if (!apiKey) return text(NOT_ON[lang]);

	// Decided here, not left to the model: with the English Shabbos times in the note
	// below, it sometimes answered a Hebrew question in English.
	const asked = turns[turns.length - 1].content;
	const hebrew = (asked.match(/[\u05D0-\u05EA]/g) ?? []).length;
	const latin = (asked.match(/[a-z]/gi) ?? []).length;
	const answerIn = hebrew === latin ? (lang === "he" ? "Hebrew" : "English") : hebrew > latin ? "Hebrew" : "English";

	const system = await knowledge(apiKey, page);
	let upstream: Response;
	try {
		upstream = await fetch("https://api.anthropic.com/v1/messages", {
			method: "POST",
			headers: {
				"content-type": "application/json",
				"x-api-key": apiKey,
				"anthropic-version": "2023-06-01",
			},
			body: JSON.stringify({
				model: MODEL,
				// Thinking counts toward max_tokens, so this leaves room for both. Without
				// thinking, Hebrew answers rambled and contradicted themselves (#099).
				max_tokens: 4000,
				stream: true,
				thinking: { type: "adaptive" },
				output_config: { effort: "low" }, // medium took 3 to 12 seconds to start answering
				system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
				messages: [
					...turns,
					{ role: "system", content: `${israelNow()}${weekdayTimes()}${comingShabbos()} Write your whole answer in ${answerIn}.` },
				],
			}),
		});
	} catch (err) {
		console.error("[ambassador-bot]", err);
		return text(OOPS[lang]);
	}
	if (!upstream.ok || !upstream.body) {
		console.error("[ambassador-bot]", upstream.status, await upstream.text().catch(() => ""));
		return text(OOPS[lang]);
	}

	// Pass the answer's text through as it streams in (server-sent events → plain text).
	const reader = upstream.body.getReader();
	const dec = new TextDecoder();
	const enc = new TextEncoder();
	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			let buf = "";
			let sent = false;
			try {
				for (;;) {
					const { done, value } = await reader.read();
					if (done) break;
					buf += dec.decode(value, { stream: true });
					let nl: number;
					while ((nl = buf.indexOf("\n")) >= 0) {
						const line = buf.slice(0, nl).trim();
						buf = buf.slice(nl + 1);
						if (!line.startsWith("data:")) continue;
						let ev: { type?: string; delta?: { type?: string; text?: string; stop_reason?: string } };
						try {
							ev = JSON.parse(line.slice(5));
						} catch {
							continue;
						}
						if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) {
							sent = true;
							controller.enqueue(enc.encode(ev.delta.text));
						} else if (ev.type === "error") {
							console.error("[ambassador-bot] stream error", line);
						}
					}
				}
			} catch (err) {
				console.error("[ambassador-bot]", err);
			}
			// Nothing came back (an error, or a refusal before any text): a friendly line instead.
			if (!sent) controller.enqueue(enc.encode(OOPS[lang]));
			controller.close();
		},
	});

	return new Response(stream, {
		headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
	});
};

/**
 * The flyers' readings, for `npm run bot:flyers` to save into
 * campaign-bot/flyer-readings.json (design-log #099). Same access as the bot.
 */
export const GET: APIRoute = async ({ url, locals, cookies }) => {
	if (url.searchParams.get("flyers") !== "1") return text("Not found.", 404);
	if (!(await hasAccess(locals, cookies))) return text("Not allowed.", 401);
	const apiKey = readEnv(locals, "ANTHROPIC_API_KEY");
	if (!apiKey) return text("No key here.", 503);
	const readings = await currentFlyerReadings(apiKey);
	return new Response(JSON.stringify({ savedAt: new Date().toISOString(), readings }, null, 2) + "\n", {
		headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
	});
};
