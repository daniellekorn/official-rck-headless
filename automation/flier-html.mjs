// Builds the 1920×1080 flier HTML from the site's computed schedule rows.
// Pure string building — no browser, no network. Called by render.mjs.

const SERVICES = ["Shacharis", "Mincha", "Maariv"];

/** "1:10 PM" → "13:10" */
function to24(t) {
  const [hm, ap] = t.trim().split(/\s+/);
  let [h, m] = hm.split(":").map(Number);
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** [{daySpec, times:[...]}, …] in the order the rows arrived. */
function groupByDaySpec(rows) {
  const out = [];
  for (const r of rows) {
    const last = out[out.length - 1];
    if (last && last.daySpec === r.daySpec) last.times.push(to24(r.time));
    else out.push({ daySpec: r.daySpec, times: [to24(r.time)] });
  }
  return out;
}

const GOLD_CAP =
  "font-family:'Onest',sans-serif;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;font-size:25px;color:#a47915;line-height:1.3";

// Same caption look as GOLD_CAP but a size up — the day-range caption every
// card leads with (e.g. Mincha/Maariv's "SUN – THU") is the flier's most
// important legibility cue at a glance (which days does this card apply to),
// so it stays the larger of the two (see #073). Used for that caption and
// anywhere else a caption needs to read at that size, not GOLD_CAP's.
const DAYSPEC_CAP_BUSY =
  "font-family:'Onest',sans-serif;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;font-size:31px;color:#a47915;text-wrap:balance";
// Plain weeks have room for bigger day labels; weeks with Selichos or a fast are already full, so they keep the original size.
const DAYSPEC_CAP_ROOMY =
  "font-family:'Onest',sans-serif;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;font-size:40px;color:#a47915;text-wrap:balance";
let DAYSPEC_CAP = DAYSPEC_CAP_ROOMY;

/** The day-range caption every card uses directly under its title (e.g.
 * Mincha/Maariv's "SUN – THU"), with the top-of-card margin only on the
 * first one. */
function daySpecCaption(daySpec, { first, compact }) {
  const top = first ? (compact ? 8 : 12) : compact ? 12 : 20;
  return `<div style="${DAYSPEC_CAP};margin-top:${top}px">${daySpec}</div>`;
}

/**
 * @param {Array} rows
 * @param {boolean} [compact] Tighter margins/gaps — used on fast weeks, where
 *   a 4th column (the gold Taanis box) narrows the other three and the extra
 *   room has to come from trimming this whitespace, not the time text itself.
 */

// Set per render: a week with Chanukah has no downstairs minyan (#097).
let UPSTAIRS_ALL_WEEK = false;

function defaultBody(rows, compact = false, service = "") {
  const groups = groupByDaySpec(rows);
  const total = rows.length;
  // A week with no Taanis column (compact=false) *and* only 2 time rows (no
  // 6pm Mincha, or Shacharis/Maariv's usual 2) has real headroom to spare —
  // sized up from the Taanis-week numbers rather than as a delta off them, so
  // that case is untouched. The 3-row case stays at its original size: it
  // already fills the card at the old sizing (verified against the week of
  // Sept 27, back to the normal 3-Mincha cadence) and bumping it overflows
  // into the footer.
  const size = compact ? (total <= 2 ? 118 : total === 3 ? 106 : 82) : total <= 2 ? 150 : total === 3 ? 132 : 88;
  const gap = compact ? (total >= 4 ? 4 : 10) - 2 : total <= 2 ? 16 : total >= 4 ? 4 : 10;
  const bodyTop = compact ? (total >= 4 ? 12 : 24) - 6 : total <= 2 ? 30 : total >= 4 ? 12 : 24;
  return groups
    .map(
      (g, i) => `
      ${daySpecCaption(g.daySpec, { first: i === 0, compact })}
      <div style="display:flex;flex-direction:column;gap:${gap}px;margin-top:${bodyTop}px">${g.times
        .map((t, ti) => {
          const big = `<div style="font-family:'Oswald',sans-serif;font-size:${size}px;line-height:1.06;font-weight:500;color:#1a1a1a">${t}</div>`;
          // The second Mincha is downstairs when it starts before 6:00 pm.
          const isDown = !UPSTAIRS_ALL_WEEK && ((service === "Mincha" && g.times.length === 2 && ti === 1 && t < "18:00") || (service === "Maariv" && ti === 0 && t < "18:00"));
          if (!isDown) return big;
          // Words instead of the icon: "DOWN / STAIRS" on two lines, cap height about the icon's old height.
          return `<div style="display:flex;align-items:center;gap:18px">${big}<div style="${DAYSPEC_CAP};font-size:${Math.round(size * 0.255)}px;line-height:1.05;letter-spacing:.08em;text-wrap:nowrap">Down<br>Stairs</div></div>`;
        })
        .join("")}</div>`,
    )
    .join("");
}

/**
 * The Shacharis card's Selichos treatment (see #067; days moved to match
 * Mincha/Maariv's caption position, see #069): the day-range caption sits
 * directly under the card header, in the same spot and style Mincha/Maariv
 * use for theirs — and it names *Shacharis'* own days, never the Selichos
 * rows' (see #072: they diverge whenever a Yom Tov drops a weekday Shacharis
 * or Selichos runs on only some of the week's mornings, and the card used to
 * caption itself with the Selichos days, hiding when Shacharis actually
 * meets). Under it, a "Selichos" label sits over a gold column of Selichos
 * times (from the site's own Selichos rows — never computed here) paired
 * positionally with each Shacharis time; when the Selichos days differ from
 * Shacharis', that label carries its own days too ("Selichos · Erev Yom
 * Kippur (Sun)") so the pairing can't be read as "every Shacharis day".
 * A second daySpec group among the Selichos rows — Erev Rosh Hashana, Erev
 * Yom Kippur — gets its own "Selichos · " captioned line below a gold rule,
 * using its real daySpec text, never hardcoded.
 * Returns "" when there are no Selichos rows, in which case card() renders
 * the Shacharis card normally (defaultBody, unchanged).
 */
function selichosBlock(shacharisTimes, shacharisDaySpec, selichosRows, compact) {
  if (selichosRows.length === 0) return "";
  const [main, ...rest] = groupByDaySpec(selichosRows);
  // Only say the days twice when they actually differ — on an ordinary
  // in-season week ("Mon – Fri" both) the plain "Selichos" label is enough.
  const sameDays = main.daySpec === shacharisDaySpec;

  const pairs = main.times
    .map(
      (t, i) => `
          <div style="font-family:'Oswald',sans-serif;font-size:66px;line-height:1.06;font-weight:500;color:#a47915;border-right:3px solid #dfb030;padding-right:26px">${t}</div>
          <div style="font-family:'Oswald',sans-serif;font-size:100px;line-height:1.06;font-weight:500;color:#1a1a1a">${shacharisTimes[i] ?? ""}</div>`,
    )
    .join("");

  const extra = rest
    .map(
      (g) => `
        <div style="margin-top:18px;padding-top:14px;border-top:3px solid #dfb030">
          <div style="${GOLD_CAP}">Selichos · ${g.daySpec}</div>
          <div style="font-family:'Oswald',sans-serif;font-size:58px;line-height:1.06;font-weight:500;color:#a47915;margin-top:8px">${g.times.join(" | ")}</div>
        </div>`,
    )
    .join("");

  // The qualified label spans both columns (and drops to GOLD_CAP's smaller
  // size) so a long daySpec can't widen the gold time column and squeeze the
  // Shacharis times beside it; it still starts at the same x as "Selichos".
  const label = sameDays
    ? `<div style="${DAYSPEC_CAP};grid-column:1">Selichos</div>
        <div style="grid-column:2"></div>`
    : `<div style="${GOLD_CAP};grid-column:1 / -1">Selichos · ${main.daySpec}</div>`;

  return `
      ${daySpecCaption(shacharisDaySpec, { first: true, compact })}
      <div style="display:grid;grid-template-columns:auto 1fr;column-gap:26px;row-gap:8px;align-items:baseline;margin-top:${compact ? 8 : 12}px">
        ${label}${pairs}
      </div>${extra}`;
}


const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
/** "Rosh Chodesh (Sun & Mon)" → "Sun & Mon"; null for any other spec. */
const rcDaysOf = (spec) => /^Rosh Chodesh \((.+)\)$/.exec(spec)?.[1] ?? null;
/** The Sun–Fri days left once Rosh Chodesh's days are taken out, as a label. */
function otherDays(rc) {
  const gone = rc.split(" & ");
  const rest = WEEK.filter((d) => !gone.includes(d));
  if (rest.length <= 1) return rest[0] ?? "";
  // Runs of 3+ consecutive days collapse to a range; shorter runs list their days. Keeps the label to two lines at most.
  const parts = [];
  for (let i = 0; i < rest.length; ) {
    let j = i;
    while (j + 1 < rest.length && WEEK.indexOf(rest[j + 1]) === WEEK.indexOf(rest[j]) + 1) j++;
    if (j - i >= 2) parts.push(`${rest[i]}\u00A0–\u00A0${rest[j]}`);
    else for (let k = i; k <= j; k++) parts.push(rest[k]);
    i = j + 1;
  }
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} &\u00A0${parts[parts.length - 1]}`;
}

/**
 * The Shacharis card on a week with Rosh Chodesh. Rosh Chodesh changes only the
 * later minyan, on its own days, so it gets its own labelled row instead of a
 * second "Sun – Fri" row that overlaps the first. It leads when it opens the
 * week (Sun/Mon) and follows the regular days otherwise. Returns "" when the
 * week has no Rosh Chodesh row.
 */
function rcBlock(shacharisRows, compact) {
  const groups = groupByDaySpec(shacharisRows);
  const rcg = groups.find((g) => rcDaysOf(g.daySpec));
  if (!rcg) return "";
  const reg = groups.find((g) => g !== rcg);
  const rc = rcDaysOf(rcg.daySpec);
  const regLabel = otherDays(rc);
  const size = compact ? 80 : 104;
  const times = (ts) =>
    `<div style="display:flex;gap:28px;margin-top:6px">${ts
      .map((t) => `<div style="font-family:'Oswald',sans-serif;font-size:${size}px;line-height:1.06;font-weight:500;color:#1a1a1a">${t}</div>`)
      .join("")}</div>`;
  const rcRow = `<div style="${DAYSPEC_CAP}">${rc}</div><div style="${DAYSPEC_CAP};color:#102a56;letter-spacing:0.06em;margin-top:2px">Rosh Chodesh</div>${times(rcg.times)}`;
  const regRow = regLabel && reg ? `<div style="${DAYSPEC_CAP}">${regLabel}</div>${times(reg.times)}` : "";
  const first = ["Sun", "Mon"].includes(rc.split(" & ")[0]);
  return `<div style="margin-top:${compact ? 10 : 16}px">${first ? rcRow : regRow}</div><div style="margin-top:${compact ? 14 : 22}px">${first ? regRow : rcRow}</div>`;
}

/**
 * @param {string} service
 * @param {Array} rows
 * @param {object} [opts]
 * @param {string} [opts.overrideBody] Replaces the default groupByDaySpec rendering
 *   (the Selichos+Shacharis paired grid) when non-empty.
 * @param {boolean} [opts.compact] See defaultBody — also tightens the card's own padding.
 */
function card(service, rows, { overrideBody = "", compact = false } = {}) {
  const body = overrideBody || defaultBody(rows, compact, service);
  const padding = compact ? "22px 26px 18px" : "26px 34px 22px";
  // Bigger header on a no-Taanis week, to match defaultBody's bigger times
  // for the same reason — the card has the headroom to spare.
  const headerSize = compact ? 76 : 90;
  return `
    <div style="background:#f7f5f0;border-top:6px solid #102a56;box-sizing:border-box;padding:${padding};display:flex;flex-direction:column">
      <div style="font-family:'Oswald',sans-serif;font-size:${headerSize}px;line-height:1;font-weight:500;color:#102a56">${service}</div>
      ${body}
    </div>`;
}

// A pale tint of the flier's gold (#dfb030), light enough that the dark
// time text stays legible and the box doesn't fight the cream cards for
// attention — just a soft wash marking it "special", not a bold fill.
const TAANIS_TINT = "#faf1d9";
// Time text uses the exact same style as every other time on the flier
// (defaultBody's dark #1a1a1a Oswald) so the fast column doesn't read as a
// different design language — only the background marks it as different.
const TIME_STYLE = "font-family:'Oswald',sans-serif;font-weight:500;color:#1a1a1a;line-height:1.06";

/**
 * The fast-day column — a 4th card to the right of Shacharis/Mincha/Maariv,
 * shown only on weeks touching a fast (see design-log #069 addendum;
 * supersedes the earlier per-card banner design). A pale gold tint marks it
 * as a "special day" panel, but its captions reuse `GOLD_CAP` (the same gold
 * caption style as "SUN – THU" elsewhere) and its times reuse the exact dark
 * Oswald style every other time on the flier uses — so it reads as part of
 * the same design, not a different one. Lists the fast's own day+date, its
 * name, and Start/End of Fast — only the halves whose own day falls in
 * *this* week (a split Tisha B'Av shows just "Start" on one week's flyer,
 * just "End" on the other's; see #068). Returns "" with nothing to show, in
 * which case buildFlierHtml renders the ordinary 3-column grid.
 */
function taanisColumn(taanisRows) {
  if (taanisRows.length === 0) return "";
  const entries = taanisRows
    .map((f) => {
      const edges = [
        f.startInWeek && { label: "Start of Fast", time: to24(f.startTime), day: f.startDateLabel },
        // Fast-day Mincha and Maariv (#082) sit between start and end; same day as the end.
        f.endInWeek && f.minchaTime && { davening: true, mincha: to24(f.minchaTime), maariv: to24(f.maarivTime), mainHall: f.mainHall, day: f.endDateLabel },
        f.endInWeek && { label: "End of Fast", time: to24(f.endTime), day: f.endDateLabel },
      ].filter(Boolean);
      const sameDay = edges.length >= 2 && edges.every((e) => e.day === edges[0].day);
      return `
      <div>
        ${sameDay ? `<div style="${DAYSPEC_CAP};font-size:27px;letter-spacing:0.1em;white-space:nowrap">${edges[0].day}</div>` : ""}
        <div style="font-family:'Oswald',sans-serif;font-size:50px;line-height:1.05;font-weight:500;color:#102a56;margin-top:${sameDay ? 4 : 0}px">${f.name}</div>
        ${edges
          .map((e) =>
            e.davening
              ? `
          <div style="margin-top:16px;padding-top:14px;border-top:3px solid #dfb030;display:flex;gap:28px">
            ${[["Mincha", e.mincha], ["Maariv", e.maariv]]
              .map(
                ([lab, t]) => `
            <div>
              <div style="${GOLD_CAP}">${lab}</div>
              <div style="${TIME_STYLE};font-size:58px;margin-top:4px">${t}</div>
              ${!e.mainHall && t < "18:00" ? `<div style="${GOLD_CAP};font-size:19px;letter-spacing:0.08em;margin-top:2px">Down Stairs</div>` : ""}
            </div>`,
              )
              .join("")}
          </div>`
              : `
          <div style="margin-top:16px;padding-top:14px;border-top:3px solid #dfb030">
            ${sameDay ? "" : `<div style="${DAYSPEC_CAP};font-size:27px;letter-spacing:0.1em;white-space:nowrap">${e.day}</div>`}
            <div style="${GOLD_CAP};margin-top:${sameDay ? 0 : 4}px">${e.label}</div>
            <div style="${TIME_STYLE};font-size:72px;margin-top:4px">${e.time}</div>
          </div>`,
          )
          .join("")}
      </div>`;
    })
    .join('<div style="height:3px;background:#dfb030;margin:22px 0"></div>');
  return `
    <div style="background:${TAANIS_TINT};border-top:6px solid #102a56;box-sizing:border-box;padding:22px 26px 18px;display:flex;flex-direction:column">
      <!-- This column has no "Shacharis"-style header, but its date line
           must still land level with the day-range caption in the other
           three cards. 84px = card()'s 76px header line (line-height:1) +
           daySpecCaption()'s 8px compact top margin — keep in sync by hand
           if either of those changes. -->
      <div style="height:84px"></div>
      ${entries}
    </div>`;
}

/**
 * @param {object} o
 * @param {string} o.weekOf     e.g. "September 13"
 * @param {Array}  o.rows       ComputedDaveningRow[] from getComputedWeekdaySchedule
 * @param {Array}  [o.taanis]   ComputedTaanisRow[] from the same getComputedWeekdaySchedule call
 * @param {string} o.photoUrl   file:// or data: URL for the beis medrash photo
 * @param {string} o.logoUrl    file:// or data: URL for logo-vertical-light.png
 * @param {string} o.qrUrl      file:// or data: URL for the QR png
 * @param {string} o.oswald500Url  file:// or data: URL for Oswald-500.woff2
 * @param {string} o.onest400Url   file:// or data: URL for Onest-400.woff2
 * @param {string} o.onest600Url   file:// or data: URL for Onest-600.woff2
 */
export function buildFlierHtml({
  weekOf,
  rows,
  taanis = [],
  chanukah = false,
  photoUrl,
  logoUrl,
  qrUrl,
  oswald500Url,
  onest400Url,
  onest600Url,
}) {
  const selichosRows = rows.filter((r) => r.service === "Selichos");
  const hasTaanis = taanis.length > 0;
  // Selichos' paired gold/dark grid makes the Shacharis card the tightest of
  // the three on a fast week — give it more of the row and take it from
  // Mincha/Maariv (their own content doesn't need the extra room) rather
  // than the Taanis column.
  const hasSelichosAndTaanis = hasTaanis && selichosRows.length > 0;
  UPSTAIRS_ALL_WEEK = chanukah;
  DAYSPEC_CAP = selichosRows.length === 0 && !hasTaanis ? DAYSPEC_CAP_ROOMY : DAYSPEC_CAP_BUSY;
  const cards = SERVICES.map((s) => {
    const mine = rows.filter((r) => r.service === s);
    if (s === "Shacharis") {
      return card(s, mine, {
        overrideBody:
          selichosBlock(
            mine.map((r) => to24(r.time)),
            mine[0]?.daySpec ?? "",
            selichosRows,
            hasTaanis,
          ) || rcBlock(mine, hasTaanis),
        compact: hasTaanis,
      });
    }
    return card(s, mine, { compact: hasTaanis });
  }).join("") + taanisColumn(taanis);
  const gridTemplateColumns = hasSelichosAndTaanis
    ? "1.3fr 0.85fr 0.85fr 1fr"
    : `repeat(${hasTaanis ? 4 : 3},minmax(0,1fr))`;
  const gridGap = hasTaanis ? 24 : 32;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
html,body{margin:0;padding:0}
@font-face{font-family:'Oswald';font-style:normal;font-weight:500;src:url('${oswald500Url}') format('woff2')}
@font-face{font-family:'Onest';font-style:normal;font-weight:400;src:url('${onest400Url}') format('woff2')}
@font-face{font-family:'Onest';font-style:normal;font-weight:600;src:url('${onest600Url}') format('woff2')}
</style>
</head>
<body>
<div style="width:1920px;height:1080px;box-sizing:border-box;padding:18px 20px;background:#ffffff;font-family:'Onest',system-ui,sans-serif;color:#1a1a1a;display:flex;flex-direction:column;gap:20px;overflow:hidden">

  <header style="position:relative;height:210px;overflow:hidden;background:#091c41;flex:none">
    <img src="${photoUrl}" alt="" style="position:absolute;top:-228px;left:100px;width:1938px;height:auto;display:block" />
    <div style="position:absolute;inset:0;background:linear-gradient(100deg,rgba(9,28,65,0.95) 0%,rgba(9,28,65,0.9) 30%,rgba(9,28,65,0.6) 45%,rgba(9,28,65,0.18) 58%,rgba(9,28,65,0.42) 70%,rgba(9,28,65,0.82) 82%,rgba(9,28,65,0.94) 100%)"></div>
    <div style="position:relative;height:100%;box-sizing:border-box;padding:22px 44px;display:flex;align-items:center;justify-content:space-between;gap:40px">
      <div>
        <div style="font-family:'Oswald',sans-serif;font-size:100px;line-height:0.98;font-weight:500;color:#ffffff;letter-spacing:0.01em">Daven with Us</div>
        <div style="display:block;height:4px;width:88px;background:#dfb030;margin:18px 0 15px"></div>
        <div style="font-family:'Onest',sans-serif;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;font-size:31px;color:#f6d66b">Week of ${weekOf}</div>
      </div>
      <img src="${logoUrl}" alt="RCK — Ra'anana Community Kollel" style="height:156px;width:auto;display:block;flex:none" />
    </div>
  </header>

  <div style="flex:1;display:grid;grid-template-columns:${gridTemplateColumns};gap:${gridGap}px;min-height:0">${cards}</div>

  <footer style="flex:none;border-top:3px solid #102a56;padding-top:10px;display:flex;align-items:center;justify-content:space-between;gap:40px">
    <div style="display:flex;flex-direction:column;gap:6px">
      <div style="font-family:'Oswald',sans-serif;font-size:32px;font-weight:500;color:#102a56;line-height:1.1">Times update weekly at rckollel.com/daven</div>
      <div style="font-size:19px;color:#3e4d6b">Ahuza St 198, Ra'anana | 058-794-5168 | rckollel@gmail.com</div>
    </div>
    <div style="display:flex;align-items:center;gap:22px;flex:none">
      <div style="text-align:right;font-family:'Oswald',sans-serif;font-size:32px;line-height:1.15;font-weight:500;color:#102a56">Visit our Website:</div>
      <img src="${qrUrl}" alt="QR code to rckollel.com" style="width:96px;height:96px;display:block" />
    </div>
  </footer>

</div>
</body>
</html>`;
}
