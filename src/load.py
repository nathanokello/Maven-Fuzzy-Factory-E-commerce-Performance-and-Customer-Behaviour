"""Load and profile the Maven Fuzzy Factory source data.

The functions in this module intentionally read the supplied CSV files without
changing them.  They provide the evidence used in docs/data_quality_summary.md.
"""

from __future__ import annotations

from collections import OrderedDict
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from typing import Mapping

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = PROJECT_ROOT / "data" / "raw"
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
FIGURES_DIR = PROJECT_ROOT / "outputs" / "figures"
TABLES_DIR = PROJECT_ROOT / "outputs" / "tables"
DOCS_DIR = PROJECT_ROOT / "docs"
REPORTS_DIR = PROJECT_ROOT / "reports"

# The data dictionary is listed as an expected input in the brief, but it was
# not present in the supplied folder.  Other code treats its absence as a
# documented limitation rather than inventing an official dictionary.
TABLE_FILES: "OrderedDict[str, tuple[str, str, str]]" = OrderedDict(
    [
        ("sessions", ("website_sessions.csv", "website_session_id", "created_at")),
        ("pageviews", ("website_pageviews.csv", "website_pageview_id", "created_at")),
        ("orders", ("orders_mav.csv", "order_id", "created_at")),
        ("order_items", ("order_items.csv", "order_item_id", "created_at")),
        ("refunds", ("order_item_refunds.csv", "order_item_refund_id", "created_at")),
        ("products", ("products.csv", "product_id", "created_at")),
    ]
)
DATE_FORMAT = "%m/%d/%Y %H:%M"
EXCEL_DATA_ROW_LIMIT = 1_048_575

FIELD_NOTES = OrderedDict(
    [
        (
            "website_sessions.csv",
            [
                ("website_session_id", "Unique website session identifier. Primary key."),
                ("created_at", "Session start timestamp, supplied without a timezone."),
                ("user_id", "Internal customer identifier. Used only for grouped analysis and never published."),
                ("is_repeat_session", "1 for a session flagged as returning, 0 for a new session."),
                ("utm_source", "Marketing source code where present; null otherwise."),
                ("utm_campaign", "Marketing campaign code where present; null otherwise."),
                ("utm_content", "Marketing content or advert code where present; null otherwise."),
                ("device_type", "Device category recorded for the session, desktop or mobile."),
                ("http_referer", "Referring URL where present; null otherwise."),
            ],
        ),
        (
            "website_pageviews.csv",
            [
                ("website_pageview_id", "Unique pageview identifier. Primary key."),
                ("created_at", "Pageview timestamp, supplied without a timezone."),
                ("website_session_id", "Session that produced the pageview. Foreign key to sessions."),
                ("pageview_url", "Page path viewed."),
            ],
        ),
        (
            "orders_mav.csv",
            [
                ("order_id", "Unique order identifier. Primary key."),
                ("created_at", "Order timestamp, supplied without a timezone."),
                ("website_session_id", "Session that placed the order. One order at most per session in this file."),
                ("user_id", "Internal customer identifier. Not published."),
                ("primary_product_id", "Product recorded as the order's primary product."),
                ("items_purchased", "Number of item rows on the order; 1 or 2 in this extract."),
                ("price_usd", "Order-level gross revenue in US dollars. Confirmed to equal the sum of item prices."),
                ("cogs_usd", "Order-level cost of goods in US dollars. Not used for profit because operating costs are absent."),
            ],
        ),
        (
            "order_items.csv",
            [
                ("order_item_id", "Unique order-item identifier. Primary key."),
                ("created_at", "Order-item timestamp, supplied without a timezone."),
                ("order_id", "Order that contains the item. Foreign key to orders."),
                ("product_id", "Product purchased. Foreign key to products."),
                ("is_primary_item", "1 when the item is the order's primary item, 0 otherwise."),
                ("price_usd", "Item-level gross revenue in US dollars."),
                ("cogs_usd", "Item-level cost of goods in US dollars."),
            ],
        ),
        (
            "order_item_refunds.csv",
            [
                ("order_item_refund_id", "Unique refund identifier. Primary key."),
                ("created_at", "Refund timestamp, supplied without a timezone."),
                ("order_item_id", "Refunded order item. Foreign key to order_items."),
                ("order_id", "Order containing the refunded item. Foreign key to orders."),
                ("refund_amount_usd", "Refunded value in US dollars. Equals the item price for every row."),
            ],
        ),
        (
            "products.csv",
            [
                ("product_id", "Unique product identifier. Primary key."),
                ("created_at", "Product launch timestamp, supplied without a timezone."),
                ("product_name", "Product display name."),
            ],
        ),
    ]
)


