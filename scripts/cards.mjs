// The cards. Each one is a function of its width, and of its row's
// height when that is known, so the same card fits a phone and a desktop.
import fs from 'node:fs';
import * as c from './content.mjs';
import { Card, paint } from './lib/card.mjs';
import { measure, num as n } from './lib/type.mjs';

const GOLD = '#fbbf24', WHITE = '#f4f4f5', GREY = '#a1a1aa', BLACK = '#17171a', ORANGE = '#ff8038';

const { ratings } = JSON.parse(fs.readFileSync(new URL('./data/codeforces.json', import.meta.url), 'utf8'));
const best = Math.max(...ratings.map(([, r]) => r));

function intro(w, height) {
  const card = new Card(w, 24, { height });
  const big = w > 360;
  // As large as the card allows, up to 40 px.
  const size = Math.min(40, card.inner / measure(c.intro.name, 1, 700, -0.03));
  return card
    .text(c.intro.hello, { size: big ? 15 : 14, colour: 'mute', after: big ? 4 : 2 })
    .text(c.intro.name, { size, weight: 700, leading: 1.2, track: -0.03 * size, after: big ? 10 : 8 })
    .text(c.intro.line, { size: big ? 17 : 15.5, leading: 1.45 });
}

function now(w, height) {
  const card = new Card(w, 22, { height });
  const big = w > 360;
  const x = card.pad + 5, y = card.y + 9.5;
  const dot = `${paint('fill', 'green')} cx="${x}" cy="${n(y)}" r="4"`;
  card.add(`<circle id="ring" ${dot}/><circle ${dot}/>`);
  card.style = '#ring{opacity:0;transform-box:fill-box;transform-origin:center}@media (prefers-reduced-motion:no-preference){#ring{animation:p 2s infinite}}@keyframes p{from{opacity:.5;transform:none}to{opacity:0;transform:scale(3)}}';
  card.text('Now', { size: 12.5, colour: 'mute', x: card.pad + 18, after: big ? 16 : 9 });
  c.now.rows.forEach((row, i) => {
    if (i) card.y += big ? 20 : 11;
    card.icon(row.icon, card.pad, card.y + (big ? 3 : 2), big ? 18 : 16, 'accent');
    card.text([{ text: row.head, weight: 600 }, { text: row.text }], { size: big ? 15 : 13.8, x: card.pad + (big ? 32 : 28) });
  });
  return card;
}

function awards(w, height) {
  const card = new Card(w, 22, { height, frame: 'feature' });
  const big = w > 360;
  const { first, others } = c.awards;
  // Spare height goes between the rows, so the list fills its card.
  const air = 7.5 + (height ? Math.min(9, (height - awards(w).natural) / (2 * others.length)) : 0);
  card.label('Awards', { icon: 'trophy', arrow: false, colour: GREY, iconColour: GOLD, after: 9 });
  card.text(first.place.toUpperCase(), { size: 11.8, weight: 600, colour: GOLD, track: 0.7, after: 1 });
  card.text(first.event, { size: big ? 21 : 18, weight: 600, colour: WHITE, leading: 1.3, track: -0.4, after: 2 });
  card.text(first.by, { size: 12.2, colour: GREY, after: 10 });
  others.forEach((a, i) => {
    if (i) card.y += air;
    card.add(`<path ${paint('stroke', 'featureLine')} d="M${card.pad} ${n(card.y)}H${n(card.right)}"/>`);
    card.y += air;
    const y = card.y;
    if (big) card.write(a.year, 12, 400, card.right - measure(a.year, 12, 400), y + 13.5, GREY);
    card.text(a.place, { size: 12.6, weight: 500, colour: GOLD });
    card.y = y;
    card.text(a.event, { size: 12.6, weight: 500, colour: WHITE, x: card.pad + (big ? 104 : 98) });
  });
  return card;
}

function research(w, height) {
  const card = new Card(w, 22, { height }).label('Research', { icon: 'book-open' });
  c.research.papers.forEach((paper, i) => {
    if (i) card.y += 13;
    card.text(paper.title, { size: 14.2, weight: 600, leading: 1.42, after: 3 });
    // A source too long for one line breaks at its dot.
    const where = measure(paper.where, 12.2, 400) > card.inner ? paper.where.split(' · ') : [paper.where];
    for (const line of where) card.text(line, { size: 12.2, colour: 'mute' });
    if (!paper.award) return;
    card.y += 6;
    card.chip(paper.award, { colour: 'deep', back: 'peach', icon: 'trophy' });
    card.y += 23;
  });
  return card;
}

const project = (p) => (w, height) => {
  const big = w > 170;
  return new Card(w, big ? 18 : 14, { height })
    .label(p.kind)
    .text(p.title, { size: big ? 15 : 14, weight: 600, leading: 1.35, after: 4 })
    .text(p.text, { size: big ? 12.4 : 11.8, colour: 'soft', leading: 1.48 });
};

