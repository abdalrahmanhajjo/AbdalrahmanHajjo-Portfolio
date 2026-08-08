// Create or reset the owner account, and nothing else.
//
//   npm run owner
//
// This exists because `npm run seed` is the wrong tool for a forgotten
// password: seedAll() also calls seedPortfolio(), which overwrites every
// content section from seedData.js. Locally that discards whatever you edited
// through the site since the last `npm run sync-seed`; against production it
// would discard the live content outright. Resetting a password should not be
// able to do that, so this touches the users collection only.
//
// Finding the database is shared with `npm run seed` — see
// config/connectAnywhere.js for why MONGODB_URI alone is not enough locally.
import dotenv from 'dotenv';
import { connectAnywhere } from './config/connectAnywhere.js';

dotenv.config();

const email = (process.env.OWNER_EMAIL || '').toLowerCase().trim();
const password = process.env.OWNER_PASSWORD;

if (!email || !password) {
  console.error('[owner] Set OWNER_EMAIL and OWNER_PASSWORD in server/.env first.');
  process.exit(1);
}

if (password.length < 8) {
  console.error('[owner] OWNER_PASSWORD is shorter than 8 characters. Pick a longer one.');
  process.exit(1);
}

/**
 * Refuse placeholders.
 *
 * A length check catches nothing here: `<the password you want>` is 23
 * characters and sails through, and the script then cheerfully sets it as a
 * real password. Copying setup instructions into .env without editing them is
 * the single most likely way this file goes wrong, and the failure is silent —
 * login works, so nothing ever tells you.
 */
const PLACEHOLDER = [
  /[<>]/, // angle brackets never belong in a password anyone typed on purpose
  /^change[- _]?(this|me)/i,
  /^your[- _]/i,
  /^(password|changeme\d*)$/i,
];

if (PLACEHOLDER.some((re) => re.test(password))) {
  console.error(`[owner] OWNER_PASSWORD is still a placeholder: ${password}`);
  console.error('        Open server/.env and replace it with a real password,');
  console.error('        then run this again.');
  process.exit(1);
}

// Same trap, one line up.
if (/[<>]/.test(email) || /^you@example\.com$/i.test(email)) {
  console.error(`[owner] OWNER_EMAIL is still a placeholder: ${email}`);
  process.exit(1);
}

const teardown = await connectAnywhere();

try {
  // Imported after the connection so the model binds to it.
  const User = (await import('./models/User.js')).default;

  let user = await User.findOne({ email });
  const existed = Boolean(user);
  if (!user) user = new User({ email, name: 'Owner' });

  await user.setPassword(password);
  await user.save();

  const others = await User.countDocuments({ email: { $ne: email } });

  console.log(
    existed
      ? `[owner] Password reset for ${email}`
      : `[owner] Created owner account ${email}`
  );
  if (others > 0) {
    // Login is per-account, so a stale account is a second working key to the
    // site — worth naming rather than leaving to be discovered.
    const list = await User.find({ email: { $ne: email } }).select('email').lean();
    console.warn(
      `[owner] Note: ${others} other account(s) can also log in: ` +
        list.map((u) => u.email).join(', ')
    );
  }
  console.log('[owner] Portfolio content was not touched.');
} finally {
  await teardown();
}
