const mongoose = require('mongoose');
const evaluationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  evaluator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  review: { type: Number, enum: [1, 2, 3], required: true },
  marks: { type: Number, min: 0, max: 100, required: true },
  feedback: { type: String, default: '' },
}, { timestamps: true });
evaluationSchema.index({ student: 1, review: 1 }, { unique: true });
module.exports = mongoose.model('Evaluation', evaluationSchema);
