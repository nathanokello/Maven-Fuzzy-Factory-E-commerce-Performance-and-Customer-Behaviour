"""Independent validation of the Maven Fuzzy Factory project.

This script deliberately does not import the project's metrics module. It
recomputes the published headline numbers straight from the CSV files and then
checks the report, insights, figures, tables, privacy rules and git state.

Run from the project root:

    .\\.venv\\Scripts\\python.exe scripts\\01_validate.py
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
PROCESSED = ROOT / "data" / "processed"
FIGURES = ROOT / "outputs" / "figures"
TABLES = ROOT / "outputs" / "tables"
DOCS = ROOT / "docs"
REPORTS = ROOT / "reports"

RESULTS: list[tuple[str, bool, str]] = []


def check(name: str, passed: bool, detail: str = "") -> None:
    RESULTS.append((name, bool(passed), detail))
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}" + (f" :: {detail}" if detail else ""))


def close(actual: float, expected: float, tol: float = 1e-6) -> bool:
    return math.isfinite(actual) and abs(actual - expected) <= tol


def sha256(path: Path) -> str:
    import hashlib

    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> int:
    print("Independent validation of Maven Fuzzy Factory outputs")
    print("=" * 72)

    # ------------------------------------------------------------------ inputs
    raw_files = {
        "sessions": "website_sessions.csv",
        "pageviews": "website_pageviews.csv",
        "orders": "orders_mav.csv",
        "order_items": "order_items.csv",
        "refunds": "order_item_refunds.csv",
        "products": "products.csv",
    }
    missing_raw = [name for name in raw_files.values() if not (RAW / name).exists()]
    check("All six raw CSV files are present in data/raw", not missing_raw, ", ".join(missing_raw))

    missing_processed = [name for name in raw_files.values() if not (PROCESSED / name).exists()]
    check("All six processed CSV files are present in data/processed", not missing_processed, ", ".join(missing_processed))
    if missing_raw or missing_processed:
        return finish()

    raw_physical = {}
    for key, name in raw_files.items():
        with (RAW / name).open("rb") as handle:
            physical = sum(1 for _ in handle) - 1
        raw_physical[key] = physical

    sessions = pd.read_csv(PROCESSED / "website_sessions.csv", parse_dates=["created_at"])
    pageviews = pd.read_csv(PROCESSED / "website_pageviews.csv", parse_dates=["created_at"])
    orders = pd.read_csv(PROCESSED / "orders_mav.csv", parse_dates=["created_at"])
    items = pd.read_csv(PROCESSED / "order_items.csv", parse_dates=["created_at"])
    refunds = pd.read_csv(PROCESSED / "order_item_refunds.csv", parse_dates=["created_at"])
    products = pd.read_csv(PROCESSED / "products.csv", parse_dates=["created_at"])

    # ----------------------------------------------------------- row counts
    check("Raw physical row count: sessions", raw_physical["sessions"] == 472_871, f"{raw_physical['sessions']:,}")
    check("Raw physical row count: pageviews", raw_physical["pageviews"] == 1_048_575, f"{raw_physical['pageviews']:,}")
    check("Raw physical row count: orders", raw_physical["orders"] == 32_313, f"{raw_physical['orders']:,}")
    check("Raw physical row count: order_items", raw_physical["order_items"] == 40_025, f"{raw_physical['order_items']:,}")
    check("Raw physical row count: refunds", raw_physical["refunds"] == 1_731, f"{raw_physical['refunds']:,}")
    check("Raw physical row count: products", raw_physical["products"] == 4, f"{raw_physical['products']:,}")

    processed_counts = {
        "sessions": len(sessions),
        "pageviews": len(pageviews),
        "orders": len(orders),
        "order_items": len(items),
        "refunds": len(refunds),
        "products": len(products),
    }
    check("Cleaning preserved every raw row", raw_physical == processed_counts, str(processed_counts))

    excel_limit = 1_048_575
    check(
        "Pageviews sit exactly at the spreadsheet row limit (truncation evidence)",
        len(pageviews) == excel_limit,
        f"{len(pageviews):,} data rows",
    )
    check("Pageviews are the only table at the row limit", sum(v == excel_limit for v in processed_counts.values()) == 1)
    check(
        "Pageviews stop before sessions and orders",
        pageviews["created_at"].max() < sessions["created_at"].max(),
        f"pageviews max {pageviews['created_at'].max().date()}, sessions max {sessions['created_at'].max().date()}",
    )

    duplicate_ref = RAW / "order_item_refunds (1).csv"
    if duplicate_ref.exists():
        check(
            "Second refunds file is a byte-identical copy",
            sha256(duplicate_ref) == sha256(RAW / "order_item_refunds.csv"),
            "excluded from analysis",
        )
    else:
        check("Second refunds file is absent (nothing extra to exclude)", True, "not present in data/raw")

    # ------------------------------------------------------------- integrity
    check("website_session_id is unique in sessions", sessions["website_session_id"].is_unique)
    check("order_id is unique in orders", orders["order_id"].is_unique)
    check("order_item_id is unique in order_items", items["order_item_id"].is_unique)
    check("product_id is unique in products", products["product_id"].is_unique)
    check("Every order has a matching session", orders["website_session_id"].isin(sessions["website_session_id"]).all())
    check("Every order item has a matching order", items["order_id"].isin(orders["order_id"]).all())
    check("Every refund has a matching order item", refunds["order_item_id"].isin(items["order_item_id"]).all())
    check("Every order item has a matching product", items["product_id"].isin(products["product_id"]).all())
    check("Every pageview has a matching session", pageviews["website_session_id"].isin(sessions["website_session_id"]).all())

    item_sum = items.groupby("order_id")["price_usd"].sum()
    order_sum = orders.set_index("order_id")["price_usd"]
    aligned = order_sum.reindex(item_sum.index)
    max_diff = (aligned - item_sum).abs().max()
    check("Order revenue equals the sum of its item prices", close(max_diff, 0.0, 0.005), f"max difference ${max_diff:.4f}")

    # ----------------------------------------------------------- headline KPIs
    total_sessions = sessions["website_session_id"].nunique()
    ordering_sessions = orders["website_session_id"].nunique()
    total_orders = orders["order_id"].nunique()
    total_items = len(items)
    gross = float(orders["price_usd"].sum())
    refund_value = float(refunds["refund_amount_usd"].sum())
    net = gross - refund_value
    conversion = ordering_sessions / total_sessions
    aov = float(orders["price_usd"].mean())
    refund_rate_units = len(refunds) / total_items
    refund_value_rate = refund_value / gross

    check("Total sessions", total_sessions == 472_871, f"{total_sessions:,}")
    check("Ordering sessions", ordering_sessions == 32_313, f"{ordering_sessions:,}")
    check("Each ordering session has exactly one order", ordering_sessions == total_orders)
    check("Total items sold", total_items == 40_025, f"{total_items:,}")
    check("Gross revenue", close(gross, 1_938_509.75, 0.005), f"${gross:,.2f}")
    check("Gross revenue equals item revenue", close(gross, float(items["price_usd"].sum()), 0.005))
    check("Refund count", len(refunds) == 1_731, f"{len(refunds):,}")
    check("Refund value", close(refund_value, 85_338.69, 0.005), f"${refund_value:,.2f}")
    check("Net revenue", close(net, 1_853_171.06, 0.005), f"${net:,.2f}")
    check("Overall conversion rate", close(conversion, 0.0683336470, 1e-8), f"{conversion:.4%}")
    check("Average order value", close(aov, 59.99163649, 0.005), f"${aov:,.2f}")
    check("Refund rate by units", close(refund_rate_units, 0.0432479700, 1e-8), f"{refund_rate_units:.4%}")
    check("Refund value rate", close(refund_value_rate, 0.0440228325, 1e-8), f"{refund_value_rate:.4%}")

    # ---------------------------------------------------------------- products
    item_view = items.merge(products[["product_id", "product_name"]], on="product_id", how="left")
    item_view = item_view.merge(
        refunds[["order_item_id", "refund_amount_usd"]], on="order_item_id", how="left"
    )
    item_view["refunded"] = item_view["refund_amount_usd"].notna().astype(int)
    product = (
        item_view.groupby("product_name")
        .agg(
            units=("order_item_id", "size"),
            revenue=("price_usd", "sum"),
            refund_count=("refunded", "sum"),
            refund_value=("refund_amount_usd", "sum"),
        )
        .reset_index()
    )
    product["refund_rate"] = product["refund_count"] / product["units"]
    product["revenue_share"] = product["revenue"] / product["revenue"].sum()
    prod = product.set_index("product_name")

    fuzzy = prod.loc["The Original Mr. Fuzzy"]
    panda = prod.loc["The Birthday Sugar Panda"]
    bear = prod.loc["The Forever Love Bear"]
    mini = prod.loc["The Hudson River Mini bear"]

    check("Product count is four", len(product) == 4)
    check("Original Mr. Fuzzy revenue", close(fuzzy["revenue"], 1_211_057.74, 0.005), f"${fuzzy['revenue']:,.2f}")
    check("Original Mr. Fuzzy units", fuzzy["units"] == 24_226, f"{int(fuzzy['units']):,}")
    check("Original Mr. Fuzzy revenue share", close(fuzzy["revenue_share"], 0.624736, 1e-5), f"{fuzzy['revenue_share']:.4%}")
    check("Original Mr. Fuzzy refund value", close(fuzzy["refund_value"], 61_837.63, 0.005), f"${fuzzy['refund_value']:,.2f}")
    check("Original Mr. Fuzzy refund rate", close(fuzzy["refund_rate"], 0.051061, 1e-5), f"{fuzzy['refund_rate']:.4%}")
    check("Original Mr. Fuzzy share of refund value", close(fuzzy["refund_value"] / refund_value, 0.724614, 1e-5))
    check("Forever Love Bear revenue", close(bear["revenue"], 347_702.04, 0.005), f"${bear['revenue']:,.2f}")
    check("Birthday Sugar Panda revenue", close(panda["revenue"], 229_260.15, 0.005), f"${panda['revenue']:,.2f}")
    check("Birthday Sugar Panda has the highest refund rate", close(panda["refund_rate"], 0.060381, 1e-5), f"{panda['refund_rate']:.4%}")
    check("Birthday Sugar Panda refunds", panda["refund_count"] == 301, f"{int(panda['refund_count']):,} / ${panda['refund_value']:,.2f}")
    check("Hudson River Mini bear has the lowest refund rate", close(mini["refund_rate"], 0.012754, 1e-5), f"{mini['refund_rate']:.4%}")

    # ------------------------------------------------------------------- daily
    daily_sessions = sessions.set_index("created_at").resample("D").size().rename("sessions")
    daily_orders = orders.set_index("created_at").resample("D").agg(orders=("order_id", "size"), revenue=("price_usd", "sum"))
    daily = pd.concat([daily_sessions, daily_orders], axis=1).fillna(0.0)
    check("Daily series covers 1,096 days", len(daily) == 1_096, f"{len(daily):,}")
    spearman = stats.spearmanr(daily["sessions"], daily["orders"])
    pearson = stats.pearsonr(daily["sessions"], daily["orders"])
    check("Daily sessions/orders Spearman rho", close(spearman.statistic, 0.953, 0.001), f"{spearman.statistic:.4f}, p={spearman.pvalue:.2e}")
    check("Daily sessions/orders Pearson r", close(pearson.statistic, 0.956, 0.001), f"{pearson.statistic:.4f}, p={pearson.pvalue:.2e}")

    # ------------------------------------------------------------ year compare
    years = {}
    for year in (2013, 2014):
        mask_s = sessions["created_at"].dt.year == year
        mask_o = orders["created_at"].dt.year == year
        s_count = int(mask_s.sum())
        o_frame = orders.loc[mask_o]
        o_count = len(o_frame)
        rev = float(o_frame["price_usd"].sum())
        years[year] = {
            "sessions": s_count,
            "orders": o_count,
            "revenue": rev,
            "aov": rev / o_count,
            "conversion": o_count / s_count,
            "daily_revenue": o_frame.set_index("created_at")["price_usd"].resample("D").sum().reindex(
                pd.date_range(f"{year}-01-01", f"{year}-12-31", freq="D"), fill_value=0.0
            ),
        }
    y13, y14 = years[2013], years[2014]
    check("2013 sessions", y13["sessions"] == 112_781, f"{y13['sessions']:,}")
    check("2014 sessions", y14["sessions"] == 233_422, f"{y14['sessions']:,}")
    check("2013 orders", y13["orders"] == 7_447, f"{y13['orders']:,}")
    check("2014 orders", y14["orders"] == 16_860, f"{y14['orders']:,}")
    check("2013 gross revenue", close(y13["revenue"], 393_247.87, 0.005), f"${y13['revenue']:,.2f}")
    check("2014 gross revenue", close(y14["revenue"], 1_075_612.19, 0.005), f"${y14['revenue']:,.2f}")
    check("Revenue growth 2013 to 2014", close(y14["revenue"] / y13["revenue"] - 1, 1.735202, 1e-5), f"{y14['revenue'] / y13['revenue'] - 1:.4%}")
    check("Order growth 2013 to 2014", close(y14["orders"] / y13["orders"] - 1, 1.263999, 1e-5), f"{y14['orders'] / y13['orders'] - 1:.4%}")
    check("Session growth 2013 to 2014", close(y14["sessions"] / y13["sessions"] - 1, 1.069693, 1e-5), f"{y14['sessions'] / y13['sessions'] - 1:.4%}")
    check("2013 average order value", close(y13["aov"], 52.806213, 0.005), f"${y13['aov']:,.2f}")
    check("2014 average order value", close(y14["aov"], 63.79669, 0.005), f"${y14['aov']:,.2f}")
    check("AOV growth 2013 to 2014", close(y14["aov"] / y13["aov"] - 1, 0.208128, 1e-5), f"{y14['aov'] / y13['aov'] - 1:.4%}")
    check("2013 conversion", close(y13["conversion"], 0.066031, 1e-5), f"{y13['conversion']:.4%}")
    check("2014 conversion", close(y14["conversion"], 0.072230, 1e-5), f"{y14['conversion']:.4%}")

    mann = stats.mannwhitneyu(y13["daily_revenue"], y14["daily_revenue"], alternative="two-sided")
    rank_biserial = 2 * mann.statistic / (len(y13["daily_revenue"]) * len(y14["daily_revenue"])) - 1
    check("Mann-Whitney daily revenue 2013 vs 2014", close(mann.statistic, 10_063.5, 0.01), f"U={mann.statistic:,.1f}, p={mann.pvalue:.2e}")
    check("Mann-Whitney p-value is very small", mann.pvalue < 1e-20, f"{mann.pvalue:.3e}")
    check("Rank-biserial effect size", close(rank_biserial, -0.849, 0.001), f"{rank_biserial:.4f}")
    check("Median daily revenue 2013", close(float(y13["daily_revenue"].median()), 1_009.80, 0.005), f"${y13['daily_revenue'].median():,.2f}")
    check("Median daily revenue 2014", close(float(y14["daily_revenue"].median()), 2_855.39, 0.005), f"${y14['daily_revenue'].median():,.2f}")

    # --------------------------------------------------------- monthly summary
    monthly = (
        orders.set_index("created_at")
        .resample("MS")
        .agg(orders=("order_id", "size"), revenue=("price_usd", "sum"))
        .join(sessions.set_index("created_at").resample("MS").size().rename("sessions"))
        .dropna()
    )
    monthly["conversion"] = monthly["orders"] / monthly["sessions"]
    check("Monthly series has 37 months", len(monthly) == 37, f"{len(monthly)} months")
    check("December 2014 is the highest full month", monthly.drop(index=[monthly.index[0], monthly.index[-1]])["revenue"].idxmax().strftime("%Y-%m") == "2014-12", f"${float(monthly.loc[pd.Timestamp('2014-12-01'), 'revenue']):,.2f}")
    check("April 2012 is the lowest full month", monthly.drop(index=[monthly.index[0], monthly.index[-1]])["revenue"].idxmin().strftime("%Y-%m") == "2012-04", f"${float(monthly.loc[pd.Timestamp('2012-04-01'), 'revenue']):,.2f}")
    check("March 2012 partial month revenue", close(float(monthly.loc[pd.Timestamp("2012-03-01"), "revenue"]), 2_999.40, 0.005), f"${float(monthly.loc[pd.Timestamp('2012-03-01'), 'revenue']):,.2f}")
    check("March 2015 partial month revenue", close(float(monthly.loc[pd.Timestamp("2015-03-01"), "revenue"]), 78_951.07, 0.005), f"${float(monthly.loc[pd.Timestamp('2015-03-01'), 'revenue']):,.2f}")
    check("February 2015 has the highest monthly conversion", monthly["conversion"].idxmax().strftime("%Y-%m") == "2015-02", f"{monthly['conversion'].max():.4%}")

    # ------------------------------------------------------------------ device
    dev_frame = sessions.merge(orders[["website_session_id", "price_usd"]], on="website_session_id", how="left")
    dev_frame["ordered"] = dev_frame["price_usd"].notna().astype(int)
    dev_frame["price_usd"] = dev_frame["price_usd"].fillna(0.0)
    device = dev_frame.groupby("device_type").agg(
        sessions=("website_session_id", "nunique"),
        ordering_sessions=("ordered", "sum"),
        revenue=("price_usd", "sum"),
    )
    device["conversion"] = device["ordering_sessions"] / device["sessions"]
    device["revenue_per_session"] = device["revenue"] / device["sessions"]
    check("Desktop sessions", device.loc["desktop", "sessions"] == 327_027, f"{int(device.loc['desktop', 'sessions']):,}")
    check("Mobile sessions", device.loc["mobile", "sessions"] == 145_844, f"{int(device.loc['mobile', 'sessions']):,}")
    check("Device sessions sum to total sessions", device["sessions"].sum() == total_sessions)
    mobile_share = device.loc["mobile", "sessions"] / total_sessions
    check("Mobile session share", close(mobile_share, 0.308419, 1e-5), f"{mobile_share:.4%}")
    check("Desktop conversion", close(device.loc["desktop", "conversion"], 0.085023, 1e-5), f"{device.loc['desktop', 'conversion']:.4%}")
    check("Mobile conversion", close(device.loc["mobile", "conversion"], 0.030910, 1e-5), f"{device.loc['mobile', 'conversion']:.4%}")
    check("Mobile conversion gap vs desktop", close((device.loc["desktop", "conversion"] - device.loc["mobile", "conversion"]) * 100, 5.41, 0.01), "5.41 percentage points")
    check("Desktop revenue per session", close(device.loc["desktop", "revenue_per_session"], 5.0935, 0.0005), f"${device.loc['desktop', 'revenue_per_session']:.2f}")
    check("Mobile revenue per session", close(device.loc["mobile", "revenue_per_session"], 1.8702, 0.0005), f"${device.loc['mobile', 'revenue_per_session']:.2f}")
    check("Mobile revenue share", close(device.loc["mobile", "revenue"] / gross, 0.140702, 1e-5), f"{device.loc['mobile', 'revenue'] / gross:.4%}")

    # ----------------------------------------------------------------- channel
    sess_channel = sessions.copy()
    for column in ["utm_source", "utm_campaign", "utm_content", "http_referer"]:
        sess_channel[column] = sess_channel[column].fillna("direct/unknown").replace("", "direct/unknown")
    chan_frame = sess_channel.merge(orders[["website_session_id", "price_usd"]], on="website_session_id", how="left")
    chan_frame["ordered"] = chan_frame["price_usd"].notna().astype(int)
    chan_frame["price_usd"] = chan_frame["price_usd"].fillna(0.0)
    channel = chan_frame.groupby("utm_source").agg(
        sessions=("website_session_id", "nunique"),
        ordering_sessions=("ordered", "sum"),
        revenue=("price_usd", "sum"),
    )
    channel["conversion"] = channel["ordering_sessions"] / channel["sessions"]
    channel["revenue_per_session"] = channel["revenue"] / channel["sessions"]
    check("Channel sessions sum to total sessions", channel["sessions"].sum() == total_sessions)
    check("gsearch sessions", channel.loc["gsearch", "sessions"] == 316_035, f"{int(channel.loc['gsearch', 'sessions']):,}")
    check("direct/unknown sessions", channel.loc["direct/unknown", "sessions"] == 83_328, f"{int(channel.loc['direct/unknown', 'sessions']):,}")
    check("bsearch sessions", channel.loc["bsearch", "sessions"] == 62_823, f"{int(channel.loc['bsearch', 'sessions']):,}")
    check("socialbook sessions", channel.loc["socialbook", "sessions"] == 10_685, f"{int(channel.loc['socialbook', 'sessions']):,}")
    check("gsearch conversion", close(channel.loc["gsearch", "conversion"], 0.067502, 1e-5), f"{channel.loc['gsearch', 'conversion']:.4%}")
    check("bsearch conversion", close(channel.loc["bsearch", "conversion"], 0.071932, 1e-5), f"{channel.loc['bsearch', 'conversion']:.4%}")
    check("socialbook conversion", close(channel.loc["socialbook", "conversion"], 0.032101, 1e-5), f"{channel.loc['socialbook', 'conversion']:.4%}")
    check("direct/unknown conversion", close(channel.loc["direct/unknown", "conversion"], 0.073421, 1e-5), f"{channel.loc['direct/unknown', 'conversion']:.4%}")
    check("gsearch revenue per session", close(channel.loc["gsearch", "revenue_per_session"], 4.0380, 0.0005), f"${channel.loc['gsearch', 'revenue_per_session']:.2f}")
    check("bsearch revenue per session", close(channel.loc["bsearch", "revenue_per_session"], 4.2767, 0.0005), f"${channel.loc['bsearch', 'revenue_per_session']:.2f}")
    check("socialbook revenue per session", close(channel.loc["socialbook", "revenue_per_session"], 2.0832, 0.0005), f"${channel.loc['socialbook', 'revenue_per_session']:.2f}")
    check("gsearch session share", close(channel.loc["gsearch", "sessions"] / total_sessions, 0.668332, 1e-5))
    check("socialbook conversion is below half the overall rate", channel.loc["socialbook", "conversion"] < conversion / 2)

    # ------------------------------------------------------- new vs returning
    rep_frame = sessions.merge(orders[["website_session_id", "price_usd"]], on="website_session_id", how="left")
    rep_frame["ordered"] = rep_frame["price_usd"].notna().astype(int)
    rep_frame["price_usd"] = rep_frame["price_usd"].fillna(0.0)
    rep = rep_frame.groupby("is_repeat_session").agg(
        sessions=("website_session_id", "nunique"),
        ordering_sessions=("ordered", "sum"),
        revenue=("price_usd", "sum"),
    )
    rep["conversion"] = rep["ordering_sessions"] / rep["sessions"]
    rep["revenue_per_session"] = rep["revenue"] / rep["sessions"]
    returning_share = rep.loc[1, "sessions"] / total_sessions
    check("New sessions", rep.loc[0, "sessions"] == 394_318, f"{int(rep.loc[0, 'sessions']):,}")
    check("Returning sessions", rep.loc[1, "sessions"] == 78_553, f"{int(rep.loc[1, 'sessions']):,}")
    check("Returning-session share", close(returning_share, 0.166119, 1e-5), f"{returning_share:.4%}")
    check("New-session conversion", close(rep.loc[0, "conversion"], 0.066353, 1e-5), f"{rep.loc[0, 'conversion']:.4%}")
    check("Returning-session conversion", close(rep.loc[1, "conversion"], 0.078278, 1e-5), f"{rep.loc[1, 'conversion']:.4%}")
    check("New-session revenue per session", close(rep.loc[0, "revenue_per_session"], 3.9721, 0.0005), f"${rep.loc[0, 'revenue_per_session']:.2f}")
    check("Returning-session revenue per session", close(rep.loc[1, "revenue_per_session"], 4.7386, 0.0005), f"${rep.loc[1, 'revenue_per_session']:.2f}")

    pv_cutoff = pageviews["created_at"].max()
    covered = sessions[sessions["created_at"] <= pv_cutoff]
    covered_ids = set(covered["website_session_id"])
    pv_covered = pageviews[pageviews["website_session_id"].isin(covered_ids)]
    pv_per_session = pv_covered.groupby("website_session_id").size()
    covered = covered.assign(pageviews=covered["website_session_id"].map(pv_per_session).fillna(0.0))
    pv_by_type = covered.groupby("is_repeat_session")["pageviews"].mean()
    check("Covered sessions for pageviews", len(covered) == 421_956 and pv_covered["website_session_id"].nunique() == 421_956, f"{len(covered):,} sessions")
    check("Sessions without pageview coverage", total_sessions - len(covered) == 50_915, f"{total_sessions - len(covered):,}")
    orders_after_cutoff = int((orders["created_at"] > pv_cutoff).sum())
    check("Orders after pageview cutoff", orders_after_cutoff == 4_341, f"{orders_after_cutoff:,}")
    check("New-session pageviews per session", close(float(pv_by_type.loc[0]), 2.4430, 0.0005), f"{pv_by_type.loc[0]:.4f}")
    check("Returning-session pageviews per session", close(float(pv_by_type.loc[1]), 2.7058, 0.0005), f"{pv_by_type.loc[1]:.4f}")

    # ------------------------------------------------------- purchasing pattern
    items_flag = orders["items_purchased"].value_counts().to_dict()
    check("Single-item orders", items_flag.get(1, 0) == 24_601, f"{items_flag.get(1, 0):,}")
    check("Multi-item orders", items_flag.get(2, 0) == 7_712, f"{items_flag.get(2, 0):,}")
    check("Multi-item order share", close(items_flag.get(2, 0) / total_orders, 0.238666, 1e-5), f"{items_flag.get(2, 0) / total_orders:.4%}")
    check("Mean items per order", close(float(orders["items_purchased"].mean()), 1.238666, 1e-5), f"{orders['items_purchased'].mean():.4f}")
    multi_aov = float(orders.loc[orders["items_purchased"] == 2, "price_usd"].mean())
    single_aov = float(orders.loc[orders["items_purchased"] == 1, "price_usd"].mean())
    check("Multi-item average order value", close(multi_aov, 89.250747, 0.005), f"${multi_aov:,.2f}")
    check("Single-item average order value", close(single_aov, 50.819397, 0.005), f"${single_aov:,.2f}")
    check("Median order value", close(float(orders["price_usd"].median()), 49.99, 0.005), f"${orders['price_usd'].median():,.2f}")

    weekday_orders = orders.assign(
        weekday=orders["created_at"].dt.day_name(), hour=orders["created_at"].dt.hour
    )
    weekday_totals = weekday_orders["weekday"].value_counts()
    weekend_orders = int(weekday_totals.get("Saturday", 0) + weekday_totals.get("Sunday", 0))
    check("Weekend orders", weekend_orders == 4_847, f"{weekend_orders:,}")
    check("Weekend order share", close(weekend_orders / total_orders, 0.150002, 1e-5), f"{weekend_orders / total_orders:.4%}")
    cell = weekday_orders.groupby(["weekday", "hour"]).size().sort_values(ascending=False)
    top_cell = cell.index[0]
    check("Busiest weekday-hour cell is Friday 11:00", top_cell == ("Friday", 11), f"{top_cell[0]} {top_cell[1]:02d}:00")
    check("Orders in the busiest cell", int(cell.iloc[0]) == 429, f"{int(cell.iloc[0])}")
    hour_totals = weekday_orders["hour"].value_counts()
    top3 = [(int(h), int(c)) for h, c in hour_totals.sort_values(ascending=False).head(3).items()]
    check("Top hours are 11:00, 15:00, 12:00", top3 == [(11, 2_194), (15, 2_188), (12, 2_172)], str(top3))

    ordered_customers = orders.sort_values(["user_id", "created_at", "order_id"])
    sequence = ordered_customers.groupby("user_id").cumcount()
    later_orders = int((sequence > 0).sum())
    check("Later orders by existing customer identifier", later_orders == 617, f"{later_orders:,} ({later_orders / total_orders:.4%})")

    # ------------------------------------------------------------- statistics
    desc_order = orders["price_usd"].describe()
    skew_order = float(orders["price_usd"].skew())
    check("Order value skewness", close(skew_order, 1.342, 0.001), f"{skew_order:.3f}")
    daily_skew = float(daily["sessions"].skew())
    check("Daily sessions skewness", close(daily_skew, 5.277, 0.001), f"{daily_skew:.3f}")
    check("Daily sessions mean", close(float(daily["sessions"].mean()), 431.4516, 0.01), f"{daily['sessions'].mean():,.2f}")
    check("Daily sessions median", close(float(daily["sessions"].median()), 338.0, 0.01), f"{daily['sessions'].median():,.0f}")
    pv_mean = float(pv_covered.groupby("website_session_id").size().mean())
    check("Pageviews per covered session mean", close(pv_mean, 2.4850, 0.001), f"{pv_mean:.4f}")

    prod_stats = product[["units", "refund_rate"]]
    rho = stats.spearmanr(prod_stats["units"], prod_stats["refund_rate"])
    check("Product units vs refund rate Spearman rho", close(rho.statistic, -0.20, 0.001), f"{rho.statistic:.4f}, n={len(prod_stats)}")
    check("Product Spearman p-value", close(rho.pvalue, 0.80, 0.005), f"{rho.pvalue:.4f}")

    # --------------------------------------------------------------- outputs
    kpis = json.loads((TABLES / "kpis.json").read_text(encoding="utf-8"))
    check("kpis.json gross revenue matches recomputation", close(kpis["gross_revenue"], gross, 0.005))
    check("kpis.json refund value matches recomputation", close(kpis["refund_value"], refund_value, 0.005))
    check("kpis.json conversion matches recomputation", close(kpis["overall_conversion_rate"], conversion, 1e-9))
    check("kpis.json total sessions matches recomputation", kpis["total_sessions"] == total_sessions)
    check("kpis.json total orders matches recomputation", kpis["total_orders"] == total_orders)
    check("kpis.json peak cell matches recomputation", kpis["peak_orders"] == 429 and kpis["peak_weekday"] == "Friday" and kpis["peak_hour"] == 11)

    figure_names = [
        "01_monthly_revenue_orders.png",
        "02_top_products_revenue.png",
        "03_sessions_conversion_by_channel.png",
        "04_device_comparison.png",
        "05_conversion_rate_over_time.png",
        "06_refund_rate_by_product.png",
        "07_traffic_vs_orders.png",
        "08_new_vs_returning_sessions.png",
        "09_weekday_hour_heatmap.png",
        "10_product_units_refund_rate.png",
    ]
    figure_sizes = {name: (FIGURES / name).stat().st_size for name in figure_names if (FIGURES / name).exists()}
    check("All ten figures exist", len(figure_sizes) == 10, f"{len(figure_sizes)} of 10")
    check("All figures are non-trivial files", len(figure_sizes) == 10 and min(figure_sizes.values()) > 20_000, f"smallest {min(figure_sizes.values()) / 1024:,.0f} KB" if figure_sizes else "none")
    table_files = sorted(TABLES.glob("*.csv"))
    check("Aggregate tables were written", len(table_files) >= 20, f"{len(table_files)} CSV tables")

    # ------------------------------------------------------------- privacy
    # product_id is a catalogue key, not a person, session or transaction identifier.
    identifier_columns = {"user_id", "website_session_id", "order_id", "order_item_id", "order_item_refund_id"}
    leaked = {}
    for path in table_files:
        cols = set(pd.read_csv(path, nrows=0).columns.str.lower())
        bad = cols & identifier_columns
        if bad:
            leaked[path.name] = sorted(bad)
    check("No customer, session or row identifiers in published tables", not leaked, str(leaked))
    rng = np.random.default_rng(42)
    pii_files = list(RAW.glob("*")) + list(PROCESSED.glob("*.csv"))
    pii_pattern = re.compile(r"@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
    email_hits = 0
    for path in pii_files:
        if path.suffix.lower() == ".csv":
            sample = path.read_text(encoding="utf-8", errors="ignore")[:200_000]
            email_hits += len(pii_pattern.findall(sample))
    check("No email addresses found in raw or processed data", email_hits == 0, f"{email_hits} matches in sampled bytes")

    # ------------------------------------------------------- documents and QA
    report_md = (REPORTS / "eda_report.md").read_text(encoding="utf-8")
    insights_md = (DOCS / "insights.md").read_text(encoding="utf-8")
    script_md = (DOCS / "video_script.md").read_text(encoding="utf-8")
    definitions_md = (DOCS / "kpi_definitions.md").read_text(encoding="utf-8")
    readme_path = ROOT / "README.md"
    readme_md = readme_path.read_text(encoding="utf-8") if readme_path.exists() else ""

    for heading in [
        "Q1. How does revenue change over time?",
        "Q2. Which products generate the highest sales?",
        "Q3. What are the customer purchasing patterns?",
        "Q4. Which marketing channels attract the most sessions?",
        "Q5. How does website traffic differ between mobile and desktop?",
        "Q6. What proportion of sessions results in orders?",
        "Q7. Which products have the highest refund activity?",
        "Q8. How do new and returning sessions differ?",
    ]:
        check(f"Report answers: {heading[:2]}", heading in report_md)

    insight_headings = re.findall(r"^## \d+\. .+$", insights_md, flags=re.MULTILINE)
    check("Insights document has 5 to 7 insights", 5 <= len(insight_headings) <= 7, f"{len(insight_headings)} insights")
    check("Insights cover the required structure", insights_md.count("**Finding.**") == len(insight_headings) and insights_md.count("**Recommended action.**") == len(insight_headings))

    author_match = re.search(r"^Author:\s*(.+?)\s*$", readme_md, re.MULTILINE)
    author = author_match.group(1) if author_match else ""
    check("README names the author", bool(author) and "[YOUR NAME]" not in author, author)

    cover_ok = (
        bool(author)
        and f"<td>{author}</td>" in report_md
        and "19 December 2026" in report_md
        and "AnalystLab Africa" in report_md
    )
    check("Report cover names the author, date and programme", cover_ok, author)

    expected_report_strings = [
        "472,871 sessions", "32,313 orders", "40,025 items sold", "1,731 refunds",
        "$1,938,509.75", "$85,338.69", "$1,853,171.06", "6.83%", "$59.99", "4.32%", "4.40%",
        "1,048,575", "50,915 sessions", "421,956", "$2,999.40", "$144,823.02", "$78,951.07", "$4,949.01",
        "$1,211,057.74", "62.47%", "24,226", "$347,702.04", "17.94%", "$229,260.15", "$150,489.82",
        "24,601", "7,712", "23.87%", "$89.25", "$50.82", "$688,301.76", "$1,250,207.99",
        "316,035", "66.83%", "6.75%", "62,823", "13.29%", "7.19%", "10,685", "2.26%", "3.21%", "83,328",
        "327,027", "69.16%", "145,844", "30.84%", "8.50%", "3.09%", "$5.09", "$1.87", "5.41 percentage points",
        "8.70%", "8.31%", "6.04%", "$61,837.63", "72.46%", "1.28%", "2.23%", "5.11%",
        "394,318", "83.39%", "78,553", "16.61%", "7.83%", "6.64%", "$4.74", "$3.97", "2.71", "2.44", "617",
        "1.24", "0.953", "0.956", "1,096", "0.849", "10,063.5", "$1,009.80", "$2,855.39",
        "173.52%", "126.40%", "106.97%", "20.81%", "$393,247.87", "$1,075,612.19",
        "4,847", "15.00%", "Friday at 11:00", "429", "2,194", "2,188", "2,172", "-0.200", "n = 4",
    ]
    missing_strings = [token for token in expected_report_strings if token not in report_md]
    check("Report contains every headline and table figure checked above", not missing_strings, ", ".join(missing_strings[:8]))

    insight_expected = [
        "145,844 sessions", "30.84%", "3.09%", "8.50%", "5.41 percentage points", "$1.87", "$5.09", "14.07%",
        "78,553", "16.61%", "7.83%", "6.64%", "$4.74", "$3.97", "2.71", "2.44", "617", "1.91%",
        "$1,211,057.74", "62.47%", "$61,837.63", "72.46%", "6.04%", "301", "$13,842.99", "4.32%", "1.28%",
        "316,035", "66.83%", "6.75%", "62,823", "13.29%", "7.19%", "10,685", "2.26%", "3.21%", "$2.08", "$4.28", "$4.04",
        "$393,247.87", "$1,075,612.19", "173.52%", "126.40%", "106.97%", "20.81%", "$63.80", "6.60%", "7.22%", "10,063.5", "0.849", "$144,823.02",
        "4,847", "15.00%", "429", "2,194", "2,188", "2,172",
    ]
    missing_insight = [token for token in insight_expected if token not in insights_md]
    check("Insights document numbers match the checked values", not missing_insight, ", ".join(missing_insight[:8]))

    check("Video script names the author and includes the demo order", "DEMO_ORDER_ID = 1" in script_md and "0:00" in script_md and bool(author) and author in script_md)

    notebook_text = (ROOT / "notebooks" / "01_maven_eda.ipynb").read_text(encoding="utf-8")
    check("Notebook names the author", bool(author) and author in notebook_text)
    check("KPI definitions document exists and covers conversion and revenue", all(token in definitions_md for token in ["Conversion rate", "Gross revenue", "Refund rate by product", "Pageviews per session"]))
    check("README exists", bool(readme_md), f"{len(readme_md):,} characters" if readme_md else "missing")

    # ------------------------------------------------------------ style rules
    prose_paths = [REPORTS / "eda_report.md", DOCS / "insights.md", DOCS / "video_script.md", DOCS / "kpi_definitions.md"]
    if readme_path.exists():
        prose_paths.append(readme_path)
    placeholder_files = [path.name for path in prose_paths if "[YOUR NAME]" in path.read_text(encoding="utf-8")]
    check("No [YOUR NAME] placeholders remain in documents", not placeholder_files, ", ".join(placeholder_files))

    em_dash_hits = []
    banned = [r"\bunlock\b", r"\bleverage\b", r"\bgame[- ]chang", r"\bseamless", r"\brobust insights\b", r"\bdelve\b", r"\bit'?s not .{1,40}, it'?s\b", r"\bnot just .{1,40}, but\b", r"\bdata-driven journey\b", r"\bharness\b", r"\bunleash\b", r"\bempower"]
    style_hits: list[str] = []
    for path in prose_paths:
        text = path.read_text(encoding="utf-8")
        if "\u2014" in text:
            em_dash_hits.append(path.name)
        for pattern in banned:
            for match in re.finditer(pattern, text, flags=re.IGNORECASE):
                style_hits.append(f"{path.name}:{match.group(0)}")
    check("Prose has no em dashes", not em_dash_hits, ", ".join(em_dash_hits))
    check("Prose avoids inflated or contrast phrasing", not style_hits, ", ".join(style_hits[:6]))

    causal_hits = []
    # "results in orders" is the brief's own question wording, so it is excluded.
    # A verb preceded by a negation ("does not show that a session causes an
    # order") is a disclaimer, not a causal claim, and is also skipped.
    causal_patterns = [r"\bcauses?\b", r"\bdrives?\b", r"\bdriven by\b", r"\bleads? to\b", r"\bleading to\b", r"\bdue to\b", r"\bimpact of\b", r"\beffect of\b", r"\bincreases? (revenue|conversion|orders)\b"]
    negation = re.compile(r"(?:\bnot\b|n't\b|\bnever\b|\bno\b)[^.]{0,60}$", re.IGNORECASE)
    for path in [REPORTS / "eda_report.md", DOCS / "insights.md"]:
        text = path.read_text(encoding="utf-8")
        for pattern in causal_patterns:
            for match in re.finditer(pattern, text, flags=re.IGNORECASE):
                before = text[max(0, match.start() - 70) : match.start()]
                if negation.search(before):
                    continue
                line = text[text.rfind("\n", 0, match.start()) + 1 : text.find("\n", match.end())]
                causal_hits.append(f"{path.name}:{match.group(0)} in '{line.strip()[:140]}'")
    check("No causal verbs in report or insights", not causal_hits, " | ".join(causal_hits[:4]))

    # -------------------------------------------------------------------- git
    try:
        tracked = subprocess.run(["git", "ls-files", "data"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
        check("No file under data/ is tracked by git", tracked == "", tracked[:120] if tracked else "data/ ignored")
    except Exception as exc:  # pragma: no cover - environment dependent
        check("No file under data/ is tracked by git", False, f"git check failed: {exc}")

    # -------------------------------------------------------------------- PDF
    pdf_path = REPORTS / "eda_report.pdf"
    if pdf_path.exists() and pdf_path.stat().st_size > 50_000:
        try:
            import pymupdf

            document = pymupdf.open(pdf_path)
            page_count = document.page_count
            first_page = document[0].get_text()
            all_text = "".join(page.get_text() for page in document)
            check("PDF exists and has at least 12 pages", page_count >= 12, f"{page_count} pages, {pdf_path.stat().st_size / 1024:,.0f} KB")
            compact_first = re.sub(r"\s+", "", first_page).upper()
            compact_author = re.sub(r"\s+", "", author).upper()
            check(
                "PDF cover names the author, date and programme",
                bool(author)
                and compact_author in compact_first
                and "19DECEMBER2026" in compact_first
                and "ANALYSTLABAFRICA" in compact_first
                and "YOURNAME" not in compact_first,
            )
            check("PDF text includes the main report sections", all(token in all_text for token in ["Business problem and objectives", "Data and preparation", "Method", "Findings for the eight questions", "Statistical analysis", "Insights and recommendations", "Limitations", "How to reproduce"]))
            check("PDF contains the ten figure captions", sum(1 for index in range(1, 11) if f"Figure {index}." in all_text) == 10, "Figures 1 to 10")
        except Exception as exc:
            check("PDF inspection", False, f"{type(exc).__name__}: {exc}")
    else:
        check("PDF report has been built", False, "reports/eda_report.pdf missing; run scripts/02_build_report.py")

    return finish()


def finish() -> int:
    passed = sum(1 for _, ok, _ in RESULTS if ok)
    total = len(RESULTS)
    failed = [(name, detail) for name, ok, detail in RESULTS if not ok]
    print("=" * 72)
    print(f"Validation result: {passed}/{total} checks passed")
    if failed:
        print("Failed checks:")
        for name, detail in failed:
            print(f"  - {name} :: {detail}")
        return 1
    print("All checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
