# Data quality summary

Generated from the supplied files on 2026-12-19 06:30 UTC by `scripts/00_inspect.py`.
All counts below come from reading the files with pandas. Files in `data/raw/` were not edited.

## 1. Source files and data dictionary

| Analysis table | Supplied file |
|---|---|
| `sessions` | `website_sessions.csv` |
| `pageviews` | `website_pageviews.csv` |
| `orders` | `orders_mav.csv` |
| `order_items` | `order_items.csv` |
| `refunds` | `order_item_refunds.csv` |
| `products` | `products.csv` |

No data dictionary CSV was present in `data/raw/` when this project was built. Field meanings below are interpretations from field names, units and cross-table checks. They are assumptions, not quotations from an official dictionary.

A second refunds file is byte-identical to the canonical file and was excluded from analysis.

## 2. Row-count reconciliation

The physical count is the number of newline-delimited records after the header. It is compared with the number of rows pandas loaded. A difference would indicate a parsing or truncation problem.

| Table       | File                   |   Physical data rows |   pandas rows |   Difference |   Exact duplicate rows |   Duplicate primary keys | Min date   | Max date   | At Excel data-row limit   |
|:------------|:-----------------------|---------------------:|--------------:|-------------:|-----------------------:|-------------------------:|:-----------|:-----------|:--------------------------|
| sessions    | website_sessions.csv   |               472871 |        472871 |            0 |                      0 |                        0 | 2012-03-19 | 2015-03-19 | False                     |
| pageviews   | website_pageviews.csv  |              1048575 |       1048575 |            0 |                      0 |                        0 | 2012-03-19 | 2015-01-16 | True                      |
| orders      | orders_mav.csv         |                32313 |         32313 |            0 |                      0 |                        0 | 2012-03-19 | 2015-03-19 | False                     |
| order_items | order_items.csv        |                40025 |         40025 |            0 |                      0 |                        0 | 2012-03-19 | 2015-03-19 | False                     |
| refunds     | order_item_refunds.csv |                 1731 |          1731 |            0 |                      0 |                        0 | 2012-04-06 | 2015-04-01 | False                     |
| products    | products.csv           |                    4 |             4 |            0 |                      0 |                        0 | 2012-03-19 | 2014-02-05 | False                     |

### Pageview truncation finding

`website_pageviews.csv` has 1,048,575 physical data rows, exactly the maximum number of data rows a worksheet can hold when one row is used for headers. pandas also loaded 1,048,575 rows, so the file is internally consistent but stops on 2015-01-16. Website sessions continue to 2015-03-19. There are 50,915 sessions and 4,341 orders after the pageview cutoff.

The pageview file was not used to estimate pageviews per session after the cutoff. No pageview rows were deleted. All sessions remain in session-level analysis.

## 3. Column types and missing values

Null counts are taken before cleaning. Marketing nulls are expected for some direct or organic sessions, but the supplied dictionary was unavailable, so the exact intended code is not confirmed.

| Table       | Column               | dtype   |   Nulls |   Null % |   Distinct non-null |
|:------------|:---------------------|:--------|--------:|---------:|--------------------:|
| sessions    | website_session_id   | int64   |       0 |     0    |              472871 |
| sessions    | created_at           | str     |       0 |     0    |              367237 |
| sessions    | user_id              | int64   |       0 |     0    |              394318 |
| sessions    | is_repeat_session    | int64   |       0 |     0    |                   2 |
| sessions    | utm_source           | str     |   83328 |    17.62 |                   3 |
| sessions    | utm_campaign         | str     |   83328 |    17.62 |                   4 |
| sessions    | utm_content          | str     |   83328 |    17.62 |                   6 |
| sessions    | device_type          | str     |       0 |     0    |                   2 |
| sessions    | http_referer         | str     |   39917 |     8.44 |                   3 |
| pageviews   | website_pageview_id  | int64   |       0 |     0    |             1048575 |
| pageviews   | created_at           | str     |       0 |     0    |              615935 |
| pageviews   | website_session_id   | int64   |       0 |     0    |              421956 |
| pageviews   | pageview_url         | str     |       0 |     0    |                  16 |
| orders      | order_id             | int64   |       0 |     0    |               32313 |
| orders      | created_at           | str     |       0 |     0    |               31572 |
| orders      | website_session_id   | int64   |       0 |     0    |               32313 |
| orders      | user_id              | int64   |       0 |     0    |               31696 |
| orders      | primary_product_id   | int64   |       0 |     0    |                   4 |
| orders      | items_purchased      | int64   |       0 |     0    |                   2 |
| orders      | price_usd            | float64 |       0 |     0    |                  10 |
| orders      | cogs_usd             | float64 |       0 |     0    |                  10 |
| order_items | order_item_id        | int64   |       0 |     0    |               40025 |
| order_items | created_at           | str     |       0 |     0    |               31572 |
| order_items | order_id             | int64   |       0 |     0    |               32313 |
| order_items | product_id           | int64   |       0 |     0    |                   4 |
| order_items | is_primary_item      | int64   |       0 |     0    |                   2 |
| order_items | price_usd            | float64 |       0 |     0    |                   4 |
| order_items | cogs_usd             | float64 |       0 |     0    |                   4 |
| refunds     | order_item_refund_id | int64   |       0 |     0    |                1731 |
| refunds     | created_at           | str     |       0 |     0    |                1729 |
| refunds     | order_item_id        | int64   |       0 |     0    |                1731 |
| refunds     | order_id             | int64   |       0 |     0    |                1723 |
| refunds     | refund_amount_usd    | float64 |       0 |     0    |                   4 |
| products    | product_id           | int64   |       0 |     0    |                   4 |
| products    | created_at           | str     |       0 |     0    |                   4 |
| products    | product_name         | str     |       0 |     0    |                   4 |

