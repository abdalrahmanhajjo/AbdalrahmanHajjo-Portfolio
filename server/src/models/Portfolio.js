import mongoose from 'mongoose';

const { Schema } = mongoose;

// A project is the one collection-like entity with dedicated CRUD endpoints,
// so it gets a real sub-schema (and its own _id) for stable referencing.
const projectSchema = new Schema(
  {
    title: { type: String, default: '' },
    category: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    date: { type: String, default: '' },
    image: { type: String, default: '' },
    tech: { type: [String], default: [] },
    liveLink: { type: String, default: null },
    codeLink: { type: String, default: null },
    order: { type: Number, default: 0 }, // drives drag-and-drop ordering

    // Recruiter-facing depth. Empty values are hidden by the UI.
    featured: { type: Boolean, default: false },
    status: { type: String, default: '' },
    role: { type: String, default: '' },
    problem: { type: String, default: '' },
    challenge: { type: String, default: '' },
    features: { type: [String], default: [] },
    stack: {
      type: new Schema(
        {
          frontend: { type: [String], default: [] },
          backend: { type: [String], default: [] },
          database: { type: [String], default: [] },
          auth: { type: [String], default: [] },
          deployment: { type: [String], default: [] },
        },
        { _id: false }
      ),
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// The portfolio is a singleton document holding every editable section. The
// nested sections use Mixed so the inline editor can reshape arbitrary fields
// without a migration; projects stay strongly typed for their CRUD routes.
const portfolioSchema = new Schema(
  {
    // Marks the single owned document. Always "main".
    key: { type: String, default: 'main', unique: true, index: true },

    profile: { type: Schema.Types.Mixed, default: {} },
    hero: { type: Schema.Types.Mixed, default: {} },
    about: { type: Schema.Types.Mixed, default: {} },
    experience: { type: Schema.Types.Mixed, default: [] },
    education: { type: Schema.Types.Mixed, default: [] },
    skills: { type: Schema.Types.Mixed, default: [] },
    stats: { type: Schema.Types.Mixed, default: [] },
    certifications: { type: Schema.Types.Mixed, default: [] },
    contact: { type: Schema.Types.Mixed, default: {} },
    footer: { type: Schema.Types.Mixed, default: {} },
    site: { type: Schema.Types.Mixed, default: {} },

    projects: { type: [projectSchema], default: [] },
  },
  { timestamps: true, minimize: false }
);

portfolioSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

// Fetch-or-create helper so the public GET always returns a usable document.
portfolioSchema.statics.getSingleton = async function getSingleton() {
  let doc = await this.findOne({ key: 'main' });
  if (!doc) doc = await this.create({ key: 'main' });
  return doc;
};

export default mongoose.model('Portfolio', portfolioSchema);
