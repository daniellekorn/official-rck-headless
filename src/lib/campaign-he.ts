/**
 * The campaign page in Hebrew (/campaign/he, design-log #094): the same page
 * as /campaign, right to left, with Hebrew wording.
 *
 * Wording lives here, not in the CMS, until the office wants to edit the
 * Hebrew itself. A `CampaignPage` field with "He" on the end (`heroIntroHe`,
 * `dinnerTextHe`…) wins over the default below, so those can be added to the
 * collection later without code. Links, dates, times, numbers, photos and the
 * video are shared with the English page.
 */
import type { CAMPAIGN_DEFAULTS } from "./campaign";

export type CampaignLang = "en" | "he";
type Page = typeof CAMPAIGN_DEFAULTS;

/** The Hebrew page's own wording; every key here is a field on `CampaignPage`. */
export const CAMPAIGN_HE = {
	campaignDates: "27–29 בדצמבר",
	heroIntro:
		"מאז 1998 אנחנו צומחים יחד. הצטרפו לצוות השגרירים או תרמו, והיו שותפים למה שנבנה מכאן והלאה.",
	pillarWords: ["לומדים", "צומחים", "בונים"],
	pillarTexts: [
		"יותר מ־90 שיעורים בשבוע ו־1,000 שעות תורה, לכל גיל ולכל רמה. חברותות, חבורות, סדר ערב וכולל קיץ.",
		"תוכניות לילדים, לנוער, לגברים ולנשים. מאות משפחות מחוברות דרך הלימוד והאירועים שלנו.",
		"בונים את קהילת התורה של רעננה. משפחה אחר משפחה. ועושים את זה יחד.",
	],
	statLabels: ["שנות תורה", "משפחות כולל", "שיעורים בשבוע", "שעות תורה בשבוע", "מניינים ביום"],
	videoNote: "סרטון הקמפיין של השנה שעברה",

	dinnerTitle: "דינר חגיגי 28 שנה",
	dinnerDate: "יום ראשון, 20 בדצמבר 2026",
	dinnerVenue: "אולם נועל׳ה השרון",
	dinnerAddress: "משעול גיל 3, כפר סבא",
	dinnerFeature: "בהשתתפות הזמר מנחם הרמן",
	dinnerText: "ערב לכל הקהילה! ארוחת ערב, מוזיקה, ריקודים וחגיגה של 28 שנות תורה יחדיו. נדרשת הרשמה מראש.",

	ambassadorTitle: "הצטרפו כשגרירים",
	ambassadorText:
		"קמפיין הוא יותר מגיוס כסף. זו הזדמנות לשתף את מה ש־RCK נותן לכם עם האנשים סביבכם. שגרירים בוחרים יעד ופונים לחברים, למשפחה, לעמיתים ולשכנים כדי להגיע אליו.",
	ambassadorSteps: [
		"קישור אישי לגיוס תרומות",
		"הודעות מוכנות לוואטסאפ ולמייל",
		"טיפים פשוטים לשיחה",
		"ליווי ותמיכה לאורך כל הדרך",
	],
	ambassadorNote: "אין לכם ניסיון? אין בעיה! אם תדברו מהלב, תצליחו. ובנוסף, אנחנו נותנים לכם מדריך לשגרירים ומלווים אתכם לאורך כל הדרך.",

	donateTitle: "כל שקל שלכם שווה שניים!",
	donateText:
		"גייסנו מראש תורמים שהתחייבו להכפיל כל תרומה שתתקבל במהלך הקמפיין. כך, כל שקל שתתרמו או תגייסו עבורנו יהפוך לשני שקלים למען התורה, בית המדרש והמשך צמיחת הקהילה.",
	bankDetails: "הליכות שלום רעננה\nבנק מזרחי, סניף 423\nחשבון 105801",

	pillarsTitle: "תודה לעמודי התווך של הקמפיין",
	bannerText: "הצטרפו לקמפיין · תרמו עכשיו!",
	contactName: "הרב דוד הורוויץ",
};

