# Business insights and recommendations

These six insights are ordered by the size of the apparent opportunity and the directness of the action. Every number is computed from the supplied files by the notebook and saved tables. The analysis is observational: associations do not establish causation.

## 1. Mobile traffic converts at a much lower rate than desktop traffic

**Finding.** Mobile accounts for 145,844 sessions, or 30.84% of all traffic, but converts at 3.09% compared with 8.50% on desktop, a gap of 5.41 percentage points. Gross revenue per mobile session is $1.87 against $5.09 on desktop, a gap of $3.22. Mobile contributes 14.07% of gross revenue from 30.84% of sessions.

**Evidence.** `outputs/figures/04_device_comparison.png`; `outputs/tables/device_performance.csv`; `outputs/tables/kpi_summary.csv`.

**Why it matters.** Almost one in three sessions is mobile, so a small improvement in mobile completion could add meaningful orders without buying more traffic. The gap is associated with device type, and the data do not show whether checkout friction, product mix, audience mix or another factor explains it.

**Recommended action.** Audit the mobile purchase path (product page, cart, payment and error states), then run a controlled mobile checkout test. Review mobile sessions separately by marketing source so the fix targets the largest mobile segments.

**How to judge success.** Compare mobile conversion rate and mobile revenue per session with the pre-test baseline after four to eight weeks, with desktop conversion as a guardrail. Track mobile checkout completion and error rates alongside revenue.

## 2. Returning sessions convert better, but repeat purchasing is thin

**Finding.** Returning sessions are 78,553 of 472,871 sessions (16.61%). They convert at 7.83% against 6.64% for new sessions and produce $4.74 per session against $3.97, an uplift of 19.30%. Returning sessions also average 2.71 pageviews against 2.44 on the 421,956 sessions with pageview coverage. By customer identifier, only 617 of 32,313 orders (1.91%) are later orders rather than a customer's first order.

**Evidence.** `outputs/figures/08_new_vs_returning_sessions.png`; `outputs/tables/repeat_session_performance.csv`; `outputs/tables/customer_order_sequence.csv`.

**Why it matters.** Returning sessions are a relatively small part of traffic but a higher-value part. The very low share of later orders suggests that retention is not yet a large revenue engine, even though the returning-session flag is associated with better outcomes.

**Recommended action.** Build a post-purchase sequence (delivery follow-up, product care, a second-purchase prompt and a win-back message after a suitable interval). Keep returning visitors in their own remarketing audience and test a loyalty incentive against a holdout group.

**How to judge success.** Track returning-session share, conversion and revenue per session together with the share of orders from repeat customers. A useful result would show higher repeat-order share without lowering first-order conversion or margin.

## 3. Revenue is concentrated in one product, and two products carry most refund activity

**Finding.** Original Mr. Fuzzy generates $1,211,057.74, or 62.47% of gross revenue, from 24,226 units (60.53% of units sold). It also accounts for 1,237 refunds and $61,837.63 of refund value, which is 72.46% of all refund value. Birthday Sugar Panda has the highest product refund rate at 6.04% (301 refunds, $13,842.99), compared with the overall rate of 4.32%. Hudson River Mini bear has the lowest product refund rate at 1.28%.

**Evidence.** `outputs/figures/02_top_products_revenue.png`; `outputs/figures/06_refund_rate_by_product.png`; `outputs/tables/product_performance.csv`.

**Why it matters.** A disruption to Original Mr. Fuzzy would affect a large share of revenue. Its absolute refund value is the largest because of its sales volume, while Birthday Sugar Panda combines a smaller revenue base with the highest rate of refunded items. Product exposure periods differ because products launched on different dates.

**Recommended action.** Protect availability and page quality for Original Mr. Fuzzy. For Birthday Sugar Panda, review product descriptions, sizing or specifications, packaging and recent batches, then test a clearer pre-purchase checklist. Review refund reasons and batch records if they are available.

**How to judge success.** Monitor product-level refund rate, refund value and units sold each month. A useful result would show the Panda refund rate moving toward the overall rate without a fall in its conversion or revenue.

