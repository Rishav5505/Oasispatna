const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Ticket = require('../models/Ticket');
const Counter = require('../models/Counter');
const User = require('../models/User');
const { notifyUser, notifyMany } = require('../utils/notify');
const { mailOffice } = require('../utils/mailer');
const { isObjectId, sameId } = require('../utils/access');
const { wrap, fail } = require('../utils/wrap');

const isOffice = (req) => req.user.role === 'admin' || req.user.role === 'staff';
// Complaints about a teacher go to the admin only
const officeFilter = (req) => (req.user.role === 'staff' ? { category: { $ne: 'teacher' } } : {});
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const view = (q) => q.populate('userId', 'name role phone').populate('messages.by', 'name role');

async function loadTicket(req) {
  const ticket = isObjectId(req.params.id) ? await Ticket.findById(req.params.id) : null;
  const allowed = ticket && (isOffice(req)
    ? req.user.role === 'admin' || ticket.category !== 'teacher'
    : sameId(ticket.userId, req.user.id));
  if (!allowed) throw fail(404, 'Ticket not found');
  return ticket;
}

async function notifyOffice(req, ticket, title) {
  const roles = ticket.category === 'teacher' ? ['admin'] : ['admin', 'staff'];
  const office = await User.find({ role: { $in: roles } }).select('_id');
  await notifyMany(req.io, office.map(u => ({ recipient: u._id, title, message: `${ticket.ticketNo}: ${ticket.subject}`, type: 'general' })));
  const last = ticket.messages[ticket.messages.length - 1];
  mailOffice(`${title} ${ticket.ticketNo}`, `${ticket.subject}\n\n${last.text}\n\nReply from the Help desk page.`);
}

router.post('/', auth, roleAuth('student', 'parent', 'teacher'), wrap(async (req, res) => {
  const subject = clean(req.body.subject, 150);
  const text = clean(req.body.message, 2000);
  if (!subject || !text) throw fail(400, 'Subject and message are required');
  const openCount = await Ticket.countDocuments({ userId: req.user.id, status: { $ne: 'resolved' } });
  if (openCount >= 10) throw fail(429, 'You already have 10 open tickets. Please wait for a reply.');
  const ticket = await Ticket.create({
    ticketNo: `HD-${1000 + await Counter.next('ticket')}`,
    userId: req.user.id,
    role: req.user.role,
    category: req.body.category || 'other',
    subject,
    messages: [{ by: req.user.id, text }],
  });
  await notifyOffice(req, ticket, 'New help desk ticket');
  res.status(201).json(await view(Ticket.findById(ticket._id)));
}));

router.get('/', auth, wrap(async (req, res) => {
  const filter = isOffice(req) ? officeFilter(req) : { userId: req.user.id };
  if (Ticket.STATUSES.includes(req.query.status)) filter.status = req.query.status;
  res.json(await view(Ticket.find(filter)).sort({ updatedAt: -1 }).limit(300));
}));

router.get('/open-count', auth, roleAuth('admin', 'staff'), wrap(async (req, res) => {
  res.json({ count: await Ticket.countDocuments({ ...officeFilter(req), status: 'open' }) });
}));

router.post('/:id/reply', auth, wrap(async (req, res) => {
  const text = clean(req.body.message, 2000);
  if (!text) throw fail(400, 'Message is required');
  const ticket = await loadTicket(req);
  const office = isOffice(req);
  ticket.messages.push({ by: req.user.id, fromOffice: office, text });
  // Office reply = being worked on; a reply from the person reopens a resolved ticket
  if (office && ticket.status === 'open') ticket.status = 'in_progress';
  if (!office && ticket.status === 'resolved') ticket.status = 'open';
  await ticket.save();
  if (office) await notifyUser(req.io, ticket.userId, { title: `Reply on ${ticket.ticketNo}`, message: text.slice(0, 200), type: 'general', email: true });
  else await notifyOffice(req, ticket, 'New reply on a ticket');
  res.json(await view(Ticket.findById(ticket._id)));
}));

router.patch('/:id', auth, roleAuth('admin', 'staff'), wrap(async (req, res) => {
  if (!Ticket.STATUSES.includes(req.body.status)) throw fail(400, 'Invalid status');
  const ticket = await loadTicket(req);
  const changed = ticket.status !== req.body.status;
  ticket.status = req.body.status;
  await ticket.save();
  if (changed && ticket.status === 'resolved') {
    await notifyUser(req.io, ticket.userId, { title: `${ticket.ticketNo} resolved`, message: `"${ticket.subject}" was marked resolved. Reply on the ticket if it is not fixed.`, type: 'general', email: true });
  }
  res.json(await view(Ticket.findById(ticket._id)));
}));

module.exports = router;
