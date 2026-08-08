import Portfolio from '../models/Portfolio.js';
import { asyncHandler } from '../middleware/error.js';

// Sections that the inline editor is allowed to write. `projects` is excluded
// on purpose — it has its own CRUD routes to avoid clobbering concurrent edits.
const EDITABLE_SECTIONS = [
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

// GET /api/portfolio  (public)
export const getPortfolio = asyncHandler(async (_req, res) => {
  const doc = await Portfolio.getSingleton();
  // Return projects already sorted by their display order.
  const json = doc.toJSON();
  json.projects = [...(json.projects || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  res.json(json);
});

// PUT /api/portfolio  (protected) — partial update of one or more sections.
export const updatePortfolio = asyncHandler(async (req, res) => {
  const doc = await Portfolio.getSingleton();
  const body = req.body || {};

  let touched = false;
  for (const section of EDITABLE_SECTIONS) {
    if (Object.prototype.hasOwnProperty.call(body, section)) {
      doc[section] = body[section];
      doc.markModified(section); // required for Mixed-typed fields
      touched = true;
    }
  }

  if (!touched) {
    return res.status(400).json({ error: 'No editable sections supplied' });
  }

  await doc.save();
  res.json(doc.toJSON());
});
