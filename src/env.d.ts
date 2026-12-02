declare namespace App {
	interface Locals {
		/** This request's site-wide CMS data, started early. See src/lib/site-data.ts. */
		site?: import("./lib/site-data").SiteData;
		/** This visitor holds the Summer Kollel private-preview key. See src/lib/summer-kollel.ts. */
		skPreview?: boolean;
	}
}
