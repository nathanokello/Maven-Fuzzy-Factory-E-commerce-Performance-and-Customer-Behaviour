# QA notes

Record of the checks run on the walkthrough film: type check, still-frame review, narration fit, privacy scan, final render probe and audio check. Frame numbers are absolute at 30 fps.

## Type check

```
cd video
npm run typecheck      # tsc --noEmit
```

Passes with no diagnostics (TypeScript 6.0.3, `strict` on), checked after the narration and timing changes and again before rendering.

## Narration generation and fit

```
node scripts/export_captions.mjs
..\.venv\Scripts\python.exe scripts\generate_narration.py
```

- Voice `en-GB-RyanNeural`. Baseline timing was measured at -5% (`--measure`), then each section is synthesized at its own rate (opening +18%, quality +19%, method +21%, Q1/Q2 +20%, Q3 +19%, Q4-Q6 +24%, Q7/Q8 +26%, statistics +30%, recommendations +27%, close +22%). The higher rates are on number-heavy sections where the script is denser; all sit at the script's intended 135 to 145 words per minute.
- All 63 clips fit their caption windows. Five short lines needed an extra +3% or +4% rate bump; none is over its window (checked with ffprobe against `out/captions.json`, detail in `out/narration_manifest.json`).
- Three spoken-form substitutions are audio-only (`direct/unknown` to "direct or unknown", `Gsearch` to "G search", `Bsearch` to "B search"). Captions stay verbatim.
- Decoded final audio: every caption has speech energy present from 200 to 320 ms after its caption frame (TTS lead-in); no clip is missing or quiet; speech RMS sits around -25 dBFS before the output gain. No speech runs into the next caption.

## Still-frame review

Stills were rendered with `npx remotion still src/index.ts Walkthrough out/qa/<name>.png --frame=<n>` and inspected one by one. Rendered stills live in `out/qa/`, which is gitignored. Earlier passes reviewed every section at the first timing; after captions were retimed to the narration, fresh stills were checked at the new phase starts for each section:

| Section | Frames checked (new timing) | Result |
|---|---|---|
| Opening | 250, 500 | Title with the four question pills, then brief with scale cards and all six finding tiles. |
| Data quality | 1450, 2000 | Coverage bar with timeline, and the data-dictionary rows. |
| Method | 3200 | Five step cards, left panel with 472,871 sessions retained chip, right panel with eight chips, gross/net revenue and duplicate-file note. |
| Q1 and Q2 | 4050 | Figure 01 with the $144,823.02, +173.52% and +126.40% cards. |
| Q3 and demo | 6030 | Typed code cell, joined order-1 result, join path and privacy strip. |
| Q4 to Q6 | 6700, 7300 | Figures 03 to 05 and their cards. |
| Q7 and Q8 | 9200 | Figure 08 and returning-session cards with caution. |
| Statistical checks | 10650 | Check 03 highlighted; Mann-Whitney focus panel. |
| Recommendations | 11700, 12180, 12700 | Rec 02, rec 04 and rec 06, including the longest titles, fit. |
| Close | 13100, 13460 | Limit tiles with both notes; sign-off with name, project title and date. |

Known trade-offs, recorded rather than hidden:

- Captions are 56px Georgia in the 238px navy band at 1080p; the narration meets the 56px guideline. Supporting card labels sit mostly at 22 to 30px, below the 32px guideline for secondary text, because the report figures carry the detail and the narration carries the argument. Enlarging every label would shrink the figures below readable size.
- Caption fades run 7 frames at each edge, so a still taken exactly on a caption's first or last frame is mid-fade by design. The final caption fades out under the closing animation while the sign-off holds to the last frame.
- Section boundaries differ slightly from the guide marks in `docs/video_script.md` (for example Data quality runs 0:28 to 1:19) so that measured speech fits each section inside the fixed 7:30. Visuals follow the caption frames automatically; every scene was re-checked at its new phase starts.

## Privacy scan

```
rg -n "user_id|website_session_id|customer_id" video/src video/docs video/README.md
```

The only hits are the deliberate privacy strip in `Q3Scene.tsx` and docs describing it ("No user_id or website_session_id shown"), which state that they are omitted. The demo shows order 1 with `order_id`, `created_at_order`, `product_name`, `items_purchased` and `price_usd_order` only. No customer-level rows, emails, names or addresses appear anywhere. The figure PNGs in `public/figures/` are the published report figures.

Em dashes were scanned across all video source and docs with none found.

## Final render

```
cd video
npx remotion render src/index.ts Walkthrough out/maven_eda_walkthrough.mp4 \
  --codec=h264 --crf=19 --pixel-format=yuv420p --concurrency=3 --audio-bitrate=192k
```

Remotion's encoder writes full-range (`yuvj420p`, `color_range=pc`) video. The raw output is moved to `out/qa/remotion_raw.mp4` and converted to limited-range BT.709 so players do not wash out the navy and cream:

```
ffmpeg -i out/qa/remotion_raw.mp4 \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=limited,format=yuv420p" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -movflags +faststart out/maven_eda_walkthrough.mp4
```

The mixed master measured -22.0 LUFS integrated with a -5.9 dBFS true peak. The audio was raised by 5 dB and re-encoded (video stream copied) for the delivered file: -17.0 LUFS integrated, -0.8 dBFS true peak, LRA 3.0 LU, no clipping.

`ffprobe` on the delivered file:

| Property | Value |
|---|---|
| Duration | 450.048 s |
| Video | H.264 High, 1920 x 1080, 30 fps, 13,500 frames, yuv420p, `tv` range, `bt709` matrix |
| Audio | AAC LC, 48 kHz, stereo, 172 kbit/s, 21,097 frames |
| Size | 48.7 MB |

Frames and a ten-frame section contact sheet pulled back out of the delivered MP4 (frames 250, 500, 1450, 2000, 3200, 6030, 9200, 10650, 11700, 13460 plus the last frame) match the reviewed stills: figures present, captions legible, narration timing and privacy strip intact.

## Audio mix

- Narration clips start at their caption's first frame at volume 1.0; foley cues are mixed at 0.6x their registered volumes (effective 0.12 to 0.26) so they sit under the voice. No background music.
- Cue frames are listed in `docs/storyboard.md` (46 foley cues, generated from the same registry as `src/Walkthrough.tsx`).
- The voice clips have about 0.2 s of leading silence, so speech starts roughly 6 to 10 frames after each caption appears; this reads as natural pacing rather than lag. The final mix is continuous speech within the narration passages with short breaths between captions.

## Validation script

```
.venv\Scripts\python.exe scripts\01_validate.py
```

170 of 170 checks pass before and after the video work; the video adds no data and changes no report artefact.
