// Copies the video-shotcraft template foley cues into video/public/audio/.
// The MP3 files are not committed (see public/audio/ATTRIBUTION.md for sources
// and licensing status). Usage:
//   node scripts/copy_audio.mjs "D:/path/to/video-shotcraft-main"

import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, '..');
const dest = join(projectRoot, 'public', 'audio');

const templateRoot = process.argv[2] || process.env.VIDEO_SHOTCRAFT_DIR;
if (!templateRoot) {
  console.error('Pass the video-shotcraft-main folder as the first argument or set VIDEO_SHOTCRAFT_DIR.');
  process.exit(1);
}

const source = join(resolve(templateRoot), 'template', 'public', 'audio');
if (!existsSync(source)) {
  console.error(`Audio folder not found: ${source}`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
const files = readdirSync(source).filter((f) => f.toLowerCase().endsWith('.mp3'));
for (const file of files) {
  copyFileSync(join(source, file), join(dest, file));
}
console.log(`Copied ${files.length} foley cues to ${dest}`);
