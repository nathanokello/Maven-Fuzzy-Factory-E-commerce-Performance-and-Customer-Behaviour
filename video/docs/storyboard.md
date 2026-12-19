# Storyboard

Frame numbers are absolute at 30 fps. Audio cues are pinned to the frame where their visual action starts; 46 cues in total, listed at the end.

## 01. Opening, 0:00 to 0:30 (frames 0 to 900)

| Frames | Visual | Caption |
|---|---|---|
| 0 to 310 | Branded title card: "AnalystLab Africa, Week 2, Track 2", "Maven Fuzzy Factory", amber rule, "E-commerce Performance and Customer Behaviour", author Nathan Okello, 19 December 2026. | "Hello. I am Nathan Okello, and this is my AnalystLab Africa Week 2 Track 2 project on Maven Fuzzy Factory." |
| 310 to 512 | The title card stays and four pills arrive below it: website performance, customer behaviour, marketing sources, refunds. | "The company wants to understand website performance, customer behaviour, marketing sources and refunds." |
| 512 to 900 | The title fades into the brief view. Left: four scale cards (472,871 sessions, 32,313 orders, 1,731 refunds, $1,938,509.75 gross revenue) and the footnote that no rows are dropped and pageview truncation is handled before any rate is calculated. Right: "Six practical findings" panel; the six tiles (mobile gap, thin repeat buying, product concentration, Socialbook, growth, daypart) appear one by one. | "I analysed six supplied tables in Python, covering 472,871 sessions, 32,313 orders and 1,731 refunds. This recording follows my report and highlights six practical findings." |

## 02. Data quality, 0:30 to 1:10 (frames 900 to 2100)

| Frames | Visual | Caption |
|---|---|---|
| 900 to 1355 | Phase A, row-count reconciliation. Counter cards for the spreadsheet ceiling (1,048,575 maximum data rows, 2^20 - 1) and the pandas import (1,048,575 rows loaded). Coral stamp "Already truncated on disk" and "CUTOFF KNOWN". Right rail: 2^20 - 1, "Same count", "Flag first". | "First, can the files be trusted?" / "The pageview file has exactly 1,048,575 data rows. That is the maximum a spreadsheet can hold with one header row." / "pandas loaded the same count, so the file was not cut off during import. It was already cut off on disk." |
| 1355 to 1718 | Phase B, coverage. Stacked bar of 472,871 sessions: 421,956 covered (89.23%) against 50,915 not covered (10.77%). Timeline runs from 19 Mar 2012 to 19 Mar 2015, with pageviews stopping 16 Jan 2015; note "Last 2 months uncovered: 50,915 sessions with no pageview rows". Rule strip: keep all sessions in session analysis; limit pageview metrics to the 421,956 covered sessions. Right rail: 421,956, 50,915, and pageviews per session 2.71 vs 2.44 on covered sessions. | "Pageviews stop on 16 January 2015, while sessions and orders continue to 19 March 2015." / "That leaves 50,915 sessions without pageview coverage." / "I kept them in session analysis and limited pageviews per session to the 421,956 covered sessions." |
| 1718 to 2100 | Phase C, data dictionary. "No data dictionary was supplied." Three assumption rows: file and column names; dollar units; cross-table checks (order revenue equals the sum of item prices for all 32,313 orders). Amber stamp "Documented assumption, not a supplied definition" and the tag "ASSUMPTION". Right rail: Not supplied / 32,313 of 32,313 / Stated in report. | "The data dictionary was not in the supplied folder." / "I documented field meanings from the file names, dollar units and cross-table checks. Order revenue equals the sum of item prices for every order." / "That remains a documented assumption." |

## 03. Preparation and method, 1:10 to 1:45 (frames 2100 to 3150)

| Frames | Visual | Caption |
|---|---|---|
| 2100 to 3150 | Kicker strip: "Read-only inputs, no rows dropped". Five pipeline cards enter in order: 01 Raw files, 02 Parse and cast, 03 Label gaps, 04 Duplicate check (coral, badge "Byte-identical copy excluded"), 05 Answer the brief. At 2420 the left panel appears: "No rows were dropped", chip "472,871 sessions retained", 17.6% with no marketing source, bar 82.4% with a source against 17.6% direct/unknown (83,328 sessions). At 2881 the right panel appears: eight question chips, gross revenue $1,938,509.75 before refunds and net revenue $1,853,171.06 after refunds, plus the note that the second refunds file is byte-identical and excluded. | "I did not edit the raw files. The cleaning code parses timestamps, casts identifiers and flags to integers, and labels missing marketing fields as direct/unknown." / "No rows were dropped. About 17.6 percent of sessions have no marketing source, so that group stays visible rather than being guessed." / "I excluded a second refunds file because it is byte-identical to the main one." / "The analysis follows the eight questions in the brief. Revenue means gross order revenue before refunds; net revenue is shown separately." |

