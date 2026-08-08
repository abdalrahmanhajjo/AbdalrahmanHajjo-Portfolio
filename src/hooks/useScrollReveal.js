import { useEffect } from 'react';

const SELECTOR = '[data-reveal],[data-reveal-stagger],[data-aos]';

/**
 * Lightweight scroll reveal. Any element marked `data-reveal`,
 * `data-reveal-stagger`, or the legacy `data-aos` fades and rises into place
 * the first time it enters the viewport.
 *
 * The hidden baseline is opted into from JS by adding `reveal-ready` to
 * <html>, so if this hook never runs — JS disabled, bundle error — the content
 * stays fully visible rather than being stranded at opacity 0.
 *
 * Honors `data-aos-delay` (milliseconds) and reduced-motion preferences.
 */
export default function useScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;

    const reveal = (el) => {
      el.classList.add('is-visible', 'aos-animate');
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.querySelectorAll(SELECTOR).forEach(reveal);
      return undefined;
    }

    // Only hide things once we know we can bring them back.
    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = entry.target.getAttribute('data-aos-delay');
          if (delay) entry.target.style.transitionDelay = `${delay}ms`;
          reveal(entry.target);
          obs.unobserve(entry.target); // reveal once, then stop watching
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
    );

    const observed = new WeakSet();
    const observeAll = () => {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        observer.observe(el);
      });
    };

    observeAll();

    // Sections mount asynchronously (content arrives from the API), so watch
    // for new nodes and start observing those too.
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
    };
  }, []);
}
