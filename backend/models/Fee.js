const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  mode: { type: String, default: 'online' }, // online, Razorpay, Cash, etc.
  transactionId: { type: String },
  remarks: { type: String },
  type: { type: String }, // e.g., 'Monthly Fee', 'Admission Fee'
  status: { type: String, default: 'Paid' }, // Paid, Pending, Failed, Rejected
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: { type: Date },
  rejectionReason: { type: String },
}, { timestamps: true });

feeSchema.index({ studentId: 1, status: 1 });
feeSchema.index({ status: 1, createdAt: -1 });
// The checkout page and the webhook can both report one payment: record it once
feeSchema.index({ transactionId: 1 }, { name: 'uniq_razorpay_payment', unique: true, partialFilterExpression: { mode: 'Razorpay' } });

module.exports = mongoose.model('Fee', feeSchema);
