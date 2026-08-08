import React, { useRef, useEffect } from 'react';
import { useEditMode } from '../../context/EditModeContext';

/**
 * Inline-editable text. Renders a plain element for visitors; in edit mode the
 * element becomes contentEditable and commits its value on blur (the parent's
 * onChange, in turn, drives the debounced autosave in PortfolioContext).
 *
 * Props:
 *   value       current text
 *   onChange    (newText) => void, called on blur when the text changed
 *   as          tag name to render (default "span")
 *   multiline   allow Enter to insert newlines (default false → Enter blurs)
 *   placeholder shown (greyed) when value is empty, edit mode only
 */
export default function EditableText({
  value = '',
  onChange,
  as: Tag = 'span',
  multiline = false,
  placeholder = 'Empty — click to edit',
  className = '',
  ...rest
}) {
  const { editMode } = useEditMode();
  const ref = useRef(null);

  // Keep the DOM text in sync with `value` when NOT focused, so external
  // updates (e.g. reset) show without fighting the user's caret mid-edit.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value, editMode]);

  if (!editMode) {
    return (
      <Tag className={className} {...rest}>
        {value}
      </Tag>
    );
  }

  const commit = () => {
    const text = ref.current?.textContent ?? '';
    if (text !== value) onChange?.(text);
  };

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      ref.current?.blur();
    }
    // Esc cancels: restore the original value and drop focus.
    if (e.key === 'Escape') {
      e.preventDefault();
      if (ref.current) ref.current.textContent = value;
      ref.current?.blur();
    }
  };

  return (
    <Tag
      ref={ref}
      className={`editable-text ${!value ? 'is-empty' : ''} ${className}`}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      tabIndex={0}
      data-placeholder={placeholder}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {value}
    </Tag>
  );
}