## 4. Socialbook is the weakest source on conversion, while bsearch converts slightly better than gsearch

**Finding.** Gsearch supplies 316,035 sessions (66.83%) and converts at 6.75%, with $4.04 of gross revenue per session. Bsearch supplies 62,823 sessions (13.29%), converts at 7.19% and produces $4.28 per session. Socialbook supplies 10,685 sessions (2.26%) but converts at 3.21% and produces $2.08 per session. Sessions labelled `direct/unknown` are 83,328 (17.62%) and are not a confirmed acquisition channel.

**Evidence.** `outputs/figures/03_sessions_conversion_by_channel.png`; `outputs/tables/channel_performance.csv`; `outputs/tables/campaign_performance.csv`.

**Why it matters.** Socialbook traffic is small, but its conversion rate is less than half the overall rate of 6.83%. Bsearch is smaller than gsearch yet has a slightly higher conversion rate and revenue per session. These are associations, not evidence that changing budget would cause the same difference elsewhere.

**Recommended action.** Audit Socialbook targeting, creative and landing-page match before increasing spend. Run a small budget-shift test toward the better-converting search segment with a holdout, and keep `direct/unknown` out of channel performance conclusions until attribution improves.

**How to judge success.** Compare conversion rate and revenue per session by source before and after the test, with spend recorded. A useful result would be higher Socialbook conversion or a better blended revenue per session without reducing total orders.

## 5. Revenue grew strongly from 2013 to 2014 alongside more traffic and higher order values

**Finding.** Full-year gross revenue rose from $393,247.87 in 2013 to $1,075,612.19 in 2014, an increase of 173.52%. Orders rose 126.40% (7,447 to 16,860) and sessions rose 106.97% (112,781 to 233,422). Average order value rose 20.81% to $63.80, and conversion rose from 6.60% to 7.22%. The 2014 daily revenue distribution is higher than 2013 (Mann-Whitney U = 10,063.5, p < 0.001, rank-biserial = -0.849). December 2014 was the highest full month at $144,823.02; March 2012 and March 2015 are partial months and are excluded from peak comparisons.

**Evidence.** `outputs/figures/01_monthly_revenue_orders.png`; `outputs/figures/05_conversion_rate_over_time.png`; `outputs/tables/period_comparison.csv`; `outputs/tables/period_test.csv`; `outputs/tables/monthly_performance.csv`.

**Why it matters.** Growth came with higher traffic, more orders and a higher average order value. The test confirms a large shift in the daily revenue distribution, but it does not separate trend, seasonality, product launches or marketing changes.

**Recommended action.** Keep the acquisition and conversion programmes that were running in 2014, but evaluate them on full-month revenue, orders and conversion rather than traffic alone. Use 2014 seasonality as a planning baseline and continue testing mobile and retention improvements.

**How to judge success.** Review full-month revenue, orders, average order value and conversion against the same month a year earlier. A useful result would be growth in revenue and orders while conversion stays at or above the 2014 level.

## 6. Orders cluster on weekday daytime hours, with Friday 11:00 the single busiest cell

**Finding.** Weekends contribute 4,847 orders (15.00%), while weekdays contribute 27,466 (85.00%). The busiest weekday-hour cell is Friday at 11:00 with 429 orders. The 11:00 hour has 2,194 orders across the full period, ahead of 15:00 (2,188) and 12:00 (2,172).

**Evidence.** `outputs/figures/09_weekday_hour_heatmap.png`; `outputs/tables/weekday_hour_orders.csv`; `outputs/tables/weekday_summary.csv`; `outputs/tables/hour_summary.csv`.

**Why it matters.** Campaign launches, customer-support cover and stock checks are more likely to meet demand when scheduled around weekday late morning and afternoon activity. The timestamps have no documented timezone, so the exact local hours need confirmation.

**Recommended action.** Schedule paid campaigns, email sends and support cover for weekday late morning and midday, and test a small weekend promotion against a holdout before committing budget. Confirm the reporting timezone first.

**How to judge success.** Compare orders, conversion and revenue by weekday and hour block over four to six weeks. A useful result would be higher weekend or off-peak conversion without cannibalising weekday orders.
