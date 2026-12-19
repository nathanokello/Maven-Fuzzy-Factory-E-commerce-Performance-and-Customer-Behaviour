<div class="cover">
  <div class="cover-band">ANALYSTLAB AFRICA | WEEK 2 | TRACK 2: DATA SCIENCE</div>
  <div class="cover-main">
    <p class="cover-kicker">Exploratory data analysis report</p>
    <h1 class="cover-title">Maven Fuzzy Factory</h1>
    <p class="cover-subtitle">E-commerce performance and customer behaviour</p>
    <div class="cover-rule"></div>
    <table class="cover-meta">
      <tr><th>Prepared by</th><td>Nathan Okello</td></tr>
      <tr><th>Date</th><td>19 December 2026</td></tr>
      <tr><th>Programme</th><td>AnalystLab Africa Experience Lab, Week 2</td></tr>
      <tr><th>Deliverable</th><td>Track 2: Exploratory Data Analysis</td></tr>
      <tr><th>Data period</th><td>19 March 2012 to 19 March 2015 (refunds to 1 April 2015)</td></tr>
    </table>
  </div>
  <div class="cover-foot">Prepared from the supplied CSV files. Raw and processed data are excluded from version control.</div>
</div>

<!-- BODY -->

# 1. Business problem and objectives

Maven Fuzzy Factory sells plush products online. Management wants to understand how the website performs, how customers behave, which marketing sources bring valuable visits, and where refunds weaken results. The purpose of this report is to separate the main patterns in the data from noise, quantify each pattern, and turn the findings into actions that management can test.

The analysis covers **472,871 sessions**, **32,313 orders**, **40,025 items sold**, **1,731 refunds** and **four products**, from **19 March 2012 to 19 March 2015**. Refund records run to **1 April 2015**. Gross revenue is **$1,938,509.75** before refunds and **$1,853,171.06** after refunds.

**Table 1. Headline figures**

| KPI | Result | Definition |
|---|---:|---|
| Website sessions | 472,871 | Unique `website_session_id` values |
| Ordering sessions | 32,313 | Unique sessions with at least one order |
| Orders | 32,313 | Unique `order_id` values |
| Items sold | 40,025 | Order-item rows |
| Gross revenue | $1,938,509.75 | Sum of order revenue before refunds |
| Refund count | 1,731 | Refund rows |
| Refund value | $85,338.69 | Sum of refund amounts |
| Net revenue | $1,853,171.06 | Gross revenue minus refund value |
| Overall conversion rate | 6.83% | Ordering sessions / sessions |
| Average order value | $59.99 | Mean order revenue |
| Refund rate by units | 4.32% | Refunded items / items sold |
| Returning-session share | 16.61% | Sessions flagged as returning / all sessions |

The eight questions are:

1. How does revenue change over time?
2. Which products generate the highest sales?
3. What are the customer purchasing patterns?
4. Which marketing channels attract the most sessions, and how well do they convert?
5. How does traffic differ between mobile and desktop?
6. What proportion of sessions results in orders, overall and over time?
7. Which products have the highest refund activity?
8. How do new and returning sessions differ?

The scope is descriptive and statistical. Operating costs are absent, so the report does not calculate profit. The analysis reports associations and does not estimate causal effects.

# 2. Data and preparation

## 2.1 Supplied files and row-count reconciliation

The brief lists six analysis files and a data dictionary. The six analysis files were present. **No data dictionary CSV was present in `data/raw/`.** Field meanings were therefore interpreted from names, dollar units and cross-table checks, and are recorded in `docs/data_quality_summary.md`. This is the main assumption in the project.

A second refunds file, `order_item_refunds (1).csv`, was present in the supplied folder. Its SHA-256 hash is identical to `order_item_refunds.csv`, so it was excluded. The raw files were copied to `data/raw/` and were not edited.

**Table 2. Row-count reconciliation**

