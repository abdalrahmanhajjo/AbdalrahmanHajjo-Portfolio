// Derived statistics.
//
// The stats band used to hold four hand-typed round numbers ("10+ projects",
// "10+ certifications"). Two problems with that: they were approximations
// presented as facts, and they went stale silently — add a ninth project and
// the page still claims ten, remove a certificate and it still claims ten.
//
// A stat with a `source` key is computed from the portfolio content itself, so
// the number on screen is the number of things actually on the page and can be
// checked by scrolling. A stat without one keeps its hand-entered `target`, for
// figures the site has no way to know (client work that never appears here).
//
// ── Why every function here is defensive ────────────────────────────────────
// These read from `portfolio`, which comes from MongoDB where every section is
// typed `Mixed` so the inline editor can reshape it freely. That means a bad
// edit, a half-finished migration or a stale document can hand us a string
// where an array belongs. `resolveStat` is called during render, so anything
// that throws here does not break a number — it unmounts the React tree and
// blanks the whole page. It is a total function on purpose: every input
// returns a number, and nothing escapes.

/** Coerce anything to a whole, non-negative, finite count. */
function toCount(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

/** The list, or an empty one — never something `.reduce` will choke on. */
function list(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Earliest year mentioned in the experience list. Used for "years building".
 * Falls back to the current year, which yields 0 rather than a wrong number.
 */
function firstYear(portfolio) {
  const years = list(portfolio?.experience)
    .map((role) => Number(/\b(?:19|20)\d{2}\b/.exec(String(role?.start ?? ''))?.[0]))
    .filter((n) => Number.isFinite(n) && n > 1980 && n <= new Date().getFullYear());
  return years.length ? Math.min(...years) : new Date().getFullYear();
}

export const STAT_SOURCES = {
  /** Projects actually rendered in Featured work. */
  projects: (portfolio) => list(portfolio?.projects).length,

  /** Every individual certificate across all issuing bodies. */
  certifications: (portfolio) =>
    list(portfolio?.certifications).reduce(
      (total, group) => total + list(group?.items).length,
      0
    ),

  /** Every named skill across all groups. */
  skills: (portfolio) =>
    list(portfolio?.skills).reduce((total, group) => total + list(group?.skills).length, 0),

  /** Whole years since the earliest role on the page. */
  yearsExperience: (portfolio) => new Date().getFullYear() - firstYear(portfolio),
};

/**
 * Resolve one stat to the number it should display.
 *
 * Returns `null` only when a stat is unusable — no known source and no numeric
 * target — so the caller can drop it rather than render a confident zero.
 * Every other input, however malformed, yields a number.
 */
export function resolveStat(stat, portfolio) {
  if (!stat || typeof stat !== 'object') return null;

  const manual = Number(stat.target);
  const hasManual = Number.isFinite(manual);

  if (!stat.source) return hasManual ? toCount(manual) : null;

  const compute = STAT_SOURCES[stat.source];
  // An unknown source is usually a typo or a renamed key. Prefer the
  // hand-entered number over dropping the stat entirely.
  if (!compute) return hasManual ? toCount(manual) : null;

  try {
    return toCount(compute(portfolio));
  } catch {
    // Malformed data for this one source must not take the section — or the
    // page — down with it.
    return hasManual ? toCount(manual) : 0;
  }
}

/**
 * The itemised receipt behind a stat: what was counted to get the number.
 *
 * Every derived stat can show its working, because the working is the page.
 * Returns `{ lines: [{ label, meta }], unit, note }`. A hand-entered stat has
 * no lines — the site cannot know what it counts — and says so in `note`.
 * Total and defensive in the same way as `resolveStat`: never throws.
 */
export function receiptFor(stat, portfolio) {
  const empty = {
    lines: [],
    unit: '',
    note: 'Hand-counted. The work behind this number is not listed on this page.',
  };
  if (!stat || typeof stat !== 'object' || !stat.source) return empty;

  try {
    switch (stat.source) {
      case 'projects':
        return {
          lines: list(portfolio?.projects).map((p) => ({
            label: String(p?.title ?? 'Untitled'),
            meta: String(p?.date ?? ''),
          })),
          unit: '',
          note: 'Counted from Featured work below. Nothing here is typed in.',
        };
      case 'certifications':
        return {
          lines: list(portfolio?.certifications).flatMap((group) =>
            list(group?.items).map((item) => ({
              label: String(item?.name ?? 'Certificate'),
              meta: String(group?.org ?? ''),
            }))
          ),
          unit: '',
          note: 'Counted from the Certifications section. Each one links to its proof.',
        };
      case 'skills':
        return {
          lines: list(portfolio?.skills).map((group) => ({
            label: String(group?.title ?? 'Skills'),
            meta: `×${list(group?.skills).length}`,
          })),
          unit: '',
          note: 'Counted from Technical expertise, group by group.',
        };
      case 'yearsExperience':
        return {
          lines: list(portfolio?.experience).map((role) => ({
            label: String(role?.title ?? role?.role ?? 'Role'),
            meta: String(role?.start ?? ''),
          })),
          unit: ' yrs',
          note: `Whole years since ${firstYear(portfolio)}, the earliest start date above.`,
        };
      default:
        return empty;
    }
  } catch {
    return empty;
  }
}
