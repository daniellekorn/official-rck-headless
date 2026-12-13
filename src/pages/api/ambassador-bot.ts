import type { APIRoute } from "astro";
import Anthropic from "@anthropic-ai/sdk";
import { hasAccess } from "../../lib/ambassador-access";
import { GUIDE, GIVING_LINKS } from "../../lib/ambassador-guide";
import { getCampaignPage } from "../../lib/campaign";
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
	he: "עוד לא הפעילו אותי, אבל זה יקרה בקרוב! בינתיים הרב דוד הורוביץ ישמח לעזור: [054-571-0582](tel:+972545710582) או [וואטסאפ](https://wa.me/972545710582).",
};
const OOPS = {
	en: "Oops, I got a bit fizzy there. Please try again in a moment, or ask Rabbi Horwitz: [054-571-0582](tel:+972545710582).",
	he: "אופס, משהו השתבש. נסו שוב עוד רגע, או שאלו את הרב הורוביץ: [054-571-0582](tel:+972545710582).",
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
async function knowledge(): Promise<string> {
	const page = await getCampaignPage();
	const { dinnerPhotos: _p, dinnerFlyer: _f, dinnerFlyerHebrew: _fh, pillars: _pi, ...campaign } = page as Record<string, unknown>;
	return [
		instructions,
		"# 1. The live guide page (JSON; English and Hebrew)",
		JSON.stringify({ guide: GUIDE, givingLinks: GIVING_LINKS }),
		"# 2. The campaign page (JSON)",
		JSON.stringify(campaign),
		"# 3. The fact sheet",
		facts,
		"# 4. RCK in general",
		site,
	].join("\n\n");
}

const israelToday = () =>
	new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date());

export const POST: APIRoute = async ({ request, locals, cookies, clientAddress }) => {
	let body: { lang?: string; messages?: unknown };
	try {
		body = await request.json();
	} catch {
		return text("Invalid request.", 400);
	}
	const lang = body.lang === "he" ? "he" : "en";
	if (!(await hasAccess(locals, cookies))) return text("Not allowed.", 401);

	const turns = cleanTurns(body.messages);
	if (!turns) return text("Invalid request.", 400);

	let who = "anon";
	try {
		who = clientAddress || who;
	} catch {
		/* not every runtime knows the address */
	}
	if (tooMany(who)) return text(BUSY[lang], 429);

	const apiKey = readEnv(locals, "ANTHROPIC_API_KEY");
	if (!apiKey) return text(NOT_ON[lang]);

	const client = new Anthropic({ apiKey });
	const system = await knowledge();

	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			const enc = new TextEncoder();
			let sent = false;
			try {
				const s = client.messages.stream({
					model: MODEL,
					max_tokens: 900,
					thinking: { type: "disabled" },
					output_config: { effort: "low" },
					system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
					messages: [
						...turns,
						{ role: "system", content: `Now in Israel: ${israelToday()}. The page is in ${lang === "he" ? "Hebrew" : "English"}.` },
					] as Anthropic.MessageParam[],
				});
				s.on("text", (delta) => {
					sent = true;
					controller.enqueue(enc.encode(delta));
				});
				const final = await s.finalMessage();
				if (final.stop_reason === "refusal" && !sent) controller.enqueue(enc.encode(OOPS[lang]));
			} catch (err) {
				console.error("[ambassador-bot]", err);
				if (!sent) controller.enqueue(enc.encode(OOPS[lang]));
			}
			controller.close();
		},
	});

	return new Response(stream, {
		headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
	});
};

