const mongoose = require('mongoose');

// "On this date, this timetable slot is taken by another teacher (or cancelled)"
const substitutionSchema = new mongoose.Schema({
  date: { type: String, required: true }, // 'YYYY-MM-DD' (IST)
  scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule', required: true },
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // who normally takes it
  substituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = class cancelled
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

substitutionSchema.index({ date: 1, scheduleId: 1 }, { unique: true });

module.exports = mongoose.model('Substitution', substitutionSchema);
