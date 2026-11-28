const router = require('express').Router();
const Topic = require('../models/Topic');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

router.use(auth);

// Student proposes a topic (max 3 active; title must be unique: first come, first served)
router.post('/', requireRole('student'), async (req, res) => {
  const title = (req.body.title || '').trim();
  if (title.length < 5) return res.status(400).json({ message: 'Give a topic title of at least 5 characters' });
  const mine = await Topic.find({ student: req.user._id, active: true });
  if (mine.some((t) => t.status === 'approved'))
    return res.status(400).json({ message: 'You already have an approved topic' });
  if (mine.length >= 3) return res.status(400).json({ message: 'You can propose at most 3 topics' });
  try {
    const topic = await Topic.create({ student: req.user._id, title, titleKey: title.toLowerCase().replace(/\s+/g, ' ') });
    res.status(201).json(topic);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'This topic is already taken by another student' });
    throw e;
  }
});

router.get('/mine', requireRole('student'), async (req, res) => {
  res.json(await Topic.find({ student: req.user._id }).sort('-createdAt'));
});

// Guide sees topics proposed by their assigned students
router.get('/assigned', requireRole('faculty'), async (req, res) => {
  const students = await User.find({ guide: req.user._id }).select('_id');
  res.json(await Topic.find({ student: { $in: students.map((s) => s._id) }, active: true })
    .populate('student', 'name email').sort('-createdAt'));
});

// Guide approves or rejects (domain relevance)
router.patch('/:id/decision', requireRole('faculty'), async (req, res) => {
  const { decision } = req.body;
  if (!['approved', 'rejected'].includes(decision)) return res.status(400).json({ message: 'decision must be approved or rejected' });
  const topic = await Topic.findById(req.params.id).populate('student');
  if (!topic || !topic.student.guide || !topic.student.guide.equals(req.user._id))
    return res.status(404).json({ message: 'Topic not found among your students' });
  if (topic.status !== 'pending') return res.status(400).json({ message: 'Topic already decided' });
  topic.status = decision;
  topic.active = decision === 'approved';           // rejected topics free the title
  await topic.save();
  if (decision === 'approved')                        // other proposals of this student are released
    await Topic.updateMany({ student: topic.student._id, status: 'pending' }, { status: 'withdrawn', active: false });
  res.json({ message: `Topic ${decision}` });
});
module.exports = router;
