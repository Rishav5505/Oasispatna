// Excel-friendly CSV: BOM for Hindi text, quoted cells, and cells that Excel would run as a formula are made plain text
const cell = (v) => {
  if (v === null || v === undefined) return '';
  let s = String(v);
  if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const toCsv = (head, rows) => `\uFEFF${[head, ...rows].map(r => r.map(cell).join(',')).join('\r\n')}\r\n`;

module.exports = { toCsv };
