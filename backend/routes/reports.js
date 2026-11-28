const router = require('express').Router();
const User = require('../models/User');
const Topic = require('../models/Topic');
const Submission = require('../models/Submission');
const Evaluation = require('../models/Evaluation');
const { auth, requireRole } = require('../middleware/auth');

router.use(auth);

async function buildRows(students) {
  const ids = students.map((s) => s._id);
  const [topics, subs, evals] = await Promise.all([
    Topic.find({ student: { $in: ids }, active: true }),
    Submission.find({ student: { $in: ids } }),
    Evaluation.find({ student: { $in: ids } }).sort('review'),
  ]);
  return students.map((s) => {
    const own = (list) => list.filter((x) => x.student.equals(s._id));
    const t = own(topics), e = own(evals);
    return {
      student: { id: s._id, name: s.name, email: s.email },
      guide: s.guide ? { id: s.guide._id, name: s.guide.name } : null,
      topics: t.map((x) => ({ id: x._id, title: x.title, status: x.status })),
      approvedTopic: (t.find((x) => x.status === 'approved') || {}).title || null,
      submissions: own(subs).map((x) => ({ id: x._id, review: x.review, fileName: x.originalName })),
      evaluations: e.map((x) => ({ review: x.review, marks: x.marks, feedback: x.feedback })),
      totalMarks: e.reduce((sum, x) => sum + x.marks, 0),
    };
  });
}

// Coordinator: aggregated report for all students
router.get('/summary', requireRole('coordinator'), async (req, res) => {
  const students = await User.find({ role: 'student' }).populate('guide', 'name');
  const rows = await buildRows(students);
  res.json({
    totals: {
      students: rows.length,
      withGuide: rows.filter((r) => r.guide).length,
      topicApproved: rows.filter((r) => r.approvedTopic).length,
      fullyEvaluated: rows.filter((r) => r.evaluations.length === 3).length,
    },
    rows,
  });
});

// Faculty: only their assigned students
router.get('/my-students', requireRole('faculty'), async (req, res) => {
  const students = await User.find({ role: 'student', guide: req.user._id }).populate('guide', 'name');
  res.json(await buildRows(students));
});
module.exports = router;
