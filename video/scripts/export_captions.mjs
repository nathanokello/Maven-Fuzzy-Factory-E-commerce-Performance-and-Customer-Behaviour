// Exports every caption with its absolute frame window so the narration
// generator can synthesize one voice clip per caption.
// Usage: node scripts/export_captions.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FPS, SECTIONS } from '../src/data.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '..', 'out');
mkdirSync(outDir, { recursive: true });

const captions = SECTIONS.flatMap((section) =>
  section.captions.map((c) => ({
    file: `s${String(section.order + 1).padStart(2, '0')}_${String(c.index + 1).padStart(2, '0')}.mp3`,
    section: section.id,
    sectionOrder: section.order + 1,
    index: c.index + 1,
    fromFrame: c.from,
    toFrame: c.to,
    durFrames: c.dur,
    text: c.text,
  })),
);

const dest = join(outDir, 'captions.json');
writeFileSync(dest, JSON.stringify({ fps: FPS, captions }, null, 2) + '\n', 'utf8');
console.log(`Exported ${captions.length} captions to ${dest}`);
