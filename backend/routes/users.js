const router = require('express').Router();
const User = require('../models/User');
const Topic = require('../models/Topic');
const Submission = require('../models/Submission');
const Evaluation = require('../models/Evaluation');
const { auth, requireRole } = require('../middleware/auth');

router.use(auth, requireRole('coordinator'));

router.get('/', async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  res.json(await User.find(filter).select('-password').populate('guide', 'name'));
});

// Pair a student with a guide (faculty)
router.patch('/:id/guide', async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  if (req.body.guideId) {
    const guide = await User.findOne({ _id: req.body.guideId, role: 'faculty' });
    if (!guide) return res.status(400).json({ message: 'Guide must be a faculty user' });
  }
  student.guide = req.body.guideId || null;
  await student.save();
  res.json({ message: 'Guide updated' });
});

router.delete('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'coordinator') return res.status(400).json({ message: 'Cannot delete a coordinator' });
  await Promise.all([
    Topic.deleteMany({ student: user._id }),
    Submission.deleteMany({ student: user._id }),
    Evaluation.deleteMany({ student: user._id }),
    user.deleteOne(),
  ]);
  res.json({ message: 'User deleted' });
});
module.exports = router;
