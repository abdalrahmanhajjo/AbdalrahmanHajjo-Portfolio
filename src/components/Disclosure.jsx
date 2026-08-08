import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';

/* Layout effects run after the DOM is updated but before the browser paints,
which is the only moment a scroll correction can be applied without the jump
being visible. There is no DOM on the server, so fall back to useEffect there
rather than tripping React's warning. */
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Progressive disclosure primitives shared by Featured work, Technical
 * expertise and Experience.
 *
 * The three long sections carried CV-depth prose for every entry, so the page
 * asked a visitor to read eight project write-ups before they could see that a
 * ninth existed. Titles are the index; the prose is the article. These helpers
 * put the index on screen and keep the article one click away.
 *
 * Two levels, deliberately different defaults:
 *
 * - **Section** — collapsible but open on load, so the page still presents its
 *   list of titles rather than three closed bars.
 * - **Item** — accordion, only one open at a time, so the section can never
 *   grow past roughly one screen. The first row starts open: a column of
 *   entirely closed rows shows the shape of the disclosure but not the shape
 *   of what is inside it, and the strongest work is first for a reason.
 *
 * Everything is a real <button> with `aria-expanded` and `aria-controls`: the
 * state is announced, the control is in the tab order, and Enter/Space work
 * without any key handling of our own.
 */

/**
 * One-open-at-a-time state, with the clicked row pinned in place.
 *
 * Keys are compared as strings throughout, including the initial one — pass
 * `0` to open the first row and a raw number would never match `String(key)`,
 * which fails silently as "the default just doesn't work".
 *
 * ## Why the scroll correction exists
 *
 * One-open-at-a-time means every open is also a close, and the row that closes
 * is often *above* the one you clicked. Its panel — a cover image, a stack
 * table and three paragraphs — vanishes from the document above your finger,
 * so the page contents slide up by that height while the scroll offset stays
 * put. Click the sixth project and you land somewhere near the eighth, having
 * never asked to go there. Nothing has scrolled; the page moved underneath a
 * fixed viewport, which feels identical and is harder to reason about.
 *
 * So: measure where the clicked control sits in the viewport, let React commit,
 * then shift the scroll position by however far that control moved. The row you
 * pressed stays exactly under your finger and its detail opens directly beneath
 * it. Pass the element as the second argument to `toggle` — usually
 * `e.currentTarget`.
 */
export function useAccordion(initialKey = null) {
  const [openKey, setOpenKey] = useState(initialKey == null ? null : String(initialKey));

  // { node, top } captured at click time; consumed by the layout effect below.
  const anchor = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const pending = anchor.current;
    anchor.current = null;
    if (!pending || !pending.node.isConnected) return;

    const delta = pending.node.getBoundingClientRect().top - pending.top;
    // Sub-pixel drift is rounding, not movement — correcting it would fight
    // the browser's own scroll anchoring.
    if (Math.abs(delta) > 1) window.scrollBy(0, delta);
  }, [openKey]);

  const toggle = useCallback((key, node) => {
    if (node && typeof node.getBoundingClientRect === 'function') {
      anchor.current = { node, top: node.getBoundingClientRect().top };
    }
    setOpenKey((current) => (current === String(key) ? null : String(key)));
  }, []);

  const isOpen = useCallback((key) => openKey === String(key), [openKey]);
  return { openKey, toggle, isOpen, closeAll: () => setOpenKey(null) };
}

/**
 * The section heading, as a control.
 *
 * Rendered inside the existing <h2> so the heading outline is unchanged —
 * screen-reader users still get "heading level 2, Featured work", now with
 * "collapsed"/"expanded" attached to it.
 */
export function SectionToggle({ open, onToggle, controls, label, count, countLabel }) {
  return (
    <button
      type="button"
      className="section-toggle"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
    >
      <span className="gt">{label}</span>
      {count != null && (
        <span className="section-toggle-count">
          {count}
          <span className="sr-only"> {countLabel ?? 'items'}</span>
        </span>
      )}
      <FaChevronDown className="disclosure-chevron" aria-hidden="true" />
    </button>
  );
}

/**
 * The trigger for one item inside an accordion.
 *
 * `children` is the collapsed row's content — whatever a visitor needs to
 * decide whether to open it. Everything else belongs in the panel.
 */
export function DisclosureTrigger({ open, onToggle, controls, id, className = '', children }) {
  return (
    <button
      type="button"
      id={id}
      className={`disclosure-trigger ${className}`}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
    >
      <span className="disclosure-trigger-text">{children}</span>
      <FaChevronDown className="disclosure-chevron" aria-hidden="true" />
    </button>
  );
}

/** The revealed half. Kept out of the DOM when closed — nothing to tab into. */
export function DisclosurePanel({ open, id, labelledBy, className = '', children }) {
  if (!open) return null;
  return (
    <div id={id} role="region" aria-labelledby={labelledBy} className={`disclosure-panel ${className}`}>
      {children}
    </div>
  );
}
