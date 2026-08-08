import mongoose from 'mongoose';

const { Schema } = mongoose;

// Contact-form submissions. Stored rather than emailed so a message is never
// lost to a mail misconfiguration; the owner reads them from the database (or
// wires an email hook on top of the controller later).
const messageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 5000 },

    // Light abuse triage, not tracking.
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ createdAt: -1 });

export default mongoose.model('Message', messageSchema);
