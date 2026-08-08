# UI/UX audit — Abdalrahman Hajjo portfolio

Audit and improvement pass, August 2026. Scope: the full public site plus the
owner-facing inline editor.

---

## 1. Product UX summary

| | |
|---|---|
| **Product** | Single-page personal portfolio with an inline (WordPress-style) editor and a Node/Express + MongoDB backend. |
| **Primary users** | Recruiters and hiring managers screening a candidate; engineers doing a technical read; prospective freelance clients. |
| **Secondary user** | The owner, editing content in place on the live site. |
| **User needs** | Decide quickly whether this person is worth contacting, and find evidence for that decision. |
| **Main tasks** | Establish who this is and what they do → scan the work → verify depth on one or two projects → check stack, experience and credentials → get in touch or download the CV. |
| **Success metric** | A contact action: form submission, email click, or CV download. |
| **Key sections** | Hero · About · Featured work · Skills · Experience · Education · Certifications · Contact. |
| **Critical flows** | (a) land → scan work → contact; (b) land → download CV; (c) owner: log in → edit inline → autosave. |
| **Devices** | All. Mobile-first; recruiters open links on phones. |
| **Accessibility target** | WCAG 2.2 AA. |

### Starting position

This codebase already had a **strong accessibility and interaction foundation**
before this pass — that is unusual and worth stating plainly, because it changes
what the audit is for. Already correct on arrival: skip link, focus trap and
focus restoration on the mobile menu, `aria-current` on the active section,
visible form labels with `(required)`, validation on blur rather than per
keystroke, focus moved to the first error on failed submit, input preserved
through errors, a specific rate-limit error message, honeypot spam field,
reduced-motion support in three places, a 44px control floor, a 16px body-text
floor, and count-up numbers hidden from assistive tech so they are not
re-announced every frame.

So this was **not** a rescue job. The findings below are the remainder: real
defects, a set of content/structure mismatches introduced when the CV content
landed, and density problems created by that same content.

---

## 2. Five highest-priority problems found

1. **The page's only `<h1>` read as one word** — `"AbdalrahmanHajjo"`. The two
   name halves were separate flex items with no whitespace in the text layer.
   Affected screen readers, search engines and copy-paste.
2. **Navigation did not describe the page.** The header nav omitted Education
   entirely and used "Work" where the footer said "Projects"; the footer listed
   a Services section. A visitor reading Education had no active pill.
3. **Hover and "you are here" were the same style.** `.pill:hover` and
   `.pill.is-active` were byte-identical, so pointing at any nav item made the
   bar appear to report two current sections.
4. **Editing a date range destroyed it.** The timeline bound
   `"Aug 2025 — Oct 2025"` to the `start` field, so any edit wrote the whole
   string into `start` and silently dropped `end`.
5. **The richest content was uneditable.** `description`, `problem`, `role`,
   `challenge`, `features`, `status` and `featured` had no inline editor —
   fixing a typo meant editing source and re-seeding the database.

---

## 3. Design direction

Keep the monochrome editorial system and tighten it. The greyscale palette is
distinctive and already clears AA comfortably; introducing an accent would mean
re-verifying every contrast pair for a mostly cosmetic gain. Hierarchy stays
carried by type size, weight and spacing.

Two structural principles applied:

- **Progressive disclosure.** The CV content is genuinely deep. Depth is kept,
  but the default view is scannable and the reading is one click away.
- **State never signalled by fill alone.** Active nav carries a marker dot,
  the current role carries the word "Current", disclosures carry a rotating
  chevron.
- **Conventional patterns on phones.** A bottom dock was tried and reverted:
  eight destinations in a scrolling strip left most of them off-screen, which
  is the same hiding it was meant to fix. The hamburger and sheet people
  already know won, with its full dialog contract restored and tested.

---

## 4. Prioritised findings

Severity is calibrated: **Critical** = blocks a task or is a severe access
barrier; **High** = materially damages usability, trust or accessibility;
**Medium** = friction or inconsistency; **Low** = polish.

