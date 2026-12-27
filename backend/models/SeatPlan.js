const mongoose = require('mongoose');

const seatPlanSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true, unique: true },
  startTime: { type: String, required: true }, // 'HH:mm'
  endTime: { type: String, required: true },
  rooms: [{ _id: false, name: { type: String, required: true, maxlength: 40 }, seats: { type: Number, required: true, min: 1, max: 500 } }],
  instructions: { type: String, maxlength: 1000 },
  seats: [{
    _id: false,
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    rollNo: { type: String, required: true },
    room: { type: String, required: true },
    seat: { type: Number, required: true },
  }],
  published: { type: Boolean, default: false },
}, { timestamps: true });

seatPlanSchema.index({ 'seats.studentId': 1 });

module.exports = mongoose.model('SeatPlan', seatPlanSchema);
