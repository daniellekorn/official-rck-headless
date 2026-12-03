/**
 * Approval before going live (design-log #096).
 *
 * The collections the upload skill writes to are set to "Save changes as
 * draft first" in the Wix CMS. A helper's new item, or edit to a live one,
 * waits in the collection's paired drafts collection until an admin publishes
 * it, and the site only reads the published collections. These helpers read
 * the drafts, for the private preview (/drafts and /events/<slug>?draft).
 *
 * SERVER ONLY — imports the admin CMS client.
 */
import { items, auth } from "./wix-cms-admin";

/** The collections whose items wait for approval. Torah sheets go straight live (Yosef, #096). */
export const GATED_COLLECTIONS = ["Flyers", "SignupForms", "YouthPrograms", "PastEvents", "DaveningTimes"] as const;
export type GatedCollection = (typeof GATED_COLLECTIONS)[number];

/** Wix names a collection's drafts `<collection>__drafts`. */
export const draftsCollection = (collection: GatedCollection) => `${collection}__drafts`;

/**
 * Drafts are shown only to someone holding the site's private preview key
 * (the same cookie as the Summer Kollel preview, see src/middleware.ts), and
 * always on the dev server.
 */
export const canSeeDrafts = (locals: App.Locals) => import.meta.env.DEV || locals.skPreview === true;

/** Every pending draft in one collection, newest first. Empty when none, or on any error. */
export async function getDrafts<T = Record<string, any>>(collection: GatedCollection): Promise<T[]> {
	try {
		const elevated = auth.elevate(items.query);
		const { items: rows } = await elevated(draftsCollection(collection)).descending("_updatedDate").limit(100).find();
		return rows as T[];
	} catch (err) {
		// No drafts collection yet (approval not switched on) reads as "nothing waiting".
		console.error(`Drafts query failed for ${collection}:`, err);
		return [];
	}
}

/** One draft by id, or null. */
export async function getDraftById<T = Record<string, any>>(collection: GatedCollection, id: string): Promise<T | null> {
	try {
		const elevated = auth.elevate(items.query);
		const { items: rows } = await elevated(draftsCollection(collection)).eq("_id", id).limit(1).find();
		return (rows[0] as T) ?? null;
	} catch (err) {
		console.error(`Draft read failed for ${collection}/${id}:`, err);
		return null;
	}
}
