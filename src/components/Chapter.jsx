import React from 'react';

/**
 * One sheet of the chapter deck (see hooks/useChapterDeck).
 *
 * Renders a zero-height marker followed by the sheet. The marker is never
 * sticky, so it always knows where the sheet really starts on the page; that is
 * what anchor links and the nav scrollspy measure against.
 *
 * Every sheet after the first carries a divider tab on its top edge — the
 * numbered tabs you find in a ledger binder. They are decorative (the section
 * headings already say where you are), so they are hidden from assistive tech.
 */
const Chapter = ({ id, index, label, children }) => (
  <>
    <span className="chapter-mark" data-mark={id} aria-hidden="true" />
    <div className="chapter" data-chapter={id} style={{ '--i': index, '--tab': (index + 2) % 3 }}>
      {index > 0 && (
        <span className="chapter-tab" aria-hidden="true">
          <span className="chapter-tab-num">{String(index).padStart(2, '0')}</span>
          {label}
        </span>
      )}
      <div className="chapter-body">
        {children}
        <span className="chapter-shade" aria-hidden="true" />
      </div>
    </div>
  </>
);

export default Chapter;
