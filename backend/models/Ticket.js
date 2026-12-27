const mongoose = require('mongoose');

const CATEGORIES = ['fees', 'classes', 'teacher', 'facility', 'app', 'other'];
const STATUSES = ['open', 'in_progress', 'resolved'];

const ticketSchema = new mongoose.Schema({
  ticketNo: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, required: true },
  category: { type: String, enum: CATEGORIES, default: 'other' },
  subject: { type: String, required: true, trim: true, maxlength: 150 },
  status: { type: String, enum: STATUSES, default: 'open' },
  messages: [{
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fromOffice: { type: Boolean, default: false },
    text: { type: String, required: true, maxlength: 2000 },
    at: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

ticketSchema.index({ userId: 1, updatedAt: -1 });
ticketSchema.index({ status: 1, updatedAt: -1 });

module.exports = mongoose.model('Ticket', ticketSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
