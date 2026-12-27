const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const TeacherFeedback = require('../models/TeacherFeedback');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const Teacher = require('../models/Teacher');
const User = require('../models/User');
const { sameId } = require('../utils/access');
const { getClassTeacherUserIds } = require('../utils/teacherScope');
const { istDateString } = require('../utils/time');
const { wrap, fail } = require('../utils/wrap');

const MIN_ANSWERS = 3; // a teacher sees a month only after this many answers, so nobody can be guessed
const PARTS = ['teaching', 'doubts', 'punctuality'];
const thisMonth = () => istDateString().slice(0, 7);
const round = (n) => Math.round(n * 10) / 10;

async function ownStudent(req) {
  const student = await Student.findOne({ userId: req.user.id });
  if (!student) throw fail(404, 'Student profile not found');
  return student;
}

function average(rows) {
  const out = { count: rows.length };
  PARTS.forEach(p => { out[p] = round(rows.reduce((s, r) => s + r[p], 0) / rows.length); });
  out.overall = round(rows.reduce((s, r) => s + PARTS.reduce((a, p) => a + r[p], 0) / PARTS.length, 0) / rows.length);
  return out;
}

// Student: their teachers and what they answered this month
router.get('/my-teachers', auth, roleAuth('student'), wrap(async (req, res) => {
  const student = await ownStudent(req);
  const month = thisMonth();
  const teacherIds = await getClassTeacherUserIds(student.classId);
  const [users, profiles, subjects, given] = await Promise.all([
    User.find({ _id: { $in: teacherIds }, role: 'teacher' }).select('name').sort({ name: 1 }),
    Teacher.find({ userId: { $in: teacherIds } }).select('userId subjects').populate('subjects', 'name'),
    Subject.find({ teacherId: { $in: teacherIds } }).select('name teacherId'),
    TeacherFeedback.find({ studentId: student._id, month }).select('-studentId'),
  ]);
  res.json({
    month,
    teachers: users.map(u => ({
      _id: u._id,
      name: u.name,
      subjects: [...new Set([
        ...(profiles.find(p => sameId(p.userId, u._id))?.subjects || []).map(s => s.name),
        ...subjects.filter(s => sameId(s.teacherId, u._id)).map(s => s.name),
      ])],
      feedback: given.find(g => sameId(g.teacherId, u._id)) || null,
    })),
  });
}));

router.put('/:teacherId', auth, roleAuth('student'), wrap(async (req, res) => {
  const student = await ownStudent(req);
  const { teacherId } = req.params;
  if (!(await getClassTeacherUserIds(student.classId)).includes(teacherId)) throw fail(403, 'This teacher does not teach your class');
  const set = { comment: typeof req.body.comment === 'string' ? req.body.comment.trim().slice(0, 500) : '' };
  PARTS.forEach(p => {
    const n = Number(req.body[p]);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw fail(400, 'Please give 1 to 5 stars for every question');
    set[p] = n;
  });
  const saved = await TeacherFeedback.findOneAndUpdate(
    { teacherId, studentId: student._id, month: thisMonth() }, { $set: set }, { new: true, upsert: true, setDefaultsOnInsert: true },
  ).select('-studentId');
  res.json(saved);
}));

// Teacher: own monthly averages only. Comments go to the admin.
router.get('/me', auth, roleAuth('teacher'), wrap(async (req, res) => {
  const rows = await TeacherFeedback.find({ teacherId: req.user.id }).lean();
  const months = [...new Set(rows.map(r => r.month))].sort().reverse().slice(0, 12);
  res.json({
    minAnswers: MIN_ANSWERS,
    months: months.map(month => {
      const list = rows.filter(r => r.month === month);
      return list.length >= MIN_ANSWERS ? { month, ...average(list) } : { month, count: list.length, hidden: true };
    }),
  });
}));

// Admin: every teacher for a month, comments without names
router.get('/', auth, roleAuth('admin'), wrap(async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month || '') ? req.query.month : thisMonth();
  const rows = await TeacherFeedback.find({ month }).populate('teacherId', 'name').lean();
  const byTeacher = new Map();
  rows.filter(r => r.teacherId).forEach(r => {
    const k = String(r.teacherId._id);
    if (!byTeacher.has(k)) byTeacher.set(k, []);
    byTeacher.get(k).push(r);
  });
  res.json({
    month,
    teachers: [...byTeacher.entries()].map(([id, list]) => ({
      _id: id, name: list[0].teacherId.name, ...average(list), comments: list.map(r => r.comment).filter(Boolean).sort(),
    })).sort((a, b) => b.overall - a.overall),
  });
}));

module.exports = router;
