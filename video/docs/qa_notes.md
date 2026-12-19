# QA notes

Record of the checks run on the walkthrough film: type check, still-frame review, privacy scan, final render probe and audio check. Frame numbers are absolute at 30 fps.

## Type check

```
cd video
npx tsc --noEmit
```

Passes with no diagnostics (TypeScript 6.0.3, `strict` on). The final source was checked again immediately before the render.

## Still-frame review

Stills were rendered with `npx remotion still src/index.ts Walkthrough out/qa/<name>.png --frame=<n>` and inspected one by one. Rendered stills live in `out/qa/`, which is gitignored.

| Section | Frames checked | Result |
|---|---|---|
| Opening | 45, 120, 400, 600, 800 | Title, questions and brief all fit; six finding tiles clear the caption band. |
| Data quality | 900, 1000, 1150, 1300, 1500, 1600, 1750, 1900, 2050 | Row-count cards, truncation stamp, coverage bar and timeline, data-dictionary rows and right rail all inside the stage. |
| Method | 2100, 2400, 2650, 2800, 3100 | Five pipeline cards fit. The "No rows were dropped" heading and the "472,871 sessions retained" chip were initially clipped at the panel edge; the chip was moved to its own row and the heading reduced to 34px, then re-checked at 2650 and 3100. Right panel holds eight question chips, gross and net revenue and the duplicate-file stamp. |
| Q1 and Q2 | 3150, 3500, 3750, 4050, 4300 | Figure 01 with three stat cards; Figure 02 with concentration callout; no overflow. |
| Q3 and demo | 4500, 4900, 5300, 5400, 5560, 5650, 5850 | Heatmap cards fit. Demo code types one line per 10 frames; result panel was rebuilt as vertical key/value rows so all five fields, the join path and the privacy strip fit. Checked mid-typing (5560) and after the result lands (5650, 5850). |
| Q4, Q5, Q6 | 6000, 6300, 6700, 6900, 7300, 7550 | Figures 03, 04 and 05 with channel, device and conversion cards; no clipping. |
| Q7 and Q8 | 7650, 8000, 8500, 8800, 9050 | Figure 06 with refund cards; Figure 08 with returning-session cards and the repeat-order caution; caveat text fully visible. |
| Statistics | 9150, 9300, 9600, 9900, 10450, 10600 | Four-row table with the highlight tracking the narration; focus titles shortened to one line ("Sessions vs orders per day", "Revenue · 2013 vs 2014") so nothing overflows the navy panel. |
| Recommendations | 10650, 10700, 11190, 11300, 11520, 11950, 12580 | Index rail plus intro card, then each recommendation card. Longest titles (recs 2, 4 and 6) fit at 46px with the 31px action and 28px judge text. |
| Close | 12750, 12900, 13050, 13250, 13400, 13490 | Six limit tiles and two notes; reproducibility panels with 170 / 170; sign-off shows the author name, project title and 19 December 2026 and holds. |

Known trade-offs, recorded rather than hidden:

- Captions are 56px Georgia in a 238px navy band at 1080p. The template guidance asks for at least 56px effective height; that is met for the narration. Supporting card labels and helper copy sit mostly at 22 to 30px, below the 32px guideline for secondary text, because the report figures carry the detail and the captions carry the argument. Enlarging every label would force the figures below their readable size.
- The opening still rendered at frame 1800 (a caption boundary during the first pass) looked blank; that was a fade boundary, not a bug. Caption fades run 7 frames at each edge, so a still taken exactly on a `from` frame is intentionally at opacity 0.

## Privacy scan

```
rg -n "user_id|website_session_id|customer_id" video/src video/docs video/README.md
```

The only hit is the deliberate privacy strip in `Q3Scene.tsx` ("No user_id or website_session_id shown"), which is a statement that they are omitted. The demo table shows order 1 with `order_id`, `created_at_order`, `product_name`, `items_purchased` and `price_usd_order` only. No customer-level rows, emails, names or addresses appear anywhere. The figure PNGs in `public/figures/` are the published report figures, which contain no identifiers.

Em dashes were scanned across all video source and docs with none found.

## Final render

```
cd video
npx remotion render src/index.ts Walkthrough out/maven_eda_walkthrough.mp4 \
  --codec=h264 --crf=19 --pixel-format=yuv420p --concurrency=3 --audio-bitrate=192k
```

Remotion's encoder wrote a full-range (`yuvj420p`, `color_range=pc`) file. A second pass converted it to limited-range BT.709 so players do not wash out the navy and cream:

```
ffmpeg -i out/qa/remotion_raw.mp4 \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=limited,format=yuv420p" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -movflags +faststart out/maven_eda_walkthrough.mp4
```

`ffprobe` on the delivered file:

| Property | Value |
|---|---|
| Duration | 450.048 s |
| Video | H.264 High, 1920 x 1080, 30 fps, 13,500 frames, yuv420p, `tv` range, `bt709` matrix |
| Audio | AAC LC, 48 kHz, stereo, 189 kbit/s, 21,096 frames |
| Size | 48.9 MB |

Frames extracted back out of the final MP4 (135.0 s, 187.2 s, 446.4 s, last frame, plus a ten-frame section contact sheet) match the stills: figures present, captions legible, no identifier or missing image.

## Audio

Cues are pinned to frames in `src/Walkthrough.tsx` (46 cues, listed in `docs/storyboard.md`). Two checks:

1. **Cue placement.** The rendered audio was decoded to mono WAV and split into 10 ms RMS windows. Every expected cue onset appeared within about 0.1 s of its frame (first cue 1.28 s against frame 34 at 1.13 s, which is the file's own attack), and there were 40 audible segments for 46 cues because some cues overlap or fall inside the pause merge window.
2. **Levels.** `ebur128` reports -26.1 LUFS integrated with a -7.9 dBFS true peak; no clipping. The loudest event is the sign-off impact at about -8 dBFS, which is intentional. Cues sit between -30 and -17 dBFS, so they read as foley under the captions. There is no background music bed, so nothing competes with reading.

The first audio frame in a Remotion render can carry AAC priming delay; with no recorded voice-over there is no lip-sync to protect, and the measured onsets stayed within a tenth of a second.

## Validation script

```
.venv\Scripts\python.exe scripts\01_validate.py
```

170 of 170 checks pass before and after the video work; the video adds no data and changes no report artefact.
