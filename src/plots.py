"""Publication figures for the Maven Fuzzy Factory EDA.

Every figure is written to outputs/figures at 160 dpi and uses the same palette.
The plotting functions take aggregated tables only.
"""

from __future__ import annotations

from pathlib import Path
from typing import Mapping

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from matplotlib.patches import Patch, Rectangle
from matplotlib.ticker import MaxNLocator, PercentFormatter, StrMethodFormatter

from .load import FIGURES_DIR, ensure_output_dirs
from .metrics import WEEKDAY_ORDER

NAVY = "#17324D"
TEAL = "#2A9D8F"
GOLD = "#E9C46A"
CORAL = "#E76F51"
SLATE = "#6C7A89"
LIGHT_BLUE = "#8FB9CF"
PALE = "#DDE7EC"
SOURCE_COLORS = {
    "gsearch": NAVY,
    "bsearch": TEAL,
    "direct/unknown": GOLD,
    "socialbook": CORAL,
}

sns.set_theme(
    style="whitegrid",
    context="notebook",
    font_scale=1.02,
    rc={
        "axes.edgecolor": "#C3CDD5",
        "axes.labelcolor": "#263238",
        "axes.titleweight": "bold",
        "axes.titlesize": 13,
        "figure.facecolor": "white",
        "axes.facecolor": "white",
        "grid.color": "#E6EBEF",
        "grid.linewidth": 0.8,
        "xtick.color": "#455A64",
        "ytick.color": "#455A64",
        "font.family": "DejaVu Sans",
    },
)


def _save(fig: plt.Figure, filename: str, note: str | None = None) -> Path:
    ensure_output_dirs()
    if note:
        fig.text(0.01, 0.005, note, fontsize=8.2, color=SLATE, ha="left", va="bottom")
    path = FIGURES_DIR / filename
    fig.savefig(path, dpi=160, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    return path


def _hide_top_right(ax: plt.Axes) -> None:
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)


def plot_monthly_revenue(monthly: pd.DataFrame) -> Path:
    positions = np.arange(len(monthly))
    fig, (ax1, ax2) = plt.subplots(
        2,
        1,
        figsize=(12, 7.6),
        sharex=True,
        gridspec_kw={"height_ratios": [2.2, 1.0], "hspace": 0.12},
    )
    colors = [GOLD if partial else NAVY for partial in monthly["is_partial"]]
    bars = ax1.bar(positions, monthly["revenue"], width=0.74, color=colors, edgecolor="white", linewidth=0.5)
    for bar, partial, value in zip(bars, monthly["is_partial"], monthly["revenue"]):
        if partial:
            bar.set_hatch("//")
            bar.set_alpha(0.9)
            ax1.text(
                bar.get_x() + bar.get_width() / 2,
                value + 4500,
                "*",
                ha="center",
                va="bottom",
                fontsize=12,
                color=CORAL,
                fontweight="bold",
            )
    ax1.set_ylabel("Gross revenue (USD)")
    ax1.yaxis.set_major_formatter(StrMethodFormatter("${x:,.0f}"))
    ax1.set_ylim(0, monthly["revenue"].max() * 1.20)
    ax1.set_xlim(-0.7, len(monthly) - 0.3)
    ax1.set_title("Monthly revenue and orders, March 2012 to March 2015", loc="left")
    ax1.legend(
        handles=[
            Patch(facecolor=NAVY, label="Full month"),
            Patch(facecolor=GOLD, hatch="//", edgecolor="white", label="Partial month"),
        ],
        frameon=False,
        loc="upper left",
    )
    _hide_top_right(ax1)

    ax2.plot(positions, monthly["orders"], color=TEAL, linewidth=2.2, marker="o", markersize=4)
    ax2.set_ylabel("Orders")
    ax2.set_xlabel("Month")
    ax2.yaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
    ax2.set_ylim(0, monthly["orders"].max() * 1.16)
    _hide_top_right(ax2)

    tick_positions = positions[::3]
    tick_labels = [monthly["month_label"].iloc[index].replace(" ", "\n") for index in tick_positions]
    ax2.set_xticks(tick_positions)
    ax2.set_xticklabels(tick_labels)
    for ax in (ax1, ax2):
        ax.grid(axis="x", visible=False)
    fig.subplots_adjust(bottom=0.16)
    return _save(
        fig,
        "01_monthly_revenue_orders.png",
        "Bars marked * are partial months. March 2012 starts on the 19th; March 2015 ends on the 19th.",
    )


