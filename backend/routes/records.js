const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const ActivityLog = require('../models/ActivityLog');
const MailJob = require('../models/MailJob');
const brevo = require('../utils/brevo');
const { dailyLimit } = require('../utils/mailQueue');
const Student = require('../models/Student');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Fee = require('../models/Fee');
const Marks = require('../models/Marks');
const Attendance = require('../models/Attendance');
const Lead = require('../models/Lead');
const { istDateString } = require('../utils/time');
const { toCsv } = require('../utils/csv');
const { wrap, fail } = require('../utils/wrap');

const admin = [auth, roleAuth('admin')];
const day = (d) => (d ? istDateString(new Date(d)) : '');
const names = (list) => (list || []).map(x => x?.name).filter(Boolean).join(', ');
const ofStudent = { path: 'studentId', select: 'name classId', populate: { path: 'classId', select: 'name' } };

// Each entry returns [column titles, rows]. Passwords and login tokens are never read.
const EXPORTS = {
  students: async () => {
    const list = await Student.find().populate('userId', 'email phone address').populate('parentId', 'name email phone').populate('classId batchId', 'name').sort({ name: 1 }).lean();
    return [['Name', 'Class', 'Batch', 'Email', 'Phone', 'Address', 'Father', 'Mother', 'Date of birth', 'Admission date', 'Total fee', 'Parent account', 'Parent email', 'Parent phone'],
      list.map(s => [s.name, s.classId?.name, s.batchId?.name, s.userId?.email, s.userId?.phone, s.userId?.address, s.fatherName, s.motherName, day(s.dob), day(s.admissionDate), s.totalFee, s.parentId?.name, s.parentId?.email, s.parentId?.phone])];
  },
  teachers: async () => {
    const [users, profiles] = await Promise.all([
      User.find({ role: 'teacher' }).select('name email phone address').sort({ name: 1 }).lean(),
      Teacher.find().populate('subjects classes batches', 'name').lean(),
    ]);
    return [['Name', 'Email', 'Phone', 'Address', 'Subjects', 'Classes', 'Batches', 'Monthly salary'], users.map(u => {
      const p = profiles.find(x => String(x.userId) === String(u._id)) || {};
      return [u.name, u.email, u.phone, u.address, names(p.subjects), names(p.classes), names(p.batches), p.monthlySalary];
    })];
  },
  fees: async () => {
    const list = await Fee.find().populate(ofStudent).sort({ date: -1 }).lean();
    return [['Date', 'Student', 'Class', 'Amount', 'Type', 'Mode', 'Transaction ID', 'Status', 'Remarks'],
      list.map(f => [day(f.date), f.studentId?.name, f.studentId?.classId?.name, f.amount, f.type, f.mode, f.transactionId, f.status, f.remarks])];
  },
  marks: async () => {
    const list = await Marks.find().populate(ofStudent).populate('subjectId', 'name').populate('examId', 'name date').sort({ createdAt: -1 }).lean();
    return [['Exam', 'Exam date', 'Student', 'Class', 'Subject', 'Marks', 'Out of'],
      list.map(m => [m.examId?.name, day(m.examId?.date), m.studentId?.name, m.studentId?.classId?.name, m.subjectId?.name, m.marks, m.maxMarks || 100])];
  },
  attendance: async () => {
    const since = new Date(Date.now() - 366 * 86400000);
    const list = await Attendance.find({ date: { $gte: since } }).select('studentId subjectId date status').populate(ofStudent).populate('subjectId', 'name').sort({ date: -1 }).lean();
    return [['Date', 'Student', 'Class', 'Subject', 'Status'], list.map(a => [day(a.date), a.studentId?.name, a.studentId?.classId?.name, a.subjectId?.name, a.status])];
  },
  leads: async () => {
    const list = await Lead.find().sort({ createdAt: -1 }).lean();
    return [['Date', 'Name', 'Phone', 'Email', 'Course', 'Timing', 'Status', 'Follow-up', 'Message', 'Notes'],
      list.map(l => [day(l.createdAt), l.name, l.phone, l.email, l.course, l.batchTiming, l.status, day(l.followUpDate), l.message, (l.notes || []).map(n => n.text).join(' | ')])];
  },
};

router.get('/export/:name', admin, wrap(async (req, res) => {
  if (!Object.hasOwn(EXPORTS, req.params.name)) throw fail(404, 'Unknown list');
  const [head, rows] = await EXPORTS[req.params.name]();
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="oasis-${req.params.name}-${istDateString()}.csv"`, 'Cache-Control': 'no-store' });
  res.send(toCsv(head, rows));
}));

router.get('/activity', admin, wrap(async (req, res) => {
  const filter = {};
  if (typeof req.query.area === 'string' && req.query.area) filter.area = req.query.area;
  const [list, areas] = await Promise.all([
    ActivityLog.find(filter).populate('userId', 'name').sort({ createdAt: -1 }).limit(200),
    ActivityLog.distinct('area'),
  ]);
  res.json({ list, areas: areas.sort() });
}));

router.get('/emails', admin, wrap(async (req, res) => {
  const [sentToday, waiting, list] = await Promise.all([
    brevo.sentToday(),
    MailJob.countDocuments({ status: { $in: ['waiting', 'sending'] } }),
    MailJob.find().select('to subject status error createdAt').sort({ createdAt: -1 }).limit(100),
  ]);
  res.json({ sentToday, limit: dailyLimit(), waiting, list });
}));

module.exports = router;
