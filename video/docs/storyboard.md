# Storyboard

Frame numbers are absolute at 30 fps; total 13500 frames (450 s). Generated from `src/data.ts` and the audio cue registry in `src/Walkthrough.tsx` by `scripts/build_storyboard.mjs`; if timings change, rerun that script.

**Speech and pacing.** The on-screen captions carry the full script from `docs/video_script.md` verbatim (63 captions, 1,046 written words). Caption windows are proportional to measured speech durations so the voice-over never has to be clipped. Each section keeps its share of the 7:30: caption timings inside a section come from the speech measurements, and the narration rate for the section is chosen to fit that section's budget.

| # | Section | Start | End | Frames | Captions |
|---|---|---|---|---|---|
| 01 | Opening | 0:00.00 | 0:28.00 | 0 to 840 | 3 |
| 02 | Data quality | 0:28.00 | 1:19.00 | 840 to 2370 | 9 |
| 03 | Preparation & method | 1:19.00 | 1:49.00 | 2370 to 3270 | 4 |
| 04 | Q1 Revenue trend · Q2 Products | 1:49.00 | 2:44.00 | 3270 to 4920 | 6 |
| 05 | Q3 Buying patterns & demo order | 2:44.00 | 3:29.00 | 4920 to 6270 | 6 |
| 06 | Q4 Channels · Q5 Device · Q6 Conversion | 3:29.00 | 4:23.00 | 6270 to 7890 | 7 |
| 07 | Q7 Refunds · Q8 New vs returning | 4:23.00 | 5:18.00 | 7890 to 9540 | 8 |
| 08 | Statistical checks | 5:18.00 | 6:16.00 | 9540 to 11280 | 9 |
| 09 | Recommendations | 6:16.00 | 7:06.00 | 11280 to 12780 | 7 |
| 10 | Limitations & close | 7:06.00 | 7:30.00 | 12780 to 13500 | 4 |

## 01. Opening, frames 0 to 840

| Phase | Frames | Visual |
|---|---|---|
| Title | 0 to 214 | Branded title card: kicker "AnalystLab Africa, Week 2, Track 2", "Maven Fuzzy Factory", amber rule, "E-commerce Performance and Customer Behaviour", author Nathan Okello, 19 December 2026, "6 findings". |
| Questions | 214 to 384 | Four pills arrive under the title: website performance, customer behaviour, marketing sources, refunds. |
| Brief | 384 to 840 | Title fades; left column holds four scale cards (472,871 sessions, 32,313 orders, 1,731 refunds, $1,938,509.75 gross revenue) and the no-rows-dropped footnote; right panel lists the six practical findings (mobile gap, thin repeat buying, product concentration, Socialbook, growth, daypart). |

| Frame | Caption |
|---|---|
| 0 to 214 | Hello. I am Nathan Okello, and this is my AnalystLab Africa Week 2 Track 2 project on Maven Fuzzy Factory. |
| 214 to 384 | The company wants to understand website performance, customer behaviour, marketing sources and refunds. |
| 384 to 840 | I analysed six supplied tables in Python, covering 472,871 sessions, 32,313 orders and 1,731 refunds. This recording follows my report and highlights six practical findings. |

## 02. Data quality, frames 840 to 2370

| Phase | Frames | Visual |
|---|---|---|
| A. Row counts | 840 to 916 | Spreadsheet ceiling 1,048,575 data rows against the pandas count; coral stamp "Already truncated on disk". |
| B. Coverage | 1385 to 1948 | Stacked bar of 472,871 sessions: 421,956 covered (89.23%) against 50,915 without coverage (10.77%); timeline from 19 Mar 2012 to 19 Mar 2015 with pageviews stopping at 16 Jan 2015; right rail 2.71 vs 2.44 pageviews per session on covered sessions. |
| C. Data dictionary | 1948 to 2370 | "No data dictionary was supplied"; three assumption rows (file and column names, dollar units, cross-table check on all 32,313 orders) with an amber ASSUMPTION stamp. |

