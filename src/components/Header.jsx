import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import naturalTop from '../utils/naturalTop';
import { getLenis } from '../hooks/useChapterDeck';

// In-page sections, in scroll order. The label is what appears in the pill.
//
// This list must stay in step with the sections actually rendered in App.jsx
// and with footer.quickLinks — a nav that omits a section leaves the visitor
// with no active pill while they are reading it, which reads as "you are
// nowhere". `NAV_IDS` is exported so the footer can be checked against it.
const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'credentials', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export const NAV_IDS = NAV.map((item) => item.id);

const MOBILE = '(max-width: 899px)';

/**
 * Navigation.
 *
 * - **Wide screens** — a floating capsule with one indicator block that slides
 *   between items. One moving element rather than eight independently filling
 *   ones makes the current position easier to track while scrolling.
 * - **Phones** — a menu button opening a slide-in sheet. The sheet behaves as a
 *   dialog: focus moves into it on open, is trapped while it is open, Escape
 *   closes it, the page behind cannot scroll, and focus returns to the button
 *   on close. A menu that opens but cannot be closed with the keyboard is worse
 *   than no menu, so none of that is optional.
 */
const Header = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const brand = portfolio?.site?.brand ?? 'Portfolio';

  const [stuck, setStuck] = useState(false);
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const barRef = useRef(null);
  const itemRefs = useRef({});

  // Hairline under the header appears only once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scrollspy — highlight whichever section owns the line 45% down the screen.
  //
  // Measured against each section's natural position (utils/naturalTop) rather
  // than with an IntersectionObserver: in the chapter deck a finished sheet
  // stays pinned on screen underneath the next one, so it never "leaves" the
  // viewport and an observer would keep reporting it as current on the way
  // back up.
  useEffect(() => {
    let frame = 0;
    const compute = () => {
      frame = 0;
      const line = window.scrollY + window.innerHeight * 0.45;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = NAV[0].id;
      NAV.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && naturalTop(el) <= line) current = id;
      });
      setActive(atEnd ? NAV[NAV.length - 1].id : current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [portfolio]);

  // ── Sliding indicator (wide screens only) ────────────────────────────────
  const positionIndicator = useCallback(() => {
    const el = itemRefs.current[active];
    const bar = barRef.current;
    if (!el || !bar) return;
    bar.style.width = `${el.offsetWidth}px`;
    bar.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [active]);

  useEffect(() => {
    positionIndicator();
    // Fonts land after first paint and change pill widths.
    const timer = setTimeout(positionIndicator, 120);
    window.addEventListener('resize', positionIndicator);
    document.fonts?.ready.then(positionIndicator).catch(() => {});
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', positionIndicator);
    };
  }, [positionIndicator]);

  // ── Mobile sheet ─────────────────────────────────────────────────────────
  const closeMenu = useCallback(({ restoreFocus = false } = {}) => {
    setMenuOpen(false);
    document.body.style.overflow = '';
    getLenis()?.start();
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  const openMenu = () => {
    setMenuOpen(true);
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();
  };

  // Dialog behaviour: focus in on open, trapped while open, Escape closes,
  // focus returns to the toggle.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const nav = navRef.current;
    const focusables = () =>
      Array.from(nav?.querySelectorAll('a[href], button:not([disabled])') ?? []);

    focusables()[0]?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }
      if (e.key !== 'Tab') return;

      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, closeMenu]);

  // Rotating the phone to landscape can cross the breakpoint with the sheet
  // still open, leaving the scroll lock on a page that has no sheet.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const list = window.matchMedia(MOBILE);
    const onChange = (e) => {
      if (!e.matches) closeMenu();
    };
    if (list.addEventListener) list.addEventListener('change', onChange);
    else list.addListener(onChange);
    return () => {
      if (list.removeEventListener) list.removeEventListener('change', onChange);
      else list.removeListener(onChange);
    };
  }, [closeMenu]);

  // Releasing the scroll lock if this unmounts mid-open.
  useEffect(() => () => {
    document.body.style.overflow = '';
  }, []);

  return (
    <header className={`header ${stuck ? 'is-stuck' : ''}`}>
      <div className="wrap header-inner">
        <a
          href="#home"
          className="brand"
          onClick={(e) => (editMode ? e.preventDefault() : closeMenu())}
        >
          <EditableText value={brand} onChange={(v) => updateField('site.brand', v)} />
        </a>

        <div
          className={`nav-backdrop ${menuOpen ? 'is-open' : ''}`}
          onClick={() => closeMenu()}
          aria-hidden="true"
        />

        <nav
          className={`nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary"
          id="primary-nav"
          ref={navRef}
        >
          <div className="nav-dock">
            <ul className="nav-list">
              {/* One indicator that slides on wide screens, rather than eight
                  filling independently. Decorative: `aria-current` on the link
                  is what actually reports the current section. */}
              <li className="nav-indicator" ref={barRef} aria-hidden="true" />
              {NAV.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`pill ${active === id ? 'is-active' : ''}`}
                    ref={(el) => {
                      itemRefs.current[id] = el;
                    }}
                    /* aria-current="true" (not "page") — these are sections of
                       one page, not separate pages. */
                    aria-current={active === id ? 'true' : undefined}
                    onClick={(e) => (editMode ? e.preventDefault() : closeMenu())}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <button
          type="button"
          className="circ menu-btn"
          ref={toggleRef}
          onClick={() => (menuOpen ? closeMenu({ restoreFocus: true }) : openMenu())}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
        >
          {menuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
};

export default Header;
