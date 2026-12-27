const mongoose = require('mongoose');
const SibApiV3Sdk = require('sib-api-v3-sdk');
const dotenv = require('dotenv');
const Counter = require('../models/Counter');
const MailJob = require('../models/MailJob');
const { istDateString } = require('./time');
const { portalUrl } = require('./portalUrl');

dotenv.config();

const defaultClient = SibApiV3Sdk.ApiClient.instance;

// Configure API key authorization: api-key
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

// Login names that are not our mailboxes (oasis.com belongs to someone else). Mail for them must never leave.
const NOT_REAL = /@(oasis\.com|example\.(com|org|net)|[^@]+\.(local|test|invalid|example)|localhost)$/i;
const realAddresses = (list) => [...new Set((list || []).map(e => String(e || '').trim().toLowerCase()).filter(e => /^[^\s@]+@[^\s@]+$/.test(e) && !NOT_REAL.test(e)))];

const online = () => mongoose.connection.readyState === 1;
const todayKey = () => `mail:${istDateString()}`; // emails sent today, for the daily limit
const send = apiInstance.sendTransacEmail.bind(apiInstance);

// Every mail ends with the website link
const withWebsite = (html) => {
  const url = portalUrl('/');
  const line = `<p style="text-align:center;margin:16px 0;font-family:sans-serif;font-size:14px;color:#64748b;">Visit our website: <a href="${url}" style="color:#f37021;font-weight:bold;">${url}</a></p>`;
  const end = html.lastIndexOf('</body>');
  return end < 0 ? html + line : html.slice(0, end) + line + html.slice(end);
};

// Sends now and counts it
apiInstance.sendCounted = async (mail) => {
  const to = realAddresses((mail.to || []).map(r => r.email));
  if (!to.length) throw new Error('No real email address to send to');
  mail.to = to.map(email => ({ email }));
  const data = await send({ ...mail, htmlContent: withWebsite(mail.htmlContent) });
  if (online()) await Counter.updateOne({ _id: todayKey() }, { $inc: { seq: to.length } }, { upsert: true }).catch(() => {});
  return data;
};

// Direct mails (OTP, login details, receipts) skip the queue but still show in the history
apiInstance.sendTransacEmail = async (mail) => {
  const log = (extra) => {
    if (online()) MailJob.create({ to: realAddresses((mail.to || []).map(r => r.email)), subject: mail.subject, ...extra }).catch(() => {});
  };
  try {
    const data = await apiInstance.sendCounted(mail);
    log({ status: 'sent', sentAt: new Date() });
    return data;
  } catch (err) {
    if (realAddresses((mail.to || []).map(r => r.email)).length) log({ status: 'failed', error: String(err.response?.body?.message || err.message).slice(0, 200) });
    throw err;
  }
};

apiInstance.realAddresses = realAddresses;
apiInstance.sentToday = async () => (await Counter.findById(todayKey()).lean())?.seq || 0;

module.exports = apiInstance;
