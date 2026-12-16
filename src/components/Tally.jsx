import React, { useMemo } from 'react';

/**
 * Tally marks: the oldest ledger there is. Four strokes and a fifth across
 * them, one stroke per thing counted, drawn in ink as the number counts up.
 *
 * Each stroke is a little crooked — a hand made it — but deterministically so,
 * from its index, so the marks do not reshuffle on every render.
 *
 * Purely decorative: the number beside it is the fact, and is what assistive
 * tech reads. Large counts wrap onto more rows of groups.
 */

const H = 26; // stroke height
const STEP = 6; // gap between upright strokes
const GROUP = 4 * STEP + 12; // width of one group of five, plus spacing
const PER_ROW = 7;
const ROW_GAP = 10;

// Small, repeatable wobble in [-1, 1].
const wobble = (n) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

function strokesFor(count) {
  const strokes = [];
  const groups = Math.ceil(count / 5);
  for (let g = 0; g < groups; g += 1) {
    const row = Math.floor(g / PER_ROW);
    const col = g % PER_ROW;
    const ox = col * GROUP + 4;
    const oy = row * (H + ROW_GAP) + 3;
    const inGroup = Math.min(5, count - g * 5);
    for (let k = 0; k < inGroup; k += 1) {
      const n = g * 5 + k;
      if (k < 4) {
        const x = ox + k * STEP;
        const lean = wobble(n) * 1.6;
        strokes.push(
          `M${(x + lean).toFixed(1)} ${(oy + Math.abs(wobble(n + 7)) * 2).toFixed(1)} ` +
            `L${(x - lean).toFixed(1)} ${(oy + H - Math.abs(wobble(n + 3)) * 2).toFixed(1)}`
        );
      } else {
        // The fifth stroke strikes through the other four.
        strokes.push(
          `M${(ox - 3).toFixed(1)} ${(oy + H * 0.78 + wobble(n) * 2).toFixed(1)} ` +
            `L${(ox + 3 * STEP + 3).toFixed(1)} ${(oy + H * 0.2 + wobble(n + 1) * 2).toFixed(1)}`
        );
      }
    }
  }
  const rows = Math.max(1, Math.ceil(groups / PER_ROW));
  const cols = Math.min(groups, PER_ROW);
  return {
    strokes,
    // Measured to the last stroke, not the group's spacing, so it centres.
    width: (Math.max(1, cols) - 1) * GROUP + 3 * STEP + 8,
    height: rows * H + (rows - 1) * ROW_GAP + 6,
  };
}

const Tally = ({ count, plus = false, run, animate }) => {
  const n = Math.max(0, Math.min(Number(count) || 0, 200));
  const { strokes, width, height } = useMemo(() => strokesFor(n), [n]);
  if (n === 0) return null;

  const total = strokes.length + (plus ? 1 : 0);
  // The whole tally takes about as long as the number's count-up.
  const delay = (i) => `${((i / total) * 1.15).toFixed(3)}s`;
  const plusX = width + 2;

  return (
    <svg
      className={`tally${run || !animate ? ' is-drawn' : ''}${animate ? '' : ' is-static'}`}
      viewBox={`0 0 ${width + (plus ? 20 : 0)} ${height}`}
      width={width + (plus ? 20 : 0)}
      height={height}
      aria-hidden="true"
      focusable="false"
    >
      {strokes.map((d, i) => (
        <path key={i} d={d} pathLength="1" style={{ '--d': delay(i) }} />
      ))}
      {plus && (
        <path
          d={`M${plusX} ${height / 2} h12 M${plusX + 6} ${height / 2 - 6} v12`}
          pathLength="1"
          style={{ '--d': delay(strokes.length) }}
        />
      )}
    </svg>
  );
};

export default Tally;
