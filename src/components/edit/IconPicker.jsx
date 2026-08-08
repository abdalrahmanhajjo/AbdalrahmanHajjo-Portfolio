import React, { useState, useRef, useEffect } from 'react';
import iconMap, { ICON_NAMES } from '../../data/publicIcons';
import { useEditMode } from '../../context/EditModeContext';

/**
 * Inline icon chooser. Renders the current icon for visitors; in edit mode it
 * becomes a button that opens a searchable popover of the available icons.
 *
 * ## Why this reads from publicIcons, not iconMap
 *
 * Every public section resolves its icons through `data/publicIcons` — the
 * curated subset the site actually ships. This picker used to offer the full
 * ~100-icon catalog in `data/iconMap`, which meant more than half its choices
 * resolved to `undefined` on the public page: the owner would pick an icon,
 * see it in the picker, and get a blank space for visitors. A chooser must
 * only offer what the thing being chosen for can render.
 *
 * It is also the cheaper of the two. `react-icons/fa` is a single 1.4 MB
 * module, so the union of icons imported anywhere in the graph ends up in one
 * chunk that the entry depends on — no amount of lazy-loading splits it.
 * Sourcing the grid from the icons visitors already download costs nothing;
 * sourcing it from `iconMap` added ~18 kB gzipped to every first visit for a
 * control only the owner will ever open.
 *
 * Props:
 *   value      icon name key (e.g. "FaGithub")
 *   onChange   (name) => void
 *   className  applied to the rendered <Icon/>
 *   fallback   icon name to show when value is unknown (default "FaLink")
 */
export default function IconPicker({ value, onChange, className = '', fallback = 'FaLink' }) {
  const { editMode } = useEditMode();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  // Focus the filter when the popover opens — same intent as autoFocus,
  // but scoped to the open state instead of firing on mount.
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);
  const ref = useRef(null);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const Icon = iconMap[value] || iconMap[fallback];

  if (!editMode) return Icon ? <Icon className={className} /> : null;

  const q = query.trim().toLowerCase();
  const names = q ? ICON_NAMES.filter((n) => n.toLowerCase().includes(q)) : ICON_NAMES;

  const choose = (e, name) => {
    e.preventDefault();
    e.stopPropagation();
    onChange?.(name);
    setOpen(false);
    setQuery('');
  };

  return (
    <span className="icon-picker" ref={ref}>
      <button
        type="button"
        className="icon-picker-trigger"
        title="Change icon"
        aria-label="Change icon"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        {Icon && <Icon className={className} />}
      </button>

      {open && (
        // role="presentation": this wrapper only stops the outside-click
        // handler from firing; it is not itself interactive.
        <div
          className="icon-picker-pop"
          role="presentation"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <input
            className="icon-picker-search"
            placeholder="Search icons…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            ref={searchRef}
          />
          <div className="icon-picker-grid">
            {names.map((name) => {
              const I = iconMap[name];
              return (
                <button
                  key={name}
                  type="button"
                  className={`icon-picker-opt ${name === value ? 'sel' : ''}`}
                  title={name}
                  onClick={(e) => choose(e, name)}
                >
                  <I />
                </button>
              );
            })}
            {names.length === 0 && <span className="icon-picker-empty">No matches</span>}
          </div>
        </div>
      )}
    </span>
  );
}
