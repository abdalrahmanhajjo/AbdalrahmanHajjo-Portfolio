// Zero-config local runner: boots an embedded MongoDB (via mongodb-memory-server)
// with a PERSISTENT data directory, seeds it once, then starts the API. Lets you
// run the full stack locally with no external MongoDB/Docker/Atlas setup.
//
//   npm run dev:local
//
// For real deployments use `npm start` with a proper MONGODB_URI instead.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../.local-mongo-data');
fs.mkdirSync(dataDir, { recursive: true });

console.log('[dev:local] Starting embedded MongoDB (first run downloads a binary)…');
const mongod = await MongoMemoryServer.create({
  instance: { dbName: 'portfolio', dbPath: dataDir, storageEngine: 'wiredTiger', port: 27018 },
});

// Configure env BEFORE importing modules that read it.
process.env.MONGODB_URI = mongod.getUri('portfolio');
process.env.JWT_SECRET = process.env.JWT_SECRET || 'local-dev-secret-change-me';
process.env.OWNER_EMAIL = process.env.OWNER_EMAIL || 'owner@example.com';
process.env.OWNER_PASSWORD = process.env.OWNER_PASSWORD || 'changeme123';
process.env.CLIENT_ORIGINS = process.env.CLIENT_ORIGINS || 'http://localhost:3000';

const { env } = await import('./config/env.js');
const { connectDB } = await import('./config/db.js');
const { createApp } = await import('./app.js');
const { seedAll } = await import('./seed.js');
const User = (await import('./models/User.js')).default;
const mongoose = (await import('mongoose')).default;

await connectDB();

// Seed only when the database is empty, so your edits survive restarts.
//
// "Empty" used to mean "has no users", which is the wrong question. The owner
// account and the portfolio content are written by two different functions and
// can drift apart: once a user exists this branch is never taken again, so a
// database seeded from an older, shorter version of seedData.js stays that way
// forever. The site then renders whatever partial content it has, and nothing
// anywhere says the seed has moved on.
const existingUsers = await User.countDocuments();
if (existingUsers === 0) {
  console.log('[dev:local] Empty database — seeding owner + content…');
  await seedAll();
} else {
  console.log('[dev:local] Existing data found — keeping your edits.');

  // Compare what is stored against what is bundled, and say so. Deliberately a
  // warning and not an automatic re-seed: seedPortfolio() overwrites every
  // section, and silently discarding edits to "help" is worse than a stale
  // count you were told about.
  const Portfolio = (await import('./models/Portfolio.js')).default;
  const { projectsSeed, experienceSeed, skillsSeed } = await import('./seedData.js');

  const stored = await Portfolio.findOne({ key: 'main' }).lean();
  const countSkills = (groups) =>
    (groups ?? []).reduce((n, g) => n + (g.skills?.length ?? 0), 0);

  const gaps = [
    ['projects', stored?.projects?.length ?? 0, projectsSeed.length],
    ['roles', stored?.experience?.length ?? 0, experienceSeed.length],
    ['skills', countSkills(stored?.skills), countSkills(skillsSeed)],
  ].filter(([, have, expected]) => have < expected);

  if (gaps.length > 0) {
    console.warn('\n[dev:local] This database is behind the bundled content:');
    gaps.forEach(([what, have, expected]) =>
      console.warn(`              ${what}: ${have} stored, ${expected} in seedData.js`)
    );
    console.warn('            Run `npm run seed` to replace the content with the');
    console.warn('            bundled version. It overwrites every section, so only');
    console.warn('            do that if you have no edits here worth keeping.\n');
  }
}

// The banner reports what is *configured*. When the database already holds an
// owner — which is the normal case after the first run — the stored password is
// a bcrypt hash from whenever it was last seeded, and OWNER_PASSWORD may have
// been changed since. Printing it unconditionally means confidently showing a
// password that does not work, so say which one is real.
const configuredEmail = (process.env.OWNER_EMAIL || '').toLowerCase().trim();
const storedOwner = await User.findOne().select('email').lean();
const emailMatches = storedOwner && storedOwner.email === configuredEmail;

const app = createApp();
const server = app.listen(env.port, () => {
  console.log('\n────────────────────────────────────────────────');
  console.log(`  API:     http://localhost:${env.port}`);
  if (!storedOwner) {
    console.log(`  Login:   ${process.env.OWNER_EMAIL}`);
    console.log(`  Password:${' '}${process.env.OWNER_PASSWORD}`);
  } else if (emailMatches) {
    console.log(`  Login:   ${storedOwner.email}`);
    console.log('  Password: the OWNER_PASSWORD in server/.env, as of the last');
    console.log('            `npm run seed`. If it has changed since, run');
    console.log('            `npm run owner` to apply the new one.');
  } else {
    console.log(`  Login:   ${storedOwner.email}   ← the account in the database`);
    console.log(`  (server/.env names ${configuredEmail || '(nothing)'}, which does not exist yet.`);
    console.log('   Run `npm run owner` to create or reset it.)');
  }
  console.log('  Note: image upload needs CLOUDINARY_* in server/.env.');
  console.log('────────────────────────────────────────────────\n');
});

/**
 * A failed listen must still stop the embedded MongoDB.
 *
 * Without this the 'error' event is unhandled: Node prints a stack trace and
 * exits, but `mongod` was spawned as a child process and is left running with
 * the data directory locked. The next `npm run dev:local` then fails for a
 * second, unrelated-looking reason.
 *
 * EADDRINUSE is the likeliest failure here and deserves better than a stack
 * trace — on macOS, port 5000 belongs to AirPlay Receiver.
 */
server.on('error', async (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n[dev:local] Port ${env.port} is already in use.`);
    console.error('  • On macOS, port 5000 is AirPlay Receiver (System Settings →');
    console.error('    General → AirDrop & Handoff), so pick another port.');
    console.error('  • Set PORT in server/.env, and point VITE_API_URL in the');
    console.error('    project-root .env at the same port, or the frontend will');
    console.error('    call a server that is not there.');
    console.error(`  • Find what is holding it: lsof -nP -iTCP:${env.port} -sTCP:LISTEN\n`);
  } else {
    console.error('\n[dev:local] Server failed to start:', err.message, '\n');
  }
  await mongoose.disconnect().catch(() => {});
  await mongod.stop().catch(() => {});
  process.exit(1);
});

// Clean shutdown so the embedded Mongo releases the data dir.
const shutdown = async () => {
  console.log('\n[dev:local] Shutting down…');
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
