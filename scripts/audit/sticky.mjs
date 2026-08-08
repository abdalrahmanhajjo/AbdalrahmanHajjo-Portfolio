// Guard against the sticky-header regression.
//
// `.header` is `position: sticky`, but it silently did nothing for a long time:
// `overflow-x: hidden` on <html> and <body> makes those elements scroll
// containers, and a sticky element sticks to its nearest scroll container
// rather than the viewport. The declaration was there, the header just scrolled
// away with the page.
//
// This is exactly the kind of bug a DOM test cannot see — nothing is missing
// from the markup, and jsdom has no layout — so it is checked at the source:
// no ancestor of the header may create a scroll container or a containing
// block that would defeat `position: sticky`.
//
// Run as part of:  npm run audit:a11y

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const stylesDir = resolve(here, '../../src/styles');

const css = [
  ...readdirSync(stylesDir).map((f) => join(stylesDir, f)),
  resolve(here, '../../src/App.css'),
  resolve(here, '../../src/index.css'),
]
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

// Ancestors of .header in the render tree.
const ANCESTORS = ['html', 'body', '.app', '.shell'];

// `overflow: hidden|auto|scroll` makes an element a scroll container, which
// becomes the sticky element's containing block. `clip` and `visible` do not.
const results = [];
const check = (ok, message) => results.push(`${ok ? 'PASS' : 'FAIL'}  ${message}`);

for (const selector of ANCESTORS) {
  // Collect every declaration block for this exact selector.
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, sel]) => sel.trim().split('\n').pop().trim() === selector)
    .map(([, , decls]) => decls);

  // Later declarations win, so only the last overflow value for each axis
  // matters — `overflow-x: hidden` followed by `overflow-x: clip` is fine.
  const offenders = [];
  for (const decls of blocks) {
    const byAxis = {};
    for (const m of decls.matchAll(/overflow(-x|-y)?\s*:\s*([\w-]+)/g)) {
      byAxis[m[1] ?? ''] = m[2];
    }
    for (const [axis, value] of Object.entries(byAxis)) {
      if (/^(hidden|auto|scroll)$/.test(value)) {
        offenders.push(`overflow${axis}: ${value}`);
      }
    }
  }

  check(
    offenders.length === 0,
    offenders.length === 0
      ? `${selector} does not become a scroll container (sticky header survives)`
      : `${selector} sets ${offenders.join(', ')} — this makes it a scroll container and cancels the sticky header. Use "clip" instead.`
  );
}

// The header itself must still declare sticky.
const headerBlock = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
  ([, sel]) => sel.trim().split('\n').pop().trim() === '.header'
);
check(
  /position\s*:\s*sticky/.test(headerBlock?.[2] ?? ''),
  '.header is declared position: sticky'
);
check(
  /(^|[\s;])top\s*:/.test(headerBlock?.[2] ?? ''),
  '.header sets an inset (top), without which sticky never engages'
);

// Any later rule that turns it static would silently undo all of the above.
const madeStatic = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
  ([, sel, decls]) =>
    sel.includes('.header') && /position\s*:\s*(static|relative)/.test(decls)
);
check(madeStatic.length === 0, 'no later rule resets .header to static or relative');

console.log('\n── STICKY HEADER ──');
console.log(results.join('\n'));

const failed = results.filter((r) => r.startsWith('FAIL'));
if (failed.length) process.exitCode = 1;
export default failed.length;
