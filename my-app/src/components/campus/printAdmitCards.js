// Print windows for admit cards and the room-wise seating list
import { esc, absUrl, openPrintWindow, writeDoc } from '../admin/printDocs';
import oasisLogo from '../../assets/oasis_logo.png';
import { resolveUrl } from '../common/api';

const page = (title, css, body) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; padding: 12px; font-family: system-ui, 'Segoe UI', sans-serif; color: #111114; }
  .bar { text-align: center; margin-bottom: 14px; } .bar button { background: #f37021; color: #fff; border: 0; padding: 12px 24px; border-radius: 10px; font-weight: 700; font-size: 15px; }
  @media print { .bar { display: none; } body { padding: 0; } }
  ${css}</style></head><body><div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>${body}</body></html>`;

/** cards: [{ exam, date, time, subjects, rollNo, room, seat, instructions, student }] ; three fit on an A4 page */
export function printAdmitCards(cards, title = 'Admit card') {
  const win = openPrintWindow(title);
  if (!win) return;
  const logo = absUrl(oasisLogo);
  const row = (k, v) => (v ? `<div><span>${k}</span><b>${esc(v)}</b></div>` : '');
  writeDoc(win, page(title, `
    .card { border: 2px solid #111114; border-radius: 10px; overflow: hidden; margin: 0 auto 10px; max-width: 190mm; break-inside: avoid; }
    .top { display: flex; align-items: center; gap: 12px; background: #f37021; color: #fff; padding: 8px 14px; } .top img { width: 40px; height: 40px; background: #fff; border-radius: 8px; padding: 3px; }
    .top h1 { margin: 0; font-size: 17px; } .top p { margin: 0; font-size: 12px; } .top strong { margin-left: auto; letter-spacing: .08em; font-size: 13px; }
    .mid { display: flex; gap: 14px; padding: 12px 14px; } .info { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; font-size: 13px; }
    .info span { display: block; font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; }
    .photo { width: 84px; height: 100px; border: 1px solid #9ca3af; border-radius: 6px; object-fit: cover; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #6b7280; text-align: center; }
    .note { padding: 0 14px 8px; font-size: 11px; white-space: pre-line; } .sign { display: flex; justify-content: space-between; padding: 14px 14px 8px; font-size: 11px; color: #4b5563; }`,
  cards.map(c => `<section class="card">
    <div class="top"><img src="${logo}" alt=""><div><h1>Oasis JEE Classes</h1><p>${esc(c.exam)}</p></div><strong>ADMIT CARD</strong></div>
    <div class="mid"><div class="info">
      ${row('Name', c.student.name)}${row('Roll number', c.rollNo)}${row("Father's name", c.student.fatherName)}${row('Class', [c.student.className, c.student.batchName].filter(Boolean).join(' · '))}
      ${row('Date', c.date)}${row('Time', c.time)}${row('Room', c.room)}${row('Seat', c.seat)}${row('Subjects', c.subjects.join(', '))}</div>
      ${c.student.photo ? `<img class="photo" src="${esc(resolveUrl(c.student.photo))}" alt="">` : '<div class="photo">Paste photo</div>'}</div>
    ${c.instructions ? `<div class="note"><b>Instructions:</b> ${esc(c.instructions)}</div>` : ''}
    <div class="sign"><span>Student's signature</span><span>Authorised signature</span></div></section>`).join('')));
}

/** One page per room, seat by seat, with a column for the student's signature */
export function printSeating({ exam, date, time, rooms }) {
  const win = openPrintWindow('Seating plan');
  if (!win) return;
  writeDoc(win, page('Seating plan', `
    section { break-after: page; } section:last-child { break-after: auto; } h1 { margin: 0; font-size: 26px; } p { margin: 4px 0 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; } th, td { border: 1px solid #9ca3af; padding: 7px 9px; text-align: left; } th { background: #111114; color: #fff; }`,
  rooms.map(r => `<section><h1>Room ${esc(r.name)}</h1><p>${esc(exam)} · ${esc(date)} · ${esc(time)}</p><table><thead><tr><th>Seat</th><th>Roll no.</th><th>Name</th><th>Batch</th><th>Signature</th></tr></thead><tbody>${
    r.seats.map(s => `<tr><td>${esc(s.seat)}</td><td>${esc(s.rollNo)}</td><td>${esc(s.name)}</td><td>${esc(s.batch)}</td><td></td></tr>`).join('')}</tbody></table></section>`).join('')));
}
