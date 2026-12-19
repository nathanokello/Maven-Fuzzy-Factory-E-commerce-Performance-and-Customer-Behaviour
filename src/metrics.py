"""Business metrics, EDA tables and statistical tests.

All metrics use cleaned tables.  Published tables are aggregated and contain
no customer identifiers.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Mapping

import numpy as np
import pandas as pd
from scipy import stats

from .load import TABLES_DIR, ensure_output_dirs

WEEKDAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def _safe_div(numerator: float, denominator: float) -> float:
    return float(numerator) / float(denominator) if denominator else float("nan")


def _money(value: float) -> str:
    return f"${value:,.2f}"


def _count(value: float) -> str:
    return f"{int(value):,}"


def _pct(value: float) -> str:
    return f"{value * 100:.2f}%"


def session_order_frame(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """One row per session with order status and revenue."""
    sessions = data["sessions"][
        [
            "website_session_id",
            "created_at",
            "is_repeat_session",
            "utm_source",
            "utm_campaign",
            "utm_content",
            "device_type",
            "http_referer",
        ]
    ].copy()
    orders = data["orders"][["website_session_id", "order_id", "price_usd"]].copy()
    merged = sessions.merge(
        orders,
        on="website_session_id",
        how="left",
        validate="one_to_one",
    )
    merged["ordered"] = merged["order_id"].notna().astype("int64")
    merged["order_revenue"] = merged["price_usd"].fillna(0.0)
    return merged


def kpi_numbers(data: Mapping[str, pd.DataFrame]) -> dict:
    sessions = data["sessions"]
    orders = data["orders"]
    items = data["order_items"]
    refunds = data["refunds"]
    ordered_sessions = int(orders["website_session_id"].nunique())
    gross_revenue = float(orders["price_usd"].sum())
    refund_value = float(refunds["refund_amount_usd"].sum())
    items_sold = int(len(items))
    refund_count = int(len(refunds))
    values = {
        "total_sessions": int(len(sessions)),
        "unique_ordering_sessions": ordered_sessions,
        "total_orders": int(orders["order_id"].nunique()),
        "total_items_sold": items_sold,
        "gross_revenue": gross_revenue,
        "refund_count": refund_count,
        "refund_value": refund_value,
        "net_revenue": gross_revenue - refund_value,
        "average_order_value": float(orders["price_usd"].mean()),
        "overall_conversion_rate": _safe_div(ordered_sessions, len(sessions)),
        "multi_item_order_share": float((orders["items_purchased"] > 1).mean()),
        "items_per_order": _safe_div(items_sold, len(orders)),
        "refund_rate_units": _safe_div(refund_count, items_sold),
        "refund_value_rate": _safe_div(refund_value, gross_revenue),
        "repeat_session_share": float(sessions["is_repeat_session"].mean()),
        "sessions_min_date": sessions["created_at"].min().strftime("%Y-%m-%d"),
        "sessions_max_date": sessions["created_at"].max().strftime("%Y-%m-%d"),
        "orders_min_date": orders["created_at"].min().strftime("%Y-%m-%d"),
        "orders_max_date": orders["created_at"].max().strftime("%Y-%m-%d"),
        "refunds_min_date": refunds["created_at"].min().strftime("%Y-%m-%d"),
        "refunds_max_date": refunds["created_at"].max().strftime("%Y-%m-%d"),
        "pageviews_max_date": data["pageviews"]["created_at"].max().strftime("%Y-%m-%d"),
    }
    return values


def kpi_table(kpis: Mapping[str, float]) -> pd.DataFrame:
    definitions = {
        "total_sessions": ("Total sessions", "Count of unique website_session_id values."),
        "unique_ordering_sessions": ("Ordering sessions", "Unique sessions with at least one order."),
        "total_orders": ("Total orders", "Count of unique order_id values."),
        "total_items_sold": ("Items sold", "Count of order_item_id rows."),
        "gross_revenue": ("Gross revenue", "Sum of orders.price_usd before refunds."),
        "refund_count": ("Refunds", "Count of refund records, one per refunded item."),
        "refund_value": ("Refund value", "Sum of refund_amount_usd."),
        "net_revenue": ("Net revenue", "Gross revenue less refund value; not profit."),
        "average_order_value": ("Average order value", "Mean orders.price_usd."),
        "overall_conversion_rate": ("Session conversion rate", "Ordering sessions divided by total sessions."),
        "multi_item_order_share": ("Multi-item order share", "Orders with two items divided by all orders."),
        "items_per_order": ("Items per order", "Items sold divided by orders."),
        "refund_rate_units": ("Refund rate by units", "Refunded items divided by items sold."),
        "refund_value_rate": ("Refund value rate", "Refund value divided by gross revenue."),
        "repeat_session_share": ("Returning-session share", "Sessions flagged is_repeat_session = 1 divided by all sessions."),
        "sessions_min_date": ("First session date", "Earliest session timestamp."),
        "sessions_max_date": ("Last session date", "Latest session timestamp."),
        "orders_min_date": ("First order date", "Earliest order timestamp."),
        "orders_max_date": ("Last order date", "Latest order timestamp."),
        "refunds_min_date": ("First refund date", "Earliest refund timestamp."),
        "refunds_max_date": ("Last refund date", "Latest refund timestamp."),
        "pageviews_max_date": ("Last pageview date", "Latest pageview timestamp; pageview file is truncated here."),
    }
    rows = []
    for key, value in kpis.items():
        label, definition = definitions.get(key, (key, ""))
        if isinstance(value, str):
            formatted = value
        elif key in {"gross_revenue", "refund_value", "net_revenue", "average_order_value"}:
            formatted = _money(value)
        elif key in {
            "overall_conversion_rate",
            "multi_item_order_share",
            "refund_rate_units",
            "refund_value_rate",
            "repeat_session_share",
        }:
            formatted = _pct(value)
        elif isinstance(value, (float, np.floating)):
            formatted = f"{value:,.4f}"
        else:
            formatted = _count(value)
        rows.append({"metric": label, "key": key, "value": value, "formatted": formatted, "definition": definition})
    return pd.DataFrame(rows)


def monthly_performance(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    sessions = data["sessions"]
    orders = data["orders"]
    first_date = sessions["created_at"].min()
    last_date = sessions["created_at"].max()
    periods = pd.period_range(first_date, last_date, freq="M")
    session_month = sessions["created_at"].dt.to_period("M")
    order_month = orders["created_at"].dt.to_period("M")

    monthly = pd.DataFrame(index=periods)
    monthly.index.name = "month"
    monthly["sessions"] = session_month.value_counts().reindex(periods, fill_value=0).astype(int)
    monthly["orders"] = order_month.value_counts().reindex(periods, fill_value=0).astype(int)
    monthly["revenue"] = (
        orders.assign(month=order_month).groupby("month")["price_usd"].sum().reindex(periods, fill_value=0.0)
    )
    monthly["conversion_rate"] = monthly["orders"] / monthly["sessions"].replace(0, np.nan)
    monthly = monthly.reset_index()

    observed_days = []
    partial = []
    reason = []
    for row in monthly.itertuples(index=False):
        month_start = row.month.start_time.normalize()
        month_end = row.month.end_time.normalize()
        first_observed = max(month_start, first_date.normalize())
        last_observed = min(month_end, last_date.normalize())
        observed_days.append((last_observed - first_observed).days + 1)
        if row.month == periods[0]:
            partial.append(True)
            reason.append(f"Starts {first_date:%d %b %Y}")
        elif row.month == periods[-1]:
            partial.append(True)
            reason.append(f"Ends {last_date:%d %b %Y}")
        else:
            partial.append(False)
            reason.append("")
    monthly["observed_days"] = observed_days
    monthly["is_partial"] = partial
    monthly["partial_reason"] = reason
    monthly["average_daily_revenue"] = monthly["revenue"] / monthly["observed_days"]
    monthly["month_label"] = monthly["month"].dt.strftime("%b %Y")
    return monthly


def product_performance(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    items = data["order_items"].merge(data["products"], on="product_id", how="left", validate="many_to_one")
    refunds = data["refunds"][["order_item_id", "refund_amount_usd"]]
    joined = items.merge(refunds, on="order_item_id", how="left", validate="one_to_one")
    grouped = (
        joined.groupby(["product_id", "product_name"], as_index=False)
        .agg(
            units=("order_item_id", "size"),
            revenue=("price_usd", "sum"),
            orders_with_product=("order_id", "nunique"),
            refund_count=("order_item_refund_id", "count") if "order_item_refund_id" in joined.columns else ("refund_amount_usd", "count"),
            refund_value=("refund_amount_usd", "sum"),
        )
        .sort_values("revenue", ascending=False)
        .reset_index(drop=True)
    )
    # The refund identifier is not needed in the joined frame above.
    grouped["refund_count"] = grouped["refund_count"].astype(int)
    grouped["refund_value"] = grouped["refund_value"].fillna(0.0)
    grouped["refund_rate"] = grouped["refund_count"] / grouped["units"]
    grouped["refund_value_rate"] = grouped["refund_value"] / grouped["revenue"]
    grouped["revenue_share"] = grouped["revenue"] / grouped["revenue"].sum()
    grouped["average_item_price"] = grouped["revenue"] / grouped["units"]
    grouped["product_short"] = grouped["product_name"].str.replace("The ", "", regex=False)
    return grouped


def items_per_order(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    orders = data["orders"]
    grouped = (
        orders.groupby("items_purchased", as_index=False)
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"), average_order_value=("price_usd", "mean"))
        .sort_values("items_purchased")
    )
    grouped["order_share"] = grouped["orders"] / grouped["orders"].sum()
    grouped["order_type"] = np.where(grouped["items_purchased"] == 1, "Single item", "Multi item")
    return grouped


def customer_order_sequence(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    orders = data["orders"].sort_values(["created_at", "order_id"]).copy()
    orders["order_sequence"] = orders.groupby("user_id").cumcount() + 1
    orders["customer_order_type"] = np.where(orders["order_sequence"] == 1, "First order", "Later order")
    grouped = (
        orders.groupby("customer_order_type", as_index=False)
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"), average_order_value=("price_usd", "mean"))
    )
    grouped["order_share"] = grouped["orders"] / grouped["orders"].sum()
    return grouped


def weekday_hour_orders(data: Mapping[str, pd.DataFrame]) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    orders = data["orders"].copy()
    orders["weekday"] = orders["created_at"].dt.day_name()
    orders["hour"] = orders["created_at"].dt.hour
    counts = (
        orders.groupby(["weekday", "hour"], as_index=False)
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"))
    )
    full_index = pd.MultiIndex.from_product([WEEKDAY_ORDER, range(24)], names=["weekday", "hour"])
    counts = counts.set_index(["weekday", "hour"]).reindex(full_index, fill_value=0).reset_index()
    counts["orders"] = counts["orders"].astype(int)
    counts["order_share"] = counts["orders"] / counts["orders"].sum()

    weekday = (
        orders.groupby("weekday", as_index=False)
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"), average_order_value=("price_usd", "mean"))
    )
    weekday["weekday"] = pd.Categorical(weekday["weekday"], WEEKDAY_ORDER, ordered=True)
    weekday = weekday.sort_values("weekday").reset_index(drop=True)
    weekday["order_share"] = weekday["orders"] / weekday["orders"].sum()

    hour = (
        orders.groupby("hour", as_index=False)
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"), average_order_value=("price_usd", "mean"))
    )
    hour["order_share"] = hour["orders"] / hour["orders"].sum()
    return counts, weekday, hour


def dimension_performance(
    data: Mapping[str, pd.DataFrame],
    dimension: str,
    output_label: str,
) -> pd.DataFrame:
    sessions = data["sessions"][["website_session_id", dimension]].copy()
    orders = data["orders"][["website_session_id", "price_usd"]].copy()
    merged = sessions.merge(orders, on="website_session_id", how="left", validate="one_to_one")
    merged["ordered"] = merged["price_usd"].notna().astype(int)
    merged["order_revenue"] = merged["price_usd"].fillna(0.0)
    grouped = (
        merged.groupby(dimension, as_index=False)
        .agg(
            sessions=("website_session_id", "nunique"),
            ordering_sessions=("ordered", "sum"),
            revenue=("order_revenue", "sum"),
        )
    )
    grouped["conversion_rate"] = grouped["ordering_sessions"] / grouped["sessions"]
    grouped["revenue_per_session"] = grouped["revenue"] / grouped["sessions"]
    grouped["session_share"] = grouped["sessions"] / grouped["sessions"].sum()
    grouped["dimension"] = output_label
    grouped = grouped.rename(columns={dimension: "value"}).sort_values("sessions", ascending=False).reset_index(drop=True)
    return grouped


def conversion_over_time(monthly: pd.DataFrame) -> pd.DataFrame:
    return monthly[["month", "sessions", "orders", "conversion_rate", "is_partial"]].copy()


def repeat_session_performance(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    merged = session_order_frame(data)
    grouped = (
        merged.groupby("is_repeat_session", as_index=False)
        .agg(
            sessions=("website_session_id", "nunique"),
            ordering_sessions=("ordered", "sum"),
            revenue=("order_revenue", "sum"),
        )
    )
    grouped["conversion_rate"] = grouped["ordering_sessions"] / grouped["sessions"]
    grouped["revenue_per_session"] = grouped["revenue"] / grouped["sessions"]
    grouped["session_share"] = grouped["sessions"] / grouped["sessions"].sum()

    pageviews = data["pageviews"]
    pv_max = pageviews["created_at"].max()
    covered = merged.loc[merged["created_at"] <= pv_max].copy()
    pv_counts = pageviews.groupby("website_session_id").size().rename("pageviews")
    covered = covered.merge(pv_counts, on="website_session_id", how="left", validate="one_to_one")
    covered = covered.loc[covered["pageviews"].notna()]
    pageview_grouped = (
        covered.groupby("is_repeat_session", as_index=False)
        .agg(pageview_sessions=("website_session_id", "nunique"), total_pageviews=("pageviews", "sum"))
    )
    pageview_grouped["pageviews_per_session"] = (
        pageview_grouped["total_pageviews"] / pageview_grouped["pageview_sessions"]
    )
    grouped = grouped.merge(pageview_grouped, on="is_repeat_session", how="left", validate="one_to_one")
    grouped["session_type"] = np.where(grouped["is_repeat_session"] == 1, "Returning", "New")
    return grouped.sort_values("is_repeat_session").reset_index(drop=True)


def descriptive_statistics(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    orders = data["orders"]
    sessions = data["sessions"]
    sessions_daily = sessions.assign(date=sessions["created_at"].dt.normalize()).groupby("date").size()
    pv_counts = data["pageviews"].groupby("website_session_id").size()
    series = {
        "Order value (USD)": orders["price_usd"],
        "Items per order": orders["items_purchased"],
        "Sessions per day": sessions_daily,
        "Pageviews per session (covered sessions)": pv_counts,
    }
    rows = []
    for label, values in series.items():
        clean = values.dropna()
        rows.append(
            {
                "metric": label,
                "n": int(clean.count()),
                "mean": float(clean.mean()),
                "median": float(clean.median()),
                "std": float(clean.std(ddof=1)),
                "p10": float(clean.quantile(0.10)),
                "q1": float(clean.quantile(0.25)),
                "q3": float(clean.quantile(0.75)),
                "p90": float(clean.quantile(0.90)),
                "skewness": float(clean.skew()),
                "min": float(clean.min()),
                "max": float(clean.max()),
            }
        )
    return pd.DataFrame(rows)


def daily_traffic_orders(data: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    sessions = data["sessions"]
    orders = data["orders"]
    dates = pd.date_range(sessions["created_at"].min().normalize(), sessions["created_at"].max().normalize(), freq="D")
    daily = pd.DataFrame({"date": dates})
    session_counts = sessions.assign(date=sessions["created_at"].dt.normalize()).groupby("date").size().rename("sessions")
    order_counts = orders.assign(date=orders["created_at"].dt.normalize()).groupby("date").size().rename("orders")
    daily = daily.merge(session_counts, on="date", how="left").merge(order_counts, on="date", how="left").fillna(0)
    daily["sessions"] = daily["sessions"].astype(int)
    daily["orders"] = daily["orders"].astype(int)
    return daily


def traffic_order_correlations(daily: pd.DataFrame) -> pd.DataFrame:
    spearman = stats.spearmanr(daily["sessions"], daily["orders"])
    pearson = stats.pearsonr(daily["sessions"], daily["orders"])
    slope, intercept = np.polyfit(daily["sessions"], daily["orders"], 1)
    rows = [
        {
            "method": "Spearman rank",
            "statistic": float(spearman.statistic),
            "p_value": float(spearman.pvalue),
            "n": int(len(daily)),
            "detail": "Rank correlation; robust to the skew in daily sessions.",
        },
        {
            "method": "Pearson",
            "statistic": float(pearson.statistic),
            "p_value": float(pearson.pvalue),
            "n": int(len(daily)),
            "detail": "Linear correlation on the raw counts; shown for comparison.",
        },
    ]
    frame = pd.DataFrame(rows)
    frame.attrs["slope"] = float(slope)
    frame.attrs["intercept"] = float(intercept)
    return frame


def period_comparison(data: Mapping[str, pd.DataFrame]) -> tuple[pd.DataFrame, pd.DataFrame]:
    orders = data["orders"].copy()
    sessions = data["sessions"].copy()
    orders["year"] = orders["created_at"].dt.year
    sessions["year"] = sessions["created_at"].dt.year
    years = [2013, 2014]
    if not set(years).issubset(set(orders["year"])):
        raise ValueError("Full-year comparison needs 2013 and 2014.")

    metrics = []
    for year in years:
        year_orders = orders.loc[orders["year"] == year]
        year_sessions = sessions.loc[sessions["year"] == year]
        metrics.append(
            {
                "year": year,
                "sessions": int(len(year_sessions)),
                "orders": int(len(year_orders)),
                "revenue": float(year_orders["price_usd"].sum()),
                "average_order_value": float(year_orders["price_usd"].mean()),
                "conversion_rate": _safe_div(len(year_orders), len(year_sessions)),
            }
        )
    wide = pd.DataFrame(metrics).set_index("year")
    table = pd.DataFrame(
        {
            "metric": ["Sessions", "Orders", "Gross revenue (USD)", "Average order value (USD)", "Conversion rate"],
            "2013": [
                wide.loc[2013, "sessions"],
                wide.loc[2013, "orders"],
                wide.loc[2013, "revenue"],
                wide.loc[2013, "average_order_value"],
                wide.loc[2013, "conversion_rate"],
            ],
            "2014": [
                wide.loc[2014, "sessions"],
                wide.loc[2014, "orders"],
                wide.loc[2014, "revenue"],
                wide.loc[2014, "average_order_value"],
                wide.loc[2014, "conversion_rate"],
            ],
        }
    )
    table["absolute_change"] = table["2014"] - table["2013"]
    table["percent_change"] = table["2014"] / table["2013"] - 1

    daily = daily_traffic_orders(data)
    daily["year"] = daily["date"].dt.year
    daily_revenue = (
        data["orders"]
        .assign(date=lambda frame: frame["created_at"].dt.normalize(), year=lambda frame: frame["created_at"].dt.year)
        .groupby(["year", "date"])["price_usd"]
        .sum()
        .reset_index()
    )
    base = pd.DataFrame(
        [{"date": date, "year": year} for year in years for date in pd.date_range(f"{year}-01-01", f"{year}-12-31", freq="D")]
    )
    daily_revenue = base.merge(daily_revenue, on=["date", "year"], how="left").fillna({"price_usd": 0.0})
    sample_2013 = daily_revenue.loc[daily_revenue["year"] == 2013, "price_usd"]
    sample_2014 = daily_revenue.loc[daily_revenue["year"] == 2014, "price_usd"]
    test = stats.mannwhitneyu(sample_2013, sample_2014, alternative="two-sided")
    rank_biserial = 2 * float(test.statistic) / (len(sample_2013) * len(sample_2014)) - 1
    test_table = pd.DataFrame(
        [
            {
                "test": "Mann-Whitney U",
                "n_2013": len(sample_2013),
                "n_2014": len(sample_2014),
                "u_statistic": float(test.statistic),
                "p_value": float(test.pvalue),
                "effect_size": rank_biserial,
                "effect_name": "rank-biserial correlation",
                "median_daily_revenue_2013": float(sample_2013.median()),
                "median_daily_revenue_2014": float(sample_2014.median()),
                "reason": "Daily revenue is skewed and has outliers; a rank test compares the full distributions without assuming normality.",
                "caveat": "The test does not adjust for seasonality, product launches or the time trend.",
            }
        ]
    )
    return table, test_table


def product_refund_correlation(products: pd.DataFrame) -> pd.DataFrame:
    test = stats.spearmanr(products["units"], products["refund_rate"])
    return pd.DataFrame(
        [
            {
                "method": "Spearman rank",
                "x": "Units sold",
                "y": "Refund rate",
                "statistic": float(test.statistic),
                "p_value": float(test.pvalue),
                "n": int(len(products)),
                "caveat": "Only four products; the test has very low power and cannot support a general rule.",
            }
        ]
    )


def peak_order_window(weekday_hour: pd.DataFrame) -> dict:
    row = weekday_hour.loc[weekday_hour["orders"].idxmax()]
    weekday_summary = weekday_hour.groupby("weekday", as_index=False)["orders"].sum()
    weekend = int(weekday_summary.loc[weekday_summary["weekday"].isin(["Saturday", "Sunday"]), "orders"].sum())
    total = int(weekday_summary["orders"].sum())
    return {
        "peak_weekday": str(row["weekday"]),
        "peak_hour": int(row["hour"]),
        "peak_orders": int(row["orders"]),
        "weekend_orders": weekend,
        "weekend_order_share": weekend / total,
    }


def build_analysis(data: Mapping[str, pd.DataFrame], save: bool = True) -> dict:
    """Compute all tables used by the notebook, report and validation."""
    ensure_output_dirs()
    kpis = kpi_numbers(data)
    kpi_frame = kpi_table(kpis)
    monthly = monthly_performance(data)
    products = product_performance(data)
    item_patterns = items_per_order(data)
    order_sequence = customer_order_sequence(data)
    weekday_hour, weekday, hour = weekday_hour_orders(data)
    channels = dimension_performance(data, "utm_source", "Source")
    campaigns = dimension_performance(data, "utm_campaign", "Campaign")
    content = dimension_performance(data, "utm_content", "Content")
    referrers = dimension_performance(data, "http_referer", "Referrer")
    devices = dimension_performance(data, "device_type", "Device")
    repeat_sessions = repeat_session_performance(data)
    descriptive = descriptive_statistics(data)
    daily = daily_traffic_orders(data)
    correlations = traffic_order_correlations(daily)
    period_table, period_test = period_comparison(data)
    product_refund_test = product_refund_correlation(products)
    peak = peak_order_window(weekday_hour)

    tables = {
        "kpi_summary": kpi_frame,
        "monthly_performance": monthly,
        "product_performance": products,
        "items_per_order": item_patterns,
        "customer_order_sequence": order_sequence,
        "weekday_hour_orders": weekday_hour,
        "weekday_summary": weekday,
        "hour_summary": hour,
        "channel_performance": channels,
        "campaign_performance": campaigns,
        "content_performance": content,
        "referrer_performance": referrers,
        "device_performance": devices,
        "repeat_session_performance": repeat_sessions,
        "descriptive_statistics": descriptive,
        "daily_sessions_orders": daily,
        "traffic_order_correlation": correlations,
        "period_comparison": period_table,
        "period_test": period_test,
        "product_refund_correlation": product_refund_test,
    }
    if save:
        for name, frame in tables.items():
            frame.to_csv(TABLES_DIR / f"{name}.csv", index=False)
        with (TABLES_DIR / "kpis.json").open("w", encoding="utf-8") as handle:
            json.dump({**kpis, **peak}, handle, indent=2)

    return {
        "kpis": kpis,
        "peak": peak,
        "tables": tables,
        "correlation_fit": {
            "slope": correlations.attrs.get("slope"),
            "intercept": correlations.attrs.get("intercept"),
        },
    }
