# Maven Fuzzy Factory: E-commerce Performance and Customer Behaviour

**AnalystLab Africa Experience Lab | Week 2 | Track 2: Data Science**

Author: Nathan Okello
Date: 19 December 2026

This repository contains the complete Week 2 Track 2 project for Maven Fuzzy Factory. It inspects six supplied e-commerce tables, documents data-quality decisions, answers eight exploratory questions, runs four statistical checks, and turns the results into six evidence-based recommendations for management. Everything is reproducible from the code in this repository.

## Headline results

| Area | Result |
|---|---|
| Scope | 472,871 sessions, 32,313 orders, 40,025 items sold, 1,731 refunds and 4 products, 19 March 2012 to 19 March 2015 (refunds to 1 April 2015) |
| Revenue | $1,938,509.75 gross; $1,853,171.06 net after $85,338.69 of refunds |
| Conversion | 32,313 ordering sessions / 472,871 sessions = 6.83% |
| Average order value | $59.99 mean, $49.99 median; 1.24 items per order; 23.87% of orders contain two items |
| Top product | The Original Mr. Fuzzy: $1,211,057.74 (62.47% of gross revenue) from 24,226 units |
| Refunds | 4.32% of items sold and 4.40% of gross revenue; highest product rate is Birthday Sugar Panda at 6.04%; Hudson River Mini bear is lowest at 1.28% |
| Device | Mobile is 30.84% of sessions but converts at 3.09% against 8.50% on desktop, a gap of 5.41 percentage points |
| Marketing source | gsearch 66.83% of sessions at 6.75% conversion; bsearch 13.29% at 7.19%; socialbook 2.26% at 3.21%; direct/unknown 17.62% at 7.34% |
| New versus returning sessions | Returning sessions are 16.61% of traffic, convert at 7.83% against 6.64%, and produce $4.74 per session against $3.97 |
| Growth 2013 to 2014 | Gross revenue rose 173.52% from $393,247.87 to $1,075,612.19; orders rose 126.40%; sessions rose 106.97%; average order value rose 20.81% |
| Daily traffic and orders | Spearman rho = 0.953, Pearson r = 0.956, n = 1,096 days, p < 0.001 |
| 2013 versus 2014 daily revenue | Mann-Whitney U = 10,063.5, p < 0.001, rank-biserial = -0.849 (2013 tends to be lower); median daily revenue $1,009.80 versus $2,855.39 |
| Timing | Friday 11:00 is the busiest weekday-hour cell with 429 orders; weekends carry 15.00% of orders |
| Repeat purchasing | 617 of 32,313 orders (1.91%) are later orders by an existing customer identifier |

All figures above are recomputed independently by `scripts/01_validate.py`.

## Deliverables

| Requirement | Where to find it |
|---|---|
| Reproducible notebook | `notebooks/01_maven_eda.ipynb` (executed top to bottom, outputs saved) |
| Python source | `src/load.py`, `src/clean.py`, `src/metrics.py`, `src/plots.py` |
| Entry-point scripts | `scripts/00_inspect.py`, `scripts/01_validate.py`, `scripts/02_build_report.py` |
| Six or more visualisations | 10 figures in `outputs/figures/` (listed below) |
| EDA PDF report | `reports/eda_report.pdf` (20 pages), source in `reports/eda_report.md`, HTML in `reports/eda_report.html` |
| Seven or fewer insights | 6 insights in `docs/insights.md` and in Section 6 of the report |
| KPI definitions | `docs/kpi_definitions.md` |
| Video script and demo order | `docs/video_script.md` |
| Walkthrough video | Remotion source in `video/`; the rendered MP4 stays local at `video/out/maven_eda_walkthrough.mp4` and is not committed |
| Validation script | `scripts/01_validate.py` (independent recomputation, 170 checks) |
| Audit trail | `docs/data_quality_summary.md`, `cleaning_log.md`, `outputs/tables/row_reconciliation.csv`, `outputs/tables/relationship_checks.csv`, `outputs/tables/cleaning_decisions.csv`, `outputs/tables/column_profile.csv` |
| Dependencies | `requirements.txt` (minimum versions), `requirements.lock.txt` (tested environment) |

