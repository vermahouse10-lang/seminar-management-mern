const router = require('express').Router();
const Evaluation = require('../models/Evaluation');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

router.use(auth);

// Guide records marks and feedback for one review stage (1, 2 or 3)
router.post('/', requireRole('faculty'), async (req, res) => {
  const { studentId, review, marks, feedback } = req.body;
  if (![1, 2, 3].includes(Number(review))) return res.status(400).json({ message: 'review must be 1, 2 or 3' });
  const m = Number(marks);
  if (marks === '' || marks == null || Number.isNaN(m) || m < 0 || m > 100) return res.status(400).json({ message: 'marks must be between 0 and 100' });
  const student = await User.findOne({ _id: studentId, guide: req.user._id });
  if (!student) return res.status(404).json({ message: 'Student is not assigned to you' });
  const ev = await Evaluation.findOneAndUpdate(
    { student: student._id, review: Number(review) },
    { evaluator: req.user._id, marks: m, feedback: feedback || '' },
    { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(201).json(ev);
});

router.get('/mine', requireRole('student'), async (req, res) => {
  res.json(await Evaluation.find({ student: req.user._id }).sort('review'));
});
module.exports = router;
