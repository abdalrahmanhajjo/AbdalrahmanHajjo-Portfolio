import { useEffect } from 'react';
import Lenis from 'lenis';
import naturalTop from '../utils/naturalTop';

/**
 * The chapter deck — how the page turns from one section to the next.
 *
 * Every section lives on its own sheet (`.chapter`). Sheets are pinned with
 * `position: sticky`, so when you reach the end of one it stays put and the
 * next sheet slides up over it, like turning the pages of a notebook. The sheet
 * underneath sinks back slightly and darkens as it is covered. At the very end
 * the whole stack lifts off the dark contact block, which was waiting beneath
 * it the entire time.
 *
 * What this hook owns:
 *
 * - `--stick` per sheet. A sheet taller than the screen has to be read to its
 *   end before it pins, so it pins at `100vh - height` (a negative top) rather
 *   than at 0. Recomputed whenever a sheet changes height — a project row
 *   opening, content arriving from the API.
 * - `--cover` per sheet: 0 while it is in front, 1 once the next sheet fully
 *   covers it. CSS turns that into the scale and the shade.
 * - `--reveal` on the footer: how much of it the lifting stack has uncovered.
 * - Smooth wheel scrolling (Lenis). Touch scrolling stays native.
 * - In-page links. A pinned element reports its pinned position, so the
 *   browser's own anchor jump lands in the wrong place once you have scrolled
 *   past it. Links are resolved against `naturalTop` instead.
 *
 * Off entirely in edit mode (editing text on a sheet that moves is miserable)
 * and for anyone who asked their OS for reduced motion. Off means the class
 * `deck-on` is absent from <html>, and every deck rule in deck.css hangs off
 * that class — so the page falls back to the plain document it always was.
 */

let lenis = null;

/** The running smooth-scroll instance, if any. The mobile menu pauses it. */
export const getLenis = () => lenis;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default function useChapterDeck(enabled) {
  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove('deck-on');
      return undefined;
    }

    root.classList.add('deck-on');

    lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      wheelMultiplier: 0.95,
      anchors: false,
      allowNestedScroll: true,
    });

    let chapters = [];
    let main = null;
    let deckFooter = null;
    let progressEls = [];
    let vh = window.innerHeight;
    let frame = 0;

    const update = () => {
      frame = 0;

      // Reads first, then writes, so the browser lays out once per frame.
      const rects = chapters.map((c) => c.getBoundingClientRect());
      const mainBottom = main ? main.getBoundingClientRect().bottom : Infinity;
      const progressRects = progressEls.map((el) => el.getBoundingClientRect());

      chapters.forEach((chapter, i) => {
        const next = rects[i + 1];
        const cover = next ? clamp01((vh - next.top) / vh) : 0;
        const prev = chapter._cover ?? -1;
        if (Math.abs(prev - cover) < 0.001) return;
        chapter._cover = cover;
        chapter.style.setProperty('--cover', cover.toFixed(4));
        // Sink towards the middle of what is on screen, not the middle of a
        // sheet that may be several screens tall.
        chapter.style.setProperty('--oy', `${Math.round(-rects[i].top + vh / 2)}px`);
        chapter.classList.toggle('is-covered', cover > 0.001);
      });

      // [data-progress]: how far the reading line (75% down the screen) has
      // travelled through the element. The Experience timeline inks itself in
      // with it.
      progressEls.forEach((el, i) => {
        const r = progressRects[i];
        const p = clamp01((vh * 0.75 - r.top) / Math.max(1, r.height));
        el.style.setProperty('--p', p.toFixed(4));
      });

      // Which sheet is under the header? Night sheets flip it to dark glass.
      const probe = 72;
      let under = null;
      rects.forEach((r, i) => {
        if (r.top <= probe && r.bottom > probe) under = chapters[i];
      });
      root.classList.toggle(
        'deck-dark-under',
        under?.dataset.chapter === 'manifesto' || mainBottom <= probe
      );

      if (deckFooter) {
        const h = Math.min(deckFooter.offsetHeight, vh);
        const reveal = clamp01((vh - mainBottom) / h);
        deckFooter.style.setProperty('--reveal', reveal.toFixed(4));
        // Fully uncovered: drop the transform, so nothing inside the contact
        // block is positioned against a scaled box.
        deckFooter.classList.toggle('is-revealed', reveal >= 0.999);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const measure = () => {
      vh = window.innerHeight;
      chapters = Array.from(document.querySelectorAll('.chapter'));
      main = document.querySelector('.app-main');
      deckFooter = document.querySelector('.deck-footer');
      progressEls = Array.from(document.querySelectorAll('[data-progress]'));

      chapters.forEach((c) => {
        c.style.setProperty('--stick', `${Math.min(0, vh - c.offsetHeight)}px`);
        c._cover = -1;
      });
      if (deckFooter) {
        deckFooter.style.setProperty(
          '--stick-b',
          `${Math.min(0, vh - deckFooter.offsetHeight)}px`
        );
      }
      schedule();
    };

    // Heights change after mount: the API answers, fonts land, rows open.
    const ro = new ResizeObserver(measure);
    const observeAll = () => {
      document.querySelectorAll('.chapter, .deck-footer').forEach((el) => ro.observe(el));
    };
    observeAll();
    measure();

    // ── In-page links ───────────────────────────────────────────────────────
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      const target = id && document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      // The contact block is pinned under the stack and never sits below the
      // header, so it is reached when the last sheet has fully lifted off it.
      const inFooter = Boolean(target.closest('.deck-footer'));
      const y = id === 'home' ? 0 : Math.max(0, naturalTop(target) - (inFooter ? 0 : pad));
      lenis.scrollTo(y, { duration: 1.35 });
      history.pushState(null, '', `#${id}`);

      // Keyboard and screen-reader users should land where the eye lands.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      document.removeEventListener('click', onClick);
      lenis?.destroy();
      lenis = null;
      root.classList.remove('deck-on', 'deck-dark-under');
      progressEls.forEach((el) => el.style.removeProperty('--p'));
      chapters.forEach((c) => {
        c.classList.remove('is-covered');
        c.style.removeProperty('--cover');
        c.style.removeProperty('--stick');
        c.style.removeProperty('--oy');
      });
    };
  }, [enabled]);
}
