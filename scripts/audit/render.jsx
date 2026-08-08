// Accessibility / structure regression test.
//
// Renders the real App in jsdom with the API unreachable, so the bundled
// fallback content drives the page — the exact state a visitor sees when the
// free-tier backend is asleep — then asserts against the resulting DOM.
//
// Run with:  npm run audit:a11y
//
// These are structural checks, not a substitute for a screen-reader pass or
// real user testing. They catch regressions, not every problem.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import App from '../../src/App.jsx';

globalThis.fetch = () => Promise.reject(new Error('offline'));

const root = createRoot(document.getElementById('root'));
await act(async () => {
  root.render(React.createElement(App));
});
await act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 600));
});

const q = (selector) => Array.from(document.querySelectorAll(selector));
const results = [];
const check = (ok, message) => results.push(`${ok ? 'PASS' : 'FAIL'}  ${message}`);

const width = globalThis.__AUDIT_WIDTH__ ?? 1440;
const phone = width <= 760;
console.log(`Auditing at ${width}px (${phone ? 'phone' : 'wide screen'})\n`);

/* 1. Heading structure ---------------------------------------------------- */
const heads = q('h1,h2,h3,h4,h5,h6').map((h) => ({
  level: Number(h.tagName[1]),
  text: h.textContent.trim().slice(0, 44),
}));
let jump = null;
let prev = 0;
for (const h of heads) {
  if (prev && h.level > prev + 1) jump = `${prev} -> ${h.level} at "${h.text}"`;
  prev = h.level;
}
const h1s = heads.filter((h) => h.level === 1);
check(h1s.length === 1, `exactly one <h1> (found ${h1s.length}: "${h1s[0]?.text}")`);
check(!jump, `no skipped heading levels${jump ? ` — ${jump}` : ''}`);

/* 2. Accessible names ----------------------------------------------------- */
const interactive = q('a,button,summary');
const unnamed = interactive.filter((el) => {
  const text = (el.textContent || '').trim();
  return (
    !text &&
    !el.getAttribute('aria-label') &&
    !el.getAttribute('aria-labelledby') &&
    !el.querySelector('img[alt]:not([alt=""])')
  );
});
check(
  unnamed.length === 0,
  `every link/button/summary has an accessible name (${interactive.length} checked)`
);

/* 3. Images --------------------------------------------------------------- */
const imgs = q('img');
check(
  imgs.filter((i) => i.getAttribute('alt') === null).length === 0,
  `every <img> declares alt (${imgs.length} images, ${q('img[alt=""]').length} decorative)`
);

/* 4. Form labelling ------------------------------------------------------- */
const controls = q('input,textarea,select');
const unlabelled = controls.filter(
  (i) => !document.querySelector(`label[for="${CSS.escape(i.id)}"]`) && !i.getAttribute('aria-label')
);
check(unlabelled.length === 0, `every form control has a real <label> (${controls.length} controls)`);

/* 5. Landmarks ------------------------------------------------------------ */
// <header> inside <article>/<section> is scoped content, not a banner landmark.
const banners = q('header').filter((h) => !h.closest('article,section,aside,nav,main'));
check(
  q('main').length === 1 && banners.length === 1 && q('footer').length === 1,
  `landmarks: 1 main, ${banners.length} banner, ${q('footer').length} contentinfo`
);
check(q('nav[aria-label]').length === q('nav').length, `every <nav> is named (${q('nav').length})`);

/* 6. In-page navigation --------------------------------------------------- */
const ids = new Set(q('[id]').map((e) => e.id));
const deadAnchors = q('a[href^="#"]')
  .map((a) => a.getAttribute('href').slice(1))
  .filter((href) => href && !ids.has(href));
check(
  deadAnchors.length === 0,
  `all in-page anchors resolve${deadAnchors.length ? ` — dead: ${[...new Set(deadAnchors)]}` : ''}`
);
const pills = q('.nav-list .pill').map((p) => p.textContent.trim());
const footerNav = q('.footer-cloud a').map((a) => a.textContent.trim());
check(pills.length > 0, `header nav has ${pills.length} destinations: ${pills.join(' / ')}`);
check(
  JSON.stringify(pills) === JSON.stringify(footerNav),
  'header nav and footer nav are identical lists'
);

