# 097 — Rosh Chodesh 8:05 only on two-day Rosh Chodesh; no downstairs in Chanukah

**Status:** implemented
**Date:** 2026-12-06
**Author:** claude-session (Yosef directing)
**Related:** [#040](040-computed-davening-times.md), [#077](077-flier-a4-portrait-print-pdf.md), [#083](083-early-maariv-six-pm.md)

## Rules (Yosef)

1. **Rosh Chodesh Shacharis is 7:00 and 8:05 only on a two-day Rosh Chodesh** (the
   30th of a month and the 1st after it — both days). A one-day Rosh Chodesh stays
   7:00 / 8:15, as does a two-day one that falls in a break: **Chanukah**, or the
   **summer from after Tisha B'Av until Rosh Chodesh Elul**.
2. **In a week with Chanukah the late Mincha and the early Maariv are not
   downstairs** (the flier's "Down Stairs" marker is dropped).

## Design

- `isTwoDayRoshChodesh()` and `isKollelBreak()` in `src/lib/zmanim-schedule.ts` filter
  the Rosh Chodesh row; `/daven` and both fliers read it, so all three change together.
  The break is Chanukah or Av 10–29. Av 30 is the first day of Rosh Chodesh Elul, so
  Rosh Chodesh Elul counts as in session (8:05): in practice no two-day Rosh Chodesh
  falls inside the summer break, so only Chanukah ever changes a week today (2026-12-10/11,
  30 Kislev + 1 Tevet).
- `getComputedWeekdaySchedule()` also returns `chanukah` — true when any Sun–Thu day or
  night is Chanukah (the same "any day in the week" approach as #083's no-6:00-Maariv
  rule; a week only partly in Chanukah is treated as Chanukah throughout, because one
  posted time covers the week). `render.mjs` passes it to both builders, which skip the
  marker (`dsIndex` in `a4-html.mjs`, `UPSTAIRS_ALL_WEEK` in `flier-html.mjs`). Fast-day
  cells are untouched (no fast falls in Chanukah).

## Verification

Weeks 2026-12-06 … 2027-08-29: Rosh Chodesh rows only on 2027-02-07, 03-07, 05-02, 07-04,
08-29. Dropped to 8:15: 2026-12-06 (Chanukah), 2027-04-04, 06-06, 08-01 (one-day). Only
2026-12-06 has `chanukah`; its fliers have no Down Stairs and no Rosh Chodesh line. All
39 weeks render through `render.mjs` with no A4 overflow.
