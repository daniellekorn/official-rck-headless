#!/usr/bin/env node
/**
 * Refresh RCK Bot's saved flyer readings (design-log #099).
 *
 * Signs in to the live ambassador guide with AMBASSADOR_CODE from .env.local,
 * asks the live bot for the reading of every flyer now on the site (new ones
 * are read by Claude there, with the key that stays in Wix), and writes them to
 * campaign-bot/flyer-readings.json, replacing the old file: flyers no longer on
 * the site drop out. Commit the file and publish to put it in use.
 *
 *   npm run bot:flyers
 */
import { readFileSync, writeFileSync } from "node:fs";

const SITE = process.env.SITE_URL || "https://www.rckollel.com";
const FILE = new URL("../campaign-bot/flyer-readings.json", import.meta.url);

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const code = env.match(/^AMBASSADOR_CODE=(.*)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, "");
if (!code) throw new Error("AMBASSADOR_CODE is missing from .env.local");

const signIn = await fetch(`${SITE}/ambassadors`, {
	method: "POST",
	headers: { "content-type": "application/x-www-form-urlencoded" },
	body: new URLSearchParams({ code }),
	redirect: "manual",
});
const cookie = signIn.headers.get("set-cookie")?.split(";")[0];
if (!cookie) throw new Error(`Sign-in failed (${signIn.status})`);

const res = await fetch(`${SITE}/api/ambassador-bot?flyers=1`, { headers: { cookie } });
if (!res.ok) throw new Error(`Readings failed (${res.status}): ${await res.text()}`);
const data = await res.json();

const before = (() => {
	try {
		return JSON.parse(readFileSync(FILE, "utf8")).readings ?? {};
	} catch {
		return {};
	}
})();
const now = data.readings ?? {};
const added = Object.keys(now).filter((u) => !(u in before)).length;
const dropped = Object.keys(before).filter((u) => !(u in now)).length;
writeFileSync(FILE, JSON.stringify(data, null, "\t") + "\n");
console.log(`Saved ${Object.keys(now).length} flyer readings (${added} new, ${dropped} removed).`);
