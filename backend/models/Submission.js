const mongoose = require('mongoose');
const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  review: { type: Number, enum: [2, 3], required: true },
  filePath: { type: String, required: true },
  originalName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});
submissionSchema.index({ student: 1, review: 1 }, { unique: true });
module.exports = mongoose.model('Submission', submissionSchema);