| ID | Component | Issue | Principle | Sev | User impact | Change | Complexity |
|----|-----------|-------|-----------|-----|-------------|--------|------------|
| F1 | Hero `h1` | Name rendered `"AbdalrahmanHajjo"` — no space between the two spans | Readability; 1.3.1 | **High** | Screen readers, search engines and copy-paste all get one malformed word | Absolutely-positioned `sr-only` space between the halves; no layout change | Low |
| F2 | Header / Footer | Nav omitted Education; "Work" vs "Projects" for one section; footer linked a Services section | Consistency; visibility of status | **High** | No active pill while reading Education; two different names for one destination | Single 8-item list, header and footer generated to match; verified equal by test | Low |
| F3 | Nav pills | `:hover` and `.is-active` identical | Predictability; 1.4.1 | **High** | Bar appears to report two current sections at once | Hover = soft grey; active = solid black **plus** a marker dot | Low |
| F4 | Experience / Education | Date range joined into one string bound to `start`; editing destroyed `end` | Error prevention | **High** | Owner silently loses data with no undo | Two independent editable fields, `sr-only` "to" between them | Low |
| F5 | Editable project card | `description`, `problem`, `role`, `challenge`, `features`, `status`, `featured` had no editor | Efficiency; error prevention | **High** | Owner cannot edit the majority of visible content without a re-seed | Added block fields, a features list with add/remove, and an `aria-pressed` toggle for `featured` | Med |
| F6 | Project cards | 6 features + 5 stack rows + 8 chips + 3 paragraphs, all expanded | Cognitive load; progressive disclosure | **High** | One card ran several screens on a phone; the grid stopped working as a grid | Native `<details>` disclosure — summary, stack and links always visible; write-up on demand | Med |
| F7 | Hero "Stack" | Printed skill *category* names ("UI & Design", "State & Forms") under a heading reading "Stack" | Content accuracy; recognition | **High** | Reviewer reads category labels as a technology list | New curated `profile.stack` of 8 technologies; falls back to real skill names, never categories | Low |
| F8 | Header social | `SOCIAL_ICONS` had no `Email` entry, so the new Email link rendered nothing | Predictability | Med | A configured link silently disappears | Added the mapping; `mailto:` no longer claims "opens in a new tab" | Low |
| F9 | Footer social | Every social button appended "(opens in a new tab)", including the `mailto:` | Trust; 2.4.4 | Med | Announcement is false; also duplicated the adjacent "Email me" button | Filtered to `http(s)` links only | Low |
| F10 | Marquee | Tickered all ~60 skill names, duplicated to ~120 nodes, and exposed them to assistive tech as one comma-separated blob | Cognitive load; 1.1.1 | Med | Loop too long to read as a ticker; screen-reader noise duplicating Skills | Capped at 18, interleaved across groups, fully `aria-hidden` | Low |
| F11 | Projects | `role="status"` region held text on first paint | 4.1.3 | Med | Can be announced on page load as if something changed | Superseded by F20 — with the filter gone, nothing changes dynamically, so the live region was removed and the count is now plain static text | Low |
| F12 | Skills | Evidence column set at 12px — the smallest type on the page | Readability | Med | The detail that makes the section credible was the hardest to read | Raised to the label scale (13–14px), 5.17:1 contrast | Low |
| F13 | Skills | Section promised "the project on this page", but several entries name a *role* instead | Trust; content accuracy | Med | A small, checkable overclaim | Subtitle rewritten to describe what is actually there | Low |
| F14 | Skills rows | Fixed two-up row squeezed long names and long evidence into narrow ragged stacks in a 280px column | Responsive; readability | Med | Ragged, hard-to-scan rows at common widths | Row wraps; evidence drops to its own line and left-aligns below 520px | Low |
| F15 | Header nav | 8 destinations + wordmark + 3 icon buttons compress below ~1080px | Responsive | Med | Labels truncate between 900–1080px | Collapse breakpoint raised 900px → 1080px | Low |
| F16 | Project card image | `alt={project.title}` duplicated the `<h3>` directly beneath | 1.1.1 (H67) | Low | Title announced twice per card | Covers marked decorative (`alt=""`) | Low |
| F17 | Experience | No visual marker for the currently-held role | Recognition over recall | Low | Reader must parse dates to find the current job | "Current" badge in the heading + heavier date column | Low |
| F18 | Data model | 14 fields were rendered nowhere (`hero.headlineTop`, `kicker`, `builds`, `badge`, `buttons`, `about.heading`, `aosDelay`, …) | Consistency | Low | Owner edits fields that change nothing and persist dead data | Removed; `profile` is the single identity source | Low |
| F19 | Services section | Removed per request | — | — | — | Component, data, CSS and all references deleted | Low |
| F20 | Work filter | 8 projects produced 7 categories, so almost every filter returned exactly one card | Efficiency; error prevention | **High** | A control costing a decision, a click and an empty state to hand back less than doing nothing | Filter removed entirely; full list renders, strongest work first | Low |
| F21 | Work layout | Featured cards spanned two columns, others sat two-up — two reading rhythms on one page, collapsing to one column of very tall cards on mobile regardless | Visual hierarchy; scanning | **High** | Eye hunts across a mosaic instead of running down a list | Rebuilt as full-width numbered `<ol>` rows; ordinal from a CSS counter so the ranking is semantic, not duplicated text | Med |
| F22 | Older project rows | `description` was rendered nowhere, and the four pre-CV projects have no `problem` — those rows showed only a subtitle and a stack table | Content completeness | Med | Half the work looked empty next to the new projects | Row falls back to `description` when `problem` is absent | Low |
| F33 | Stats band | Four hand-typed round numbers ("10+ projects", "10+ certifications") presented as facts | Trust; accuracy | **High** | Approximations read as claims, and they went stale silently — adding a ninth project still showed ten | Stats with a `source` are counted from the content at render time (8 projects, 11 certificates, 54 skills, 3 years). Only client work, which never appears on the page, stays hand-entered and keeps its "+" | Med |
| F34 | Project covers | A wrong or missing image path rendered the browser's broken-image icon | Error recovery | Low | Looks like the site is broken rather than the picture being absent | Falls back to a neutral "screenshot pending" placeholder | Low |
| F23 | Hero portrait | Rendered greyscale | Visual hierarchy | Med | The one photograph of a real person was the least noticeable thing on the page | Always full colour. Greyscale stays on project covers, where it stops eight unrelated screenshots fighting each other | Low |
| F24 | Header nav | 8 pills + wordmark + 3 social icons crowded the bar; pills sat loose with individual outlines | Visual hierarchy; consistency | Med | Bar compressed below 1080px; eight separately-filling pills made the current position hard to track while scrolling | Rebuilt as a floating capsule with one sliding indicator. Header social icons removed — they repeated links already in the hero and footer, and the reclaimed space keeps all eight labels visible to 900px | Med |
| F25 | Mobile nav | — | Efficiency; reachability | — | A bottom dock was tried here and rejected on review: eight destinations in a horizontally scrolling strip meant most were off-screen, which trades one kind of hiding for another. **Reverted to the hamburger and sheet**, with the full dialog contract restored — focus moves in on open, is trapped, Escape closes, the page behind is locked, focus returns to the button. All fifteen of those behaviours are now asserted by `npm run audit:a11y` rather than assumed | Med |
| F26 | Mobile header | — | — | — | Moot after F25: the header carries the wordmark and menu button again, so it stays sticky | — |
| F27 | Skills on phones | 8 groups × 6–8 rows ≈ 60 stacked rows of small text | Cognitive load | **High** | Several screens of scrolling before Experience is reachable | An accordion was tried and rejected — it keeps every group one tap away but the targets *move* as groups above open, so reaching category six means hunting for it. **Now a WAI-ARIA tablist**: a scroll-snapping strip of the 8 categories with one panel below, so any category is one tap from any other. Roving tabindex, arrow keys, Home/End and wraparound, all asserted by the harness. Evidence column kept | Med |
| F37 | Stat counters | The count-up rested at 0 permanently whenever the viewport trigger never fired — no IntersectionObserver, or a band too tall for 35% to be on screen at once | Visibility of system status; trust | **High** | The section rendered a confident, permanent zero where a real number belonged. Reproduced: without an observer the band read `0 0 0 0 0+` indefinitely | A settle timer, deliberately independent of the trigger, publishes the true value within 2.2s no matter what. Verified by rendering with the observer stubbed dead | Low |
| F38 | Stat computation | `resolveStat` threw on malformed portfolio data — `certifications` as an object, `skills` as a string, a null experience entry | Error prevention | **High** | Sections are `Mixed` in Mongo, so these are realistic edits. A throw during render does not break a number: it unmounts React and serves a blank page | Every source is now total — array guards, try/catch, clamped to a finite non-negative integer. Unknown sources fall back to a hand-entered target rather than vanishing. 13 malformed portfolios × 4 sources asserted not to throw | Med |
| F39 | Whole page | Any section throwing during render unmounted the entire tree | Error recovery | **High** | One bad content field cost the visitor the work, the experience *and* the contact form — a blank white page | `SectionBoundary` around every section. A failure renders nothing for visitors (a gap beats no site) and names the section and cause for the owner in edit mode | Med |
| F36 | Skills filtering | Category tabs only — a visitor could reach a group but not find a named skill among 54 across 8 groups | Efficiency; recognition | Med | "Do they know X?" is the question a reviewer arrives with, and the section could not answer it | Labelled search field at both widths, matching skill names **and** their evidence (so "boardly" returns everything used on that project). Matched run marked, live result count, empty state with a way back, plus an "All" tab on phones | Med |
| F35 | Sticky header | `overflow-x: hidden` on `<html>` and `<body>` made them scroll containers, so `position: sticky` on the header resolved against *them* rather than the viewport | Visibility of system status | **High** | The header was declared sticky and had never once stuck — it scrolled away with the page, so navigation was unreachable without scrolling back to the top | Both switched to `overflow-x: clip`, which clips identically without creating a scroll container. `hidden` retained as a preceding fallback for Safari < 16 | Low |
| F28 | Hero on phones | Portrait up to 420px tall before a single word of content | Visual hierarchy | Med | Roughly half a 667px screen spent on decoration before anything actionable | Portrait capped at 260px, padding tightened, CTAs to a two-up grid | Low |
| F29 | Work rows on phones | A 6.5rem stack label column left ~12 characters for the value | Readability | Med | "Vue 3, TypeScript, Tailwind CSS v4, Pinia, Vite" wrapped into a narrow ragged stack | Label above value below 640px; links become full-width 44px pills | Low |
| F30 | Contact form on phones | Inputs inherited a sub-16px size | Efficiency | Med | iOS zooms the viewport on focus and never zooms back out | Inputs pinned to 16px; submit button full width at 48px | Low |
| F31 | Editor on phones | Reorder/delete circles 34px, featured toggle 32px | Error prevention | Med | Above WCAG's 24px minimum but well under a comfortable thumb — and a mis-tap deletes a project | Raised to 44px under `pointer: coarse` | Low |
| F32 | Mobile dock (bug found while building) | `backdrop-filter` on `.header` establishes a containing block for fixed descendants | Predictability | **High** | The dock would have pinned to the header instead of the viewport — broken on every phone | Blur removed from the header at phone widths; the dock carries its own. Verified by scanning all ancestors for containing-block creators | Low |

