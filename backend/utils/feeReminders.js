// Daily fee mails besides the "due soon" ones: overdue installments, and a monthly note for students without a plan
const Fee = require('../models/Fee');
const FeePlan = require('../models/FeePlan');
const Student = require('../models/Student');
const { notifyMany } = require('./notify');
const { getParentUsers } = require('./access');
const { istDateString, istDayRange } = require('./time');

const DAY = 24 * 60 * 60 * 1000;
const inr = (n) => Number(n || 0).toLocaleString('en-IN');
const dateText = (d) => new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });

// Parents get the mail; without a parent account the student gets it
async function remind(io, student, title, message) {
  const parents = await getParentUsers(student);
  const people = parents.length ? parents.map(p => p._id) : [student.userId].filter(Boolean);
  await notifyMany(io, people.map(recipient => ({ recipient, title, message, type: 'fee', email: true })));
  return people.length > 0;
}

// The day after the due date, then once a week until paid
async function remindOverdue(io, now = new Date()) {
  const { start } = istDayRange(now);
  const plans = await FeePlan.find({ installments: { $elemMatch: { status: { $ne: 'paid' }, dueDate: { $lt: start } } } });
  let reminded = 0;
  for (const plan of plans) {
    const late = plan.installments.filter(i => i.status !== 'paid' && i.dueDate < start && i.amount - (i.paidAmount || 0) > 0)
      .map(i => ({ label: i.label, dueDate: i.dueDate, left: i.amount - (i.paidAmount || 0), days: Math.round((start - istDayRange(i.dueDate).start) / DAY) }));
    if (!late.some(i => i.days === 1 || i.days % 7 === 0)) continue;
    const student = await Student.findById(plan.studentId);
    if (!student) continue;
    const total = late.reduce((n, i) => n + i.left, 0);
    const lines = late.map(i => `${i.label}: ₹${inr(i.left)} (was due ${dateText(i.dueDate)})`).join('\n');
    if (await remind(io, student, 'Fee is overdue', `₹${inr(total)} is overdue for ${student.name}.\n${lines}\nPlease pay from the parent portal or at the office. If you have already paid, please tell the office.`)) reminded += 1;
  }
  return { reminded };
}

// On the 1st of each month
async function remindBalance(io, now = new Date()) {
  if (!istDateString(now).endsWith('-01')) return { reminded: 0 };
  const withPlan = await FeePlan.distinct('studentId');
  const students = await Student.find({ _id: { $nin: withPlan }, totalFee: { $gt: 0 }, createdAt: { $lt: new Date(now - 15 * DAY) } });
  const paid = new Map((await Fee.aggregate([{ $match: { status: 'Paid' } }, { $group: { _id: '$studentId', total: { $sum: '$amount' } } }])).map(r => [String(r._id), r.total]));
  let reminded = 0;
  for (const s of students) {
    const left = s.totalFee - (paid.get(String(s._id)) || 0);
    if (left > 0 && await remind(io, s, 'Fee balance', `₹${inr(left)} of the course fee is still to be paid for ${s.name}. You can pay from the parent portal or at the office.`)) reminded += 1;
  }
  return { reminded };
}

module.exports = { remindOverdue, remindBalance };