| Frame | Caption |
|---|---|
| 840 to 916 | First, can the files be trusted? |
| 916 to 1190 | The pageview file has exactly 1,048,575 data rows. That is the maximum a spreadsheet can hold with one header row. |
| 1190 to 1385 | pandas loaded the same count, so the file was not cut off during import. It was already cut off on disk. |
| 1385 to 1590 | Pageviews stop on 16 January 2015, while sessions and orders continue to 19 March 2015. |
| 1590 to 1730 | That leaves 50,915 sessions without pageview coverage. |
| 1730 to 1948 | I kept them in session analysis and limited pageviews per session to the 421,956 covered sessions. |
| 1948 to 2040 | The data dictionary was not in the supplied folder. |
| 2040 to 2295 | I documented field meanings from the file names, dollar units and cross-table checks. Order revenue equals the sum of item prices for every order. |
| 2295 to 2370 | That remains a documented assumption. |

## 03. Preparation and method, frames 2370 to 3270

| Phase | Frames | Visual |
|---|---|---|
| Pipeline | 2370 to 2662 | Kicker strip and five step cards: 01 Raw files, 02 Parse and cast, 03 Label gaps, 04 Duplicate check ("Byte-identical copy excluded"), 05 Answer the brief. |
| Left panel | 2662 to 3036 | "No rows were dropped" with the 472,871 sessions retained chip; 17.6% without a marketing source (83,328 sessions, 17.6% direct/unknown) against 82.4% with a source. |
| Right panel | 3036 to 3270 | Eight question chips, gross revenue $1,938,509.75 before refunds and net revenue $1,853,171.06 after refunds, plus the note that the second refunds file is byte-identical and excluded. |

| Frame | Caption |
|---|---|
| 2370 to 2662 | I did not edit the raw files. The cleaning code parses timestamps, casts identifiers and flags to integers, and labels missing marketing fields as direct/unknown. |
| 2662 to 2905 | No rows were dropped. About 17.6 percent of sessions have no marketing source, so that group stays visible rather than being guessed. |
| 2905 to 3036 | I excluded a second refunds file because it is byte-identical to the main one. |
| 3036 to 3270 | The analysis follows the eight questions in the brief. Revenue means gross order revenue before refunds; net revenue is shown separately. |

## 04. Q1 revenue trend and Q2 products, frames 3270 to 4920

| Phase | Frames | Visual |
|---|---|---|
| Q1, Figure 01 | 3270 to 4424 | Figure 01 with cards: $144,823.02 strongest full month (Dec 2014, 2,314 orders), partial first and last months marked; 2013 to 2014 revenue +173.52% ($393,247.87 to $1,075,612.19), orders +126.40%, sessions +106.97%, average order value $52.81 to $63.80. |
| Q2, Figure 02 | 4424 to 4920 | Figure 02 with cards: Original Mr. Fuzzy $1,211,057.74 (62.47% of revenue, 60.53% of units) from 24,226 units; "Efficient, and a risk". |

| Frame | Caption |
|---|---|
| 3270 to 3460 | Question one: revenue and orders trend upward from March 2012 to March 2015, with month-to-month dips. |
| 3460 to 3822 | December 2014 was the strongest full month at $144,823.02 from 2,314 orders. The first and last months are partial and are marked with a star. |
| 3822 to 4097 | From 2013 to 2014, revenue rose 173.52 percent to $1,075,612.19. |
| 4097 to 4424 | Orders rose 126.40 percent, sessions rose 106.97 percent, and average order value rose from $52.81 to $63.80. |
| 4424 to 4838 | Question two: that revenue is concentrated. Original Mr. Fuzzy generated $1,211,057.74, or 62.47 percent of revenue, from 24,226 units. |
| 4838 to 4920 | That is efficient, and it is also a risk. |

## 05. Q3 buying patterns and order-1 demo, frames 4920 to 6270

