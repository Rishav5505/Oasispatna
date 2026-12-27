// Queue for alert emails. It survives restarts, stays inside the daily limit of the email plan, and keeps some
// of that limit free for OTPs and receipts. What does not fit today goes out the next day.
const mongoose = require('mongoose');
const MailJob = require('../models/MailJob');
const brevo = require('./brevo');
const { makeAttachment } = require('./mailAttachments');

const HOUR = 60 * 60 * 1000;
const RESERVE = 50;
const dailyLimit = () => Number(process.env.EMAIL_DAILY_LIMIT) || 300; // 300 = Brevo free plan
const queueLimit = () => Math.max(1, dailyLimit() - RESERVE);
const ready = () => !!(process.env.BREVO_API_KEY || '').trim() && mongoose.connection.readyState === 1;

let running = false;
let again = false;

/** mails: [{ to: [emails], subject, html, senderName, attach }] ; bulk = many people, waits behind personal mails. Returns how many were saved. */
async function queueMail(mails, { bulk = false, hours = 72 } = {}) {
  try {
    const docs = mails.map(m => ({ ...m, to: brevo.realAddresses([].concat(m.to)), priority: bulk ? 2 : 1, expiresAt: new Date(Date.now() + hours * HOUR) }))
      .filter(m => m.to.length);
    if (docs.length) await MailJob.insertMany(docs);
    kick();
    return docs.length;
  } catch (e) {
    console.error('Mail queue error:', e.message);
    return 0;
  }
}

function kick() {
  again = true;
  if (!running) run().catch(e => console.error('Mail queue error:', e.message));
}

const finish = (job, set) => MailJob.updateOne({ _id: job._id }, { $set: set, $unset: { html: 1 } });

async function sendOne(job) {
  let attachment;
  let html = job.html;
  if (job.attach?.kind) {
    try {
      const file = await makeAttachment(job.attach);
      if (!file) { await finish(job, { status: 'expired', error: 'No longer published' }); return true; }
      attachment = [file];
    } catch (e) {
      console.error('PDF failed:', e.message);
      if (job.attach.kind === 'certificate') { // it is not on the website, so a mail without it is useless
        await finish(job, { status: 'failed', error: `PDF could not be made: ${e.message}`.slice(0, 200) });
        return true;
      }
      html = html.replace('</body>', '<p style="text-align:center;font-family:sans-serif;">The PDF could not be attached to this email. Please open it on the website.</p></body>');
    }
  }
  try {
    await brevo.sendCounted({
      ...(attachment && { attachment }),
      to: job.to.map(email => ({ email })), subject: job.subject, htmlContent: html,
      sender: { email: process.env.SENDER_EMAIL || 'oasispatna5555@gmail.com', name: job.senderName || 'Oasis JEE Classes' },
    });
    await finish(job, { status: 'sent', sentAt: new Date(), error: '' });
    return true;
  } catch (e) {
    const error = String(e.response?.body?.message || e.message).slice(0, 200);
    console.error('Email failed:', error);
    // Wrong key, limit reached or no connection: the mail itself is fine, so stop and try again later
    if (!e.status || [401, 402, 403, 429].includes(e.status) || e.status >= 500) {
      await MailJob.updateOne({ _id: job._id }, { $set: { status: 'waiting', error, sendAfter: new Date(Date.now() + HOUR / 2) } });
      return false;
    }
    await finish(job, { status: 'failed', error });
    return true;
  }
}

async function run() {
  if (running || !ready()) return;
  running = true;
  try {
    const start = new Date();
    await MailJob.updateMany({ status: 'waiting', expiresAt: { $lte: start } }, { $set: { status: 'expired' }, $unset: { html: 1 } });
    await MailJob.updateMany({ status: 'sending', startedAt: { $lt: new Date(start - HOUR / 4) } }, { $set: { status: 'waiting' } }); // server stopped midway
    while (again) {
      again = false;
      while (await brevo.sentToday() < queueLimit()) {
        const now = new Date();
        const job = await MailJob.findOneAndUpdate(
          { status: 'waiting', sendAfter: { $lte: now }, expiresAt: { $gt: now } },
          { $set: { status: 'sending', startedAt: now }, $inc: { attempts: 1 } },
          { sort: { priority: 1, createdAt: 1 }, new: true },
        );
        if (!job || !(await sendOne(job))) break;
      }
    }
  } finally {
    running = false;
  }
}

// Mails about something that has just changed (e.g. new seats) must not go out any more
const dropWaiting = (kind, id) => MailJob.updateMany({ status: 'waiting', 'attach.kind': kind, 'attach.id': id }, { $set: { status: 'expired', error: 'Replaced' }, $unset: { html: 1 } });

function startMailQueue() {
  setTimeout(kick, 20 * 1000).unref();
  setInterval(kick, 10 * 60 * 1000).unref();
}

module.exports = { queueMail, dropWaiting, startMailQueue, dailyLimit, queueLimit };
