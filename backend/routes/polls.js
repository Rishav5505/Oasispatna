const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Poll = require('../models/Poll');
const PollVote = require('../models/PollVote');
const User = require('../models/User');
const { notifyMany } = require('../utils/notify');
const { isObjectId, sameId } = require('../utils/access');
const { istDateString } = require('../utils/time');
const { isDay } = require('../utils/ptmSlots');
const { wrap, fail } = require('../utils/wrap');

const ROLES = ['student', 'parent', 'teacher'];

// Adds the totals; `mine` = the option this person chose
async function withCounts(polls, userId, showAll) {
  const votes = await PollVote.find({ pollId: { $in: polls.map(p => p._id) } }).select('pollId userId option').lean();
  const today = istDateString();
  return polls.map(p => {
    const list = votes.filter(v => sameId(v.pollId, p._id));
    const own = list.find(v => sameId(v.userId, userId));
    const closed = p.closesOn < today;
    const out = { ...p.toObject(), closed, mine: own ? own.option : null };
    // People see the result only after voting, so others' answers do not influence them
    if (showAll || own || closed) { out.total = list.length; out.counts = p.options.map((_, i) => list.filter(v => v.option === i).length); }
    return out;
  });
}

router.get('/', auth, roleAuth('admin', ...ROLES), wrap(async (req, res) => {
  const admin = req.user.role === 'admin';
  const filter = admin ? {} : { roles: req.user.role, closesOn: { $gte: istDateString() } };
  res.json(await withCounts(await Poll.find(filter).sort({ createdAt: -1 }).limit(50), req.user.id, admin));
}));

router.post('/', auth, roleAuth('admin'), wrap(async (req, res) => {
  const question = typeof req.body.question === 'string' ? req.body.question.trim() : '';
  const options = [...new Set((Array.isArray(req.body.options) ? req.body.options : []).map(o => String(o).trim()).filter(Boolean))];
  const roles = ROLES.filter(r => Array.isArray(req.body.roles) && req.body.roles.includes(r));
  if (!question) throw fail(400, 'Write the question');
  if (options.length < 2 || options.length > 6) throw fail(400, 'Give 2 to 6 different options');
  if (!roles.length) throw fail(400, 'Choose who can vote');
  if (!isDay(req.body.closesOn) || req.body.closesOn < istDateString()) throw fail(400, 'Choose a last day from today onwards');
  const poll = await Poll.create({ question, options, roles, closesOn: req.body.closesOn, createdBy: req.user.id });
  const people = await User.find({ role: { $in: roles } }).select('_id');
  await notifyMany(req.io, people.map(u => ({ recipient: u._id, title: 'New poll', message: `${question} Vote on the Notices page.`, type: 'general' })));
  res.status(201).json(poll);
}));

router.post('/:id/vote', auth, roleAuth(...ROLES), wrap(async (req, res) => {
  const poll = isObjectId(req.params.id) && await Poll.findOne({ _id: req.params.id, roles: req.user.role });
  if (!poll) throw fail(404, 'Poll not found');
  if (poll.closesOn < istDateString()) throw fail(409, 'This poll is closed');
  const { option } = req.body;
  if (!Number.isInteger(option) || option < 0 || option >= poll.options.length) throw fail(400, 'Choose an option');
  await PollVote.updateOne({ pollId: poll._id, userId: req.user.id }, { $set: { option } }, { upsert: true });
  res.json((await withCounts([poll], req.user.id, false))[0]);
}));

router.delete('/:id', auth, roleAuth('admin'), wrap(async (req, res) => {
  const poll = isObjectId(req.params.id) && await Poll.findByIdAndDelete(req.params.id);
  if (!poll) throw fail(404, 'Poll not found');
  await PollVote.deleteMany({ pollId: poll._id });
  res.json({ message: 'Poll removed' });
}));

module.exports = router;