| Phase | Frames | Visual |
|---|---|---|
| Q3, Figure 09 | 4920 to 5783 | Figure 09 with cards: $59.99 mean against $49.99 median; 1.24 items per order, 23.87% multi-item orders averaging $89.25 against $50.82; Friday 11:00 busiest with 429 orders, weekends 15.00%. |
| Order-1 demo | 5783 to 6270 | Left: navy notebook cell typing its 14 lines (one line every 10 frames); reads only orders, order_items and products. Right: "Query output" panel. At local frame 176 the joined result replaces the placeholder: order_id 1, created_at_order 2012-03-19 10:42:00, product_name The Original Mr. Fuzzy, items_purchased 1, price_usd_order $49.99, with join path and the privacy strip (no user_id or website_session_id shown). |

| Frame | Caption |
|---|---|
| 4920 to 5187 | Question three: average order value is $59.99, but the median is $49.99, so larger orders pull the mean up. |
| 5187 to 5543 | Orders average 1.24 items. Multi-item orders are 23.87 percent of orders and average $89.25, against $50.82 for single-item orders. |
| 5543 to 5783 | Weekends produce 15.00 percent of orders. Friday at 11:00 is the busiest weekday-hour cell with 429 orders. |
| 5783 to 5875 | Here is one order to show how the tables join. |
| 5875 to 6043 | Orders join to order items through order ID, and items join to products through product ID. |
| 6043 to 6270 | I am showing only the order, timestamp, product, item count and revenue. User and session identifiers are left out. |

## 06. Q4 channels, Q5 device, Q6 conversion, frames 6270 to 7890

| Phase | Frames | Visual |
|---|---|---|
| Q4, Figure 03 | 6270 to 6916 | Channels: Gsearch 66.83% of sessions, 6.75% conversion, $4.04 per session; Bsearch 13.29% of sessions, 7.19% conversion, $4.28 per session; Socialbook 2.26% of sessions, 3.21% conversion, $2.08 per session. |
| Q5, Figure 04 | 6916 to 7388 | Device: mobile 30.84% of sessions (145,844 of 472,871), conversion 3.09% against 8.50% desktop (gap 5.41 points), revenue per session $1.87 against $5.09. |
| Q6, Figure 05 | 7388 to 7890 | Conversion: overall 6.83% (32,313 ordering sessions / 472,871 sessions); partial months 3.19% first and 8.31% last; "Mind the edges". |

| Frame | Caption |
|---|---|
| 6270 to 6467 | Question four: Gsearch brings 66.83 percent of sessions and converts at 6.75 percent. |
| 6467 to 6762 | Bsearch is smaller at 13.29 percent, but converts at 7.19 percent and produces $4.28 per session against $4.04 for Gsearch. |
| 6762 to 6916 | Socialbook brings 2.26 percent of sessions and converts at 3.21 percent. |
| 6916 to 7150 | Question five: mobile is 30.84 percent of sessions but converts at 3.09 percent against 8.50 percent on desktop. |
| 7150 to 7388 | Mobile revenue per session is $1.87 against $5.09. That gap affects almost one in three sessions. |
| 7388 to 7689 | Question six: overall conversion is 32,313 ordering sessions divided by 472,871 sessions, or 6.83 percent. |
| 7689 to 7890 | The monthly trend rose from 3.19 percent in the partial first month to 8.31 percent in the partial final month. |

## 07. Q7 refunds and Q8 new vs returning, frames 7890 to 9540

| Phase | Frames | Visual |
|---|---|---|
| Q7, Figure 06 | 7890 to 8721 | Refunds: $85,338.69 across 1,731 refunds; 4.32% of items sold and 4.40% of gross revenue; Original Mr. Fuzzy 72.46% of refund value; Birthday Sugar Panda highest rate 6.04%, Hudson River Mini bear lowest 1.28%; amber caveat on different launch dates. |
| Q8, Figure 08 | 8721 to 9540 | New vs returning: returning 16.61% (78,553 of 472,871); conversion 7.83% against 6.64%; pageviews per session 2.71 against 2.44; revenue per session $4.74 against $3.97 (19.30% more); coral caution 1.91% later orders (617 of 32,313) by customer ID. |

