const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  byId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  kind: { type: String, enum: ['star', 'concern'], required: true },
  reason: { type: String, enum: ['homework', 'participation', 'improvement', 'helping', 'discipline', 'late', 'other'], default: 'other' },
  note: { type: String, trim: true, maxlength: 300 },
}, { timestamps: true });

remarkSchema.index({ studentId: 1, createdAt: -1 });
remarkSchema.index({ byId: 1, createdAt: -1 });

module.exports = mongoose.model('Remark', remarkSchema);
