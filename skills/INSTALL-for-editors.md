# Uploading to the RCK website with Claude

*עברית למטה ↓*

---

## English

This is a one-time setup. After it's done, adding a Torah sheet or a flyer to the website — with a sign-up form when the event needs one — is a short conversation: Claude asks you what it needs, a few clickable questions at a time, and does the rest. Torah sheets go up straight away; everything else (flyers, sign-up forms, photos) appears once Yosef approves it. On the youth page you can replace a program's flyer; adding a new program is Yosef's, and so are minyan times.

You don't need to export anything from Canva, you don't need to open the Wix dashboard, and you don't need to remember any field names.

### One-time setup

**1. Turn on two connectors.**

In Claude Desktop: **Settings → Connectors**. Turn on:

- **Canva** — so Claude can open the designs. Sign in with an account that can see the RCK designs.
- **Wix** — so Claude can put things on the website. Sign in with the Wix account Yosef invited to the site (accept the invitation email first).

**2. Install the skill.**

**Settings → Customize → Skills → Upload skill**, and pick the `rck-website-uploads-….zip` file you were sent.

The date in the filename is the version. If you're ever sent a newer one, upload it the same way and delete the old one — otherwise you'll be running an outdated copy.

That's it. You never have to do this again.

> If "Skills" is greyed out, go to **Settings → Capabilities** and turn on code execution.

### Every time after that

Open a new chat and say what you want, in Hebrew or in English. Any of these work:

> I need to put up this week's Torah Bytes

> להעלות פלייר

> *(just paste a Canva link)*

> I need a sign-up form for the Chanukah mesibah — here's the Google Form

Write in whichever language you prefer — Claude answers in the same one and stays there. It then asks you a few clickable questions at a time until it has what it needs. It shows you exactly what it's about to do and waits for you to say yes before anything goes on the website.

### What to expect

- **It asks a few questions at once, as buttons.** Click your answers; its best guess is usually first. If none fits, type your own in the box.
- **It won't guess.** If it isn't certain which parsha or chag you mean, it stops and asks. If that happens, don't push it through — sort out the right name together. A wrong name doesn't show an error; it just quietly hides the sheet from the filters on the site.
- **For a sign-up form, it asks a few more questions** — how people give their details, how many people, the price, anything else to ask, the message people see after signing up, and whether the form also needs Hebrew. Have the Google Form ready if there is one, or just describe what you want to ask.
- **Yosef approves it before it goes up** (not Torah sheets — those go up straight away). At the end Claude gives you a short message — send it to Yosef as it is. Once he approves, it's on the site. Don't share a sign-up link before then: it won't work yet.
- **Nothing is permanent.** Everything can be edited or removed afterwards.

### If something goes wrong

Tell Claude what you're seeing, in plain words. If the same thing fails twice, stop and message Danielle — don't keep trying.

---

<div dir="rtl">

## עברית

זו הגדרה חד-פעמית. אחריה, להעלות דף תורה או פלייר לאתר — עם טופס הרשמה כשהאירוע צריך — זו שיחה קצרה: Claude שואל אתכם מה שהוא צריך, כמה שאלות לחיצה בכל פעם, ועושה את השאר. דפי תורה עולים מיד; כל השאר (פליירים, טפסי הרשמה, תמונות) עולה אחרי שיוסף מאשר. בעמוד הנוער אפשר להחליף פלייר של תוכנית קיימת; הוספת תוכנית חדשה — רק דרך יוסף, וכך גם זמני תפילה.

אין צורך לייצא שום דבר מ-Canva, אין צורך להיכנס לניהול של Wix, ואין צורך לזכור שמות של שדות.

### הגדרה חד-פעמית

**1. להפעיל שני מחברים (Connectors).**

ב-Claude Desktop: **Settings → Connectors**. תפעילו:

- **Canva** — כדי ש-Claude יוכל לפתוח את העיצובים. תתחברו עם חשבון שיש לו גישה לעיצובים של הקהילה.
- **Wix** — כדי ש-Claude יוכל להעלות דברים לאתר. תתחברו עם חשבון ה-Wix שיוסף הזמין לאתר (קודם לאשר את ההזמנה במייל).

**2. להתקין את ה-Skill.**

**Settings → Customize → Skills → Upload skill**, ולבחור את הקובץ `rck-website-uploads-….zip` שנשלח אליכם.

התאריך בשם הקובץ הוא מספר הגרסה. אם תקבלו בעתיד קובץ חדש יותר — תעלו אותו באותה הדרך ותמחקו את הישן, אחרת תמשיכו לעבוד עם גרסה מיושנת.

זהו. את זה לא צריך לעשות שוב.

> אם האפשרות "Skills" מופיעה באפור, תיכנסו ל-**Settings → Capabilities** ותפעילו שם את הרצת הקוד.

### בכל פעם אחרי זה

תפתחו צ'אט חדש ותכתבו מה אתם רוצים, בעברית או באנגלית. כל אחד מאלה עובד:

> להעלות את ה-Torah Bytes של השבוע

> צריך להעלות פלייר חדש

> *(פשוט להדביק קישור מ-Canva)*

> צריך טופס הרשמה למסיבת חנוכה — הנה ה-Google Form

תכתבו בשפה שנוחה לכם — Claude יענה באותה שפה וימשיך בה. הוא ישאל כמה שאלות לחיצה בכל פעם עד שיהיה לו כל מה שהוא צריך. לפני שהוא מעלה משהו לאתר הוא מראה לכם בדיוק מה הוא עומד לעשות, ומחכה לאישור שלכם.

### למה לצפות

- **כמה שאלות ביחד, בכפתורים.** לוחצים על התשובה; הניחוש שלו בדרך כלל ראשון. אם אף אחת לא מתאימה, אפשר לכתוב תשובה בתיבה.
- **הוא לא מנחש.** אם הוא לא בטוח באיזו פרשה או איזה חג מדובר, הוא עוצר ושואל. אם זה קורה — אל תדחפו את זה קדימה, תבררו ביחד מה השם הנכון. שם שגוי לא מייצר שום הודעת שגיאה, הוא פשוט מעלים את הדף מהסינון באתר.
- **בטופס הרשמה יהיו עוד כמה שאלות** — איך אנשים משאירים פרטים, כמה משתתפים, מחיר, מה עוד לשאול, ההודעה שמופיעה אחרי ההרשמה, והאם הטופס צריך גם עברית. אם יש Google Form — תכינו אותו, ואם לא — פשוט תתארו מה אתם רוצים לשאול.
- **יוסף מאשר לפני שזה עולה** (חוץ מדפי תורה — הם עולים מיד). בסוף Claude ייתן לכם הודעה קצרה — תשלחו אותה ליוסף כמו שהיא. אחרי שהוא מאשר, זה באתר. אל תפיצו קישור הרשמה לפני כן — הוא עוד לא יעבוד.
- **שום דבר לא סופי.** כל מה שנכנס אפשר לתקן או למחוק אחר כך.

### אם משהו משתבש

תספרו ל-Claude מה אתם רואים, במילים פשוטות. אם אותו דבר נכשל פעמיים — תעצרו ותפנו לדניאל, בלי להמשיך לנסות.

</div>