| Table | Supplied file | Physical data rows | pandas rows | Difference | Exact duplicate rows | Duplicate primary keys | Minimum date | Maximum date |
|---|---|---:|---:|---:|---:|---:|---|---|
| Sessions | `website_sessions.csv` | 472,871 | 472,871 | 0 | 0 | 0 | 2012-03-19 | 2015-03-19 |
| Pageviews | `website_pageviews.csv` | 1,048,575 | 1,048,575 | 0 | 0 | 0 | 2012-03-19 | 2015-01-16 |
| Orders | `orders_mav.csv` | 32,313 | 32,313 | 0 | 0 | 0 | 2012-03-19 | 2015-03-19 |
| Order items | `order_items.csv` | 40,025 | 40,025 | 0 | 0 | 0 | 2012-03-19 | 2015-03-19 |
| Refunds | `order_item_refunds.csv` | 1,731 | 1,731 | 0 | 0 | 0 | 2012-04-06 | 2015-04-01 |
| Products | `products.csv` | 4 | 4 | 0 | 0 | 0 | 2012-03-19 | 2014-02-05 |

The physical count is the number of newline-delimited records after the header. Every file matches the pandas row count, so none of the files was truncated during import.

**Truncation finding.** `website_pageviews.csv` has exactly **1,048,575 data rows**, the maximum a worksheet can hold with one header row. pandas loaded the same count. The file stops on **16 January 2015**, whereas sessions and orders continue to **19 March 2015**. There are **50,915 sessions** and **4,341 orders** after the pageview cutoff. This is consistent with the pageview file having been cut at the spreadsheet row limit. Pageviews were not used to estimate pageviews per session after the cutoff. No session rows were removed.

## 2.2 Keys, relationships and missing values

All six declared primary keys are unique. The key tests found:

- **0** orders without a matching session, **0** order items without an order, **0** order items without a product, **0** refunds without an order item, and **0** pageviews without a session.
- **0** products were never sold. All four products appear in order items.
- Each ordering session has one order, and each order has one or two item rows. `items_purchased` equals the item row count for every order.
- Order `price_usd` equals the sum of item `price_usd` for every order, with maximum absolute difference **$0.00**. Item revenue is therefore used for product totals and order revenue for order totals.
- Every refund amount equals the original item price, maximum absolute difference **$0.00**. Every refund's `order_id` also matches the item's order.
- **440,558** sessions have no order. Those sessions remain in the conversion denominator.
- **50,915** sessions after 16 January 2015 and **4,341** orders after that date have no pageview rows. All **421,956** sessions up to the cutoff have pageviews.

Missing values occur only in the four marketing fields of `website_sessions.csv`:

- `utm_source`, `utm_campaign` and `utm_content` are null on **83,328** sessions (17.62%).
- `http_referer` is null on **39,917** sessions (8.44%).
- **39,917** sessions have all four fields null. **43,411** have a referrer but no UTM values.
- No other table has missing values.

The four marketing fields were filled with **`direct/unknown`**. This keeps sessions in the denominator and avoids reconstructing a channel from the referrer without a dictionary. The group includes some referrer-bearing traffic, so it is a label for incomplete attribution rather than a confirmed direct channel.

A total of **741** orders share a timestamp with another order. They are separate orders with distinct `order_id` values and minute-level timestamps, so they were retained.

## 2.3 Cleaning decisions

The cleaned copies are in `data/processed/`; rows were preserved in every table.

- Timestamps were parsed from `m/d/yyyy H:MM` to datetime without timezone conversion.
- Identifiers and flags were cast to integers.
- The four missing marketing fields were labelled `direct/unknown`.
- Exact duplicate rows and duplicate primary keys were both zero, so none were removed.
- The byte-identical refunds copy was excluded before analysis.
- All 1,048,575 pageview rows were retained. Pageview-per-session calculations use only covered sessions.
- Refunds after the last order date (27 rows) were retained because refunds can follow an order.

The full issue log, with counts, decisions and reasons, is in `cleaning_log.md`.

# 3. Method

The analysis was run in Python 3.14.3 with pandas, NumPy, SciPy, Matplotlib and Seaborn. Reusable code lives in `src/load.py`, `src/clean.py`, `src/metrics.py` and `src/plots.py`. The executed notebook is `notebooks/01_maven_eda.ipynb`.

The method has five steps:

1. **Inspect** each raw file for rows, schema, types, missing values, duplicates, date bounds and key integrity.
2. **Clean** types and missing marketing labels, reconcile revenue and refunds, and write processed copies.
3. **Describe** each of the eight questions using aggregated tables and figures.
4. **Test** four statistical questions using rank and linear measures appropriate to skewed data.
5. **Validate** headline numbers independently and check that no data file is tracked.