## Figures

1. `01_monthly_revenue_orders.png`: monthly gross revenue and orders, with partial months marked.
2. `02_top_products_revenue.png`: gross revenue, revenue share and units by product.
3. `03_sessions_conversion_by_channel.png`: sessions and conversion rate by marketing source.
4. `04_device_comparison.png`: desktop and mobile sessions, conversion and revenue per session.
5. `05_conversion_rate_over_time.png`: monthly conversion rate against the overall rate.
6. `06_refund_rate_by_product.png`: refund rate, refund count and refund value by product.
7. `07_traffic_vs_orders.png`: daily sessions against daily orders with a fitted linear line.
8. `08_new_vs_returning_sessions.png`: new and returning sessions across four measures.
9. `09_weekday_hour_heatmap.png`: orders by weekday and hour.
10. `10_product_units_refund_rate.png`: units sold against refund rate for the four products.

Aggregated supporting tables are in `outputs/tables/`. Machine-readable headline values are in `outputs/tables/kpis.json`.

## Data and data-quality findings

The six supplied CSV files belong in `data/raw/`. They are excluded from version control by `.gitignore`, so a fresh clone does not contain them. Cleaned copies are written to `data/processed/`, also excluded. Neither folder is edited by hand.

The source files were copied from the supplied folder without modification. The supplied folder also contained a second refunds file, `order_item_refunds (1).csv`, which is byte-identical to `order_item_refunds.csv` and is excluded from the analysis.

Key quality findings:

- **Row-count reconciliation:** all six files load with zero difference between physical rows and pandas rows: sessions 472,871; pageviews 1,048,575; orders 32,313; order items 40,025; refunds 1,731; products 4. There are no exact duplicate rows and no duplicate primary keys.
- **Truncated pageviews:** `website_pageviews.csv` has exactly 1,048,575 data rows, the maximum a spreadsheet can hold with one header row. Pageviews stop on 16 January 2015, while sessions and orders continue to 19 March 2015. That leaves 50,915 sessions and 4,341 orders after the cutoff without pageview coverage. Pageview metrics use only the 421,956 covered sessions. No session rows were removed.
- **Missing data dictionary:** the brief lists a data dictionary, but no dictionary file was present in the supplied data. Field meanings were interpreted from names, `_usd` suffixes and cross-table checks. This is recorded as a limitation in `docs/data_quality_summary.md`.
- **Missing marketing fields:** 83,328 sessions (17.62%) have no UTM source, campaign or content, and 39,917 have no referrer. Of these, 39,917 have all four fields missing and 43,411 have a referrer but no UTM values. All are grouped as `direct/unknown`, which is a label for incomplete attribution and not a confirmed direct channel.
- **Revenue reconciliation:** `orders_mav.price_usd` equals the sum of `order_items.price_usd` for every order (maximum difference $0.00). Order-level revenue is used for order totals and item-level revenue for product totals.
- **Refund reconciliation:** every refund amount equals the original item price (maximum difference $0.00). There is one refund per refunded item, and refund timestamps run to 1 April 2015, 13 days after the last order.
- **Keys:** every declared primary key is unique, and every foreign key resolves. Each ordering session has one order and each order has one or two items.

See `docs/data_quality_summary.md` and `cleaning_log.md` for the full evidence, including column profiles and relationship checks.

## Method summary

- Gross revenue is order revenue before refunds. Net revenue subtracts refund value. Operating costs are absent, so the project does not report profit.
- Conversion rate is unique ordering sessions divided by unique sessions, never pageviews.
- Revenue per session divides gross revenue by sessions, including non-ordering sessions.
- Product refund rate is refunded items divided by items sold. Products launched on different dates, so exposure periods differ.
- March 2012 and March 2015 are partial months and are marked in tables and figures.
- Timestamps are used as supplied. The timezone is not documented, so hour-of-day findings are in recorded clock time.
- Four statistical checks are included: descriptive statistics with skewness, daily sessions versus orders correlation (Spearman primary, Pearson comparison), a 2013 versus 2014 Mann-Whitney U test on daily revenue with a rank-biserial effect size, and a product units versus refund rate Spearman correlation with n = 4.
- Every finding is an observational association. The report and insights avoid causal language.
- Only aggregate outputs are published. No customer, session, order or item identifiers appear in `outputs/tables/`, figures or the report.

