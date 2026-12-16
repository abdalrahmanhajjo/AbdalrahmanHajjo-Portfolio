import React, { useId, useMemo, useState } from 'react';
import {
  FaChevronDown,
  FaExternalLinkAlt,
  FaGithub,
  FaPlus,
  FaTrash,
  FaArrowUp as FaUp,
  FaArrowDown as FaDown,
  FaTimes,
} from 'react-icons/fa';
import { m } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import { resolveImage } from '../utils/resolveImage';
import EditableText from './edit/EditableText';
import EditableImage from './edit/EditableImage';
import { useAccordion, SectionToggle } from './Disclosure';

/* ── Public card ──────────────────────────────────────────────────────────── */

// Cover image with a fallback.
//
// Screenshots are dropped into public/images by hand (see README). If a path is
// mistyped or a file has not been added yet, the browser's default is a broken
// icon and the project's alt text — which looks like the site is broken rather
// than the picture being absent. Swap to a neutral placeholder instead.
const CoverImage = ({ src, eager }) => {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? resolveImage('images/project-placeholder.svg') : resolveImage(src)}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

// Renders one labelled stack row, and nothing at all when the list is empty —
// so a project with no recorded backend simply omits the line.
const StackRow = ({ label, items }) =>
  items && items.length > 0 ? (
    <div className="stack-row">
      <dt className="stack-label">{label}</dt>
      <dd className="stack-value">{items.join(', ')}</dd>
    </div>
  ) : null;

/**
 * One project, as a full-width numbered row that opens on its title.
 *
 * This replaced a card grid whose "featured" projects spanned two columns and
 * whose ordinary ones sat two-up. With eight projects carrying CV-depth
 * write-ups, the grid produced two different reading rhythms on one page and
 * collapsed to a single column of very tall cards on a phone anyway. A row
 * list reads the same at every width, ranks the work by position, and lets the
 * eye run down one column of titles rather than hunting across a mosaic.
 *
 * Collapsed, the row is exactly the triage information: rank, name, date and
 * status. Everything a visitor has to *read* — the cover, the problem, the
 * stack table, the write-up, the links — lives in the panel. Eight rows of
 * full write-ups made a section nobody reaches the bottom of; eight titles fit
 * on one screen, and the one that interests you is one click away.
 *
 * The nested "What I built" <details> is gone. Two levels of disclosure inside
 * one row means clicking twice to reach a paragraph, so the write-up now sits
 * directly in the opened panel.
 *
 * The visible number comes from a CSS counter on the parent <ol>, so it is not
 * duplicated in the text layer — assistive tech already announces "1 of 8".
 */
