import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Background, CaptionBand, Chrome } from './Chrome';
import { SEC, SECTIONS, type SectionId } from './data';
import { CloseScene } from './scenes/CloseScene';
import { MethodScene } from './scenes/MethodScene';
import { OpeningScene } from './scenes/OpeningScene';
import { Q12Scene } from './scenes/Q12Scene';
import { Q3Scene } from './scenes/Q3Scene';
import { Q456Scene } from './scenes/Q456Scene';
import { Q78Scene } from './scenes/Q78Scene';
import { QualityScene } from './scenes/QualityScene';
import { RecsScene } from './scenes/RecsScene';
import { StatsScene } from './scenes/StatsScene';

/* ------------------------------------------------------------------ */
/* Sound design: caption-aligned voice-over plus subtle foley only.   */
/* No background music. Narration clips are generated locally by       */
/* scripts/generate_narration.py (one clip per caption, named          */
/* s<section>_<index>.mp3); each is pinned to its caption's start and  */
/* trimmed to its caption window. Foley cues are pinned to visible     */
/* actions (frame numbers are absolute) and sit lower under the voice. */
/* ------------------------------------------------------------------ */

type Cue = { at: number; src: string; volume: number; durationInFrames: number };

const SFX_GAIN = 0.6; // duck the foley under the voice-over

const pad2 = (n: number) => String(n).padStart(2, '0');

const NARRATION: Cue[] = SECTIONS.flatMap((section) =>
  section.captions.map((c) => ({
    at: c.from,
    src: `narration/s${pad2(section.order + 1)}_${pad2(c.index + 1)}.mp3`,
    volume: 1,
    durationInFrames: c.dur,
  })),
);

const scene = (id: SectionId) => SEC[id].from;
const cap = (id: SectionId, index: number): number => SEC[id].captions[index].from;

const soft = (at: number, volume: number): Cue => ({ at, src: 'transition-soft.mp3', volume, durationInFrames: 55 });
const swoosh = (at: number, volume: number): Cue => ({ at, src: 'swoosh-quick.mp3', volume, durationInFrames: 34 });
const whoosh = (at: number, volume: number): Cue => ({ at, src: 'whoosh-big.mp3', volume, durationInFrames: 52 });
const pop = (at: number, volume: number): Cue => ({ at, src: 'pop.mp3', volume, durationInFrames: 22 });
const click = (at: number, volume: number): Cue => ({ at, src: 'click-camera.mp3', volume, durationInFrames: 26 });

