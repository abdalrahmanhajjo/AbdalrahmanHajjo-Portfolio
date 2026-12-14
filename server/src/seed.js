// Seeding logic: creates the single owner account and the portfolio document
// from the canonical content in seedData.js.
//
// CLI usage (connects + disconnects):  npm run seed
// Programmatic usage (e.g. tests):     import { seedAll } from './seed.js'
//
import { env } from './config/env.js';
import User from './models/User.js';
import Portfolio from './models/Portfolio.js';
import {
  profileSeed,
  heroSeed,
  aboutSeed,
  experienceSeed,
  educationSeed,
  skillsSeed,
  statsSeed,
  certificationsSeed,
  contactSeed,
  footerSeed,
  siteSeed,
  projectsSeed,
} from './seedData.js';

export async function seedOwner({ email, password } = {}) {
  const ownerEmail = (email || env.ownerEmail || '').toLowerCase().trim();
  const ownerPassword = password || env.ownerPassword;
  if (!ownerEmail || !ownerPassword) {
    console.warn('[seed] OWNER_EMAIL / OWNER_PASSWORD not set — skipping owner creation.');
    return null;
  }
  let user = await User.findOne({ email: ownerEmail });
  if (user) {
    await user.setPassword(ownerPassword);
    await user.save();
    console.log(`[seed] Owner already existed — password reset for ${ownerEmail}`);
  } else {
    user = new User({ email: ownerEmail, name: 'Owner' });
    await user.setPassword(ownerPassword);
    await user.save();
    console.log(`[seed] Created owner account: ${ownerEmail}`);
  }
  return user;
}

export async function seedPortfolio() {
  const doc = await Portfolio.getSingleton();
  doc.profile = profileSeed;
  doc.hero = heroSeed;
  doc.about = aboutSeed;
  doc.experience = experienceSeed;
  doc.education = educationSeed;
  doc.skills = skillsSeed;
  doc.stats = statsSeed;
  doc.certifications = certificationsSeed;
  doc.contact = contactSeed;
  doc.footer = footerSeed;
  doc.site = siteSeed;
  doc.projects = projectsSeed.map((p, i) => ({ ...p, order: i }));

  // Every Mixed-typed section, without exception.
  //
  // This list used to name eight of the eleven, silently omitting `profile`,
  // `experience` and `education`. Mongoose cannot diff a Schema.Types.Mixed
  // path, so an unmarked section is a section it may decide has not changed —
  // and the failure mode is the worst kind: `save()` resolves, the seed logs
  // success, and the data is not there. Keeping the array derived from one
  // literal means adding a section to the schema cannot leave it off this list.
  const MIXED_SECTIONS = [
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
  MIXED_SECTIONS.forEach((s) => doc.markModified(s));

  await doc.save();

  // Report what actually landed, not what was sent. A count read back off the
  // saved document is the only line here that could have caught the bug above.
  const saved = await Portfolio.getSingleton();
  console.log(
    `[seed] Portfolio seeded: ${saved.projects.length} projects, ` +
      `${(saved.experience ?? []).length} roles, ` +
      `${(saved.education ?? []).length} education entries, ` +
      `${(saved.skills ?? []).reduce((n, g) => n + (g.skills?.length ?? 0), 0)} skills, ` +
      `${(saved.certifications ?? []).length} certification groups.`
  );
  return doc;
}

export async function seedAll(opts) {
  await seedOwner(opts);
  await seedPortfolio();
}

// CLI entry: run only when executed directly (not when imported).
//
// Uses connectAnywhere() rather than connectDB(): local development runs an
// embedded MongoDB on port 27018, so honouring MONGODB_URI alone meant
// `npm run seed` failed with ECONNREFUSED on 27017 — a port nothing in this
// project ever listens on — while the database sat in ../.local-mongo-data.
const isCli = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isCli) {
  (async () => {
    // Imported here, not at the top: connectAnywhere pulls in
    // mongodb-memory-server, a devDependency that is not installed in
    // production, and the server imports this module at boot (bootstrap.js).
    const { connectAnywhere } = await import('./config/connectAnywhere.js');
    const teardown = await connectAnywhere();
    try {
      await seedAll();
      console.log('[seed] Done.');
    } finally {
      await teardown();
    }
    process.exit(0);
  })().catch((err) => {
    console.error('[seed] Failed:', err.message);
    process.exit(1);
  });
}
