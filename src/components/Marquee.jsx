import React, { useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

// How many items the ticker carries. The skills data now holds ~60 entries;
// looping all of them makes a track so long the motion reads as a page glitch
// rather than a ticker, and doubles ~120 text nodes into the DOM for pure
// decoration. A short, recognisable loop does the job.
const MAX_ITEMS = 18;

/**
 * Decorative technology ticker.
 *
 * The track holds two identical groups and slides exactly -50%, so the loop is
 * seamless.
 *
 * It is hidden from assistive technology in full. It carries no information
 * that is not already in the Skills section in a structured, readable form,
 * and a flat run of 60 comma-separated names is noise to a screen-reader user,
 * not a summary. Decorative content should be silent — WCAG 1.1.1.
 */
const Marquee = () => {
  const { portfolio } = usePortfolio();

  const items = useMemo(() => {
    const groups = portfolio?.skills ?? [];
    // Take from the top of each group in turn rather than exhausting group one
    // first, so the visible loop spans the whole stack instead of showing
    // eight flavours of front-end and nothing else.
    const perGroup = groups.map((group) => (group.skills ?? []).map((s) => s.name));
    const interleaved = [];
    const deepest = Math.max(0, ...perGroup.map((g) => g.length));
    for (let row = 0; row < deepest; row += 1) {
      perGroup.forEach((group) => {
        if (group[row]) interleaved.push(group[row]);
      });
    }
    return [...new Set(interleaved)].slice(0, MAX_ITEMS);
  }, [portfolio]);

  if (items.length === 0) return null;

  const group = (
    <div className="ticker-group">
      {items.map((name) => (
        <span className="ticker-item" key={name}>
          {name}
        </span>
      ))}
    </div>
  );

  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {group}
        {group}
      </div>
    </div>
  );
};

export default Marquee;
