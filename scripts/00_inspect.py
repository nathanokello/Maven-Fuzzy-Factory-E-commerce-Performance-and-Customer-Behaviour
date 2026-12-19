"""Inspect the supplied files and write the data-quality evidence.

Run from the project root:
    python scripts/00_inspect.py
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.load import (  # noqa: E402
    cleaning_decisions,
    load_raw,
    profile_raw_files,
    relationship_checks,
    save_profile_tables,
    write_data_quality_summary,
)


def main() -> None:
    raw = load_raw()
    profile = profile_raw_files(raw)
    relationships = relationship_checks(raw)
    decisions = cleaning_decisions(raw)
    save_profile_tables(profile, relationships, decisions)
    summary_path = write_data_quality_summary(profile, relationships, decisions)

    cleaning_log = [
        "# Cleaning log",
        "",
        f"Generated from the supplied files on {profile['generated_utc']} by `scripts/00_inspect.py`. "
        "Counts are measured; no raw file was edited.",
        "",
        decisions.to_markdown(index=False),
        "",
        "The cleaned copies are written to `data/processed/` by `src/clean.py`. "
        "Rows are preserved in every table. The pageview truncation is handled by limiting pageview-per-session calculations to covered sessions, not by deleting sessions.",
        "",
    ]
    (ROOT / "cleaning_log.md").write_text("\n".join(cleaning_log), encoding="utf-8")

    print("Inspection complete.")
    print(profile["reconciliation"][["table", "physical_data_rows", "pandas_rows", "at_excel_row_limit"]].to_string(index=False))
    print("\nKey relationship checks:")
    print(relationships[["check", "count", "passed"]].to_string(index=False))
    print(f"\nWrote {summary_path.relative_to(ROOT)}")
    print("Wrote cleaning_log.md and outputs/tables/row_reconciliation.csv")


if __name__ == "__main__":
    main()
