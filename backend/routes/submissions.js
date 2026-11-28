const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const Submission = require('../models/Submission');
const Topic = require('../models/Topic');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const dir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(dir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ['.ppt', '.pptx'].includes(path.extname(file.originalname).toLowerCase())
      ? cb(null, true) : cb(new Error('Only .ppt or .pptx files are allowed')),
});

router.use(auth);

router.post('/', requireRole('student'), upload.single('file'), async (req, res) => {
  const review = Number(req.body.review);
  if (![2, 3].includes(review)) return res.status(400).json({ message: 'review must be 2 or 3' });
  if (!req.file) return res.status(400).json({ message: 'Attach a PPT file' });
  const approved = await Topic.findOne({ student: req.user._id, status: 'approved' });
  if (!approved) { fs.unlink(req.file.path, () => {}); return res.status(400).json({ message: 'Upload is allowed only after your topic is approved' }); }
  const old = await Submission.findOne({ student: req.user._id, review });
  if (old) fs.unlink(old.filePath, () => {});       // re-upload replaces
  const sub = await Submission.findOneAndUpdate(
    { student: req.user._id, review },
    { filePath: req.file.path, originalName: req.file.originalname, uploadedAt: new Date() },
    { upsert: true, new: true });
  res.status(201).json({ id: sub._id, review, fileName: sub.originalName });
});

router.get('/:id/file', async (req, res) => {
  const sub = await Submission.findById(req.params.id);
  if (!sub) return res.status(404).json({ message: 'Not found' });
  const owner = sub.student.equals(req.user._id);
  let guide = false;
  if (req.user.role === 'faculty') guide = !!(await User.exists({ _id: sub.student, guide: req.user._id }));
  if (!(owner || guide || req.user.role === 'coordinator')) return res.status(403).json({ message: 'Not allowed' });
  res.download(sub.filePath, sub.originalName);
});
module.exports = router;
