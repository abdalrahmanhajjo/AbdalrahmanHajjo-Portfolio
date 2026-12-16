import Tally from './Tally';
import React, { useId, useMemo, useRef, useState } from 'react';
import { FaChevronDown, FaSearch, FaTimes } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import { AddRow, ListControls } from './edit/ListControls';

import IconPicker from './edit/IconPicker';
import iconMap from '../data/publicIcons';
import { useAccordion, SectionToggle } from './Disclosure';

const blankGroup = () => ({
  title: 'New category',
  description: '',
  categoryIcon: 'FaLink',
  skills: [],
});

const blankSkill = () => ({ name: 'New skill', evidence: '', icon: 'FaLink' });

/**
 * Skills, grouped the way a technical reviewer reads a stack.
 *
 * Deliberately no proficiency bars: a self-assigned "React 95%" carries no
 * information a reviewer can act on. Each skill instead names the project or
 * role on this page that demonstrates it, which is checkable.
 *
 * One presentation at every width: an accordion of categories, closed on load,
 * one open at a time.
 *
 * This replaced two presentations of the same data — a side-by-side reference
 * grid on wide screens and a scrolling tab strip on phones. The grid put
 * fifty-odd rows of small print on screen at once, which is the complaint that
 * prompted this: a wall of text nobody reads. The tab strip already *was* a
 * one-at-a-time disclosure, so collapsing the groups everywhere gives the same
 * behaviour at every width with one set of markup and one mental model, and
 * loses nothing — the category counts still sit on the closed rows, so "how
 * much backend is there" is answerable without opening anything.
 *
 * Finding, not just browsing. Categories answer "what do they do?" but the
 * question a reviewer actually arrives with is "do they know X?", and
 * fifty-four skills across eight groups is too many to answer by eye. The
 * search field matches skill names *and* their evidence, so "boardly" returns
 * everything built on that project, not just a skill that happens to be called
 * it. A search opens every group that matched — hiding results behind a closed
 * row would contradict the count the field just announced.
 *
 * Edit mode renders the plain grid, expanded, with no search or triggers.
 * Filtering a list you are editing hides the thing you are looking for, and the
 * index a field writes to must be the index in the real data, not in a filtered
 * view.
 */

/** Splits a label so the matched run can be marked, without touching the rest. */
function highlight(text, needle) {
  if (!needle) return text;
  const at = text.toLowerCase().indexOf(needle);
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="skill-mark">{text.slice(at, at + needle.length)}</mark>
      {text.slice(at + needle.length)}
    </>
  );
}

/**
 * One skill row — identical in every presentation.
 *
 * In edit mode all three of its fields are writable. Only `name` was before:
 * the icon and the evidence line rendered from the seed data with no way to
 * change either, so a skill added by hand could never get a project named
 * beside it — which is the one thing this section promises.
 */
const SkillRow = ({ skill, needle, editable, updateField, total }) => {
  const Icon = iconMap[skill.icon];
  const base = `skills.${skill._gi}.skills.${skill._si}`;

  if (editable) {
    return (
      <li className="skill-row skill-row-edit">
        <span className="skill-name">
          <IconPicker
            className="skill-icon"
            value={skill.icon}
            onChange={(v) => updateField(`${base}.icon`, v)}
          />
          <EditableText
            value={skill.name}
            onChange={(v) => updateField(`${base}.name`, v)}
            placeholder="Skill"
          />
        </span>

        <EditableText
          className="skill-evidence"
          value={skill.evidence ?? ''}
          onChange={(v) => updateField(`${base}.evidence`, v)}
          placeholder="Where it was used"
        />

        <ListControls
          path={`skills.${skill._gi}.skills`}
          index={skill._si}
          total={total}
          label="skill"
        />
      </li>
    );
  }

  return (
    <li className="skill-row">
      <span className="skill-name">
        {Icon && <Icon className="skill-icon" aria-hidden="true" />}
        <span>{highlight(skill.name ?? '', needle)}</span>
      </span>

      {/* Only rendered when the skill actually has something behind it —
          never a fabricated reference. */}
      {skill.evidence && (
        <span className="skill-evidence">
          <span className="sr-only">Used in: </span>
          {highlight(skill.evidence, needle)}
        </span>
      )}
    </li>
  );
};