**KPI rules.** Conversion is unique ordering sessions divided by unique sessions. Gross revenue uses `orders_mav.price_usd`; product revenue uses `order_items.price_usd`. Refund rate is refunded items divided by items sold. Revenue per session divides gross revenue by sessions, not by orders. Full definitions and caveats are in `docs/kpi_definitions.md`.

**Time rules.** Months are calendar months. March 2012 starts on the 19th and March 2015 ends on the 19th, so both are flagged as partial. All timestamps are treated as supplied; the timezone is unknown.

**Statistical rules.** Descriptive statistics report mean, median, standard deviation, quantiles and skewness. The daily traffic-to-order relationship uses Spearman rank correlation as the primary measure, with Pearson for comparison. The 2013 versus 2014 revenue comparison uses a two-sided Mann-Whitney U test and a rank-biserial effect size. Product units versus product refund rate uses Spearman correlation with n = 4. Every result is an association.

# 4. Findings for the eight questions

## Q1. How does revenue change over time?

**Definition and calculation.** Gross revenue is the sum of order revenue by calendar month; order count is unique orders in the month. Average daily revenue divides monthly revenue by observed calendar days.

![Monthly revenue and orders](../outputs/figures/01_monthly_revenue_orders.png)

*Figure 1. Monthly gross revenue and orders, March 2012 to March 2015. Bars marked with an asterisk are partial months.*

**Table 3. Selected monthly results**

| Month | Status | Sessions | Orders | Gross revenue | Conversion |
|---|---|---:|---:|---:|---:|
| March 2012 | Partial, starts 19 March | 1,879 | 60 | $2,999.40 | 3.19% |
| April 2012 | Lowest full month | 3,734 | 99 | $4,949.01 | 2.65% |
| December 2014 | Highest full month | 29,722 | 2,314 | $144,823.02 | 7.79% |
| March 2015 | Partial, ends 19 March | 15,083 | 1,254 | $78,951.07 | 8.31% |

**Interpretation.** Monthly revenue and orders trended upward across the 37 months, with month-to-month dips, reaching $144,823.02 in December 2014 before the partial final month. The first and last months cover 13 and 19 days and are not comparable with full months. The full monthly table is in `outputs/tables/monthly_performance.csv`.

## Q2. Which products generate the highest sales?

**Definition and calculation.** Product revenue is the sum of item revenue by product; units are item rows. Revenue share is product revenue divided by total item revenue.

![Top products by revenue](../outputs/figures/02_top_products_revenue.png)

*Figure 2. Gross revenue, revenue share and units by product.*

**Table 4. Product performance**

| Product | Units | Gross revenue | Revenue share | Refunds | Refund value | Refund rate |
|---|---:|---:|---:|---:|---:|---:|
| The Original Mr. Fuzzy | 24,226 | $1,211,057.74 | 62.47% | 1,237 | $61,837.63 | 5.11% |
| The Forever Love Bear | 5,796 | $347,702.04 | 17.94% | 129 | $7,738.71 | 2.23% |
| The Birthday Sugar Panda | 4,985 | $229,260.15 | 11.83% | 301 | $13,842.99 | 6.04% |
| The Hudson River Mini bear | 5,018 | $150,489.82 | 7.76% | 64 | $1,919.36 | 1.28% |

**Interpretation.** Original Mr. Fuzzy generated $1,211,057.74, or 62.47% of gross revenue, from 24,226 units. The remaining three products each contributed between 7.76% and 17.94% of revenue. The extract contains four products, so "top five" is the full catalogue here.

## Q3. What are the customer purchasing patterns?

**Definition and calculation.** Items per order uses `items_purchased`. Order sequence is the cumulative order count within the internal customer identifier. Weekday and hour use order timestamps as supplied.

**Table 5. Single and multi-item orders**

| Order type | Orders | Order share | Gross revenue | Average order value |
|---|---:|---:|---:|---:|
| Single item | 24,601 | 76.13% | $1,250,207.99 | $50.82 |
| Multi item | 7,712 | 23.87% | $688,301.76 | $89.25 |

**Table 6. Orders by weekday**

