const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'faculty', 'coordinator'], required: true },
  guide: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // for students
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