const SFX: Cue[] = [
  // ---- Opening: title settles, questions arrive, brief switches in ----
  soft(34, 0.3),
  swoosh(cap('opening', 1) + 8, 0.26),
  whoosh(cap('opening', 2), 0.3),

  // ---- Data quality ----
  soft(scene('quality'), 0.3),
  click(cap('quality', 1) + 170, 0.3), // second row-count card lands on the match
  pop(cap('quality', 2) + 120, 0.28), // "already truncated on disk" stamp
  swoosh(cap('quality', 3), 0.25), // coverage timeline enters
  swoosh(cap('quality', 6), 0.25), // data-dictionary check enters

  // ---- Method ----
  soft(scene('method'), 0.3),
  pop(cap('method', 2), 0.24), // duplicate refunds file excluded
  pop(relToScene('method', 1), 0.24), // direct/unknown bar
  whoosh(cap('method', 3), 0.26), // eight questions + revenue definitions

  // ---- Q1 and Q2 ----
  swoosh(scene('q12'), 0.28),
  pop(cap('q12', 2) + 18, 0.2), // +173.52% growth card lands
  whoosh(cap('q12', 4), 0.28), // switch to product concentration

  // ---- Q3 and the order-1 demo ----
  soft(scene('q3'), 0.3),
  whoosh(cap('q3', 3), 0.28), // demo panels slide in
  {
    at: cap('q3', 3) + 8,
    src: 'keyboard.mp3',
    volume: 0.3,
    durationInFrames: 128, // typing runs while the cell is written
  },
  click(cap('q3', 3) + 176, 0.44), // result table appears
  pop(cap('q3', 3) + 176 + 34, 0.22), // privacy strip lands

  // ---- Q4, Q5, Q6 ----
  swoosh(scene('q456'), 0.28),
  soft(cap('q456', 3), 0.26), // device phase
  swoosh(cap('q456', 5), 0.26), // conversion phase

  // ---- Q7 and Q8 ----
  soft(scene('q78'), 0.3),
  whoosh(cap('q78', 4), 0.26), // returning sessions
  pop(cap('q78', 4) + 40, 0.24), // repeat-order caution card

  // ---- Statistical checks: each focus panel change ----
  swoosh(scene('stats'), 0.28),
  pop(cap('stats', 2), 0.24), // correlation focus
  swoosh(cap('stats', 4), 0.23), // Mann-Whitney focus
  pop(cap('stats', 7), 0.21), // product-rho focus

  // ---- Recommendations: six cards, alternating sources, descending level ----
  soft(scene('recs'), 0.28),
  swoosh(cap('recs', 1), 0.26),
  pop(cap('recs', 2), 0.24),
  swoosh(cap('recs', 3), 0.23),
  pop(cap('recs', 4), 0.22),
  swoosh(cap('recs', 5), 0.21),
  pop(cap('recs', 6), 0.2),

  // ---- Closing: limits, reproducibility, riser -> impact -> sparkle ----
  soft(scene('close'), 0.28),
  swoosh(scene('close') + 12, 0.22), // limitation tiles
  pop(cap('close', 1) + 6, 0.24), // "not a profit analysis / associations only"
  swoosh(cap('close', 2), 0.26), // reproducibility panels
  click(cap('close', 2) + 18, 0.26), // 170 / 170 checks
  pop(cap('close', 2) + 42, 0.2), // check list items
  {
    at: Math.max(0, cap('close', 3) - 50),
    src: 'riser-cine.mp3',
    volume: 0.3,
    durationInFrames: 60,
  },
  {
    at: cap('close', 3) + 8,
    src: 'impact-cine.mp3',
    volume: 0.42,
    durationInFrames: 80,
  },
  {
    at: cap('close', 3) + 28,
    src: 'sparkle.mp3',
    volume: 0.22,
    durationInFrames: 55,
  },
];

function relToScene(id: SectionId, captionIndex: number): number {
  return SEC[id].captions[captionIndex].from - SEC[id].from + scene(id);
}

const SCENE_COMPONENTS: Record<SectionId, React.FC> = {
  opening: OpeningScene,
  quality: QualityScene,
  method: MethodScene,
  q12: Q12Scene,
  q3: Q3Scene,
  q456: Q456Scene,
  q78: Q78Scene,
  stats: StatsScene,
  recs: RecsScene,
  close: CloseScene,
};

export const Walkthrough: React.FC = () => {
  return (
    <Background>
      {/* narration: one clip per caption, pinned to the caption start */}
      {NARRATION.map((cue, i) => (
        <Sequence key={`vo-${i}`} from={cue.at} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(`audio/${cue.src}`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* subtle foley, ducked under the narration; no BGM by brief */}
      {SFX.map((cue, i) => (
        <Sequence key={`sfx-${i}`} from={cue.at} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(`audio/${cue.src}`)} volume={cue.volume * SFX_GAIN} />
        </Sequence>
      ))}

      {SECTIONS.map((section) => {
        const Scene = SCENE_COMPONENTS[section.id];
        return (
          <Sequence key={section.id} from={section.from} durationInFrames={section.dur} name={section.label}>
            <AbsoluteFill>
              <Scene />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* chrome is drawn in the root so the progress rail never restarts */}
      <ChromeForFrame />
      <CaptionBand />
    </Background>
  );
};

const ChromeForFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const section = SECTIONS.find((s) => frame >= s.from && frame < s.from + s.dur) ?? SECTIONS[SECTIONS.length - 1];
  return <Chrome section={section} />;
};