## 04. Q1 revenue trend and Q2 products, 1:45 to 2:30 (frames 3150 to 4500)

| Frames | Visual | Caption |
|---|---|---|
| 3150 to 4107 | Figure 01, "Monthly revenue and orders, March 2012 to March 2015". Cards: $144,823.02 for December 2014 from 2,314 orders (first and last months marked partial), +173.52% gross revenue from 2013 to 2014 ($393,247.87 to $1,075,612.19), +126.40% orders with sessions +106.97% and average order value $52.81 to $63.80. | "Question one: revenue and orders trend upward from March 2012 to March 2015, with month-to-month dips." / "December 2014 was the strongest full month at $144,823.02 from 2,314 orders. The first and last months are partial and are marked with a star." / "From 2013 to 2014, revenue rose 173.52 percent to $1,075,612.19." / "Orders rose 126.40 percent, sessions rose 106.97 percent, and average order value rose from $52.81 to $63.80." |
| 4107 to 4500 | Figure 02, "Top products by gross revenue". Cards: $1,211,057.74 from 24,226 units of The Original Mr. Fuzzy; 62.47% share of gross revenue and 60.53% of units; "Efficient, and a risk" with the note that a disruption to one product would affect most revenue. | "Question two: that revenue is concentrated. Original Mr. Fuzzy generated $1,211,057.74, or 62.47 percent of revenue, from 24,226 units." / "That is efficient, and it is also a risk." |

## 05. Q3 buying patterns and order-1 demo, 2:30 to 3:20 (frames 4500 to 6000)

| Frames | Visual | Caption |
|---|---|---|
| 4500 to 5325 | Figure 09, "Orders by weekday and hour". Cards: $59.99 mean against $49.99 median; 1.24 items per order with 23.87% multi-item orders averaging $89.25 against $50.82; Friday 11:00 busiest cell with 429 orders and weekends at 15.00% of orders. | "Question three: average order value is $59.99, but the median is $49.99, so larger orders pull the mean up." / "Orders average 1.24 items. Multi-item orders are 23.87 percent of orders and average $89.25, against $50.82 for single-item orders." / "Weekends produce 15.00 percent of orders. Friday at 11:00 is the busiest weekday-hour cell with 429 orders." |
| 5325 to 6000 | Demo phase. Left: navy notebook cell, 14 lines typed at one line every 10 frames (five to six seconds), reads only orders, order_items and products. Right: white "Query output" panel. While typing it shows "Showing only the display columns"; at frame 5501 (local 176) the result replaces it: order_id 1, created_at_order 2012-03-19 10:42:00, product_name The Original Mr. Fuzzy, items_purchased 1, price_usd_order $49.99. Join-path box (orders.order_id to order_items.order_id, order_items.product_id to products.product_id). Teal strip: five display fields only, no user_id or website_session_id shown. | "Here is one order to show how the tables join." / "Orders join to order items through order ID, and items join to products through product ID." / "I am showing only the order, timestamp, product, item count and revenue. User and session identifiers are left out." |

## 06. Q4 channels, Q5 device, Q6 conversion, 3:20 to 4:15 (frames 6000 to 7650)

| Frames | Visual | Caption |
|---|---|---|
| 6000 to 6642 | Figure 03, "Sessions and conversion by marketing channel". Cards: Gsearch 66.83% of sessions, 6.75% conversion, $4.04 revenue per session; Bsearch 7.19% conversion, 13.29% of sessions, $4.28 per session; Socialbook 3.21% conversion, 2.26% of sessions, $2.08 per session. | Q4 captions on Gsearch, Bsearch and Socialbook. |
| 6642 to 7139 | Figure 04, "Desktop and mobile: traffic, conversion and revenue per session". Cards: mobile 30.84% of sessions (145,844 of 472,871); conversion 3.09% mobile against 8.50% desktop, a gap of 5.41 percentage points; revenue per session $1.87 against $5.09, a gap of $3.22. | "Question five: mobile is 30.84 percent of sessions but converts at 3.09 percent against 8.50 percent on desktop." / "Mobile revenue per session is $1.87 against $5.09. That gap affects almost one in three sessions." |
| 7139 to 7650 | Figure 05, "Monthly conversion rate, March 2012 to March 2015". Cards: 6.83% overall (32,313 ordering sessions divided by 472,871); 3.19% to 8.31% partial months; "Mind the edges" reminder. | "Question six: overall conversion is 32,313 ordering sessions divided by 472,871 sessions, or 6.83 percent." / "The monthly trend rose from 3.19 percent in the partial first month to 8.31 percent in the partial final month." |

