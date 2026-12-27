const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Substitution = require('../models/Substitution');
const Schedule = require('../models/Schedule');
const LeaveRequest = require('../models/LeaveRequest');
const Student = require('../models/Student');
const User = require('../models/User');
const { notifyMany } = require('../utils/notify');
const { getAccessibleStudent, isObjectId, sameId } = require('../utils/access');
const { istDateString, toMinutes, dayName } = require('../utils/time');
const { isDay } = require('../utils/ptmSlots');
const { wrap, fail } = require('../utils/wrap');

const slotsOn = (date) => Schedule.find({ day: dayName(date) })
  .populate('subjectId', 'name').populate('teacherId', 'name')
  .populate({ path: 'batchId', select: 'name classId', populate: { path: 'classId', select: 'name' } });
const overlaps = (a, b) => toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);

async function teachersOnLeave(date) {
  const start = new Date(`${date}T00:00:00+05:30`);
  const end = new Date(`${date}T23:59:59+05:30`);
  const leaves = await LeaveRequest.find({ role: 'teacher', status: 'approved', fromDate: { $lte: end }, toDate: { $gte: start } }).select('userId');
  return new Set(leaves.map(l => String(l.userId)));
}

// Is this teacher teaching somewhere else (own class not given away, or already a substitute) at that time?
const isBusy = (teacherId, slot, slots, subs) => slots.some(other => {
  if (sameId(other, slot) || !overlaps(other, slot)) return false;
  const sub = subs.find(s => sameId(s.scheduleId, other));
  return sub ? sameId(sub.substituteId, teacherId) : sameId(other.teacherId, teacherId);
});

async function dayPlan(date) {
  const [slots, subs, away, teachers] = await Promise.all([
    slotsOn(date), Substitution.find({ date }).populate('substituteId', 'name'), teachersOnLeave(date),
    User.find({ role: 'teacher' }).select('name').sort({ name: 1 }),
  ]);
  return { slots: slots.filter(s => s.batchId), subs, away, teachers };
}

// User ids of the students and their parents
async function withParents(filter) {
  const students = await Student.find(filter).select('userId parentId');
  const parents = await User.find({ role: 'parent', studentId: { $in: students.map(s => s._id) } }).select('_id');
  return [...new Set([...students.flatMap(s => [s.userId, s.parentId]), ...parents.map(p => p._id)].filter(Boolean).map(String))];
}

// A mail about this day is useless once the day is over
const hoursLeft = (date) => Math.max(1, (new Date(`${date}T23:59:59+05:30`) - Date.now()) / 3600000);

// Admin: every class of the day, who is on leave and who is free
router.get('/', auth, roleAuth('admin'), wrap(async (req, res) => {
  const date = isDay(req.query.date) ? req.query.date : istDateString();
  const { slots, subs, away, teachers } = await dayPlan(date);
  res.json({
    date,
    onLeave: teachers.filter(t => away.has(String(t._id))).map(t => t.name),
    classes: slots.sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)).map(s => {
      const sub = subs.find(x => sameId(x.scheduleId, s));
      return {
        _id: s._id, startTime: s.startTime, endTime: s.endTime, room: s.room, subject: s.subjectId?.name,
        batch: [s.batchId.classId?.name, s.batchId.name].filter(Boolean).join(' · '),
        teacher: s.teacherId ? { _id: s.teacherId._id, name: s.teacherId.name } : null,
        teacherAway: !!s.teacherId && away.has(String(s.teacherId._id)),
        change: sub ? { substitute: sub.substituteId ? { _id: sub.substituteId._id, name: sub.substituteId.name } : null } : null,
        free: teachers.filter(t => !away.has(String(t._id)) && !sameId(t, s.teacherId) && !isBusy(t._id, s, slots, subs)).map(t => ({ _id: t._id, name: t.name })),
      };
    }),
  });
}));

