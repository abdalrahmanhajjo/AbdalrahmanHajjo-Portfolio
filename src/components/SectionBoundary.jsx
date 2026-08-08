import React from 'react';

/**
 * Keeps one broken section from taking the page with it.
 *
 * Every portfolio section is stored as `Mixed` in MongoDB so the inline editor
 * can reshape content without a migration. The cost of that flexibility is that
 * a bad edit, a partial save or a stale document can hand a component a string
 * where it expects an array. React has no soft failure for that: an exception
 * thrown during render unmounts the entire tree, so a malformed `stats` field
 * does not produce a wrong number — it produces a blank white page, with the
 * work, the experience and the contact form gone with it.
 *
 * This isolates the damage. A section that throws renders nothing at all for
 * visitors (an empty gap is a far better failure than no site), and the owner —
 * the only person who can fix it — gets the section name and the message.
 *
 * A class component because `componentDidCatch` has no hook equivalent.
 */
export default class SectionBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Left in production on purpose: this is the one place a content-shaped bug
    // becomes visible, and it costs nothing when nothing is wrong.
    console.error(`[section: ${this.props.name}] failed to render`, error, info);
  }

  render() {
    const { error } = this.state;
    const { name, editMode, children } = this.props;

    if (!error) return children;

    if (editMode) {
      return (
        <div className="section wrap section-error" role="alert">
          <p className="section-error-title">The “{name}” section could not be displayed.</p>
          <p className="section-error-detail">{error.message}</p>
          <p className="section-error-hint">
            This is usually content in an unexpected shape. Visitors see nothing here
            rather than a broken page; the rest of the site is unaffected.
          </p>
        </div>
      );
    }

    return null;
  }
}
