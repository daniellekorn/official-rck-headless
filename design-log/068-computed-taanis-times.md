# 068 — Fast-day (Taanis) start/end times computed from zmanim

**Status:** implemented; see the 2026-12-19 addendum (end-time rounding)
**Date:** 2026-09-06
**Author:** claude-session (Yosef directing)
**Related:** [#040](040-computed-davening-times.md), [#067](067-computed-selichos-times.md)

## Background

#040/#041 compute weekday and Shabbos davening times from zmanim instead of a
hand-typed `DaveningTimes` CMS row; #067 did the same for Selichos. Fast-day
(Taanis) times — Tzom Gedaliah, Asara B'Tevet, Ta'anit Esther, 17 Tammuz
(Tzom Tammuz), and Tisha B'Av — were the last seasonal davening gap #040
explicitly left as "not computed, still a CMS extra."

## Problem

Yosef asked for these five fasts' start and end times to show on `/daven` and
on the weekly zmanim flyer, computed (not hand-entered), and derived from
Hebcal's own fast-day detection so it keeps working without maintenance as
years change.

## Questions and Answers

- **Q:** What's the start-time rule?
  **A:** Four of the five (Tzom Gedaliah, Asara B'Tevet, Ta'anit Esther, 17
  Tammuz) start at *alot hashachar*, sun 16.1° below the horizon — confirmed
  against the printed luach to within 1 minute across all four; a flat 72- or
  90-minute offset before sunrise was off by 4–14 minutes, so neither of
  those substitutes for the real angle. Tisha B'Av starts at plain sunset the
  evening before (Erev Tisha B'Av), no offset.
- **Q:** What's the end-time rule?
  **A:** All five, no exceptions including Tisha B'Av: sunset + 19 minutes on
  the day the fast ends. Confirmed to zero minutes of error across all five.
  This is a different constant from `TZEIS_ANGLE` (8.5°, ~37 min) used for
  Shabbos motzash — the two are not interchangeable, fasts end earlier.
- **Q:** How to detect which day is which fast without hardcoding dates?
  **A:** `getHolidaysOnDate()` on each candidate civil day (via this file's
  own TZ-safe `anchor()`, matching #067's precedent of never trusting
  `Event.getDate().greg()` on a server not necessarily set to
  Asia/Jerusalem), filtered to the five fasts' own `Event.getDesc()` strings.
  `MINOR_FAST`/`MAJOR_FAST` flags alone aren't enough — they also match
  Ta'anit Bechorot (firstborns only) and Yom Kippur, which this page must not
  show as a "fast."
- **Q:** Does a deferred fast (9 Av falling on Shabbat, pushed to Sunday)
  change the description Hebcal returns?
  **A:** Yes, for Tisha B'Av only — Hebcal returns `"Tish'a B'Av (observed)"`
  instead of the plain desc. Verified against 200 years of Hebcal's own
  output that Tzom Gedaliah/Tzom Tammuz keep their plain desc even when
  deferred to Sunday, so only Tisha B'Av needed the second lookup key.
- **Q:** Which week(s) does a fast appear on, when start and end land in
  different weeks?
  **A:** Both. Most fasts start and end the same civil day, so they usually
  touch one week. Tisha B'Av starts the evening before and ends the following
  night; if 9 Av is deferred to Sunday, Erev falls on Saturday (the prior
  week) and the fast ends Sunday night (the next week) — both weeks' pages
  and flyers must show it, not just one.
- **Q:** Where does it render on `/daven` relative to the other services?
  **A:** As its own row above Shacharis — the same position Selichos takes
  when in season (Yosef's direction) — not a separate page section.

## Design

`src/lib/zmanim-schedule.ts`:

- `TAANIS_END_AFTER_SHKIYA = 19` and `TAANIS_DISPLAY_NAME` (Hebcal desc →
  display name, including the `(observed)` Tisha B'Av variant).
- `taanisOnDay(day)` returns the matching Hebcal desc for one civil day, or
  `null`.
- `getComputedTaanisRows(sunday)` scans `sunday` through `sunday + 7`
  (enough to catch every start/end day that can land in the displayed
  Sun–Sat week) and returns a `ComputedTaanisRow[]` — `name`, `startTime`,
  `startDayLabel`, `startInWeek`, `endTime`, `endDayLabel`, `endInWeek` —
  computed via `Zmanim` on the fast's own date (`alotHaShachar()`/`sunset()`
  for start, `sunsetOffset(19, true)` for end, the same style as the existing
  Shabbos candle-lighting offset math). `startInWeek`/`endInWeek` say whether
  each side's own day actually falls in this Sun–Sat week — needed because a
  split Tisha B'Av still populates both `startTime` and `endTime` even when
  only one side belongs to the requesting week.
- `getComputedWeekdaySchedule()`'s return now includes `taanis:
  ComputedTaanisRow[]`, computed from the same `sunday` it already derives —
  so the flyer script (`automation/render.mjs`), which already imports this
  one function for its `rows`, gets the fast data from the same call and can
  never drift from what `/daven` shows.
- `src/pages/daven.astro` unshifts a synthetic `{ service: "Taanis", ... }`
  entry onto its weekday display list (ahead of Selichos/Shacharis) only
  when `computed.taanis.length > 0` — reusing the page's existing
  service/daySpec/time/notes rendering verbatim, no template changes. Empty
  weeks render exactly as before.

`automation/flier-html.mjs` (confirmed with Yosef before building; revised
per his follow-up below): the Shacharis and Maariv cards' `card()` now takes
`{ prefix, overrideBody }` instead of a single `override` string — `prefix`
renders above the card's body unconditionally (the fast banners' spot),
`overrideBody` replaces the body only (the existing Selichos+Shacharis paired
grid, Shacharis-only). `taanisEdgeBlock(taanisRows, "start" | "end")` renders
one gold caption+line (Selichos' own colors) per fast, from the same `taanis`
array `render.mjs` already destructures off `getComputedWeekdaySchedule()`
and passes into `buildFlierHtml()` — one call, same data, page and flyer
cannot drift apart. Empty result renders `""`, so a normal week's flyer is
byte-for-byte what it was before this entry.

**Addendum (same day):** Yosef asked for the start and end to appear
separately — "Start of Fast: {time}" atop the Shacharis card, "End of Fast:
{time}" atop the Maariv card, both in Selichos' gold — rather than one
combined line. Splitting the display surfaced a real gap in the original
design: a row's `startTime`/`endTime` were always both populated even when
only one side's day actually fell in the requesting week (the split-Tisha-
B'Av case), so showing both edges unconditionally would have printed next
week's end time on this week's Maariv card. Fixed by adding `startInWeek`/
`endInWeek` booleans to `ComputedTaanisRow` (computed in
`getComputedTaanisRows` from the same `inWeek()` check that already decided
whether to include the row at all) and gating both the flyer's
`taanisEdgeBlock` and `/daven`'s Begins/Ends rows on them — each week now
shows only the half that's actually its own.

## Trade-offs

The Taanis row is page-presentation-only (not folded into the CMS-facing
`ComputedDaveningRow.service` union or `davening.ts`'s `SERVICE_ORDER`) since
it's never CMS-driven and the two fields it needs (start *and* end) don't fit
that flat one-time-per-row shape without encoding both into `daySpec`/`notes`
strings.

## Verification

Checked `getComputedWeekdaySchedule()` against all five fasts across
2026–2027 (dawn/sunset/end times matched the luach's expected ranges).
Rendered the actual flyer (`node automation/render.mjs <date>`) for Tzom
Gedaliah (overlaps regular-season Selichos), Asara B'Tevet, Tisha B'Av, and a
no-fast week, and inspected each JPG: "Start of Fast" sits cleanly atop
Shacharis (above the Selichos block when both apply that week), "End of
Fast" atop Maariv, no overflow, and the no-fast week is pixel-identical to
before. Rendered both sides of a deferred-Tisha-B'Av split (2029, 9 Av on
Shabbat): the Saturday-ending week's flyer shows only "Start of Fast" (no
end block on Maariv), the following week's shows only "End of Fast" (no
start block on Shacharis) — confirmed the same on `/daven`'s Begins/Ends
rows. `npx tsc --noEmit` and `npm run check:design-log` both clean.

## Addendum — fast-day Mincha and Maariv (2026-10-13)

[#082](082-fast-day-mincha-maariv.md) adds a Mincha (20–25 min before shkiya, on a
multiple of 5) and a Maariv (2 min before the end) to the four fasts other than
Tisha B'Av. `ComputedTaanisRow` gained optional `minchaTime` / `maarivTime`;
start and end times above are unchanged.

## Addendum — end rounded up for Asara B'Tevet 2026 (2026-12-19)

The "zero minutes of error" for fast ends above does not hold for what the code
posts. It posts sunset + 19 with the seconds rounded down, and the printed luach
(times in `Planning/RCK_Zmanim_Analysis.md`, outside this repo) is one minute
later for all five fasts of 5787: 19:08, 16:59, 18:13, 20:05 and 19:48 against
19:07, 16:58, 18:12, 20:04 and 19:47.

Yosef: round up **this fast only** (Asara B'Tevet, 2026-12-20). Its end is now
16:59 and the fast-day Maariv ([#082](082-fast-day-mincha-maariv.md), end − 2)
16:57. The date is listed in `FAST_END_ROUND_UP`; every other fast is unchanged.
Rounding up would also match the luach on Tzom Gedaliah, Ta'anit Esther and
Tisha B'Av, but not 17 Tammuz 2027 (20:03:56 → 20:04). Not applied to those
without his word.

## Addendum 2026-12-21 — the fast shows only on its day

Yosef: the fast information is only for the day of the fast; once it passes, the
page goes back to the week's regular minyanim. `/daven` reads `todaysTaanis()`:
nothing in the days before, the fast from the start of its day (for Tisha B'Av,
the day it begins that evening), and nothing once it ends (Israel time). This
replaces showing it all week. The site bot reads `upcomingTaanis()`, so it can
still answer about a coming fast. The fliers are unchanged.
