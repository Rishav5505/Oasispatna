const mongoose = require('mongoose');

const ptmBookingSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'PtmEvent', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slot: { type: String, required: true }, // 'HH:mm'
  note: { type: String, maxlength: 300 }, // what the parent wants to discuss
  attended: { type: Boolean, default: null },
  remark: { type: String, maxlength: 500 }, // teacher's summary, shown to the parent
}, { timestamps: true });

// The database itself refuses double bookings, even when two parents tap at the same moment
ptmBookingSchema.index({ eventId: 1, teacherId: 1, slot: 1 }, { unique: true });
ptmBookingSchema.index({ eventId: 1, teacherId: 1, studentId: 1 }, { unique: true });
ptmBookingSchema.index({ eventId: 1, parentId: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model('PtmBooking', ptmBookingSchema);
