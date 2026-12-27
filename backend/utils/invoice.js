// Invoice of a paid fee (the amount includes GST). The portal and the fee email both use it, so they always match.
const FeePlan = require('../models/FeePlan');
const { istDateString } = require('./time');
const { round2 } = require('./classFees');

const institute = () => ({
  name: process.env.INSTITUTE_NAME || 'Oasis JEE Classes',
  address: process.env.INSTITUTE_ADDRESS || 'Union Bank Building, Danapur, Patna - 801503',
  gstin: process.env.INSTITUTE_GSTIN || '',
});

/** student: with classId, batchId (name) and userId (email phone) populated */
async function invoiceData(fee, student) {
  const plan = await FeePlan.findOne({ studentId: student._id }).select('gstPercent installments');
  const gstPercent = plan ? Number(plan.gstPercent) || 0 : 0;
  const total = round2(fee.amount);
  const subtotal = round2(total / (1 + gstPercent / 100));
  const gstAmount = round2(total - subtotal);
  const date = fee.reviewedAt || fee.date || fee.createdAt;
  const covered = plan ? plan.installments.filter(i => String(i.paidFeeId) === String(fee._id)).map(i => i.label) : [];
  const desc = [fee.type || 'Tuition Fee', covered.length ? `(${covered.join(', ')})` : '', fee.remarks ? `- ${fee.remarks}` : '']
    .filter(Boolean).join(' ').slice(0, 300);

  return {
    invoiceNo: `INV-${istDateString(new Date(date)).slice(0, 7).replace('-', '')}-${String(fee._id).slice(-6).toUpperCase()}`,
    date,
    student: {
      _id: student._id,
      name: student.name,
      fatherName: student.fatherName || '',
      className: student.classId ? student.classId.name : '',
      batchName: student.batchId ? student.batchId.name : '',
      email: student.userId ? student.userId.email : '',
      phone: student.userId ? student.userId.phone : '',
    },
    items: [{ description: desc, amount: subtotal }],
    subtotal,
    gstPercent,
    gstAmount,
    total,
    payment: { mode: fee.mode, transactionId: fee.transactionId || String(fee._id), feeId: fee._id },
    institute: institute(),
  };
}

module.exports = { invoiceData };
