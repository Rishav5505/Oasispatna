const express = require('express');
const jwt = require('jsonwebtoken');
const OnlineTest = require('../models/OnlineTest');
const ScholarshipAttempt = require('../models/ScholarshipAttempt');
const Lead = require('../models/Lead');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const JWT_SECRET = require('../utils/jwtSecret');
const { rateLimit } = require('../utils/rateLimit');
const { gradeAnswer } = require('../utils/mistakes');
const { announceLead } = require('../utils/leads');

const router = express.Router();

const GRACE_MS = 2 * 60 * 1000;
// Many students may share one school / cafe connection
const startLimiter = rateLimit({ name: 'scholarship', windowMs: 60 * 60 * 1000, max: 40, message: 'Too many attempts from this network. Please try again later.' });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// The public test: newest active test marked as scholarship, inside its time window
async function currentTest() {
  const now = new Date();
  const tests = await OnlineTest.find({ isScholarship: true, status: 'active' }).sort({ createdAt: -1 });
  return tests.find(t => (!t.startTime || t.startTime <= now) && (!t.endTime || t.endTime >= now) && t.questions.some(q => q.questionText)) || null;
}

router.get('/', async (req, res) => {
  try {
    const t = await currentTest();
    if (!t) return res.json({ available: false });
    res.json({ available: true, title: t.title, description: t.description, duration: t.duration, questions: t.questions.length, totalMarks: t.totalMarks, negativeMarks: t.negativeMarks, endTime: t.endTime });
  } catch (err) {
    console.error('Scholarship info error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// { name, email, phone, studentClass } -> questions + token. Starting again resumes the same clock.
router.post('/start', startLimiter, async (req, res) => {
  try {
    const name = str(req.body.name, 120);
    const email = str(req.body.email, 200).toLowerCase();
    const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    const studentClass = str(req.body.studentClass, 60);
    if (!name || !EMAIL_RE.test(email) || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter your name, a valid email and a 10-digit mobile number' });
    }
    const test = await currentTest();
    if (!test) return res.status(404).json({ message: 'No scholarship test is open right now' });

    let attempt = await ScholarshipAttempt.findOne({ testId: test._id, phone });
    // Only the same person may resume, and only before submitting
    if (attempt && (attempt.submittedAt || attempt.email !== email)) {
      return res.status(409).json({ message: 'This mobile number has already been used for this test' });
    }
    if (!attempt) {
      try {
        attempt = await ScholarshipAttempt.create({ testId: test._id, name, email, phone, studentClass });
      } catch (e) {
        if (e.code === 11000) return res.status(409).json({ message: 'This mobile number has already been used for this test' });
        throw e;
      }
      const lead = await Lead.create({ name, email, phone, course: studentClass || 'Scholarship test', message: `Started the scholarship test "${test.title}"` });
      attempt.leadId = lead._id;
      await attempt.save();
      announceLead(req.io, lead, { mail: false }); // hundreds can start a test on one day
    }

    const secondsLeft = Math.floor((attempt.startedAt.getTime() + test.duration * 60000 - Date.now()) / 1000);
    if (secondsLeft <= 0) return res.status(400).json({ message: 'The time for your attempt is over' });

    const token = jwt.sign({ type: 'scholarship', attemptId: attempt.id }, JWT_SECRET, { expiresIn: secondsLeft + GRACE_MS / 1000 });
    res.json({
      token,
      secondsLeft,
      title: test.title,
      questions: test.questions.map(q => ({ _id: q._id, questionText: q.questionText, type: q.type || 'mcq', options: q.options, marks: q.marks, negativeMarks: q.negativeMarks ?? test.negativeMarks })),
    });
  } catch (err) {
    console.error('Scholarship start error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/submit', async (req, res) => {
  try {
    let decoded;
    try { decoded = jwt.verify(String(req.body.token || ''), JWT_SECRET); } catch { decoded = null; }
    if (!decoded || decoded.type !== 'scholarship') return res.status(401).json({ message: 'Your test session has expired' });

    const attempt = await ScholarshipAttempt.findById(decoded.attemptId);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    const test = await OnlineTest.findById(attempt.testId);
    if (!test) return res.status(404).json({ message: 'Test not found' });

    const answers = new Map((Array.isArray(req.body.answers) ? req.body.answers : []).filter(Boolean).map(a => [String(a.questionId), a]));
    let score = 0, correct = 0, wrong = 0, unattempted = 0;
    for (const q of test.questions) {
      const g = gradeAnswer(q, answers.get(String(q._id)) || {});
      if (!g.attempted) unattempted++;
      else if (g.isCorrect) { correct++; score += Number(q.marks) || 1; }
      else { wrong++; score -= Math.abs(Number(q.negativeMarks ?? test.negativeMarks) || 0); }
    }
    const result = {
      score: Math.round(score * 100) / 100, totalMarks: test.totalMarks, correct, wrong, unattempted,
      tabSwitches: Math.min(999, Math.max(0, Math.round(Number(req.body.tabSwitches) || 0))),
    };
    // Conditional update: only the first submit counts
    const saved = await ScholarshipAttempt.findOneAndUpdate({ _id: attempt._id, submittedAt: null }, { $set: { ...result, submittedAt: new Date() } }, { new: true });
    if (!saved) return res.status(400).json({ message: 'You have already submitted this test' });

    if (saved.leadId) {
      await Lead.updateOne({ _id: saved.leadId }, { $set: { message: `Scholarship test "${test.title}": ${result.score}/${result.totalMarks} (${correct} correct, ${wrong} wrong)` } });
    }
    res.json(result);
  } catch (err) {
    console.error('Scholarship submit error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Results for the office, best score first
router.get('/attempts', auth, roleAuth('admin', 'staff', 'teacher'), async (req, res) => {
  try {
    const attempts = await ScholarshipAttempt.find().populate('testId', 'title').sort({ createdAt: -1 }).limit(500).lean();
    attempts.sort((a, b) => (b.score ?? -Infinity) - (a.score ?? -Infinity));
    res.json(attempts);
  } catch (err) {
    console.error('Scholarship attempts error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
