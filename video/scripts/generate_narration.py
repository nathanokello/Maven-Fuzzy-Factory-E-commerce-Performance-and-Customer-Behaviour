"""Generate the caption-aligned voice-over with Microsoft Edge neural TTS.

Reads video/out/captions.json (written by scripts/export_captions.mjs) and
synthesizes one MP3 per caption into video/public/audio/narration/. Caption
windows in src/data.ts are proportional to measured speech durations, and
each section is synthesized at the rate that makes its speech plus a short
tail fit the section budget. If a clip still runs past its window minus two
frames, that line alone is re-synthesized a little faster.

The MP3s are third-party TTS output and stay gitignored. Run from the repo:

    .venv/Scripts/python.exe video/scripts/generate_narration.py

Use --measure first if caption timings need to be recalculated: it
synthesizes every caption at the baseline rate and writes
video/out/narration_measure.json with the seconds per section.

Environment overrides:
    NARRATION_VOICE   Edge TTS voice (default en-GB-RyanNeural)
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "out" / "captions.json"
DEST = ROOT / "public" / "audio" / "narration"
MANIFEST = ROOT / "out" / "narration_manifest.json"

VOICE = os.environ.get("NARRATION_VOICE", "en-GB-RyanNeural")
BASELINE_RATE = -5  # the rate the speech durations in src/data.ts were measured at
SECTION_RATES = {
    "opening": 18,
    "quality": 19,
    "method": 21,
    "q12": 20,
    "q3": 19,
    "q456": 24,
    "q78": 26,
    "stats": 30,
    "recs": 27,
    "close": 22,
}
TAIL_MARGIN_FRAMES = 2  # clip must end this many frames before the next caption
MAX_EXTRA_RATE = 8  # percent above the section rate before a line is flagged
CONCURRENCY = 4
RETRIES = 3
MEASURE = "--measure" in sys.argv

# Spoken-form replacements only; the on-screen captions stay verbatim.
SPOKEN_FORMS = [
    ("direct/unknown", "direct or unknown"),
    ("Gsearch", "G search"),
    ("Bsearch", "B search"),
]


def spoken(text: str) -> str:
    out = text
    for written, say in SPOKEN_FORMS:
        out = out.replace(written, say)
    return out


def duration_seconds(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


async def synth(text: str, rate_pct: int, dest: Path, sem: asyncio.Semaphore) -> None:
    rate = f"{rate_pct:+d}%"
    async with sem:
        last_err: Exception | None = None
        for attempt in range(RETRIES):
            try:
                await edge_tts.Communicate(text, VOICE, rate=rate).save(str(dest))
                if dest.stat().st_size > 1000:
                    return
            except Exception as exc:  # noqa: BLE001 - network errors vary
                last_err = exc
            await asyncio.sleep(1.0 + attempt)
        raise RuntimeError(f"TTS failed for {dest.name}: {last_err}")


async def handle(cap: dict, fps: int, sem: asyncio.Semaphore) -> dict:
    dest = DEST / cap["file"]
    text = spoken(cap["text"])
    section = cap["section"]
    rate = BASELINE_RATE if MEASURE else SECTION_RATES[section]
    avail = (cap["durFrames"] - TAIL_MARGIN_FRAMES) / fps

    await synth(text, rate, dest, sem)
    dur = duration_seconds(dest)

    if not MEASURE and dur > avail:
        needed = math.ceil(((dur / avail) - 1) * 100 + 2)
        rate += min(needed, MAX_EXTRA_RATE)
        await synth(text, rate, dest, sem)
        dur = duration_seconds(dest)

    fits = True if MEASURE else dur <= avail
    return {
        "file": cap["file"],
        "section": section,
        "index": cap["index"],
        "fromFrame": cap["fromFrame"],
        "durFrames": cap["durFrames"],
        "availSeconds": round(avail, 3),
        "seconds": round(dur, 3),
        "rate": f"{rate:+d}%",
        "fits": fits,
        "words": len(cap["text"].split()),
        "text": cap["text"],
        "spoken": text,
    }


async def main() -> int:
    if not SRC.exists():
        print(f"Missing {SRC}. Run: node scripts/export_captions.mjs", file=sys.stderr)
        return 1
    data = json.loads(SRC.read_text(encoding="utf-8"))
    fps = data["fps"]
    captions = data["captions"]
    DEST.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(CONCURRENCY)
    rows = await asyncio.gather(*(handle(c, fps, sem) for c in captions))

    if MEASURE:
        by_section: dict[str, list[float]] = {}
        for r in rows:
            by_section.setdefault(r["section"], []).append(round(r["seconds"], 2))
        print(json.dumps(by_section, indent=2))
        (ROOT / "out" / "narration_measure.json").write_text(
            json.dumps(by_section, indent=2) + "\n", encoding="utf-8"
        )
        print("Measured at baseline rate", BASELINE_RATE)
        return 0

    MANIFEST.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    total_words = sum(r["words"] for r in rows)
    total_seconds = sum(r["seconds"] for r in rows)
    tight = [r for r in rows if not r["fits"]]
    extra = [r for r in rows if r["rate"] != f"{SECTION_RATES[r['section']]:+d}%"]
    print(f"Voice {VOICE}; {len(rows)} clips; {total_words} words in {total_seconds:.1f}s of speech")
    print(f"Manifest: {MANIFEST}")
    print(f"Extra rate bumps: {len(extra)}; still over window: {len(tight)}")
    for r in rows:
        if r["rate"] != f"{SECTION_RATES[r['section']]:+d}%" or not r["fits"]:
            print(
                f"  {r['file']} {r['seconds']:5.2f}s / {r['availSeconds']:5.2f}s "
                f"rate {r['rate']:>4} fits={r['fits']} :: {r['text'][:64]}"
            )
    return 0 if not tight else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
