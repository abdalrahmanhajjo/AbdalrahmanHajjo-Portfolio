// Regenerate server/src/seedData.js from the bundled client content in
// src/data/fallback.js, so the offline fallback and the database seed can never
// drift apart.
//
// Usage:  npm run sync-seed
//
// fallback.js is the single source of truth for site copy. Edit that file (or
// edit the live site, which writes to the database), never seedData.js.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import fallbackPortfolio from '../src/data/fallback.js';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, '../server/src/seedData.js');

const S = (value) => JSON.stringify(value, null, 2);

// Mongo assigns its own _id, so the seed-only identifiers are dropped.
const projects = fallbackPortfolio.projects.map(({ _id, ...rest }) => rest);

const output = `// Canonical seed content for the database.
//
// GENERATED MIRROR — this file is the server-side copy of the bundled client
// content in ../../src/data/fallback.js, which is itself derived from the CV
// (public/cv.pdf). The two must stay identical so a visitor sees the same site
// whether the API is up or asleep. Regenerate with: npm run sync-seed (root).
//
// Editing the live site later overwrites this in the database; this is only the
// starting point.

export const profileSeed = ${S(fallbackPortfolio.profile)};

export const heroSeed = ${S(fallbackPortfolio.hero)};

export const aboutSeed = ${S(fallbackPortfolio.about)};

export const experienceSeed = ${S(fallbackPortfolio.experience)};

export const educationSeed = ${S(fallbackPortfolio.education)};

export const skillsSeed = ${S(fallbackPortfolio.skills)};

export const statsSeed = ${S(fallbackPortfolio.stats)};

export const certificationsSeed = ${S(fallbackPortfolio.certifications)};

export const contactSeed = ${S(fallbackPortfolio.contact)};

// Site-wide bits of copy that used to be hard-coded in the JSX (the brand/logo
// text and the section headers).
export const siteSeed = ${S(fallbackPortfolio.site)};

export const footerSeed = ${S(fallbackPortfolio.footer)};

// Seeded projects. The \`_id\` field is dropped here — Mongo assigns its own.
export const projectsSeed = ${S(projects)};
`;

writeFileSync(target, output);
console.log(`[sync-seed] wrote ${target} (${output.length} bytes)`);
