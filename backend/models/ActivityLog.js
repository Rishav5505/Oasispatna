const mongoose = require('mongoose');

// What an admin, staff member or teacher changed. Only the action is kept, never the submitted data.
const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: String,
  area: String, // first part of the address, e.g. 'fees'
  action: { type: String, enum: ['add', 'change', 'delete'] },
  path: String,
  createdAt: { type: Date, default: Date.now, expires: 180 * 24 * 60 * 60 }, // removed after 180 days
});

activityLogSchema.index({ area: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
