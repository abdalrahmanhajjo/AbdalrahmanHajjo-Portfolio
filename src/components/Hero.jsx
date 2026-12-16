import React from 'react';
import { FaArrowDown, FaArrowRight, FaDownload, FaGithub, FaLinkedinIn, FaEnvelope } from 'react-icons/fa';
import { m } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import EditableImage from './edit/EditableImage';
import { EditableChips } from './edit/ListControls';
import PortraitScan from './PortraitScan';

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 34 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] },
});

const Hero = ({ motion = false }) => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const hero = portfolio?.hero ?? {};
  const profile = portfolio?.profile ?? {};

  // The h1 is the person's name. It used to read "Explore my portfolio", which
  // told neither a recruiter nor a search engine who this page is about.
  const name = profile.name ?? portfolio?.site?.brand ?? 'Portfolio';
  const [firstName, ...restName] = name.split(' ');
  const lastName = restName.join(' ');

  const role = profile.role ?? 'AI Full-Stack Engineer';
  const tagline = profile.tagline ?? hero.subtitle ?? '';
  const image = hero.image ?? 'images/me-cutout.webp';

  // The curated headline stack. Falls back to the leading skills of the first
  // two groups if `profile.stack` is not set, so the block degrades to real
  // technology names — never to category labels, which is what it used to show.
  const tags =
    profile.stack?.filter(Boolean) ??
    (portfolio?.skills ?? [])
      .slice(0, 2)
      .flatMap((group) => (group.skills ?? []).slice(0, 4).map((s) => s.name))
      .filter(Boolean);

  return (
    <section className="hero wrap" id="home" aria-labelledby="hero-title">
      <m.p className="hero-role label" {...rise()}>
        <EditableText
          value={role}
          onChange={(v) => updateField('profile.role', v)}
          placeholder="Your role"
        />
      </m.p>

      <m.h1 className="hero-title display h-mega" id="hero-title" {...rise(0.05)}>
        <EditableText
          as="span"
          className="gt"
          value={firstName}
          onChange={(v) => updateField('profile.name', `${v} ${lastName}`.trim())}
          placeholder="First name"
        />
        {lastName && (
          <>
            {/* The two halves are separate flex items on their own lines, so
                there was no whitespace between them in the text layer: the
                page's only h1 read "AbdalrahmanHajjo" to a screen reader, to
                a search engine, and to anyone who copied it. This space is
                absolutely positioned, so it restores the word break without
                becoming a third flex item. */}
            <span className="sr-only"> </span>
            <EditableText
              as="span"
              className="gt"
              value={lastName}
              onChange={(v) => updateField('profile.name', `${firstName} ${v}`.trim())}
              placeholder="Last name"
            />
          </>
        )}
      </m.h1>

      <div className="hero-band">
        <m.div className="hero-col-left" {...rise(0.16)}>
          {/* Availability and location: the two facts a recruiter checks first. */}
          <ul className="hero-facts">
            {profile.availability && (
              <li className="hero-fact">
                <span className="hero-fact-dot" aria-hidden="true" />
                <EditableText
                  value={profile.availability}
                  onChange={(v) => updateField('profile.availability', v)}
                  placeholder="Availability"
                />
              </li>
            )}
            {profile.location && (
              <li className="hero-fact">
                <EditableText
                  value={
                    profile.remote ? `${profile.location} · ${profile.remote}` : profile.location
                  }
                  onChange={(v) => updateField('profile.location', v)}
                  placeholder="Location"
                />
              </li>
            )}
          </ul>

          <div className="hero-cta">
            <a href="#work" className="btn">
              View my work
              <FaArrowRight aria-hidden="true" />
            </a>
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaDownload aria-hidden="true" />
                Resume
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>

          <ul className="hero-links">
            {profile.github && (
              <li>
                <a className="hero-link" href={profile.github} target="_blank" rel="noopener noreferrer">
                  <FaGithub aria-hidden="true" /> GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            )}
            {profile.linkedin && (
              <li>
                <a className="hero-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <FaLinkedinIn aria-hidden="true" /> LinkedIn
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            )}
            {profile.email && (
              <li>
                <a className="hero-link" href={`mailto:${profile.email}`}>
                  <FaEnvelope aria-hidden="true" /> {profile.email}
                </a>
              </li>
            )}
          </ul>

          <a href="#about" className="circ circ-lg hero-scroll" aria-label="Scroll to about">
            <FaArrowDown aria-hidden="true" />
          </a>
        </m.div>

        <m.figure
          className="hero-figure"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Visitors get the ink-to-photo portrait; the owner gets the plain
              image with its upload button, and reduced motion gets the photo. */}
          {motion && !editMode ? (
            <PortraitScan src={image} alt={`Portrait of ${name}`} />
          ) : (
            <EditableImage
              src={image}
              alt={`Portrait of ${name}`}
              onChange={(v) => updateField('hero.image', v)}
              fetchPriority="high"
              decoding="async"
            />
          )}
        </m.figure>

        <m.div className="hero-col-right" {...rise(0.24)}>
          <EditableText
            as="p"
            className="lede hero-lede"
            multiline
            value={tagline}
            onChange={(v) => updateField('profile.tagline', v)}
            placeholder="What you build, in one sentence"
          />

          {/* In edit mode the block renders even when empty, and writes to
              `profile.stack` explicitly. The displayed list falls back to the
              leading skills of the first two groups, so an owner who edited
              those derived tags would have been editing nothing — the value
              is recomputed from the skills section on the next render. */}
          {editMode ? (
            <div className="hero-tags-wrap">
              <h2 className="hero-tags-title label label-mute">Core stack</h2>
              <EditableChips
                path="profile.stack"
                items={profile.stack ?? tags}
                addLabel="tag"
                placeholder="New tag"
              />
            </div>
          ) : (
            tags.length > 0 && (
              <div className="hero-tags-wrap">
                <h2 className="hero-tags-title label label-mute">Core stack</h2>
                <ul className="hero-tags">
                  {tags.map((tag) => (
                    <li key={tag} className="hero-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </m.div>
      </div>
    </section>
  );
};

export default Hero;