const ProjectRow = ({ project, index, open, onToggle, collapsible, uid }) => {
  const stack = project.stack ?? {};

  const stackRows = [
    ['Frontend', stack.frontend],
    ['Backend', stack.backend],
    ['Database', stack.database],
    ['Auth', stack.auth],
    ['Deployment', stack.deployment],
  ].filter(([, items]) => items?.length > 0);

  const panelId = `${uid}-project-${index}`;
  const triggerId = `${uid}-project-trigger-${index}`;
  const expanded = !collapsible || open;

  const meta = (
    <span className="work-row-meta">
      {project.date && <span className="work-row-date">{project.date}</span>}
      {project.status && (
        <span className="card-status">
          <span className="card-status-dot" aria-hidden="true" />
          {project.status}
        </span>
      )}
    </span>
  );

  return (
    <m.li
      className={`work-row ${expanded ? 'is-open' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: Math.min(index, 3) * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="work-row-head">
        {/* The heading wraps the button rather than the other way round: a
            <button> may only contain phrasing content, and putting the <h3>
            inside it would drop the row out of the document outline. */}
        <h3 className="work-row-title">
          {collapsible ? (
            <button
              type="button"
              id={triggerId}
              className="disclosure-trigger work-row-trigger"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={onToggle}
            >
              <span className="work-row-name">{project.title}</span>
              {meta}
              <FaChevronDown className="disclosure-chevron" aria-hidden="true" />
            </button>
          ) : (
            <>
              <span className="work-row-name">{project.title}</span>
              {meta}
            </>
          )}
        </h3>
      </div>

      {expanded && (
        <>
          <div className="work-row-media">
            {/* Decorative: the project name sits directly above it, so
                describing the cover again would announce the same title twice
                (WCAG H67). */}
            <CoverImage src={project.image} eager={index < 2} />
            {/* Rubber-stamped on the cover as the row opens. The status is
                already in the row's meta line, so this copy is decorative. */}
            {project.status && (
              <span className="stamp" aria-hidden="true">
                {project.status}
              </span>
            )}
          </div>

          <div
            className="work-row-body"
            id={collapsible ? panelId : undefined}
            role={collapsible ? 'region' : undefined}
            aria-labelledby={collapsible ? triggerId : undefined}
          >
            {project.subtitle && <p className="work-row-sub">{project.subtitle}</p>}
            {/* `problem` is the stronger opening — it says why the thing
                exists. The four earlier projects predate that field and carry
                their copy in `description`, which nothing rendered, so those
                rows would otherwise be a subtitle and a stack table. Fall back
                rather than lose it. */}
            {(project.problem || project.description) && (
              <p className="prose prose-mute">{project.problem || project.description}</p>
            )}

            {stackRows.length > 0 && (
              <dl className="card-stack">
                {stackRows.map(([label, items]) => (
                  <StackRow key={label} label={label} items={items} />
                ))}
              </dl>
            )}

            {project.role && (
              <p className="card-role">
                <span className="card-role-label">My role</span> {project.role}
              </p>
            )}

            {project.features?.length > 0 && (
              <ul className="card-features">
                {project.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}

            {project.challenge && (
              <p className="prose prose-mute card-challenge">
                <span className="card-role-label">Hardest part</span> {project.challenge}
              </p>
            )}

            {(project.tech ?? []).length > 0 && (
              <div className="card-tech">
                {project.tech.slice(0, 8).map((tech) => (
                  <span className="chip" key={tech}>
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="card-links">
              {project.liveLink && (
                <a
                  className="card-link"
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaExternalLinkAlt aria-hidden="true" />
                  Live site
                  <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                </a>
              )}
              {project.codeLink && (
                <a
                  className="card-link"
                  href={project.codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaGithub aria-hidden="true" />
                  Source
                  <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </m.li>
  );
};

/* ── Editable card ────────────────────────────────────────────────────────── */
const EditableProjectCard = ({ project, index, total, ctx }) => {
  const { projectUpdate, deleteProject, reorderProjects, portfolio } = ctx;
  const id = project._id;
  const tech = project.tech ?? [];
  const features = project.features ?? [];
  const set = (field) => (value) => projectUpdate(id, { [field]: value });

  const move = (direction) => {
    const ids = (portfolio?.projects ?? []).map((p) => p._id);
    const to = index + direction;
    if (to < 0 || to >= ids.length) return;
    [ids[index], ids[to]] = [ids[to], ids[index]];
    reorderProjects(ids);
  };

  return (
    <article className="card">
      <div className="card-media">
        <EditableImage
          src={project.image}
          alt={project.title}
          onChange={set('image')}
        />
      </div>

      <div className="edit-row-controls">
        <button
          type="button"
          className="circ"
          onClick={() => move(-1)}
          disabled={index === 0}
          aria-label="Move up"
        >
          <FaUp />
        </button>
        <button
          type="button"
          className="circ"
          onClick={() => move(1)}
          disabled={index === total - 1}
          aria-label="Move down"
        >
          <FaDown />
        </button>
        <button
          type="button"
          className="circ"
          onClick={() => {
            if (window.confirm(`Delete "${project.title}"?`)) deleteProject(id);
          }}
          aria-label="Delete project"
        >
          <FaTrash />
        </button>
      </div>

      <div>
        <EditableText
          as="h3"
          className="card-title"
          value={project.title}
          onChange={set('title')}
          placeholder="Project title"
        />
        <EditableText
          as="p"
          className="card-sub"
          value={project.subtitle ?? ''}
          onChange={set('subtitle')}
          placeholder="Short subtitle"
        />
        <EditableText
          as="p"
          className="card-sub"
          value={project.category ?? ''}
          onChange={set('category')}
          placeholder="Category"
        />
      </div>

      <div className="card-tech">
        {tech.map((item, i) => (
          <span className="chip" key={i}>
            <EditableText
              value={item}
              onChange={(v) =>
                projectUpdate(id, { tech: tech.map((t, j) => (j === i ? v : t)) })
              }
            />
            <button
              type="button"
              className="edit-remove-x"
              onClick={() => projectUpdate(id, { tech: tech.filter((_, j) => j !== i) })}
              aria-label={`Remove ${item}`}
            >
              <FaTimes />
            </button>
          </span>
        ))}
        <button
          type="button"
          className="edit-add-row"
          onClick={() => projectUpdate(id, { tech: [...tech, 'Tech'] })}
        >
          <FaPlus /> tech
        </button>
      </div>

      {/* The write-up. These fields carry most of what a reviewer actually
          reads, but none of them were editable — the owner could rename a
          project and change its links, then had to open the source and
          re-seed the database to fix a typo in the description. */}
      <div className="edit-fields">
        <div className="edit-field edit-field-block">
          <span>Summary</span>
          <EditableText
            multiline
            value={project.description ?? ''}
            onChange={set('description')}
            placeholder="One paragraph: what this is"
          />
        </div>
        <div className="edit-field edit-field-block">
          <span>Problem</span>
          <EditableText
            multiline
            value={project.problem ?? ''}
            onChange={set('problem')}
            placeholder="What needed solving"
          />
        </div>
        <div className="edit-field edit-field-block">
          <span>My role</span>
          <EditableText
            multiline
            value={project.role ?? ''}
            onChange={set('role')}
            placeholder="What you personally owned"
          />
        </div>
        <div className="edit-field edit-field-block">
          <span>Hardest part</span>
          <EditableText
            multiline
            value={project.challenge ?? ''}
            onChange={set('challenge')}
            placeholder="The problem worth describing"
          />
        </div>
      </div>

      <div className="edit-list">
        <span className="edit-list-label">Features</span>
        <ul>
          {features.map((item, i) => (
            <li key={i}>
              <EditableText
                multiline
                value={item}
                onChange={(v) =>
                  projectUpdate(id, {
                    features: features.map((f, j) => (j === i ? v : f)),
                  })
                }
                placeholder="What it does"
              />
              <button
                type="button"
                className="edit-remove-x"
                onClick={() =>
                  projectUpdate(id, { features: features.filter((_, j) => j !== i) })
                }
                aria-label={`Remove feature ${i + 1}`}
              >
                <FaTimes />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="edit-add-row"
          onClick={() => projectUpdate(id, { features: [...features, 'New feature'] })}
        >
          <FaPlus /> feature
        </button>
      </div>

      <div className="edit-fields">
        <div className="edit-field">
          <span>Live</span>
          <EditableText
            value={project.liveLink ?? ''}
            onChange={set('liveLink')}
            placeholder="https://…"
          />
        </div>
        <div className="edit-field">
          <span>Code</span>
          <EditableText
            value={project.codeLink ?? ''}
            onChange={set('codeLink')}
            placeholder="https://…"
          />
        </div>
        <div className="edit-field">
          <span>Status</span>
          <EditableText
            value={project.status ?? ''}
            onChange={set('status')}
            placeholder="Live / Source available"
          />
        </div>
        <div className="edit-field">
          <span>Featured</span>
          {/* A toggle, not a text field: "featured" is a boolean and typing
              "true" into a box is an invitation to get it wrong. */}
          <button
            type="button"
            className={`edit-toggle ${project.featured ? 'is-on' : ''}`}
            aria-pressed={Boolean(project.featured)}
            onClick={() => projectUpdate(id, { featured: !project.featured })}
          >
            {project.featured ? 'Featured' : 'Not featured'}
          </button>
        </div>
      </div>
    </article>
  );
};

/* ── Section ──────────────────────────────────────────────────────────────── */
const Projects = () => {
  const ctx = usePortfolio();
  const { portfolio, updateField, addProject } = ctx;
  const { editMode } = useEditMode();

  // Stable reference: `?? []` would be a new array every render and would
  // invalidate the memo below on each pass.
  const projects = useMemo(() => portfolio?.projects ?? [], [portfolio]);

  const title = portfolio?.site?.workTitle ?? 'Featured work';

  // No category filter.
  //
  // There were eight projects across seven categories, so nearly every filter
  // returned exactly one result — a control that costs a decision, a click and
  // an empty state to hand back less than doing nothing. The whole list now
  // renders, strongest work first, which is also what a recruiter skimming for
  // thirty seconds actually wants.
  const ordered = useMemo(
    () => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)),
    [projects]
  );

  const uid = useId();
  const collapsible = !editMode;
  const [sectionOpen, setSectionOpen] = useState(true);
  // The list is sorted featured-first, so row 0 is the work most worth
  // showing — and an open first row demonstrates what a title opens onto.
  const { isOpen, toggle } = useAccordion(0);

  const listId = `${uid}-work-panel`;
  const showList = !collapsible || sectionOpen;

  return (
    <section className="section wrap" id="work" aria-labelledby="work-title">
      <div className="work-head" data-reveal>
        <h2 className="display h2" id="work-title">
          {collapsible ? (
            <SectionToggle
              open={sectionOpen}
              onToggle={() => setSectionOpen((v) => !v)}
              controls={listId}
              label={title}
            />
          ) : (
            <EditableText
              className="gt"
              value={title}
              onChange={(v) => updateField('site.workTitle', v)}
              placeholder="Section title"
            />
          )}
        </h2>

        <div className="work-head-aside">
          <p className="work-count">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </p>
          <a
            href="https://github.com/abdalrahmanhajjo"
            className="btn btn-secondary"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub aria-hidden="true" />
            All repositories
            <span className="sr-only"> on GitHub (opens in a new tab)</span>
          </a>
        </div>
      </div>

      {editMode ? (
        <>
          <div className="work-grid">
            {projects.map((project, i) => (
              <EditableProjectCard
                key={project._id}
                project={project}
                index={i}
                total={projects.length}
                ctx={ctx}
              />
            ))}
          </div>
          <div className="work-add">
            <button type="button" className="edit-add-row" onClick={addProject}>
              <FaPlus /> Add project
            </button>
          </div>
        </>
      ) : (
        showList && (
          /* <ol>, so the ranking is real: assistive tech announces "3 of 8"
             and the visible numerals come from a CSS counter rather than
             being repeated into the text layer. */
          <ol className="work-list" id={listId}>
            {ordered.map((project, i) => (
              <ProjectRow
                key={project._id}
                project={project}
                index={i}
                uid={uid}
                collapsible={collapsible}
                open={isOpen(i)}
                onToggle={(e) => toggle(i, e.currentTarget)}
              />
            ))}
          </ol>
        )
      )}
    </section>
  );
};

export default Projects;