## 4. Duplicate checks

- Exact duplicate rows across the six canonical files: **0**.
- Duplicate primary keys across the six canonical files: **0**.
- Second refunds file: A second refunds file is byte-identical to the canonical file and was excluded from analysis.
- Repeated order timestamps: **741** orders share a timestamp with another order. They are not treated as duplicate orders because `order_id` differs and timestamps are recorded to the minute.

## 5. Key and relationship checks

| Check                                                       |   Result |   Expected | Note                                     | Pass   |
|:------------------------------------------------------------|---------:|-----------:|:-----------------------------------------|:-------|
| website_session_id unique in sessions                       |        0 |          0 |                                          | Yes    |
| website_pageview_id unique in pageviews                     |        0 |          0 |                                          | Yes    |
| order_id unique in orders                                   |        0 |          0 |                                          | Yes    |
| order_item_id unique in order_items                         |        0 |          0 |                                          | Yes    |
| order_item_refund_id unique in refunds                      |        0 |          0 |                                          | Yes    |
| product_id unique in products                               |        0 |          0 |                                          | Yes    |
| sessions with no order                                      |   440558 |            | Expected: most sessions do not order.    | Yes    |
| orders with no matching session                             |        0 |          0 |                                          | Yes    |
| orders with more than one row per session                   |        0 |          0 |                                          | Yes    |
| orders with no order-item rows                              |        0 |          0 |                                          | Yes    |
| order_items with no matching order                          |        0 |          0 |                                          | Yes    |
| order_items with no matching product                        |        0 |          0 |                                          | Yes    |
| products never sold                                         |        0 |          0 |                                          | Yes    |
| refunds with no matching order item                         |        0 |          0 |                                          | Yes    |
| refunds with an order_id that differs from the item's order |        0 |          0 |                                          | Yes    |
| refunds with no matching order                              |        0 |          0 |                                          | Yes    |
| pageviews with no matching session                          |        0 |          0 |                                          | Yes    |
| sessions up to the pageview cutoff with no pageview         |        0 |          0 | Supports the truncation finding.         | Yes    |
| sessions after the pageview cutoff                          |    50915 |            | No pageview rows exist after 2015-01-16. | Yes    |
| orders after the pageview cutoff                            |     4341 |            | Affected by the same coverage gap.       | Yes    |
| maximum order-item rows on one order                        |        2 |            | Orders contain one or two items.         | Yes    |

Every tested foreign key resolves to a parent row. The order-to-item relationship is one-to-many, and each session has at most one order in this extract.

## 6. Working field interpretations

These interpretations are used consistently in the code and report. They should be replaced with the official wording if the supplied dictionary becomes available.

### `website_sessions.csv`

| Field | Working interpretation |
|---|---|
| `website_session_id` | Unique website session identifier. Primary key. |
| `created_at` | Session start timestamp, supplied without a timezone. |
| `user_id` | Internal customer identifier. Used only for grouped analysis and never published. |
| `is_repeat_session` | 1 for a session flagged as returning, 0 for a new session. |
| `utm_source` | Marketing source code where present; null otherwise. |
| `utm_campaign` | Marketing campaign code where present; null otherwise. |
| `utm_content` | Marketing content or advert code where present; null otherwise. |
| `device_type` | Device category recorded for the session, desktop or mobile. |
| `http_referer` | Referring URL where present; null otherwise. |

### `website_pageviews.csv`

| Field | Working interpretation |
|---|---|
| `website_pageview_id` | Unique pageview identifier. Primary key. |
| `created_at` | Pageview timestamp, supplied without a timezone. |
| `website_session_id` | Session that produced the pageview. Foreign key to sessions. |
| `pageview_url` | Page path viewed. |

### `orders_mav.csv`

| Field | Working interpretation |
|---|---|
| `order_id` | Unique order identifier. Primary key. |
| `created_at` | Order timestamp, supplied without a timezone. |
| `website_session_id` | Session that placed the order. One order at most per session in this file. |
| `user_id` | Internal customer identifier. Not published. |
| `primary_product_id` | Product recorded as the order's primary product. |
| `items_purchased` | Number of item rows on the order; 1 or 2 in this extract. |
| `price_usd` | Order-level gross revenue in US dollars. Confirmed to equal the sum of item prices. |
| `cogs_usd` | Order-level cost of goods in US dollars. Not used for profit because operating costs are absent. |

