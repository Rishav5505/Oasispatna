const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const GatePass = require('../models/GatePass');
const Counter = require('../models/Counter');
const Student = require('../models/Student');
const { notifyMany } = require('../utils/notify');
const { getAccessibleStudent, getParentUsers, isObjectId } = require('../utils/access');
const { wrap, fail } = require('../utils/wrap');

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const view = (q) => q.populate('issuedBy', 'name').populate({ path: 'studentId', select: 'name classId batchId', populate: [{ path: 'classId', select: 'name' }, { path: 'batchId', select: 'name' }] });
const clock = (d) => new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });

async function tellParents(req, student, title, message) {
  const parents = await getParentUsers(student);
  await notifyMany(req.io, parents.map(p => ({ recipient: p._id, title, message, type: 'general', email: { hours: 12 } })));
  return parents.length;
}

router.post('/', auth, roleAuth('admin', 'staff'), wrap(async (req, res) => {
  const reason = text(req.body.reason, 300);
  const pickedBy = text(req.body.pickedBy, 100);
  if (!reason) throw fail(400, 'Reason is required');
  const student = isObjectId(req.body.studentId) && await Student.findById(req.body.studentId);
  if (!student) throw fail(404, 'Choose a student');
  if (await GatePass.exists({ studentId: student._id, returnedAt: null, outAt: { $gt: new Date(Date.now() - 12 * 3600000) } })) {
    throw fail(409, 'This student is already out on a gate pass');
  }
  const pass = await GatePass.create({
    passNo: `GP-${1000 + await Counter.next('gatepass')}`,
    studentId: student._id, reason, pickedBy, phone: text(req.body.phone, 20), issuedBy: req.user.id,
  });
  const told = await tellParents(req, student, 'Your child has left the institute', `${student.name} left at ${clock(pass.outAt)}${pickedBy ? ` with ${pickedBy}` : ' alone'}. Reason: ${reason}`);
  res.status(201).json({ pass: await view(GatePass.findById(pass._id)), parentsNotified: told });
}));

router.get('/', auth, roleAuth('admin', 'staff', 'parent'), wrap(async (req, res) => {
  const filter = {};
  if (req.user.role === 'parent') {
    const student = await getAccessibleStudent(req, res, req.query.studentId);
    if (!student) return;
    filter.studentId = student._id;
  }
  res.json(await view(GatePass.find(filter)).sort({ outAt: -1 }).limit(200));
}));

router.patch('/:id/return', auth, roleAuth('admin', 'staff'), wrap(async (req, res) => {
  const pass = isObjectId(req.params.id) && await GatePass.findOneAndUpdate({ _id: req.params.id, returnedAt: null }, { $set: { returnedAt: new Date() } }, { new: true });
  if (!pass) throw fail(409, 'Already marked as returned');
  const student = await Student.findById(pass.studentId);
  if (student) await tellParents(req, student, 'Your child is back', `${student.name} came back to the institute at ${clock(pass.returnedAt)}.`);
  res.json(await view(GatePass.findById(pass._id)));
}));

module.exports = router;
