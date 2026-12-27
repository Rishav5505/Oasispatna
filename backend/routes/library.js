const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Book = require('../models/Book');
const BookIssue = require('../models/BookIssue');
const Student = require('../models/Student');
const { notifyMany } = require('../utils/notify');
const { getAccessibleStudent, getParentUsers, isObjectId } = require('../utils/access');
const { istDateString } = require('../utils/time');
const { isDay } = require('../utils/ptmSlots');
const { wrap, fail } = require('../utils/wrap');

const office = roleAuth('admin', 'staff');
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bookFields = (b) => ({ title: text(b.title, 200), author: text(b.author, 150), subject: text(b.subject, 80), shelf: text(b.shelf, 40), copies: Number(b.copies) });
const checkBook = (f) => {
  if (!f.title) throw fail(400, 'Book name is required');
  if (!Number.isInteger(f.copies) || f.copies < 1 || f.copies > 1000) throw fail(400, 'Copies must be between 1 and 1000');
};
const issueView = (q) => q.populate({ path: 'studentId', select: 'name classId', populate: { path: 'classId', select: 'name' } });

async function tellFamily(req, student, title, message) {
  const people = [student.userId, ...(await getParentUsers(student)).map(p => p._id)];
  await notifyMany(req.io, people.map(recipient => ({ recipient, title, message, type: 'general' })));
}

// Everyone signed in can look through the catalogue
router.get('/books', auth, wrap(async (req, res) => {
  res.json(await Book.find().sort({ title: 1 }).limit(2000));
}));

router.post('/books', auth, office, wrap(async (req, res) => {
  const f = bookFields(req.body);
  checkBook(f);
  res.status(201).json(await Book.create({ ...f, available: f.copies }));
}));

router.put('/books/:id', auth, office, wrap(async (req, res) => {
  const f = bookFields(req.body);
  checkBook(f);
  const book = isObjectId(req.params.id) && await Book.findById(req.params.id);
  if (!book) throw fail(404, 'Book not found');
  const diff = f.copies - book.copies;
  // Matching on copies + available keeps the count right if a book is issued at the same moment
  const saved = await Book.findOneAndUpdate(
    { _id: book._id, copies: book.copies, available: { $gte: -diff } },
    { $set: f, $inc: { available: diff } }, { new: true },
  );
  if (!saved) throw fail(409, 'More copies than this are with students right now');
  res.json(saved);
}));

router.delete('/books/:id', auth, office, wrap(async (req, res) => {
  if (!isObjectId(req.params.id)) throw fail(404, 'Book not found');
  if (await BookIssue.exists({ bookId: req.params.id, returnedAt: null })) throw fail(409, 'A student still has this book');
  const gone = await Book.findByIdAndDelete(req.params.id);
  if (!gone) throw fail(404, 'Book not found');
  res.json({ message: 'Book removed' });
}));

router.get('/issues', auth, office, wrap(async (req, res) => {
  const filter = req.query.status === 'returned' ? { returnedAt: { $ne: null } } : { returnedAt: null };
  res.json(await issueView(BookIssue.find(filter)).sort(filter.returnedAt === null ? { dueDate: 1 } : { returnedAt: -1 }).limit(500));
}));

// Student (own) or parent (?studentId=child)
router.get('/mine', auth, roleAuth('student', 'parent'), wrap(async (req, res) => {
  const student = req.user.role === 'student'
    ? await Student.findOne({ userId: req.user.id })
    : await getAccessibleStudent(req, res, req.query.studentId);
  if (res.headersSent) return;
  if (!student) throw fail(404, 'Student profile not found');
  res.json(await BookIssue.find({ studentId: student._id }).populate('bookId', 'author').sort({ returnedAt: 1, createdAt: -1 }).limit(100));
}));

router.post('/issues', auth, office, wrap(async (req, res) => {
  const { bookId, studentId, dueDate } = req.body;
  if (!isDay(dueDate) || dueDate < istDateString()) throw fail(400, 'Choose a return date from today onwards');
  const student = isObjectId(studentId) && await Student.findById(studentId);
  if (!student) throw fail(404, 'Student not found');
  if (!isObjectId(bookId)) throw fail(404, 'Book not found');
  const book = await Book.findOneAndUpdate({ _id: bookId, available: { $gt: 0 } }, { $inc: { available: -1 } }, { new: true });
  if (!book) throw fail(409, 'No copy of this book is available');
  let issue;
  try {
    issue = await BookIssue.create({ bookId: book._id, bookTitle: book.title, studentId: student._id, dueDate, issuedBy: req.user.id });
  } catch (err) {
    await Book.updateOne({ _id: book._id }, { $inc: { available: 1 } });
    if (err.code === 11000) throw fail(409, 'This student already has this book');
    throw err;
  }
  await tellFamily(req, student, 'Library book issued', `"${book.title}" was issued to ${student.name}. Return by ${dueDate}.`);
  res.status(201).json(await issueView(BookIssue.findById(issue._id)));
}));

router.patch('/issues/:id/return', auth, office, wrap(async (req, res) => {
  const issue = isObjectId(req.params.id) && await BookIssue.findOneAndUpdate({ _id: req.params.id, returnedAt: null }, { $set: { returnedAt: new Date() } }, { new: true });
  if (!issue) throw fail(409, 'This book was already returned');
  await Book.updateOne({ _id: issue.bookId }, { $inc: { available: 1 } });
  res.json(issue);
}));

router.post('/issues/:id/remind', auth, office, wrap(async (req, res) => {
  const issue = isObjectId(req.params.id) && await BookIssue.findOne({ _id: req.params.id, returnedAt: null });
  const student = issue && await Student.findById(issue.studentId);
  if (!student) throw fail(404, 'Issue not found');
  await tellFamily(req, student, 'Please return the library book', `"${issue.bookTitle}" is with ${student.name}. Return date: ${issue.dueDate}.`);
  res.json({ message: 'Reminder sent' });
}));

module.exports = router;
