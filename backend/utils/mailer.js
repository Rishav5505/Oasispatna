// Alert emails. They go through the queue in the background and never break a request.
const { alertHtml } = require('./sendEmail');
const { queueMail } = require('./mailQueue');
const Student = require('../models/Student');
const User = require('../models/User');
const { getParentUsers } = require('./access');
const { portalUrl } = require('./portalUrl');

/** mails: [{ to: email | [emails], subject, text, attach }] ; the same address gets the same mail only once */
function mailInBackground(mails, options) {
  const seen = new Set();
  const url = portalUrl();
  const jobs = [];
  for (const { to, subject, text, attach } of mails) {
    for (const email of [].concat(to).filter(Boolean)) {
      const key = `${email.toLowerCase()}|${subject}|${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      jobs.push({ to: [email], subject, attach, html: alertHtml(subject, `${text}${url ? `\n\nOpen the portal: ${url}` : ''}\n\nThank you,\nOasis JEE Classes`) });
    }
  }
  return queueMail(jobs, options);
}

// The office mailbox. Admin logins may not be real mailboxes, so office alerts go here.
const officeEmail = () => (process.env.ADMIN_ALERT_EMAIL || process.env.SENDER_EMAIL || '').trim();
const mailOffice = (subject, text) => mailInBackground([{ to: officeEmail(), subject, text }]);

const emailsOf = async (userIds) => (await User.find({ _id: { $in: userIds } }).select('email')).map(u => u.email);

/** One mail per student's family. text(student) returns the message; attach(student) the PDF to add, if any. */
async function mailFamilies(studentFilter, subject, text, attach) {
  try {
    const students = await Student.find(studentFilter).populate('userId', 'email');
    const mails = [];
    for (const s of students) {
      const parents = await getParentUsers(s);
      mails.push({ to: [s.userId?.email, ...parents.map(p => p.email)], subject, text: text(s), attach: attach?.(s) });
    }
    return mailInBackground(mails, { bulk: true });
  } catch (e) {
    console.error('Family email error:', e.message);
  }
}

/** For notify.js: docs = [{ recipient, title, message, email }] ; email is true or queue options */
async function mailNotifications(docs) {
  try {
    const users = await User.find({ _id: { $in: docs.map(d => d.recipient) } }).select('email');
    const address = new Map(users.map(u => [String(u._id), u.email]));
    await mailInBackground(docs.map(d => ({ to: address.get(String(d.recipient)), subject: d.title, text: d.message })), docs[0].email === true ? {} : docs[0].email);
  } catch (e) {
    console.error('Notification email error:', e.message);
  }
}

module.exports = { mailInBackground, mailFamilies, mailNotifications, mailOffice, officeEmail, emailsOf };
