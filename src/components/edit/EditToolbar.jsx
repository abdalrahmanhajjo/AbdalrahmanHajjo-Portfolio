import React, { useEffect, useState } from 'react';
import {
  FaPen,
  FaEye,
  FaSignOutAlt,
  FaLock,
  FaSave,
  FaCheck,
  FaEnvelope,
  FaExclamationTriangle,
  FaCircleNotch,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useEditMode } from '../../context/EditModeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import LoginModal from './LoginModal';
import Inbox from './Inbox';
import UndoToast from './UndoToast';

// Tiny status pill reflecting the autosave state.
//
// `dirty` is the honest signal, not `status`. Between a keystroke and the
// debounce firing, the request has not started, so the pill used to read
// "All changes saved" over an edit that existed nowhere but this tab.
function SaveStatus({ status, dirty }) {
  if (status === 'saving')
    return (
      <span className="save-status saving">
        <FaCircleNotch className="spin" /> Saving…
      </span>
    );
  if (status === 'saved')
    return (
      <span className="save-status saved">
        <FaCheck /> Saved
      </span>
    );
  if (status === 'error')
    return (
      <span className="save-status error">
        <FaExclamationTriangle /> Save failed
      </span>
    );
  if (dirty) return <span className="save-status dirty">Unsaved changes</span>;
  return <span className="save-status idle">All changes saved</span>;
}

export default function EditToolbar() {
  const { isAuthenticated, checking, logout } = useAuth();
  const { editMode, toggleEditMode } = useEditMode();
  const { saveStatus, saveNow, offline, dirty } = usePortfolio();
  const [loginOpen, setLoginOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);

  // Autosave is debounced, so closing the tab a few hundred milliseconds after
  // typing loses the edit with no warning at all. A failed save leaves the
  // change in this tab only, which is the same problem for a different reason.
  const unsaved = dirty || saveStatus === 'error';
  useEffect(() => {
    if (!unsaved) return undefined;
    const warn = (e) => {
      e.preventDefault();
      // Browsers ignore custom text now and show their own wording; the
      // assignment is still what opts the page into the prompt at all.
      e.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  // Leaving edit mode is not itself destructive, but it hides every control
  // that could retry a failed save, so it should not happen by accident.
  const exitEditMode = () => {
    if (
      editMode &&
      unsaved &&
      !window.confirm('Some changes have not been saved yet. Leave edit mode anyway?')
    ) {
      return;
    }
    toggleEditMode();
  };

  // While the initial /me probe runs, render nothing to avoid a flash.
  if (checking) return null;

  // ── Visitor: a discreet lock button to open the owner login. ───────────────
  if (!isAuthenticated) {
    return (
      <>
        <button
          className="edit-fab edit-fab-login"
          onClick={() => setLoginOpen(true)}
          aria-label="Owner login"
          title="Owner login"
        >
          <FaLock />
        </button>
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </>
    );
  }

  // ── Owner: full edit control panel. ─────────────────────────────────────────
  return (
    <>
      <div className={`edit-toolbar ${editMode ? 'is-editing' : ''}`}>
        {offline && (
          <span className="edit-offline" title="Backend unreachable — changes won't save">
            <FaExclamationTriangle /> Offline
          </span>
        )}

        {editMode && <SaveStatus status={saveStatus} dirty={dirty} />}

        {editMode && (
          <button className="edit-btn" onClick={saveNow} title="Save all changes now">
            <FaSave /> Save
          </button>
        )}

        <button
          className="edit-btn"
          onClick={() => setInboxOpen(true)}
          title="Read contact-form messages"
        >
          <FaEnvelope /> Messages
        </button>

        <button
          className={`edit-btn edit-btn-primary ${editMode ? 'on' : ''}`}
          onClick={exitEditMode}
          title={editMode ? 'Exit edit mode' : 'Enter edit mode'}
        >
          {editMode ? <FaEye /> : <FaPen />}
          {editMode ? 'Editing — ON' : 'Edit Mode'}
        </button>

        <button className="edit-btn edit-btn-ghost" onClick={logout} title="Log out">
          <FaSignOutAlt />
        </button>
      </div>

      <UndoToast />
      <Inbox open={inboxOpen} onClose={() => setInboxOpen(false)} />
    </>
  );
}
