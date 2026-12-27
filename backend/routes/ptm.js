const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const PtmEvent = require('../models/PtmEvent');
const PtmBooking = require('../models/PtmBooking');
const CalendarEvent = require('../models/CalendarEvent');
const Student = require('../models/Student');
const User = require('../models/User');
const { notifyUser, notifyMany } = require('../utils/notify');
const { getAccessibleStudent, isObjectId, sameId } = require('../utils/access');
const { getClassTeacherUserIds } = require('../utils/teacherScope');
const { istDateString, addDays } = require('../utils/time');
const { slotsOf, slotStart, isTime, isDay } = require('../utils/ptmSlots');
const { wrap, fail } = require('../utils/wrap');

const ids = (list) => [...new Set((Array.isArray(list) ? list : []).map(String).filter(isObjectId))];
const view = (q) => q.populate('teacherIds', 'name').populate('classIds', 'name');
const bookingView = (q) => q.populate('parentId', 'name phone').populate('teacherId', 'name').populate({ path: 'studentId', select: 'name classId', populate: { path: 'classId', select: 'name' } });

async function parentIdsOfClasses(classIds) {
  const students = await Student.find({ classId: { $in: classIds } }).select('parentId');
  const linked = await User.find({ role: 'parent', studentId: { $in: students.map(s => s._id) } }).select('_id');
  return [...new Set([...students.map(s => s.parentId), ...linked.map(u => u._id)].filter(Boolean).map(String))];
}

// Admin creates a PTM day; parents of those classes are told and it shows in the calendar
router.post('/', auth, roleAuth('admin'), wrap(async (req, res) => {
  const { title, date, startTime, endTime, note } = req.body;
  const slotMinutes = Number(req.body.slotMinutes) || 10;
  const classIds = ids(req.body.classIds);
  if (!title || !String(title).trim()) throw fail(400, 'Title is required');
  if (!isDay(date) || date < istDateString()) throw fail(400, 'Choose today or a later date');
  if (!isTime(startTime) || !isTime(endTime) || endTime <= startTime) throw fail(400, 'End time must be after start time');
  if (slotMinutes < 5 || slotMinutes > 60) throw fail(400, 'Each meeting must be 5 to 60 minutes');
  if (!classIds.length) throw fail(400, 'Choose at least one class');
  if (!slotsOf({ startTime, endTime, slotMinutes }).length) throw fail(400, 'The time is too short for one meeting');

  const wanted = ids(req.body.teacherIds);
  const candidates = wanted.length ? wanted : (await Promise.all(classIds.map(getClassTeacherUserIds))).flat();
  const teachers = await User.find({ _id: { $in: candidates }, role: 'teacher' }).select('_id');
  if (!teachers.length) throw fail(400, 'No teacher is assigned to these classes. Choose the teachers.');

  const event = await PtmEvent.create({
    title: String(title).trim(), date, startTime, endTime, slotMinutes, classIds,
    teacherIds: teachers.map(t => t._id), note: note ? String(note).trim().slice(0, 500) : '', createdBy: req.user.id,
  });
  const cal = await CalendarEvent.create({ title: event.title, description: `${startTime} - ${endTime}`, type: 'ptm', startDate: new Date(`${date}T00:00:00+05:30`), classIds, createdBy: req.user.id });
  event.calendarEventId = cal._id;
  await event.save();

  const parents = await parentIdsOfClasses(classIds);
  await notifyMany(req.io, [
    ...parents.map(p => ({ recipient: p, title: 'Parent-teacher meeting', message: `${event.title} on ${date}. Book your time from the PTM page.`, type: 'academic', email: { bulk: true } })),
    ...teachers.map(t => ({ recipient: t._id, title: 'Parent-teacher meeting', message: `${event.title} on ${date}, ${startTime} - ${endTime}.`, type: 'academic', email: { bulk: true } })),
  ]);
  res.status(201).json(await view(PtmEvent.findById(event._id)));
}));

router.get('/', auth, roleAuth('admin', 'teacher', 'parent'), wrap(async (req, res) => {
  const filter = {};
  let student = null;
  if (req.user.role === 'teacher') filter.teacherIds = req.user.id;
  if (req.user.role === 'parent') {
    student = await getAccessibleStudent(req, res, req.query.studentId);
    if (!student) return;
    if (!student.classId) return res.json([]);
    filter.classIds = student.classId;
    filter.date = { $gte: addDays(istDateString(), -30) }; // recent ones stay so the teacher's remark can be read
  }
  const events = await view(PtmEvent.find(filter)).sort({ date: -1 }).limit(50).lean();
  const eventIds = events.map(e => e._id);
  const all = await PtmBooking.find({ eventId: { $in: eventIds } }).select('eventId teacherId slot studentId').lean();
  const mineFilter = { eventId: { $in: eventIds } };
  if (req.user.role === 'teacher') mineFilter.teacherId = req.user.id;
  if (student) mineFilter.studentId = student._id;
  const bookings = await bookingView(PtmBooking.find(mineFilter)).sort({ slot: 1 }).lean();
  const own = student ? await getClassTeacherUserIds(student.classId) : [];

  res.json(events.map(e => ({
    ...e,
    slots: slotsOf(e),
    bookings: bookings.filter(b => sameId(b.eventId, e._id)),
    // Parents only learn which times are gone, not who took them
    ...(student && {
      taken: all.filter(b => sameId(b.eventId, e._id)).map(b => ({ teacherId: b.teacherId, slot: b.slot })),
      teacherIds: [...e.teacherIds].sort((a, b) => own.includes(String(b._id)) - own.includes(String(a._id))),
    }),
  })));
}));

