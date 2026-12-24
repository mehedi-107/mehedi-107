// Four grids for the same cards, in the same order.
//
// GitHub's README column is about 847 px wide on a desktop and narrower on
// smaller windows. Each grid is drawn for one range of widths, and every card
// is shown as a share of the column, so a row always fills it exactly.
import { profiles, projects, rating } from './content.mjs';

export const GAP = 10;

// The projects and the links follow the order in content.mjs. The rating card
// is optional: without it, the open source card takes its place.
const work = projects.map(({ id }) => [id, 1]);
const links = profiles.map(({ id }) => [id, 1]);
const score = rating ? [['rating', 1]] : [];

// [card, columns it covers]
const sideBySide = [
  [['intro', 2], ['now', 2]],
  [['awards', 2], ['research', 2]],
  work,
  [['oss', 3 - score.length], ...score, ['code', 1]],
  links,
];
const stacked = [
  [['intro', 1]],
  [['now', 1]],
  [['awards', 1]],
  [['research', 1]],
  work.slice(0, 2),
  work.slice(2),
  [['oss', 1]],
  [...score, ['code', 1]],
  links,
];

// The first `media` that fits the window wins. Desktop is what is left.
export const layouts = [
  { name: 'phone', width: 320, rows: stacked, media: '(max-width: 464px)' },
  { name: 'tablet', width: 440, rows: stacked, media: '(max-width: 644px), (min-width: 768px) and (max-width: 947px)' },
  { name: 'laptop', width: 650, rows: sideBySide, media: '(max-width: 1199px)' },
  { name: 'desktop', width: 830, rows: sideBySide },
];

// Every card of a layout: its own width, its share of the column, and where it
// starts inside that share.
export function place({ width, rows }) {
  return rows.map((row, r) => {
    const columns = row.reduce((sum, [, span]) => sum + span, 0);
    const column = (width - GAP * (columns - 1)) / columns;
    let at = 0;
    return row.map(([id, span]) => {
      const spot = {
        id,
        width: column * span + GAP * (span - 1),
        left: (at * GAP) / columns,
        tile: (width * span) / columns,
        share: span / columns,
        below: r === rows.length - 1 ? 0 : GAP,
      };
      at += span;
      return spot;
    });
  });
}