/* 7. Progressive disclosure ----------------------------------------------- */
const details = q('details.card-detail');
check(details.length > 0, `${details.length} projects use a native <details> disclosure`);
check(details.every((d) => !d.open), 'all disclosures start collapsed');
check(details.every((d) => d.querySelector('summary')), 'every disclosure has a <summary>');

/* 8. Work list ------------------------------------------------------------ */
// The ordinal is a CSS counter on an <ol>, so the ranking is announced by the
// list itself and never duplicated into the text layer.
const workList = q('#work ol.work-list');
const rows = q('#work .work-row');
check(workList.length === 1, `work section renders one <ol> of ${rows.length} rows`);
check(
  rows.every((r) => !/^\s*0?\d+\s/.test(r.textContent)),
  'row numbers come from CSS, not duplicated text'
);
check(q('#work .seg-btn').length === 0, 'category filter is gone — no filter control remains');
check(
  rows.every((r) => r.querySelector('h3')),
  'every row has a heading'
);

/* 8. Nav dock ------------------------------------------------------------- */
// One indicator that slides, rather than eight pills filling independently.
check(q('.nav-indicator').length === 1, 'nav has exactly one sliding indicator');
check(
  q('.nav-indicator')[0]?.getAttribute('aria-hidden') === 'true',
  'indicator is decorative — aria-current on the link reports the section'
);
check(
  q('.pill[aria-current="true"]').length === 1,
  'exactly one nav item reports aria-current'
);
// The phone menu is a slide-in sheet behind a menu button. CSS hides the
// button on wide screens, but it is always in the DOM, so these hold at any
// width — and the wiring is what breaks silently, not the styling.
const toggle = q('.menu-btn')[0];
check(Boolean(toggle), 'phone menu button is present');
check(
  toggle?.getAttribute('aria-expanded') === 'false',
  'menu button reports aria-expanded, starting closed'
);
check(
  toggle?.getAttribute('aria-controls') === q('nav.nav')[0]?.id,
  'menu button points at the nav it controls via aria-controls'
);
check(Boolean(toggle?.getAttribute('aria-label')), 'menu button has an accessible name');
check(q('.nav-backdrop').length === 1, 'sheet has a click-away backdrop');
// A closed sheet must be out of the tab order. That is done with
// `visibility: hidden`, which jsdom cannot evaluate — so this only asserts the
// class contract the stylesheet keys off.
check(
  !q('nav.nav')[0]?.classList.contains('is-open'),
  'sheet starts closed (its links are removed from the tab order by visibility)'
);

/* 9. Skills ---------------------------------------------------------------- */
const searchInput = q('.skills-search-input')[0];
check(Boolean(searchInput), 'skills section has a search field');
check(
  Boolean(document.querySelector(`label[for="${CSS.escape(searchInput?.id ?? '')}"]`)),
  'search field has a real <label>, not a placeholder standing in for one'
);
check(
  q('.skills-count')[0]?.textContent.trim() === '',
  'result count is empty until a search runs — nothing announced on load'
);

if (phone) {
  // Phones get a WAI-ARIA tablist, with "All" first.
  const tabs = q('[role="tab"]');
  check(tabs.length === q('.skill-group-head').length + 1, `${tabs.length} tabs — "All" plus one per category`);
  check(tabs[0]?.textContent.includes('All'), 'first tab is "All"');
  check(
    tabs.filter((t) => t.getAttribute('aria-selected') === 'true').length === 1,
    'exactly one tab is selected'
  );
  check(
    tabs.filter((t) => t.getAttribute('tabindex') === '0').length === 1 &&
      tabs.filter((t) => t.getAttribute('tabindex') === '-1').length === tabs.length - 1,
    'roving tabindex — the strip is a single tab stop'
  );
  check(
    tabs.every((t) => q(`#${CSS.escape(t.getAttribute('aria-controls'))}`).length === 1),
    'every tab points at a panel that exists'
  );
  check(
    q('[role="tablist"]')[0]?.getAttribute('aria-label')?.length > 0,
    'the tablist has an accessible name'
  );
  check(
    q('.skills-panel .skill-evidence').length > 0,
    'the "used in" evidence is kept on phones, not dropped'
  );
} else {
  const wideGroups = q('.skills-grid .skill-group');
  check(wideGroups.length > 0, `${wideGroups.length} skill groups render side by side on wide screens`);
  check(q('[role="tab"]').length === 0, 'no tab strip on wide screens — every group is visible');
  check(
    wideGroups.every((g) => g.querySelector('h3')),
    'every group keeps its h3 in the outline'
  );
}

