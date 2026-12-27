const mongoose = require('mongoose');

// One visitor's attempt at the public scholarship test
const scholarshipAttemptSchema = new mongoose.Schema({
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'OnlineTest', required: true },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true }, // last 10 digits
  studentClass: { type: String, trim: true },
  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date },
  score: { type: Number },
  totalMarks: { type: Number },
  correct: { type: Number },
  wrong: { type: Number },
  unattempted: { type: Number },
  tabSwitches: { type: Number, default: 0 },
}, { timestamps: true });

scholarshipAttemptSchema.index({ testId: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model('ScholarshipAttempt', scholarshipAttemptSchema);
