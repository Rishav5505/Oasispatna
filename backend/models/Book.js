const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  author: { type: String, trim: true, maxlength: 150 },
  subject: { type: String, trim: true, maxlength: 80 },
  shelf: { type: String, trim: true, maxlength: 40 },
  copies: { type: Number, required: true, min: 1, max: 1000 },
  available: { type: Number, required: true, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
