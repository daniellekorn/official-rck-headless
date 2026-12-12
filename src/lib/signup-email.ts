/**
 * The email the organizer gets for every sign-up (design-log #089): the new
 * person at the top, then the totals and everyone so far, with the full list
 * attached as a CSV. Sent through Resend, like /api/contact (#014).
 *
 * SERVER ONLY.
 */
import { items } from "./wix-cms-admin";
import { SIGNUPS_COLLECTION, type SignupForm } from "./event-signup";

export interface SignupRow {
	title: string;
	phone: string;
	email: string;
	people: number;
	answers: string;
	amount: number;
	payment: string;
	paymentRef: string;
	language: string;
	_id?: string;
	_createdDate?: Date | string;
}

/**
 * The office gets every sign-up from every form (Yosef, design-log #089). A
 * form's `notifyEmails` only adds people on top of it.
 */
export const OFFICE_EMAIL = "rckollel@gmail.com";

/** Comma, semicolon, space or newline separated; only real-looking addresses. */
export function parseEmails(raw: string | undefined): string[] {
	return [...new Set((raw ?? "").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()))].filter((e) =>
		/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e),
	);
}

const esc = (s: unknown) =>
	String(s ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");

const when = (d: Date | string | undefined) =>
	d
		? new Intl.DateTimeFormat("en-GB", {
				timeZone: "Asia/Jerusalem",
				day: "numeric",
				month: "short",
				hour: "2-digit",
				minute: "2-digit",
			}).format(new Date(d))
		: "";

/** UTF-8 → base64 without Node's Buffer (the hosted runtime may not have it). */
function toBase64(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let bin = "";
	for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return btoa(bin);
}

const csvCell = (v: unknown) => {
	const s = String(v ?? "");
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** How `checkAnswers` (event-signup.ts) starts a question's line: "Label? " or "Label: ". */
const linePrefix = (label: string) => {
	const l = label.trim();
	return `${l}${/[?:]$/.test(l) ? "" : ":"} `;
};

/**
 * One spreadsheet column per question of this form (Yosef, #089): the saved
 * "Question? Answer" lines are matched back to the form's questions. Name
 * (one box or first + last), phone, email and people have their own columns. A line that matches no
 * current question (renamed or removed since) goes to "Other answers"; a
 * paragraph answer's later lines stay with its question.
 */
export function answerColumns(form: SignupForm, rows: SignupRow[]) {
	const qs = form.questions.filter((q) => !["name", "firstname", "lastname", "phone", "email", "people"].includes(q.type));
	const byLength = [...qs].sort((a, b) => b.label.trim().length - a.label.trim().length);
	const split = (answers: string) => {
		const out = new Map<string, string[]>();
		let current = ""; // the paragraph question whose later lines these are
		for (const line of (answers ?? "").split("\n")) {
			const q = byLength.find((q) => line.startsWith(linePrefix(q.label)));
			if (q) {
				current = q.type === "longtext" ? q.id : ""; // only a paragraph runs onto later lines
				out.set(q.id, [...(out.get(q.id) ?? []), line.slice(linePrefix(q.label).length)]);
			} else if (form.questions.some((f) => f.type === "email" && line.startsWith(linePrefix(f.label)))) {
				current = ""; // the email question, already in its own column
			} else if (line.trim()) {
				const key = current || "__other";
				out.set(key, [...(out.get(key) ?? []), line]);
			}
		}
		return out;
	};
	const parsed = rows.map((r) => split(r.answers));
	const hasOther = parsed.some((m) => m.has("__other"));
	const header = [...qs.map((q) => q.label.trim()), ...(hasOther ? ["Other answers"] : [])];
	const cells = parsed.map((m) => [
		...qs.map((q) => (m.get(q.id) ?? []).join("\n")),
		...(hasOther ? [(m.get("__other") ?? []).join(" | ")] : []),
	]);
	return { header, cells };
}

export async function allSignups(formId: string): Promise<SignupRow[]> {
	const { items: rows } = await items
		.query(SIGNUPS_COLLECTION)
		.eq("formId", formId)
		.ascending("_createdDate")
		.limit(1000)
		.find();
	return rows as unknown as SignupRow[];
}

export function buildSignupEmail(form: SignupForm, latest: SignupRow, everyone: SignupRow[], siteUrl: string) {
	const real = everyone.filter((r) => !/^test\b/i.test(r.title));
	const people = real.reduce((n, r) => n + (r.people || 1), 0);
	const byCard = real.filter((r) => r.payment === "paid by card").reduce((n, r) => n + (r.amount || 0), 0);
	const atDoor = real.filter((r) => r.payment === "pay at the event").reduce((n, r) => n + (r.amount || 0), 0);
	const money = byCard || atDoor ? ` · ₪${byCard} paid by card · ₪${atDoor} to collect at the event` : "";
	const totals = `${real.length} sign-up${real.length === 1 ? "" : "s"} · ${people} ${people === 1 ? "person" : "people"}${money}`;

	const detail = (r: SignupRow) =>
		[
			["Name", r.title],
			["Phone", r.phone],
			["Email", r.email],
			["People", r.people],
			...r.answers.split("\n").filter(Boolean).map((l) => ["", l]),
			["Payment", r.amount ? `₪${r.amount} — ${r.payment}${r.paymentRef ? ` (ref ${r.paymentRef})` : ""}` : r.payment],
			["Language", r.language],
		].filter(([, v]) => v !== "" && v !== undefined && v !== null) as [string, unknown][];

	const subject = `New sign-up: ${latest.title} — ${form.title} (${real.length} so far)`;

	const text = [
		`New sign-up for ${form.title}`,
		"",
		...detail(latest).map(([k, v]) => (k ? `${k}: ${v}` : String(v))),
		"",
		`So far: ${totals}`,
		"",
		...real.map((r, i) => `${i + 1}. ${r.title} · ${r.phone} · ${r.people || 1} · ${r.amount ? `₪${r.amount} ${r.payment}` : r.payment}`),
		"",
		`The full list is attached (open it in Excel or Google Sheets).`,
		`Sign-up page: ${siteUrl}/events/${form.slug}`,
	].join("\n");

	const cell = "padding:6px 10px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top";
	const html = `<div style="font-family:Arial,sans-serif;color:#102a56;max-width:680px">
<p style="margin:0;color:#a47915;font-size:12px;letter-spacing:.12em;text-transform:uppercase">New sign-up</p>
<h2 style="margin:4px 0 16px">${esc(form.title)}</h2>
<table style="border-collapse:collapse;width:100%;font-size:14px">${detail(latest)
		.map(([k, v]) => `<tr><th style="${cell};width:110px;color:#6b7790;font-weight:normal">${esc(k)}</th><td style="${cell}">${esc(v)}</td></tr>`)
		.join("")}</table>
<h3 style="margin:28px 0 4px">Everyone so far</h3>
<p style="margin:0 0 10px;font-size:14px;color:#3e4d6b">${esc(totals)}</p>
<table style="border-collapse:collapse;width:100%;font-size:13px">
<tr>${["#", "Name", "Phone", "People", "Payment", "Signed up"].map((h) => `<th style="${cell};background:#f7f5f0">${h}</th>`).join("")}</tr>
${real
	.map(
		(r, i) =>
			`<tr><td style="${cell}">${i + 1}</td><td style="${cell}">${esc(r.title)}</td><td style="${cell}">${esc(r.phone)}</td><td style="${cell}">${esc(r.people || 1)}</td><td style="${cell}">${esc(r.amount ? `₪${r.amount} ${r.payment}` : r.payment)}</td><td style="${cell}">${esc(when(r._createdDate))}</td></tr>`,
	)
	.join("")}
</table>
<p style="font-size:13px;color:#6b7790;margin-top:18px">The full list, with every answer, is attached — open it in Excel or Google Sheets.<br>
Sign-up page: <a href="${esc(`${siteUrl}/events/${form.slug}`)}">${esc(`${siteUrl}/events/${form.slug}`)}</a></p>
</div>`;

	const answersBy = answerColumns(form, real);
	const header = ["Signed up", "Name", "Phone", "Email", "People", ...answersBy.header, "Amount (ILS)", "Payment", "Nedarim ref", "Language"];
	const csv =
		"\ufeff" + // so Excel opens Hebrew correctly
		[header, ...real.map((r, i) => [when(r._createdDate), r.title, r.phone, r.email, r.people, ...answersBy.cells[i], r.amount, r.payment, r.paymentRef, r.language])]
			.map((row) => row.map(csvCell).join(","))
			.join("\r\n");

	return { subject, text, html, csv, filename: `${form.slug}-signups.csv` };
}

/**
 * Email the form's `notifyEmails`. Never throws: a sign-up is already saved,
 * and a failed email mustn't turn it into an error for the person signing up.
 */
export async function sendSignupEmail(
	form: SignupForm & { notifyEmails?: string },
	latest: SignupRow,
	opts: { apiKey?: string; from?: string; siteUrl: string },
): Promise<"sent" | "no-recipients" | "not-configured" | "failed"> {
	const to = parseEmails(`${OFFICE_EMAIL}, ${form.notifyEmails ?? ""}`);
	if (!to.length) return "no-recipients";
	if (!opts.apiKey) {
		console.warn(`[signup] email to ${to.length} recipient(s) skipped: RESEND_API_KEY not set`);
		return "not-configured";
	}
	try {
		const everyone = await allSignups(form._id);
		// The row just saved may not be readable yet; make sure it's in the list.
		if (!everyone.some((r) => r.title === latest.title && r.phone === latest.phone && r.answers === latest.answers))
			everyone.push({ ...latest, _createdDate: new Date() });
		const mail = buildSignupEmail(form, latest, everyone, opts.siteUrl);
		const res = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: { Authorization: `Bearer ${opts.apiKey}`, "Content-Type": "application/json" },
			body: JSON.stringify({
				from: opts.from || "RCK Website <onboarding@resend.dev>",
				to,
				reply_to: latest.email || undefined,
				subject: mail.subject,
				text: mail.text,
				html: mail.html,
				attachments: [{ filename: mail.filename, content: toBase64(mail.csv) }],
			}),
		});
		if (!res.ok) {
			console.error(`[signup] Resend send failed (${res.status}): ${await res.text().catch(() => "")}`);
			return "failed";
		}
		return "sent";
	} catch (err) {
		console.error("[signup] email threw:", err);
		return "failed";
	}
}
