import type { APIRoute } from "astro";
import { items } from "../../lib/wix-cms-admin";
import { sendSignupEmail } from "../../lib/signup-email";
import { sendToSheet } from "../../lib/signup-sheet";
import { getFlyerById } from "../../lib/flyers";
import {
	SIGNUPS_COLLECTION,
	checkAnswers,
	getSignupFormBySlug,
	isClosed,
	priceFor,
	type SignupPayload,
} from "../../lib/event-signup";

export const prerender = false;

/**
 * Saves one event sign-up (design-log #089) as a row in the private
 * `EventSignups` collection. The form's questions come from its `SignupForms`
 * row; answers are checked and the price worked out here, never trusted from
 * the browser. Card payments are charged in the browser by Nedarim Plus before
 * this is called; the row records the reference they returned.
 */

const json = (status: number, body: Record<string, unknown>) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Env vars arrive on `locals` on the Wix runtime; `wix dev` fills process.env (as /api/contact). */
const readEnv = (locals: unknown, key: string): string | undefined => {
	const v = (locals as Record<string, unknown> | undefined)?.[key];
	if (typeof v === "string" && v) return v;
	const fromProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key];
	// The dev server keeps .env.local in import.meta.env, not process.env.
	return fromProcess || (import.meta.env as Record<string, string | undefined>)[key] || undefined;
};

export const POST: APIRoute = async ({ request, locals }) => {
	let data: SignupPayload;
	try {
		data = (await request.json()) as SignupPayload;
	} catch {
		return json(400, { ok: false, error: "Invalid request." });
	}
	if (typeof data.company === "string" && data.company.trim()) return json(200, { ok: true });

	const form = await getSignupFormBySlug(data.slug);
	if (!form) return json(404, { ok: false, error: "This event isn't taking sign-ups." });
	const flyer = form.flyer ? await getFlyerById(form.flyer) : null;
	// The dev server keeps closed forms open so the trial can be tried.
	if (isClosed(form, flyer) && !import.meta.env.DEV) {
		return json(410, { ok: false, error: "Sign-ups for this event are closed." });
	}

	const answers = data.answers && typeof data.answers === "object" ? data.answers : {};
	const checked = checkAnswers(form, answers);
	if (!checked.ok) return json(422, { ok: false, error: "Check the highlighted fields.", fields: checked.fields });
	const s = checked.value;

	const amount = priceFor(form, answers);
	const card = data.payment === "card" && amount > 0;
	const row = {
		title: s.name,
		eventTitle: form.title,
		formId: form._id,
		phone: s.phone,
		email: s.email,
		people: s.people,
		answers: s.answersText,
		amount,
		payment: amount === 0 ? "free" : card ? "paid by card" : "pay at the event",
		paymentRef: card ? String(data.paymentRef ?? "").slice(0, 100) : "",
		language: data.language === "he" ? "Hebrew" : "English",
	};

	let saved: { _id?: string; _createdDate?: Date | string } = {};
	try {
		saved = ((await items.insert(SIGNUPS_COLLECTION, row)) ?? {}) as typeof saved;
	} catch (err) {
		console.error("signup insert failed:", err);
		return json(500, { ok: false, error: "We couldn't save your sign-up. Please try again." });
	}

	// Tell the organizer: this sign-up, plus everyone so far (and a CSV); and
	// add it to their Google Sheet if the form has one (#098). Both at once.
	const [email, sheet] = await Promise.all([
		sendSignupEmail(form, row, {
			apiKey: readEnv(locals, "RESEND_API_KEY"),
			from: readEnv(locals, "SIGNUP_FROM_EMAIL") || readEnv(locals, "CONTACT_FROM_EMAIL"),
			siteUrl: new URL(request.url).origin,
		}),
		sendToSheet(form, { ...row, _id: saved._id, _createdDate: saved._createdDate }, {
			secret: readEnv(locals, "SIGNUP_SHEET_SECRET"),
			includeTests: import.meta.env.DEV,
		}),
	]);
	return json(200, { ok: true, amount, email, sheet });
};