| Weekday | Orders | Order share | Gross revenue |
|---|---:|---:|---:|
| Monday | 5,662 | 17.52% | $339,922.02 |
| Tuesday | 5,320 | 16.46% | $321,095.80 |
| Wednesday | 5,499 | 17.02% | $328,326.21 |
| Thursday | 5,414 | 16.75% | $325,364.67 |
| Friday | 5,571 | 17.24% | $332,927.37 |
| Saturday | 2,309 | 7.15% | $138,053.34 |
| Sunday | 2,538 | 7.85% | $152,820.34 |

![Weekday and hour order heatmap](../outputs/figures/09_weekday_hour_heatmap.png)

*Figure 3. Orders by weekday and hour. The peak cell is outlined.*

**Interpretation.** Average order value is $59.99 against a median of $49.99, and orders average 1.24 items. Multi-item orders are 23.87% of orders and average $89.25. Weekends carry 15.00% of orders, Friday at 11:00 is the busiest weekday-hour cell with 429 orders, and 31,696 orders are first orders for their customer identifier while 617 are later orders.

## Q4. Which marketing channels attract the most sessions?

**Definition and calculation.** Sessions are unique session identifiers. Conversion is ordering sessions divided by sessions in the group. Revenue per session is gross revenue divided by sessions. Missing UTM fields are labelled `direct/unknown`.

![Sessions and conversion by marketing source](../outputs/figures/03_sessions_conversion_by_channel.png)

*Figure 4. Sessions and conversion rate by marketing source.*

**Table 7. Performance by marketing source**

| Source | Sessions | Session share | Ordering sessions | Conversion | Gross revenue | Revenue per session |
|---|---:|---:|---:|---:|---:|---:|
| gsearch | 316,035 | 66.83% | 21,333 | 6.75% | $1,276,144.89 | $4.04 |
| direct/unknown | 83,328 | 17.62% | 6,118 | 7.34% | $371,433.03 | $4.46 |
| bsearch | 62,823 | 13.29% | 4,519 | 7.19% | $268,672.50 | $4.28 |
| socialbook | 10,685 | 2.26% | 343 | 3.21% | $22,259.33 | $2.08 |

Campaign, content and referrer results add detail:

- **Campaign:** nonbrand supplies 337,615 sessions (71.40%) at 6.71% conversion. Brand supplies 41,243 sessions (8.72%) at 7.79%. Desktop-targeted supplies 5,590 sessions at 5.15%, and pilot supplies 5,095 sessions at 1.08%.
- **Content:** `b_ad_2` converts at 8.86% on 7,914 sessions; `social_ad_1` converts at 1.08% on 5,095 sessions. The largest content group, `g_ad_1`, has 282,706 sessions and 6.66% conversion.
- **Referrer:** `https://www.gsearch.com` appears on 351,237 sessions at 6.79% conversion; `https://www.bsearch.com` on 71,032 at 7.41%; `https://www.socialbook.com` on 10,685 at 3.21%; `direct/unknown` on 39,917 at 7.15%.

**Interpretation.** Gsearch supplies 66.83% of sessions and converts at 6.75%. Bsearch is much smaller but converts at 7.19%, while Socialbook converts at 3.21%. The direct/unknown group is a label for incomplete attribution, and the campaign, content and referrer patterns mirror the source-level gaps.

## Q5. How does website traffic differ between mobile and desktop?

**Definition and calculation.** Metrics use the recorded device type: sessions, ordering sessions, conversion, gross revenue and revenue per session.

![Device comparison](../outputs/figures/04_device_comparison.png)

*Figure 5. Sessions, conversion rate and gross revenue per session by device.*

**Table 8. Performance by device**

| Device | Sessions | Session share | Ordering sessions | Conversion | Gross revenue | Revenue per session |
|---|---:|---:|---:|---:|---:|---:|
| desktop | 327,027 | 69.16% | 27,805 | 8.50% | $1,665,757.84 | $5.09 |
| mobile | 145,844 | 30.84% | 4,508 | 3.09% | $272,751.91 | $1.87 |

**Interpretation.** Mobile accounts for 30.84% of sessions and 14.07% of gross revenue. Its conversion rate of 3.09% is 5.41 percentage points below desktop, and its revenue per session is $3.22 lower. The data show an association with device type and do not identify the reason for the gap.

