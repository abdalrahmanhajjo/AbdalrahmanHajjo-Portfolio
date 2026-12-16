import React, { useEffect, useId, useRef, useState } from 'react';

/**
 * Education, read like a transcript.
 *
 * Two pieces sit beside the degree:
 *
 * - A grade ruler. The CGPA is read straight out of the summary sentence
 *   ("… a CGPA of 3.65 / 4.0"), so there is no second copy of the number to
 *   drift out of date. A ruler from 0 to the scale's maximum, with the ink
 *   filling to the grade and the figure counting up beside it.
 * - A seal. Typographic only — the degree, the school and the year set around
 *   a circle — pressed onto the page as it scrolls in. It is not the
 *   university's emblem and does not pretend to be.
 *
 * Without a readable grade the ruler is left out; without a year the seal
 * still shows the degree. Decorative throughout: the sentence above already
 * says all of this in words, so both are hidden from assistive tech.
 */

const GRADE = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/;

const Transcript = ({ item, motion }) => {
  const ringId = `seal-${useId().replace(/:/g, '')}`;
  const ref = useRef(null);
  const [seen, setSeen] = useState(!motion);
  const [shown, setShown] = useState(motion ? 0 : null);

  const match = GRADE.exec(String(item?.summary ?? ''));
  const grade = match ? Number(match[1]) : null;
  const scale = match ? Number(match[2]) : null;
  const valid = grade !== null && scale > 0 && grade <= scale;
  const year = /\b(19|20)\d{2}\b/.exec(String(item?.end ?? ''))?.[0];

  useEffect(() => {
    if (!motion) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== 'function') {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  // Count the grade up alongside the ink.
  useEffect(() => {
    if (!seen || !valid || !motion) return undefined;
    let frame;
    let t0;
    const tick = (now) => {
      if (t0 === undefined) t0 = now;
      const t = Math.min(1, (now - t0) / 1300);
      setShown(grade * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, valid, grade, motion]);

  if (!item) return null;

  const ticks = valid ? Math.round(scale * 2) : 0; // every half point
  const sealText = [item.degree, item.org, year].filter(Boolean).join(' · ').toUpperCase();

  return (
    <div className={`transcript${seen ? ' is-seen' : ''}`} ref={ref} aria-hidden="true">
      {valid && (
        <div className="grade" style={{ '--fill': grade / scale }}>
          <div className="grade-head">
            <span className="grade-label">CGPA</span>
            <span className="grade-value">
              {(shown ?? grade).toFixed(2)}
              <span className="grade-of"> / {scale.toFixed(1)}</span>
            </span>
          </div>
          <div className="grade-ruler">
            <span className="grade-ink" />
            {Array.from({ length: ticks + 1 }, (_, i) => (
              <span
                key={i}
                className={`grade-tick${i % 2 === 0 ? ' is-major' : ''}`}
                style={{ left: `${(i / ticks) * 100}%` }}
              >
                {i % 2 === 0 && <span className="grade-tick-n">{i / 2}</span>}
              </span>
            ))}
            <span className="grade-mark" />
          </div>
        </div>
      )}

      <svg className="seal" viewBox="0 0 200 200" focusable="false">
        <defs>
          <path id={ringId} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="94" className="seal-edge" />
        <circle cx="100" cy="100" r="56" className="seal-inner" />
        <text className="seal-ring-text">
          <textPath href={`#${ringId}`} startOffset="0" textLength="460">
            {`${sealText} · `}
          </textPath>
        </text>
        <text x="100" y="96" className="seal-year">
          {year ?? '—'}
        </text>
        <text x="100" y="118" className="seal-sub">
          GRADUATED
        </text>
      </svg>
    </div>
  );
};

export default Transcript;
