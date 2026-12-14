// First-boot setup for hosts with no shell (e.g. Render's free plan).
//
// `npm run seed` needs a terminal on the server, which free hosting does not
// give you. So the API does the two things a fresh deployment needs on its own,
// every time it starts, and both are safe to repeat:
//
//   1. Owner login — if OWNER_EMAIL and OWNER_PASSWORD are set, make sure that
//      account exists and accepts that password. The environment is the source
//      of truth: change OWNER_PASSWORD in the host dashboard and redeploy to
//      change the login. An account that already matches is left untouched.
//   2. Content — only when the database has no portfolio document at all. Once
//      content exists it is never overwritten here, so edits made on the live
//      site survive restarts and redeploys.
import { env } from './config/env.js';
import User from './models/User.js';
import Portfolio from './models/Portfolio.js';
import { seedOwner, seedPortfolio } from './seed.js';

export async function bootstrap() {
  const email = (env.ownerEmail || '').toLowerCase().trim();
  const password = env.ownerPassword;

  if (email && password) {
    const user = await User.findOne({ email });
    const ok = user ? await user.verifyPassword(password) : false;
    if (!ok) await seedOwner({ email, password });
  } else {
    console.warn('[bootstrap] OWNER_EMAIL / OWNER_PASSWORD not set — owner login unchanged.');
  }

  if ((await Portfolio.countDocuments()) === 0) {
    console.log('[bootstrap] Empty database — loading the starting content.');
    await seedPortfolio();
  }
}