/* 10. Stats are counted, not claimed -------------------------------------- */
// Each derived stat must equal the number of things actually on the page —
// a reader can scroll down and check it, so the test should too.
const statValue = (label) => {
  const dt = q('.stats .stat-label').find((el) => el.textContent.trim() === label);
  return Number(dt?.parentElement.querySelector('.stat-num .sr-only')?.textContent.replace(/\D/g, ''));
};
// Every stat renders, whatever the data did.
check(
  q('.stats .stat').length > 0,
  `stats band renders ${q('.stats .stat').length} stats`
);
check(
  statValue('Projects on this page') === q('#work .work-row').length,
  `"Projects on this page" (${statValue('Projects on this page')}) equals the rows rendered (${q('#work .work-row').length})`
);
check(
  statValue('Certifications earned') === q('.cred-items li').length,
  `"Certifications earned" (${statValue('Certifications earned')}) equals the certificates listed (${q('.cred-items li').length})`
);
check(
  statValue('Technologies in the stack') === q('.skill-row').length,
  `"Technologies in the stack" (${statValue('Technologies in the stack')}) equals the skill rows listed (${q('.skill-row').length})`
);

/* 11. Live regions -------------------------------------------------------- */
// A live region holding text on first paint can be announced on page load.
const noisy = q('[aria-live]').filter((n) => n.textContent.trim().length > 0);
check(noisy.length === 0, 'no live region announces on load');

/* 12. Decorative ticker ---------------------------------------------------- */
const ticks = q('.ticker-item').length;
check(
  ticks > 0 && ticks <= 40 && q('.ticker')[0]?.getAttribute('aria-hidden') === 'true',
  `ticker holds ${ticks} nodes and is hidden from assistive tech`
);

/* 13. Skill search behaviour ---------------------------------------------- */
// Typing is the whole feature; the attributes above prove nothing on their own.
{
  const input = q('.skills-search-input')[0];
  const type = async (value) => {
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(input, value);
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
  };
  const rows = () => q('.skill-row');
  const before = rows().length;

  await type('stripe');
  const narrowed = rows().length;
  check(
    narrowed > 0 && narrowed < before,
    `searching "stripe" narrows ${before} rows to ${narrowed}`
  );
  check(q('.skill-mark').length > 0, 'the matched run is marked in the result');
  check(
    /\d+ of \d+/.test(q('.skills-count')[0]?.textContent ?? ''),
    `result count announces the match: "${q('.skills-count')[0]?.textContent.trim()}"`
  );

  // Evidence is searchable too — "do they know X" is often "what did they use on Y".
  await type('boardly');
  check(rows().length > 0, `searching a project name matches by evidence (${rows().length} rows)`);

  await type('zzzzz');
  check(rows().length === 0 && q('.skills-empty').length === 1, 'a search with no matches shows an empty state, not a blank section');
  check(
    q('.skills-empty button').length === 1,
    'the empty state offers a way back — a clear-search button'
  );

  await act(async () => q('.skills-empty button')[0].click());
  check(
    rows().length === before && q('.skills-count')[0]?.textContent.trim() === '',
    'clearing restores every row and empties the live region'
  );
}

/* 14. Skill tab behaviour (phone only) ------------------------------------ */
// Selection and keyboard movement, not just the attributes. A tablist with
// perfect ARIA that ignores arrow keys is unusable without a mouse.
//
// One panel is shared by every tab, with `aria-labelledby` pointing at whichever
// is selected — so the assertion is that the panel's *content* changes, not that
// a different panel element becomes visible.
if (phone) {
  const tabsNow = () => q('[role="tab"]');
  const panel = () => q('.skills-panel')[0];
  const selectedIndex = () =>
    tabsNow().findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const shownCategories = () =>
    Array.from(panel().querySelectorAll('.skill-group-title')).map((h) => h.textContent.trim());
  const press = (el, key) =>
    el.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const last = tabsNow().length - 1;

  check(selectedIndex() === 0, '"All" is selected on load');
  check(
    shownCategories().length === tabsNow().length - 1,
    `"All" shows every category (${shownCategories().length} groups)`
  );

  const target = tabsNow()[3].textContent.replace(/\d+.*$/, '').trim();
  await act(async () => tabsNow()[3].click());
  check(
    selectedIndex() === 3 && shownCategories().length === 1 && shownCategories()[0] === target,
    `tapping a category narrows the panel to just "${target}"`
  );
  check(
    panel().getAttribute('aria-labelledby') === tabsNow()[3].id,
    'the panel relabels itself to the selected tab'
  );

  await act(async () => press(tabsNow()[3], 'ArrowRight'));
  const movedRight = selectedIndex() === 4 && document.activeElement === tabsNow()[4];
  await act(async () => press(tabsNow()[4], 'ArrowLeft'));
  check(movedRight && selectedIndex() === 3, 'arrow keys move between categories and focus follows');

  await act(async () => press(tabsNow()[3], 'End'));
  const atEnd = selectedIndex() === last;
  await act(async () => press(tabsNow()[last], 'ArrowRight'));
  const wrapped = selectedIndex() === 0;
  await act(async () => press(tabsNow()[0], 'Home'));
  check(atEnd && wrapped && selectedIndex() === 0, 'Home/End jump to the ends and arrows wrap around');
}

