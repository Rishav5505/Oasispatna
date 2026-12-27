const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const isTime = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));

// Every slot that fits completely between start and end
function slotsOf({ startTime, endTime, slotMinutes }) {
  const out = [];
  for (let m = toMin(startTime); m + slotMinutes <= toMin(endTime); m += slotMinutes) out.push(toTime(m));
  return out;
}

const slotStart = (date, slot) => new Date(`${date}T${slot}:00+05:30`);

module.exports = { slotsOf, slotStart, isTime, isDay };
