# Video script and demo order

**Target length:** 7 minutes 30 seconds to 8 minutes.  
**Format:** Screen recording with the executed notebook, selected report figures and the report PDF.  
**Audience:** Management and the AnalystLab Africa assessor.  
**Pace:** About 135 to 145 words per minute. The timings are guides.

## Before recording

1. Open `notebooks/01_maven_eda.ipynb` at the top.
2. Have the report PDF and these figures ready in separate tabs:
   - `outputs/figures/01_monthly_revenue_orders.png`
   - `outputs/figures/04_device_comparison.png`
   - `outputs/figures/08_new_vs_returning_sessions.png`
   - `outputs/figures/09_weekday_hour_heatmap.png`
3. Use a clean browser or terminal with notifications off. Do not show `user_id` or `website_session_id`.
4. The demo order is **order 1**. Run the code below live and show only the listed display columns. Do not save a screenshot that contains user or session identifiers.

## 0:00 to 0:30 - Opening

"Hello. I am Nathan Okello, and this is my AnalystLab Africa Week 2 Track 2 project on Maven Fuzzy Factory.

The company wants to understand website performance, customer behaviour, marketing sources and refunds. I analysed six supplied tables in Python, covering 472,871 sessions, 32,313 orders and 1,731 refunds. This recording follows my report and highlights six practical findings."

## 0:30 to 1:10 - Data quality

"First, can the files be trusted?

The pageview file has exactly 1,048,575 data rows. That is the maximum a spreadsheet can hold with one header row. pandas loaded the same count, so the file was not cut off during import. It was already cut off on disk.

Pageviews stop on 16 January 2015, while sessions and orders continue to 19 March 2015. That leaves 50,915 sessions without pageview coverage. I kept them in session analysis and limited pageviews per session to the 421,956 covered sessions.

The data dictionary was not in the supplied folder. I documented field meanings from the file names, dollar units and cross-table checks. Order revenue equals the sum of item prices for every order. That remains a documented assumption."

## 1:10 to 1:45 - Preparation and method

"I did not edit the raw files. The cleaning code parses timestamps, casts identifiers and flags to integers, and labels missing marketing fields as `direct/unknown`. No rows were dropped. About 17.6 percent of sessions have no marketing source, so that group stays visible rather than being guessed. I excluded a second refunds file because it is byte-identical to the main one.

The analysis follows the eight questions in the brief. Revenue means gross order revenue before refunds; net revenue is shown separately."

## 1:45 to 2:30 - Q1 revenue trend and Q2 products

*Show Figure 01.*

"Question one: revenue and orders trend upward from March 2012 to March 2015, with month-to-month dips. December 2014 was the strongest full month at $144,823.02 from 2,314 orders. The first and last months are partial and are marked with a star.

From 2013 to 2014, revenue rose 173.52 percent to $1,075,612.19. Orders rose 126.40 percent, sessions rose 106.97 percent, and average order value rose from $52.81 to $63.80.

*Show Figure 02.*

"Question two: that revenue is concentrated. Original Mr. Fuzzy generated $1,211,057.74, or 62.47 percent of revenue, from 24,226 units. That is efficient, and it is also a risk."

## 2:30 to 3:20 - Q3 buying patterns and demo order

*Show Figure 09.*

"Question three: average order value is $59.99, but the median is $49.99, so larger orders pull the mean up. Orders average 1.24 items. Multi-item orders are 23.87 percent of orders and average $89.25, against $50.82 for single-item orders.

Weekends produce 15.00 percent of orders. Friday at 11:00 is the busiest weekday-hour cell with 429 orders.

Here is one order to show how the tables join."

*Run in a temporary notebook cell or terminal:*

```python
DEMO_ORDER_ID = 1

demo = (
    cleaned["orders"]
    .query("order_id == @DEMO_ORDER_ID")
    .merge(cleaned["order_items"], on="order_id", suffixes=("_order", "_item"))
    .merge(cleaned["products"], on="product_id", how="left")
    .loc[:, [
        "order_id",
        "created_at_order",
        "product_name",
        "items_purchased",
        "price_usd_order",
    ]]
)
demo
```