## 07. Q7 refunds and Q8 new vs returning, 4:15 to 5:05 (frames 7650 to 9150)

| Frames | Visual | Caption |
|---|---|---|
| 7650 to 8418 | Figure 06, "Refund rate by product". Cards: $85,338.69 across 1,731 refunds, 4.32% of items sold and 4.40% of gross revenue; highest 6.04% for Birthday Sugar Panda against lowest 1.28% for Hudson River Mini bear; 72.46% of refund value from Original Mr. Fuzzy because it sells the most. Amber caveat: launch dates differ, so product refund rates are descriptive only. | Q7 captions on refund value, product share, highest and lowest product, and the launch-date caveat. |
| 8418 to 9150 | Figure 08, "New vs returning sessions". Cards: returning sessions 16.61% (78,553 of 472,871); conversion 7.83% against 6.64%, and 2.71 against 2.44 pageviews per session; revenue per session $4.74 against $3.97 (19.30% more); coral caution card 1.91%, only 617 of 32,313 later orders by customer ID, and returning sessions are not repeat buyers. | Q8 captions on returning share, conversion, pageviews per session, the repeat-order caution and the closing line "Returning traffic looks valuable, but repeat buying is thin." |

## 08. Statistical checks, 5:05 to 5:55 (frames 9150 to 10650)

Left: white "Four checks, read in plain language" table with four rows: distribution of four measures, daily sessions and daily orders, daily revenue 2013 vs 2014, and units sold vs refund rate. A pale-amber highlight moves down the rows as each check is narrated. Right: navy focus panel that swaps at each phase.

| Frames | Focus panel | Table row active | Caption |
|---|---|---|---|
| 9150 to 9475 | Check 01, "Right-skewed measures": skewness 5.28 for daily sessions (mean 431, median 338) and tiles 1.34, 1.23, 5.28, 1.20. Caveat: all four exceed 1, so medians describe the typical day better. | 01 | "All four descriptive measures are right-skewed." / "Daily sessions have a mean of 431 but a median of 338 and a skewness of 5.28, so I use medians where skew is heavy." |
| 9475 to 9886 | Check 02, "Sessions vs orders per day": Spearman 0.953, Pearson 0.956, 1,096 days from 19 Mar 2012 to 19 Mar 2015, p below 0.001 for both. Caveat: a strong association, not evidence of causation, because both series trend upward over time. | 02 | "Across 1,096 days, daily sessions and orders have a Spearman correlation of 0.953 and a Pearson correlation of 0.956, both with p below 0.001." / "This is a strong association. It is not evidence of causation, because both series trend upward over time." |
| 9886 to 10395 | Check 03, "Revenue, 2013 vs 2014": Mann-Whitney U 10,063.5, p below 0.001; tiles rank-biserial -0.849 (2013 tends lower), 365 + 365 days, median daily revenue $1,009.80 in 2013 and $2,855.39 in 2014. Caveat: chosen because daily revenue is skewed with outliers; it does not adjust for trend, seasonality or product launches. | 03 | Mann-Whitney captions, including the effect size and the no-adjustment caveat. |
| 10395 to 10650 | Check 04, "Units sold vs refund rate": Spearman rho -0.200, p = 0.80, n = 4 products; tiles "4 products in the test" and "p = 0.80, no evidence of a monotonic link". Caveat: with only four products the test has very low power. | 04 | "For units sold versus refund rate across four products, Spearman rho is negative 0.20, p equals 0.80." / "With four products, there is no reliable monotonic pattern." |

The pill "Observational data, associations only" stays visible at the top right of the table.

## 09. Recommendations, 5:55 to 7:05 (frames 10650 to 12750)

Left: navy "Insights page" index rail listing the six short titles; the active title is filled amber. Right: one card at a time with kicker "Recommendation 0X / 06", subject chip, title, teal EVIDENCE strip, ACTION block and HOW TO JUDGE SUCCESS block.

