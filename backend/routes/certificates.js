const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Student = require('../models/Student');
const { getParentUsers, isObjectId } = require('../utils/access');
const { realAddresses } = require('../utils/brevo');
const { mailInBackground } = require('../utils/mailer');
const { wrap, fail } = require('../utils/wrap');

const MAX = 100;
const TEMPLATES = ['merit', 'participation', 'topper'];
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

// Emails each student and their parents the certificate as a PDF. Names come from the database, not from the request.
router.post('/email', auth, roleAuth('admin'), wrap(async (req, res) => {
  const { template, date } = req.body;
  if (!TEMPLATES.includes(template)) throw fail(400, 'Choose a template');
  const title = clean(req.body.title, 80);
  if (!title) throw fail(400, 'Enter the certificate title');
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) throw fail(400, 'Choose a valid date');
  const list = Array.isArray(req.body.recipients) ? req.body.recipients : [];
  if (!list.length) throw fail(400, 'Choose at least one student');
  if (list.length > MAX) throw fail(400, `You can email up to ${MAX} certificates at a time`);
  if (list.some(r => !isObjectId(r?.studentId))) throw fail(400, 'Invalid student');

  const common = {
    template, title, date: date || '', description: clean(req.body.description, 400),
    signatory: clean(req.body.signatory, 60), designation: clean(req.body.designation, 60),
  };
  const byId = new Map(list.map(r => [String(r.studentId), r]));
  const students = await Student.find({ _id: { $in: [...byId.keys()] } }).select('name userId parentId').populate('userId', 'email');
  const mails = [];
  const noEmail = [];
  for (const s of students) {
    const parents = await getParentUsers(s);
    const to = realAddresses([s.userId?.email, ...parents.map(p => p.email)]);
    if (!to.length) { noEmail.push(s.name); continue; }
    const r = byId.get(String(s._id));
    const rank = Number.isInteger(r.rank) && r.rank > 0 && r.rank < 10000 ? r.rank : null;
    mails.push({
      to, subject: `${title}: ${s.name}`,
      text: `Dear ${s.name} and parents,\n\nCongratulations! Oasis JEE Classes has awarded ${s.name} the ${title}.${common.description ? `\n\n"${common.description}"` : ''}\n\nThe certificate is attached as a PDF. You can save it or print it on A4 paper.`,
      attach: { kind: 'certificate', studentId: s._id, data: { ...common, rank, detail: clean(r.detail, 120) } },
    });
  }
  if (mails.length && !(await mailInBackground(mails, { bulk: true, hours: 7 * 24 }))) throw fail(500, 'The emails could not be saved. Please try again.');
  res.json({ students: mails.length, noEmail });
}));

module.exports = router;
