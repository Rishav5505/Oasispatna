const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true, maxlength: 300 },
  options: [{ type: String, required: true, maxlength: 100 }],
  roles: [{ type: String, enum: ['student', 'parent', 'teacher'] }],
  closesOn: { type: String, required: true }, // last day, 'YYYY-MM-DD' (IST)
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Poll', pollSchema);
