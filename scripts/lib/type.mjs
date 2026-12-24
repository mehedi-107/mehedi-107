// Text as outlines. GitHub shows README pictures without web fonts, so every
// word is drawn as shapes and looks the same in every browser.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';

const files = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../node_modules/@fontsource/geist-sans/files');
const faces = Object.fromEntries([400, 500, 600, 700].map((w) => [w, fontkit.openSync(path.join(files, `geist-sans-latin-${w}-normal.woff2`))]));

export const num = (v) => {
  const s = v.toFixed(2).replace(/\.?0+$/, '');
  return s === '-0' ? '0' : s;
};

export function measure(text, size, weight, track = 0) {
  const run = faces[weight].layout(text);
  const k = size / faces[weight].unitsPerEm;
  return run.positions.reduce((w, p) => w + p.xAdvance * k, 0) + track * Math.max(0, run.glyphs.length - 1);
}

// One line of text as path data, starting at x on the baseline y.
export function outline(text, size, weight, x, y, track = 0) {
  const font = faces[weight];
  const run = font.layout(text);
  const k = size / font.unitsPerEm;
  if (run.glyphs.some((g) => g.id === 0)) throw new Error(`Geist has no letter for something in "${text}"`);
  const pen = new Pen();
  run.glyphs.forEach((glyph, i) => {
    const at = run.positions[i];
    for (const { command, args } of glyph.path.commands) {
      const pts = [];
      for (let j = 0; j < args.length; j += 2) pts.push([x + (at.xOffset + args[j]) * k, y - (at.yOffset + args[j + 1]) * k]);
      pen.draw(command, pts);
    }
    x += at.xAdvance * k + track;
  });
  return pen.d;
}

const LETTER = { lineTo: 'l', quadraticCurveTo: 'q', bezierCurveTo: 'c' };

// Writes short path data: relative steps, two decimals, no spare separators.
class Pen {
  d = '';
  x = 0;
  y = 0;
  start = [0, 0];

  put(letter, values) {
    this.d += letter;
    values.forEach((v, i) => {
      const s = num(v).replace(/^(-?)0\./, '$1.');
      this.d += i && !s.startsWith('-') ? ` ${s}` : s;
    });
  }

  draw(command, points) {
    if (command === 'closePath') {
      this.d += 'z';
      [this.x, this.y] = this.start;
      return;
    }
    const pts = points.map((p) => p.map((v) => Math.round(v * 100) / 100));
    const [x, y] = pts.at(-1);
    if (command === 'moveTo') {
      this.put('M', [x, y]);
      this.start = [x, y];
    } else if (command === 'lineTo' && y === this.y) this.put('h', [x - this.x]);
    else if (command === 'lineTo' && x === this.x) this.put('v', [y - this.y]);
    else this.put(LETTER[command], pts.flatMap(([px, py]) => [px - this.x, py - this.y]));
    [this.x, this.y] = [x, y];
  }
}
