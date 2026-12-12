/**
 * On-site event sign-up (design-log #089).
 *
 * Each event that takes sign-ups has a row in the `SignupForms` CMS collection:
 * which flyer it belongs to, its page (/events/<slug>), and its questions. The
 * page builds the form from that row, so a new sign-up is content, not code.
 * Sign-ups are saved to `EventSignups`. Both collections are private (ADMIN).
 *
 * SERVER ONLY — imports the admin CMS client.
 */
import { items } from "./wix-cms-admin";
import { cmsDateStr, israelDateStr, type Flyer } from "./flyers";
import { draftsCollection } from "./drafts";

export const FORMS_COLLECTION = "SignupForms";
export const SIGNUPS_COLLECTION = "EventSignups";

/** The kinds of question a form can ask. Anything else needs code. */
export const QUESTION_TYPES = [
	"name", // the person's name in one box — the row's Name column (older forms)
	"firstname", // first name, its own box; with "lastname" makes the Name column
	"lastname", // last name, its own box. New forms use these two (Yosef, #089)
	"phone", // becomes the Phone column
	"email", // becomes the Email column. A form asks phone, email or both (never neither)
	"people", // how many are coming: a − / + counter; multiplies prices
	"choice", // pick one; an option may carry a price per person
	"multi", // pick any
	"yesno",
	"text", // short answer
	"longtext", // paragraph
	"number",
	"date",
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export interface QuestionOption {
	value: string;
	label: string;
	labelHebrew?: string;
	/** Shekels per person when chosen. Missing or 0 = free. */
	price?: number;
}

export interface Question {
	/** Stable key for the answer, e.g. "attending". Unique within the form. */
	id: string;
	type: QuestionType;
	label: string;
	labelHebrew?: string;
	required?: boolean;
	/** "choice" and "multi". */
	options?: QuestionOption[];
	/** "people" and "number". */
	min?: number;
	max?: number;
	/** Hint under the field. */
	help?: string;
	helpHebrew?: string;
}

export interface SignupForm {
	_id: string;
	title: string;
	titleHebrew?: string;
	slug: string;
	/** `Flyers` row id. */
	flyer?: string;
	isOpen?: boolean;
	closesAt?: Date | string;
	questions: Question[];
	contactNote?: string;
	contactNoteHebrew?: string;
	/** Who gets an email for every sign-up: addresses separated by commas. */
	notifyEmails?: string;
	/** The organiser's Google Sheet: its Apps Script web app URL (#098). Server only. */
	sheetUrl?: string;
	/** Words for the button (and the panel's heading), instead of "Sign up". */
	submitLabel?: string;
	submitLabelHebrew?: string;
	/** Heading after sending, instead of "Your form has successfully been submitted". */
	doneTitle?: string;
	doneTitleHebrew?: string;
	/** A line of thanks under that heading, e.g. "Be\"H we look forward to being in touch." */
	doneText?: string;
	doneTextHebrew?: string;
}

export const MAX_PEOPLE_DEFAULT = 10;

function normalize(row: Record<string, any>): SignupForm | null {
	if (!row?.slug || !Array.isArray(row.questions)) return null;
	const questions = (row.questions as Question[]).filter(
		(q) => q && typeof q.id === "string" && QUESTION_TYPES.includes(q.type) && typeof q.label === "string",
	);
	// Name is always asked, and a way to reach them: phone, email or both. A
	// form with neither gets a phone question; a form whose contact questions
	// are all optional has its first one required. Name goes first unless the
	// form places it.
	const contacts = questions.filter((q) => q.type === "phone" || q.type === "email");
	if (!contacts.length) {
		const phone: Question = { id: "phone", type: "phone", label: "Phone", labelHebrew: "טלפון", required: true };
		questions.unshift(phone);
		contacts.push(phone);
	}
	if (!contacts.some((q) => q.required)) contacts[0].required = true;
	// A form with separate first and last names needs no one-box name.
	if (!questions.some((q) => q.type === "name" || q.type === "firstname" || q.type === "lastname"))
		questions.unshift({ id: "name", type: "name", label: "Your name", labelHebrew: "שם", required: true });
	for (const q of questions) if (q.type === "name" || q.type === "firstname" || q.type === "lastname") q.required = true;
	const flyer = typeof row.flyer === "object" && row.flyer ? row.flyer._id : row.flyer;
	return { ...(row as SignupForm), flyer, questions };
}

async function queryForms(filter: (q: any) => any, collection: string = FORMS_COLLECTION): Promise<SignupForm[]> {
	try {
		const { items: rows } = await filter(items.query(collection)).limit(100).find();
		return (rows as Record<string, any>[]).map(normalize).filter((f): f is SignupForm => f !== null);
	} catch (err) {
		console.error("SignupForms query failed:", err);
		return [];
	}
}

/**
 * `draft`: the private preview (#096) — the form's pending draft if it has
 * one, otherwise the live row.
 */
export async function getSignupFormBySlug(slug: string | undefined, opts: { draft?: boolean } = {}): Promise<SignupForm | null> {
	if (!slug) return null;
	if (opts.draft) {
		const [draft] = await queryForms((q) => q.eq("slug", slug), draftsCollection("SignupForms"));
		if (draft) return draft;
	}
	const [form] = await queryForms((q) => q.eq("slug", slug));
	return form ?? null;
}

/** Forms waiting for approval (#096), for the /drafts preview. */
export async function getDraftSignupForms(): Promise<SignupForm[]> {
	return queryForms((q) => q, draftsCollection("SignupForms"));
}

/** Forms by flyer id — /events uses it to put a Sign up button on those cards. */
export async function getSignupFormsByFlyer(): Promise<Map<string, SignupForm>> {
	const forms = await queryForms((q) => q.eq("isOpen", true));
	return new Map(forms.filter((f) => f.flyer).map((f) => [f.flyer!, f]));
}

/**
 * Is the form taking sign-ups? Closed when switched off, after `closesAt`, or
 * — with no `closesAt` — once its flyer has expired (the day after
 * `removeAfter`, Israel time).
 */
export function isClosed(form: SignupForm, flyer: (Flyer & { expired?: boolean }) | null, now = new Date()): boolean {
	if (form.isOpen === false) return true;
	if (form.closesAt) {
		const closes = form.closesAt instanceof Date ? form.closesAt : new Date(form.closesAt);
		if (!Number.isNaN(closes.getTime())) return now > closes;
	}
	if (flyer?.removeAfter) {
		const last = cmsDateStr(flyer.removeAfter);
		if (last) return israelDateStr(now) > last;
	}
	return Boolean(flyer?.expired);
}

/** What the browser sends to /api/signup. */
export interface SignupPayload {
	slug: string;
	answers: Record<string, unknown>;
	payment: "door" | "card";
	paymentRef?: string;
	language?: "en" | "he";
	/** Honeypot — real people never fill it. */
	company?: string;
}

export function peopleCount(form: SignupForm, answers: Record<string, unknown>): number {
	const q = form.questions.find((x) => x.type === "people");
	if (!q) return 1;
	const n = Math.trunc(Number(answers[q.id]));
	return Number.isFinite(n) && n >= 1 ? n : 1;
}

/** Total in shekels: every chosen priced option × number of people. */
export function priceFor(form: SignupForm, answers: Record<string, unknown>): number {
	let perPerson = 0;
	for (const q of form.questions) {
		if (q.type !== "choice" && q.type !== "multi") continue;
		const chosen = q.type === "choice" ? [answers[q.id]] : Array.isArray(answers[q.id]) ? (answers[q.id] as unknown[]) : [];
		for (const v of chosen) perPerson += q.options?.find((o) => o.value === v)?.price ?? 0;
	}
	return perPerson * peopleCount(form, answers);
}

export interface CheckedSignup {
	/** The full name: the one box, or first + last. */
	name: string;
	phone: string;
	email: string;
	people: number;
	/** "Question: answer" lines for the sign-ups table. */
	answersText: string;
}

/** Validate answers against the form. Returns field errors, or the clean values. */
export function checkAnswers(
	form: SignupForm,
	raw: Record<string, unknown>,
): { ok: true; value: CheckedSignup } | { ok: false; fields: Record<string, string> } {
	const fields: Record<string, string> = {};
	const lines: string[] = [];
	const out: CheckedSignup = { name: "", phone: "", email: "", people: 1, answersText: "" };
	const str = (v: unknown, max = 1000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
	const parts: { firstname?: string; lastname?: string } = {};

	for (const q of form.questions) {
		const v = raw?.[q.id];
		let shown = "";
		switch (q.type) {
			case "name":
				out.name = str(v, 100);
				if (out.name.length < 2) fields[q.id] = "Enter your name.";
				continue;
			case "firstname":
			case "lastname": {
				const part = str(v, 60);
				if (!part) fields[q.id] = q.type === "firstname" ? "Enter your first name." : "Enter your last name.";
				parts[q.type] = part;
				continue; // together they're the Name column
			}
			case "phone":
				out.phone = str(v, 30);
				if ((out.phone || q.required) && out.phone.replace(/\D/g, "").length < 7) fields[q.id] = "Enter a phone number.";
				continue;
			case "email": {
				const e = str(v, 100);
				if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) fields[q.id] = "Check the email address.";
				else if (!e && q.required) fields[q.id] = "Required.";
				if (!out.email) out.email = e;
				shown = e;
				break;
			}
			case "people": {
				const n = Math.trunc(Number(v));
				const min = q.min ?? 1;
				const max = q.max ?? MAX_PEOPLE_DEFAULT;
				if (!(n >= min && n <= max)) fields[q.id] = `Between ${min} and ${max}.`;
				else out.people = n;
				continue; // has its own People column
			}
			case "number": {
				const s = str(v, 20);
				const n = Number(s);
				if (s === "") {
					if (q.required) fields[q.id] = "Required.";
				} else if (!Number.isFinite(n) || (q.min !== undefined && n < q.min) || (q.max !== undefined && n > q.max)) {
					fields[q.id] = "Check this number.";
				}
				shown = s;
				break;
			}
			case "choice": {
				const opt = q.options?.find((o) => o.value === v);
				if (!opt && q.required) fields[q.id] = "Choose one.";
				shown = opt?.label ?? "";
				break;
			}
			case "multi": {
				const vals = Array.isArray(v) ? v : [];
				const opts = (q.options ?? []).filter((o) => vals.includes(o.value));
				if (!opts.length && q.required) fields[q.id] = "Choose at least one.";
				shown = opts.map((o) => o.label).join(", ");
				break;
			}
			case "yesno":
				if (v !== "yes" && v !== "no") {
					if (q.required) fields[q.id] = "Choose one.";
				} else shown = v === "yes" ? "Yes" : "No";
				break;
			case "date": {
				const d = str(v, 10);
				if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) fields[q.id] = "Check the date.";
				else if (!d && q.required) fields[q.id] = "Required.";
				shown = d;
				break;
			}
			default: {
				shown = str(v, q.type === "longtext" ? 2000 : 300);
				if (!shown && q.required) fields[q.id] = "Required.";
			}
		}
		// "Will you join the workshop? Yes, …" / "Diet: vegetarian"
		if (shown) lines.push(`${q.label.trim()}${/[?:]$/.test(q.label.trim()) ? "" : ":"} ${shown}`);
	}
	if (Object.keys(fields).length) return { ok: false, fields };
	if (!out.name) out.name = [parts.firstname, parts.lastname].filter(Boolean).join(" ");
	out.answersText = lines.join("\n");
	return { ok: true, value: out };
}