/* 15. Phone menu behaviour ------------------------------------------------ */
// Run last: these drive the menu open and closed, and every check above should
// see the page in its initial state. The sequence ends with the sheet closed.
//
// This is the part that breaks silently. A menu that opens is obvious when it
// regresses; a menu that traps focus, releases the scroll lock and hands focus
// back is not, and those are the things that make it usable without a mouse.
{
  const toggleBtn = q('.menu-btn')[0];
  const sheet = q('nav.nav')[0];
  const backdrop = q('.nav-backdrop')[0];
  const press = (key, shiftKey = false) =>
    document.dispatchEvent(
      new window.KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
    );

  await act(async () => toggleBtn.click());
  const links = Array.from(sheet.querySelectorAll('a[href], button:not([disabled])'));
  check(
    sheet.classList.contains('is-open') && toggleBtn.getAttribute('aria-expanded') === 'true',
    'menu opens and reports aria-expanded="true"'
  );
  check(document.body.style.overflow === 'hidden', 'page behind the open menu is scroll-locked');
  check(backdrop.classList.contains('is-open'), 'backdrop appears with the menu');
  check(document.activeElement === links[0], 'focus moves into the menu on open');

  links[links.length - 1].focus();
  await act(async () => press('Tab'));
  const wrapsForward = document.activeElement === links[0];
  links[0].focus();
  await act(async () => press('Tab', true));
  check(
    wrapsForward && document.activeElement === links[links.length - 1],
    'focus is trapped — Tab and Shift+Tab wrap inside the menu'
  );

  await act(async () => press('Escape'));
  check(!sheet.classList.contains('is-open'), 'Escape closes the menu');
  check(document.body.style.overflow === '', 'scroll lock is released on close');
  check(document.activeElement === toggleBtn, 'focus returns to the menu button');

  await act(async () => toggleBtn.click());
  await act(async () => backdrop.click());
  check(!sheet.classList.contains('is-open'), 'clicking the backdrop closes the menu');

  await act(async () => toggleBtn.click());
  await act(async () => sheet.querySelector('a[href="#work"]').click());
  check(
    !sheet.classList.contains('is-open') && document.body.style.overflow === '',
    'choosing a destination closes the menu and releases the lock'
  );
}

/* 16. Stat counters settle ------------------------------------------------ */
// IntersectionObserver is stubbed in this harness and never fires — the exact
// condition that used to leave the band showing zeros permanently. The settle
// timer must produce the real numbers regardless.
await act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 2500));
});
{
  const shown = q('.stat-num span[aria-hidden="true"]').map((n) => n.textContent.trim());
  const real = q('.stat-num .sr-only').map((n) => n.textContent.trim());
  check(
    shown.length > 0 && shown.every((v, i) => v === real[i]),
    `every counter settles on its real value without a viewport trigger (${shown.join(', ')})`
  );
  check(
    !shown.some((v) => /^0\D*$/.test(v)),
    'no counter is left resting at zero'
  );
}

console.log(results.join('\n'));
console.log('\nheading outline:');
console.log(heads.map((h) => '  '.repeat(h.level - 1) + `h${h.level} ` + h.text).join('\n'));

const failed = results.filter((r) => r.startsWith('FAIL'));
console.log('\n' + (failed.length ? `!! ${failed.length} CHECK(S) FAILED` : 'ALL DOM CHECKS PASSED'));
if (failed.length) process.exitCode = 1;