def plot_top_products(products: pd.DataFrame) -> Path:
    plot_df = products.sort_values("revenue", ascending=True)
    fig, ax = plt.subplots(figsize=(11, 5.6))
    colors = [CORAL if idx == len(plot_df) - 1 else NAVY for idx in range(len(plot_df))]
    bars = ax.barh(plot_df["product_short"], plot_df["revenue"], color=colors, height=0.58)
    for bar, row in zip(bars, plot_df.itertuples(index=False)):
        ax.text(
            bar.get_width() + plot_df["revenue"].max() * 0.015,
            bar.get_y() + bar.get_height() / 2,
            f"${row.revenue:,.0f}  |  {row.revenue_share:.1%} of revenue  |  {row.units:,} units",
            va="center",
            fontsize=9.5,
            color="#263238",
        )
    ax.set_xlim(0, plot_df["revenue"].max() * 1.38)
    ax.set_xlabel("Gross revenue (USD)")
    ax.set_ylabel("")
    ax.xaxis.set_major_formatter(StrMethodFormatter("${x:,.0f}"))
    ax.set_title("Products ranked by gross revenue", loc="left")
    _hide_top_right(ax)
    ax.grid(axis="y", visible=False)
    fig.tight_layout()
    return _save(fig, "02_top_products_revenue.png", "Revenue is item-level gross revenue. There are four products in the extract.")


def plot_channels(channels: pd.DataFrame) -> Path:
    plot_df = channels.sort_values("sessions", ascending=False).copy()
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12.5, 5.2), gridspec_kw={"width_ratios": [1.22, 1.0]})
    colors = [SOURCE_COLORS.get(value, SLATE) for value in plot_df["value"]]
    bars = ax1.barh(plot_df["value"], plot_df["sessions"], color=colors, height=0.58)
    ax1.invert_yaxis()
    for bar, row in zip(bars, plot_df.itertuples(index=False)):
        ax1.text(
            bar.get_width() + plot_df["sessions"].max() * 0.018,
            bar.get_y() + bar.get_height() / 2,
            f"{row.sessions:,} ({row.session_share:.1%})",
            va="center",
            fontsize=9,
        )
    ax1.set_xlim(0, plot_df["sessions"].max() * 1.34)
    ax1.xaxis.set_major_locator(MaxNLocator(nbins=4, integer=True))
    ax1.set_xlabel("Sessions")
    ax1.set_ylabel("")
    ax1.xaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
    ax1.set_title("Sessions by marketing source", loc="left")
    _hide_top_right(ax1)
    ax1.grid(axis="y", visible=False)

    bars2 = ax2.barh(plot_df["value"], plot_df["conversion_rate"], color=colors, height=0.58)
    ax2.invert_yaxis()
    for bar, value in zip(bars2, plot_df["conversion_rate"]):
        ax2.text(
            bar.get_width() + 0.0015,
            bar.get_y() + bar.get_height() / 2,
            f"{value:.2%}",
            va="center",
            fontsize=9,
        )
    ax2.set_xlim(0, plot_df["conversion_rate"].max() * 1.27)
    ax2.xaxis.set_major_formatter(PercentFormatter(1.0, decimals=0))
    ax2.set_xlabel("Session-to-order conversion rate")
    ax2.set_ylabel("")
    ax2.set_title("Conversion rate by source", loc="left")
    _hide_top_right(ax2)
    ax2.grid(axis="y", visible=False)
    fig.tight_layout()
    return _save(
        fig,
        "03_sessions_conversion_by_channel.png",
        "direct/unknown groups sessions with no marketing source. It is a label, not an inferred channel.",
    )


