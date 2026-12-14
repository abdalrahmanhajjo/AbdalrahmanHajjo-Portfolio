import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from 'react';
import { api } from '../api/client';
import { deepGet, deepSet } from '../utils/deepSet';
import fallbackPortfolio from '../data/fallback';

const PortfolioContext = createContext(null);

// Top-level sections the editor may persist via PUT /api/portfolio.
const SECTIONS = [
  'profile',
  'hero',
  'about',
  'experience',
  'education',
  'skills',
  'stats',
  'certifications',
  'contact',
  'footer',
  'site',
];
const AUTOSAVE_MS = 700;

// How long an undo stays offered after a destructive edit. Long enough to
// notice the mistake and reach the button, short enough that the toast is not
// still sitting there when you have moved on.
const UNDO_MS = 12000;

// How long the first load waits for the API before showing the bundled copy.
// Long enough for a warm API to win the race, short enough that a sleeping
// one does not leave a visitor looking at a spinner.
const BUNDLED_AFTER_MS = 2500;

/** First segment of a dotted path — always the top-level section name. */
const sectionOf = (path) => String(path).split('.')[0];

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error

  // Latest portfolio in a ref so debounced timers read fresh section data.
  const latest = useRef(null);
  const timers = useRef({}); // section -> timeout id
  latest.current = portfolio;

  // Sections with an edit that has not reached the server yet. This is what
  // "unsaved" actually means — `saveStatus` only describes the request in
  // flight, so between a keystroke and the debounce firing it still reads
  // "All changes saved" while the change exists nowhere but this tab.
  const pending = useRef(new Set());
  const [dirty, setDirty] = useState(false);
  const syncDirty = useCallback(() => setDirty(pending.current.size > 0), []);

  // The one snapshot an undo can return to, plus the label shown in the toast.
  const undoRef = useRef(null); // { snapshot, section, restore }
  const [undoPrompt, setUndoPrompt] = useState(null); // { id, label }
  const undoTimer = useRef(null);

  const clearUndo = useCallback(() => {
    clearTimeout(undoTimer.current);
    undoRef.current = null;
    setUndoPrompt(null);
  }, []);

  /**
   * Offer an undo for the edit about to happen.
   *
   * `restore` is optional: portfolio sections are plain JSON, so putting the
   * old array back is enough, but a deleted project is a server-side document
   * and has to be recreated. Callers that need that pass their own restorer.
   */
  const offerUndo = useCallback(({ label, snapshot, section, restore }) => {
    clearTimeout(undoTimer.current);
    undoRef.current = { snapshot, section, restore };
    setUndoPrompt({ id: Date.now(), label });
    undoTimer.current = setTimeout(() => {
      undoRef.current = null;
      setUndoPrompt(null);
    }, UNDO_MS);
  }, []);

  // ── Load ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    let settled = false;

    // A free-tier API sleeps when idle and takes up to a minute to wake. A
    // visitor should not stare at a spinner for that long, so after a short
    // wait the bundled content is shown — it is the same copy the database was
    // seeded from — and the live data replaces it when the API answers.
    const showBundled = setTimeout(() => {
      if (!alive || settled) return;
      setPortfolio((current) => current ?? fallbackPortfolio);
      setLoading(false);
    }, BUNDLED_AFTER_MS);

    api
      .getPortfolio()
      .then((data) => {
        if (!alive) return;
        settled = true;
        // Edits made while the bundled copy was showing would be lost by the
        // swap; there are none, because edit mode needs a login, and a login
        // needs the API that has only just answered.
        setPortfolio(data);
        latest.current = data;
        setOffline(false);
      })
      .catch(() => {
        if (!alive) return;
        settled = true;
        // Backend unreachable → render the bundled defaults so the site works.
        setPortfolio((current) => current ?? fallbackPortfolio);
        setOffline(true);
      })
      .finally(() => {
        clearTimeout(showBundled);
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      clearTimeout(showBundled);
    };
  }, []);

  // ── Section autosave ────────────────────────────────────────────────────────
  const flashSaved = useCallback(() => {
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus((s) => (s === 'saved' ? 'idle' : s)), 1500);
  }, []);

  const saveSection = useCallback(
    async (section) => {
      const value = latest.current?.[section];
      setSaveStatus('saving');
      try {
        await api.updatePortfolio({ [section]: value });
        pending.current.delete(section);
        syncDirty();
        flashSaved();
      } catch (err) {
        console.error(`[portfolio] save failed for "${section}":`, err.message);
        // Deliberately left in `pending`: the edit is still only in this tab,
        // which is exactly what the leave-guard needs to know.
        setSaveStatus('error');
      }
    },
    [flashSaved, syncDirty]
  );

  const scheduleSave = useCallback(
    (section) => {
      pending.current.add(section);
      syncDirty();
      clearTimeout(timers.current[section]);
      timers.current[section] = setTimeout(() => saveSection(section), AUTOSAVE_MS);
    },
    [saveSection, syncDirty]
  );

  // Update any field by dotted path ("hero.name", "about.paragraphs.0") and
  // autosave the affected section.
  const updateField = useCallback(
    (path, value) => {
      setPortfolio((prev) => {
        const next = deepSet(prev, path, value);
        latest.current = next;
        return next;
      });
      const section = path.split('.')[0];
      if (SECTIONS.includes(section)) scheduleSave(section);
    },
    [scheduleSave]
  );

  // Flush all pending autosaves immediately (used by the manual Save button).
  const saveNow = useCallback(async () => {
    const pending = Object.keys(timers.current);
    pending.forEach((s) => clearTimeout(timers.current[s]));
    timers.current = {};
    setSaveStatus('saving');
    try {
      // Persist every section in one shot.
      const payload = {};
      SECTIONS.forEach((s) => {
        payload[s] = latest.current?.[s];
      });
      await api.updatePortfolio(payload);
      pending.current.clear();
      syncDirty();
      flashSaved();
    } catch (err) {
      console.error('[portfolio] manual save failed:', err.message);
      setSaveStatus('error');
    }
  }, [flashSaved, syncDirty]);

  // ── Generic list CRUD ───────────────────────────────────────────────────────
  //
  // Every editable list on the page — roles, their bullet points and tech
  // chips, schools, skill groups, the skills inside them, certification groups
  // and their items, about paragraphs, stats, hero tags — is an array
  // somewhere in the same JSON tree. They had no add or delete at all: the
  // owner could retype an existing role but not record a new one, and removing
  // a certification meant editing fallback.js and re-seeding the database.
  //
  // One set of helpers keyed by dotted path covers all of them, so a new list
  // anywhere on the site gets full CRUD by passing its path rather than by
  // growing another bespoke reducer.

  /** Write `next` into the tree at `path` and queue the section's autosave. */
  const commitPath = useCallback(
    (path, next) => {
      const updated = deepSet(latest.current, path, next);
      latest.current = updated;
      setPortfolio(updated);
      const section = sectionOf(path);
      if (SECTIONS.includes(section)) scheduleSave(section);
    },
    [scheduleSave]
  );

  const readList = useCallback((path) => {
    const value = deepGet(latest.current, path);
    return Array.isArray(value) ? value : [];
  }, []);

  /** Append `item` to the array at `path`. Returns its new index. */
  const listAdd = useCallback(
    (path, item) => {
      const current = readList(path);
      commitPath(path, [...current, item]);
      return current.length;
    },
    [commitPath, readList]
  );

  /**
   * Remove index `at` from the array at `path`, offering an undo.
   *
   * The snapshot is the whole portfolio taken *before* the removal, which is
   * both the simplest thing that can restore it and the only one that stays
   * correct if the delete cascades (removing a skill group takes its skills
   * with it).
   */
  const listRemove = useCallback(
    (path, at, label = 'Item deleted') => {
      const current = readList(path);
      if (at < 0 || at >= current.length) return;
      offerUndo({ label, snapshot: latest.current, section: sectionOf(path) });
      commitPath(
        path,
        current.filter((_, i) => i !== at)
      );
    },
    [commitPath, offerUndo, readList]
  );

  /** Swap index `at` with its neighbour. `direction` is -1 (up) or +1 (down). */
  const listMove = useCallback(
    (path, at, direction) => {
      const current = readList(path);
      const to = at + direction;
      if (to < 0 || to >= current.length) return;
      const next = [...current];
      [next[at], next[to]] = [next[to], next[at]];
      commitPath(path, next);
    },
    [commitPath, readList]
  );

  // ── Undo ────────────────────────────────────────────────────────────────────
  const undo = useCallback(async () => {
    const entry = undoRef.current;
    if (!entry) return;
    clearUndo();

    // A project lives in its own server-side document, so putting the old JSON
    // back locally would leave the database disagreeing with the screen. Those
    // callers supply a restorer that replays the deletion in reverse.
    if (entry.restore) {
      await entry.restore();
      return;
    }

    latest.current = entry.snapshot;
    setPortfolio(entry.snapshot);
    if (SECTIONS.includes(entry.section)) scheduleSave(entry.section);
  }, [clearUndo, scheduleSave]);

  // ── Project CRUD ────────────────────────────────────────────────────────────
  const addProject = useCallback(async () => {
    setSaveStatus('saving');
    try {
      const created = await api.createProject();
      setPortfolio((prev) => {
        const next = { ...prev, projects: [...(prev.projects || []), created] };
        latest.current = next;
        return next;
      });
      flashSaved();
      return created;
    } catch (err) {
      console.error('[portfolio] addProject failed:', err.message);
      setSaveStatus('error');
      return null;
    }
  }, [flashSaved]);

  const projectTimers = useRef({}); // id -> timeout
  const projectUpdate = useCallback(
    (id, fields) => {
      // Optimistic local update.
      setPortfolio((prev) => {
        const next = {
          ...prev,
          projects: prev.projects.map((p) =>
            String(p._id) === String(id) ? { ...p, ...fields } : p
          ),
        };
        latest.current = next;
        return next;
      });
      // Debounced persist per project.
      clearTimeout(projectTimers.current[id]);
      projectTimers.current[id] = setTimeout(async () => {
        setSaveStatus('saving');
        try {
          await api.updateProject(id, fields);
          flashSaved();
        } catch (err) {
          console.error('[portfolio] updateProject failed:', err.message);
          setSaveStatus('error');
        }
      }, AUTOSAVE_MS);
    },
    [flashSaved]
  );

  /**
   * Delete a project, with a working undo.
   *
   * A project is a subdocument on the server with its own id, so "undo" cannot
   * just restore local JSON — the row would reappear on screen and stay
   * deleted in the database until the next reload proved it. Instead the undo
   * recreates it from the copy held here and pushes the old ordering back.
   *
   * The recreated project gets a fresh `_id`. Nothing user-facing depends on
   * the old one, and a project that comes back under a new id is a far better
   * outcome than a write-up that is simply gone.
   */
  const deleteProject = useCallback(
    async (id) => {
      const removed = (latest.current?.projects ?? []).find(
        (p) => String(p._id) === String(id)
      );
      const at = (latest.current?.projects ?? []).findIndex(
        (p) => String(p._id) === String(id)
      );

      setSaveStatus('saving');
      try {
        await api.deleteProject(id);
        setPortfolio((prev) => {
          const next = {
            ...prev,
            projects: prev.projects.filter((p) => String(p._id) !== String(id)),
          };
          latest.current = next;
          return next;
        });
        flashSaved();

        if (removed) {
          offerUndo({
            label: `Deleted “${removed.title || 'Untitled project'}”`,
            restore: async () => {
              setSaveStatus('saving');
              try {
                // eslint-disable-next-line no-unused-vars
                const { _id, order, createdAt, updatedAt, ...fields } = removed;
                const created = await api.createProject(fields);
                let restoredOrder = null;
                setPortfolio((prev) => {
                  const list = [...(prev.projects ?? [])];
                  list.splice(at < 0 ? list.length : at, 0, created);
                  restoredOrder = list.map((p) => p._id);
                  const next = { ...prev, projects: list };
                  latest.current = next;
                  return next;
                });
                if (restoredOrder) await api.reorderProjects(restoredOrder);
                flashSaved();
              } catch (err) {
                console.error('[portfolio] undo delete failed:', err.message);
                setSaveStatus('error');
              }
            },
          });
        }
      } catch (err) {
        console.error('[portfolio] deleteProject failed:', err.message);
        setSaveStatus('error');
      }
    },
    [flashSaved, offerUndo]
  );

  const reorderProjects = useCallback(
    async (orderedIds) => {
      // Optimistic reorder.
      setPortfolio((prev) => {
        const byId = new Map(prev.projects.map((p) => [String(p._id), p]));
        const next = {
          ...prev,
          projects: orderedIds.map((id) => byId.get(String(id))).filter(Boolean),
        };
        latest.current = next;
        return next;
      });
      setSaveStatus('saving');
      try {
        await api.reorderProjects(orderedIds);
        flashSaved();
      } catch (err) {
        console.error('[portfolio] reorder failed:', err.message);
        setSaveStatus('error');
      }
    },
    [flashSaved]
  );

  const value = {
    portfolio,
    loading,
    offline,
    saveStatus,
    dirty,
    updateField,
    saveNow,
    // Generic list CRUD, keyed by dotted path.
    listAdd,
    listRemove,
    listMove,
    // Undo of the last destructive edit.
    undo,
    undoPrompt,
    clearUndo,
    // Projects have dedicated endpoints of their own.
    addProject,
    projectUpdate,
    deleteProject,
    reorderProjects,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
