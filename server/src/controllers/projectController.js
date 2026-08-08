import Portfolio from '../models/Portfolio.js';
import { asyncHandler } from '../middleware/error.js';

// Whitelist of fields a client may set on a project.
//
// This must stay in step with projectSchema. It previously stopped at
// `codeLink`, which meant the seven fields below it — the entire recruiter-
// facing write-up — were accepted by the API, silently dropped, and answered
// with 200. The editor showed "Saved", the owner reloaded, and the text was
// gone, with nothing anywhere to say why. A whitelist that quietly discards
// valid input is worse than no whitelist; if a field belongs in the schema it
// belongs here.
const PROJECT_FIELDS = [
  'title',
  'category',
  'subtitle',
  'description',
  'date',
  'image',
  'tech',
  'liveLink',
  'codeLink',
  'featured',
  'status',
  'role',
  'problem',
  'challenge',
  'features',
  'stack',
];

// Fields typed as [String] in the schema. A comma-separated string is accepted
// for convenience, because that is what a single text input naturally produces.
const LIST_FIELDS = ['tech', 'features'];

const toList = (value) =>
  Array.isArray(value)
    ? value
    : String(value)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

function pickProjectFields(body = {}) {
  const out = {};
  for (const f of PROJECT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, f)) out[f] = body[f];
  }

  for (const f of LIST_FIELDS) {
    if (out[f] != null) out[f] = toList(out[f]);
  }

  // The stack sub-document is five string lists. Anything not named there is
  // dropped by the sub-schema anyway; normalising here keeps the same
  // comma-separated convenience working one level down.
  if (out.stack && typeof out.stack === 'object') {
    out.stack = Object.fromEntries(
      Object.entries(out.stack).map(([key, value]) => [key, toList(value ?? [])])
    );
  }

  if (typeof out.featured === 'string') out.featured = out.featured === 'true';

  return out;
}

// POST /api/projects  (protected) — append a new project.
export const createProject = asyncHandler(async (req, res) => {
  const doc = await Portfolio.getSingleton();
  const fields = pickProjectFields(req.body);

  const maxOrder = doc.projects.reduce((m, p) => Math.max(m, p.order ?? 0), -1);
  doc.projects.push({
    title: 'New Project',
    category: '',
    subtitle: '',
    description: '',
    date: '',
    image: '',
    tech: [],
    liveLink: null,
    codeLink: null,
    featured: false,
    status: '',
    role: '',
    problem: '',
    challenge: '',
    features: [],
    ...fields,
    order: maxOrder + 1,
  });

  await doc.save();
  const created = doc.projects[doc.projects.length - 1];
  res.status(201).json(created.toJSON());
});

// PUT /api/projects/:id  (protected) — update one project.
export const updateProject = asyncHandler(async (req, res) => {
  const doc = await Portfolio.getSingleton();
  const project = doc.projects.id(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  Object.assign(project, pickProjectFields(req.body));
  await doc.save();
  res.json(project.toJSON());
});

// DELETE /api/projects/:id  (protected)
export const deleteProject = asyncHandler(async (req, res) => {
  const doc = await Portfolio.getSingleton();
  const project = doc.projects.id(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  project.deleteOne();
  await doc.save();
  res.json({ ok: true, id: req.params.id });
});

// PUT /api/projects/reorder  (protected) — body: { order: [id1, id2, ...] }
export const reorderProjects = asyncHandler(async (req, res) => {
  const { order } = req.body || {};
  if (!Array.isArray(order)) {
    return res.status(400).json({ error: 'Expected { order: [ids...] }' });
  }

  const doc = await Portfolio.getSingleton();
  const rank = new Map(order.map((id, i) => [String(id), i]));
  doc.projects.forEach((p) => {
    const r = rank.get(String(p._id));
    if (r !== undefined) p.order = r;
  });

  await doc.save();
  const sorted = [...doc.toJSON().projects].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  res.json(sorted);
});
