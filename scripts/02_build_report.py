"""Build the EDA PDF from reports/eda_report.md.

The Markdown report is converted to a styled HTML file, then printed to PDF
with headless Microsoft Edge or Google Chrome. WeasyPrint is not used because
it needs Pango/GTK libraries that are not installed on this Windows machine.
"""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
SOURCE = REPORTS / "eda_report.md"
HTML_OUT = REPORTS / "eda_report.html"
PDF_OUT = REPORTS / "eda_report.pdf"

CSS = r"""
@page {
  size: A4;
  margin: 17mm 15mm 18mm 15mm;
  @bottom-center {
    content: "Maven Fuzzy Factory | AnalystLab Africa Week 2 Track 2 | " counter(page) " / " counter(pages);
    font-family: Georgia, "Times New Roman", serif;
    font-size: 8pt;
    color: #5b6770;
  }
}
@page :first { margin: 0; @bottom-center { content: none; } }
@page cover { margin: 0; @bottom-center { content: none; } }
html { font-size: 10.3pt; }
body {
  font-family: Georgia, "Times New Roman", serif;
  color: #1d2733;
  line-height: 1.5;
  margin: 0;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.cover {
  page: cover;
  height: 297mm;
  width: 210mm;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  page-break-after: always;
  break-after: page;
  position: relative;
  overflow: hidden;
}
.cover-band {
  background: #17324d;
  color: #f4e9d0;
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 9.5pt;
  letter-spacing: 1.6pt;
  padding: 22mm 20mm 6mm 20mm;
}
.cover-main {
  padding: 26mm 20mm 0 20mm;
  flex: 1;
}
.cover-kicker {
  font-family: "Segoe UI", Arial, sans-serif;
  text-transform: uppercase;
  letter-spacing: 2.2pt;
  font-size: 9.5pt;
  color: #b5852a;
  margin: 0 0 6mm 0;
}
.cover-title {
  font-size: 36pt;
  line-height: 1.08;
  margin: 0 0 4mm 0;
  color: #17324d;
  border: none;
  padding: 0;
  page-break-before: avoid;
}
.cover-subtitle {
  font-size: 15pt;
  color: #2f5d62;
  margin: 0 0 10mm 0;
  font-style: italic;
}
.cover-rule {
  width: 38mm;
  height: 2.2mm;
  background: #b5852a;
  margin-bottom: 12mm;
}
.cover-meta { border-collapse: collapse; width: 100%; font-size: 10.5pt; margin: 0; }
.cover-meta th {
  text-align: left;
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 8.5pt;
  letter-spacing: 0.8pt;
  text-transform: uppercase;
  color: #5b6770;
  padding: 2.6mm 6mm 2.6mm 0;
  border-bottom: 0.3mm solid #d9dee3;
  width: 34mm;
  vertical-align: top;
}
.cover-meta td { padding: 2.6mm 0; border-bottom: 0.3mm solid #d9dee3; background: transparent; }
.cover-meta tr:nth-child(even) td { background: transparent; }
.cover-meta { margin-bottom: 0; page-break-inside: avoid; }
.cover-meta th {
  background: transparent;
  color: #6a7480;
  font-weight: 600;
  border-bottom: 0.3mm solid #d9dee3;
  padding: 2.6mm 6mm 2.6mm 0;
}
.cover-foot {
  background: #f3efe6;
  color: #3d4954;
  font-size: 8.8pt;
  padding: 6mm 20mm 8mm 20mm;
}
h1 {
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 17pt;
  color: #17324d;
  border-bottom: 0.5mm solid #b5852a;
  padding-bottom: 2mm;
  margin: 0 0 4mm 0;
  page-break-before: always;
  break-before: page;
  page-break-after: avoid;
}
h2 {
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 12.6pt;
  color: #17324d;
  margin: 6mm 0 2mm 0;
  page-break-after: avoid;
}
h3 {
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 10.8pt;
  color: #2f5d62;
  margin: 4mm 0 1.5mm 0;
  page-break-after: avoid;
}
p { margin: 0 0 2.6mm 0; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 2.8mm 0; padding-left: 6mm; }
li { margin-bottom: 1.1mm; }
strong { color: #10263b; }
code {
  font-family: Consolas, "Courier New", monospace;
  font-size: 8.8pt;
  background: #f1f3f5;
  padding: 0.2mm 0.8mm;
  border-radius: 1mm;
  overflow-wrap: anywhere;
}
pre {
  background: #f4f6f8;
  border-left: 1mm solid #2f5d62;
  padding: 2.5mm 3.5mm;
  font-size: 8.4pt;
  line-height: 1.4;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  page-break-inside: avoid;
}
pre code { background: none; padding: 0; }
table {
  border-collapse: collapse;
  width: 100%;
  margin: 2mm 0 4mm 0;
  font-size: 8.4pt;
  line-height: 1.32;
  page-break-inside: avoid;
}
th {
  background: #17324d;
  color: #ffffff;
  font-family: "Segoe UI", Arial, sans-serif;
  font-weight: 600;
  text-align: left;
  padding: 1.4mm 1.6mm;
  vertical-align: bottom;
}
td { padding: 1.2mm 1.6mm; border-bottom: 0.25mm solid #d9dee3; vertical-align: top; }
tr:nth-child(even) td { background: #f7f8fa; }
td code { font-size: 7.9pt; }
table code { white-space: nowrap; }
td:nth-last-child(-n+2) { white-space: nowrap; }
img {
  display: block;
  max-width: 100%;
  max-height: 112mm;
  width: auto;
  height: auto;
  margin: 2mm auto 1.2mm auto;
  page-break-inside: avoid;
}
p > img { page-break-before: auto; }
p > em:only-child {
  display: block;
  text-align: center;
  font-size: 8.6pt;
  color: #4b5864;
  margin: 0 0 4mm 0;
}
p:has(> img) { page-break-inside: avoid; page-break-after: avoid; }
"""


