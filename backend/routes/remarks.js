const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Remark = require('../models/Remark');
const Student = require('../models/Student');
const { notifyMany } = require('../utils/notify');
const { getAccessibleStudent, getParentUsers, isObjectId } = require('../utils/access');
const { getTeacherClassIds } = require('../utils/teacherScope');
const { wrap, fail } = require('../utils/wrap');

const giver = roleAuth('teacher', 'admin');
const scope = async (req) => (req.user.role === 'admin' ? {} : { classId: { $in: await getTeacherClassIds(req.user.id) } });

router.get('/students', auth, giver, wrap(async (req, res) => {
  res.json(await Student.find(await scope(req)).select('name classId batchId').populate('classId', 'name').populate('batchId', 'name').sort({ name: 1 }));
}));

router.post('/', auth, giver, wrap(async (req, res) => {
  const { studentId, kind, reason } = req.body;
  const student = isObjectId(studentId) && await Student.findOne({ $and: [{ _id: studentId }, await scope(req)] });
  if (!student) throw fail(404, 'Student not found in your classes');
  const note = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
  if (kind === 'concern' && !note) throw fail(400, 'Please write what happened');
  const remark = await Remark.create({ studentId: student._id, byId: req.user.id, kind, reason, note });
  const people = [student.userId, ...(await getParentUsers(student)).map(p => p._id)];
  const title = kind === 'star' ? `⭐ ${student.name} got a star` : `Teacher's note about ${student.name}`;
  await notifyMany(req.io, people.map(recipient => ({ recipient, title, message: note || 'Open Stars & remarks to see it.', type: 'academic', email: kind === 'concern' })));
  res.status(201).json(remark);
}));

// What I gave (admin: everything)
router.get('/given', auth, giver, wrap(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { byId: req.user.id };
  res.json(await Remark.find(filter).populate({ path: 'studentId', select: 'name classId', populate: { path: 'classId', select: 'name' } }).populate('byId', 'name').sort({ createdAt: -1 }).limit(200));
}));

router.get('/mine', auth, roleAuth('student', 'parent'), wrap(async (req, res) => {
  const student = req.user.role === 'student' ? await Student.findOne({ userId: req.user.id }) : await getAccessibleStudent(req, res, req.query.studentId);
  if (res.headersSent) return;
  if (!student) throw fail(404, 'Student profile not found');
  const [stars, list] = await Promise.all([
    Remark.countDocuments({ studentId: student._id, kind: 'star' }),
    Remark.find({ studentId: student._id }).populate('byId', 'name').sort({ createdAt: -1 }).limit(100),
  ]);
  res.json({ stars, list });
}));

router.delete('/:id', auth, giver, wrap(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') filter.byId = req.user.id;
  const gone = isObjectId(req.params.id) && await Remark.findOneAndDelete(filter);
  if (!gone) throw fail(404, 'Remark not found');
  res.json({ message: 'Removed' });
}));

module.exports = router;
