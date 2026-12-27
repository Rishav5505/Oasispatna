const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Exam = require('../models/Exam');
const SeatPlan = require('../models/SeatPlan');
const Student = require('../models/Student');
const User = require('../models/User');
const { notifyMany } = require('../utils/notify');
const { getAccessibleStudent, isObjectId, sameId } = require('../utils/access');
const { istDateString } = require('../utils/time');
const { isTime } = require('../utils/ptmSlots');
const { wrap, fail } = require('../utils/wrap');
const { mailFamilies } = require('../utils/mailer');
const { dropWaiting } = require('../utils/mailQueue');
const { clock } = require('../utils/pdf');

const findExam = async (id) => {
  const exam = isObjectId(id) && await Exam.findById(id).populate('classId', 'name').populate('subjects', 'name');
  if (!exam) throw fail(404, 'Exam not found');
  return exam;
};
const planView = (examId) => SeatPlan.findOne({ examId }).populate({ path: 'seats.studentId', select: 'name fatherName batchId', populate: { path: 'batchId', select: 'name' } });

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

router.get('/exam/:examId', auth, roleAuth('admin'), wrap(async (req, res) => {
  const exam = await findExam(req.params.examId);
  const [plan, students] = await Promise.all([planView(exam._id), Student.countDocuments({ classId: exam.classId?._id || null })]);
  res.json({ exam, plan, students });
}));

// Makes roll numbers (by name) and mixed-up seats. Doing it again makes a new draft.
router.post('/exam/:examId', auth, roleAuth('admin'), wrap(async (req, res) => {
  const { startTime, endTime } = req.body;
  if (!isTime(startTime) || !isTime(endTime) || endTime <= startTime) throw fail(400, 'End time must be after start time');
  const rooms = (Array.isArray(req.body.rooms) ? req.body.rooms : [])
    .map(r => ({ name: String(r?.name || '').trim().slice(0, 40), seats: Number(r?.seats) })).filter(r => r.name);
  if (!rooms.length) throw fail(400, 'Add at least one room');
  if (rooms.some(r => !Number.isInteger(r.seats) || r.seats < 1 || r.seats > 500)) throw fail(400, 'Seats in a room must be 1 to 500');
  if (new Set(rooms.map(r => r.name.toLowerCase())).size !== rooms.length) throw fail(400, 'Two rooms have the same name');
  const exam = await findExam(req.params.examId);
  if (!exam.classId) throw fail(400, 'This exam has no class');
  const students = await Student.find({ classId: exam.classId._id }).select('name').sort({ name: 1, _id: 1 });
  if (!students.length) throw fail(400, 'No students in this class');
  const places = rooms.flatMap(r => Array.from({ length: r.seats }, (_, i) => ({ room: r.name, seat: i + 1 })));
  if (places.length < students.length) throw fail(400, `${students.length} students but only ${places.length} seats. Add a room.`);

  const year = istDateString(exam.date).slice(2, 4);
  const rolls = new Map(students.map((s, i) => [String(s._id), `${year}${String(i + 1).padStart(3, '0')}`]));
  const seats = shuffle(students).map((s, i) => ({ studentId: s._id, rollNo: rolls.get(String(s._id)), ...places[i] }));
  await SeatPlan.findOneAndUpdate({ examId: exam._id }, {
    $set: { startTime, endTime, rooms, seats, instructions: String(req.body.instructions || '').trim().slice(0, 1000), published: false },
  }, { upsert: true, runValidators: true });
  await dropWaiting('admit', exam._id); // unsent mails carry the old seats
  res.json({ exam, plan: await planView(exam._id), students: students.length });
}));

router.post('/exam/:examId/publish', auth, roleAuth('admin'), wrap(async (req, res) => {
  const exam = await findExam(req.params.examId);
  const plan = await SeatPlan.findOneAndUpdate({ examId: exam._id }, { $set: { published: true } });
  if (!plan) throw fail(404, 'Make the seating plan first');
  if (!plan.published) {
    const students = await Student.find({ _id: { $in: plan.seats.map(s => s.studentId) } }).select('userId parentId');
    const parents = await User.find({ role: 'parent', studentId: { $in: students.map(s => s._id) } }).select('_id');
    const people = [...new Set([...students.flatMap(s => [s.userId, s.parentId]), ...parents.map(p => p._id)].filter(Boolean).map(String))];
    await notifyMany(req.io, people.map(recipient => ({ recipient, title: 'Admit card is ready', message: `${exam.name}: see the roll number, room and seat on the dashboard.`, type: 'academic' })));
    const date = new Date(exam.date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    mailFamilies({ _id: { $in: plan.seats.map(s => s.studentId) } }, `Admit card: ${exam.name}`, (s) => {
      const seat = plan.seats.find(x => sameId(x.studentId, s._id));
      return `Dear ${s.name} and parents,\n\nThe admit card for ${exam.name} is ready.\n\nDate: ${date}\nTime: ${clock(plan.startTime)} to ${clock(plan.endTime)}\nRoll number: ${seat.rollNo}\nRoom: ${seat.room}\nSeat: ${seat.seat}\n\nThe admit card is attached as a PDF. Please print it and bring it to the exam.${plan.instructions ? `\n\n${plan.instructions}` : ''}`;
    }, s => ({ kind: 'admit', id: exam._id, studentId: s._id }));
  }
  res.json({ exam, plan: await planView(exam._id), students: plan.seats.length });
}));

// Student (own) or parent (?studentId=): published cards of exams that are not over
router.get('/mine', auth, roleAuth('student', 'parent'), wrap(async (req, res) => {
  const student = req.user.role === 'student' ? await Student.findOne({ userId: req.user.id }) : await getAccessibleStudent(req, res, req.query.studentId);
  if (res.headersSent) return;
  if (!student) return res.json([]);
  await student.populate([{ path: 'classId', select: 'name' }, { path: 'batchId', select: 'name' }, { path: 'userId', select: 'profilePhoto' }]);
  const plans = await SeatPlan.find({ published: true, 'seats.studentId': student._id }).populate({ path: 'examId', populate: { path: 'subjects', select: 'name' } });
  const today = istDateString();
  res.json(plans.filter(p => p.examId && istDateString(p.examId.date) >= today).map(p => {
    const mine = p.seats.find(s => sameId(s.studentId, student._id));
    return {
      _id: p._id, exam: p.examId.name, date: istDateString(p.examId.date), startTime: p.startTime, endTime: p.endTime,
      subjects: p.examId.subjects.map(s => s.name), instructions: p.instructions, rollNo: mine.rollNo, room: mine.room, seat: mine.seat,
      student: { name: student.name, fatherName: student.fatherName, className: student.classId?.name, batchName: student.batchId?.name, photo: student.userId?.profilePhoto },
    };
  }).sort((a, b) => a.date.localeCompare(b.date)));
}));

module.exports = router;
