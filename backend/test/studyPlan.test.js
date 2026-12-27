const test = require('node:test');
const assert = require('node:assert');
const { rankFocus, rulesPlan, parseAiPlan } = require('../utils/studyPlan');

const mistake = (chapter, subject) => ({ chapter, subjectId: { name: subject } });

test('the chapter with most mistakes comes first', () => {
  const focus = rankFocus([mistake('Mole', 'Chemistry'), mistake('Kinematics', 'Physics'), mistake('Kinematics', 'Physics')]);
  assert.deepStrictEqual(focus[0], { chapter: 'Kinematics', subject: 'Physics', mistakes: 2 });
});

test('the rule-based plan covers seven days, with or without mistakes', () => {
  for (const focus of [[], [{ chapter: 'Mole', subject: 'Chemistry', mistakes: 1 }]]) {
    const days = rulesPlan(focus, '2026-12-28');
    assert.strictEqual(days.length, 7);
    assert.strictEqual(days[6].date, '2027-01-03');
    assert.ok(days.every(d => d.tasks.length > 0));
  }
});

test('an unusable AI answer is rejected and long days are cut to 180 minutes', () => {
  assert.strictEqual(parseAiPlan('sorry', '2026-12-28'), null);
  assert.strictEqual(parseAiPlan('{"days":[]}', '2026-12-28'), null);
  const days = Array.from({ length: 7 }, () => ({ tasks: [{ title: 'A', minutes: 170 }, { title: 'B', minutes: 170 }] }));
  const plan = parseAiPlan('```json\n' + JSON.stringify({ days }) + '\n```', '2026-12-28');
  assert.ok(plan.every(d => d.tasks.reduce((s, t) => s + t.minutes, 0) <= 180));
});
