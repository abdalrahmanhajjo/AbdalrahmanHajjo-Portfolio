import React from 'react';
import { FaArrowDown, FaArrowUp, FaPlus, FaTimes, FaTrash } from 'react-icons/fa';
import { usePortfolio } from '../../context/PortfolioContext';

/**
 * Owner-only controls for any list in the portfolio tree.
 *
 * Every editable list on the page is an array at some dotted path, so these
 * take the path rather than a bespoke set of callbacks. Adding CRUD to a new
 * list is then a matter of naming it, not of writing another four handlers.
 *
 * Nothing here renders for visitors — the sections mount these only inside
 * their `editMode` branches.
 */

/**
 * Move up / move down / delete, as one cluster.
 *
 * The delete confirms first. Every one of these lists holds something that
 * took real effort to write — a role's bullet points, a project's write-up —
 * and there is no browser-level undo for a React state change. Confirm plus
 * the undo toast means a mis-click costs a dialog, not an afternoon.
 */
export function ListControls({ path, index, total, label = 'item', onDelete }) {
  const { listMove, listRemove } = usePortfolio();

  const remove = () => {
    if (!window.confirm(`Delete this ${label}? You can undo this straight after.`)) return;
    if (onDelete) onDelete();
    else listRemove(path, index, `${label[0].toUpperCase()}${label.slice(1)} deleted`);
  };

  return (
    <div className="edit-row-controls">
      <button
        type="button"
        className="circ"
        onClick={() => listMove(path, index, -1)}
        disabled={index === 0}
        aria-label={`Move ${label} up`}
        title="Move up"
      >
        <FaArrowUp />
      </button>
      <button
        type="button"
        className="circ"
        onClick={() => listMove(path, index, 1)}
        disabled={index === total - 1}
        aria-label={`Move ${label} down`}
        title="Move down"
      >
        <FaArrowDown />
      </button>
      <button
        type="button"
        className="circ circ-danger"
        onClick={remove}
        aria-label={`Delete ${label}`}
        title="Delete"
      >
        <FaTrash />
      </button>
    </div>
  );
}

/** "Add another X" button. `template` is the blank record to append. */
export function AddRow({ path, template, label, onAdd }) {
  const { listAdd } = usePortfolio();
  return (
    <button
      type="button"
      className="edit-add-row"
      onClick={() => (onAdd ? onAdd() : listAdd(path, typeof template === 'function' ? template() : template))}
    >
      <FaPlus /> {label}
    </button>
  );
}

/**
 * A list of short strings edited as removable chips — tech stacks, tags,
 * certification items. The whole pattern was repeated inline in Projects and
 * nowhere else, which is why no other section had it.
 */
export function EditableChips({ path, items = [], placeholder = 'New', addLabel = 'item', render }) {
  const { listAdd, listRemove, updateField } = usePortfolio();

  return (
    <div className="card-tech edit-chips">
      {items.map((item, i) => (
        <span className="chip" key={i}>
          {render ? (
            render(item, i)
          ) : (
            <span
              className="editable-text"
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              tabIndex={0}
              onBlur={(e) => {
                const text = e.currentTarget.textContent ?? '';
                if (text !== item) updateField(`${path}.${i}`, text);
              }}
            >
              {item}
            </span>
          )}
          <button
            type="button"
            className="edit-remove-x"
            onClick={() => listRemove(path, i, `${addLabel} removed`)}
            aria-label={`Remove ${item || addLabel}`}
          >
            <FaTimes />
          </button>
        </span>
      ))}
      <button type="button" className="edit-add-row" onClick={() => listAdd(path, placeholder)}>
        <FaPlus /> {addLabel}
      </button>
    </div>
  );
}
