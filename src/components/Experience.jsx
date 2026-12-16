import React, { useId, useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import { AddRow, EditableChips, ListControls } from './edit/ListControls';
import { useAccordion, SectionToggle, DisclosurePanel } from './Disclosure';

/** A blank role, shaped like the ones already in the tree. */
const blankRole = () => ({
  role: 'New role',
  org: '',
  type: '',
  location: '',
  start: '',
  end: '',
  summary: '',
  highlights: [],
  tech: [],
});

/**
 * Work history as a ruled timeline.
 *
 * Every optional field (summary, highlights, tech) renders only when it holds
 * content, so a role seeded with just title/employer/dates looks deliberate
 * rather than half-filled. Nothing here is invented.
 *
 * Collapsed by default. A row shows the dates, the role, the employer and the
 * "Current" badge — the four things anyone scanning a CV is actually looking
 * for — and hides the write-up behind the title. One role opens at a time, so
 * the section stays the same height however much detail a role carries.
 *
 * Edit mode renders everything expanded with no triggers: hiding a field behind
 * a click is fine for reading and hostile for editing, because the owner has to
 * find the thing before they can fix it.
 */
const Experience = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const roles = portfolio?.experience ?? [];
  const title = portfolio?.site?.experienceTitle ?? 'Experience';
  const uid = useId();

  const collapsible = !editMode;
  const [sectionOpen, setSectionOpen] = useState(true);
  // Roles are in reverse-chronological order, so row 0 is the current one —
  // the row a visitor would have opened first anyway.
  const { isOpen, toggle } = useAccordion(0);

  // An empty section is hidden from visitors but must stay reachable for the
  // owner — otherwise deleting the last role deletes the only way to add one.
  if (roles.length === 0 && !editMode) return null;

  const panelId = `${uid}-experience-panel`;
  const showList = !collapsible || sectionOpen;

  return (
    <section className="section wrap" id="experience" aria-labelledby="experience-title">
      <h2 className="display h2" id="experience-title" data-reveal>
        {collapsible ? (
          <SectionToggle
            open={sectionOpen}
            onToggle={() => setSectionOpen((v) => !v)}
            controls={panelId}
            label={title}
            count={roles.length}
            countLabel={roles.length === 1 ? 'role' : 'roles'}
          />
        ) : (
          <EditableText
            className="gt"
            value={title}
            onChange={(v) => updateField('site.experienceTitle', v)}
            placeholder="Section title"
          />
        )}
      </h2>

      {showList && (
        /* No `data-reveal` here. Scroll-reveal exists to bring content in as
           the page moves past it; this list can also appear because someone
           clicked the heading, and a click should not be answered with a
           fade-from-nothing on a re-observed node. */
        <ol className="timeline timeline-ink" id={panelId} data-progress>
          {roles.map((item, i) => {
            const current = /^(present|current|now)$/i.test((item.end ?? '').trim());
            const hasDetail = Boolean(
              item.summary || item.highlights?.length > 0 || item.tech?.length > 0
            );
            // A role with nothing behind it must not render a control that
            // opens onto an empty box.
            const expandable = collapsible && hasDetail;
            const open = expandable ? isOpen(i) : true;
            const itemPanelId = `${uid}-role-${i}`;
            const triggerId = `${uid}-role-trigger-${i}`;

            const highlights = item.highlights ?? [];
            const tech = item.tech ?? [];

            const detail = (
              <>
                {/* In edit mode the field renders even when empty — an
                    unwritten summary has to be reachable before it can be
                    written, and `item.summary &&` made it invisible until it
                    already existed. */}
                {(item.summary || editMode) && (
                  <EditableText
                    as="p"
                    className="prose prose-mute"
                    multiline
                    value={item.summary ?? ''}
                    onChange={(v) => updateField(`experience.${i}.summary`, v)}
                    placeholder="What the role involved"
                  />
                )}

                {highlights.length > 0 && (
                  <ul className="timeline-points">
                    {highlights.map((point, pi) => (
                      <li key={pi}>
                        <EditableText
                          multiline
                          value={point}
                          onChange={(v) => updateField(`experience.${i}.highlights.${pi}`, v)}
                          placeholder="Achievement"
                        />
                        {editMode && (
                          <ListControls
                            path={`experience.${i}.highlights`}
                            index={pi}
                            total={highlights.length}
                            label="achievement"
                          />
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {editMode && (
                  <AddRow
                    path={`experience.${i}.highlights`}
                    template="New achievement"
                    label="achievement"
                  />
                )}

                {editMode ? (
                  <EditableChips path={`experience.${i}.tech`} items={tech} addLabel="tech" />
                ) : (
                  tech.length > 0 && (
                    <div className="card-tech">
                      {tech.map((t) => (
                        <span className="chip" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  )
                )}
              </>
            );

            return (
              <li
                className={`timeline-item ${current ? 'is-current' : ''} ${
                  open ? 'is-open' : ''
                }`}
                key={`${item.org}-${i}`}
              >
                {/* Start and end are two separate editable fields.
                    They used to be joined into one string bound to `start`, so
                    editing the range wrote "Aug 2025 — Oct 2025" into the start
                    field and silently destroyed the end date. */}
                <p className="timeline-when">
                  <EditableText
                    as="span"
                    value={item.start ?? ''}
                    onChange={(v) => updateField(`experience.${i}.start`, v)}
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
                    onChange={(v) => updateField(`experience.${i}.end`, v)}
                    placeholder="End"
                  />
                </p>

                <div className="timeline-what">
                  <h3 className="timeline-role">
                    {expandable ? (
                      <button
                        type="button"
                        id={triggerId}
                        className="disclosure-trigger timeline-trigger"
                        aria-expanded={open}
                        aria-controls={itemPanelId}
                        onClick={(e) => toggle(i, e.currentTarget)}
                      >
                        <span className="timeline-trigger-text">
                          {item.role}
                          {/* The role a visitor most wants to spot is the one
                              held now. The badge carries its own text, so the
                              state does not depend on noticing a date at the
                              far left of the row. */}
                          {current && (
                            <>
                              <span className="sr-only"> — </span>
                              <span className="timeline-badge">Current</span>
                            </>
                          )}
                        </span>
                        <FaChevronDown className="disclosure-chevron" aria-hidden="true" />
                      </button>
                    ) : (
                      <>
                        <EditableText
                          as="span"
                          value={item.role}
                          onChange={(v) => updateField(`experience.${i}.role`, v)}
                          placeholder="Role title"
                        />
                        {current && (
                          <>
                            <span className="sr-only"> — </span>
                            <span className="timeline-badge">Current</span>
                          </>
                        )}
                      </>
                    )}
                  </h3>

                  {/* Employer stays on the collapsed row: "Senior Engineer" is
                      only half a line of a CV without it. */}
                  <p className="timeline-org">
                    <EditableText
                      value={item.org}
                      onChange={(v) => updateField(`experience.${i}.org`, v)}
                      placeholder="Organisation"
                    />
                    {/* `type` and `location` rendered but could not be edited:
                        they were joined into one read-only string, so changing
                        "Internship · Lebanon" meant editing the seed file.
                        They are two fields, so they get two inputs. */}
                    {editMode ? (
                      <span className="timeline-org-meta edit-inline-pair">
                        <EditableText
                          value={item.type ?? ''}
                          onChange={(v) => updateField(`experience.${i}.type`, v)}
                          placeholder="Type"
                        />
                        <span aria-hidden="true"> · </span>
                        <EditableText
                          value={item.location ?? ''}
                          onChange={(v) => updateField(`experience.${i}.location`, v)}
                          placeholder="Location"
                        />
                      </span>
                    ) : (
                      (item.type || item.location) && (
                        <span className="timeline-org-meta">
                          {[item.type, item.location].filter(Boolean).join(' · ')}
                        </span>
                      )
                    )}
                  </p>

                  {editMode && (
                    <ListControls
                      path="experience"
                      index={i}
                      total={roles.length}
                      label="role"
                    />
                  )}

                  {expandable ? (
                    <DisclosurePanel
                      open={open}
                      id={itemPanelId}
                      labelledBy={triggerId}
                      className="timeline-detail"
                    >
                      {detail}
                    </DisclosurePanel>
                  ) : (
                    detail
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {editMode && (
        <div className="edit-add-block">
          <AddRow path="experience" template={blankRole} label="Add role" />
        </div>
      )}
    </section>
  );
};

export default Experience;
