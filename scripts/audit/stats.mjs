// Stats robustness test.
//
// The stats band is the one part of this page that computes rather than
// displays, so it has failure modes the rest does not. Two were real and are
// covered here:
//
//   1. The count-up rested at 0 forever whenever the viewport trigger never
//      fired. IntersectionObserver missing, blocked, or simply never reporting
//      35% of a tall band on screen — all produced a confident, permanent zero
//      where a real number belonged.
//   2. `resolveStat` threw on malformed portfolio data. Sections are `Mixed` in
//      Mongo, so a string where an array belongs is a realistic edit, and an
//      exception during render does not break a number — it unmounts React and
//      serves a blank page.
//
// Run as part of:  npm run audit:a11y

import { resolveStat, STAT_SOURCES } from '../../src/data/statSources.js';
import fallback from '../../src/data/fallback.js';

const results = [];
const check = (ok, message) => results.push(`${ok ? 'PASS' : 'FAIL'}  ${message}`);

/* ── 1. Correct against the real content ---------------------------------- */
const truth = {
  projects: fallback.projects.length,
  certifications: fallback.certifications.flatMap((g) => g.items).length,
  skills: fallback.skills.flatMap((g) => g.skills).length,
  yearsExperience: new Date().getFullYear() - 2023,
};
for (const [source, expected] of Object.entries(truth)) {
  const got = STAT_SOURCES[source](fallback);
  check(got === expected, `${source} counts ${got}, independently computed ${expected}`);
}

/* ── 2. Never throws, whatever the data --------------------------------- */
// Every one of these is a shape the editor or a partial save can produce.
const hostile = [
  ['stats is an object', { stats: { a: 1 } }],
  ['projects is a string', { projects: 'lots' }],
  ['certifications is an object', { certifications: { a: 1 } }],
  ['certifications entries lack items', { certifications: [{}, { items: null }] }],
  ['skills is a number', { skills: 42 }],
  ['skill groups lack skills', { skills: [{}, { skills: 'react' }] }],
  ['experience entry is null', { experience: [null, undefined] }],
  ['experience start is a number', { experience: [{ start: 2023 }] }],
  ['experience start has no year', { experience: [{ start: 'ages ago' }] }],
  ['portfolio is null', null],
  ['portfolio is undefined', undefined],
  ['portfolio is a string', 'nope'],
  ['everything empty', {}],
];

let threw = null;
for (const [name, portfolio] of hostile) {
  for (const source of Object.keys(STAT_SOURCES)) {
    try {
      const v = resolveStat({ source }, portfolio);
      if (!Number.isFinite(v) && v !== null) threw = `${name} / ${source} -> ${v}`;
    } catch (e) {
      threw = `${name} / ${source} threw ${e.constructor.name}: ${e.message}`;
    }
  }
}
check(!threw, `no source throws or returns a non-number on ${hostile.length} malformed portfolios${threw ? ` — ${threw}` : ''}`);

/* ── 3. Malformed stat definitions ---------------------------------------- */
const badStats = [
  ['null stat', null, null],
  ['stat is a string', 'projects', null],
  ['unknown source with a target falls back', { source: 'nope', target: 12 }, 12],
  ['unknown source without a target is dropped', { source: 'nope' }, null],
  ['no source, no target is dropped', { label: 'x' }, null],
  ['non-numeric target is dropped', { target: 'ten' }, null],
  ['negative target clamps to zero', { target: -5 }, 0],
  ['fractional target rounds', { target: 3.7 }, 4],
  ['numeric string target is read', { target: '12' }, 12],
];
let wrong = null;
for (const [name, stat, expected] of badStats) {
  let got;
  try {
    got = resolveStat(stat, fallback);
  } catch (e) {
    wrong = `${name} threw ${e.message}`;
    break;
  }
  if (got !== expected) wrong = `${name} -> ${got}, expected ${expected}`;
}
check(!wrong, `malformed stat definitions degrade predictably${wrong ? ` — ${wrong}` : ''}`);

/* ── 4. Nothing shipped is dropped ---------------------------------------- */
const dropped = fallback.stats.filter((s) => resolveStat(s, fallback) === null);
check(
  dropped.length === 0,
  `every configured stat resolves${dropped.length ? ` — dropped: ${dropped.map((s) => s.label)}` : ` (${fallback.stats.length} of ${fallback.stats.length})`}`
);

/* ── 5. Derived stats stay non-zero on real content ----------------------- */
const zeroed = fallback.stats.filter((s) => s.source && resolveStat(s, fallback) === 0);
check(
  zeroed.length === 0,
  `no derived stat reads zero against the real content${zeroed.length ? ` — ${zeroed.map((s) => s.label)}` : ''}`
);

/* ── 6. The count-up cannot rest at zero ---------------------------------- */
// Asserted at the source: the settle timer must not depend on the viewport
// trigger, since covering the case where that never fires is its entire job.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const statsSource = readFileSync(resolve(here, '../../src/components/Stats.jsx'), 'utf8');
const settleEffect = /useEffect\(\(\) => \{[\s\S]*?SETTLE_MS\);[\s\S]*?\}, \[([^\]]*)\]\)/.exec(statsSource);
check(
  Boolean(settleEffect) && !/\brun\b/.test(settleEffect[1]),
  `settle timer runs independently of the viewport trigger (deps: [${settleEffect?.[1] ?? 'not found'}])`
);
check(
  /Array\.isArray\(portfolio\?\.stats\)/.test(statsSource),
  'the stats list is coerced to an array before mapping'
);

console.log('\n── STATS ──');
console.log(results.join('\n'));

const failed = results.filter((r) => r.startsWith('FAIL'));
if (failed.length) process.exitCode = 1;
export default failed.length;
