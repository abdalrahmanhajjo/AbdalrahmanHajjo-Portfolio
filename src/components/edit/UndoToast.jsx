import React from 'react';
import { FaTimes, FaUndo } from 'react-icons/fa';
import { usePortfolio } from '../../context/PortfolioContext';

/**
 * The recovery half of "confirm then delete".
 *
 * A confirm dialog alone only protects against the click you did not mean to
 * make. It does nothing about the one you meant at the time and regret ten
 * seconds later, which is the more common way to lose a paragraph — and there
 * is no browser-level undo for a React state change, so without this the only
 * route back is retyping it.
 *
 * `role="status"` rather than `alert`: the deletion already happened and the
 * offer expires on its own, so it does not warrant interrupting whatever the
 * owner is reading.
 */
export default function UndoToast() {
  const { undoPrompt, undo, clearUndo } = usePortfolio();
  if (!undoPrompt) return null;

  return (
    // Keyed on the prompt id so a second deletion restarts the entrance
    // animation instead of silently swapping the label of a toast already
    // sitting there.
    <div className="undo-toast" role="status" aria-live="polite" key={undoPrompt.id}>
      <span className="undo-toast-label">{undoPrompt.label}</span>
      <button type="button" className="edit-btn edit-btn-primary" onClick={undo}>
        <FaUndo aria-hidden="true" /> Undo
      </button>
      <button
        type="button"
        className="edit-btn edit-btn-ghost"
        onClick={clearUndo}
        aria-label="Dismiss"
        title="Dismiss"
      >
        <FaTimes aria-hidden="true" />
      </button>
    </div>
  );
}
