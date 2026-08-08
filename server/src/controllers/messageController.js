import Message from '../models/Message.js';
import { asyncHandler } from '../middleware/error.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LIMITS = {
  name: [2, 120],
  subject: [3, 200],
  body: [10, 5000],
};

// Server-side validation mirrors the client rules. The client copy is a
// convenience; this is the one that actually protects the database.
function validate({ name, email, subject, body }) {
  const errors = {};
  const check = (field, value) => {
    const [min, max] = LIMITS[field];
    const v = (value ?? '').trim();
    if (v.length < min) errors[field] = `Please enter at least ${min} characters.`;
    else if (v.length > max) errors[field] = `Please keep this under ${max} characters.`;
  };

  check('name', name);
  check('subject', subject);
  check('body', body);

  const e = (email ?? '').trim();
  if (!e) errors.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(e)) errors.email = 'That does not look like a valid email address.';

  return errors;
}

// POST /api/contact  (public, rate-limited in routes/contact.js)
export const createMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, body, website } = req.body || {};

  // Honeypot: a real person never fills a field that is hidden from them.
  // Respond 200 so a bot cannot tell it was rejected.
  if (website) {
    return res.status(201).json({ ok: true });
  }

  const errors = validate({ name, email, subject, body });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Some fields need attention.',
      fields: errors,
    });
  }

  await Message.create({
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    body: body.trim(),
    ip: req.ip ?? '',
    userAgent: (req.get('user-agent') ?? '').slice(0, 300),
  });

  res.status(201).json({ ok: true });
});

// GET /api/contact  (protected) — the owner's inbox.
export const listMessages = asyncHandler(async (_req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200);
  res.json(messages);
});
