// First-boot setup for hosts with no shell (e.g. Render's free plan).
//
// `npm run seed` needs a terminal on the server, which free hosting does not
// give you. So the API does what a deployment needs on its own, every time it
// starts. Each step is safe to repeat:
//
//   1. Owner login — if OWNER_EMAIL and OWNER_PASSWORD are set, make sure that
//      account exists and accepts that password. The environment is the source
//      of truth: change OWNER_PASSWORD in the host dashboard and redeploy to
//      change the login. An account that already matches is left untouched.
//
//   2. Content — src/data/fallback.js is the single source of truth for site
//      copy (mirrored into seedData.js by `npm run sync-seed`). A fingerprint of
//      that content is stored in the `meta` collection. The content is loaded
//      when the database has none, or when the fingerprint no longer matches —
//      that is, only when the copy in the code has actually changed since the
//      last load. Restarts and redeploys with the same copy change nothing.
//
//      Consequence worth knowing: an edit made inline on the live site lasts
//      until the next deploy that changes fallback.js. Put lasting changes in
//      fallback.js; set SEED_ON_CHANGE=false to turn this step off entirely.
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import User from './models/User.js';
import Portfolio from './models/Portfolio.js';
import * as seeds from './seedData.js';
import { seedOwner, seedPortfolio } from './seed.js';

const SEED_KEY = 'content-seed';

function contentFingerprint() {
  const ordered = Object.keys(seeds)
    .sort()
    .map((k) => [k, seeds[k]]);
  return crypto.createHash('sha256').update(JSON.stringify(ordered)).digest('hex');
}

async function ensureOwner() {
  const email = (env.ownerEmail || '').toLowerCase().trim();
  const password = env.ownerPassword;
  if (!email || !password) {
    console.warn('[bootstrap] OWNER_EMAIL / OWNER_PASSWORD not set — owner login unchanged.');
    return;
  }
  const user = await User.findOne({ email });
  if (user && (await user.verifyPassword(password))) return;
  await seedOwner({ email, password });
}

async function ensureContent() {
  const meta = mongoose.connection.collection('meta');
  const fingerprint = contentFingerprint();
  const hasContent = (await Portfolio.countDocuments()) > 0;
  const stored = await meta.findOne({ key: SEED_KEY });

  if (hasContent && process.env.SEED_ON_CHANGE === 'false') return;
  if (hasContent && stored?.fingerprint === fingerprint) return;

  console.log(
    hasContent
      ? '[bootstrap] Bundled content changed since the last load — reloading it.'
      : '[bootstrap] Empty database — loading the starting content.'
  );
  await seedPortfolio();
  await meta.updateOne(
    { key: SEED_KEY },
    { $set: { key: SEED_KEY, fingerprint, loadedAt: new Date() } },
    { upsert: true }
  );
}

export async function bootstrap() {
  await ensureOwner();
  await ensureContent();
}
