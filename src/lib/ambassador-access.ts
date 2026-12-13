/**
 * Who may open the ambassadors' guide (/ambassadors, design-log #099).
 *
 * The code is the Wix environment variable AMBASSADOR_CODE, so the office can
 * change it in the dashboard without touching code. A correct code sets a
 * cookie holding a hash of the code (never the code itself); changing the
 * code makes every old cookie stop matching. On the dev server, with no
 * variable set, the code is "ambassador".
 */
import type { AstroCookies } from "astro";

export const AMBASSADOR_COOKIE = "rck_amb";

const readEnv = (locals: unknown, key: string): string | undefined => {
	const v = (locals as Record<string, unknown> | undefined)?.[key];
	if (typeof v === "string" && v) return v;
	const fromProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key];
	return fromProcess || (import.meta.env as Record<string, string | undefined>)[key] || undefined;
};

/** Case and spaces don't matter: "Torah 2026" = "torah2026". */
const normalise = (s: string) => s.toLowerCase().replace(/\s+/g, "");

const ambassadorCode = (locals: unknown): string | undefined => {
	const code = readEnv(locals, "AMBASSADOR_CODE");
	if (code && normalise(code)) return normalise(code);
	return import.meta.env.DEV ? "ambassador" : undefined;
};

async function hash(s: string): Promise<string> {
	const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`rck-ambassador:${s}`));
	return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** This visitor already entered the current code. */
export async function hasAccess(locals: unknown, cookies: AstroCookies): Promise<boolean> {
	const code = ambassadorCode(locals);
	const held = cookies.get(AMBASSADOR_COOKIE)?.value;
	return Boolean(code && held && held === (await hash(code)));
}

/** Checks a submitted code; on a match, remembers this browser for 60 days. */
export async function tryCode(locals: unknown, cookies: AstroCookies, submitted: string): Promise<boolean> {
	const code = ambassadorCode(locals);
	if (!code || normalise(submitted) !== code) {
		await new Promise((r) => setTimeout(r, 600));
		return false;
	}
	cookies.set(AMBASSADOR_COOKIE, await hash(code), {
		path: "/",
		maxAge: 60 * 60 * 24 * 60,
		httpOnly: true,
		secure: !import.meta.env.DEV,
		sameSite: "lax",
	});
	return true;
}

/** "?signout" on the guide's address forgets this browser, back to the locked screen. */
export function signOut(cookies: AstroCookies): void {
	cookies.delete(AMBASSADOR_COOKIE, { path: "/" });
}
