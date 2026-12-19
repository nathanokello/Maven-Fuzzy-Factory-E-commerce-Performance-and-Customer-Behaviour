# Walkthrough video

Code-built 7 minute 30 second walkthrough of the Maven Fuzzy Factory project, built with Remotion 4 in the visual idiom of the `video-shotcraft` template.

- **Composition:** `Walkthrough`, 1920 x 1080, 30 fps, 13,500 frames (450 s).
- **Look:** report brand on a warm cream paper field with a faint dot grid. Deep-navy panels, amber and gold accents, teal for positive or secondary emphasis, coral for cautions. Georgia headings and captions, Segoe UI interface text, Consolas for code and field names.
- **Narration:** none recorded. The full script from `docs/video_script.md` is carried by 63 on-screen captions (1,046 words, about 139 words per minute), split across the same ten sections and start times as the script.
- **Sound:** subtle event-pinned foley only. There is no background music.
- **Privacy:** `user_id` and `website_session_id` never appear on screen. The order-1 demo shows only the five display columns from the script.

The rendered MP4 is **not committed**. It stays local at `video/out/maven_eda_walkthrough.mp4`; `video/out/`, `video/node_modules/`, the copied foley MP3s and `npm-install.log` are gitignored.

## Render locally

Requires Node.js 20 or newer (built and rendered with Node 24.14.1 and npm 11.11.0). The first render downloads a headless Chromium for Remotion.

```powershell
cd video
npm install

# Copy the foley cues from the video-shotcraft template (not committed, see Audio below)
node scripts/copy_audio.mjs "D:/path/to/video-shotcraft-main"

npx tsc --noEmit
npm run render -- --concurrency=3     # out/maven_eda_walkthrough.mp4 (H.264, CRF 19, yuv420p, 192k AAC)
npm run dev                           # optional live preview in Remotion Studio
```

`npm run render` already passes `--codec=h264 --crf=19 --pixel-format=yuv420p --audio-bitrate=192k`. On a machine with limited RAM, keep `--concurrency=3`. Single still frames for review:

```powershell
npx remotion still src/index.ts Walkthrough out/qa/f0001500.png --frame=1500
```

The figure copies in `public/figures/` are byte-identical copies of `outputs/figures/*.png` from the report build.

## Source map

| File | Role |
|---|---|
| `src/index.ts` | Remotion entry point (`registerRoot`). |
| `src/Root.tsx` | Registers the single `Walkthrough` composition. |
| `src/data.ts` | Single source of truth for timing: ten sections, 63 captions, frame allocation with an 80-frame minimum per caption. `rel(id, i)` returns a caption's frame offset inside its section. |
| `src/kit.tsx` | Colours, fonts, easing helpers and shared components: `Stage`, `Panel`, `FigureCard`, `Rail`, `StatCard`, `Chip`, `Kicker`, icons. |
| `src/Chrome.tsx` | Paper background, persistent header and section progress rail, and the deep-navy caption band. |
| `src/scenes/*.tsx` | One component per section; phases inside a scene are separate `<Sequence>` windows aligned to caption starts. |
| `src/Walkthrough.tsx` | Composes the background, scene sequences, persistent chrome, caption band, and the declarative 46-cue SFX list. Audio is never embedded inside scene components. |
| `scripts/copy_audio.mjs` | Copies the template foley MP3s into `public/audio/` from a local video-shotcraft checkout. |
| `docs/storyboard.md` | Section-by-section shot list, on-screen numbers, phase timing and SFX cue table. |
| `docs/qa_notes.md` | Type check, still-frame review log, audio and render checks. |

## Section timing

All times match `docs/video_script.md`; captions inside a section are allocated in proportion to word count with an 80-frame floor.

| # | Section | Seconds | Frames | Captions | Scene content |
|---|---|---|---|---|---|
| 01 | Opening | 0 to 30 | 0 to 900 | 3 | Title card, then brief, data scale, and six practical findings |
| 02 | Data quality | 30 to 70 | 900 to 2100 | 9 | Row-count reconciliation, pageview coverage timeline, documented assumptions |
| 03 | Preparation and method | 70 to 105 | 2100 to 3150 | 4 | Five-step pipeline, no rows dropped, direct/unknown, eight questions, gross vs net |
| 04 | Q1 revenue and Q2 products | 105 to 150 | 3150 to 4500 | 6 | Figure 01 with trend stats, then Figure 02 with concentration stats |
| 05 | Q3 buying patterns and demo | 150 to 200 | 4500 to 6000 | 6 | Figure 09 with order-value stats, then typed order-1 join cell and result |
| 06 | Q4 channels, Q5 device, Q6 conversion | 200 to 255 | 6000 to 7650 | 7 | Figures 03, 04 and 05 with channel, device and conversion cards |
| 07 | Q7 refunds, Q8 new vs returning | 255 to 305 | 7650 to 9150 | 8 | Figure 06 with refund cards, then Figure 08 with returning-session cards |
| 08 | Statistical checks | 305 to 355 | 9150 to 10650 | 9 | Four-check table plus navy focus panel that advances with the narration |
| 09 | Recommendations | 355 to 425 | 10650 to 12750 | 7 | Index rail of six titles plus intro card, then one evidence/action/judge card per recommendation |
| 10 | Limitations and close | 425 to 450 | 12750 to 13500 | 4 | Six limit tiles and two notes, reproducibility strip, sign-off with author and date |

## Demo order and privacy

The demo phase of section 05 (frames 5325 to 6000) shows a notebook cell that reads only `orders`, `order_items` and `products`, and the joined display table for **order 1**:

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

The nine cues used by the film are `transition-soft`, `swoosh-quick`, `whoosh-big`, `pop`, `click-camera`, `keyboard`, `riser-cine`, `impact-cine` and `sparkle`. They are copied unchanged from `video-shotcraft-main/template/public/audio/` and mounted with modest volumes (0.20 to 0.44) against local frame offsets; see the cue table in `docs/storyboard.md`.

**Licensing note:** `public/audio/ATTRIBUTION.md` is the template's historical record. Four of the cues used here (`swoosh-quick`, `transition-soft`, `click-camera`, `impact-cine`) cite Mixkit entries; the records for `keyboard`, `riser-cine`, `sparkle`, `whoosh-big` and `pop` are marked in that file as unverified or source-unknown ("verify or replace before publishing"). The MP3s are excluded from this repository, and the local render is for review. Before the film is posted publicly, verify or replace those five cues, for example with Freesound assets following the template's `references/sfx-sourcing.md`, then re-render. No background music is used.
