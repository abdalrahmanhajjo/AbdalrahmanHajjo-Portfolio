import React, { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import EditableText from './edit/EditableText';
import { AddRow, ListControls } from './edit/ListControls';
import { useEditMode } from '../context/EditModeContext';
import { resolveStat, receiptFor } from '../data/statSources';
import Tally from './Tally';
import Receipt from './Receipt';

const DURATION = 1400;

// How long to wait for the scroll trigger before giving up and showing the real
// number. Comfortably longer than the animation, short enough that nobody sits
// looking at a zero.
const SETTLE_MS = 2200;

/**
 * Counts 0 → target once the grid scrolls into view. Ticks on rAF rather than a
 * timer so it stays in step with the display refresh. Honours reduced-motion by
 * jumping straight to the final value.
 *
 * The count-up is decoration; the number is the point. So the hook is built so
 * that the *only* thing that can vary is how the number arrives, never whether
 * it does:
 *
 * - A settle timer fires regardless of the viewport trigger. If
 *   IntersectionObserver is missing, blocked, or simply never reports the
 *   element as visible — which happens when the band is taller than roughly
 *   three viewports, so 35% of it is never on screen at once — the true value
 *   appears anyway. Before this, the section rendered a confident, permanent 0.
 * - If the underlying number changes after settling (an inline edit, or the API
 *   arriving after the fallback rendered) the display follows it.
 */
function useCountUp(target, run, animate) {
  const end = Number.isFinite(Number(target)) ? Number(target) : 0;
  const [value, setValue] = useState(animate ? 0 : end);
  const settled = useRef(!animate);

  // Safety net. Deliberately not dependent on `run`: its whole purpose is to
  // cover the case where `run` never becomes true.
  useEffect(() => {
    if (settled.current) {
      setValue(end);
      return undefined;
    }
    const timer = setTimeout(() => {
      settled.current = true;
      setValue(end);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [end]);

  useEffect(() => {
    if (!run) return undefined;
    if (!animate || end === 0) {
      settled.current = true;
      setValue(end);
      return undefined;
    }

    let frame;
    let start;

    const tick = (now) => {
      if (start === undefined) start = now;
      const p = Math.min((now - start) / DURATION, 1);
      // Ease-out cubic: fast off the line, gentle landing on the real number.
      setValue(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        settled.current = true;
      }
    };

    // requestAnimationFrame does not exist in every environment this renders in
    // (server-side, tests, some webviews). Without the guard the effect throws
    // during render and takes the section down.
    if (typeof requestAnimationFrame !== 'function') {
      settled.current = true;
      setValue(end);
      return undefined;
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, run, animate]);

  return value;
}

const Stat = ({
  stat,
  index,
  total,
  target,
  run,
  animate,
  updateField,
  editMode,
  open,
  onToggle,
  receiptId,
}) => {
  const value = useCountUp(target, run, animate);
  const derived = Boolean(stat.source);
  const final = `${target}${stat.suffix ?? ''}`;

  // dt before dd is required inside <dl>; CSS reverses them visually so the
  // big number still sits on top. Assistive tech reads "Projects on this page,
  // 8", which is the more useful order anyway.
  return (
    <div className={`stat${open ? ' is-open' : ''}`}>
      <EditableText
        as="dt"
        className="stat-label"
        value={stat.label}
        onChange={(v) => updateField(`stats.${index}.label`, v)}
        placeholder="Label"
      />

      {editMode && !derived ? (
        <dd className="stat-num">
          <EditableText
            value={String(stat.target ?? '')}
            onChange={(v) => updateField(`stats.${index}.target`, Number(v) || 0)}
            placeholder="0"
          />
          {stat.suffix}
        </dd>
      ) : (
        <dd className="stat-num">
          {/* The ticking number is hidden from assistive tech so it is not
              re-announced on every animation frame. */}
          {!editMode && (
            <Tally count={target} plus={stat.suffix === '+'} run={run} animate={animate} />
          )}
          <span aria-hidden="true">
            {value}
            {stat.suffix}
          </span>
          <span className="sr-only">{final}</span>
          {/* Derived numbers have no editable field: they are counted from the
              content, so the way to change one is to change the content. */}
          {editMode && derived && (
            <span className="stat-derived">counted from {stat.source}</span>
          )}
        </dd>
      )}

      {/* The whole cell is the button that prints this stat's receipt. It sits
          over the cell rather than around it so the <dl> keeps its dt/dd
          structure intact. */}
      {!editMode && (
        <button
          type="button"
          className="stat-hit"
          aria-expanded={open}
          aria-controls={receiptId}
          onClick={onToggle}
        >
          <span className="sr-only">Show what “{stat.label}” counts</span>
          <span className="stat-hint" aria-hidden="true">
            {open ? 'Close receipt' : 'Receipt'}
          </span>
        </button>
      )}

      {editMode && (
        <>
          <div className="edit-field">
            <span>Suffix</span>
            <EditableText
              value={stat.suffix ?? ''}
              onChange={(v) => updateField(`stats.${index}.suffix`, v)}
              placeholder="+ / %"
            />
          </div>
          <ListControls path="stats" index={index} total={total} label="stat" />
        </>
      )}
    </div>
  );
};

const Stats = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  // Every portfolio section is `Mixed` in Mongo so the inline editor can
  // reshape it. A bad edit can hand us an object where an array belongs, and
  // `.map` on that throws during render — which blanks the page, not the band.
  const stats = Array.isArray(portfolio?.stats) ? portfolio.stats : [];
  const reduceMotion = useReducedMotion();

  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const hasStats = stats.length > 0;

  // Watch the band once it exists. framer's useInView attached on the first
  // render only, and on a cold load the band is not in the DOM yet (content
  // is still loading), so it never fired: the count-up never ran, and the
  // settle timer quietly put the numbers in place instead.
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;
    if (typeof IntersectionObserver !== 'function') {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasStats, editMode, inView]);
  const receiptId = useId();
  const [openIndex, setOpenIndex] = useState(null);

  // Escape closes an open receipt.
  useEffect(() => {
    if (openIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIndex]);

  const openStat = openIndex === null ? null : stats[openIndex];

  // Hidden from visitors when empty, but the owner needs a way back in.
  if (stats.length === 0 && !editMode) return null;

  return (
    <>
      <dl className="stats" ref={ref} data-reveal>
        {stats.map((stat, i) => {
          const target = resolveStat(stat, portfolio);
          // A stat naming a source that no longer exists resolves to null.
          // Dropping it beats rendering a confident zero — except while
          // editing, where a row that vanishes is a row that cannot be fixed.
          if (target === null && !editMode) return null;
          return (
            <Stat
              key={stat.id ?? i}
              stat={stat}
              index={i}
              total={stats.length}
              target={target ?? 0}
              run={inView}
              animate={!reduceMotion}
              updateField={updateField}
              editMode={editMode}
              open={openIndex === i}
              onToggle={() => setOpenIndex((cur) => (cur === i ? null : i))}
              receiptId={receiptId}
            />
          );
        })}
      </dl>

      {!editMode && (
        <Receipt
          id={receiptId}
          stat={openStat}
          index={openIndex}
          total={openStat ? resolveStat(openStat, portfolio) : null}
          receipt={openStat ? receiptFor(openStat, portfolio) : null}
          animate={!reduceMotion}
          onClose={() => setOpenIndex(null)}
        />
      )}

      {editMode && (
        <div className="edit-add-block">
          <AddRow
            path="stats"
            template={() => ({ label: 'New stat', target: 0, suffix: '' })}
            label="Add stat"
          />
        </div>
      )}
    </>
  );
};

export default Stats;
