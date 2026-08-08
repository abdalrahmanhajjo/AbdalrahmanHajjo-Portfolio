import React, { useId, useRef, useState } from 'react';
import { FaPaperPlane, FaSpinner, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { api } from '../api/client';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RULES = {
  name: (v) => (v.trim().length < 2 ? 'Please enter your name.' : ''),
  email: (v) =>
    !v.trim()
      ? 'Please enter your email address.'
      : !EMAIL_RE.test(v.trim())
        ? 'That does not look like a valid email address — check for a typo.'
        : '',
  subject: (v) => (v.trim().length < 3 ? 'Please add a short subject.' : ''),
  body: (v) =>
    v.trim().length < 10 ? 'Please write at least a sentence so I can reply usefully.' : '',
};

const EMPTY = { name: '', email: '', subject: '', body: '', website: '' };

/**
 * Contact form.
 *
 * Validation runs on blur and on submit, never on every keystroke — being told
 * an email is invalid while still typing it is noise, not help. On a failed
 * submit, focus moves to the first bad field. Input is preserved through
 * errors; the form only clears after the server confirms.
 */
const ContactForm = () => {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [formError, setFormError] = useState('');
  const formRef = useRef(null);

  const sending = status === 'sending';

  const setField = (field) => (e) => {
    const { value } = e.target;
    setValues((v) => ({ ...v, [field]: value }));
    // Clear an existing error as soon as the field becomes valid again.
    if (errors[field] && !RULES[field]?.(value)) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    const msg = RULES[field]?.(values[field]) ?? '';
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const validateAll = () => {
    const next = {};
    Object.keys(RULES).forEach((f) => {
      const msg = RULES[f](values[f]);
      if (msg) next[f] = msg;
    });
    return next;
  };

  const focusFirstError = (errs) => {
    const first = Object.keys(RULES).find((f) => errs[f]);
    if (first) formRef.current?.querySelector(`#${CSS.escape(`${uid}-${first}`)}`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return; // guards against double submission

    const found = validateAll();
    setTouched(Object.fromEntries(Object.keys(RULES).map((f) => [f, true])));
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError('');
      focusFirstError(found);
      return;
    }

    setStatus('sending');
    setFormError('');

    try {
      await api.sendMessage(values);
      setStatus('sent');
      setValues(EMPTY);
      setTouched({});
      setErrors({});
    } catch (err) {
      setStatus('error');
      if (err.fields) {
        setErrors(err.fields);
        focusFirstError(err.fields);
        setFormError('Some fields need attention — see the messages below.');
      } else if (err.status === 429) {
        setFormError(
          'That is several messages in a short time, so sending is paused for 15 minutes. You can email me directly in the meantime.'
        );
      } else {
        setFormError(
          `Your message could not be sent (${err.message}). Nothing was lost — press Send again, or email me directly.`
        );
      }
    }
  };

  if (status === 'sent') {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <FaCheckCircle className="form-success-icon" aria-hidden="true" />
        <h3 className="form-success-title">Message sent</h3>
        <p className="prose">
          Thanks — it reached my inbox. I usually reply within a day.
        </p>
        <button type="button" className="btn btn-invert btn-ghost" onClick={() => setStatus('idle')}>
          Send another message
        </button>
      </div>
    );
  }

  const field = (name, label, { type = 'text', autoComplete, textarea = false, hint } = {}) => {
    const id = `${uid}-${name}`;
    const errId = `${id}-error`;
    const hintId = `${id}-hint`;
    const invalid = Boolean(touched[name] && errors[name]);
    const Tag = textarea ? 'textarea' : 'input';

    return (
      <div className={`field ${invalid ? 'is-invalid' : ''}`}>
        {/* Visible label, always — never a placeholder standing in for one. */}
        <label className="field-label" htmlFor={id}>
          {label} <span className="field-required">(required)</span>
        </label>
        {hint && (
          <p className="field-hint" id={hintId}>
            {hint}
          </p>
        )}
        <Tag
          id={id}
          name={name}
          className="field-input"
          type={textarea ? undefined : type}
          rows={textarea ? 6 : undefined}
          value={values[name]}
          onChange={setField(name)}
          onBlur={handleBlur(name)}
          disabled={sending}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          aria-describedby={[invalid ? errId : null, hint ? hintId : null]
            .filter(Boolean)
            .join(' ') || undefined}
        />
        {invalid && (
          <p className="field-error" id={errId}>
            <FaExclamationTriangle aria-hidden="true" />
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit} ref={formRef} noValidate>
      {formError && (
        <p className="form-banner" role="alert">
          <FaExclamationTriangle aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="field-row">
        {field('name', 'Your name', { autoComplete: 'name' })}
        {field('email', 'Your email', { type: 'email', autoComplete: 'email' })}
      </div>

      {field('subject', 'Subject', {
        hint: 'For example: “Frontend role at Acme” or “Freelance project enquiry”.',
      })}
      {field('body', 'Message', { textarea: true })}

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="field-honeypot" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={setField('website')}
        />
      </div>

      <button type="submit" className="btn btn-invert" disabled={sending}>
        {sending ? (
          <>
            <FaSpinner className="spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            <FaPaperPlane aria-hidden="true" />
            Send message
          </>
        )}
      </button>

      {/* Announced without stealing focus. */}
      <p className="sr-only" role="status" aria-live="polite">
        {sending ? 'Sending your message' : ''}
      </p>
    </form>
  );
};

export default ContactForm;