### Not fixed — noted as remaining

| ID | Issue | Sev | Why deferred |
|----|-------|-----|--------------|
| R1 | Loading overlay does not trap focus; content behind stays tabbable | Low | Overlay is brief and `role="status"`; a focus trap risks trapping if the API hangs |
| R2 | Icons chunk is 71 kB (27 kB gzipped) — ~60 brand icons for the Skills list | Low | Deliberate trade: the CV's skill list needs them. Halvable by dropping icons from the denser groups |
| R3 | Skills is still 8 groups / ~60 rows | Info | Density is intentional for a reference section; worth watching in user testing |
| R4 | Sparkly, Boardly and StoreFlow still show generated covers, and have no `liveLink` | **Info → now the top remaining item** | Slots, naming convention and a missing-file fallback are in place (see README); only the owner can supply the actual screenshots and demo URLs |
| R5 | Phone menu and skill tabs are verified structurally and behaviourally, but never by a thumb | Info | jsdom has no layout. The sheet width, row spacing and slide feel need a real device |
| R6 | GitHub repos not verified | Info | No Chrome browser connected and github.com is unreachable from the build sandbox, so repo existence and contents are unconfirmed. Connect the Chrome extension and ask, and this can be checked |

---

## 5. Test results

`npm run audit:a11y` renders the real app in jsdom **with the API unreachable**
— the exact state a visitor sees when the free-tier backend is asleep — and
asserts against the resulting DOM.