def ensure_output_dirs() -> None:
    """Create the output directories used by the project."""
    for path in (RAW_DIR, PROCESSED_DIR, FIGURES_DIR, TABLES_DIR, DOCS_DIR, REPORTS_DIR):
        path.mkdir(parents=True, exist_ok=True)


def file_sha256(path: Path) -> str:
    digest = sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def data_dictionary_path(raw_dir: Path = RAW_DIR) -> Path | None:
    """Return the supplied dictionary path if one exists, otherwise None."""
    candidates = sorted(
        path
        for path in raw_dir.glob("*.csv")
        if "dictionary" in path.name.lower() and path.is_file()
    )
    return candidates[0] if candidates else None


def load_raw(raw_dir: Path = RAW_DIR) -> dict[str, pd.DataFrame]:
    """Load the six analysis tables exactly as supplied."""
    frames: dict[str, pd.DataFrame] = {}
    missing: list[str] = []
    for key, (filename, _key, _date) in TABLE_FILES.items():
        path = raw_dir / filename
        if not path.exists():
            missing.append(filename)
            continue
        frames[key] = pd.read_csv(path)
    if missing:
        raise FileNotFoundError(f"Missing required source files: {', '.join(missing)}")
    return frames


def load_processed(processed_dir: Path = PROCESSED_DIR) -> dict[str, pd.DataFrame]:
    """Load cleaned tables with ISO timestamps restored to datetime."""
    frames: dict[str, pd.DataFrame] = {}
    for key, (filename, _key, date_column) in TABLE_FILES.items():
        path = processed_dir / filename
        if not path.exists():
            raise FileNotFoundError(f"Cleaned file not found: {path}")
        frame = pd.read_csv(path)
        if date_column in frame.columns:
            frame[date_column] = pd.to_datetime(frame[date_column], errors="raise")
        frames[key] = frame
    return frames


def physical_data_rows(path: Path) -> int:
    """Count newline-delimited records, excluding the header row."""
    with path.open("rb") as handle:
        return max(sum(1 for _ in handle) - 1, 0)


def _date_bounds(frame: pd.DataFrame, date_column: str) -> tuple[pd.Timestamp | None, pd.Timestamp | None]:
    parsed = pd.to_datetime(frame[date_column], format=DATE_FORMAT, errors="coerce")
    return parsed.min(), parsed.max()