def plot_devices(devices: pd.DataFrame) -> Path:
    plot_df = devices.sort_values("sessions", ascending=False).copy()
    colors = [NAVY if value == "desktop" else TEAL for value in plot_df["value"]]
    fig, axes = plt.subplots(1, 3, figsize=(12, 4.8))
    series = [
        ("sessions", "Sessions", "{x:,.0f}", None),
        ("conversion_rate", "Conversion rate", None, PercentFormatter(1.0, decimals=1)),
        ("revenue_per_session", "Revenue per session", "${x:,.2f}", None),
    ]
    for ax, (column, label, fmt, formatter) in zip(axes, series):
        bars = ax.bar(plot_df["value"], plot_df[column], color=colors, width=0.55)
        for bar, value in zip(bars, plot_df[column]):
            if column == "conversion_rate":
                text = f"{value:.2%}"
            elif column == "revenue_per_session":
                text = f"${value:,.2f}"
            else:
                text = f"{int(value):,}"
            ax.text(bar.get_x() + bar.get_width() / 2, value * 1.03, text, ha="center", va="bottom", fontsize=10)
        ax.set_title(label, loc="left", fontsize=11)
        ax.set_xlabel("")
        ax.set_ylabel("")
        ax.set_ylim(0, plot_df[column].max() * 1.20)
        if fmt:
            ax.yaxis.set_major_formatter(StrMethodFormatter(fmt))
        if formatter:
            ax.yaxis.set_major_formatter(formatter)
        ax.tick_params(axis="x", labelsize=11)
        _hide_top_right(ax)
        ax.grid(axis="x", visible=False)
    fig.suptitle("Desktop and mobile: traffic, conversion and revenue per session", x=0.01, ha="left", fontsize=13, fontweight="bold")
    fig.tight_layout(rect=(0, 0.03, 1, 0.93))
    return _save(fig, "04_device_comparison.png", "Revenue per session uses gross order revenue divided by sessions, not by orders.")


def plot_conversion_over_time(monthly: pd.DataFrame, overall_rate: float) -> Path:
    positions = np.arange(len(monthly))
    fig, ax = plt.subplots(figsize=(11.5, 5.4))
    ax.plot(positions, monthly["conversion_rate"], color=NAVY, linewidth=2.1, marker="o", markersize=4.2)
    ax.axhline(overall_rate, color=CORAL, linestyle="--", linewidth=1.4, label=f"Overall {overall_rate:.2%}")
    first = monthly.iloc[0]
    last = monthly.iloc[-1]
    ax.annotate(
        f"{first['conversion_rate']:.2%}",
        (0, first["conversion_rate"]),
        textcoords="offset points",
        xytext=(4, 10),
        ha="left",
        fontsize=8.5,
        color=NAVY,
    )
    ax.annotate(
        f"{last['conversion_rate']:.2%}",
        (len(monthly) - 1, last["conversion_rate"]),
        textcoords="offset points",
        xytext=(-5, -16),
        ha="right",
        va="top",
        fontsize=8.5,
        color=NAVY,
    )
    ax.set_xlim(-0.6, len(monthly) - 0.4)
    ax.set_ylim(0, max(0.10, monthly["conversion_rate"].max() * 1.18))
    ax.yaxis.set_major_formatter(PercentFormatter(1.0, decimals=0))
    ax.set_ylabel("Conversion rate")
    ax.set_xlabel("Month")
    ax.set_title("Session-to-order conversion rate over time", loc="left")
    tick_positions = positions[::3]
    tick_labels = [monthly["month_label"].iloc[index].replace(" ", "\n") for index in tick_positions]
    ax.set_xticks(tick_positions)
    ax.set_xticklabels(tick_labels)
    ax.legend(frameon=False, loc="lower right")
    _hide_top_right(ax)
    ax.grid(axis="x", visible=False)
    fig.tight_layout()
    return _save(
        fig,
        "05_conversion_rate_over_time.png",
        "Conversion = unique ordering sessions / unique sessions in the month. Partial months are included.",
    )


def plot_refund_rates(products: pd.DataFrame, overall_rate: float) -> Path:
    plot_df = products.sort_values("refund_rate", ascending=True).copy()
    fig, ax = plt.subplots(figsize=(11.2, 5.4))
    bars = ax.barh(plot_df["product_short"], plot_df["refund_rate"], color=CORAL, height=0.56)
    for bar, row in zip(bars, plot_df.itertuples(index=False)):
        ax.text(
            bar.get_width() + 0.0016,
            bar.get_y() + bar.get_height() / 2,
            f"{row.refund_rate:.2%}\n{row.refund_count:,} refunds | ${row.refund_value:,.0f}",
            va="center",
            fontsize=9,
            linespacing=1.2,
        )
    ax.axvline(overall_rate, color=NAVY, linestyle="--", linewidth=1.3, label=f"Overall {overall_rate:.2%}")
    ax.set_xlim(0, max(plot_df["refund_rate"].max(), overall_rate) * 1.48)
    ax.xaxis.set_major_formatter(PercentFormatter(1.0, decimals=1))
    ax.set_xlabel("Refunded items as a share of items sold")
    ax.set_ylabel("")
    ax.set_title("Refund rate by product", loc="left")
    ax.legend(frameon=False, loc="lower right")
    _hide_top_right(ax)
    ax.grid(axis="y", visible=False)
    fig.tight_layout()
    return _save(
        fig,
        "06_refund_rate_by_product.png",
        "Refunds are counted once per refunded item. Products have different launch dates, so exposure periods differ.",
    )


