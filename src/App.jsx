import React, { useState, useEffect, lazy, Suspense } from 'react';
import { LazyMotion, domAnimation, useReducedMotion } from 'framer-motion';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Education from './components/Education';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import SectionBoundary from './components/SectionBoundary';
import Chapter from './components/Chapter';
import Manifesto from './components/Manifesto';
import Footer from './components/Footer';
// The edit UI (toolbar, login dialog, icon picker and its ~100-icon catalog)
// is only reachable by the owner, so it must not sit in the visitor's bundle.
const EditToolbar = lazy(() => import('./components/edit/EditToolbar'));
import useScrollReveal from './hooks/useScrollReveal';
import useChapterDeck from './hooks/useChapterDeck';
import { AuthProvider } from './context/AuthContext';
import { EditModeProvider } from './context/EditModeContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { useEditMode } from './context/EditModeContext';
import './App.css';
import './styles/variables.css';
import './styles/base.css';
import './styles/components.css';
// After components: the per-section surfaces intentionally override the flat
// paper fill those rules assume.
import './styles/surfaces.css';
import './styles/animations.css';
import './styles/deck.css';
import './styles/edit.css';

// After this long a "loading" spinner stops being reassuring and starts
// looking broken, so we explain what is happening.
const SLOW_LOAD_MS = 2500;

// The page as a deck of sheets. Each chapter is one sheet; the sections inside
// it are unchanged. Labels are what the divider tab on the sheet's edge reads.
const CHAPTERS = [
  { id: 'home', label: 'Intro', sections: [['Hero', Hero], ['Technologies', Marquee]] },
  { id: 'manifesto', label: 'Why', sections: [['Manifesto', Manifesto]] },
  { id: 'about', label: 'About', sections: [['About', About]] },
  { id: 'work', label: 'Work', sections: [['Featured work', Projects]] },
  { id: 'skills', label: 'Stack', sections: [['Technical expertise', Skills]] },
  { id: 'experience', label: 'Experience', sections: [['Experience', Experience]] },
  { id: 'education', label: 'Education', sections: [['Education', Education]] },
  { id: 'credentials', label: 'Certified', sections: [['Certifications', Certifications]] },
];

// The page itself. Lives inside the providers so every section can read the
// portfolio content and the current edit state straight from context.
function AppContent() {
  const { loading } = usePortfolio();
  const { editMode } = useEditMode();
  const [splashDone, setSplashDone] = useState(false);
  const [slow, setSlow] = useState(false);

  const reduceMotion = useReducedMotion();
  // The deck only runs for visitors: moving sheets fight inline editing.
  const motion = !editMode && !reduceMotion;

  // Brings the [data-reveal] sections in as they enter the viewport.
  useScrollReveal();
  useChapterDeck(motion);

  useEffect(() => {
    // A brief splash covers the webfont swap, then gets out of the way.
    const timer = setTimeout(() => setSplashDone(true), 320);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  // Drive the reading-progress bar at the top of the window.
  useEffect(() => {
    const bar = document.getElementById('scrollProgress');
    if (!bar) return undefined;

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = `${pct}%`;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const isLoading = !splashDone || loading;

  return (
    <div className="app">
      {isLoading && (
        /* role="status" so the wait is announced rather than silent. */
        <div className="loading-screen" role="status" aria-live="polite">
          <div className="loading-spinner" aria-hidden="true" />
          <p className="loading-note">
            {slow ? 'Still loading — the content server may be waking up.' : 'Loading'}
          </p>
        </div>
      )}

      {/* WCAG 2.4.1: let keyboard users jump the header. */}
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="scroll-progress" id="scrollProgress" aria-hidden="true" />

      {/* Everything sits on one rounded card floating over the grey backdrop. */}
      <div className="shell">
        <div className="grain" aria-hidden="true" />

        <Header />

        {/* Each section is isolated. Content comes from a schema-less store, so
            one malformed field is a realistic failure — and without a boundary
            it unmounts the whole tree and serves a blank page. */}
        <main className="app-main" id="main" tabIndex={-1}>
          {CHAPTERS.map(({ id, label, sections }, index) => (
            <Chapter key={id} id={id} index={index} label={label}>
              {sections.map(([name, Section]) => (
                <SectionBoundary key={name} name={name} editMode={editMode}>
                  <Section motion={motion} />
                </SectionBoundary>
              ))}
            </Chapter>
          ))}
        </main>

        {/* The contact block waits underneath the deck and is uncovered as the
            last sheet lifts away. */}
        <span className="chapter-mark" data-mark="contact" aria-hidden="true" />
        <div className="deck-footer">
          <SectionBoundary name="Contact" editMode={editMode}>
            <Footer />
          </SectionBoundary>
          <span className="deck-footer-shade" aria-hidden="true" />
        </div>
      </div>

      <Suspense fallback={null}>
        <EditToolbar />
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <LazyMotion features={domAnimation}>
      <AuthProvider>
        <EditModeProvider>
          <PortfolioProvider>
            <AppContent />
          </PortfolioProvider>
        </EditModeProvider>
      </AuthProvider>
    </LazyMotion>
  );
}

export default App;
