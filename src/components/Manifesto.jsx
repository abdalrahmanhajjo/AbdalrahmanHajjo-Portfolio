import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';

// Used until the owner writes their own in edit mode (about.manifesto).
const DEFAULT_TEXT =
  'Paper notebooks became a live ledger for 1,500+ customer accounts. A city became a travel platform. I build the whole thing — the screen, the API and the AI inside it — and I ship it.';
const DEFAULT_LABEL = 'From ink to data';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The "ink to data" chapter.
 *
 * One statement on a dark sheet, pinned while you scroll through it. It starts
 * as faint ink. A scan line travels down the text and everything it has passed
 * becomes crisp type — the same thing Hajjo Home does to a shop's handwritten
 * notebooks, told in one gesture.
 *
 * The effect is two copies of the same paragraph in one grid cell: the faint
 * one underneath, the real one on top, clipped to the part the scan has
 * covered. Same font, same box, so nothing reflows while it plays; the only
 * thing that changes per frame is one custom property. The real paragraph is
 * the one assistive tech reads; the faint copy is aria-hidden.
 *
 * Without the deck (reduced motion, edit mode) the scan sits at 100%: the
 * statement is simply there, fully legible.
 */
const Manifesto = ({ motion }) => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const about = portfolio?.about ?? {};
  const text = about.manifesto || DEFAULT_TEXT;
  const label = about.manifestoLabel || DEFAULT_LABEL;

  const sectionRef = useRef(null);
  const readRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!motion) {
      section.style.setProperty('--scan', '1');
      return undefined;
    }

    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel > 0 ? clamp01(-rect.top / travel) : 1;
      // A beat of stillness at each end, so the first and last states register.
      const scan = clamp01((progress - 0.12) / 0.72);
      if (Math.abs(scan - last) < 0.001) return;
      last = scan;
      section.style.setProperty('--scan', scan.toFixed(4));
      if (readRef.current) {
        readRef.current.textContent =
          scan >= 1 ? 'parsed · 100%' : `scanning · ${String(Math.round(scan * 100)).padStart(2, '0')}%`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [motion]);

  return (
    <section
      className="manifesto"
      id="manifesto"
      ref={sectionRef}
      aria-labelledby="manifesto-title"
    >
      <div className="manifesto-stage">
        <div className="wrap manifesto-inner">
          <div className="manifesto-top">
            <h2 className="manifesto-eyebrow label" id="manifesto-title">
              <span className="manifesto-eyebrow-dot" aria-hidden="true" />
              <EditableText
                value={label}
                onChange={(v) => updateField('about.manifestoLabel', v)}
                placeholder="Small label"
              />
            </h2>
            {!editMode && (
              <span className="manifesto-status" aria-hidden="true" ref={readRef}>
                scanning · 00%
              </span>
            )}
          </div>

          {editMode ? (
            <EditableText
              as="p"
              className="manifesto-data manifesto-edit"
              multiline
              value={text}
              onChange={(v) => updateField('about.manifesto', v)}
              placeholder="One statement about what you build"
            />
          ) : (
            <div className="manifesto-text">
              <p className="manifesto-ink" aria-hidden="true">
                {text}
              </p>
              <p className="manifesto-data">{text}</p>
              <div className="manifesto-scan" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Manifesto;