function oss(w, height) {
  const card = new Card(w, 22, { height }).label('Open source', { icon: 'git-pull-request' });
  const { theia, avro } = c.openSource;
  const named = (item, x = card.pad) => {
    const name = { text: `${item.name}  `, weight: 600 }, about = { text: item.text, colour: 'mute' };
    const fits = measure(name.text, 13.8, 600) + measure(about.text, 13.8, 400) <= card.right - x;
    for (const line of fits ? [[name, about]] : [[name], [about]]) card.text(line, { size: 13.8, x });
  };
  const merged = (x) => card.chip('merged', { x, colour: 'purple', back: 'lilac' });
  const top = card.y;
  named(theia);
  card.y += 5;
  if (w > 360) {
    for (const pr of theia.latest) {
      const x = card.pad + merged(card.pad) + 8;
      const y = card.y;
      card.y += 2;
      card.text([{ text: `${pr.number}  `, weight: 600 }, { text: pr.title, colour: 'soft' }], { size: 12.8, x });
      card.y = y + 29;
    }
  } else {
    // No room for titles: both numbers on one line.
    let x = card.pad;
    for (const pr of theia.latest) {
      x += merged(x) + 8;
      card.write(pr.number, 12.8, 600, x, card.y + 16, 'ink');
      x += measure(pr.number, 12.8, 600) + 14;
    }
    card.y += 29;
  }
  if (w > 560) {
    // Room for two columns: Avro Linux stands beside the pull requests.
    const bottom = card.y, x = card.right - 173;
    card.add(`<path ${paint('stroke', 'line')} d="M${n(x - 24)} ${n(top + 3)}V${n(bottom - 4)}"/>`);
    card.y = top;
    named(avro, x);
    card.y = Math.max(card.y, bottom);
    return card;
  }
  card.y += 5;
  named(avro);
  return card;
}

function rating(w, height) {
  const big = w > 170;
  const card = new Card(w, big ? 18 : 15, { height }).label('Codeforces', { after: 4 });
  card.text(String(best), { size: big ? 33 : 28, weight: 700, leading: 1.1, track: -0.8, after: 2 });
  card.text(`max rating · ${c.rating.rank}`, { size: big ? 11.8 : 11, colour: 'mute', after: 8 });
  // The rating history sits at the bottom of the card.
  const tall = 44;
  const top = height ? height - card.pad - tall : card.y;
  const [t0, t1] = [ratings[0][0], ratings.at(-1)[0]];
  const low = Math.min(...ratings.map(([, r]) => r));
  const points = ratings.map(([t, r]) => `${n(card.pad + ((t - t0) / (t1 - t0)) * card.inner)} ${n(top + 2 + (1 - (r - low) / (best - low)) * (tall - 4))}`).join('L');
  card.add(`<path ${paint('fill', 'accent')} opacity=".14" d="M${card.pad} ${n(top + tall)}L${points}V${n(top + tall)}z"/><path ${paint('stroke', 'accent')} fill="none" stroke-width="1.7" stroke-linejoin="round" d="M${points}"/>`);
  card.y = top + tall;
  return card;
}

function code(w, height) {
  const big = w > 170;
  const card = new Card(w, big ? 18 : 15, { height, frame: ORANGE });
  card.text('Repositories', { size: 12.5, colour: BLACK, after: 6 });
  card.text(c.code.title, { size: big ? 24 : 19, weight: 700, leading: 1.15, track: -0.5, colour: BLACK, after: 6 });
  card.text(c.code.text, { size: 11.8, colour: BLACK, leading: 1.4, after: 8 });
  if (height) card.y = height - card.pad - 19;
  card.icon('arrow-right', card.pad + measure('Browse all', 12.8, 600) + 6, card.y + 2.5, 14, BLACK);
  return card.text('Browse all', { size: 12.8, weight: 600, colour: BLACK });
}

const profile = (p) => (w, height) => {
  if (w > 180) {
    const card = new Card(w, 12, { height }).mark(p.id, 18, 19, 24).icon('arrow-up-right', w - 33, 23.5, 15, 'mute');
    return card.text(p.name, { size: 13.8, weight: 600, x: 54 }).text(p.shown, { size: 12, colour: 'mute', x: 54, leading: 1.35 });
  }
  // Too narrow for a line of text beside the icon: put the name under it.
  const card = new Card(w, 6, { height }).mark(p.id, w / 2 - 11, 15, 22);
  card.y = 44;
  card.text(measure(p.name, 12, 600) > card.inner ? p.short : p.name, { size: 12, weight: 600, middle: true });
  card.y += 6;
  return card;
};

const list = (...parts) => parts.filter(Boolean).join('. ').replace(/\.\./g, '.');

// What each card opens, and what a screen reader says for it.
export const cards = {
  intro: { draw: intro, url: c.intro.url, alt: `${c.intro.name}. ${c.intro.line}` },
  now: { draw: now, url: c.now.url, alt: list('Now', ...c.now.rows.map((r) => r.head + r.text), 'Opens Avro Linux on GitHub.') },
  awards: {
    draw: awards,
    url: c.awards.url,
    alt: list('Awards', `${c.awards.first.place}, ${c.awards.first.event}, ${c.awards.first.by.replace(' · ', ', ')}`, ...c.awards.others.map((a) => `${a.place}, ${a.event}, ${a.year}`)),
  },
  research: { draw: research, url: c.research.url, alt: list('Research', ...c.research.papers.map((p) => [p.title, p.where.replace(' · ', ', '), p.award].filter(Boolean).join(', '))) },
  ...Object.fromEntries(c.projects.map((p) => [p.id, { draw: project(p), url: p.url, alt: `${p.title}. ${p.text}` }])),
  oss: {
    draw: oss,
    url: c.openSource.url,
    alt: list('Open source', `${c.openSource.theia.name}, ${c.openSource.theia.text}, latest ${c.openSource.theia.latest.map((p) => `${p.number} ${p.title}`).join(' and ')}`, `${c.openSource.avro.name}, ${c.openSource.avro.text}`),
  },
  ...(c.rating && { rating: { draw: rating, url: c.rating.url, alt: `Codeforces: max rating ${best}, ${c.rating.rank}, ${ratings.length} rated contests.` } }),
  code: { draw: code, url: c.code.url, alt: `${c.code.title}. ${c.code.text}. Browse all repositories.` },
  ...Object.fromEntries(c.profiles.map((p) => [p.id, { draw: profile(p), url: p.url, alt: `${p.name}: ${p.shown}` }])),
};
