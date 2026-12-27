const User = require('../models/User');
const { mailOffice } = require('./mailer');

// Real-time "new lead" for admin + front office only: it carries a name, phone and email
async function announceLead(io, lead, { mail = true } = {}) {
  if (mail) mailOffice(`New demo request: ${lead.name}`, `Name: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email || '-'}\nCourse: ${lead.course || '-'}${lead.message ? `\nMessage: ${lead.message}` : ''}\n\nCall soon. It is saved under Demo Requests.`);
  try {
    if (!io) return;
    const staff = await User.find({ role: { $in: ['admin', 'staff'] } }).select('_id');
    staff.forEach(u => io.to(String(u._id)).emit('new-lead', lead));
  } catch (e) {
    console.error('new-lead notify failed:', e.message);
  }
}

module.exports = { announceLead };