| Frame | Caption |
|---|---|
| 7890 to 8223 | Question seven: 1,731 refunds were worth $85,338.69, or 4.32 percent of items sold and 4.40 percent of gross revenue. |
| 8223 to 8383 | Original Mr. Fuzzy accounts for 72.46 percent of refund value because it sells the most. |
| 8383 to 8613 | Birthday Sugar Panda has the highest rate at 6.04 percent. Hudson River Mini bear has the lowest at 1.28 percent. |
| 8613 to 8721 | Products launched at different times, so these rates are descriptive. |
| 8721 to 9071 | Question eight: returning sessions are 16.61 percent of traffic, convert at 7.83 percent against 6.64 percent, and produce $4.74 per session against $3.97. |
| 9071 to 9210 | Pageviews per session are 2.71 against 2.44 on covered sessions. |
| 9210 to 9437 | One caution: by customer identifier, only 617 orders, or 1.91 percent, are later orders rather than a first order. |
| 9437 to 9540 | Returning traffic looks valuable, but repeat buying is thin. |

## 08. Statistical checks, frames 9540 to 11280

Four-check table on the left, highlight moving down the rows; navy focus panel on the right swapping at captions 2, 4 and 7.

| Check | Frames | Focus panel |
|---|---|---|
| 01 Distribution | 9540 to 9852 | Right-skewed measures: skewness 5.28 for daily sessions (mean 431, median 338); tiles 1.34, 1.23, 5.28, 1.20. |
| 02 Sessions vs orders per day | 9852 to 10351 | Spearman 0.953, Pearson 0.956, 1,096 days, p below 0.001; strong association, not causation because both trend upward. |
| 03 Revenue, 2013 vs 2014 | 10351 to 10958 | Mann-Whitney U 10,063.5, p below 0.001, rank-biserial -0.849, 365 + 365 days, median daily revenue $1,009.80 vs $2,855.39; test does not adjust for trend, seasonality or launches. |
| 04 Units sold vs refund rate | 10958 to 11280 | Spearman rho -0.200, p = 0.80, n = 4 products; no reliable monotonic pattern. |

| Frame | Caption |
|---|---|
| 9540 to 9619 | All four descriptive measures are right-skewed. |
| 9619 to 9852 | Daily sessions have a mean of 431 but a median of 338 and a skewness of 5.28, so I use medians where skew is heavy. |
| 9852 to 10173 | Across 1,096 days, daily sessions and orders have a Spearman correlation of 0.953 and a Pearson correlation of 0.956, both with p below 0.001. |
| 10173 to 10351 | This is a strong association. It is not evidence of causation, because both series trend upward over time. |
| 10351 to 10540 | For 2013 versus 2014 daily revenue, I used a Mann-Whitney U test because daily revenue is skewed with outliers. |
| 10540 to 10842 | U is 10,063.5, p is below 0.001, and the rank-biserial effect is negative 0.849, meaning the 2013 sample tends to be lower. |
| 10842 to 10958 | The test does not adjust for trend, seasonality or product launches. |
| 10958 to 11176 | For units sold versus refund rate across four products, Spearman rho is negative 0.20, p equals 0.80. |
| 11176 to 11280 | With four products, there is no reliable monotonic pattern. |

## 09. Recommendations, frames 11280 to 12780

Left navy index rail lists the six short titles and highlights the active one; right card shows kicker, subject chip, title, evidence, action and how to judge success.

| Card | Frames |
|---|---|
| Intro | 11280 to 11381 |
| Recommendation 01: fix the mobile purchase path | 11381 to 11621 |
| Recommendation 02: build retention through post-purchase and win-back messages | 11621 to 11872 |
| Recommendation 03: protect Original Mr | 11872 to 12129 |
| Recommendation 04: audit Socialbook targeting and landing pages before adding spend | 12129 to 12380 |
| Recommendation 05: keep the growth programme, but judge it on full-month revenue, orders and conversion, not traffic alone | 12380 to 12556 |
| Recommendation 06: schedule campaigns and support for weekday late morning and afternoon, test weekend activity against a holdout, and confirm the timezone first | 12556 to 12780 |