/** Words that belong to the page's design rather than its content. */
export const CAMPAIGN_UI = {
	en: {
		logo: { src: "/campaign/torah-together.webp", alt: "Torah Together", width: 1050, height: 573 },
		subWords: ["Learning", "Growing", "Building"],
		together: "Together",
		togetherLabel: "Learning, growing and building together",
		btnDonate: "Donate",
		btnDinner: "Attend dinner",
		/** Before the chip's dates, so they read as the campaign's, not the dinner's. */
		datesLabel: "Campaign",
		btnAmbassador: "Become an ambassador",
		playVideo: "Play the campaign video",
		play: "Play",
		videoTitle: "RCK campaign video",
		where: "Where",
		reception: "Reception",
		seated: "Seated dinner",
		register: "Register for the dinner",
		soldOut: "SOLD OUT!",
		dinnerAfter: "What a beautiful evening! A packed room, our community together, music, dancing, and 28 years of Torah Together to celebrate.",
		dinnerThanks: "Thank you to all those who attended the dinner!",
		lastDinner: "The RCK gala dinner",
		lastDinnerPhoto: "At the RCK gala dinner",
		easy: "We make it easy",
		joinNow: "Become ambassador now",
		/** Under the sign-up button: the way into the ambassadors' guide (#099). */
		guideLink: { lead: "Already signed up as an ambassador?", cta: "Open your ambassador guide", href: "/ambassadors" },
		contact: ["Questions about donating or the campaign? Contact", "at", "or"],
		matchDoubled: "Every gift doubled",
		matchTimes: "Every gift matched",
		/** The Give section's ways to give, as on the ambassadors' guide (#100). */
		give: {
			main: {
				tag: "$ ₪",
				title: "Israel and the US",
				lead: "Click Donate now and choose your currency:",
				currencies: [
					{ code: "USD", name: "Dollars", receipt: "US tax-deductible receipt" },
					{ code: "ILS", name: "Shekels", receipt: "Israeli tax receipt (section 46)" },
				],
				stuckTitle: "Note:",
				stuck: "If the form asks for an ID number, it's set to shekels, which needs an Israeli teudat zehut. No teudat zehut? Switch the currency to USD.",
			},
			noteTitle: "Giving in pounds, Canadian dollars or by bank transfer?",
			note: "Our campaign page takes only dollars and shekels, so choose the option that fits you below. If an ambassador asked you to give, write their name in the note, so your gift counts toward their goal.",
			uk: { tag: "£", title: "UK", text: "For pounds or a UK tax receipt, give through Achisomoch.", cta: "Give through Achisomoch" },
			ca: { tag: "CA$", title: "Canada", text: "For a Canadian tax receipt, give through Israel Gives.", cta: "Give through Israel Gives" },
			bankTitle: "Bank transfer",
			bankText: "Straight to RCK's account:",
			copyBank: "Copy bank details",
			copied: "Copied!",
		},
		donateNow: "Donate now",
		comingSoon: "Coming Soon!",
		pill: "Donate",
		switchTo: { label: "עברית", lang: "he", href: "/campaign/he", aria: "Hebrew version of this page" },
	},
	he: {
		logo: { src: "/campaign/torah-yachdav.webp", alt: "תורה יחדיו", width: 1050, height: 695 },
		subWords: CAMPAIGN_HE.pillarWords,
		together: "יחדיו",
		togetherLabel: "לומדים, צומחים ובונים יחדיו",
		btnDonate: "לתרומה",
		btnDinner: "בואו לדינר",
		datesLabel: "הקמפיין",
		btnAmbassador: "הצטרפו כשגרירים",
		playVideo: "הפעלת סרטון הקמפיין",
		play: "הפעלת",
		videoTitle: "סרטון הקמפיין של RCK",
		where: "מקום",
		reception: "קבלת פנים",
		seated: "ארוחת ערב",
		register: "להרשמה לדינר",
		soldOut: "אזלו הכרטיסים!",
		dinnerAfter: "איזה ערב יפה היה! אולם מלא, קהילה שלמה ביחד, מוזיקה, ריקודים וחגיגה של 28 שנות תורה יחדיו.",
		dinnerThanks: "תודה לכל מי שהשתתף בדינר!",
		lastDinner: "הדינר החגיגי של RCK",
		lastDinnerPhoto: "בדינר החגיגי של RCK",
		easy: "אנחנו עושים את זה פשוט",
		joinNow: "להצטרפות כשגרירים",
		guideLink: { lead: "כבר נרשמתם כשגרירים?", cta: "לפתיחת המדריך לשגרירים", href: "/ambassadors/he" },
		contact: ["שאלות על תרומה או על הקמפיין? פנו אל", "בטלפון", "או במייל"],
		matchDoubled: "כל תרומה מוכפלת",
		matchTimes: "כל תרומה מוגדלת",
		give: {
			main: {
				tag: "₪ $",
				title: "ישראל וארה״ב",
				lead: "לוחצים על \"לתרומה עכשיו\" ובוחרים מטבע:",
				currencies: [
					{ code: "ILS", name: "שקלים", receipt: "קבלה לפי סעיף 46" },
					{ code: "USD", name: "דולרים", receipt: "קבלה לצורכי מס בארה״ב" },
				],
				stuckTitle: "שימו לב:",
				stuck: "אם הטופס מבקש מספר זהות, הוא מוגדר לשקלים, ושם נדרשת תעודת זהות ישראלית. אין לכם תעודת זהות? החליפו את המטבע ל־USD.",
			},
			noteTitle: "תורמים בלירות, בדולר קנדי או בהעברה בנקאית?",
			note: "דף הקמפיין שלנו מקבל רק דולרים ושקלים, לכן בחרו את האפשרות המתאימה לכם מלמטה. אם שגריר ביקש מכם לתרום, כתבו את שמו בהערה, כדי שהתרומה תיספר ליעד שלו.",
			uk: { tag: "£", title: "בריטניה", text: "ללירות או לקבלה לצורכי מס בבריטניה, תרמו דרך Achisomoch.", cta: "לתרומה דרך Achisomoch" },
			ca: { tag: "CA$", title: "קנדה", text: "לקבלה לצורכי מס בקנדה, תרמו דרך Israel Gives.", cta: "לתרומה דרך Israel Gives" },
			bankTitle: "העברה בנקאית",
			bankText: "ישירות לחשבון של RCK:",
			copyBank: "העתקת פרטי הבנק",
			copied: "הועתק!",
		},
		donateNow: "לתרומה עכשיו",
		comingSoon: "בקרוב!",
		pill: "לתרומה",
		switchTo: { label: "English", lang: "en", href: "/campaign", aria: "English version of this page" },
	},
} as const;

