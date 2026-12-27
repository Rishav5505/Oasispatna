const mongoose = require('mongoose');

const ptmEventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  date: { type: String, required: true }, // 'YYYY-MM-DD' (IST)
  startTime: { type: String, required: true }, // 'HH:mm'
  endTime: { type: String, required: true },
  slotMinutes: { type: Number, default: 10, min: 5, max: 60 },
  classIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  teacherIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  note: { type: String, maxlength: 500 },
  calendarEventId: { type: mongoose.Schema.Types.ObjectId, ref: 'CalendarEvent' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

ptmEventSchema.index({ date: 1 });

module.exports = mongoose.model('PtmEvent', ptmEventSchema);
