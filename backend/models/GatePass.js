const mongoose = require('mongoose');

const gatePassSchema = new mongoose.Schema({
  passNo: { type: String, required: true, unique: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  reason: { type: String, required: true, trim: true, maxlength: 300 },
  pickedBy: { type: String, trim: true, maxlength: 100 }, // empty = leaving alone
  phone: { type: String, trim: true, maxlength: 20 },
  outAt: { type: Date, default: Date.now },
  returnedAt: { type: Date, default: null },
  issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

gatePassSchema.index({ outAt: -1 });
gatePassSchema.index({ studentId: 1, outAt: -1 });

module.exports = mongoose.model('GatePass', gatePassSchema);
