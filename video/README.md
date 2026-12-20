# Walkthrough video

Code-built 7 minute 30 second walkthrough of the Maven Fuzzy Factory project, built with Remotion 4 in the visual idiom of the `video-shotcraft` template.

- **Composition:** `Walkthrough`, 1920 x 1080, 30 fps, 13,500 frames (450 s).
- **Look:** report brand on a warm cream paper field with a faint dot grid. Deep-navy panels, amber and gold accents, teal for positive or secondary emphasis, coral for cautions. Georgia headings and captions, Segoe UI interface text, Consolas for code and field names.
- **Narration:** a British male AI voice (Microsoft Edge neural TTS, `en-GB-RyanNeural`) reads the script from `docs/video_script.md` word for word. The voice-over is generated locally as one clip per caption and pinned to the caption's start frame. The same 63 captions carry the full script on screen so the film also works muted.
- **Pacing:** each section keeps its share of the 7:30, and caption windows are proportional to measured speech durations. Section narration rates range from +18% to +30% over the measured baseline so every line fits its window without clipping; clips end at least two frames before the next caption starts.
- **Sound:** subtle event-pinned foley only, mixed at 0.6x under the voice. There is no background music.
- **Privacy:** `user_id` and `website_session_id` never appear on screen. The order-1 demo shows only the five display columns from the script.

The rendered MP4 is **not committed**. It stays local at `video/out/maven_eda_walkthrough.mp4`. `video/out/`, `video/node_modules/`, `video/npm-install.log`, the copied foley MP3s and the generated narration MP3s in `video/public/audio/narration/` are gitignored.

## Render locally

Requires Node.js 20 or newer (built and rendered with Node 24.14.1 and npm 11.11.0) and Python with `edge-tts` (`pip install edge-tts`) plus internet access for the narration. The first render downloads a headless Chromium for Remotion.

```powershell
cd video
npm install

# 1. Foley cues from the video-shotcraft template (not committed)
node scripts/copy_audio.mjs "D:/path/to/video-shotcraft-main"

# 2. Voice-over: one clip per caption, fitted to the caption windows in src/data.ts
#    (from the repo root venv; any Python with edge-tts works)
..\.venv\Scripts\python.exe scripts\generate_narration.py

# 3. Type check and render
npm run typecheck
npm run render -- --concurrency=3     # out/maven_eda_walkthrough.mp4 (H.264, CRF 19, yuv420p, 192k AAC)
npm run dev                           # optional live preview in Remotion Studio
```

`npm run render` already passes `--codec=h264 --crf=19 --pixel-format=yuv420p --audio-bitrate=192k`. On a machine with limited RAM keep `--concurrency=3`. Single still frames for review:

```powershell
npx remotion still src/index.ts Walkthrough out/qa/f0001500.png --frame=1500
```

The figure copies in `public/figures/` are byte-identical copies of `outputs/figures/*.png` from the report build.

## Voice-over pipeline

1. `src/data.ts` holds the 63 caption texts verbatim from `docs/video_script.md`, ten section budgets, and `SPEECH_SECONDS`, the measured speaking time of every caption at the baseline TTS rate (-5%).
2. Caption windows are allocated in proportion to `SPEECH_SECONDS` inside each section's frame budget.
3. `scripts/export_captions.mjs` writes the caption windows to `out/captions.json`.
4. `scripts/generate_narration.py` synthesizes each caption with `edge-tts` at its section rate (`SECTION_RATES` in the script), writes `public/audio/narration/s<section>_<index>.mp3`, and re-synthesizes any line that still runs past its window minus two frames. Three spoken-form substitutions apply to the audio only: `direct/unknown` is read "direct or unknown", `Gsearch` is "G search" and `Bsearch` is "B search". On-screen captions are untouched.
5. `src/Walkthrough.tsx` mounts every narration clip at its caption's first frame and every foley cue at its registered frame, pinning narration and foley to the same timeline.

To retime captions or change the voice, measure first and rebuild the timing table:

```powershell
node scripts/export_captions.mjs
..\.venv\Scripts\python.exe scripts\generate_narration.py --measure   # writes out/narration_measure.json
node scripts/build_storyboard.mjs                                     # refresh docs/storyboard.md
```

The MP3s are third-party TTS output and are not committed. `NARRATION_VOICE` overrides the voice (any Edge TTS voice, e.g. `en-GB-ThomasNeural`).

## Source map

| File | Role |
|---|---|
| `src/index.ts` | Remotion entry point (`registerRoot`). |
| `src/Root.tsx` | Registers the single `Walkthrough` composition. |
| `src/data.ts` | Single source of truth for timing: ten sections, 63 captions, `SPEECH_SECONDS`, proportional caption allocation, `rel(id, i)` for phase offsets. |
| `src/kit.tsx` | Colours, fonts, easing helpers and shared components: `Stage`, `Panel`, `FigureCard`, `Rail`, `StatCard`, `Chip`, `Kicker`, icons. |
| `src/Chrome.tsx` | Paper background, persistent header and section progress rail, and the deep-navy caption band. |
| `src/scenes/*.tsx` | One component per section; phases inside a scene are separate `<Sequence>` windows aligned to caption starts. |
| `src/Walkthrough.tsx` | Composes background, scene sequences, persistent chrome, caption band, the 46-cue foley list and the narration list. Audio is never embedded inside scene components. |
| `scripts/copy_audio.mjs` | Copies template foley MP3s into `public/audio/`. |
| `scripts/export_captions.mjs` | Exports caption texts and frame windows for the narration generator. |
| `scripts/generate_narration.py` | Edge TTS voice-over generator; `--measure` measures baseline speech durations. |
| `scripts/build_storyboard.mjs` | Regenerates `docs/storyboard.md` from `src/data.ts` and the cue registry. |
| `docs/storyboard.md` | Generated section-by-section shot list, caption windows and sound cue table. |
| `docs/qa_notes.md` | Type check, still-frame review, narration fit, audio and render checks. |

