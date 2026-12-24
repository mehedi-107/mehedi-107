// One bento card, written from top to bottom like a small page.
import { measure, outline, num as n } from './type.mjs';
import { icons, marks } from './icons.mjs';

// The colours of the website.
const themes = {
  light: { card: '#ffffff', line: '#e6e3dd', feature: '#17171a', featureLine: '#2e2e33', ink: '#17171a', soft: '#55555c', mute: '#67676e', accent: '#f2600c', deep: '#c2410c', peach: '#fff1e8', purple: '#7e22ce', lilac: '#f3e8ff', green: '#16a34a' },
  dark: { card: '#18181b', line: '#2a2a2f', feature: '#232327', featureLine: '#34343a', ink: '#f4f4f5', soft: '#a1a1aa', mute: '#8a8a93', accent: '#ff7a2e', deep: '#ff9a5c', peach: '#33221a', purple: '#d8b4fe', lilac: '#32213f', green: '#22c55e' },
};

// A colour is a name from the lists above, or a fixed one like #fbbf24.
export const paint = (kind, colour) => (colour.startsWith('#') ? `${kind}="${colour}"` : `class="${kind}-${colour}"`);

// Only the rules a picture uses, in the theme it was asked for.
//
// `follow` is for pictures GitHub cannot swap itself: they also change with the
// page, because a reader can pick a theme there that differs from the
// computer's. Safari cannot see the page's theme from inside a picture, so
// there (it is the browser that knows -apple-system-body) the theme stays put.
function css(theme, follow, markup) {
  const used = [...new Set([...markup.matchAll(/class="([\w-]+)"/g)].map((m) => m[1]))];
  const rules = (t) => used.map((name) => {
    if (name === 'card') return `.card{fill:${t.card};stroke:${t.line}}`;
    if (name === 'feature') return `.feature{fill:${t.feature};stroke:${t.featureLine}}`;
    const [kind, colour] = name.split('-');
    return t[colour] ? `.${name}{${kind}:${t[colour]}}` : '';
  }).join('');
  if (!follow || !used.length) return rules(themes[theme]);
  const other = theme === 'light' ? 'dark' : 'light';
  return `${rules(themes[theme])}@supports not (font:-apple-system-body){@media (prefers-color-scheme:${other}){${rules(themes[other])}}}`;
}

export class Card {
  constructor(width, pad, { height = null, frame = 'card' } = {}) {
    Object.assign(this, { width, pad, height, frame, y: pad, shapes: [], letters: new Map(), style: '' });
  }

  get inner() { return this.width - 2 * this.pad; }
  get right() { return this.width - this.pad; }
  get natural() { return Math.ceil(this.y + this.pad); }

  add(svg) {
    this.shapes.push(svg);
    return this;
  }

  // One line of text at a fixed place.
  write(text, size, weight, x, y, colour, track = 0) {
    this.letters.set(colour, (this.letters.get(colour) ?? '') + outline(text, size, weight, x, y, track));
    return this;
  }

  // Text that wraps at the right edge and moves the pen down.
  // `text` is a string or pieces: [{ text, weight, colour }].
  text(text, { size, weight = 400, colour = 'ink', leading = 1.5, x = this.pad, track = 0, middle = false, after = 0 }) {
    const max = this.right - x;
    const words = (typeof text === 'string' ? [{ text }] : text).flatMap((piece) =>
      piece.text.split(/(?<= )/).filter(Boolean).map((word) => ({ word, weight: piece.weight ?? weight, colour: piece.colour ?? colour })));
    const lines = [{ words: [], pen: 0, width: 0 }];
    for (const w of words) {
      const shown = measure(w.word.trimEnd(), size, w.weight, track);
      if (shown > max) throw new Error(`"${w.word}" is wider than its card (${n(shown)} > ${n(max)})`);
      if (lines.at(-1).words.length && lines.at(-1).pen + shown > max) lines.push({ words: [], pen: 0, width: 0 });
      const line = lines.at(-1);
      const last = line.words.at(-1);
      if (last && last.weight === w.weight && last.colour === w.colour) last.word += w.word;
      else line.words.push({ ...w, at: line.pen });
      line.width = line.pen + shown;
      line.pen += measure(w.word, size, w.weight, track) + track;
    }
    for (const line of lines) {
      const base = this.y + size * (leading / 2 + 0.355);
      const start = x + (middle ? (max - line.width) / 2 : 0);
      for (const w of line.words) this.write(w.word.trimEnd(), size, w.weight, start + w.at, base, w.colour, track);
      this.y += size * leading;
    }
    this.y += after;
    return this;
  }

  icon(name, x, y, size, colour) {
    return this.add(`<g ${paint('stroke', colour)} fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})">${icons[name]}</g>`);
  }

  mark(name, x, y, size) {
    return this.add(`<path ${paint('fill', 'ink')} transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})" d="${marks[name]}"/>`);
  }

  // The small grey title of a card. The arrow says "this opens something".
  label(text, { icon = null, arrow = true, colour = 'mute', iconColour = colour, after = 8 } = {}) {
    if (icon) this.icon(icon, this.pad, this.y + 2, 15, iconColour);
    if (arrow) this.icon('arrow-up-right', this.right - 15, this.y + 2, 15, 'mute');
    return this.text(text, { size: 12.5, colour, x: this.pad + (icon ? 22 : 0), after });
  }

  // A pill. Returns its width.
  chip(text, { x = this.pad, colour, back, icon = null }) {
    const lead = 9 + (icon ? 17 : 0);
    const width = lead + measure(text, 11.8, 500) + 9;
    this.add(`<rect ${paint('fill', back)} x="${n(x)}" y="${n(this.y)}" width="${n(width)}" height="23" rx="11.5"/>`);
    if (icon) this.icon(icon, x + 9, this.y + 5.2, 12.5, colour);
    this.write(text, 11.8, 500, x + lead, this.y + 15.7, colour);
    return width;
  }

  // tile: width of the picture. left: where the card starts in it.
  // below: empty space under the card.
  svg({ tile, left, below, theme, follow }) {
    const height = this.height ?? this.natural;
    if (this.natural > height + 1) throw new Error(`A card needs ${this.natural}px but its row is ${height}px`);
    const w = n(tile), h = n(height + below);
    const frame = this.frame.startsWith('#')
      ? `<rect fill="${this.frame}" width="${n(this.width)}" height="${n(height)}" rx="18"/>`
      : `<rect class="${this.frame}" x=".5" y=".5" width="${n(this.width - 1)}" height="${n(height - 1)}" rx="17.5"/>`;
    const letters = [...this.letters].map(([colour, d]) => `<path ${paint('fill', colour)} d="${d}"/>`).join('');
    const body = `${frame}${this.shapes.join('')}${letters}`;
    const rules = css(theme, follow, body) + this.style;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${rules ? `<style>${rules}</style>` : ''}${left ? `<g transform="translate(${n(left)})">${body}</g>` : body}</svg>\n`;
  }
}