## Q6. What proportion of sessions results in orders?

**Definition and calculation.** Overall conversion is ordering sessions divided by total sessions. Monthly conversion applies the same formula within each month. Ordering sessions are unique sessions with an order.

![Conversion rate over time](../outputs/figures/05_conversion_rate_over_time.png)

*Figure 6. Monthly session-to-order conversion rate against the overall rate.*

**Interpretation.** Overall, 32,313 of 472,871 sessions resulted in an order, a conversion rate of **6.83%**. Monthly conversion rose from 3.19% in the partial first month to a peak of 8.70% in February 2015 and was 8.31% in the partial final month. The dashed line in Figure 6 marks the overall rate of 6.83%.

## Q7. Which products have the highest refund activity?

**Definition and calculation.** Refund count is refunded items, refund value is the sum of refund amounts, and refund rate is refunded items divided by items sold. Refunds are joined to products through the order-item key.

![Refund rate by product](../outputs/figures/06_refund_rate_by_product.png)

*Figure 7. Refund rate, refund count and refund value by product.*

**Table 9. Refund activity**

| Product | Items sold | Refunds | Refund rate | Refund value | Refund value / product revenue |
|---|---:|---:|---:|---:|---:|
| The Birthday Sugar Panda | 4,985 | 301 | 6.04% | $13,842.99 | 6.04% |
| The Original Mr. Fuzzy | 24,226 | 1,237 | 5.11% | $61,837.63 | 5.11% |
| The Forever Love Bear | 5,796 | 129 | 2.23% | $7,738.71 | 2.23% |
| The Hudson River Mini bear | 5,018 | 64 | 1.28% | $1,919.36 | 1.28% |
| **All products** | **40,025** | **1,731** | **4.32%** | **$85,338.69** | **4.40%** |

**Interpretation.** There were 1,731 refunded items worth $85,338.69, equal to 4.32% of items sold and 4.40% of gross revenue. Birthday Sugar Panda had the highest product refund rate at 6.04%; Original Mr. Fuzzy had the largest refund value at $61,837.63, which is 72.46% of all refund value. Products launched at different dates, so exposure periods are not equal.

## Q8. How do new and returning sessions differ?

**Definition and calculation.** Groups use `is_repeat_session`. Conversion, revenue per session and pageviews per session use the same session-level rules as earlier questions. Pageviews per session is restricted to sessions with pageview coverage.

![New versus returning sessions](../outputs/figures/08_new_vs_returning_sessions.png)

*Figure 8. New and returning sessions: volume, conversion, revenue per session and pageviews per session.*

**Table 10. New and returning sessions**

| Session type | Sessions | Session share | Ordering sessions | Conversion | Gross revenue | Revenue per session | Pageviews per session* |
|---|---:|---:|---:|---:|---:|---:|---:|
| New | 394,318 | 83.39% | 26,164 | 6.64% | $1,566,274.92 | $3.97 | 2.44 |
| Returning | 78,553 | 16.61% | 6,149 | 7.83% | $372,234.83 | $4.74 | 2.71 |

\* Pageviews per session uses 354,516 new and 67,440 returning sessions with coverage, 421,956 in total. The pageview file ends on 16 January 2015.

**Interpretation.** Returning sessions are 16.61% of traffic, convert at 7.83% against 6.64% for new sessions, and produce $4.74 per session against $3.97. Their pageviews per session are also higher on the covered subset. By customer identifier, only 617 of 32,313 orders (1.91%) are later orders, so repeat purchasing is thin even though returning sessions convert better.

# 5. Statistical analysis

## 5.1 Descriptive statistics

**Table 11. Descriptive statistics**

| Measure | n | Mean | Median | Standard deviation | Q1 | Q3 | Skewness | Minimum | Maximum |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Order value (USD) | 32,313 | 59.99 | 49.99 | 17.81 | 49.99 | 59.99 | 1.34 | 29.99 | 109.98 |
| Items per order | 32,313 | 1.24 | 1.00 | 0.43 | 1.00 | 1.00 | 1.23 | 1.00 | 2.00 |
| Sessions per day | 1,096 | 431.45 | 338.00 | 366.39 | 201.75 | 628.00 | 5.28 | 40.00 | 5,175.00 |
| Pageviews per session* | 421,956 | 2.49 | 2.00 | 1.80 | 1.00 | 3.00 | 1.20 | 1.00 | 7.00 |

