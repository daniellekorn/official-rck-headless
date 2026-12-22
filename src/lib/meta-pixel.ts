/** The campaign's Meta Pixel, sent by CauseMatch (2026-12-22). See design-log/103. */
export const META_PIXEL_ID = "1071476432647751";

/** Pages that aren't public: the ambassadors' guide and the drafts preview. */
const PRIVATE_PAGES = ["/ambassadors", "/drafts"];

/**
 * Whether this page reports its visit to Meta. Never on the dev server, the
 * private pages, or for a private-preview visitor: the pixel sends the full
 * address, and there `?preview=` carries the key.
 */
export function showsMetaPixel(url: URL, locals: App.Locals): boolean {
	if (!import.meta.env.PROD || locals.skPreview === true || url.searchParams.has("preview")) return false;
	return !PRIVATE_PAGES.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`));
}
