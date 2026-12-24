// Draws every card into assets/ and writes README.md.
//   npm install
//   npm run build
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cards } from './cards.mjs';
import { layouts, place } from './layouts.mjs';
import { readme } from './readme.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
await rm(assets, { recursive: true, force: true });

for (const [folder, layout, theme] of layouts.flatMap((l) => ['light', 'dark'].map((t) => [`${l.name}-${t}`, l, t]))) {
  await mkdir(path.join(assets, folder), { recursive: true });
  let bytes = 0;
  for (const row of place(layout)) {
    const height = Math.max(...row.map(({ id, width }) => cards[id].draw(width).natural));
    for (const { id, width, ...spot } of row) {
      const svg = cards[id].draw(width, height).svg({ ...spot, theme, follow: Boolean(layout.media) });
      await writeFile(path.join(assets, folder, `${id}.svg`), svg);
      bytes += svg.length;
    }
  }
  console.log(`assets/${folder}`.padEnd(24), `${Object.keys(cards).length} cards  ${(bytes / 1024).toFixed(0)} KB`);
}
const text = readme(cards);
await writeFile(path.join(root, 'README.md'), text);
console.log('README.md'.padEnd(24), `${(text.length / 1024).toFixed(1)} KB`);
