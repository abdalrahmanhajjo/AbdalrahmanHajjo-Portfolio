import User from '../models/User.js';
import { env } from '../config/env.js';
import { signToken, cookieOptions } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

// POST /api/login  → sets the auth cookie and returns the user.
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  // Same response whether the email or the password is wrong (no user enumeration).
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user._id);
  res.cookie(env.cookieName, token, cookieOptions());
  // Also return the token so a Bearer-header client works if cookies are blocked.
  return res.json({ user: user.toJSON(), token });
});

// POST /api/logout → clears the cookie.
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, { ...cookieOptions(), maxAge: undefined });
  return res.json({ ok: true });
});

// GET /api/me → returns the current user, or 401 if not logged in.
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  return res.json({ user: user.toJSON() });
});