| Frame | Caption |
|---|---|
| 11280 to 11381 | I have six recommendations, ordered by business value. |
| 11381 to 11621 | One: fix the mobile purchase path. Judge it on mobile conversion and revenue per session against a pre-test baseline, with desktop as a guardrail. |
| 11621 to 11872 | Two: build retention through post-purchase and win-back messages. Track returning-session conversion, revenue per session and the share of orders from repeat customers. |
| 11872 to 12129 | Three: protect Original Mr. Fuzzy and investigate Birthday Sugar Panda. Watch product-level refund rates and availability, and test clearer product information. |
| 12129 to 12380 | Four: audit Socialbook targeting and landing pages before adding spend. Use a controlled budget test and compare conversion and revenue per session by source. |
| 12380 to 12556 | Five: keep the growth programme, but judge it on full-month revenue, orders and conversion, not traffic alone. |
| 12556 to 12780 | Six: schedule campaigns and support for weekday late morning and afternoon, test weekend activity against a holdout, and confirm the timezone first. |

## 10. Limitations and close, frames 12780 to 13500

| Phase | Frames | Visual |
|---|---|---|
| Limits | 12780 to 13238 | Six limitation tiles appear; at 13060 two notes slide in: "Not a profit analysis" and "Associations only". |
| Reproducibility | 13238 to 13399 | Left: notebook runs top to bottom (21 code cells, 10 figures, 0 errors). Right: validation script, 170 / 170 checks pass. |
| Sign-off | 13399 to 13500 | "AnalystLab Africa, Week 2, Track 2", "Thank you.", amber rule, "Nathan Okello", project title and "19 December 2026". Name appears from local frame 26, metadata from local frame 38, holds to the final frame. |

| Frame | Caption |
|---|---|
| 12780 to 13054 | The main limitations are the missing data dictionary, truncated pageviews, unknown timezone, incomplete attribution, different product exposure periods and only four products. |
| 13054 to 13238 | Operating costs are absent, so this is not a profit analysis. All results are associations. |
| 13238 to 13399 | The notebook runs from top to bottom, and the validation script recomputes the headline numbers independently. |
| 13399 to 13500 | Thank you. My name is Nathan Okello. |

## Sound cue table

All 46 cues are subtle UI foley; there is no background music. The foley is mixed at 0.6x its registered volume under the voice-over. Voice clips start at each caption's first frame (see the caption tables above) at volume 1.0.

