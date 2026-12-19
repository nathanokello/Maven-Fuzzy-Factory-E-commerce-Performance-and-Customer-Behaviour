# KPI definitions

All calculations use the cleaned tables in `data/processed/` or the equivalent in-memory frames. Published tables are aggregated and contain no customer identifiers.

The supplied data dictionary was not present in `data/raw/`. Field meanings below follow the field names, the `_usd` suffixes and the reconciliation checks in `docs/data_quality_summary.md`. In particular, `orders_mav.price_usd` is used as order-level gross revenue because it equals the sum of `order_items.price_usd` for every order.

| KPI | Formula | Source tables | Caveats |
|---|---|---|---|
| Sessions | Count of unique `website_session_id` | website_sessions | The session table has one row per session. |
| Ordering sessions | Count of unique `website_session_id` among orders | orders | Each ordering session has one order in this extract. |
| Conversion rate | Ordering sessions / total sessions | website_sessions, orders | Uses unique sessions in the denominator, as requested. Do not use pageviews. |
| Total orders | Count of unique `order_id` | orders | One row per order. |
| Items sold | Count of `order_item_id` rows | order_items | One row per item. Orders contain one or two items. |
| Gross revenue | Sum of `orders_mav.price_usd` | orders | Before refunds. Reconciled to item revenue with zero difference. |
| Refund count | Count of refund rows | order_item_refunds | One refund per refunded item in this extract. |
| Refund value | Sum of `refund_amount_usd` | order_item_refunds | Every refund equals its original item price. |
| Net revenue | Gross revenue minus refund value | orders, order_item_refunds | Not profit. No operating costs are available. |
| Average order value (AOV) | Mean of `orders_mav.price_usd` | orders | Skewed distribution; the median order value is also reported. |
| Items per order | Items sold / total orders | orders, order_items | Mean 1.24; median 1. |
| Multi-item order share | Orders with `items_purchased > 1` / total orders | orders | `items_purchased` matches the order-item row count for every order. |
| Product revenue | Sum of `order_items.price_usd` by `product_id` | order_items, products | Allocates revenue to each item, including the second item on multi-item orders. |
| Product units | Count of item rows by `product_id` | order_items, products | A two-item order contributes two units. |
| Product revenue share | Product revenue / total item revenue | order_items, products | Shares sum to 100%. |
| Refund rate by product | Refunded items / items sold for the product | order_items, order_item_refunds, products | Count-based. Products have different launch dates and exposure periods. |
| Refund value rate | Refund value / gross revenue | orders, order_item_refunds | Overall refund value rate. At product level it equals the count rate because each refund equals the item price. |
| Revenue per session | Gross revenue / sessions in the group | sessions, orders | Uses all sessions in the denominator, including non-ordering sessions. |
| Channel conversion rate | Ordering sessions in the channel / sessions in the channel | sessions, orders | Missing UTM source is labelled `direct/unknown`; it is not an inferred channel. |
| Session share | Group sessions / all sessions | sessions | Shares sum to 100% across the grouping variable. |
| Returning-session share | Sessions with `is_repeat_session = 1` / all sessions | website_sessions | This is a session flag, not the same as a repeat customer order. |
| Pageviews per session | Pageview rows / sessions with pageview coverage | pageviews, website_sessions | Restricted to sessions on or before 2015-01-16 because the pageview file is truncated. |
| Repeat-order share | Orders after a customer's first order / all orders | orders | Grouped with the internal `user_id`; only aggregate counts are published. |
| Average daily revenue | Monthly gross revenue / observed calendar days in the month | orders, website_sessions | First and last months are partial and are marked in tables and figures. |
| Weekend order share | Orders on Saturday or Sunday / all orders | orders | Uses timestamps exactly as supplied. Timezone is not documented. |

## Time conventions

- Timestamps are parsed with the supplied format `m/d/yyyy H:MM` and treated as naive timestamps.
- Monthly results use calendar months. March 2012 starts on 19 March and March 2015 ends on 19 March.
- Refund records run from 2012-04-06 to 2015-04-01. Refunds are joined to items for product analysis and are not reassigned to the original order month.

## Rounding

- Money is displayed to two decimal places.
- Percentages are displayed to two decimal places unless a chart axis uses whole percentages.
- Statistical results use three decimal places for correlation coefficients and scientific notation or `p < 0.001` for very small p-values.
- Underlying CSV tables retain full floating-point values.