const Skills = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  // `?? []` would be a fresh array on every render and invalidate every memo
  // below it, which is the difference between filtering 54 rows once per
  // keystroke and re-deriving the whole section on every render.
  const groups = useMemo(() => portfolio?.skills ?? [], [portfolio]);
  const uid = useId();

  const collapsible = !editMode;
  const [sectionOpen, setSectionOpen] = useState(true);
  // Group 0 open on load, so the section shows what a category contains
  // rather than only that categories exist.
  const { isOpen, toggle } = useAccordion(0);

  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  const title = portfolio?.site?.skillsTitle ?? 'Technical skills';
  const subtitle =
    portfolio?.site?.skillsSubtitle ??
    'Each skill below is used in a project on this page — the project name is listed beside it.';

  const needle = query.trim().toLowerCase();
  const searching = needle.length > 0;

  // Carry the real indices through every transform, so an edit always writes to
  // the right entry no matter how the view is filtered or reordered.
  const indexed = useMemo(
    () =>
      groups.map((group, gi) => ({
        ...group,
        _gi: gi,
        skills: (group.skills ?? []).map((skill, si) => ({ ...skill, _gi: gi, _si: si })),
      })),
    [groups]
  );

  // Search matches the skill name *and* its evidence: "boardly" should return
  // everything used on that project, which is a question worth being able to ask.
  const filtered = useMemo(() => {
    if (!searching) return indexed;
    return indexed
      .map((group) => ({
        ...group,
        skills: group.skills.filter(
          (s) =>
            s.name?.toLowerCase().includes(needle) ||
            s.evidence?.toLowerCase().includes(needle)
        ),
      }))
      .filter((group) => group.skills.length > 0);
  }, [indexed, needle, searching]);

  const total = indexed.reduce((n, g) => n + g.skills.length, 0);
  const matchCount = filtered.reduce((n, g) => n + g.skills.length, 0);

  // Hidden from visitors when empty, but the owner needs a way back in —
  // otherwise deleting the last category deletes the "add category" button.
  if (groups.length === 0 && !editMode) return null;

  const panelId = `${uid}-skills-panel`;
  const showBody = !collapsible || sectionOpen;

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  const skillList = (group) => (
    <>
      <ul className="skill-list">
        {group.skills.map((skill) => (
          <SkillRow
            key={`${skill._gi}-${skill._si}`}
            skill={skill}
            needle={needle}
            editable={editMode}
            updateField={updateField}
            total={group.skills.length}
          />
        ))}
      </ul>
      {editMode && (
        <AddRow
          path={`skills.${group._gi}.skills`}
          template={blankSkill}
          label="Add skill"
        />
      )}
    </>
  );

  const emptyState = (
    <div className="skills-empty">
      <p className="prose">
        Nothing matches “{query.trim()}”. The stack below covers {total} technologies —
        try a shorter word, or a project name like “Sparkly”.
      </p>
      <button type="button" className="btn btn-secondary" onClick={clearSearch}>
        Clear search
      </button>
    </div>
  );

  return (
    <section className="section wrap" id="skills" aria-labelledby="skills-title">
      <div className="skills-head" data-reveal>
        <h2 className="display h2" id="skills-title">
          {collapsible ? (
            <SectionToggle
              open={sectionOpen}
              onToggle={() => setSectionOpen((v) => !v)}
              controls={panelId}
              label={title}
              count={total}
              countLabel="skills"
            />
          ) : (
            <EditableText
              className="gt"
              value={title}
              onChange={(v) => updateField('site.skillsTitle', v)}
              placeholder="Section title"
            />
          )}
        </h2>
        <EditableText
          as="p"
          className="lede"
          multiline
          value={subtitle}
          onChange={(v) => updateField('site.skillsSubtitle', v)}
          placeholder="Short description"
        />
      </div>

      {showBody && (
        <div id={panelId}>
          {!editMode && (
            <div className="skills-controls">
              {/* A real labelled search field, not a bare box with placeholder
                  text standing in for a label — the label has to survive
                  typing. */}
              <div className="skills-search">
                <label className="sr-only" htmlFor={`${uid}-search`}>
                  Search {total} skills by name or by the project they were used on
                </label>
                <FaSearch className="skills-search-icon" aria-hidden="true" />
                <input
                  id={`${uid}-search`}
                  ref={searchRef}
                  type="search"
                  className="skills-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && query && clearSearch()}
                  placeholder="Search skills — try “React” or “Stripe”"
                  autoComplete="off"
                  /* Points at the live count below, so a screen-reader user
                     hears how many results their typing produced. */
                  aria-describedby={`${uid}-count`}
                />
                {searching && (
                  <button
                    type="button"
                    className="skills-search-clear"
                    onClick={clearSearch}
                    aria-label="Clear search"
                  >
                    <FaTimes aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Empty until a search runs, so nothing is announced on page load. */}
              <p className="skills-count" id={`${uid}-count`} role="status" aria-live="polite">
                {searching
                  ? `${matchCount} of ${total} ${matchCount === 1 ? 'skill matches' : 'skills match'} “${query.trim()}”`
                  : ''}
              </p>
            </div>
          )}

          {filtered.length === 0 && searching ? (
            emptyState
          ) : editMode ? (
            <div className="skills-grid" data-reveal>
              {filtered.map((group) => {
                return (
                  <article className="skill-group" key={group._gi}>
                    <header className="skill-group-head">
                      {/* The category icon rendered from seed data with no way
                          to change it, so a category added by hand was stuck
                          with whatever the fallback showed. */}
                      <span className="skill-group-icon">
                        <IconPicker
                          value={group.categoryIcon}
                          onChange={(v) => updateField(`skills.${group._gi}.categoryIcon`, v)}
                        />
                      </span>
                      <div className="skill-group-headings">
                        <EditableText
                          as="h3"
                          className="skill-group-title"
                          value={group.title}
                          onChange={(v) => updateField(`skills.${group._gi}.title`, v)}
                          placeholder="Category"
                        />
                        <EditableText
                          as="p"
                          className="skill-group-desc"
                          value={group.description ?? ''}
                          onChange={(v) => updateField(`skills.${group._gi}.description`, v)}
                          placeholder="What this covers"
                        />
                      </div>
                      <ListControls
                        path="skills"
                        index={group._gi}
                        total={filtered.length}
                        label="category"
                      />
                    </header>
                    {skillList(group)}
                  </article>
                );
              })}
            </div>
          ) : (
            /* No `data-reveal`: this list can appear because someone clicked
               the heading, not only because the page scrolled to it, and the
               reveal system would answer that click with a fade from nothing. */
            <div className="skills-accordion">
              {filtered.map((group) => {
                const GroupIcon = iconMap[group.categoryIcon];
                // A search already narrowed the list to what was asked for;
                // making the visitor click each result open again would be
                // asking the same question twice.
                const open = searching || isOpen(group._gi);
                const groupPanelId = `${uid}-group-${group._gi}`;
                const triggerId = `${uid}-group-trigger-${group._gi}`;

                return (
                  <div
                    className={`skill-group skill-group-collapsible ${open ? 'is-open' : ''}`}
                    key={group._gi}
                  >
                    <h3 className="skill-group-title">
                      <button
                        type="button"
                        id={triggerId}
                        className="disclosure-trigger skill-group-trigger"
                        aria-expanded={open}
                        aria-controls={groupPanelId}
                        onClick={(e) => toggle(group._gi, e.currentTarget)}
                      >
                        {GroupIcon && (
                          <span className="skill-group-icon" aria-hidden="true">
                            <GroupIcon />
                          </span>
                        )}
                        <span className="skill-group-name">{group.title}</span>
                        <span className="skill-group-count">
                          <Tally count={group.skills.length} run animate={false} />
                          {group.skills.length}
                          <span className="sr-only"> skills</span>
                        </span>
                        <FaChevronDown className="disclosure-chevron" aria-hidden="true" />
                      </button>
                    </h3>

                    {open && (
                      <div
                        id={groupPanelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="skill-group-body"
                      >
                        {group.description && (
                          <p className="skill-group-desc">{group.description}</p>
                        )}
                        {skillList(group)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {editMode && (
            <div className="edit-add-block">
              <AddRow path="skills" template={blankGroup} label="Add category" />
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default Skills;
