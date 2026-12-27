const mongoose = require('mongoose');

// The student's 7-day study plan (weekKey = its first day in IST, YYYY-MM-DD)
const studyPlanSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  weekKey: { type: String, required: true },
  source: { type: String, enum: ['ai', 'rules'], default: 'rules' },
  focus: [{ _id: false, chapter: String, subject: String, mistakes: Number }],
  days: [{
    _id: false,
    date: String, // YYYY-MM-DD
    tasks: [{ title: String, subject: String, minutes: Number, done: { type: Boolean, default: false } }],
  }],
}, { timestamps: true });

studyPlanSchema.index({ studentId: 1, weekKey: 1 }, { unique: true });

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
