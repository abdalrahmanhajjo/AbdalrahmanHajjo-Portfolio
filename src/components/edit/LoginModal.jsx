import React, { useState, useEffect, useRef } from 'react';
import { FaTimes, FaSpinner } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

export default function LoginModal({ open, onClose, onSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Reset the form whenever the modal is reopened.
  useEffect(() => {
    if (open) {
      setError('');
      setPassword('');
    }
  }, [open]);

  const emailRef = useRef(null);

  // Moving focus into the dialog is correct for a modal; doing it in an effect
  // rather than with autoFocus keeps it tied to the open state. Declared above
  // the early return so hook order is stable across renders.
  useEffect(() => {
    if (open) emailRef.current?.focus();
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
      onSuccess?.();
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-overlay">
      {/* A real button, so dismissing by backdrop is reachable by keyboard
          and announced, instead of a click handler on a bare div. */}
      <button
        type="button"
        className="login-backdrop"
        onMouseDown={onClose}
        tabIndex={-1}
        aria-label="Close login dialog"
      />
      <div
        className="login-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Owner login"
      >
        <button className="login-close" onClick={onClose} aria-label="Close">
          <FaTimes />
        </button>
        <h2 className="login-title">Owner Login</h2>
        <p className="login-sub">Sign in to edit this portfolio.</p>

        <form onSubmit={submit} className="login-form">
          <label className="login-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              ref={emailRef}
            />
          </label>
          <label className="login-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-submit" disabled={busy}>
            {busy ? <FaSpinner className="spin" /> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