## Insights

Six recommendations are documented in `docs/insights.md`:

1. Close the mobile conversion gap (30.84% of sessions, 3.09% conversion against 8.50% on desktop).
2. Build a repeat-purchase programme (returning sessions convert better, yet only 1.91% of orders are later orders).
3. Protect Original Mr. Fuzzy and investigate Birthday Sugar Panda (62.47% of revenue; highest refund rate at 6.04%).
4. Audit Socialbook before increasing spend (2.26% of sessions, 3.21% conversion, $2.08 revenue per session).
5. Use full-month metrics to manage growth (2013 to 2014 revenue up 173.52%, conversion up from 6.60% to 7.22%).
6. Schedule around weekday demand (85.00% of orders on weekdays; Friday 11:00 busiest with 429 orders).

Each insight includes its evidence, why it matters, a recommended action and a success measure. These are proposals for controlled tests; the data do not establish that an action would cause the measured change.

## Reproduce from scratch

Tested with Python 3.14.3 on Windows 11. Any Python 3.11 or newer should work with the minimum versions in `requirements.txt`.

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
# Place the six supplied CSV files in data\raw\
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
# Place the six supplied CSV files in data/raw/
python scripts/00_inspect.py
python -m nbconvert --to notebook --execute --inplace notebooks/01_maven_eda.ipynb
python scripts/01_validate.py
python scripts/02_build_report.py
```

What each step does:

| Step | Output |
|---|---|
| `scripts/00_inspect.py` | `docs/data_quality_summary.md`, `cleaning_log.md`, `outputs/tables/row_reconciliation.csv`, `relationship_checks.csv`, `cleaning_decisions.csv`, `column_profile.csv` |
| Notebook | `data/processed/*.csv`, `outputs/tables/*` (including `kpis.json`), `outputs/figures/*.png` |
| `scripts/01_validate.py` | Prints 170 independent PASS/FAIL checks and exits non-zero if any fail |
| `scripts/02_build_report.py` | `reports/eda_report.html` and `reports/eda_report.pdf` through headless Microsoft Edge or Google Chrome |

The notebook is self-contained: it loads from `data/raw/`, cleans in memory, and regenerates all processed tables, aggregate tables and figures. It has no stochastic modelling step, and a fixed random seed is set for reproducibility.

### PDF build note

WeasyPrint was tried first and failed on this Windows machine with `OSError: cannot load library 'libgobject-2.0-0'` (Pango/GTK is not installed). The report is therefore rendered from Markdown to styled HTML and printed with headless Microsoft Edge. The same script also detects Google Chrome. If neither browser is installed, run the notebook and open `reports/eda_report.md` in any Markdown viewer with a PDF export.

## Repository layout

```text
.
|-- README.md
|-- cleaning_log.md                  (generated from the raw files)
|-- requirements.txt
|-- requirements.lock.txt
|-- data/
|   |-- raw/.gitkeep                 (supplied CSVs go here; gitignored)
|   `-- processed/.gitkeep           (cleaned copies; gitignored)
|-- docs/
|   |-- data_quality_summary.md
|   |-- insights.md
|   |-- kpi_definitions.md
|   `-- video_script.md
|-- notebooks/
|   `-- 01_maven_eda.ipynb
|-- outputs/
|   |-- figures/                     (10 PNG files, 160 dpi)
|   `-- tables/                      (aggregate CSV files and kpis.json)
|-- reports/
|   |-- eda_report.md
|   |-- eda_report.html
|   `-- eda_report.pdf
|-- scripts/
|   |-- 00_inspect.py
|   |-- 01_validate.py
|   `-- 02_build_report.py
`-- src/
    |-- __init__.py
    |-- load.py
    |-- clean.py
    |-- metrics.py
    `-- plots.py
`-- video/
    |-- README.md
    |-- package.json
    |-- package-lock.json
    |-- remotion.config.ts
    |-- tsconfig.json
    |-- docs/
    |   |-- storyboard.md          (generated: timings, captions, cue map)
    |   `-- qa_notes.md
    |-- scripts/
    |   |-- copy_audio.mjs         (foley from the template checkout)
    |   |-- build_storyboard.mjs   (regenerates docs/storyboard.md)
    |   |-- export_captions.mjs    (caption windows for the TTS pass)
    |   `-- generate_narration.py  (Edge TTS voice-over, one clip per caption)
    |-- public/
    |   |-- figures/                 (copies of the 10 report PNGs)
    |   `-- audio/                   (foley cues and ATTRIBUTION.md; narration/ generated locally)
    `-- src/
        |-- index.ts, Root.tsx, Walkthrough.tsx
        |-- data.ts, kit.tsx, Chrome.tsx
        `-- scenes/                  (10 section scenes)
```

The rendered MP4 is kept local at `video/out/maven_eda_walkthrough.mp4` and is gitignored together with `video/node_modules/` and the generated narration clips in `video/public/audio/narration/`.

## Walkthrough video

The 7 minute 30 second walkthrough is built as code in `video/` with Remotion 4 and the visual approach of the video-shotcraft template. It follows `docs/video_script.md` with a British male AI voice-over (Microsoft Edge TTS `en-GB-RyanNeural`, generated locally) reading the script word for word. The same script appears as 63 caption lines, so the film works with sound off too. The ten real report figures, the order-1 join demo and the report's tables and recommendations are presented on a cream paper field with the report palette (navy, cream, amber, teal).

- Output: 1920x1080, 30 fps, 13,500 frames (450 s), H.264 MP4 with stereo AAC audio. Narration plus subtle, ducked UI foley only; no background music.
- Timing: captions and narration are aligned to measured speech durations inside each section's share of the 7:30. The section budgets are 0:00 Opening, 0:28 Data quality, 1:19 Method, 1:49 Q1/Q2, 2:44 Q3/demo, 3:29 Q4-Q6, 4:23 Q7/Q8, 5:18 Statistical checks, 6:16 Recommendations, 7:06 Limitations and close.
- Privacy: `user_id` and `website_session_id` never appear. The demo shows order 1 with only `order_id`, `created_at_order`, `product_name`, `items_purchased` and `price_usd_order`; its on-screen snippet is a reflowed version of the script in `docs/video_script.md`.
- All on-screen figures and wording come from the report, `outputs/tables/` and `docs/insights.md`; no causal claims are made.
- The rendered MP4, QA stills, dependencies and generated narration MP3s live in `video/out/`, `video/node_modules/` and `video/public/audio/narration/`, which are gitignored. Only the source, audio cues with attribution and documentation are committed.

To render it locally (Node.js 20 or newer; the first run downloads a small headless Chromium):

```powershell
cd video
npm install
node scripts/copy_audio.mjs "D:/path/to/video-shotcraft-main"   # template foley cues (not committed)
..\.venv\Scripts\python.exe scripts\generate_narration.py        # needs: pip install edge-tts
npm run dev                              # optional live preview in Remotion Studio
npm run typecheck                        # type check
npm run render -- --concurrency=3        # writes out/maven_eda_walkthrough.mp4
```

See `video/README.md` for the scene and sound map, and `video/docs/qa_notes.md` for the frame and audio checks.

## Assumptions and limitations

- No data dictionary was supplied. Field meanings are inferred and should be checked against the official dictionary if it becomes available.
- The pageview file is truncated. Pageviews per session is reported only for sessions on or before 16 January 2015.
- The timezone of the timestamps is unknown.
- 17.62% of sessions have no marketing source and are labelled `direct/unknown`. Some of them have a referrer, so the label is not a pure direct channel.
- The catalogue has four products with different launch dates; the product-level correlation has very low power and is described as very weak evidence.
- Refunds are not adjusted for time at risk, and 27 refunds occur after the last order date.
- Gross and net revenue are not profit. Operating costs are unavailable.
- All statistical results are associations. The 2013 versus 2014 test does not control for trend, seasonality, product launches or marketing mix. The daily traffic and orders correlation can be inflated by the shared upward trend.

