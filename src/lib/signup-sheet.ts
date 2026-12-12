/**
 * Sends a form's sign-ups to the organiser's Google Sheet (design-log #098).
 *
 * A form with a `sheetUrl` (the web app of the Apps Script in
 * scripts/google-sheet/signup-sheet.gs) gets its whole list sent after every
 * sign-up. The Sheet adds only the people it hasn't had yet, so the
 * organiser's colours, notes and deletions stay, and anyone missed while
 * Google was down arrives with the next sign-up. The CMS stays the record;
 * nothing comes back from the Sheet.
 *
 * SERVER ONLY.
 */
import type { SignupForm } from "./event-signup";
import { allSignups, answerColumns, type SignupRow } from "./signup-email";

export type SheetResult = "sent" | "no-sheet" | "not-configured" | "failed";

/** "2026-12-10 14:30", Israel time: sorts correctly as text. */
const stamp = (d: Date | string | undefined) =>
	d
		? new Intl.DateTimeFormat("sv-SE", {
				timeZone: "Asia/Jerusalem",
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit",
			}).format(new Date(d))
		: "";

/** The Sheet's columns and one { id, cells } per sign-up, oldest first. */
export function sheetRows(form: SignupForm, rows: SignupRow[]) {
	const answers = answerColumns(form, rows);
	const hasPeople = form.questions.some((q) => q.type === "people");
	const priced = rows.some((r) => r.amount > 0);
	const headers = [
		"Signed up",
		"Name",
		"Phone",
		"Email",
		...(hasPeople ? ["People"] : []),
		...answers.header,
		...(priced ? ["Amount (ILS)", "Payment", "Nedarim ref"] : []),
	];
	const out = rows.map((r, i) => {
		const values = [
			stamp(r._createdDate),
			r.title,
			r.phone,
			r.email,
			...(hasPeople ? [r.people || 1] : []),
			...answers.cells[i],
			...(priced ? [r.amount || 0, r.payment, r.paymentRef] : []),
		];
		return { id: r._id ?? "", cells: Object.fromEntries(headers.map((h, j) => [h, values[j] ?? ""])) };
	});
	return { headers, rows: out.filter((r) => r.id) };
}

/**
 * Never throws: the sign-up is already saved, and a Sheet problem mustn't
 * become an error for the person signing up. "TEST…" sign-ups are left out
 * on the live site, as in the organiser's email.
 */
export async function sendToSheet(
	form: SignupForm & { sheetUrl?: string },
	latest: SignupRow,
	opts: { secret?: string; includeTests?: boolean },
): Promise<SheetResult> {
	const url = form.sheetUrl?.trim();
	if (!url) return "no-sheet";
	if (!/^https:\/\/script\.google\.com\//.test(url) || !opts.secret) {
		console.warn(`[signup] sheet for ${form.slug} skipped: ${opts.secret ? "sheetUrl isn't a script.google.com link" : "SIGNUP_SHEET_SECRET not set"}`);
		return "not-configured";
	}
	try {
		const everyone = await allSignups(form._id);
		// The row just saved may not be readable yet; make sure it's in the list.
		if (latest._id && !everyone.some((r) => r._id === latest._id)) everyone.push({ ...latest, _createdDate: latest._createdDate ?? new Date() });
		const rows = opts.includeTests ? everyone : everyone.filter((r) => !/^test\b/i.test(r.title));
		const body = { secret: opts.secret, ...sheetRows(form, rows) };
		const res = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
			redirect: "follow", // Apps Script answers from a redirected URL
			signal: AbortSignal.timeout(20000),
		});
		const reply = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
		if (!res.ok || !reply?.ok) {
			console.error(`[signup] sheet for ${form.slug} failed (${res.status}): ${reply?.error ?? "no reply"}`);
			return "failed";
		}
		return "sent";
	} catch (err) {
		console.error("[signup] sheet threw:", err);
		return "failed";
	}
}
