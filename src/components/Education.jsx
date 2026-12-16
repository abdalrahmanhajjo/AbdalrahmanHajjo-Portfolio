import Transcript from './Transcript';
import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import { AddRow, EditableChips, ListControls } from './edit/ListControls';

/** A blank entry, shaped like the ones already in the tree. */
const blankEntry = () => ({
  degree: 'New qualification',
  org: '',
  location: '',
  start: '',
  end: '',
  summary: '',
  coursework: [],
});

// Study history, reusing the Experience timeline so the two sections read as
// one continuous history rather than two unrelated designs.
//
// Owner tooling matches Experience: add, reorder and delete entries, plus the
// coursework chips, which previously rendered but could not be changed.
const Education = ({ motion = false }) => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const entries = portfolio?.education ?? [];
  const title = portfolio?.site?.educationTitle ?? 'Education';

  // Hidden from visitors when empty, but the owner needs a way back in.
  if (entries.length === 0 && !editMode) return null;

  return (
    <section className="section wrap" id="education" aria-labelledby="education-title">
      <h2 className="display h2" id="education-title" data-reveal>
        <EditableText
          className="gt"
          value={title}
          onChange={(v) => updateField('site.educationTitle', v)}
          placeholder="Section title"
        />
      </h2>

      <ol className="timeline" data-reveal>
        {entries.map((item, i) => {
          const coursework = item.coursework ?? [];
          return (
            <li className="timeline-item" key={`${item.org}-${i}`}>
              {/* Two fields, not one joined string — see the note in
                  Experience.jsx; the joined version overwrote the end date. */}
              <p className="timeline-when">
                <EditableText
                  as="span"
                  value={item.start ?? ''}
                  onChange={(v) => updateField(`education.${i}.start`, v)}
                  placeholder="Start"
                />
                {(item.start || item.end) && (
                  <span className="timeline-dash" aria-hidden="true">
                    {' — '}
                  </span>
                )}
                <span className="sr-only"> to </span>
                <EditableText
                  as="span"
                  value={item.end ?? ''}
                  onChange={(v) => updateField(`education.${i}.end`, v)}
                  placeholder="End"
                />
              </p>

              <div className="timeline-what">
                <EditableText
                  as="h3"
                  className="timeline-role"
                  value={item.degree}
                  onChange={(v) => updateField(`education.${i}.degree`, v)}
                  placeholder="Degree"
                />

                <p className="timeline-org">
                  <EditableText
                    value={item.org}
                    onChange={(v) => updateField(`education.${i}.org`, v)}
                    placeholder="Institution"
                  />
                  {/* Location was read-only, so a typo in it meant re-seeding. */}
                  {editMode ? (
                    <EditableText
                      className="timeline-org-meta"
                      value={item.location ?? ''}
                      onChange={(v) => updateField(`education.${i}.location`, v)}
                      placeholder="Location"
                    />
                  ) : (
                    item.location && (
                      <span className="timeline-org-meta">{item.location}</span>
                    )
                  )}
                </p>

                {/* Empty fields stay rendered in edit mode: an unwritten
                    summary has to be reachable before it can be written. */}
                {(item.summary || editMode) && (
                  <EditableText
                    as="p"
                    className="prose prose-mute"
                    multiline
                    value={item.summary ?? ''}
                    onChange={(v) => updateField(`education.${i}.summary`, v)}
                    placeholder="Focus or thesis"
                  />
                )}

                {!editMode && <Transcript item={item} motion={motion} />}

                {editMode ? (
                  <EditableChips
                    path={`education.${i}.coursework`}
                    items={coursework}
                    addLabel="course"
                    placeholder="New course"
                  />
                ) : (
                  coursework.length > 0 && (
                    <div className="card-tech">
                      {coursework.map((c, ci) => (
                        <span className="chip" key={c} style={{ '--ci': ci }}>
                          {c}
                        </span>
                      ))}
                    </div>
                  )
                )}

                {editMode && (
                  <ListControls
                    path="education"
                    index={i}
                    total={entries.length}
                    label="entry"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {editMode && (
        <div className="edit-add-block">
          <AddRow path="education" template={blankEntry} label="Add education entry" />
        </div>
      )}
    </section>
  );
};

export default Education;
