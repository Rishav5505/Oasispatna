const mongoose = require('mongoose');

// Emails waiting to go out, and a short history of those already sent. Text is removed once a mail is finished.
const mailJobSchema = new mongoose.Schema({
  to: [String],
  subject: String,
  html: String,
  senderName: String,
  // The PDF is made when the mail is sent (see utils/mailAttachments.js)
  attach: { kind: { type: String, enum: ['result', 'overall', 'admit', 'certificate'] }, id: mongoose.Schema.Types.ObjectId, studentId: mongoose.Schema.Types.ObjectId, data: Object },
  status: { type: String, enum: ['waiting', 'sending', 'sent', 'failed', 'expired'], default: 'waiting' },
  priority: { type: Number, default: 1 }, // 1 = personal or urgent, 2 = to many people
  attempts: { type: Number, default: 0 },
  error: String,
  sendAfter: { type: Date, default: Date.now },
  startedAt: Date,
  sentAt: Date,
  expiresAt: Date, // not useful after this time, e.g. a class change
  createdAt: { type: Date, default: Date.now, expires: 14 * 24 * 60 * 60 },
});

mailJobSchema.index({ status: 1, priority: 1, createdAt: 1 });

module.exports = mongoose.model('MailJob', mailJobSchema);
