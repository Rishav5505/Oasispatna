const mongoose = require('mongoose');

const rating = { type: Number, required: true, min: 1, max: 5 };

const teacherFeedbackSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Only used to allow one answer per student per month; never sent back by the API
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  month: { type: String, required: true }, // 'YYYY-MM' (IST)
  teaching: rating,
  doubts: rating,
  punctuality: rating,
  comment: { type: String, maxlength: 500 },
}, { timestamps: true });

teacherFeedbackSchema.index({ teacherId: 1, studentId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('TeacherFeedback', teacherFeedbackSchema);