router.delete('/:id', auth, roleAuth('admin'), wrap(async (req, res) => {
  const event = isObjectId(req.params.id) && await PtmEvent.findByIdAndDelete(req.params.id);
  if (!event) throw fail(404, 'PTM not found');
  const bookings = await PtmBooking.find({ eventId: event._id });
  await PtmBooking.deleteMany({ eventId: event._id });
  if (event.calendarEventId) await CalendarEvent.deleteOne({ _id: event.calendarEventId });
  if (event.date >= istDateString()) {
    const people = [...new Set([...bookings.map(b => String(b.parentId)), ...event.teacherIds.map(String)])];
    await notifyMany(req.io, people.map(p => ({ recipient: p, title: 'PTM cancelled', message: `${event.title} on ${event.date} has been cancelled.`, type: 'academic', email: true })));
  }
  res.json({ message: 'PTM removed' });
}));

router.post('/:id/book', auth, roleAuth('parent'), wrap(async (req, res) => {
  const { teacherId, slot, note } = req.body;
  const event = isObjectId(req.params.id) && await PtmEvent.findById(req.params.id);
  if (!event) throw fail(404, 'PTM not found');
  const student = await getAccessibleStudent(req, res, req.body.studentId);
  if (!student) return;
  if (!event.classIds.some(c => sameId(c, student.classId))) throw fail(403, 'This meeting is not for your child\'s class');
  if (!event.teacherIds.some(t => sameId(t, teacherId))) throw fail(400, 'This teacher is not in this meeting');
  if (!slotsOf(event).includes(slot)) throw fail(400, 'Choose a time from the list');
  if (slotStart(event.date, slot) <= new Date()) throw fail(400, 'This time has already passed');
  let booking;
  try {
    booking = await PtmBooking.create({ eventId: event._id, teacherId, studentId: student._id, parentId: req.user.id, slot, note: note ? String(note).trim().slice(0, 300) : '' });
  } catch (err) {
    if (err.code !== 11000) throw err;
    const key = err.keyPattern || {};
    if (key.studentId) throw fail(409, 'You already booked this teacher. Cancel that time first.');
    if (key.parentId) throw fail(409, 'You already have another meeting at this time');
    throw fail(409, 'Someone just booked this time. Please choose another.');
  }
  await notifyUser(req.io, teacherId, { title: 'PTM booked', message: `${student.name}'s parent booked ${slot} on ${event.date}.`, type: 'academic', email: true });
  res.status(201).json(booking);
}));

router.delete('/bookings/:id', auth, roleAuth('parent'), wrap(async (req, res) => {
  const booking = isObjectId(req.params.id) && await PtmBooking.findOne({ _id: req.params.id, parentId: req.user.id }).populate('studentId', 'name');
  if (!booking) throw fail(404, 'Booking not found');
  const event = await PtmEvent.findById(booking.eventId);
  if (event && slotStart(event.date, booking.slot) <= new Date()) throw fail(409, 'This meeting time has passed');
  await PtmBooking.deleteOne({ _id: booking._id });
  await notifyUser(req.io, booking.teacherId, { title: 'PTM cancelled', message: `${booking.studentId?.name || 'A student'}'s parent cancelled ${booking.slot}${event ? ` on ${event.date}` : ''}.`, type: 'academic', email: true });
  res.json({ message: 'Booking cancelled' });
}));

// Teacher records whether the parent came and a short remark for them
router.patch('/bookings/:id', auth, roleAuth('teacher'), wrap(async (req, res) => {
  const booking = isObjectId(req.params.id) && await PtmBooking.findOne({ _id: req.params.id, teacherId: req.user.id });
  if (!booking) throw fail(404, 'Booking not found');
  if (typeof req.body.attended === 'boolean') booking.attended = req.body.attended;
  const before = booking.remark || '';
  if (typeof req.body.remark === 'string') booking.remark = req.body.remark.trim().slice(0, 500);
  await booking.save();
  if (booking.remark && booking.remark !== before) {
    await notifyUser(req.io, booking.parentId, { title: 'PTM remark from teacher', message: booking.remark.slice(0, 200), type: 'academic', email: true });
  }
  res.json(await bookingView(PtmBooking.findById(booking._id)));
}));

module.exports = router;