| Frame | Second | File | Volume (effective) | Action |
|---:|---:|---|---:|---|
| 34 | 1.13 | transition-soft.mp3 | 0.3 (0.180) | Opening title settles |
| 222 | 7.40 | swoosh-quick.mp3 | 0.26 (0.156) | Opening questions arrive |
| 384 | 12.80 | whoosh-big.mp3 | 0.3 (0.180) | Opening brief, stats and findings enter |
| 840 | 28.00 | transition-soft.mp3 | 0.3 (0.180) | Data quality scene in |
| 1086 | 36.20 | click-camera.mp3 | 0.3 (0.180) | Row-count cards land on the match |
| 1310 | 43.67 | pop.mp3 | 0.28 (0.168) | "Already truncated on disk" stamp |
| 1385 | 46.17 | swoosh-quick.mp3 | 0.25 (0.150) | Coverage timeline enters |
| 1948 | 64.93 | swoosh-quick.mp3 | 0.25 (0.150) | Data dictionary check enters |
| 2370 | 79.00 | transition-soft.mp3 | 0.3 (0.180) | Method scene in |
| 2662 | 88.73 | pop.mp3 | 0.24 (0.144) | Direct/unknown bar appears |
| 2905 | 96.83 | pop.mp3 | 0.24 (0.144) | Duplicate refunds file excluded |
| 3036 | 101.20 | whoosh-big.mp3 | 0.26 (0.156) | Eight questions and revenue definitions |
| 3270 | 109.00 | swoosh-quick.mp3 | 0.28 (0.168) | Q1 and Q2 scene in |
| 3840 | 128.00 | pop.mp3 | 0.2 (0.120) | +173.52% growth card lands |
| 4424 | 147.47 | whoosh-big.mp3 | 0.28 (0.168) | Switch to Figure 02 |
| 4920 | 164.00 | transition-soft.mp3 | 0.3 (0.180) | Q3 scene in |
| 5783 | 192.77 | whoosh-big.mp3 | 0.28 (0.168) | Demo panels slide in |
| 5791 | 193.03 | keyboard.mp3 | 0.3 (0.180) | Typing loop starts (14 lines, one per 10 frames) |
| 5959 | 198.63 | click-camera.mp3 | 0.44 (0.264) | Result table appears |
| 5993 | 199.77 | pop.mp3 | 0.22 (0.132) | Privacy strip lands |
| 6270 | 209.00 | swoosh-quick.mp3 | 0.28 (0.168) | Q4, Q5 and Q6 scene in |
| 6916 | 230.53 | transition-soft.mp3 | 0.26 (0.156) | Device phase |
| 7388 | 246.27 | swoosh-quick.mp3 | 0.26 (0.156) | Conversion phase |
| 7890 | 263.00 | transition-soft.mp3 | 0.3 (0.180) | Q7 and Q8 scene in |
| 8721 | 290.70 | whoosh-big.mp3 | 0.26 (0.156) | Returning sessions enter |
| 8761 | 292.03 | pop.mp3 | 0.24 (0.144) | Repeat-order caution card |
| 9540 | 318.00 | swoosh-quick.mp3 | 0.28 (0.168) | Statistical checks scene in |
| 9852 | 328.40 | pop.mp3 | 0.24 (0.144) | Correlation focus panel |
| 10351 | 345.03 | swoosh-quick.mp3 | 0.23 (0.138) | Mann-Whitney focus panel |
| 10958 | 365.27 | pop.mp3 | 0.21 (0.126) | Product-rho focus panel |
| 11280 | 376.00 | transition-soft.mp3 | 0.28 (0.168) | Recommendations scene in |
| 11381 | 379.37 | swoosh-quick.mp3 | 0.26 (0.156) | Recommendation 01 card |
| 11621 | 387.37 | pop.mp3 | 0.24 (0.144) | Recommendation 02 card |
| 11872 | 395.73 | swoosh-quick.mp3 | 0.23 (0.138) | Recommendation 03 card |
| 12129 | 404.30 | pop.mp3 | 0.22 (0.132) | Recommendation 04 card |
| 12380 | 412.67 | swoosh-quick.mp3 | 0.21 (0.126) | Recommendation 05 card |
| 12556 | 418.53 | pop.mp3 | 0.2 (0.120) | Recommendation 06 card |
| 12780 | 426.00 | transition-soft.mp3 | 0.28 (0.168) | Limitations scene in |
| 12792 | 426.40 | swoosh-quick.mp3 | 0.22 (0.132) | Limitation tiles appear |
| 13060 | 435.33 | pop.mp3 | 0.24 (0.144) | Two caution notes appear |
| 13238 | 441.27 | swoosh-quick.mp3 | 0.26 (0.156) | Reproducibility panels |
| 13256 | 441.87 | click-camera.mp3 | 0.26 (0.156) | 170 / 170 lands |
| 13280 | 442.67 | pop.mp3 | 0.2 (0.120) | Check list items |
| 13349 | 444.97 | riser-cine.mp3 | 0.3 (0.180) | Riser into the sign-off (60 frames) |
| 13407 | 446.90 | impact-cine.mp3 | 0.42 (0.252) | Sign-off "Thank you." impact (80 frames) |
| 13427 | 447.57 | sparkle.mp3 | 0.22 (0.132) | Name and date settle (55 frames) |

Narration clips live in `public/audio/narration/` (one `s<section>_<index>.mp3` per caption) and are generated by `scripts/generate_narration.py`. Licensing status for the template foley files is in `../public/audio/ATTRIBUTION.md`.
