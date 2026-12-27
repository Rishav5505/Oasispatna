const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const Notification = require('../models/Notification');
const Student = require('../models/Student');
const sendSMS = require('../utils/sendSMS');
const { mailFamilies } = require('../utils/mailer');
const { dropWaiting } = require('../utils/mailQueue');
const Marks = require('../models/Marks');
const { notifyMany } = require('../utils/notify');
const { getParentUsers } = require('../utils/access');

// Get all exams
router.get('/', auth, async (req, res) => {
  try {
    const exams = await Exam.find().populate('classId').populate('subjects');
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get exams for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const exams = await Exam.find({ classId: req.params.classId }).populate('subjects');
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create exam (admin/teacher only)
router.post('/', auth, roleAuth('admin', 'teacher'), async (req, res) => {
  try {
    const exam = new Exam(req.body);
    await exam.save();
    res.status(201).json(exam);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update exam
router.put('/:id', auth, roleAuth('admin', 'teacher'), async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(exam);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete exam
router.delete('/:id', auth, roleAuth('admin'), async (req, res) => {
  try {
    await Exam.findByIdAndDelete(req.params.id);
    res.json({ message: 'Exam deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Publish Results
router.post('/:id/publish', auth, roleAuth('admin'), async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('classId');
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    const wasPublished = exam.isPublished;
    exam.isPublished = true;
    await exam.save();

    // Notify all students in the class
    const students = await Student.find({ classId: exam.classId });
    const notifications = students.map(student => ({
      recipient: student.userId,
      title: 'Result Published! 🎉',
      message: `Your results for ${exam.name} have been published. Check your report card now!`,
      type: 'academic'
    }));

    // DB notification + socket push to each student
    await notifyMany(req.io, notifications);

    // Parents: in-app notification + SMS/WhatsApp (no-op if Twilio not configured)
    for (const student of students) {
      const parents = await getParentUsers(student);
      await notifyMany(req.io, parents.map(p => ({
        recipient: p._id,
        title: 'Result Published! 🎉',
        message: `Results of ${exam.name} for ${student.name} have been published.`,
        type: 'academic'
      })));
      parents.forEach(p => {
        if (p.phone) sendSMS(p.phone, `Oasis JEE Classes: Results of ${exam.name} for ${student.name} are now published. Check the Parent Portal.`);
      });
    }

    if (!wasPublished) {
      const withMarks = new Set((await Marks.distinct('studentId', { examId: exam._id })).map(String));
      const hasMarks = s => withMarks.has(String(s._id));
      mailFamilies({ classId: exam.classId }, `Results published: ${exam.name}`,
        s => `Dear ${s.name} and parents,\n\nThe results of ${exam.name} are published. ${hasMarks(s) ? 'The report card is attached as a PDF. You can also see it on the portal.' : 'No marks are entered for this student. Please ask the office.'}`,
        s => (hasMarks(s) ? { kind: 'result', id: exam._id, studentId: s._id } : undefined));
    }

    res.json({ message: 'Results published and notifications sent!', exam });
  } catch (err) {
    console.error('Publish error:', err);
    res.status(500).json({ message: 'Server error publishing results' });
  }
});

// Unpublish Results
router.post('/:id/unpublish', auth, roleAuth('admin'), async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    exam.isPublished = false;
    await exam.save();
    await dropWaiting('result', exam._id);
    res.json({ message: 'Results unpublished', exam });
  } catch (err) {
    res.status(500).json({ message: 'Server error unpublishing results' });
  }
});

module.exports = router;