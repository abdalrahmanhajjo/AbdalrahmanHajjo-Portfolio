import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaEnvelope, FaExclamationTriangle, FaCircleNotch, FaReply, FaTimes } from 'react-icons/fa';
import { api } from '../../api/client';

/**
 * The owner's contact inbox.
 *
 * Messages sent through the form are stored rather than emailed, deliberately,
 * so a mail misconfiguration can never lose one. The consequence was that
 * nothing read them back: `GET /api/contact` existed and `api.listMessages()`
 * existed, but no component called either. Every message the site collected
 * was sitting in MongoDB, unreachable without a shell.
 *
 * Behaves as a dialog: focus moves in on open, Escape closes, the page behind
 * cannot scroll, and focus returns to the button that opened it.
 */
export default function Inbox({ open, onClose }) {
  const [state, setState] = useState({ status: 'idle', messages: [], error: null });
  const panelRef = useRef(null);
  const openerRef = useRef(null);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: null }));
    try {
      const messages = await api.listMessages();
      setState({ status: 'ready', messages: Array.isArray(messages) ? messages : [], error: null });
    } catch (err) {
      setState({ status: 'error', messages: [], error: err.message });
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    openerRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    load();
    panelRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      openerRef.current?.focus?.();
    };
  }, [open, load, onClose]);

  if (!open) return null;

  const { status, messages, error } = state;

  return (
    <div className="inbox-backdrop">
      {/* A real button rather than a click handler on the backdrop div.
          Click-outside-to-close needs a keyboard equivalent, and Escape is
          already bound above; this gives the same target a role, a name and a
          place in the tab order without pretending a <div> is a control. */}
      <button
        type="button"
        className="inbox-backdrop-close"
        onClick={onClose}
        tabIndex={-1}
        aria-label="Close messages"
      />
      <div
        className="inbox-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inbox-title"
        tabIndex={-1}
        ref={panelRef}
      >
        <header className="inbox-head">
          <h2 id="inbox-title" className="inbox-title">
            <FaEnvelope aria-hidden="true" /> Messages
            {status === 'ready' && (
              <span className="inbox-count">
                {messages.length}
                <span className="sr-only"> messages</span>
              </span>
            )}
          </h2>
          <button type="button" className="edit-btn edit-btn-ghost" onClick={onClose} aria-label="Close">
            <FaTimes />
          </button>
        </header>

        <div className="inbox-body">
          {status === 'loading' && (
            <p className="inbox-note" role="status">
              <FaCircleNotch className="spin" aria-hidden="true" /> Loading…
            </p>
          )}

          {status === 'error' && (
            <p className="inbox-note inbox-note-error" role="status">
              <FaExclamationTriangle aria-hidden="true" /> Could not load messages — {error}
              <button type="button" className="edit-btn" onClick={load}>
                Retry
              </button>
            </p>
          )}

          {status === 'ready' && messages.length === 0 && (
            <p className="inbox-note">No messages yet.</p>
          )}

          {status === 'ready' &&
            messages.map((m) => (
              <article className="inbox-item" key={m._id}>
                <header className="inbox-item-head">
                  <h3 className="inbox-subject">{m.subject}</h3>
                  {/* A stored date is only useful if it is readable at a
                      glance; <time> keeps the machine-readable one too. */}
                  <time className="inbox-date" dateTime={m.createdAt}>
                    {new Date(m.createdAt).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </time>
                </header>

                <p className="inbox-from">
                  {m.name} · <span className="inbox-email">{m.email}</span>
                </p>

                {/* Preserves the sender's line breaks — a message retyped as
                    one block is harder to read than the one they wrote. */}
                <p className="inbox-message">{m.body}</p>

                <a
                  className="card-link"
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                >
                  <FaReply aria-hidden="true" /> Reply
                  <span className="sr-only"> to {m.name}</span>
                </a>
              </article>
            ))}
        </div>
      </div>
    </div>
  );
}