### `order_items.csv`

| Field | Working interpretation |
|---|---|
| `order_item_id` | Unique order-item identifier. Primary key. |
| `created_at` | Order-item timestamp, supplied without a timezone. |
| `order_id` | Order that contains the item. Foreign key to orders. |
| `product_id` | Product purchased. Foreign key to products. |
| `is_primary_item` | 1 when the item is the order's primary item, 0 otherwise. |
| `price_usd` | Item-level gross revenue in US dollars. |
| `cogs_usd` | Item-level cost of goods in US dollars. |

### `order_item_refunds.csv`

| Field | Working interpretation |
|---|---|
| `order_item_refund_id` | Unique refund identifier. Primary key. |
| `created_at` | Refund timestamp, supplied without a timezone. |
| `order_item_id` | Refunded order item. Foreign key to order_items. |
| `order_id` | Order containing the refunded item. Foreign key to orders. |
| `refund_amount_usd` | Refunded value in US dollars. Equals the item price for every row. |

### `products.csv`

| Field | Working interpretation |
|---|---|
| `product_id` | Unique product identifier. Primary key. |
| `created_at` | Product launch timestamp, supplied without a timezone. |
| `product_name` | Product display name. |

## 7. Cleaning decisions

| issue                                           | where                                            |   count | decision                                                                      | reason                                                                                                                             |
|:------------------------------------------------|:-------------------------------------------------|--------:|:------------------------------------------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------|
| Missing marketing source, campaign and content  | website_sessions.csv                             |   83328 | Filled each field with 'direct/unknown'; no rows dropped                      | The brief allows explicit labelling for direct or organic traffic. Attribution is unknown without a supplied data dictionary.      |
| Missing referrer                                | website_sessions.csv                             |   39917 | Filled with 'direct/unknown'                                                  | Keeps the session in the denominator and avoids silently dropping traffic.                                                         |
| Missing all four marketing fields               | website_sessions.csv                             |   39917 | Grouped under 'direct/unknown'                                                | No marketing field is present; the group is labelled without inferring a specific channel.                                         |
| Missing UTM fields but a referrer is present    | website_sessions.csv                             |   43411 | Grouped under 'direct/unknown'; referrer retained                             | The missing UTM values cannot be reconstructed from the referrer without guessing.                                                 |
| Pageview rows at the spreadsheet data-row limit | website_pageviews.csv                            | 1048575 | Retained in full; treated as incomplete after 2015-01-16                      | The file has exactly 1,048,575 rows and stops while sessions continue, so pageviews per session is restricted to covered sessions. |
| Byte-identical duplicate refunds file           | data/raw/order_item_refunds (1).csv              |       1 | Excluded from analysis                                                        | The canonical file has the same SHA-256 hash; using both would duplicate every refund.                                             |
| Exact duplicate rows across analysis tables     | All six canonical CSV files                      |       0 | No rows removed                                                               | No exact duplicate records were found.                                                                                             |
| Duplicate primary keys                          | All six canonical CSV files                      |       0 | No rows removed                                                               | Every declared primary key is unique.                                                                                              |
| Timestamps stored as text                       | All six canonical CSV files                      | 1595519 | Converted to pandas datetime with the supplied format                         | Required for monthly, daily, weekday and hour analysis.                                                                            |
| Flags and identifiers read as numeric types     | sessions, orders, order_items, refunds, products |  546944 | Cast to integer types; flags kept as 0/1                                      | Keeps joins exact and avoids float identifiers.                                                                                    |
| Order revenue versus sum of item revenue        | orders_mav.csv and order_items.csv               |   32313 | Use orders.price_usd for order-level totals and item price for product totals | Maximum absolute difference per order is 0.00; the two measures reconcile.                                                         |
| Refund amount versus original item price        | order_item_refunds.csv and order_items.csv       |    1731 | Use refund_amount_usd for refund value                                        | Maximum absolute difference per refund is 0.00; every refund equals its item price.                                                |
| Refund dates after the final order date         | order_item_refunds.csv                           |      27 | Retained                                                                      | Refunds can occur after an order; these events are valid and are included in refund totals.                                        |
| Data dictionary not supplied                    | data/raw/                                        |       1 | Fields interpreted from names, units and cross-table checks                   | No official dictionary file was present. Interpretations and assumptions are listed in docs/data_quality_summary.md.               |

## 8. Residual limitations

- The data dictionary was not supplied, so field intent is checked against values rather than confirmed from documentation.
- The pageview extract is truncated at the spreadsheet row limit and covers sessions only to 2015-01-16.
- Times have no timezone. Hour-of-day results use the timestamps exactly as supplied.
- Marketing attribution is incomplete. Sessions without UTM values are grouped as `direct/unknown`, including some with a referrer.
- Refunds are recorded through 2015-04-01, while orders stop on 2015-03-19. Refund rates are not adjusted for different product exposure periods.
- The extract has four products, not a larger catalogue, so product-level correlations have very low power.
