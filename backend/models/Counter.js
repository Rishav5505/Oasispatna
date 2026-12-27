const mongoose = require('mongoose');

// Running numbers such as ticket and gate pass numbers. Counter.next('ticket') -> 1, 2, 3…
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });

counterSchema.statics.next = async function next(key) {
  const inc = () => this.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { new: true, upsert: true });
  // Two first-ever requests can both try to insert the row; the loser simply increments it
  const row = await inc().catch(e => { if (e.code === 11000) return inc(); throw e; });
  return row.seq;
};

module.exports = mongoose.model('Counter', counterSchema);
