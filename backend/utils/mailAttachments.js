// Makes the PDF of a queued mail just before it is sent. attach = { kind, id, studentId, data }
// Returns null when the result or admit card is no longer published: that mail must not go out.
const path = require('path');
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const Exam = require('../models/Exam');
const Marks = require('../models/Marks');
const SeatPlan = require('../models/SeatPlan');
const Student = require('../models/Student');
require('../models/Batch');
require('../models/Subject');
const { summarizeMarks } = require('./resultSummary');
const { istDateString } = require('./time');
const { ensureLocal } = require('./fileStore');
const { plainPath, isSafeName } = require('./fileAccess');
const pdf = require('./pdf');

const UPLOADS = path.join(__dirname, '..', 'uploads');

// Sessions run April to March: '2026-27'
function sessionText(now = new Date()) {
  const [year, month] = istDateString(now).split('-').map(Number);
  const first = month >= 4 ? year : year - 1;
  return `${first}-${String(first + 1).slice(2)}`;
}

async function photoOf(user) {
  try {
    const name = path.basename(plainPath(user?.profilePhoto || ''));
    return name && isSafeName(name) ? await ensureLocal(name, UPLOADS) : null;
  } catch {
    return null;
  }
}

const MAKERS = {
  async result({ id, student, info }) {
    const exam = await Exam.findById(id);
    if (!exam?.isPublished) return null;
    const marks = await Marks.find({ examId: id, studentId: student._id }).populate('subjectId', 'name');
    if (!marks.length) return null;
    const rows = marks.map(m => ({ subject: m.subjectId?.name || 'Subject', marks: m.marks, max: m.maxMarks || 100, remarks: m.remarks })).sort((a, b) => a.subject.localeCompare(b.subject));
    return ['Report-card', await pdf.examResultPdf({ exam: exam.name, date: exam.date, student: info, rows })];
  },
  async overall({ id, student, info }) {
    if (!(await Class.findById(id))?.overallResultsPublished) return null;
    const marks = await Marks.find({ studentId: student._id }).populate('subjectId', 'name').populate('examId', 'type name');
    const days = await Attendance.find({ studentId: student._id }).select('status');
    const present = days.filter(d => d.status === 'present').length;
    return ['Final-report-card', await pdf.overallResultPdf({
      session: sessionText(), student: info, summary: summarizeMarks(marks),
      attendance: days.length ? `${Math.round((present / days.length) * 100)}% (${present} of ${days.length} classes)` : 'Not marked',
    })];
  },
  // Nothing is stored for a certificate, so its text travels with the mail
  async certificate({ info, data }) {
    return ['Certificate', await pdf.certificatePdf({ ...data, name: info.name })];
  },
  async admit({ id, student, info }) {
    const plan = await SeatPlan.findOne({ examId: id, published: true }).populate({ path: 'examId', populate: { path: 'subjects', select: 'name' } });
    const seat = plan?.examId && plan.seats.find(s => String(s.studentId) === String(student._id));
    if (!seat) return null;
    return ['Admit-card', await pdf.admitCardPdf({
      exam: plan.examId.name, date: plan.examId.date, startTime: plan.startTime, endTime: plan.endTime, subjects: plan.examId.subjects.map(s => s.name),
      instructions: plan.instructions, rollNo: seat.rollNo, room: seat.room, seat: seat.seat, student: info, photoPath: await photoOf(student.userId),
    })];
  },
};

async function makeAttachment({ kind, id, studentId, data }) {
  const student = await Student.findById(studentId).populate('classId batchId', 'name').populate('userId', 'profilePhoto');
  if (!student) return null;
  const info = { name: student.name, fatherName: student.fatherName, className: student.classId?.name, batchName: student.batchId?.name };
  const made = await MAKERS[kind]({ id, student, info, data });
  if (!made) return null;
  const safe = student.name.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { name: `${made[0]}${safe ? `-${safe}` : ''}.pdf`, content: made[1].toString('base64') };
}

module.exports = { makeAttachment, sessionText };