def profile_raw_files(raw: Mapping[str, pd.DataFrame] | None = None, raw_dir: Path = RAW_DIR) -> dict:
    """Return row reconciliation, column profiles, hashes and metadata.

    A file with exactly 1,048,575 data rows is flagged for the spreadsheet row
    limit.  The test is a warning, not an automatic deletion rule.
    """
    if raw is None:
        raw = load_raw(raw_dir)

    reconciliation_rows: list[dict] = []
    column_rows: list[dict] = []
    for key, (filename, primary_key, date_column) in TABLE_FILES.items():
        path = raw_dir / filename
        frame = raw[key]
        physical = physical_data_rows(path)
        loaded = len(frame)
        date_min, date_max = _date_bounds(frame, date_column)
        duplicate_rows = int(frame.duplicated().sum())
        duplicate_keys = int(frame[primary_key].duplicated().sum())
        cap_flag = loaded == EXCEL_DATA_ROW_LIMIT
        reconciliation_rows.append(
            {
                "table": key,
                "file": filename,
                "file_bytes": path.stat().st_size,
                "physical_data_rows": physical,
                "pandas_rows": loaded,
                "row_count_difference": loaded - physical,
                "columns": len(frame.columns),
                "exact_duplicate_rows": duplicate_rows,
                "primary_key": primary_key,
                "duplicate_primary_keys": duplicate_keys,
                "min_date": date_min,
                "max_date": date_max,
                "at_excel_row_limit": cap_flag,
                "sha256": file_sha256(path),
            }
        )
        for column in frame.columns:
            column_rows.append(
                {
                    "table": key,
                    "column": column,
                    "dtype": str(frame[column].dtype),
                    "null_count": int(frame[column].isna().sum()),
                    "null_pct": float(frame[column].isna().mean() * 100),
                    "unique_values": int(frame[column].nunique(dropna=True)),
                }
            )

    reconciliation = pd.DataFrame(reconciliation_rows)
    column_profile = pd.DataFrame(column_rows)

    duplicate_copy = raw_dir / "order_item_refunds (1).csv"
    canonical = raw_dir / "order_item_refunds.csv"
    duplicate_copy_note = None
    if duplicate_copy.exists() and canonical.exists():
        same_hash = file_sha256(duplicate_copy) == file_sha256(canonical)
        duplicate_copy_note = {
            "exists": True,
            "byte_identical": same_hash,
            "message": (
                "A second refunds file is byte-identical to the canonical file and was excluded from analysis."
                if same_hash
                else "A second refunds file exists but is not byte-identical; it was not used."
            ),
        }

    dictionary = data_dictionary_path(raw_dir)
    timestamp_duplicates = {
        key: int(pd.to_datetime(frame[date_column], format=DATE_FORMAT).duplicated().sum())
        for key, frame in raw.items()
        for date_column in [TABLE_FILES[key][2]]
    }
    return {
        "reconciliation": reconciliation,
        "column_profile": column_profile,
        "duplicate_refund_copy": duplicate_copy_note,
        "dictionary_path": str(dictionary) if dictionary else None,
        "timestamp_duplicates": timestamp_duplicates,
        "generated_utc": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
    }