```
PASS  exactly one <h1> (found 1: "Abdalrahman Hajjo")
PASS  no skipped heading levels
PASS  every link/button/summary has an accessible name (78 checked)
PASS  every <img> declares alt (9 images, 8 decorative)
PASS  every form control has a real <label> (5 controls)
PASS  landmarks: 1 main, 1 banner, 1 contentinfo
PASS  every <nav> is named (2)
PASS  all in-page anchors resolve
PASS  header nav has 8 destinations: Home / About / Projects / Skills /
      Experience / Education / Certifications / Contact
PASS  header nav and footer nav are identical lists
PASS  4 projects use a native <details> disclosure
PASS  all disclosures start collapsed
PASS  every disclosure has a <summary>
PASS  work section renders one <ol> of 8 rows
PASS  row numbers come from CSS, not duplicated text
PASS  category filter is gone — no filter control remains
PASS  every row has a heading
PASS  no live region announces on load
PASS  ticker holds 36 nodes and is hidden from assistive tech
ALL DOM CHECKS PASSED
```

Contrast, computed from the design tokens (all pairs introduced or changed in
this pass):

```
17.14:1  pill hover — ink on paper-3
19.68:1  pill active — paper on ink
13.58:1  pill active hover — paper on ink-soft
11.83:1  pill border on paper-3 (non-text, needs 3:1)
19.68:1  "Current" badge — paper on ink
 5.17:1  skill evidence — ink-mute on paper
13.58:1  disclosure summary — ink-soft on paper
```

