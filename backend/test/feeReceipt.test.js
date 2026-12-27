const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const Fee = require('../models/Fee');
const FeePlan = require('../models/FeePlan');
const Student = require('../models/Student');
const brevo = require('../utils/brevo');
const sendFeeReceipt = require('../utils/sendFeeReceipt');

const payment = {
  fee: new Fee({ _id: '64b0000000000000000abc12', studentId: '64b000000000000000000001', amount: 25000, transactionId: 'pay_Test1234567890', date: new Date('2026-12-27T20:00:00Z'), mode: 'Cash', type: 'Tuition Fee', status: 'Paid' }),
  studentName: 'Aarav Kumar', fatherName: 'Suresh Kumar', amount: 25000, transactionId: 'pay_Test1234567890',
  date: new Date('2026-12-27T20:00:00Z'), mode: 'Cash', type: 'Tuition Fee', remarks: 'Second installment',
  summary: { totalFee: 100000, totalPaid: 50000, balance: 50000, coveredLabels: ['Installment 2'], installmentsTotal: 4, installmentsPaid: 2, next: { label: 'Installment 3', amount: 25000, dueDate: new Date('2027-02-10') } },
};

// Nothing is really sent or read from the database
async function mailFor(t, data, findById) {
  const sent = [];
  t.mock.method(brevo, 'sendTransacEmail', async (mail) => { sent.push(mail); return { messageId: 'test' }; });
  t.mock.method(Student, 'findById', findById);
  t.mock.method(FeePlan, 'findOne', () => ({ select: async () => null }));
  await sendFeeReceipt(['parent@school.in'], data);
  assert.strictEqual(sent.length, 1);
  return sent[0];
}
const found = () => { const q = { populate: () => q, then: (ok) => ok({ name: 'Aarav Kumar', fatherName: 'Suresh Kumar', classId: { name: 'Class XII' }, batchId: { name: 'Morning' } }) }; return q; };

test('the fee email carries the invoice as a PDF', async (t) => {
  const mail = await mailFor(t, payment, found);
  assert.strictEqual(mail.attachment.length, 1);
  assert.strictEqual(mail.attachment[0].name, 'INV-202612-0ABC12.pdf');
  const pdf = Buffer.from(mail.attachment[0].content, 'base64');
  assert.strictEqual(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.match(mail.htmlContent, /attached as a PDF/);
  assert.match(mail.htmlContent, /28 December 2026/); // the date in India
  if (process.env.RECEIPT_OUT) fs.writeFileSync(process.env.RECEIPT_OUT, pdf);
});

test('a payment without a fee plan or remarks still gets a PDF', async (t) => {
  const mail = await mailFor(t, { ...payment, summary: null, remarks: undefined }, found);
  assert.strictEqual(mail.attachment.length, 1);
});

test('the email still goes out when the PDF cannot be made', async (t) => {
  t.mock.method(console, 'error', () => {});
  const mail = await mailFor(t, payment, () => { throw new Error('no database'); });
  assert.strictEqual(mail.attachment, undefined);
  assert.doesNotMatch(mail.htmlContent, /attached as a PDF/);
});
