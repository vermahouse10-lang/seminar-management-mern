const mongoose = require('mongoose');
const topicSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  titleKey: { type: String, required: true },       // lowercase title, used for uniqueness
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'withdrawn'], default: 'pending' },
  active: { type: Boolean, default: true },          // pending/approved topics hold the title
}, { timestamps: true });

// First-come-first-served: only one ACTIVE topic per title across all students.
topicSchema.index({ titleKey: 1 }, { unique: true, partialFilterExpression: { active: true } });
module.exports = mongoose.model('Topic', topicSchema);
