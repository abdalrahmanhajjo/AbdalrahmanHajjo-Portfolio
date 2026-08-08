// jsdom host for the accessibility audit.
//
// Builds render.jsx through Vite (so JSX and CSS imports resolve the same way
// they do in the app), then executes it against a jsdom document with the few
// browser APIs the app touches stubbed in.
//
// Run with:  npm run audit:a11y

import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

await build({
  configFile: false,
  logLevel: 'error',
  // Development mode on purpose: `act()` and React's dev-only warnings only
  // exist in the development build, and both are the point of this harness.
  mode: 'development',
  define: { 'process.env.NODE_ENV': '"development"' },
  plugins: [react()],
  build: {
    ssr: resolve(here, 'render.jsx'),
    outDir: resolve(here, 'dist'),
    emptyOutDir: true,
    minify: false,
    target: 'node20',
  },
});

// Vite's build() sets process.env.NODE_ENV = 'production' in this same
// process. React is left external in an SSR build, so it is resolved at
// runtime — and under NODE_ENV=production it resolves to the production build,
// which does not export act(). Put it back before importing the bundle.
process.env.NODE_ENV = 'development';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'https://example.com/',
  pretendToBeVisual: true,
});
const w = dom.window;

globalThis.window = w;
globalThis.document = w.document;
Object.defineProperty(globalThis, 'navigator', { value: w.navigator, configurable: true });
globalThis.HTMLElement = w.HTMLElement;
globalThis.Element = w.Element;
globalThis.Node = w.Node;
globalThis.MutationObserver = w.MutationObserver;
globalThis.localStorage = w.localStorage;
globalThis.getComputedStyle = w.getComputedStyle.bind(w);
globalThis.CSS = w.CSS ?? { escape: (s) => s.replace(/([^\w-])/g, '\\$1') };
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
globalThis.cancelAnimationFrame = clearTimeout;

// The app only ever calls observe/disconnect on these; jsdom ships neither.
globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
// jsdom has no layout, so media queries never match on their own. Reporting a
// width lets the audit exercise the phone code paths — collapsed Skills groups,
// the bottom nav dock — that only exist because a media query matched.
//
//   npm run audit:a11y            → wide screen
//   npm run audit:a11y:mobile     → 375px
const VIEWPORT = Number(process.env.AUDIT_WIDTH) || 1440;

globalThis.matchMedia = (query) => {
  const max = /max-width:\s*(\d+)px/.exec(query);
  const min = /min-width:\s*(\d+)px/.exec(query);
  let matches = false;
  if (max) matches = VIEWPORT <= Number(max[1]);
  if (min) matches = VIEWPORT >= Number(min[1]);
  return {
    media: query,
    matches,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  };
};
w.matchMedia = globalThis.matchMedia;
globalThis.__AUDIT_WIDTH__ = VIEWPORT;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// React logs act() advice for the framer-motion timers; the assertions below
// run after an explicit flush, so it is noise here.
const realError = console.error;
console.error = (...args) =>
  /not wrapped in act|suspended data/.test(String(args[0])) ? undefined : realError(...args);

await import(resolve(here, 'dist/render.js'));

// Source-level checks that a rendered DOM cannot see. jsdom has no layout, so
// a header that is declared sticky but cancelled by an ancestor's overflow
// looks identical to one that works; and a stat that would throw on malformed
// data looks identical to one that would not, until the data arrives.
const stickyFailures = (await import(resolve(here, 'sticky.mjs'))).default;
const statsFailures = (await import(resolve(here, 'stats.mjs'))).default;
if (stickyFailures || statsFailures) process.exitCode = 1;