const filled = (v: unknown) => typeof v === "string" && v.trim().length > 0;

/**
 * The page's content in `lang`. English is the page as it is; Hebrew takes
 * each wording field from its "He" twin in the row if set, else the default
 * above. Everything else (links, dates, numbers, photos) stays shared.
 */
export function campaignIn(page: Page, lang: CampaignLang): Page {
	if (lang === "en") return page;
	const row = page as unknown as Record<string, unknown>;
	const he = <T>(key: string, fallback: T): T => (filled(row[`${key}He`]) ? (row[`${key}He`] as T) : fallback);
	const lines = (key: string, fallback: string[]) => {
		const v = row[`${key}He`];
		return filled(v) ? String(v).split("\n").map((s) => s.trim()).filter(Boolean) : fallback;
	};
	const H = CAMPAIGN_HE;
	return {
		...page,
		campaignDates: page.campaignDates ? he("campaignDates", H.campaignDates) : "",
		heroIntro: he("heroIntro", H.heroIntro),
		pillars: page.pillars.map((p, i) => ({
			...p,
			word: H.pillarWords[i] ?? p.word,
			text: he(`pillar${i + 1}Text`, H.pillarTexts[i] ?? p.text),
		})),
		stats: page.stats.map((s, i) => ({ ...s, label: H.statLabels[i] ?? s.label })),
		videoNote: page.videoNote ? he("videoNote", H.videoNote) : "",
		dinnerTitle: he("dinnerTitle", H.dinnerTitle),
		dinnerDate: he("dinnerDate", H.dinnerDate),
		dinnerVenue: he("dinnerVenue", H.dinnerVenue),
		dinnerAddress: he("dinnerAddress", H.dinnerAddress),
		dinnerFeature: page.dinnerFeature ? he("dinnerFeature", H.dinnerFeature) : "",
		dinnerText: he("dinnerText", H.dinnerText),
		ambassadorTitle: he("ambassadorTitle", H.ambassadorTitle),
		ambassadorText: he("ambassadorText", H.ambassadorText),
		ambassadorSteps: lines("ambassadorSteps", H.ambassadorSteps),
		ambassadorNote: page.ambassadorNote ? he("ambassadorNote", H.ambassadorNote) : "",
		donateTitle: he("donateTitle", H.donateTitle),
		donateText: he("donateText", H.donateText),
		bankDetails: page.bankDetails ? he("bankDetails", H.bankDetails) : "",
		pillarsTitle: he("pillarsTitle", H.pillarsTitle),
		bannerText: page.bannerText ? he("bannerText", H.bannerText) : "",
		contactName: page.contactName ? he("contactName", H.contactName) : "",
	};
}
