const { addDays } = require('./time');

const DAILY_MINUTES_CAP = 180;

// Weak chapters: most open mistakes first
function rankFocus(mistakes, limit = 6) {
  const map = new Map();
  for (const m of mistakes) {
    const subject = (m.subjectId && m.subjectId.name) || 'General';
    const chapter = m.chapter || `${subject} mixed practice`;
    const key = `${subject}|${chapter}`;
    const row = map.get(key) || { chapter, subject, mistakes: 0 };
    row.mistakes += 1;
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => b.mistakes - a.mistakes).slice(0, limit);
}

// Plan without AI: revise a weak chapter, retry its mistakes, then the daily practice; day 7 = mock + review
function rulesPlan(focus, start) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    if (i === 6) {
      return { date, tasks: [
        { title: 'Take one full online test', subject: 'Mock test', minutes: 90 },
        { title: 'Review every wrong answer in the Mistake Notebook', subject: 'Revision', minutes: 45 },
      ] };
    }
    const tasks = [];
    if (focus.length) {
      const f = focus[i % focus.length];
      tasks.push({ title: `Revise notes and formulas: ${f.chapter}`, subject: f.subject, minutes: 40 });
      tasks.push({ title: `Retry your mistakes: ${f.chapter}`, subject: f.subject, minutes: 30 });
    } else {
      tasks.push({ title: 'Revise what was taught in class today', subject: 'Revision', minutes: 45 });
    }
    tasks.push({ title: 'Finish today\'s Daily Practice (DPP)', subject: 'Practice', minutes: 25 });
    return { date, tasks };
  });
}

// Accept an AI answer only if it is a sane 7-day plan; otherwise null
function parseAiPlan(text, start) {
  try {
    const json = JSON.parse(String(text).replace(/^[^{[]*/, '').replace(/[^}\]]*$/, ''));
    const days = Array.isArray(json) ? json : json.days;
    if (!Array.isArray(days) || days.length !== 7) return null;
    return days.map((d, i) => {
      let left = DAILY_MINUTES_CAP;
      const tasks = (d.tasks || []).slice(0, 5).map(t => {
        const minutes = Math.min(left, Math.max(10, Math.round(Number(t.minutes)) || 30));
        left -= minutes;
        return { title: String(t.title || '').trim().slice(0, 200), subject: String(t.subject || '').trim().slice(0, 60), minutes };
      }).filter(t => t.title && t.minutes >= 10);
      if (!tasks.length) throw new Error('empty day');
      return { date: addDays(start, i), tasks };
    });
  } catch {
    return null;
  }
}

module.exports = { rankFocus, rulesPlan, parseAiPlan };
