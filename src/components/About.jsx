import React from 'react';
import { FaDownload } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import { AddRow, ListControls } from './edit/ListControls';
import Stats from './Stats';

const About = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const about = portfolio?.about ?? {};
  const paragraphs = about.paragraphs ?? [];
  const title = about.title ?? 'About';
  const cvLabel = about.cvLabel ?? 'Download CV';

  return (
    <section className="section wrap" id="about" aria-labelledby="about-title">
      <div className="about-head" data-reveal>
        <h2 className="about-title display h2" id="about-title">
          <EditableText
            as="span"
            className="gt-in"
            value={title}
            onChange={(v) => updateField('about.title', v)}
            placeholder="Section title"
          />
        </h2>

        <div className="about-copy">
          {paragraphs.map((text, i) => (
            // Paragraphs are positional and may be reworded freely, so the
            // index is the only stable identity available here.
            <div className="about-para" key={i}>
              <EditableText
                as="p"
                className={i === 0 ? 'lede' : 'prose prose-mute'}
                multiline
                value={text}
                onChange={(v) => updateField(`about.paragraphs.${i}`, v)}
                placeholder="Paragraph"
              />
              {editMode && (
                <ListControls
                  path="about.paragraphs"
                  index={i}
                  total={paragraphs.length}
                  label="paragraph"
                />
              )}
            </div>
          ))}

          {editMode && (
            <AddRow path="about.paragraphs" template="New paragraph" label="Add paragraph" />
          )}

          {/* The CV used to be a bare arrow icon tucked into the heading, with
              its only label in a title attribute. For a portfolio the CV is a
              primary action, so it gets a real, visible button. */}
          {editMode ? (
            /* The link and its label were both unreachable — the button only
               rendered when `cvLink` was already set, so an owner who had
               never set one had nothing to click to set it. */
            <div className="edit-fields">
              <div className="edit-field">
                <span>CV URL</span>
                <EditableText
                  value={about.cvLink ?? ''}
                  onChange={(v) => updateField('about.cvLink', v)}
                  placeholder="https://…"
                />
              </div>
              <div className="edit-field">
                <span>Label</span>
                <EditableText
                  value={cvLabel}
                  onChange={(v) => updateField('about.cvLabel', v)}
                  placeholder="Download CV"
                />
              </div>
            </div>
          ) : (
            about.cvLink && (
              <a
                className="btn btn-secondary about-cv"
                href={about.cvLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaDownload aria-hidden="true" />
                {cvLabel}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )
          )}
        </div>
      </div>

      <Stats />
    </section>
  );
};

export default About;
