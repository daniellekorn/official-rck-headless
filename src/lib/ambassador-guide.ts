/**
 * The ambassadors' guide (/ambassadors and /ambassadors/he, design-log #099),
 * in English and Hebrew. Taken from the 9-page Canva guide "Ambassador guide
 * 2026 (Torah Together)" (DAHdi7AjX0c). Change the wording here; dates,
 * links and contact details that the campaign page also shows come from the
 * CampaignPage row (see AmbassadorView.astro).
 *
 * In messages, [Name] and [page link] stay as they are: the ambassador fills
 * them in after copying. The Hebrew is a draft awaiting a fluent reader.
 */
export type GuideLang = "en" | "he";

export type Message = { id: string; group: "speak" | "write"; title: string; text: string; after?: string };

export const GUIDE = {
	en: {
		// ── The locked screen ─────────────────────────────────────
		lockKicker: "Torah Together · Ambassadors",
		lockTitle: "Your ambassador guide",
		lockText: "Enter the code you received to open the guide.",
		codeLabel: "Ambassador code",
		codePlaceholder: "Your code",
		codeSubmit: "Open the guide",
		codeWrong: "That code didn't work. Check it and try again.",
		notYet: "Not an ambassador yet?",
		signUp: "Sign up to be an ambassador",
		backToCampaign: "Back to the campaign page",

		// ── The opening ────────────────────────────────────────────
		kicker: "Ambassador guide",
		title: "Everything you need to bring people in",
		factDays: "Campaign days",
		factDaysValue: "Sun–Tue|December 27–29",
		factMatch: "Every gift",
		factMatchValue: "Doubled",
		factDinner: "Gala dinner|& soft launch",
		factDinnerValue: "Sunday|December 20",
		pdf: "Download a short PDF guide",
		pdfSoon: "PDF coming soon",
		jumpTo: "Jump to",
		allSections: "All sections",
		copy: "Copy",
		copied: "Copied!",
		clear: "Clear",
		stepDone: "Done",
		fillHint: "Type in the box, then Copy.",
		langSwitch: { label: "עברית", lang: "he", href: "/ambassadors/he", aria: "Hebrew version of this guide" },

		nav: {
			why: "Why it matters",
			ready: "Get ready",
			who: "Who to ask",
			give: "How people give",
			days: "Day by day",
			ask: "How to ask",
		},

		// ── 1. Why it matters ──────────────────────────────────────
		why: {
			title: "Why it matters",
			lead: "What to tell people about RCK",
			three:
				"For 28 years RCK has brought Torah to Ra'anana, to men, women and children of all ages. Shiurim in English and in Hebrew, minyanim every day, Torah Bytes on the Shabbos table, Halacha2Go and Boost2Go on your phone - and new this past year, the RCK Summer Kollel. From December 27 to 29 the community keeps it coming for the year ahead, and every gift is doubled.",
			talkTitle: "How we talk about it",
			talk: [
				"Refer to the Kollel as RCK.",
				"RCK is unique: a community kollel model, but in Israel!",
				"Explain the impact RCK is having on people, on the community and on you.",
				"Something for everybody: RCK has shiurim and programs for men, women and children - and is always adding more!",
			],
			lineTitle: "Find your line - use it everywhere. For example:",
			numbersLead: "Use the numbers:",
			ownTitle: "Your line",
			ownPlaceholder: "Write your own line here",
			ownSaved: "Kept on this device until you clear it.",
			line: "RCK is having a huge impact on the community and my family. It's providing Torah, programs and a real sense of community.",
		},

		// ── 2. Get ready ───────────────────────────────────────────
		ready: {
			title: "Get ready",
			lead: "Three steps before you begin:",
			steps: [
				{ title: "Set up your page and set your goal", text: "Add your goal and a few lines about what RCK means to you.", done: true },
				{
					title: "Create your personal tagline and go-to message",
					text: "This is what you\'ll share. Make it personal, make it real: describe RCK\'s impact and the opportunity to be part of it.",
				},
				{
					title: "Compile a list of 20 names",
					text: "If you do one thing before the dinner, make it this. With twenty names written down, you'll know exactly who to reach out to when the campaign opens.",
				},
			],
		},

		// ── 3. Who to ask ──────────────────────────────────────────
		who: {
			title: "Who to ask",
			pickHint: "Click here",
			newLabel: "New ambassador",
			returningLabel: "Returning ambassador",
			listTitle: "Your list",
			list: [
				"The people you learn and daven with",
				"Your family, in Israel and abroad",
				"Friends and colleagues, including in Israel and abroad",
			],
			listLastYear: "Everyone who gave to you last year",
			orderTitle: "The best order",
			orderLastYear: "Last year's donors",
			order: [
				"The five people closest to you",
				"Family",
				"The people you see every week",
				"Everyone else",
			],
			returning: "We'll send you your list from last year - who gave, and how much. Start with them in the week before the campaign opens, then add new names below.",
			newGuide: "Build your list: go through your phone contacts, your WhatsApp groups, your shul and your children's schools. Write every name down - don't decide for anyone whether they'll give. Use the list below for ideas, then put them in the best order.",
			abroadTitle: "Don't forget your contacts abroad",
			abroad: "Reach them by Thursday, December 24, before their holiday week begins.",
		},

		// ── 4. How people give ─────────────────────────────────────
		give: {
			title: "How people give",
			lead: "Dollars, shekels or pounds - every gift counts for you",
			main: {
				tag: "$ ₪",
				title: "Israel and the US: send your page link",
				lead: "They click Donate Now and choose the currency:",
				currencies: [
					{ code: "USD", name: "Dollars", receipt: "US tax receipt" },
					{ code: "ILS", name: "Shekels", receipt: "Israeli tax receipt" },
				],
				stuckTitle: "Note:",
				stuck: "If a donor gets stuck because the form is asking for an ID number, they're probably paying in shekels, which asks for an Israeli teudat zehut. Tell them to switch the currency to USD.",
			},
			others: [
				{ tag: "£", title: "UK", text: "For pounds or a UK tax receipt, send the Achisomoch link.", link: "uk" },
				{ tag: "CA$", title: "Canada", text: "For a Canadian tax receipt, send the Israel Gives link.", link: "ca" },
			],
			noteTitle: "Pounds, Canadian dollars or a bank transfer?",
			note: "Our CauseMatch page only accepts dollars and shekels, so send the donor the matching option below, and ask them to write your name in the note. That way the gift still counts toward your goal. It will appear on your page within 24 hours.",
			bankTitle: "Bank transfer",
			bankText: "Straight to the account:",
			copyBank: "Copy bank details",
			israelGives: "Israel Gives",
		},

		// ── 5. Day by day ──────────────────────────────────────────
		days: {
			title: "Day by day",
			lead: "Your plan from now to the final hours",
			today: "Today",
			plan: [
				{ day: "Now until the dinner", to: "2026-12-19", text: "Your CauseMatch page is open and taking gifts now. Get ready: set up your page, write your line and message, and build your list of 20 names." },
				{ day: "Sun Dec 20", from: "2026-12-20", to: "2026-12-20", text: "The dinner - the soft start of the campaign." },
				{ day: "Mon Dec 21", from: "2026-12-21", to: "2026-12-21", text: "Message last year's donors and your closest five." },
				{ day: "Tue–Thu Dec 22–24", from: "2026-12-22", to: "2026-12-24", text: "Reach your contacts and family abroad before their holiday week begins." },
				{ day: "Sun Dec 27", from: "2026-12-27", to: "2026-12-27", badge: "Launch day", text: "Send all your messages, post in your groups, and make your calls." },
				{ day: "Mon Dec 28", from: "2026-12-28", to: "2026-12-28", text: "Remind everyone it's still open, thank everyone who gave, and keep reaching out to more contacts." },
				{ day: "Tue Dec 29", from: "2026-12-29", to: "2026-12-29", text: "Final hours: message everyone you haven't reached yet, and follow up with anyone who said maybe or hasn't answered - they can still be part of it." },
				{ day: "After the close", from: "2026-12-30", to: "2027-01-15", text: "Thank every donor personally, if you haven't yet." },
			],
			rulesTitle: "Golden rules",
			rules: [
				"A personal message (voice note, text or call) by name beats a group blast.",
				"Make it personal: share why RCK matters to you, and why it's a great opportunity.",
				"Focus on the opportunity, not a favor.",
				"Follow up with everyone who hasn't answered.",
				"Thank every donor the same day.",
			],
		},

		// ── 6. How to ask ──────────────────────────────────────────
		ask: {
			title: "How to ask",
			hint: "Say it in your own words: describe the impact, and describe the opportunity.",
			hintEdit: "Edit any message below to make it yours.",
			nameLabel: "Their name",
			toLabel: "To",
			namePlaceholder: "Type their name",
			linkLabel: "Your page link",
			linkPlaceholder: "Paste your CauseMatch page link",
			linkNote: "Your link is kept on this device.",
			linkClear: "Clear link",
			speakLabel: "Out loud",
			writeLabel: "In writing",
			revert: "Back to the original",
			saved: "Your changes are kept on this device.",
			maybeTitle: "If they say maybe",
			maybe: "Of course. I'll send you the link now, and I'll check back with you before Tuesday, December 29.",
			maybeAfter: "Then set a reminder to call back.",
			list: [
				{
					id: "call",
					group: "speak",
					title: "Phone call",
					text: "Hi [Name], this year I'm an ambassador for RCK, the Ra'anana Community Kollel. RCK has had a real impact on the Ra'anana community, and on me and my family personally: the shiurim, the programs, and the sense of community it builds all year round. The campaign runs until Tuesday, December 29, and every gift is doubled. Would you like the opportunity to help build Torah here? I can send you the link now, or stay on the line while you give.",
				},
				{
					id: "voice",
					group: "speak",
					title: "Voice note",
					text: "Hi [Name], this year I'm an ambassador for RCK, the Ra'anana Community Kollel. RCK has had a real impact on the Ra'anana community, and on me and my family personally: the shiurim, the programs, and the sense of community it builds all year round. The campaign runs until Tuesday, December 29, and every gift is doubled, so it's a great opportunity to help build Torah here in Israel! If you're interested, here's my link to donate directly through my page: [your page link]. And to see what RCK is doing, take a look at rckollel.com. Thank you so much!",
				},
				{
					id: "first",
					group: "write",
					title: "First text",
					text: "Hi [Name], this year I'm an ambassador for RCK (the Ra'anana Community Kollel), which has had a real impact on our community and on my family. Every gift is doubled until Tuesday, December 29. Would you like to be part of it? Here's my page: [your page link]. Thanks!",
				},
				{
					id: "reminder",
					group: "write",
					title: "Reminder",
					text: "Hi [Name], a quick reminder about my RCK fundraising page. Every gift is still doubled until Tuesday, December 29. If you'd like the opportunity to be part of something big, please consider giving through my link: [your page link]. Thank you!",
				},
				{
					id: "final",
					group: "write",
					title: "Final hours",
					text: "Hi [Name], just a few hours left on my RCK page, and every gift is still doubled. It's not too late to be part of it: [your page link]",
				},
				{
					id: "group",
					group: "write",
					title: "WhatsApp group",
					text: "Hi everyone! This year I'm an ambassador for RCK, the Ra'anana Community Kollel. RCK brings Torah to Ra'anana every day, with shiurim and programs for men, women and children, and it has made a real difference to my family. The campaign runs until Tuesday, December 29, and every gift is doubled. If you'd like to be part of it, here's my page: [your page link]\n\nTo get a better sense of the amazing things RCK is doing: rckollel.com",
				},
				{
					id: "social",
					group: "write",
					title: "Social media post",
					text: "This year I'm proud to be an ambassador for RCK, the Ra'anana Community Kollel. Every day, RCK brings Torah to Ra'anana: shiurim and programs for men, women and children, and a real sense of community. It has made a big difference to my family. Until Tuesday, December 29, every gift is doubled. Be part of it! [your page link]",
				},
			] as Message[],
		},

		footerNote: "Torah Together · RCK's campaign",
	},

	he: {
		lockKicker: "תורה יחדיו · שגרירים",
		lockTitle: "המדריך לשגרירים",
		lockText: "הקלידו את הקוד שקיבלתם כדי לפתוח את המדריך.",
		codeLabel: "קוד שגרירים",
		codePlaceholder: "הקוד שלכם",
		codeSubmit: "לפתיחת המדריך",
		codeWrong: "הקוד לא נכון. בדקו ונסו שוב.",
		notYet: "עדיין לא שגרירים?",
		signUp: "להצטרפות כשגרירים",
		backToCampaign: "חזרה לעמוד הקמפיין",

		kicker: "המדריך לשגרירים",
		title: "כל מה שצריך כדי לצרף אנשים",
		factDays: "ימי הקמפיין",
		factDaysValue: "ראשון–שלישי|27–29 בדצמבר",
		factMatch: "כל תרומה",
		factMatchValue: "מוכפלת",
		factDinner: "דינר חגיגי|ופתיחה שקטה",
		factDinnerValue: "יום ראשון|20 בדצמבר",
		pdf: "הורדת מדריך PDF קצר",
		pdfSoon: "ה־PDF יעלה בקרוב",
		jumpTo: "דילוג אל",
		allSections: "כל הפרקים",
		copy: "העתקה",
		copied: "הועתק!",
		clear: "ניקוי",
		stepDone: "בוצע",
		fillHint: "הקלידו בתיבה, ואז העתיקו.",
		langSwitch: { label: "English", lang: "en", href: "/ambassadors", aria: "English version of this guide" },

		nav: {
			why: "למה זה חשוב",
			ready: "מתכוננים",
			who: "למי לפנות",
			give: "איך תורמים",
			days: "יום אחר יום",
			ask: "איך מבקשים",
		},

		why: {
			title: "למה זה חשוב",
			lead: "מה לספר לאנשים על RCK",
			three:
				"כבר 28 שנה RCK מביא תורה לרעננה, לגברים, לנשים ולילדים בכל גיל. שיעורים באנגלית ובעברית, מניינים בכל יום, Torah Bytes על שולחן השבת, Halacha2Go ו־Boost2Go בטלפון, והשנה גם כולל הקיץ של RCK. ב־27–29 בדצמבר הקהילה דואגת שזה ימשיך גם בשנה הבאה, וכל תרומה מוכפלת.",
			talkTitle: "איך מדברים על זה",
			talk: [
				"קוראים לכולל RCK.",
				"RCK הוא ייחודי: מודל של כולל קהילתי, אבל בארץ ישראל!",
				"מספרים על ההשפעה של RCK על אנשים, על הקהילה ועליכם.",
				"יש משהו לכל אחד: ב־RCK יש שיעורים ופעילויות לגברים, לנשים ולילדים - ותמיד מוסיפים עוד!",
			],
			lineTitle: "מצאו את המשפט שלכם - והשתמשו בו בכל מקום. לדוגמה:",
			numbersLead: "השתמשו במספרים:",
			ownTitle: "המשפט שלכם",
			ownPlaceholder: "כתבו כאן את המשפט שלכם",
			ownSaved: "נשמר במכשיר הזה עד שתמחקו.",
			line: "ל־RCK יש השפעה עצומה על הקהילה ועל המשפחה שלי. הוא נותן תורה, פעילויות ותחושה אמיתית של קהילה.",
		},

		ready: {
			title: "מתכוננים",
			lead: "שלושה צעדים לפני שמתחילים:",
			steps: [
				{ title: "הכינו את הדף שלכם וקבעו יעד", text: "הוסיפו יעד וכמה שורות על מה ש־RCK אומר לכם.", done: true },
				{
					title: "צרו משפט אישי והודעה קבועה",
					text: "את זה תשתפו. אישי ואמיתי: ספרו על ההשפעה של RCK ועל ההזדמנות להיות חלק ממנה.",
				},
				{
					title: "הכינו רשימה של 20 שמות",
					text: "אם עושים רק דבר אחד לפני הדינר - זה הדבר. עם עשרים שמות כתובים, תדעו בדיוק למי לפנות כשהקמפיין נפתח.",
				},
			],
		},

		who: {
			title: "למי לפנות",
			pickHint: "לחצו כאן",
			newLabel: "שגרירים חדשים",
			returningLabel: "שגרירים ותיקים",
			listTitle: "הרשימה שלכם",
			list: [
				"האנשים שאתם לומדים ומתפללים איתם",
				"המשפחה, בארץ ובחו״ל",
				"חברים ועמיתים, בארץ ובחו״ל",
			],
			listLastYear: "כל מי שתרם לכם בשנה שעברה",
			orderTitle: "הסדר הנכון",
			orderLastYear: "התורמים של השנה שעברה",
			order: [
				"חמשת האנשים הקרובים אליכם",
				"המשפחה",
				"האנשים שאתם פוגשים כל שבוע",
				"כל השאר",
			],
			returning: "נשלח לכם את הרשימה שלכם מהשנה שעברה - מי תרם וכמה. התחילו איתם בשבוע שלפני פתיחת הקמפיין, ואז הוסיפו שמות חדשים לפי מה שלמטה.",
			newGuide: "בנו את הרשימה: עברו על אנשי הקשר בטלפון, על קבוצות הווטסאפ, על בית הכנסת ועל בתי הספר של הילדים. כתבו כל שם - אל תחליטו בשביל אף אחד אם יתרום. היעזרו ברשימה שלמטה לרעיונות, ואז סדרו לפי הסדר הנכון.",
			abroadTitle: "אל תשכחו את אנשי הקשר בחו״ל",
			abroad: "פנו אליהם עד יום חמישי, 24 בדצמבר, לפני שמתחיל אצלם שבוע החגים.",
		},

		give: {
			title: "איך תורמים",
			lead: "דולרים, שקלים או לירות - כל תרומה נספרת לכם",
			main: {
				tag: "₪ $",
				title: "ישראל וארה״ב: שלחו את הקישור לדף שלכם",
				lead: "לוחצים על Donate Now ובוחרים מטבע:",
				currencies: [
					{ code: "ILS", name: "שקלים", receipt: "קבלה לפי סעיף 46" },
					{ code: "USD", name: "דולרים", receipt: "קבלה לצורכי מס בארה״ב" },
				],
				stuckTitle: "שימו לב:",
				stuck: "אם תורם נתקע כי הטופס מבקש מספר זהות, כנראה שהוא משלם בשקלים, ושם נדרשת תעודת זהות ישראלית. בקשו ממנו להחליף את המטבע ל־USD.",
			},
			others: [
				{ tag: "£", title: "בריטניה", text: "ללירות או לקבלה לצורכי מס בבריטניה, שלחו את הקישור של Achisomoch.", link: "uk" },
				{ tag: "CA$", title: "קנדה", text: "לקבלה לצורכי מס בקנדה, שלחו את הקישור של Israel Gives.", link: "ca" },
			],
			noteTitle: "לירות, דולר קנדי או העברה בנקאית?",
			note: "דף ה־CauseMatch שלנו מקבל רק דולרים ושקלים, לכן שלחו לתורם את האפשרות המתאימה מלמטה, ובקשו ממנו לכתוב את השם שלכם בהערה. כך התרומה עדיין נספרת ליעד שלכם. היא תופיע בדף שלכם תוך 24 שעות.",
			bankTitle: "העברה בנקאית",
			bankText: "ישירות לחשבון:",
			copyBank: "העתקת פרטי הבנק",
			israelGives: "Israel Gives",
		},

		days: {
			title: "יום אחר יום",
			lead: "התוכנית שלכם מעכשיו ועד השעות האחרונות",
			today: "היום",
			plan: [
				{ day: "מעכשיו ועד הדינר", to: "2026-12-19", text: "דף ה־CauseMatch שלכם כבר פתוח ומקבל תרומות. מתכוננים: מכינים את הדף, כותבים את המשפט וההודעה, ובונים רשימה של 20 שמות." },
				{ day: "ראשון 20.12", from: "2026-12-20", to: "2026-12-20", text: "הדינר - הפתיחה השקטה של הקמפיין." },
				{ day: "שני 21.12", from: "2026-12-21", to: "2026-12-21", text: "שלחו הודעה לתורמים של השנה שעברה ולחמשת הקרובים אליכם." },
				{ day: "שלישי–חמישי 22–24.12", from: "2026-12-22", to: "2026-12-24", text: "פנו לאנשי הקשר ולמשפחה בחו״ל לפני שמתחיל אצלם שבוע החגים." },
				{ day: "ראשון 27.12", from: "2026-12-27", to: "2026-12-27", badge: "יום הפתיחה", text: "שלחו את כל ההודעות, פרסמו בקבוצות, והתקשרו." },
				{ day: "שני 28.12", from: "2026-12-28", to: "2026-12-28", text: "הזכירו לכולם שעוד אפשר לתרום, הודו לכל מי שתרם, והמשיכו לפנות לאנשים נוספים." },
				{ day: "שלישי 29.12", from: "2026-12-29", to: "2026-12-29", text: "השעות האחרונות: שלחו הודעה לכל מי שעוד לא פניתם אליו, וחזרו למי שאמר ״אולי״ או לא ענה - עדיין אפשר להיות חלק." },
				{ day: "אחרי הסיום", from: "2026-12-30", to: "2027-01-15", text: "תודה אישית לכל תורם, אם עוד לא הודיתם." },
			],
			rulesTitle: "כללי הזהב",
			rules: [
				"הודעה אישית (הודעה קולית, הודעת טקסט או שיחה) בשם עדיפה על הודעה לקבוצה.",
				"עשו את זה אישי: ספרו למה RCK חשוב לכם, ולמה זו הזדמנות נהדרת.",
				"דברו על ההזדמנות, לא על טובה.",
				"חזרו לכל מי שעוד לא ענה.",
				"הודו לכל תורם באותו יום.",
			],
		},

		ask: {
			title: "איך מבקשים",
			hint: "במילים שלכם: ספרו על ההשפעה, ועל ההזדמנות.",
			hintEdit: "אפשר לערוך כל הודעה כאן כדי שתהיה שלכם.",
			nameLabel: "שם הנמען",
			toLabel: "אל",
			namePlaceholder: "הקלידו את השם",
			linkLabel: "הקישור לדף שלכם",
			linkPlaceholder: "הדביקו כאן את הקישור לדף שלכם",
			linkNote: "הקישור שלכם נשמר במכשיר הזה.",
			linkClear: "ניקוי הקישור",
			speakLabel: "בעל פה",
			writeLabel: "בכתב",
			revert: "חזרה למקור",
			saved: "השינויים שלכם נשמרים במכשיר הזה.",
			maybeTitle: "אם אומרים ״אולי״",
			maybe: "בטח. אני שולח לך את הקישור עכשיו, ואחזור אליך לפני יום שלישי, 29 בדצמבר.",
			maybeAfter: "ואז הגדירו תזכורת לחזור אליו.",
			list: [
				{
					id: "call",
					group: "speak",
					title: "שיחת טלפון",
					text: "היי [שם], השנה אני שגריר של RCK, הכולל הקהילתי של רעננה. ל־RCK יש השפעה אמיתית על הקהילה ברעננה, ועליי ועל המשפחה שלי באופן אישי: השיעורים, התוכניות ותחושת הקהילה שהוא בונה כל השנה. הקמפיין נמשך עד יום שלישי, 29 בדצמבר, וכל תרומה מוכפלת. תרצה להיות שותף בבניית התורה כאן? אני יכול לשלוח לך את הקישור עכשיו, או להישאר על הקו בזמן שאתה תורם.",
				},
				{
					id: "voice",
					group: "speak",
					title: "הודעה קולית",
					text: "היי [שם], השנה אני שגריר של RCK, הכולל הקהילתי של רעננה. ל־RCK יש השפעה אמיתית על הקהילה ברעננה, ועליי ועל המשפחה שלי באופן אישי: השיעורים, התוכניות ותחושת הקהילה שהוא בונה כל השנה. הקמפיין נמשך עד יום שלישי, 29 בדצמבר, וכל תרומה מוכפלת, כך שזו הזדמנות נהדרת להיות שותף בבניית התורה כאן בארץ ישראל! אם זה מעניין אותך, הנה הקישור שלי לתרומה ישירות דרך הדף שלי: [הקישור לדף שלכם]. ואם תרצה לראות מה RCK עושה, כנס ל־rckollel.com. תודה רבה!",
				},
				{
					id: "first",
					group: "write",
					title: "הודעה ראשונה",
					text: "היי [שם], השנה אני שגריר של RCK (הכולל הקהילתי של רעננה), שיש לו השפעה אמיתית על הקהילה שלנו ועל המשפחה שלי. כל תרומה מוכפלת עד יום שלישי, 29 בדצמבר. תרצה להיות חלק מזה? הנה הדף שלי: [הקישור לדף שלכם]. תודה!",
				},
				{
					id: "reminder",
					group: "write",
					title: "תזכורת",
					text: "היי [שם], תזכורת קצרה על דף הגיוס שלי ב־RCK. כל תרומה עדיין מוכפלת עד יום שלישי, 29 בדצמבר. אם תרצה להיות חלק ממשהו גדול, אשמח שתתרום דרך הקישור שלי: [הקישור לדף שלכם]. תודה רבה!",
				},
				{
					id: "final",
					group: "write",
					title: "השעות האחרונות",
					text: "היי [שם], נשארו רק כמה שעות בדף שלי ב־RCK, וכל תרומה עדיין מוכפלת. עוד לא מאוחר להיות חלק מזה: [הקישור לדף שלכם]",
				},
				{
					id: "group",
					group: "write",
					title: "קבוצת וואטסאפ",
					text: "היי לכולם! השנה אני שגריר של RCK, הכולל הקהילתי של רעננה. RCK מביא תורה לרעננה כל יום, עם שיעורים ותוכניות לגברים, לנשים ולילדים, וזה עשה הבדל אמיתי למשפחה שלי. הקמפיין נמשך עד יום שלישי, 29 בדצמבר, וכל תרומה מוכפלת. מי שרוצה להיות חלק מזה, הנה הדף שלי: [הקישור לדף שלכם]\n\nכדי להתרשם מהדברים המדהימים ש־RCK עושה: rckollel.com",
				},
				{
					id: "social",
					group: "write",
					title: "פוסט לרשתות",
					text: "השנה אני גאה להיות שגריר של RCK, הכולל הקהילתי של רעננה. כל יום RCK מביא תורה לרעננה: שיעורים ותוכניות לגברים, לנשים ולילדים, ותחושת קהילה אמיתית. זה עשה הבדל גדול למשפחה שלי. עד יום שלישי, 29 בדצמבר, כל תרומה מוכפלת. היו חלק מזה! [הקישור לדף שלכם]",
				},
			] as Message[],
		},

		footerNote: "תורה יחדיו · הקמפיין של RCK",
	},
};

export const SECTION_IDS = ["why", "ready", "who", "give", "days", "ask"] as const;

/** The UK and Israel Gives links and the bank details, which the guide also gives. */
/**
 * The short PDF guide for each language, for ambassadors who want it on their phone.
 * Put the file in public/ambassadors/ and its path here. Empty: the button shows "coming soon".
 */
export const GUIDE_PDF: Record<"en" | "he", string> = {
	en: "/ambassadors/rck-ambassador-guide-2026.pdf",
	he: "/ambassadors/rck-ambassador-guide-2026-he.pdf",
};

export const GIVING_LINKS = {
	achisomoch: "https://donate.achisomoch.org/1164",
	israelGives: "https://secured.israelgives.org/give/makedonation?MakeDonation=1&AmutaGovId=580340693",
};