def md_to_html(markdown_text: str) -> str:
    """Convert report Markdown to HTML fragments and wrap in the page shell."""
    if "<!-- BODY -->" in markdown_text:
        cover, body_md = markdown_text.split("<!-- BODY -->", 1)
    else:
        cover, body_md = "", markdown_text
    body_html = markdown.markdown(
        body_md,
        extensions=["tables", "fenced_code", "sane_lists", "attr_list"],
    )
    return (
        "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<title>Maven Fuzzy Factory: E-commerce performance and customer behaviour</title>\n"
        f"<style>{CSS}</style>\n</head>\n<body>\n{cover}\n"
        f"<main>\n{body_html}\n</main>\n</body>\n</html>\n"
    )


def find_browser() -> Path:
    candidates = [
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    ]
    for name in ("msedge", "google-chrome", "chromium", "chromium-browser"):
        found = shutil.which(name)
        if found:
            candidates.append(Path(found))
    for candidate in candidates:
        if candidate.exists():
            return candidate
    raise FileNotFoundError("Microsoft Edge or Google Chrome was not found for PDF printing.")


def print_pdf(browser: Path, html_path: Path, pdf_path: Path) -> None:
    url = html_path.resolve().as_uri()
    command = [
        str(browser),
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=8000",
        f"--print-to-pdf={pdf_path.resolve()}",
        url,
    ]
    completed = subprocess.run(command, capture_output=True, text=True, timeout=180)
    if not pdf_path.exists() or pdf_path.stat().st_size < 10_000:
        raise RuntimeError(
            "PDF printing failed.\n"
            + completed.stderr[-2000:]
        )
    if completed.returncode not in (0, None):
        print("Browser exit code:", completed.returncode, file=sys.stderr)


def main() -> None:
    markdown_text = SOURCE.read_text(encoding="utf-8")
    html = md_to_html(markdown_text)
    HTML_OUT.write_text(html, encoding="utf-8")
    if PDF_OUT.exists():
        PDF_OUT.unlink()
    browser = find_browser()
    print("Using browser:", browser)
    print_pdf(browser, HTML_OUT, PDF_OUT)
    size_kb = PDF_OUT.stat().st_size / 1024
    print(f"Wrote {PDF_OUT} ({size_kb:,.1f} KB)")
    if "<!-- BODY -->" not in markdown_text:
        print("Note: cover block marker not found; the first page has no cover.")


if __name__ == "__main__":
    main()