"Orders join to order items through order ID, and items join to products through product ID. I am showing only the order, timestamp, product, item count and revenue. User and session identifiers are left out."

## 3:20 to 4:15 - Q4 channels, Q5 device and Q6 conversion

*Show Figure 03.*

"Question four: Gsearch brings 66.83 percent of sessions and converts at 6.75 percent. Bsearch is smaller at 13.29 percent, but converts at 7.19 percent and produces $4.28 per session against $4.04 for Gsearch. Socialbook brings 2.26 percent of sessions and converts at 3.21 percent.

*Show Figure 04.*

"Question five: mobile is 30.84 percent of sessions but converts at 3.09 percent against 8.50 percent on desktop. Mobile revenue per session is $1.87 against $5.09. That gap affects almost one in three sessions.

Question six: overall conversion is 32,313 ordering sessions divided by 472,871 sessions, or 6.83 percent. The monthly trend rose from 3.19 percent in the partial first month to 8.31 percent in the partial final month."

## 4:15 to 5:05 - Q7 refunds and Q8 new versus returning

*Show Figure 06.*

"Question seven: 1,731 refunds were worth $85,338.69, or 4.32 percent of items sold and 4.40 percent of gross revenue. Original Mr. Fuzzy accounts for 72.46 percent of refund value because it sells the most. Birthday Sugar Panda has the highest rate at 6.04 percent. Hudson River Mini bear has the lowest at 1.28 percent. Products launched at different times, so these rates are descriptive.

*Show Figure 08.*

"Question eight: returning sessions are 16.61 percent of traffic, convert at 7.83 percent against 6.64 percent, and produce $4.74 per session against $3.97. Pageviews per session are 2.71 against 2.44 on covered sessions.

One caution: by customer identifier, only 617 orders, or 1.91 percent, are later orders rather than a first order. Returning traffic looks valuable, but repeat buying is thin."

## 5:05 to 5:55 - Statistical checks

*Show the statistical tables.*

"All four descriptive measures are right-skewed. Daily sessions have a mean of 431 but a median of 338 and a skewness of 5.28, so I use medians where skew is heavy.

Across 1,096 days, daily sessions and orders have a Spearman correlation of 0.953 and a Pearson correlation of 0.956, both with p below 0.001. This is a strong association. It is not evidence of causation, because both series trend upward over time.

For 2013 versus 2014 daily revenue, I used a Mann-Whitney U test because daily revenue is skewed with outliers. U is 10,063.5, p is below 0.001, and the rank-biserial effect is negative 0.849, meaning the 2013 sample tends to be lower. The test does not adjust for trend, seasonality or product launches.

For units sold versus refund rate across four products, Spearman rho is negative 0.20, p equals 0.80. With four products, there is no reliable monotonic pattern."

## 5:55 to 7:05 - Recommendations

*Return to the insights page in the report.*

"I have six recommendations, ordered by business value.

One: fix the mobile purchase path. Judge it on mobile conversion and revenue per session against a pre-test baseline, with desktop as a guardrail.

Two: build retention through post-purchase and win-back messages. Track returning-session conversion, revenue per session and the share of orders from repeat customers.

Three: protect Original Mr. Fuzzy and investigate Birthday Sugar Panda. Watch product-level refund rates and availability, and test clearer product information.

Four: audit Socialbook targeting and landing pages before adding spend. Use a controlled budget test and compare conversion and revenue per session by source.

Five: keep the growth programme, but judge it on full-month revenue, orders and conversion, not traffic alone.

Six: schedule campaigns and support for weekday late morning and afternoon, test weekend activity against a holdout, and confirm the timezone first."

## 7:05 to 7:30 - Limitations and close

"The main limitations are the missing data dictionary, truncated pageviews, unknown timezone, incomplete attribution, different product exposure periods and only four products. Operating costs are absent, so this is not a profit analysis. All results are associations.

The notebook runs from top to bottom, and the validation script recomputes the headline numbers independently.

Thank you. My name is Nathan Okello."