\* Covered sessions only.

All four measures are right-skewed. Daily sessions are the most skewed, with mean 431.45 against median 338.00 and skewness 5.28. Order value has mean $59.99 against median $49.99. These gaps support reporting medians for typical values and using totals or means for revenue and rate calculations.

## 5.2 Daily website traffic and orders

![Daily traffic and orders](../outputs/figures/07_traffic_vs_orders.png)

*Figure 9. Daily sessions and orders with a fitted linear line, 1,096 calendar days.*

**Table 12. Correlation between daily sessions and daily orders**

| Method | Statistic | n | p-value | Reading |
|---|---:|---:|---:|---|
| Spearman rank | 0.953 | 1,096 | < 0.001 | Primary measure; robust to skew in daily sessions |
| Pearson | 0.956 | 1,096 | < 0.001 | Linear comparison |

**Result.** Daily sessions and orders have a Spearman correlation of **0.953** (n = 1,096, p < 0.001) and a Pearson correlation of **0.956** (p < 0.001).

**Assumption and limitation.** Correlation assumes paired observations, which hold at the calendar-day grain. It does not assume normality, and the rank measure is used because daily sessions are skewed. Both series trend upward over the period, so the shared time trend can inflate the coefficient. The result supports an association between traffic and orders. It does not show that an extra session causes an extra order.

## 5.3 Sales performance across periods: 2013 versus 2014

**Table 13. Full-year comparison**

| Metric | 2013 | 2014 | Change | Change (%) |
|---|---:|---:|---:|---:|
| Sessions | 112,781 | 233,422 | 120,641 | 106.97% |
| Orders | 7,447 | 16,860 | 9,413 | 126.40% |
| Gross revenue | $393,247.87 | $1,075,612.19 | $682,364.32 | 173.52% |
| Average order value | $52.81 | $63.80 | $10.99 | 20.81% |
| Conversion rate | 6.60% | 7.22% | 0.62 pp | 9.39% |

**Test choice.** Daily gross revenue is skewed and has outliers, so a rank-based test is more appropriate than a t-test. A two-sided Mann-Whitney U test compares 365 days in 2013 with 365 days in 2014. The effect size is the rank-biserial correlation, 2U/(n1 x n2) - 1 for 2013 versus 2014.

**Table 14. Mann-Whitney U test**

| Test | n 2013 | n 2014 | U | p-value | Rank-biserial | Median daily revenue 2013 | Median daily revenue 2014 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mann-Whitney U | 365 | 365 | 10,063.5 | < 0.001 | -0.849 | $1,009.80 | $2,855.39 |

**Result.** Gross revenue rose **173.52%** from 2013 to 2014, orders rose **126.40%**, sessions rose **106.97%**, average order value rose **20.81%**, and conversion rose from **6.60%** to **7.22%**. The daily revenue distribution in 2014 is higher than in 2013 (U = 10,063.5, p < 0.001, rank-biserial = -0.849; the negative sign means the 2013 sample tends to be lower).

**Assumption and limitation.** Mann-Whitney assumes independent observations and an ordinal or continuous outcome. Daily revenue is discrete in cents and dependent over time, which is a limitation. The test does not control for trend, seasonality, product launches or changes in marketing mix. The result describes a difference between the two full years and does not attribute it to a specific action.

## 5.4 Product sales and refund rates

![Units sold and refund rate by product](../outputs/figures/10_product_units_refund_rate.png)

*Figure 10. Units sold against refund rate for the four products.*

**Table 15. Spearman correlation between units sold and refund rate**

| Measure | n | Spearman rho | p-value |
|---|---:|---:|---:|
| Units sold versus refund rate | 4 | -0.200 | 0.80 |

**Result.** The rank correlation is **-0.200** with **n = 4** and **p = 0.80**. There is no reliable monotonic association in this set.

**Assumption and limitation.** Spearman correlation assumes independent paired observations. With four products, the test has very low power, and the products differ in launch date, price and time at risk. The result should not be generalised to a larger catalogue. Product-level refund rates are more useful descriptively than as evidence of a relationship.

