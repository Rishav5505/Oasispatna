// The report card and admit card as PDF buffers (attached to emails)
const path = require('path');
const PDFDocument = require('pdfkit');
const { portalUrl } = require('./portalUrl');

const ASSETS = path.join(__dirname, '..', 'assets');
const ORANGE = '#f37021';
const BLACK = '#111114';
const GREY = '#6b7280';
const LEFT = 40;
const WIDTH = 515; // A4 is 595 wide

const dateText = (d) => new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
// '13:00' -> '1:00 pm'
const clock = (t) => { const [h, m] = String(t).split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`; };

function build(title, draw, page = { size: 'A4', margin: LEFT }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ ...page, info: { Title: title, Author: 'Oasis JEE Classes' } });
    const chunks = [];
    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.registerFont('regular', path.join(ASSETS, 'fonts', 'Poppins-Regular.ttf'));
    doc.registerFont('bold', path.join(ASSETS, 'fonts', 'Poppins-Bold.ttf'));
    doc.registerFont('serif', path.join(ASSETS, 'fonts', 'Playfair-Bold.ttf'));
    doc.registerFont('script', path.join(ASSETS, 'fonts', 'Playfair-SemiBoldItalic.ttf'));
    try { draw(doc); doc.end(); } catch (e) { reject(e); }
  });
}

function header(doc, title, subtitle, { name = 'Oasis JEE Classes', address = 'P.C. Colony, Kankarbagh, Patna' } = {}) {
  doc.rect(0, 0, 595, 96).fill(ORANGE);
  doc.rect(0, 96, 595, 4).fill(BLACK);
  doc.image(path.join(ASSETS, 'logo.png'), LEFT, 22, { width: 52 });
  doc.fillColor('#fff').font('bold').fontSize(19).text(name, LEFT + 66, 24, { width: 260 });
  doc.font('regular').fontSize(9).text(address, LEFT + 66, 52, { width: 260 });
  doc.font('bold').fontSize(14).text(title, 340, 28, { width: 215, align: 'right' });
  doc.font('regular').fontSize(10).text(subtitle, 340, 50, { width: 215, height: 30, align: 'right', ellipsis: true });
}

// Label and value pairs in two columns; returns the y below them
function details(doc, pairs, y, width = WIDTH) {
  const col = width / 2;
  const list = pairs.filter(([, v]) => v !== undefined && v !== null && v !== '');
  for (let i = 0; i < list.length; i += 2) {
    let tall = 0;
    list.slice(i, i + 2).forEach(([label, value], n) => {
      const x = LEFT + n * col;
      doc.fillColor(GREY).font('regular').fontSize(8.5).text(label, x, y, { width: col - 14 });
      doc.fillColor(BLACK).font('bold').fontSize(11).text(String(value), x, y + 12, { width: col - 14 });
      tall = Math.max(tall, doc.y - y);
    });
    y += tall + 9;
  }
  return y;
}

// columns: [{ title, width, align }]
function table(doc, columns, rows, y, totalRow) {
  const line = (cells, opts) => {
    doc.font(opts.bold ? 'bold' : 'regular').fontSize(10);
    const tall = Math.max(...cells.map((c, i) => doc.heightOfString(String(c), { width: columns[i].width - 16 }))) + 12;
    if (y + tall > 770) { doc.addPage(); y = LEFT; }
    if (opts.fill) doc.rect(LEFT, y, WIDTH, tall).fill(opts.fill);
    let x = LEFT;
    doc.fillColor(opts.color || BLACK);
    cells.forEach((c, i) => { doc.text(String(c), x + 8, y + 6, { width: columns[i].width - 16, align: columns[i].align || 'left' }); x += columns[i].width; });
    doc.moveTo(LEFT, y + tall).lineTo(LEFT + WIDTH, y + tall).lineWidth(0.5).stroke('#d1d5db');
    y += tall;
  };
  line(columns.map(c => c.title), { bold: true, fill: BLACK, color: '#fff' });
  rows.forEach(r => line(r, {}));
  if (totalRow) line(totalRow, { bold: true, fill: '#fff1e6' });
  return y;
}

function footer(doc) {
  const y = 772;
  doc.page.margins.bottom = 0; // the footer sits inside the bottom margin
  doc.fillColor(GREY).font('regular').fontSize(8)
    .text(`Made by the Oasis portal on ${dateText(new Date())}. Phone: +91 9155555244`, LEFT, y, { width: WIDTH, align: 'center', lineBreak: false })
    .fillColor(ORANGE).text(portalUrl('/'), LEFT, y + 13, { width: WIDTH, align: 'center', lineBreak: false, link: portalUrl('/') });
}

const studentPairs = (s) => [['Student', s.name], ["Father's name", s.fatherName], ['Class', s.className], ['Batch', s.batchName]];

/** rows: [{ subject, marks, max, remarks }] */
const examResultPdf = ({ exam, date, student, rows }) => build(`Report card - ${student.name}`, (doc) => {
  header(doc, 'REPORT CARD', exam);
  let y = details(doc, [...studentPairs(student), ['Exam', exam], ['Exam date', dateText(date)]], 124) + 8;
  const got = rows.reduce((n, r) => n + r.marks, 0);
  const max = rows.reduce((n, r) => n + r.max, 0);
  const pct = (a, b) => (b > 0 ? `${Math.round((a / b) * 1000) / 10}%` : '-');
  y = table(doc, [{ title: 'Subject', width: 150 }, { title: 'Marks', width: 70, align: 'right' }, { title: 'Out of', width: 70, align: 'right' }, { title: '%', width: 65, align: 'right' }, { title: 'Remarks', width: 160 }],
    rows.map(r => [r.subject, r.marks, r.max, pct(r.marks, r.max), r.remarks || '']), y, ['Total', got, max, pct(got, max), '']);
  footer(doc);
});

/** summary: result of summarizeMarks */
const overallResultPdf = ({ session, student, summary, attendance }) => build(`Final report card - ${student.name}`, (doc) => {
  header(doc, 'FINAL REPORT CARD', `Session ${session}`);
  let y = details(doc, studentPairs(student), 124) + 8;
  const c = (title, width = 70) => ({ title, width, align: 'right' });
  y = table(doc, [{ title: 'Subject', width: 165 }, c('Unit'), c('Monthly'), c('Final'), c('Total'), c('Out of')],
    summary.subjectResults.map(r => [r.subjectName, r.unit, r.monthly, r.final, r.total, r.maxMarks]), y,
    ['Total', '', '', '', summary.totalObtained, summary.totalMax]) + 18;
  details(doc, [['Percentage', `${Number(summary.percentage)}%`], ['Attendance', attendance], ['Performance', summary.conduct]], y > 690 ? (doc.addPage(), LEFT) : y);
  footer(doc);
});

const admitCardPdf = ({ exam, date, startTime, endTime, subjects, instructions, rollNo, room, seat, student, photoPath }) => build(`Admit card - ${student.name}`, (doc) => {
  header(doc, 'ADMIT CARD', exam);
  const box = { x: 455, y: 124, w: 100, h: 120 };
  let hasPhoto = false;
  if (photoPath) {
    doc.save();
    doc.rect(box.x, box.y, box.w, box.h).clip(); // a wide photo must not run out of the box
    try { doc.image(photoPath, box.x, box.y, { cover: [box.w, box.h], align: 'center', valign: 'center' }); hasPhoto = true; } catch { /* a format PDF cannot hold, e.g. webp */ }
    doc.restore();
  }
  doc.rect(box.x, box.y, box.w, box.h).lineWidth(0.8).stroke('#9ca3af');
  if (!hasPhoto) doc.fillColor(GREY).font('regular').fontSize(9).text('Paste photo', box.x, box.y + 52, { width: box.w, align: 'center' });

  let y = Math.max(details(doc, [...studentPairs(student), ['Exam date', dateText(date)], ['Time', `${clock(startTime)} to ${clock(endTime)}`]], 124, 400), 260);
  [['Roll number', rollNo], ['Room', room], ['Seat', seat]].forEach(([label, value], i) => {
    const w = 165; const x = LEFT + i * (w + 10);
    doc.roundedRect(x, y, w, 58, 8).fill('#fff1e6');
    doc.fillColor(GREY).font('regular').fontSize(9).text(label, x, y + 9, { width: w, align: 'center' });
    doc.fillColor(BLACK).font('bold').fontSize(17).text(String(value), x + 6, y + 24, { width: w - 12, height: 26, align: 'center', ellipsis: true });
  });
  y = details(doc, [['Subjects', subjects.join(', ')]], y + 76, WIDTH * 2) + 4;
  if (instructions) {
    doc.fillColor(BLACK).font('bold').fontSize(11).text('Instructions', LEFT, y, { width: WIDTH });
    doc.font('regular').fontSize(10).text(instructions, LEFT, doc.y + 2, { width: WIDTH });
    y = doc.y;
  }
  y = Math.max(y + 60, 560);
  if (y > 730) { doc.addPage(); y = 100; }
  [[LEFT, "Student's signature"], [LEFT + WIDTH - 170, 'Authorised signature']].forEach(([x, label]) => {
    doc.moveTo(x, y).lineTo(x + 170, y).lineWidth(0.8).stroke(BLACK);
    doc.fillColor(GREY).font('regular').fontSize(9).text(label, x, y + 5, { width: 170, align: 'center' });
  });
  footer(doc);
});

/** The invoice printed in the portal. invoice: invoiceData(); summary: feeSummary() for this payment (optional) */
const invoicePdf = ({ invoice, summary }) => build(`Invoice ${invoice.invoiceNo}`, (doc) => {
  const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const { student, payment, institute, gstPercent } = invoice;
  header(doc, gstPercent > 0 ? 'TAX INVOICE' : 'INVOICE', `No. ${invoice.invoiceNo}`, institute);
  let y = details(doc, [...studentPairs(student), ['Invoice date', dateText(invoice.date)], ['Payment mode', payment.mode], ['Reference', payment.transactionId], ['GSTIN', institute.gstin]], 124) + 8;
  const half = Math.round(invoice.gstAmount * 50) / 100;
  const gst = gstPercent > 0 ? [[`CGST @ ${gstPercent / 2}%`, inr(half)], [`SGST @ ${gstPercent / 2}%`, inr(invoice.gstAmount - half)]] : [];
  const columns = (title) => [{ title, width: 365 }, { title: 'Amount', width: 150, align: 'right' }];
  y = table(doc, columns('Description'), [...invoice.items.map(i => [i.description, inr(i.amount)]), ...gst], y, ['Total paid', inr(invoice.total)]) + 18;
  if (summary?.totalFee > 0) {
    y = table(doc, columns('Fee account after this payment'), [['Total course fee', inr(summary.totalFee)], ['Paid so far', inr(summary.totalPaid)]], y,
      ['Remaining balance', summary.balance > 0 ? inr(summary.balance) : 'Nil - fully paid']) + 18;
    if (summary.balance > 0 && summary.next) y = details(doc, [['Next installment', `${summary.next.label}: ${inr(summary.next.amount)}`], ['Due date', dateText(summary.next.dueDate)]], y);
  }
  doc.fillColor(GREY).font('regular').fontSize(9).text('This is a computer-generated invoice and does not need a signature.', LEFT, y + 6, { width: WIDTH });
  footer(doc);
});

const CERTIFICATES = {
  merit: { accent: ORANGE, accent2: '#fbad78', ribbon: 'MERIT' },
  participation: { accent: BLACK, accent2: ORANGE, ribbon: 'PARTICIPATION' },
  topper: { accent: '#c2410c', accent2: '#f59e0b', ribbon: 'TOPPER' },
};

/** Same design as the certificate printed in the admin panel (printDocs.js): one A4 page, landscape */
const certificatePdf = ({ template, title, name, description, detail, rank, date, signatory, designation }) => build(`${title} - ${name}`, (doc) => {
  const { accent, accent2, ribbon } = CERTIFICATES[template] || CERTIFICATES.merit;
  const W = 841.89; const H = 595.28; const logo = path.join(ASSETS, 'logo.png');
  // One centred line that shrinks to fit. Playfair has no Hindi letters, so such text uses Poppins.
  const line = (text, y, { font, size, color, x = 90, width = W - 180, ...rest }) => {
    doc.font(/[^\u0000-\u024F\u2000-\u206F]/.test(text) ? 'bold' : font);
    let s = size;
    while (s > 8 && doc.fontSize(s).widthOfString(text, rest) > width - 4) s -= 1;
    doc.fontSize(s).fillColor(color).text(text, x, y + (size - s) * 0.6, { width, align: 'center', height: s * 2, ellipsis: true, ...rest });
  };

  const edge = doc.linearGradient(0, 0, W, H);
  edge.stop(0, accent).stop(0.5, accent2).stop(1, BLACK);
  doc.roundedRect(25, 25, W - 50, H - 50, 11).fill(edge);
  doc.roundedRect(34, 34, W - 68, H - 68, 7).fill('#fffdfa');
  doc.roundedRect(43, 43, W - 86, H - 86, 4).lineWidth(0.8).dash(3, { space: 3 }).strokeOpacity(0.5).stroke(accent).undash().strokeOpacity(1);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([dx, dy]) => {
    const x = dx > 0 ? 17 : W - 17; const y = dy > 0 ? 17 : H - 17;
    doc.moveTo(x + dx * 51, y).lineTo(x, y).lineTo(x, y + dy * 51).lineWidth(3.4).stroke(BLACK);
  });
  doc.save().roundedRect(34, 34, W - 68, H - 68, 7).clip().rotate(35, { origin: [W - 92, 92] });
  doc.rect(W - 242, 81, 300, 22).fill(BLACK);
  doc.fillColor('#fff').font('bold').fontSize(9).text(ribbon, W - 242, 85.5, { width: 300, align: 'center', characterSpacing: 2.5, lineBreak: false });
  doc.restore();
  if (rank) {
    doc.circle(110, 110, 37).lineWidth(2).fillAndStroke('#fff', accent);
    doc.circle(110, 110, 33).fill(accent);
    line(`#${rank}`, 97, { font: 'bold', size: 18, color: '#fff', x: 80, width: 60 });
  }

  doc.image(logo, W / 2 - 29, 56, { width: 58 });
  line('OASIS JEE CLASSES', 121, { font: 'bold', size: 10, color: accent, characterSpacing: 3.5 });
  line(title, 141, { font: 'serif', size: 34, color: BLACK });
  line('THIS CERTIFICATE IS PROUDLY PRESENTED TO', 202, { font: 'regular', size: 11, color: GREY, characterSpacing: 1 });
  line(name, 224, { font: 'script', size: 38, color: accent });
  const rule = doc.linearGradient(W / 2 - 170, 0, W / 2 + 170, 0);
  rule.stop(0, accent, 0).stop(0.5, accent, 1).stop(1, accent, 0);
  doc.rect(W / 2 - 170, 286, 340, 1.7).fill(rule);
  if (description) {
    let s = 13;
    doc.font('regular');
    while (s > 9 && doc.fontSize(s).heightOfString(description, { width: 560, align: 'center' }) > 66) s -= 0.5;
    doc.fillColor('#374151').text(description, W / 2 - 280, 300, { width: 560, height: 70, align: 'center', ellipsis: true });
  }
  if (detail) {
    doc.font('bold').fontSize(11);
    const wide = Math.min(560, doc.widthOfString(detail) + 38);
    doc.roundedRect(W / 2 - wide / 2, 378, wide, 26, 13).fillOpacity(0.1).fill(accent).fillOpacity(1);
    line(detail, 383, { font: 'bold', size: 11, color: BLACK, x: W / 2 - wide / 2, width: wide - 4 });
  }

  const sign = (x, value, label, font, size) => {
    if (value) line(value, 474 - size, { font, size, color: BLACK, x, width: 198 });
    doc.moveTo(x, 497).lineTo(x + 198, 497).lineWidth(1.1).stroke('#9ca3af');
    line(label, 502, { font: 'bold', size: 9, color: GREY, x, width: 198, characterSpacing: 1.5 });
  };
  sign(96, date ? dateText(`${date}T00:00:00+05:30`) : '', 'DATE', 'bold', 13);
  sign(W - 294, signatory, (designation || 'Director').toUpperCase(), 'script', 17);
  doc.circle(W / 2, 474, 43).lineWidth(1).fillAndStroke('#fff', accent);
  doc.circle(W / 2, 474, 40).lineWidth(0.6).stroke(accent);
  doc.image(logo, W / 2 - 18, 444, { width: 36 });
  line('OASIS JEE CLASSES', 484, { font: 'bold', size: 5.5, color: accent, x: W / 2 - 40, width: 80 });
  doc.font('regular').fontSize(8).fillColor(accent).text(portalUrl('/'), 200, 532, { width: W - 400, align: 'center', lineBreak: false, link: portalUrl('/') });
}, { size: 'A4', layout: 'landscape', margin: 0 });

module.exports = { certificatePdf, examResultPdf, overallResultPdf, admitCardPdf, invoicePdf, clock };