// {date, scheduleId, substituteId} ; substituteId null cancels the class
router.put('/', auth, roleAuth('admin'), wrap(async (req, res) => {
  const { date, scheduleId } = req.body;
  const substituteId = req.body.substituteId || null;
  if (!isDay(date) || date < istDateString()) throw fail(400, 'Choose today or a later date');
  const { slots, subs, away } = await dayPlan(date);
  const slot = isObjectId(scheduleId) && slots.find(s => sameId(s, scheduleId));
  if (!slot) throw fail(404, 'This class is not on that day');
  let substitute = null;
  if (substituteId) {
    substitute = isObjectId(substituteId) && await User.findOne({ _id: substituteId, role: 'teacher' }).select('name');
    if (!substitute) throw fail(404, 'Teacher not found');
    if (sameId(substitute, slot.teacherId)) throw fail(400, 'This teacher already takes this class');
    if (away.has(String(substitute._id))) throw fail(409, 'This teacher is on leave that day');
    if (isBusy(substitute._id, slot, slots, subs)) throw fail(409, 'This teacher has another class at that time');
  }
  const old = subs.find(s => sameId(s.scheduleId, slot));
  await Substitution.findOneAndUpdate(
    { date, scheduleId: slot._id },
    { $set: { substituteId, teacherId: slot.teacherId?._id, batchId: slot.batchId._id, createdBy: req.user.id } },
    { upsert: true, new: true },
  );
  const what = `${slot.subjectId?.name || 'Class'} ${slot.startTime} on ${date} (${slot.batchId.name})`;
  const students = await withParents({ batchId: slot.batchId._id });
  const docs = students.map(recipient => ({ recipient, title: substitute ? 'Teacher change' : 'Class cancelled', message: substitute ? `${what} will be taken by ${substitute.name}.` : `${what} is cancelled.` }));
  if (substitute) docs.push({ recipient: substitute._id, title: 'You have an extra class', message: what });
  if (old?.substituteId && !sameId(old.substituteId, substituteId)) docs.push({ recipient: old.substituteId._id, title: 'Extra class removed', message: `You no longer need to take ${what}.` });
  await notifyMany(req.io, docs.map(d => ({ ...d, type: 'academic', email: { hours: hoursLeft(date) } })));
  res.json({ message: 'Saved' });
}));

// Back to the normal timetable
router.delete('/:date/:scheduleId', auth, roleAuth('admin'), wrap(async (req, res) => {
  const { date, scheduleId } = req.params;
  const sub = isDay(date) && isObjectId(scheduleId) && await Substitution.findOneAndDelete({ date, scheduleId });
  if (!sub) throw fail(404, 'No change found');
  const slot = await Schedule.findById(scheduleId).populate('subjectId', 'name');
  const students = await withParents({ batchId: sub.batchId });
  const what = `${slot?.subjectId?.name || 'Class'} ${slot?.startTime || ''} on ${date}`;
  await notifyMany(req.io, [...students, sub.substituteId].filter(Boolean)
    .map(recipient => ({ recipient, title: 'Class is back to normal', message: `${what} follows the normal timetable again.`, type: 'academic', email: { hours: hoursLeft(date) } })));
  res.json({ message: 'Removed' });
}));

// Coming changes for a teacher, a student, or a parent (?studentId=)
router.get('/mine', auth, roleAuth('teacher', 'student', 'parent'), wrap(async (req, res) => {
  const filter = { date: { $gte: istDateString() } };
  if (req.user.role === 'teacher') filter.$or = [{ substituteId: req.user.id }, { teacherId: req.user.id }];
  else {
    const student = req.user.role === 'student' ? await Student.findOne({ userId: req.user.id }) : await getAccessibleStudent(req, res, req.query.studentId);
    if (res.headersSent) return;
    if (!student?.batchId) return res.json([]);
    filter.batchId = student.batchId;
  }
  const list = await Substitution.find(filter).sort({ date: 1 }).limit(50)
    .populate({ path: 'scheduleId', select: 'startTime endTime room subjectId', populate: { path: 'subjectId', select: 'name' } })
    .populate('substituteId', 'name').populate('teacherId', 'name').populate('batchId', 'name');
  res.json(list.filter(s => s.scheduleId).map(s => ({
    _id: s._id, date: s.date, startTime: s.scheduleId.startTime, endTime: s.scheduleId.endTime, room: s.scheduleId.room,
    subject: s.scheduleId.subjectId?.name, batch: s.batchId?.name, teacher: s.teacherId?.name, substitute: s.substituteId?.name || null,
    mine: sameId(s.substituteId, req.user.id),
  })));
}));

module.exports = router;