# 6. Insights and recommendations

The six insights are ordered by the expected business value of the action and the directness of the available measure. Each includes a success measure. None of the findings establishes causation.

## 6.1 Close the mobile conversion gap

**Finding.** Mobile accounts for 145,844 sessions (30.84%) but converts at 3.09% against 8.50% on desktop, a gap of 5.41 percentage points. Mobile revenue per session is $1.87 against $5.09, and mobile contributes 14.07% of gross revenue.

**Evidence.** Figure 5; `outputs/tables/device_performance.csv`.

**Why it matters.** Almost one in three sessions is mobile. A higher mobile completion rate could add orders from existing traffic, while the data do not show whether the gap comes from checkout friction, audience mix or another factor.

**Recommended action.** Audit the mobile product, cart and payment steps, then run a controlled checkout improvement test. Segment mobile results by source before and after the change.

**How to judge success.** Compare mobile conversion and revenue per session with the pre-test baseline after four to eight weeks. Use desktop conversion as a guardrail and track checkout errors.

## 6.2 Build a repeat-purchase programme

**Finding.** Returning sessions are 16.61% of traffic, convert at 7.83% against 6.64%, and produce $4.74 per session against $3.97. Pageviews per session are 2.71 against 2.44 on covered sessions. Only 617 of 32,313 orders (1.91%) are later orders by an existing customer identifier.

**Evidence.** Figure 8; `outputs/tables/repeat_session_performance.csv`; `outputs/tables/customer_order_sequence.csv`.

**Why it matters.** Returning sessions are the higher-value segment, but repeat buying is a small part of total orders. A retention programme addresses a measured gap.

**Recommended action.** Introduce a post-purchase sequence with delivery follow-up, product care, a second-purchase prompt and a win-back message. Keep returning visitors in a separate remarketing audience and test a loyalty offer against a holdout.

**How to judge success.** Track returning-session share, conversion and revenue per session, plus the share of orders from repeat customers. Check that first-order conversion and discount cost are not worse.

## 6.3 Protect Original Mr. Fuzzy and investigate Birthday Sugar Panda

**Finding.** Original Mr. Fuzzy generates $1,211,057.74 (62.47% of gross revenue) from 24,226 units and accounts for $61,837.63 (72.46%) of refund value. Birthday Sugar Panda has the highest product refund rate at 6.04%, with 301 refunds worth $13,842.99, against 4.32% overall.

**Evidence.** Figures 2 and 7; `outputs/tables/product_performance.csv`.

**Why it matters.** Revenue is concentrated in one product, and two products account for most refund value. A quality or availability problem on either product would be visible in the headline numbers.

**Recommended action.** Protect availability and page quality for Original Mr. Fuzzy. For Birthday Sugar Panda, review product descriptions, sizing, packaging and batch records where available, and test a clearer pre-purchase checklist.

**How to judge success.** Monitor units, revenue and refund rate by product each month. A useful result would be a lower Panda refund rate without a fall in its conversion or revenue.

## 6.4 Audit Socialbook before increasing spend

**Finding.** Gsearch supplies 66.83% of sessions at 6.75% conversion and $4.04 revenue per session. Bsearch supplies 13.29% at 7.19% conversion and $4.28 per session. Socialbook supplies 2.26% at 3.21% conversion and $2.08 per session.

**Evidence.** Figure 4; `outputs/tables/channel_performance.csv`; `outputs/tables/campaign_performance.csv`.

**Why it matters.** Socialbook's conversion rate is less than half the overall rate of 6.83%. The channel is small enough to audit without disrupting most of the business. The direct/unknown group is not a confirmed channel and is excluded from budget conclusions.

**Recommended action.** Review Socialbook targeting, creative and landing-page match. Run a controlled budget test toward the better-converting search segment with a holdout, and track spend alongside revenue.

**How to judge success.** Compare conversion and revenue per session by source before and after the test. A useful result would be higher Socialbook conversion or better blended revenue per session without a fall in total orders.

## 6.5 Use full-month metrics to manage growth

**Finding.** From 2013 to 2014, gross revenue rose 173.52% to $1,075,612.19, orders rose 126.40%, sessions rose 106.97%, average order value rose 20.81% and conversion rose from 6.60% to 7.22%. December 2014 was the highest full month at $144,823.02. The 2014 daily revenue distribution is higher than 2013 (Mann-Whitney p < 0.001, rank-biserial -0.849).

