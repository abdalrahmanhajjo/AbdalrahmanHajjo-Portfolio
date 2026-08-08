import React from 'react';
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import EditableText from './edit/EditableText';
import ContactForm from './ContactForm';

const METHOD_ICONS = {
  Email: FaEnvelope,
  Phone: FaPhone,
  Location: FaMapMarkerAlt,
};

const Footer = () => {
  const { portfolio, updateField } = usePortfolio();

  const contact = portfolio?.contact ?? {};
  const footer = portfolio?.footer ?? {};
  const brand = portfolio?.site?.brand ?? 'Portfolio';

  const shout = contact.shout ?? "Let's talk";
  const social = portfolio?.hero?.social ?? [];
  const quickLinks = footer.quickLinks ?? [];
  const methods = contact.methods ?? [];

  const email = methods.find((m) => m.label === 'Email');
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <nav className="footer-cloud" aria-label="Sections">
          {quickLinks.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <h2 className="footer-shout display" id="contact-title">
          <EditableText
            className="gt-dark"
            value={shout}
            onChange={(v) => updateField('contact.shout', v)}
            placeholder="Call to action"
          />
        </h2>

        <EditableText
          as="p"
          className="footer-sub"
          multiline
          value={contact.subtitle ?? ''}
          onChange={(v) => updateField('contact.subtitle', v)}
          placeholder="One line about getting in touch"
        />

        {/* The real contact details, not just a mailto button. A recruiter
            should be able to see the address without clicking anything. */}
        {methods.length > 0 && (
          <ul className="footer-contact">
            {methods.map(({ label, value, href }) => {
              const Icon = METHOD_ICONS[label];
              const body = (
                <>
                  {Icon && <Icon aria-hidden="true" />}
                  <span className="footer-contact-label">{label}</span>
                  <span className="footer-contact-value">{value}</span>
                </>
              );
              return (
                <li key={label}>
                  {href ? (
                    <a className="footer-contact-item" href={href}>
                      {body}
                    </a>
                  ) : (
                    <span className="footer-contact-item">{body}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="footer-actions">
          {email && (
            <a className="btn btn-invert" href={email.href}>
              <FaEnvelope aria-hidden="true" />
              Email me
            </a>
          )}
          {/* The social list now includes an Email entry, whose href is a
              mailto: — it opens a mail client, not a tab. Announcing "opens in
              a new tab" there would simply be untrue, and the row would also
              duplicate the "Email me" button beside it. */}
          {social
            .filter(({ href }) => /^https?:/i.test(href ?? ''))
            .map(({ label, href }) => (
              <a
                key={label}
                className="btn btn-invert btn-ghost"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
        </div>

        <ContactForm />

        <div className="footer-base">
          <span>
            © {year} <strong>{brand}</strong>. All rights reserved.
          </span>
          <span>Built with React and Vite.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