def plot_traffic_orders(daily: pd.DataFrame, correlation: pd.DataFrame, fit: Mapping[str, float]) -> Path:
    rho = float(correlation.loc[correlation["method"] == "Spearman rank", "statistic"].iloc[0])
    p_value = float(correlation.loc[correlation["method"] == "Spearman rank", "p_value"].iloc[0])
    n = int(correlation["n"].iloc[0])
    p_text = "p < 0.001" if p_value < 0.001 else f"p = {p_value:.3f}"
    fig, ax = plt.subplots(figsize=(9.8, 6.2))
    ax.scatter(daily["sessions"], daily["orders"], s=16, alpha=0.35, color=TEAL, edgecolors="none", label="Calendar day")
    x_line = np.linspace(daily["sessions"].min(), daily["sessions"].max(), 200)
    ax.plot(x_line, fit["intercept"] + fit["slope"] * x_line, color=CORAL, linewidth=2, label="Fitted linear line")
    ax.text(
        0.03,
        0.95,
        f"Spearman rho = {rho:.3f}\n{p_text}\nn = {n:,} days",
        transform=ax.transAxes,
        va="top",
        fontsize=10,
        bbox={"facecolor": "white", "edgecolor": "#D8E0E6", "boxstyle": "round,pad=0.45"},
    )
    ax.set_xlabel("Daily sessions")
    ax.set_ylabel("Daily orders")
    ax.xaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
    ax.yaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
    ax.set_title("Daily website sessions and orders", loc="left")
    ax.legend(frameon=False, loc="lower right")
    _hide_top_right(ax)
    fig.tight_layout()
    return _save(
        fig,
        "07_traffic_vs_orders.png",
        "Association only. The shared time trend can inflate the correlation; the chart does not show causation.",
    )


def plot_new_returning(repeat: pd.DataFrame) -> Path:
    plot_df = repeat.copy()
    colors = [NAVY, TEAL]
    pv_total = int(plot_df["pageview_sessions"].sum())
    fig, axes = plt.subplots(2, 2, figsize=(11.2, 7.4))
    panels = [
        ("sessions", "Sessions", "{x:,.0f}", lambda value: f"{int(value):,}"),
        ("conversion_rate", "Conversion rate", None, lambda value: f"{value:.2%}"),
        ("revenue_per_session", "Gross revenue per session", "${x:,.2f}", lambda value: f"${value:,.2f}"),
        ("pageviews_per_session", "Pageviews per session", "{x:,.1f}", lambda value: f"{value:.2f}"),
    ]
    for ax, (column, title, fmt, label_value) in zip(axes.flat, panels):
        bars = ax.bar(plot_df["session_type"], plot_df[column], color=colors, width=0.5)
        for bar, value in zip(bars, plot_df[column]):
            ax.text(bar.get_x() + bar.get_width() / 2, value * 1.03, label_value(value), ha="center", va="bottom", fontsize=9.5)
        ax.set_title(title, loc="left", fontsize=11)
        ax.set_ylim(0, plot_df[column].max() * 1.20)
        ax.set_xlabel("")
        ax.set_ylabel("")
        if fmt:
            ax.yaxis.set_major_formatter(StrMethodFormatter(fmt))
        if column == "conversion_rate":
            ax.yaxis.set_major_formatter(PercentFormatter(1.0, decimals=1))
        _hide_top_right(ax)
        ax.grid(axis="x", visible=False)
    fig.suptitle("New and returning sessions: reach, conversion and depth", x=0.01, ha="left", fontsize=13, fontweight="bold")
    fig.tight_layout(rect=(0, 0.04, 1, 0.93))
    return _save(
        fig,
        "08_new_vs_returning_sessions.png",
        f"Pageviews per session uses the {pv_total:,} sessions with pageview coverage, which ends on 16 Jan 2015.",
    )