**Evidence.** Figures 1 and 6; `outputs/tables/period_comparison.csv`; `outputs/tables/period_test.csv`.

**Why it matters.** Revenue growth coincided with more traffic, more orders and a higher average order value. Managing on sessions alone would miss the conversion and order-value parts of that result.

**Recommended action.** Keep experimentation in acquisition and conversion, and review performance on full-month revenue, orders, average order value and conversion. Use 2014 seasonality as a planning baseline. Exclude partial months from peak and trend claims.

**How to judge success.** Compare each full month with the same month a year earlier. A useful result would be revenue and order growth with conversion at or above the 2014 level.

## 6.6 Schedule around weekday demand

**Finding.** Weekends produce 4,847 orders (15.00%); weekdays produce 27,466 (85.00%). Friday at 11:00 is the busiest weekday-hour cell with 429 orders. The 11:00 hour has 2,194 orders, followed by 15:00 with 2,188 and 12:00 with 2,172.

**Evidence.** Figure 3; `outputs/tables/weekday_hour_orders.csv`; `outputs/tables/hour_summary.csv`.

**Why it matters.** Campaign launches, support cover and stock checks can be aligned with the hours when orders are concentrated. The timezone is not documented, so the clock hours need confirmation before staffing changes.

**Recommended action.** Schedule paid campaigns, email sends and support cover for weekday late morning and afternoon. Test a small weekend promotion against a holdout before committing budget.

**How to judge success.** Compare orders, conversion and revenue by weekday and hour block over four to six weeks. A useful result would be higher weekend or off-peak conversion without lower weekday orders.

# 7. Limitations

- **No data dictionary.** Field meanings were inferred from names, units and checks. The `direct/unknown` label, the US dollar assumption and the revenue definition should be confirmed against the official dictionary.
- **Truncated pageviews.** The file stops at 1,048,575 rows on 16 January 2015. Pageviews per session covers 421,956 sessions and excludes 50,915 later sessions.
- **No operating costs.** `cogs_usd` is present, but operating costs are absent. Gross and net revenue are not profit.
- **Partial months.** March 2012 and March 2015 are partial. They are marked and excluded from full-month peak claims.
- **No timezone.** Hour-of-day results use the timestamps as recorded. Local time is unconfirmed.
- **Incomplete marketing attribution.** Of 472,871 sessions, 83,328 lack UTM fields and 39,917 lack a referrer. The `direct/unknown` label mixes direct and unattributed traffic.
- **Few products.** There are four products, with different launch dates and exposure periods. The product-level correlation has very low power.
- **Refund timing.** Refunds run to 1 April 2015, 13 days beyond the last order. Product refund rates are not adjusted for time at risk.
- **Unobserved customers.** Customer identifiers are internal, and sessions are not independent observations of people. Repeat orders are represented by 617 later orders.
- **Association, not causation.** Traffic, conversion, device, source and time patterns are observational. The tests do not control for all differences between groups.

# 8. How to reproduce

The project uses Python 3.14.3 on Windows 11. The tested package versions are in `requirements.lock.txt`; minimum versions are in `requirements.txt`.

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python scripts\00_inspect.py
python -m nbconvert --to notebook --execute --inplace notebooks\01_maven_eda.ipynb
python scripts\01_validate.py
python scripts\02_build_report.py
```

**macOS or Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/00_inspect.py
python -m nbconvert --to notebook --execute --inplace notebooks/01_maven_eda.ipynb
python scripts/01_validate.py
python scripts/02_build_report.py
```

The six supplied CSV files must be placed in `data/raw/`. They are gitignored and are not stored in the repository. `scripts/00_inspect.py` writes the data-quality evidence; the notebook writes processed data, aggregated tables and figures; `scripts/01_validate.py` recomputes headline numbers independently; `scripts/02_build_report.py` converts this Markdown report to HTML and prints the PDF with Microsoft Edge or Google Chrome. WeasyPrint was attempted first on this Windows machine but could not load the required Pango library, so the browser route was used.

The full output inventory is listed in `README.md`. No customer identifiers appear in the report tables or figures.