Also green: `npm run lint` (includes `eslint-plugin-jsx-a11y`), `npm run build`,
and header/footer/section anchor parity.

### What is *not* validated

Everything above is a **structural** check. None of it is user-tested, and no
analytics exist for this site. Specifically:

- **Expected improvement, untested:** that the disclosure improves scanning, that
  the "Current" badge speeds up finding the present role, that the curated hero
  stack reads better than category names.
- **Visual preference:** the hover/active treatment, the badge styling.
- **Validated:** only the mechanical facts — contrast ratios, DOM structure,
  anchor integrity, heading order, accessible names.

Do not read the PASS list as evidence that the UX is *good*. It is evidence that
a specific set of defects is gone.

---

## 6. Recommended next steps

**User tests (5 people is enough):**

1. Give a recruiter 30 seconds, then ask what this person does and what they'd
   hire them for. Tests hero and information scent.
2. Ask an engineer to pick the most technically impressive project and say why.
   Tests whether the disclosure hides too much.
3. Ask someone to get in touch, on a phone. Tests the contact path end to end.
4. Keyboard-only pass with no mouse.
5. Screen-reader pass (VoiceOver or NVDA) — the one thing the automated harness
   cannot substitute for.

**Analytics worth adding:** CV download, email click, contact form
submit/error, project disclosure open (by project), filter use, scroll depth,
and time to first meaningful action.

---

## 7. Production-readiness

**Strong UX foundation with documented improvements remaining.**

_(Unchanged after the navigation and phone-layout pass: the additions are
structural improvements, not new risk, and the outstanding items in §6 are
still outstanding.)_

The critical and high-severity defects are fixed and verified. What remains is
either a deliberate trade-off (R2), a judgement call better settled by real
users than by argument (R3), or content the owner has to supply (R4). Nothing
outstanding blocks shipping — but the conclusion above is deliberately not
"production-ready", because that claim needs the user validation in §6, and none
of it has been done yet.