| Frames | Card | Caption |
|---|---|---|
| 10650 to 10772 | Intro: "Six recommendations, ordered by business value", with three pills (1 Evidence, 2 Action, 3 How to judge success). | "I have six recommendations, ordered by business value." |
| 10772 to 11137 | 01 Mobile purchase path: fix the mobile purchase path; evidence 30.84% of sessions and 3.09% conversion against 8.50% desktop; audit product, cart and payment states and run a controlled checkout test; judge mobile conversion and revenue per session against a pre-test baseline after 4 to 8 weeks, with desktop conversion as a guardrail. | Rec 1 caption. |
| 11137 to 11472 | 02 Repeat purchasing: retention through post-purchase and win-back messages; evidence 16.61% returning traffic, 7.83% conversion, $4.74 per session and only 1.91% later orders; action is a post-purchase sequence with a loyalty incentive tested against a holdout; judge returning-session share, conversion, revenue per session and share of repeat-customer orders. | Rec 2 caption. |
| 11472 to 11791 | 03 Product concentration: protect Original Mr. Fuzzy and investigate Birthday Sugar Panda; evidence 62.47% of revenue and 72.46% of refund value, with Panda at 6.04% refund rate against 4.32% overall; action protects availability and page quality and tests a clearer pre-purchase checklist; judge monthly product refund rate, refund value and units without a fall in conversion or revenue. | Rec 3 caption. |
| 11791 to 12156 | 04 Socialbook audit: audit targeting and landing pages before adding spend; evidence 2.26% of sessions, 3.21% conversion, $2.08 per session against Bsearch 7.19% conversion and $4.28 per session; action is a small controlled budget test toward the better-converting search segment; judge conversion and revenue per session by source without a fall in total orders. | Rec 4 caption. |
| 12156 to 12415 | 05 Growth programme: keep it but judge full-month results; evidence 2013 to 2014 gross revenue +173.52%, orders +126.40%, sessions +106.97%, average order value $63.80; continue acquisition and conversion work and evaluate on full-month revenue, orders and conversion against the same month a year earlier. | Rec 5 caption. |
| 12415 to 12750 | 06 Daypart scheduling: schedule campaigns and support for weekday late morning and afternoon; evidence Friday 11:00 busiest with 429 orders, the 11:00 hour with 2,194 orders and weekends at 15.00%; test weekend activity against a holdout; judge over 4 to 6 weeks without shifting weekday demand and confirm the reporting timezone first. | Rec 6 caption. |

The rail footer reads: "Every action is a proposal for a controlled test. Results are associations, not proof of cause."

## 10. Limitations and close, 7:05 to 7:30 (frames 12750 to 13500)

| Frames | Visual | Caption |
|---|---|---|
| 12750 to 13213 | Six limitation tiles: 01 No data dictionary, 02 Truncated pageviews, 03 Unknown timezone, 04 Incomplete attribution, 05 Different launch dates, 06 Only four products. At frame 13031 two notes slide in: coral "Not a profit analysis" (operating costs absent, so revenue is not profit) and gold "Associations only" (observed relationships do not establish cause and effect). | "The main limitations are the missing data dictionary, truncated pageviews, unknown timezone, incomplete attribution, different product exposure periods and only four products." / "Operating costs are absent, so this is not a profit analysis. All results are associations." |
| 13213 to 13413 | Reproducibility strip. Left paper panel "Notebook: runs top to bottom" with 21 code cells, 10 figures, 0 errors, plus the two commands to execute the notebook and run the validation script. Right navy panel "Validation script: recomputes the headline numbers", 170 / 170 checks pass, with three check lines (notebook executes top to bottom, 10 figures rebuild deterministically, headline numbers recomputed from source tables). | "The notebook runs from top to bottom, and the validation script recomputes the headline numbers independently." |
| 13413 to 13500 | Sign-off on the paper field: "AnalystLab Africa, Week 2, Track 2", "Thank you.", amber rule, "Nathan Okello", "Maven Fuzzy Factory, E-commerce Performance and Customer Behaviour", "19 December 2026". Holds to the final frame. | "Thank you. My name is Nathan Okello." |

## Sound cue table

All cues are subtle UI foley with no music bed. Volumes are Remotion `volume` multipliers.