## Section timing

All sections keep the script's 7:30 total; times differ slightly from the guide marks in `docs/video_script.md` because caption windows follow measured speech.

| # | Section | Seconds | Frames | Captions | Scene content |
|---|---|---|---|---|---|
| 01 | Opening | 0 to 28 | 0 to 840 | 3 | Title card, then four business questions, then brief, scale cards and six practical findings |
| 02 | Data quality | 28 to 79 | 840 to 2370 | 9 | Row-count reconciliation, coverage bar and timeline, documented assumptions |
| 03 | Preparation and method | 79 to 109 | 2370 to 3270 | 4 | Five-step pipeline, no rows dropped, direct/unknown, eight questions, gross vs net |
| 04 | Q1 Revenue trend and Q2 Products | 109 to 164 | 3270 to 4920 | 6 | Figure 01 with trend and growth stats, then Figure 02 with concentration stats |
| 05 | Q3 Buying patterns and order-1 demo | 164 to 209 | 4920 to 6270 | 6 | Figure 09 with order-value stats, then typed order-1 join cell and result |
| 06 | Q4 channels, Q5 device, Q6 conversion | 209 to 263 | 6270 to 7890 | 7 | Figures 03, 04 and 05 with channel, device and conversion cards |
| 07 | Q7 refunds, Q8 new vs returning | 263 to 318 | 7890 to 9540 | 8 | Figure 06 with refund cards, then Figure 08 with returning-session cards |
| 08 | Statistical checks | 318 to 376 | 9540 to 11280 | 9 | Four-check table and navy focus panel tracking the narration |
| 09 | Recommendations | 376 to 426 | 11280 to 12780 | 7 | Index rail of six titles plus intro card, then one evidence/action/judge card per recommendation |
| 10 | Limitations and close | 426 to 450 | 12780 to 13500 | 4 | Six limit tiles and two notes, reproducibility strip, sign-off with author and date |

## Demo order and privacy

The demo phase of section 05 (frames 5783 to 6270) shows a notebook cell that reads only `orders`, `order_items` and `products`, and the joined display table for **order 1**:

| Field | Value shown |
|---|---|
| `order_id` | `1` |
| `created_at_order` | `2012-03-19 10:42:00` |
| `product_name` | `The Original Mr. Fuzzy` |
| `items_purchased` | `1` |
| `price_usd_order` | `$49.99` |

The on-screen snippet is the script's query from `docs/video_script.md` reflowed to 14 lines for legibility; the logic is unchanged (`orders` to `order_items` on `order_id`, then `products` on `product_id` with a left join, then `.loc` on the five display columns). A privacy strip states that user and session identifiers are left out. No other frame contains an identifier, a customer-level record or a root CSV.

## Data and wording rules

- Every number shown on screen comes from the notebook outputs (`outputs/tables/`), the report or `docs/insights.md`. The statistical checks scene uses the exact output-table values: skewness 1.34, 1.23, 5.28 and 1.20; Spearman 0.953 and Pearson 0.956 over 1,096 days with p below 0.001; Mann-Whitney U = 10,063.5, p below 0.001, rank-biserial -0.849, medians $1,009.80 and $2,855.39; product Spearman rho = -0.200, p = 0.80, n = 4.
- Text keeps the report's observational language: associations, not causes; tests are not adjusted for trend, seasonality or launches; the timezone is unconfirmed; pageviews are truncated and pageview metrics use the 421,956 covered sessions; the project is not a profit analysis.
- Caption text is 56px Georgia on the 1080p frame. Supporting card labels and helper copy are smaller (mostly 22 to 30px) because the report figures and the captions carry the narration; the figures themselves are shown at their report geometry. This is recorded as a readability trade-off in `docs/qa_notes.md`.

## Audio

- **Voice:** 63 clips (`public/audio/narration/s01_01.mp3` to `s10_04.mp3`), generated at section rates +18% to +30% over the -5% measured baseline with `en-GB-RyanNeural`. All clips end before the next caption; five short lines needed an extra +3% to +4% to fit their windows. Details in `out/narration_manifest.json`.
- **Foley:** the nine files used are `transition-soft`, `swoosh-quick`, `whoosh-big`, `pop`, `click-camera`, `keyboard`, `riser-cine`, `impact-cine` and `sparkle`, copied unchanged from `video-shotcraft-main/template/public/audio/` and mounted at 0.6x their registered volumes (effective 0.12 to 0.26). No background music is used.
- **Licensing note:** `public/audio/ATTRIBUTION.md` is the template's historical record. Four of the foley files (`swoosh-quick`, `transition-soft`, `click-camera`, `impact-cine`) cite Mixkit entries; the records for `keyboard`, `riser-cine`, `sparkle`, `whoosh-big` and `pop` are marked there as unverified or source-unknown ("verify or replace before publishing"). The MP3s are excluded from this repository, and the local render is for review. Before the film is posted publicly, verify or replace those five foley cues (for example with Freesound assets following the template's `references/sfx-sourcing.md`), then re-render. The voice-over itself is generated by Microsoft Edge's TTS service; check its terms for your intended publication as well.
