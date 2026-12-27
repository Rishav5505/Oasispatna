const mongoose = require('mongoose');

const bookIssueSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  bookTitle: { type: String, required: true }, // kept so history survives if the book is removed
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  dueDate: { type: String, required: true }, // 'YYYY-MM-DD' (IST)
  returnedAt: { type: Date, default: null },
  issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

bookIssueSchema.index({ studentId: 1, returnedAt: 1 });
// One student cannot hold two copies of the same book
bookIssueSchema.index({ bookId: 1, studentId: 1 }, { unique: true, partialFilterExpression: { returnedAt: null } });

module.exports = mongoose.model('BookIssue', bookIssueSchema);
