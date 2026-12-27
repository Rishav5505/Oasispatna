const User = require('../models/User');

// Real-time "new lead" for admin + front office only: it carries a name, phone and email
async function announceLead(io, lead) {
  try {
    if (!io) return;
    const staff = await User.find({ role: { $in: ['admin', 'staff'] } }).select('_id');
    staff.forEach(u => io.to(String(u._id)).emit('new-lead', lead));
  } catch (e) {
    console.error('new-lead notify failed:', e.message);
  }
}

module.exports = { announceLead };