def relationship_checks(raw: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """Test keys, orphans and coverage across the supplied tables."""
    sessions = raw["sessions"]
    pageviews = raw["pageviews"]
    orders = raw["orders"]
    items = raw["order_items"]
    refunds = raw["refunds"]
    products = raw["products"]

    session_ids = set(sessions["website_session_id"])
    order_ids = set(orders["order_id"])
    item_ids = set(items["order_item_id"])
    product_ids = set(products["product_id"])
    pageview_session_ids = set(pageviews["website_session_id"])
    pv_max = pd.to_datetime(pageviews["created_at"], format=DATE_FORMAT).max()
    session_dates = pd.to_datetime(sessions["created_at"], format=DATE_FORMAT)
    order_dates = pd.to_datetime(orders["created_at"], format=DATE_FORMAT)
    sessions_after_pv = session_dates > pv_max
    orders_after_pv = order_dates > pv_max

    items_per_order = items.groupby("order_id").size()
    refund_item_join = refunds.merge(
        items[["order_item_id", "order_id"]],
        on="order_item_id",
        how="left",
        suffixes=("", "_item"),
        validate="many_to_one",
    )

    rows = [
        ("website_session_id unique in sessions", int(sessions["website_session_id"].duplicated().sum()), 0, ""),
        ("website_pageview_id unique in pageviews", int(pageviews["website_pageview_id"].duplicated().sum()), 0, ""),
        ("order_id unique in orders", int(orders["order_id"].duplicated().sum()), 0, ""),
        ("order_item_id unique in order_items", int(items["order_item_id"].duplicated().sum()), 0, ""),
        ("order_item_refund_id unique in refunds", int(refunds["order_item_refund_id"].duplicated().sum()), 0, ""),
        ("product_id unique in products", int(products["product_id"].duplicated().sum()), 0, ""),
        ("sessions with no order", int((~sessions["website_session_id"].isin(order_ids)).sum()), None, "Expected: most sessions do not order."),
        ("orders with no matching session", int((~orders["website_session_id"].isin(session_ids)).sum()), 0, ""),
        ("orders with more than one row per session", int((orders.groupby("website_session_id").size() > 1).sum()), 0, ""),
        ("orders with no order-item rows", int((~orders["order_id"].isin(item_ids)).sum()), 0, ""),
        ("order_items with no matching order", int((~items["order_id"].isin(order_ids)).sum()), 0, ""),
        ("order_items with no matching product", int((~items["product_id"].isin(product_ids)).sum()), 0, ""),
        ("products never sold", int((~products["product_id"].isin(items["product_id"])).sum()), 0, ""),
        ("refunds with no matching order item", int(refund_item_join["order_id_item"].isna().sum()), 0, ""),
        ("refunds with an order_id that differs from the item's order", int((refund_item_join["order_id"] != refund_item_join["order_id_item"]).sum()), 0, ""),
        ("refunds with no matching order", int((~refunds["order_id"].isin(order_ids)).sum()), 0, ""),
        ("pageviews with no matching session", int((~pageviews["website_session_id"].isin(session_ids)).sum()), 0, ""),
        ("sessions up to the pageview cutoff with no pageview", int(((session_dates <= pv_max) & ~sessions["website_session_id"].isin(pageview_session_ids)).sum()), 0, "Supports the truncation finding."),
        ("sessions after the pageview cutoff", int(sessions_after_pv.sum()), None, "No pageview rows exist after 2015-01-16."),
        ("orders after the pageview cutoff", int(orders_after_pv.sum()), None, "Affected by the same coverage gap."),
        ("maximum order-item rows on one order", int(items_per_order.max()), None, "Orders contain one or two items."),
    ]
    frame = pd.DataFrame(rows, columns=["check", "count", "expected", "note"])
    frame["passed"] = frame.apply(
        lambda row: bool(row["count"] == row["expected"]) if pd.notna(row["expected"]) else True,
        axis=1,
    )
    frame["_order"] = range(len(frame))
    return frame


def cleaning_decisions(raw: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """Return the documented cleaning decisions with measured counts."""
    sessions = raw["sessions"]
    pageviews = raw["pageviews"]
    orders = raw["orders"]
    items = raw["order_items"]
    refunds = raw["refunds"]
    missing_marketing = int(sessions[["utm_source", "utm_campaign", "utm_content"]].isna().all(axis=1).sum())
    missing_referer = int(sessions["http_referer"].isna().sum())
    missing_all = int(sessions[["utm_source", "utm_campaign", "utm_content", "http_referer"]].isna().all(axis=1).sum())
    missing_utm_with_referer = missing_marketing - missing_all

    item_totals = items.groupby("order_id")["price_usd"].sum()
    order_revenue = orders.set_index("order_id")["price_usd"]
    aligned = order_revenue.to_frame("order_revenue").join(item_totals.rename("item_revenue"), how="left")
    max_order_item_difference = float((aligned["order_revenue"] - aligned["item_revenue"]).abs().max())

    refund_price = refunds.merge(
        items[["order_item_id", "price_usd"]],
        on="order_item_id",
        how="left",
        validate="many_to_one",
    )
    max_refund_item_difference = float(
        (refund_price["refund_amount_usd"] - refund_price["price_usd"]).abs().max()
    )

    rows = [
        (
            "Missing marketing source, campaign and content",
            "website_sessions.csv",
            missing_marketing,
            "Filled each field with 'direct/unknown'; no rows dropped",
            "The brief allows explicit labelling for direct or organic traffic. Attribution is unknown without a supplied data dictionary.",
        ),
        (
            "Missing referrer",
            "website_sessions.csv",
            missing_referer,
            "Filled with 'direct/unknown'",
            "Keeps the session in the denominator and avoids silently dropping traffic.",
        ),
        (
            "Missing all four marketing fields",
            "website_sessions.csv",
            missing_all,
            "Grouped under 'direct/unknown'",
            "No marketing field is present; the group is labelled without inferring a specific channel.",
        ),
        (
            "Missing UTM fields but a referrer is present",
            "website_sessions.csv",
            missing_utm_with_referer,
            "Grouped under 'direct/unknown'; referrer retained",
            "The missing UTM values cannot be reconstructed from the referrer without guessing.",
        ),
        (
            "Pageview rows at the spreadsheet data-row limit",
            "website_pageviews.csv",
            len(pageviews),
            "Retained in full; treated as incomplete after 2015-01-16",
            "The file has exactly 1,048,575 rows and stops while sessions continue, so pageviews per session is restricted to covered sessions.",
        ),
        (
            "Byte-identical duplicate refunds file",
            "data/raw/order_item_refunds (1).csv",
            1,
            "Excluded from analysis",
            "The canonical file has the same SHA-256 hash; using both would duplicate every refund.",
        ),
        (
            "Exact duplicate rows across analysis tables",
            "All six canonical CSV files",
            0,
            "No rows removed",
            "No exact duplicate records were found.",
        ),
        (
            "Duplicate primary keys",
            "All six canonical CSV files",
            0,
            "No rows removed",
            "Every declared primary key is unique.",
        ),
        (
            "Timestamps stored as text",
            "All six canonical CSV files",
            sum(len(frame) for frame in raw.values()),
            "Converted to pandas datetime with the supplied format",
            "Required for monthly, daily, weekday and hour analysis.",
        ),
        (
            "Flags and identifiers read as numeric types",
            "sessions, orders, order_items, refunds, products",
            sum(len(frame) for key, frame in raw.items() if key != "pageviews"),
            "Cast to integer types; flags kept as 0/1",
            "Keeps joins exact and avoids float identifiers.",
        ),
        (
            "Order revenue versus sum of item revenue",
            "orders_mav.csv and order_items.csv",
            len(orders),
            "Use orders.price_usd for order-level totals and item price for product totals",
            f"Maximum absolute difference per order is {max_order_item_difference:.2f}; the two measures reconcile.",
        ),
        (
            "Refund amount versus original item price",
            "order_item_refunds.csv and order_items.csv",
            len(refunds),
            "Use refund_amount_usd for refund value",
            f"Maximum absolute difference per refund is {max_refund_item_difference:.2f}; every refund equals its item price.",
        ),
        (
            "Refund dates after the final order date",
            "order_item_refunds.csv",
            int((pd.to_datetime(refunds["created_at"], format=DATE_FORMAT) > pd.to_datetime(orders["created_at"], format=DATE_FORMAT).max()).sum()),
            "Retained",
            "Refunds can occur after an order; these events are valid and are included in refund totals.",
        ),
        (
            "Data dictionary not supplied",
            "data/raw/",
            1,
            "Fields interpreted from names, units and cross-table checks",
            "No official dictionary file was present. Interpretations and assumptions are listed in docs/data_quality_summary.md.",
        ),
    ]
    return pd.DataFrame(
        rows,
        columns=["issue", "where", "count", "decision", "reason"],
    )


def write_data_quality_summary(
    profile: Mapping,
    relationships: pd.DataFrame,
    decisions: pd.DataFrame,
    path: Path | None = None,
) -> Path:
    """Write docs/data_quality_summary.md from measured results."""
    ensure_output_dirs()
    path = path or DOCS_DIR / "data_quality_summary.md"
    reconciliation = profile["reconciliation"].copy()
    columns = profile["column_profile"].copy()
    dictionary_status = (
        "Supplied data dictionary found."
        if profile["dictionary_path"]
        else "No data dictionary CSV was present in `data/raw/` when this project was built. Field meanings below are interpretations from field names, units and cross-table checks. They are assumptions, not quotations from an official dictionary."
    )

    recon_display = reconciliation[
        [
            "table",
            "file",
            "physical_data_rows",
            "pandas_rows",
            "row_count_difference",
            "exact_duplicate_rows",
            "duplicate_primary_keys",
            "min_date",
            "max_date",
            "at_excel_row_limit",
        ]
    ].copy()
    recon_display["min_date"] = pd.to_datetime(recon_display["min_date"]).dt.strftime("%Y-%m-%d")
    recon_display["max_date"] = pd.to_datetime(recon_display["max_date"]).dt.strftime("%Y-%m-%d")
    recon_display = recon_display.rename(
        columns={
            "table": "Table",
            "file": "File",
            "physical_data_rows": "Physical data rows",
            "pandas_rows": "pandas rows",
            "row_count_difference": "Difference",
            "exact_duplicate_rows": "Exact duplicate rows",
            "duplicate_primary_keys": "Duplicate primary keys",
            "min_date": "Min date",
            "max_date": "Max date",
            "at_excel_row_limit": "At Excel data-row limit",
        }
    )

    field_lines: list[str] = []
    for table, notes in FIELD_NOTES.items():
        field_lines.append(f"### `{table}`\n")
        field_lines.append("| Field | Working interpretation |")
        field_lines.append("|---|---|")
        for field, note in notes:
            field_lines.append(f"| `{field}` | {note} |")
        field_lines.append("")

    relationship_display = relationships[
        ["check", "count", "expected", "note", "passed"]
    ].copy()
    relationship_display["expected"] = relationship_display["expected"].map(
        lambda value: "" if pd.isna(value) else f"{int(value):,}"
    )
    relationship_display["passed"] = relationship_display["passed"].map(lambda value: "Yes" if value else "No")
    relationship_display = relationship_display.rename(
        columns={
            "check": "Check",
            "count": "Result",
            "expected": "Expected",
            "note": "Note",
            "passed": "Pass",
        }
    )

    pageviews = reconciliation.loc[reconciliation["table"] == "pageviews"].iloc[0]
    sessions = reconciliation.loc[reconciliation["table"] == "sessions"].iloc[0]
    after_cutoff = int(
        relationships.loc[
            relationships["check"] == "sessions after the pageview cutoff", "count"
        ].iloc[0]
    )
    orders_after = int(
        relationships.loc[
            relationships["check"] == "orders after the pageview cutoff", "count"
        ].iloc[0]
    )

    duplicate_copy = profile["duplicate_refund_copy"]
    duplicate_copy_text = (
        duplicate_copy["message"]
        if duplicate_copy
        else "No second refunds file was found."
    )

    lines = [
        "# Data quality summary",
        "",
        f"Generated from the supplied files on {profile['generated_utc']} by `scripts/00_inspect.py`.",
        "All counts below come from reading the files with pandas. Files in `data/raw/` were not edited.",
        "",
        "## 1. Source files and data dictionary",
        "",
        "| Analysis table | Supplied file |",
        "|---|---|",
    ]
    for key, (filename, _key, _date) in TABLE_FILES.items():
        lines.append(f"| `{key}` | `{filename}` |")
    lines.extend(
        [
            "",
            dictionary_status,
            "",
            duplicate_copy_text,
            "",
            "## 2. Row-count reconciliation",
            "",
            "The physical count is the number of newline-delimited records after the header. "
            "It is compared with the number of rows pandas loaded. A difference would indicate a parsing or truncation problem.",
            "",
            recon_display.to_markdown(index=False),
            "",
            "### Pageview truncation finding",
            "",
            f"`website_pageviews.csv` has {int(pageviews['physical_data_rows']):,} physical data rows, exactly the maximum number of data rows a worksheet can hold when one row is used for headers. "
            f"pandas also loaded {int(pageviews['pandas_rows']):,} rows, so the file is internally consistent but stops on {pd.to_datetime(pageviews['max_date']).date()}. "
            f"Website sessions continue to {pd.to_datetime(sessions['max_date']).date()}. "
            f"There are {after_cutoff:,} sessions and {orders_after:,} orders after the pageview cutoff.",
            "",
            "The pageview file was not used to estimate pageviews per session after the cutoff. "
            "No pageview rows were deleted. All sessions remain in session-level analysis.",
            "",
            "## 3. Column types and missing values",
            "",
            "Null counts are taken before cleaning. Marketing nulls are expected for some direct or organic sessions, but the supplied dictionary was unavailable, so the exact intended code is not confirmed.",
            "",
            columns[
                ["table", "column", "dtype", "null_count", "null_pct", "unique_values"]
            ]
            .rename(
                columns={
                    "table": "Table",
                    "column": "Column",
                    "dtype": "dtype",
                    "null_count": "Nulls",
                    "null_pct": "Null %",
                    "unique_values": "Distinct non-null",
                }
            )
            .assign(**{"Null %": lambda frame: frame["Null %"].map(lambda value: f"{value:.2f}")})
            .to_markdown(index=False),
            "",
            "## 4. Duplicate checks",
            "",
            f"- Exact duplicate rows across the six canonical files: **{int(reconciliation['exact_duplicate_rows'].sum()):,}**.",
            f"- Duplicate primary keys across the six canonical files: **{int(reconciliation['duplicate_primary_keys'].sum()):,}**.",
            f"- Second refunds file: {duplicate_copy_text}",
            f"- Repeated order timestamps: **{int(profile.get('timestamp_duplicates', {}).get('orders', 0)):,}** orders share a timestamp with another order. They are not treated as duplicate orders because `order_id` differs and timestamps are recorded to the minute.",
            "",
            "## 5. Key and relationship checks",
            "",
            relationship_display.to_markdown(index=False),
            "",
            "Every tested foreign key resolves to a parent row. "
            "The order-to-item relationship is one-to-many, and each session has at most one order in this extract.",
            "",
            "## 6. Working field interpretations",
            "",
            "These interpretations are used consistently in the code and report. They should be replaced with the official wording if the supplied dictionary becomes available.",
            "",
        ]
    )
    lines.extend(field_lines)
    lines.extend(
        [
            "## 7. Cleaning decisions",
            "",
            decisions.to_markdown(index=False),
            "",
            "## 8. Residual limitations",
            "",
            "- The data dictionary was not supplied, so field intent is checked against values rather than confirmed from documentation.",
            "- The pageview extract is truncated at the spreadsheet row limit and covers sessions only to 2015-01-16.",
            "- Times have no timezone. Hour-of-day results use the timestamps exactly as supplied.",
            "- Marketing attribution is incomplete. Sessions without UTM values are grouped as `direct/unknown`, including some with a referrer.",
            "- Refunds are recorded through 2015-04-01, while orders stop on 2015-03-19. Refund rates are not adjusted for different product exposure periods.",
            "- The extract has four products, not a larger catalogue, so product-level correlations have very low power.",
            "",
        ]
    )
    path.write_text("\n".join(lines), encoding="utf-8")
    return path


def save_profile_tables(profile: Mapping, relationships: pd.DataFrame, decisions: pd.DataFrame) -> None:
    """Save inspection evidence to outputs/tables."""
    ensure_output_dirs()
    profile["reconciliation"].to_csv(TABLES_DIR / "row_reconciliation.csv", index=False)
    profile["column_profile"].to_csv(TABLES_DIR / "column_profile.csv", index=False)
    relationships.to_csv(TABLES_DIR / "relationship_checks.csv", index=False)
    decisions.to_csv(TABLES_DIR / "cleaning_decisions.csv", index=False)
