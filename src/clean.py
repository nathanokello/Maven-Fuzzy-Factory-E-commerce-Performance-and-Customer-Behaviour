"""Clean and persist the Maven Fuzzy Factory analysis tables.

No source rows are dropped.  Missing marketing values are labelled explicitly
and documented in cleaning_log.md.  The functions return both the cleaned
frames and measured reconciliation checks.
"""

from __future__ import annotations

from pathlib import Path
from typing import Mapping

import numpy as np
import pandas as pd

from .load import DATE_FORMAT, PROCESSED_DIR, TABLE_FILES, ensure_output_dirs

MARKETING_FILL = "direct/unknown"


def _parse_timestamp(series: pd.Series) -> pd.Series:
    return pd.to_datetime(series, format=DATE_FORMAT, errors="raise")


def clean_sessions(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    for column in ("website_session_id", "user_id", "is_repeat_session"):
        cleaned[column] = cleaned[column].astype("int64")
    for column in ("utm_source", "utm_campaign", "utm_content", "http_referer"):
        cleaned[column] = (
            cleaned[column]
            .astype("string")
            .str.strip()
            .replace({"": pd.NA})
            .fillna(MARKETING_FILL)
            .astype("str")
        )
    cleaned["device_type"] = cleaned["device_type"].astype("str").str.strip().str.lower()
    return cleaned


def clean_pageviews(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    for column in ("website_pageview_id", "website_session_id"):
        cleaned[column] = cleaned[column].astype("int64")
    cleaned["pageview_url"] = cleaned["pageview_url"].astype("str").str.strip()
    return cleaned


def clean_orders(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    for column in ("order_id", "website_session_id", "user_id", "primary_product_id", "items_purchased"):
        cleaned[column] = cleaned[column].astype("int64")
    for column in ("price_usd", "cogs_usd"):
        cleaned[column] = cleaned[column].astype("float64")
    return cleaned


def clean_order_items(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    for column in ("order_item_id", "order_id", "product_id", "is_primary_item"):
        cleaned[column] = cleaned[column].astype("int64")
    for column in ("price_usd", "cogs_usd"):
        cleaned[column] = cleaned[column].astype("float64")
    return cleaned


def clean_refunds(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    for column in ("order_item_refund_id", "order_item_id", "order_id"):
        cleaned[column] = cleaned[column].astype("int64")
    cleaned["refund_amount_usd"] = cleaned["refund_amount_usd"].astype("float64")
    return cleaned


def clean_products(frame: pd.DataFrame) -> pd.DataFrame:
    cleaned = frame.copy()
    cleaned["created_at"] = _parse_timestamp(cleaned["created_at"])
    cleaned["product_id"] = cleaned["product_id"].astype("int64")
    cleaned["product_name"] = cleaned["product_name"].astype("str").str.strip()
    return cleaned


CLEANERS = {
    "sessions": clean_sessions,
    "pageviews": clean_pageviews,
    "orders": clean_orders,
    "order_items": clean_order_items,
    "refunds": clean_refunds,
    "products": clean_products,
}


def save_processed(data: Mapping[str, pd.DataFrame], processed_dir: Path = PROCESSED_DIR) -> None:
    ensure_output_dirs()
    processed_dir.mkdir(parents=True, exist_ok=True)
    for key, frame in data.items():
        filename = TABLE_FILES[key][0]
        frame.to_csv(
            processed_dir / filename,
            index=False,
            date_format="%Y-%m-%d %H:%M:%S",
            encoding="utf-8",
        )


def reconciliation_checks(raw: Mapping[str, pd.DataFrame], cleaned: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """Reconcile business rules after type conversion."""
    orders = cleaned["orders"]
    items = cleaned["order_items"]
    refunds = cleaned["refunds"]
    sessions = cleaned["sessions"]
    pageviews = cleaned["pageviews"]

    item_totals = items.groupby("order_id")["price_usd"].sum()
    joined_revenue = orders.set_index("order_id").join(item_totals.rename("item_revenue"), how="left")
    revenue_gap = float((joined_revenue["price_usd"] - joined_revenue["item_revenue"]).abs().max())

    refund_check = refunds.merge(
        items[["order_item_id", "price_usd"]],
        on="order_item_id",
        how="left",
        validate="many_to_one",
    )
    refund_gap = float((refund_check["refund_amount_usd"] - refund_check["price_usd"]).abs().max())

    checks = [
        ("Rows preserved in sessions", len(raw["sessions"]), len(sessions)),
        ("Rows preserved in pageviews", len(raw["pageviews"]), len(pageviews)),
        ("Rows preserved in orders", len(raw["orders"]), len(orders)),
        ("Rows preserved in order items", len(raw["order_items"]), len(items)),
        ("Rows preserved in refunds", len(raw["refunds"]), len(refunds)),
        ("Rows preserved in products", len(raw["products"]), len(cleaned["products"])),
        ("Order revenue gap versus item sum (USD)", 0.0, revenue_gap),
        ("Refund amount gap versus item price (USD)", 0.0, refund_gap),
        ("Order rows without item rows", 0, int((~orders["order_id"].isin(items["order_id"])).sum())),
        ("Refund rows without item rows", 0, int((~refunds["order_item_id"].isin(items["order_item_id"])).sum())),
        ("Pageview rows without sessions", 0, int((~pageviews["website_session_id"].isin(sessions["website_session_id"])).sum())),
        ("Orders without sessions", 0, int((~orders["website_session_id"].isin(sessions["website_session_id"])).sum())),
        ("Null marketing fields after cleaning", 0, int(sessions[["utm_source", "utm_campaign", "utm_content", "http_referer"]].isna().sum().sum())),
    ]
    frame = pd.DataFrame(checks, columns=["check", "expected", "actual"])
    frame["passed"] = np.isclose(frame["actual"].astype(float), frame["expected"].astype(float))
    return frame


def clean_all(raw: Mapping[str, pd.DataFrame] | None = None, save: bool = True) -> dict:
    """Clean all tables, preserve row counts and return quality evidence."""
    if raw is None:
        from .load import load_raw

        raw = load_raw()

    cleaned = {key: CLEANERS[key](frame) for key, frame in raw.items()}
    checks = reconciliation_checks(raw, cleaned)
    if not bool(checks["passed"].all()):
        failed = checks.loc[~checks["passed"], "check"].tolist()
        raise ValueError(f"Cleaning reconciliation failed: {failed}")
    if save:
        save_processed(cleaned)
    return {
        "data": cleaned,
        "checks": checks,
        "rows_before": {key: len(frame) for key, frame in raw.items()},
        "rows_after": {key: len(frame) for key, frame in cleaned.items()},
    }
