// Regenerates docs/storyboard.md from src/data.ts and the cue list in
// src/Walkthrough.tsx so every frame, second and caption in the storyboard
// matches the timeline. Usage: node scripts/build_storyboard.mjs

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FPS, SEC, SECTIONS, TOTAL_FRAMES } from '../src/data.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'docs', 'storyboard.md');
mkdirSync(dirname(out), { recursive: true });

const scene = (id) => SEC[id].from;
const cap = (id, i) => SEC[id].captions[i].from;
const endOf = (id) => SEC[id].from + SEC[id].dur;
const fmtTime = (frame) => {
  const s = frame / FPS;
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${r.toFixed(2).padStart(5, '0')}`;
};
const range = (id, captionIndex) => {
  const from = captionIndex === 0 ? scene(id) : cap(id, captionIndex);
  const to = captionIndex + 1 >= SEC[id].captions.length ? endOf(id) : cap(id, captionIndex + 1);
  return `${from} to ${to}`;
};
const span = (id, first, lastPlusOne) =>
  `${cap(id, first)} to ${lastPlusOne >= SEC[id].captions.length ? endOf(id) : cap(id, lastPlusOne)}`;

/* Cue registry mirroring src/Walkthrough.tsx (at = absolute frame). */
const SFX_GAIN = 0.6;
const cues = [];
const add = (at, file, volume, label) => cues.push({ at, file, volume, label });
const soft = (at, v, l) => add(at, 'transition-soft.mp3', v, l);
const swoosh = (at, v, l) => add(at, 'swoosh-quick.mp3', v, l);
const whoosh = (at, v, l) => add(at, 'whoosh-big.mp3', v, l);
const pop = (at, v, l) => add(at, 'pop.mp3', v, l);
const click = (at, v, l) => add(at, 'click-camera.mp3', v, l);
const relToScene = (id, i) => SEC[id].captions[i].from - SEC[id].from + scene(id);

soft(34, 0.3, 'Opening title settles');
swoosh(cap('opening', 1) + 8, 0.26, 'Opening questions arrive');
whoosh(cap('opening', 2), 0.3, 'Opening brief, stats and findings enter');
soft(scene('quality'), 0.3, 'Data quality scene in');
click(cap('quality', 1) + 170, 0.3, 'Row-count cards land on the match');
pop(cap('quality', 2) + 120, 0.28, '"Already truncated on disk" stamp');
swoosh(cap('quality', 3), 0.25, 'Coverage timeline enters');
swoosh(cap('quality', 6), 0.25, 'Data dictionary check enters');
soft(scene('method'), 0.3, 'Method scene in');
pop(cap('method', 2), 0.24, 'Duplicate refunds file excluded');
pop(relToScene('method', 1), 0.24, 'Direct/unknown bar appears');
whoosh(cap('method', 3), 0.26, 'Eight questions and revenue definitions');
swoosh(scene('q12'), 0.28, 'Q1 and Q2 scene in');
pop(cap('q12', 2) + 18, 0.2, '+173.52% growth card lands');
whoosh(cap('q12', 4), 0.28, 'Switch to Figure 02');
soft(scene('q3'), 0.3, 'Q3 scene in');
whoosh(cap('q3', 3), 0.28, 'Demo panels slide in');
add(cap('q3', 3) + 8, 'keyboard.mp3', 0.3, 'Typing loop starts (14 lines, one per 10 frames)');
click(cap('q3', 3) + 176, 0.44, 'Result table appears');
pop(cap('q3', 3) + 210, 0.22, 'Privacy strip lands');
swoosh(scene('q456'), 0.28, 'Q4, Q5 and Q6 scene in');
soft(cap('q456', 3), 0.26, 'Device phase');
swoosh(cap('q456', 5), 0.26, 'Conversion phase');
soft(scene('q78'), 0.3, 'Q7 and Q8 scene in');
whoosh(cap('q78', 4), 0.26, 'Returning sessions enter');
pop(cap('q78', 4) + 40, 0.24, 'Repeat-order caution card');
swoosh(scene('stats'), 0.28, 'Statistical checks scene in');
pop(cap('stats', 2), 0.24, 'Correlation focus panel');
swoosh(cap('stats', 4), 0.23, 'Mann-Whitney focus panel');
pop(cap('stats', 7), 0.21, 'Product-rho focus panel');
soft(scene('recs'), 0.28, 'Recommendations scene in');
swoosh(cap('recs', 1), 0.26, 'Recommendation 01 card');
pop(cap('recs', 2), 0.24, 'Recommendation 02 card');
swoosh(cap('recs', 3), 0.23, 'Recommendation 03 card');
pop(cap('recs', 4), 0.22, 'Recommendation 04 card');
swoosh(cap('recs', 5), 0.21, 'Recommendation 05 card');
pop(cap('recs', 6), 0.2, 'Recommendation 06 card');
soft(scene('close'), 0.28, 'Limitations scene in');
swoosh(scene('close') + 12, 0.22, 'Limitation tiles appear');
pop(cap('close', 1) + 6, 0.24, 'Two caution notes appear');
swoosh(cap('close', 2), 0.26, 'Reproducibility panels');
click(cap('close', 2) + 18, 0.26, '170 / 170 lands');
pop(cap('close', 2) + 42, 0.2, 'Check list items');
add(Math.max(0, cap('close', 3) - 50), 'riser-cine.mp3', 0.3, 'Riser into the sign-off (60 frames)');
add(cap('close', 3) + 8, 'impact-cine.mp3', 0.42, 'Sign-off "Thank you." impact (80 frames)');
add(cap('close', 3) + 28, 'sparkle.mp3', 0.22, 'Name and date settle (55 frames)');
cues.sort((a, b) => a.at - b.at);

const captionsTable = (id) => {
  const s = SEC[id];
  const rows = s.captions.map(
    (c, i) => `| ${c.from} to ${c.to} | ${c.text} |`,
  );
  return [`| Frame | Caption |`, `|---|---|`, ...rows].join('\n');
};

const md = `# Storyboard

Frame numbers are absolute at 30 fps; total ${TOTAL_FRAMES} frames (450 s). Generated from \`src/data.ts\` and the audio cue registry in \`src/Walkthrough.tsx\` by \`scripts/build_storyboard.mjs\`; if timings change, rerun that script.

**Speech and pacing.** The on-screen captions carry the full script from \`docs/video_script.md\` verbatim (63 captions, 1,046 written words). Caption windows are proportional to measured speech durations so the voice-over never has to be clipped. Each section keeps its share of the 7:30: caption timings inside a section come from the speech measurements, and the narration rate for the section is chosen to fit that section's budget.

| # | Section | Start | End | Frames | Captions |
|---|---|---|---|---|---|
${SECTIONS.map((s) => `| ${String(s.order + 1).padStart(2, '0')} | ${s.label} | ${fmtTime(s.from)} | ${fmtTime(s.from + s.dur)} | ${s.from} to ${s.from + s.dur} | ${s.captions.length} |`).join('\n')}

## 01. Opening, frames 0 to 840

| Phase | Frames | Visual |
|---|---|---|
| Title | ${range('opening', 0)} | Branded title card: kicker "AnalystLab Africa, Week 2, Track 2", "Maven Fuzzy Factory", amber rule, "E-commerce Performance and Customer Behaviour", author Nathan Okello, 19 December 2026, "6 findings". |
| Questions | ${range('opening', 1)} | Four pills arrive under the title: website performance, customer behaviour, marketing sources, refunds. |
| Brief | ${range('opening', 2)} | Title fades; left column holds four scale cards (472,871 sessions, 32,313 orders, 1,731 refunds, $1,938,509.75 gross revenue) and the no-rows-dropped footnote; right panel lists the six practical findings (mobile gap, thin repeat buying, product concentration, Socialbook, growth, daypart). |

${captionsTable('opening')}

## 02. Data quality, frames 840 to 2370

| Phase | Frames | Visual |
|---|---|---|
| A. Row counts | ${range('quality', 0)} | Spreadsheet ceiling 1,048,575 data rows against the pandas count; coral stamp "Already truncated on disk". |
| B. Coverage | ${span('quality', 3, 6)} | Stacked bar of 472,871 sessions: 421,956 covered (89.23%) against 50,915 without coverage (10.77%); timeline from 19 Mar 2012 to 19 Mar 2015 with pageviews stopping at 16 Jan 2015; right rail 2.71 vs 2.44 pageviews per session on covered sessions. |
| C. Data dictionary | ${span('quality', 6, 9)} | "No data dictionary was supplied"; three assumption rows (file and column names, dollar units, cross-table check on all 32,313 orders) with an amber ASSUMPTION stamp. |

${captionsTable('quality')}

## 03. Preparation and method, frames 2370 to 3270

| Phase | Frames | Visual |
|---|---|---|
| Pipeline | ${range('method', 0)} | Kicker strip and five step cards: 01 Raw files, 02 Parse and cast, 03 Label gaps, 04 Duplicate check ("Byte-identical copy excluded"), 05 Answer the brief. |
| Left panel | ${span('method', 1, 3)} | "No rows were dropped" with the 472,871 sessions retained chip; 17.6% without a marketing source (83,328 sessions, 17.6% direct/unknown) against 82.4% with a source. |
| Right panel | ${span('method', 3, 4)} | Eight question chips, gross revenue $1,938,509.75 before refunds and net revenue $1,853,171.06 after refunds, plus the note that the second refunds file is byte-identical and excluded. |

${captionsTable('method')}

## 04. Q1 revenue trend and Q2 products, frames 3270 to 4920

| Phase | Frames | Visual |
|---|---|---|
| Q1, Figure 01 | ${span('q12', 0, 4)} | Figure 01 with cards: $144,823.02 strongest full month (Dec 2014, 2,314 orders), partial first and last months marked; 2013 to 2014 revenue +173.52% ($393,247.87 to $1,075,612.19), orders +126.40%, sessions +106.97%, average order value $52.81 to $63.80. |
| Q2, Figure 02 | ${span('q12', 4, 6)} | Figure 02 with cards: Original Mr. Fuzzy $1,211,057.74 (62.47% of revenue, 60.53% of units) from 24,226 units; "Efficient, and a risk". |

${captionsTable('q12')}

## 05. Q3 buying patterns and order-1 demo, frames 4920 to 6270

| Phase | Frames | Visual |
|---|---|---|
| Q3, Figure 09 | ${span('q3', 0, 3)} | Figure 09 with cards: $59.99 mean against $49.99 median; 1.24 items per order, 23.87% multi-item orders averaging $89.25 against $50.82; Friday 11:00 busiest with 429 orders, weekends 15.00%. |
| Order-1 demo | ${span('q3', 3, 6)} | Left: navy notebook cell typing its 14 lines (one line every 10 frames); reads only orders, order_items and products. Right: "Query output" panel. At local frame 176 the joined result replaces the placeholder: order_id 1, created_at_order 2012-03-19 10:42:00, product_name The Original Mr. Fuzzy, items_purchased 1, price_usd_order $49.99, with join path and the privacy strip (no user_id or website_session_id shown). |

${captionsTable('q3')}

## 06. Q4 channels, Q5 device, Q6 conversion, frames 6270 to 7890

| Phase | Frames | Visual |
|---|---|---|
| Q4, Figure 03 | ${span('q456', 0, 3)} | Channels: Gsearch 66.83% of sessions, 6.75% conversion, $4.04 per session; Bsearch 13.29% of sessions, 7.19% conversion, $4.28 per session; Socialbook 2.26% of sessions, 3.21% conversion, $2.08 per session. |
| Q5, Figure 04 | ${span('q456', 3, 5)} | Device: mobile 30.84% of sessions (145,844 of 472,871), conversion 3.09% against 8.50% desktop (gap 5.41 points), revenue per session $1.87 against $5.09. |
| Q6, Figure 05 | ${span('q456', 5, 7)} | Conversion: overall 6.83% (32,313 ordering sessions / 472,871 sessions); partial months 3.19% first and 8.31% last; "Mind the edges". |

${captionsTable('q456')}

## 07. Q7 refunds and Q8 new vs returning, frames 7890 to 9540

| Phase | Frames | Visual |
|---|---|---|
| Q7, Figure 06 | ${span('q78', 0, 4)} | Refunds: $85,338.69 across 1,731 refunds; 4.32% of items sold and 4.40% of gross revenue; Original Mr. Fuzzy 72.46% of refund value; Birthday Sugar Panda highest rate 6.04%, Hudson River Mini bear lowest 1.28%; amber caveat on different launch dates. |
| Q8, Figure 08 | ${span('q78', 4, 8)} | New vs returning: returning 16.61% (78,553 of 472,871); conversion 7.83% against 6.64%; pageviews per session 2.71 against 2.44; revenue per session $4.74 against $3.97 (19.30% more); coral caution 1.91% later orders (617 of 32,313) by customer ID. |

${captionsTable('q78')}

## 08. Statistical checks, frames 9540 to 11280

Four-check table on the left, highlight moving down the rows; navy focus panel on the right swapping at captions 2, 4 and 7.

| Check | Frames | Focus panel |
|---|---|---|
| 01 Distribution | ${span('stats', 0, 2)} | Right-skewed measures: skewness 5.28 for daily sessions (mean 431, median 338); tiles 1.34, 1.23, 5.28, 1.20. |
| 02 Sessions vs orders per day | ${span('stats', 2, 4)} | Spearman 0.953, Pearson 0.956, 1,096 days, p below 0.001; strong association, not causation because both trend upward. |
| 03 Revenue, 2013 vs 2014 | ${span('stats', 4, 7)} | Mann-Whitney U 10,063.5, p below 0.001, rank-biserial -0.849, 365 + 365 days, median daily revenue $1,009.80 vs $2,855.39; test does not adjust for trend, seasonality or launches. |
| 04 Units sold vs refund rate | ${span('stats', 7, 9)} | Spearman rho -0.200, p = 0.80, n = 4 products; no reliable monotonic pattern. |

${captionsTable('stats')}

## 09. Recommendations, frames 11280 to 12780

Left navy index rail lists the six short titles and highlights the active one; right card shows kicker, subject chip, title, evidence, action and how to judge success.

| Card | Frames |
|---|---|
| Intro | ${range('recs', 0)} |
${SEC.recs.captions.slice(1).map((c, i) => `| Recommendation 0${i + 1}: ${c.text.split('.')[0].replace(/^(One|Two|Three|Four|Five|Six): /, '')} | ${c.from} to ${c.to} |`).join('\n')}

${captionsTable('recs')}

## 10. Limitations and close, frames 12780 to 13500

| Phase | Frames | Visual |
|---|---|---|
| Limits | ${span('close', 0, 2)} | Six limitation tiles appear; at ${cap('close', 1) + 6} two notes slide in: "Not a profit analysis" and "Associations only". |
| Reproducibility | ${span('close', 2, 3)} | Left: notebook runs top to bottom (21 code cells, 10 figures, 0 errors). Right: validation script, 170 / 170 checks pass. |
| Sign-off | ${span('close', 3, 4)} | "AnalystLab Africa, Week 2, Track 2", "Thank you.", amber rule, "Nathan Okello", project title and "19 December 2026". Name appears from local frame 26, metadata from local frame 38, holds to the final frame. |

${captionsTable('close')}

## Sound cue table

All ${cues.length} cues are subtle UI foley; there is no background music. The foley is mixed at ${SFX_GAIN}x its registered volume under the voice-over. Voice clips start at each caption's first frame (see the caption tables above) at volume 1.0.

| Frame | Second | File | Volume (effective) | Action |
|---:|---:|---|---:|---|
${cues.map((c) => `| ${c.at} | ${(c.at / FPS).toFixed(2)} | ${c.file} | ${c.volume} (${(c.volume * SFX_GAIN).toFixed(3)}) | ${c.label} |`).join('\n')}

Narration clips live in \`public/audio/narration/\` (one \`s<section>_<index>.mp3\` per caption) and are generated by \`scripts/generate_narration.py\`. Licensing status for the template foley files is in \`../public/audio/ATTRIBUTION.md\`.
`;

writeFileSync(out, md, 'utf8');
console.log(`Wrote ${out} (${cues.length} cues)`);
