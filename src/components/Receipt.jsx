import React, { useEffect, useRef } from 'react';

/**
 * A stat's receipt — what was counted to make the number, printed like a till
 * slip. Opened from a stat cell; one at a time.
 *
 * The region is always in the DOM so the cells' aria-controls always points at
 * something. When a receipt opens, focus moves to its close button so keyboard
 * users land on what just appeared; closing hands focus back to the cell.
 */
const pad = (n) => String(n).padStart(2, '0');

const Receipt = ({ id, stat, index, total, receipt, animate, onClose }) => {
  const closeRef = useRef(null);
  const lastIndex = useRef(null);

  useEffect(() => {
    if (stat) {
      closeRef.current?.focus({ preventScroll: true });
      lastIndex.current = index;
    } else if (lastIndex.current !== null) {
      // Return focus to the cell that opened it.
      const cells = document.querySelectorAll('.stats .stat-hit');
      cells[lastIndex.current]?.focus({ preventScroll: true });
      lastIndex.current = null;
    }
  }, [stat, index]);

  const lines = receipt?.lines ?? [];
  const suffix = stat?.suffix ?? '';

  return (
    <div
      id={id}
      className={`receipt-slot${stat ? ' is-open' : ''}`}
      role="region"
      aria-label={stat ? `Receipt: ${stat.label}` : 'Stat receipt'}
    >
      {stat && (
        <div
          className={`receipt${animate ? ' is-printing' : ''}`}
          key={index}
          style={{ '--lines': lines.length }}
        >
          <div className="receipt-head">
            <span>Receipt</span>
            <span>#{pad((index ?? 0) + 1)}</span>
          </div>
          <p className="receipt-title">{stat.label}</p>

          {lines.length > 0 && (
            <ol className="receipt-lines">
              {lines.map((line, i) => (
                <li key={`${line.label}-${i}`} style={{ '--i': i }}>
                  <span className="receipt-n">{pad(i + 1)}</span>
                  <span className="receipt-label">{line.label}</span>
                  <span className="receipt-dots" aria-hidden="true" />
                  <span className="receipt-meta">{line.meta}</span>
                </li>
              ))}
            </ol>
          )}

          <div className="receipt-total">
            <span>Total</span>
            <span className="receipt-dots" aria-hidden="true" />
            <strong>
              {total}
              {suffix}
              {receipt?.unit}
            </strong>
          </div>

          <p className="receipt-note">{receipt?.note}</p>

          <button type="button" className="receipt-close" ref={closeRef} onClick={onClose}>
            Close receipt
          </button>
        </div>
      )}
    </div>
  );
};

export default Receipt;