def plot_weekday_hour_heatmap(weekday_hour: pd.DataFrame) -> Path:
    pivot = (
        weekday_hour.pivot(index="weekday", columns="hour", values="orders")
        .reindex(WEEKDAY_ORDER)
        .fillna(0)
    )
    fig, ax = plt.subplots(figsize=(12.6, 5.4))
    sns.heatmap(
        pivot,
        cmap="YlGnBu",
        linewidths=0.35,
        linecolor="white",
        cbar_kws={"label": "Orders"},
        ax=ax,
    )
    peak_row = int(np.argmax(pivot.to_numpy()))
    peak_row_idx, peak_col_idx = np.unravel_index(peak_row, pivot.shape)
    ax.add_patch(Rectangle((peak_col_idx, peak_row_idx), 1, 1, fill=False, edgecolor=CORAL, lw=2.6))
    peak_value = int(pivot.iloc[peak_row_idx, peak_col_idx])
    ax.set_title(
        f"Orders by weekday and hour (peak: {WEEKDAY_ORDER[peak_row_idx]} {peak_col_idx:02d}:00, {peak_value} orders)",
        loc="left",
    )
    ax.set_xlabel("Hour of day (as recorded)")
    ax.set_ylabel("")
    ax.tick_params(axis="x", labelsize=8.5)
    ax.tick_params(axis="y", labelsize=9.5, rotation=0)
    fig.tight_layout()
    return _save(
        fig,
        "09_weekday_hour_heatmap.png",
        "Counts use order timestamps exactly as supplied. The timezone is not documented, so local hour is unconfirmed.",
    )


def plot_product_refund_correlation(products: pd.DataFrame, correlation: pd.DataFrame) -> Path:
    rho = float(correlation["statistic"].iloc[0])
    p_value = float(correlation["p_value"].iloc[0])
    n = int(correlation["n"].iloc[0])
    fig, ax = plt.subplots(figsize=(9.2, 5.8))
    sizes = 80 + 210 * (products["units"] / products["units"].max())
    ax.scatter(products["units"], products["refund_rate"], s=sizes, color=CORAL, alpha=0.82, edgecolor="white", linewidth=1.2)
    offsets = {
        "The Original Mr. Fuzzy": (-8, 12),
        "The Forever Love Bear": (-8, 12),
        "The Birthday Sugar Panda": (10, -20),
        "The Hudson River Mini bear": (-10, 14),
    }
    for row in products.itertuples(index=False):
        dx, dy = offsets.get(row.product_name, (8, 8))
        ax.annotate(
            row.product_short,
            (row.units, row.refund_rate),
            xytext=(dx, dy),
            textcoords="offset points",
            fontsize=8.8,
            color="#263238",
        )
    ax.text(
        0.03,
        0.96,
        f"Spearman rho = {rho:.3f}\np = {p_value:.2f}\nn = {n} products",
        transform=ax.transAxes,
        va="top",
        fontsize=10,
        bbox={"facecolor": "white", "edgecolor": "#D8E0E6", "boxstyle": "round,pad=0.45"},
    )
    ax.set_xlabel("Units sold")
    ax.set_ylabel("Refund rate")
    ax.xaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
    ax.yaxis.set_major_formatter(PercentFormatter(1.0, decimals=0))
    ax.set_ylim(0, products["refund_rate"].max() * 1.28)
    ax.set_xlim(0, products["units"].max() * 1.16)
    ax.set_title("Units sold and refund rate by product", loc="left")
    _hide_top_right(ax)
    fig.tight_layout()
    return _save(
        fig,
        "10_product_units_refund_rate.png",
        "Only four products. The rank correlation is weak evidence and should not be treated as a general rule.",
    )


def make_all_figures(data: Mapping[str, pd.DataFrame], bundle: Mapping) -> list[Path]:
    tables = bundle["tables"]
    paths = [
        plot_monthly_revenue(tables["monthly_performance"]),
        plot_top_products(tables["product_performance"]),
        plot_channels(tables["channel_performance"]),
        plot_devices(tables["device_performance"]),
        plot_conversion_over_time(tables["monthly_performance"], bundle["kpis"]["overall_conversion_rate"]),
        plot_refund_rates(tables["product_performance"], bundle["kpis"]["refund_rate_units"]),
        plot_traffic_orders(tables["daily_sessions_orders"], tables["traffic_order_correlation"], bundle["correlation_fit"]),
        plot_new_returning(tables["repeat_session_performance"]),
        plot_weekday_hour_heatmap(tables["weekday_hour_orders"]),
        plot_product_refund_correlation(tables["product_performance"], tables["product_refund_correlation"]),
    ]
    return paths