| Frame | Second | File | Volume | Visual action |
|---:|---:|---|---:|---|
| 34 | 1.13 | transition-soft.mp3 | 0.30 | Opening title settles |
| 318 | 10.60 | swoosh-quick.mp3 | 0.26 | Opening questions arrive |
| 512 | 17.07 | whoosh-big.mp3 | 0.30 | Opening brief and stats enter |
| 900 | 30.00 | transition-soft.mp3 | 0.30 | Data quality scene in |
| 1150 | 38.33 | click-camera.mp3 | 0.30 | Second row-count card lands on the match |
| 1283 | 42.77 | pop.mp3 | 0.28 | "Already truncated on disk" stamp |
| 1355 | 45.17 | swoosh-quick.mp3 | 0.25 | Coverage timeline enters |
| 1718 | 57.27 | swoosh-quick.mp3 | 0.25 | Data dictionary check enters |
| 2100 | 70.00 | transition-soft.mp3 | 0.30 | Method scene in |
| 2420 | 80.67 | pop.mp3 | 0.24 | direct/unknown bar appears |
| 2702 | 90.07 | pop.mp3 | 0.24 | Duplicate refunds file excluded |
| 2881 | 96.03 | whoosh-big.mp3 | 0.26 | Eight questions and revenue definitions |
| 3150 | 105.00 | swoosh-quick.mp3 | 0.28 | Q1 and Q2 scene in |
| 3745 | 124.83 | pop.mp3 | 0.20 | +173.52% growth card lands |
| 4107 | 136.90 | whoosh-big.mp3 | 0.28 | Switch to Figure 02 |
| 4500 | 150.00 | transition-soft.mp3 | 0.30 | Q3 scene in |
| 5325 | 177.50 | whoosh-big.mp3 | 0.28 | Demo panels slide in |
| 5333 | 177.77 | keyboard.mp3 | 0.30 | Typing begins, 8 frames after first line appears |
| 5501 | 183.37 | click-camera.mp3 | 0.44 | Result table appears |
| 5535 | 184.50 | pop.mp3 | 0.22 | Privacy strip lands |
| 6000 | 200.00 | swoosh-quick.mp3 | 0.28 | Q4, Q5 and Q6 scene in |
| 6642 | 221.40 | transition-soft.mp3 | 0.26 | Device phase |
| 7139 | 237.97 | swoosh-quick.mp3 | 0.26 | Conversion phase |
| 7650 | 255.00 | transition-soft.mp3 | 0.30 | Q7 and Q8 scene in |
| 8418 | 280.60 | whoosh-big.mp3 | 0.26 | Returning sessions enter |
| 8458 | 281.93 | pop.mp3 | 0.24 | Repeat-order caution card |
| 9150 | 305.00 | swoosh-quick.mp3 | 0.28 | Statistical checks scene in |
| 9475 | 315.83 | pop.mp3 | 0.24 | Correlation focus panel |
| 9886 | 329.53 | swoosh-quick.mp3 | 0.23 | Mann-Whitney focus panel |
| 10395 | 346.50 | pop.mp3 | 0.21 | Product rho focus panel |
| 10650 | 355.00 | transition-soft.mp3 | 0.28 | Recommendations scene in |
| 10772 | 359.07 | swoosh-quick.mp3 | 0.26 | Recommendation 01 card |
| 11137 | 371.23 | pop.mp3 | 0.24 | Recommendation 02 card |
| 11472 | 382.40 | swoosh-quick.mp3 | 0.23 | Recommendation 03 card |
| 11791 | 393.03 | pop.mp3 | 0.22 | Recommendation 04 card |
| 12156 | 405.20 | swoosh-quick.mp3 | 0.21 | Recommendation 05 card |
| 12415 | 413.83 | pop.mp3 | 0.20 | Recommendation 06 card |
| 12750 | 425.00 | transition-soft.mp3 | 0.28 | Limitations scene in |
| 12762 | 425.40 | swoosh-quick.mp3 | 0.22 | Limitation tiles appear |
| 13031 | 434.37 | pop.mp3 | 0.24 | Two notes appear |
| 13213 | 440.43 | swoosh-quick.mp3 | 0.26 | Reproducibility panels |
| 13231 | 441.03 | click-camera.mp3 | 0.26 | 170 / 170 lands |
| 13255 | 441.83 | pop.mp3 | 0.20 | Check list items |
| 13363 | 445.43 | riser-cine.mp3 | 0.30 | Riser into the sign-off |
| 13421 | 447.37 | impact-cine.mp3 | 0.42 | Sign-off "Thank you." impact |
| 13441 | 448.03 | sparkle.mp3 | 0.22 | Name and date settle |

The keyboard cue is mounted for 128 frames (typing spans 140 frames), the riser for 60 frames, impact for 80 frames and sparkle for 55 frames so the tail stays inside the final frame. Licensing status for each file is in `../public/audio/ATTRIBUTION.md`.
