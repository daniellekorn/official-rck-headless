/**
 * RCK website → Google Sheet (design-log #098).
 *
 * Make a new project at script.google.com (owned by the Sheet's owner), paste
 * this in, put the Sheet's ID (from its link: /spreadsheets/d/<ID>/edit) in
 * SHEET_ID and the website's SIGNUP_SHEET_SECRET in SECRET, and Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Put the web app URL in the form's
 * `sheetUrl` field in the SignupForms CMS collection.
 *
 * After every sign-up the website sends the form's whole list. Only people
 * this Sheet hasn't had yet are added, at the bottom of "Sign-ups", so:
 *  - colours, notes, sorting and extra columns the organiser adds are kept;
 *  - a row the organiser deletes doesn't come back (the hidden "_sent" tab
 *    remembers who was added — don't edit it);
 *  - a sign-up missed while Google was down arrives with the next one.
 * Columns are found by their heading in row 1, so columns can be moved and new
 * ones added. Renaming a heading the website uses starts a new column for it.
 * The script is a separate project, not inside the Sheet, so the Sheet's
 * editors can't see SECRET.
 */
const SECRET = "PASTE_SIGNUP_SHEET_SECRET_HERE";
const SHEET_ID = "PASTE_SHEET_ID_HERE";
const SHEET_NAME = "Sign-ups";
const SENT_NAME = "_sent";

function doPost(e) {
	let body;
	try {
		body = JSON.parse(e.postData.contents);
	} catch (err) {
		return reply({ ok: false, error: "bad request" });
	}
	if (!body || body.secret !== SECRET) return reply({ ok: false, error: "forbidden" });
	const headers = Array.isArray(body.headers) ? body.headers.map(String) : [];
	const rows = Array.isArray(body.rows) ? body.rows : [];

	const lock = LockService.getScriptLock();
	lock.waitLock(30000);
	try {
		const ss = SpreadsheetApp.openById(SHEET_ID);
		const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME, 0);
		let sentSheet = ss.getSheetByName(SENT_NAME);
		if (!sentSheet) {
			sentSheet = ss.insertSheet(SENT_NAME);
			sentSheet.hideSheet();
		}
		const sentCount = sentSheet.getLastRow();
		const sent = new Set(sentCount ? sentSheet.getRange(1, 1, sentCount, 1).getValues().map((r) => String(r[0])) : []);
		const fresh = rows.filter((r) => r && r.id && !sent.has(String(r.id)));
		if (!fresh.length) return reply({ ok: true, added: 0 });

		// Row 1: the organiser's headings as they are, plus any the website needs.
		const lastCol = sheet.getLastColumn();
		const header = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h).trim()) : [];
		const before = header.length;
		for (const h of headers) if (!header.includes(h)) header.push(h);
		if (header.length > before) {
			sheet.getRange(1, before + 1, 1, header.length - before).setValues([header.slice(before)]).setFontWeight("bold");
		}
		if (sheet.getFrozenRows() === 0) sheet.setFrozenRows(1);

		// Plain text, so phone numbers keep their leading 0 and "+972…" isn't a formula.
		const values = fresh.map((r) => header.map((h) => (r.cells && r.cells[h] != null ? String(r.cells[h]) : "")));
		const start = Math.max(sheet.getLastRow(), 1) + 1;
		sheet.getRange(start, 1, values.length, header.length).setNumberFormat("@").setValues(values);
		sentSheet.getRange(sentCount + 1, 1, fresh.length, 1).setValues(fresh.map((r) => [String(r.id)]));
		return reply({ ok: true, added: fresh.length });
	} finally {
		lock.releaseLock();
	}
}

function reply(obj) {
	return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
