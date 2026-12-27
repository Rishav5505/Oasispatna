// Overall (all exams) result of one student, shared by the report card and the class report.
// Percentages use the full marks of every exam, so 40/50 + 78/100 is 118/150, never 118/100.
const examTypeOf = (mark) => {
  if (mark.examId?.type) return mark.examId.type;
  const name = (mark.examId?.name || '').toLowerCase();
  return ['unit', 'monthly', 'final'].find(t => name.includes(t));
};

const conductFor = (percentage) => {
  if (percentage >= 85) return 'EXCELLENT';
  if (percentage >= 60) return 'VERY GOOD';
  if (percentage >= 40) return 'SATISFACTORY';
  return 'NEEDS IMPROVEMENT';
};

// marks: Marks docs of ONE student with subjectId and examId populated
function summarizeMarks(marks) {
  const bySubject = new Map();
  let totalObtained = 0;
  let totalMax = 0;

  marks.forEach(m => {
    const subjectId = m.subjectId?._id?.toString() || m.subjectId?.toString();
    if (!subjectId) return;
    if (!bySubject.has(subjectId)) {
      bySubject.set(subjectId, { subjectId, subjectName: m.subjectId?.name || 'Subject', unit: 0, monthly: 0, final: 0, total: 0, maxMarks: 0 });
    }
    const row = bySubject.get(subjectId);
    const obtained = Number(m.marks) || 0;
    const max = Number(m.maxMarks) || 100;
    const type = examTypeOf(m);
    if (type) row[type] += obtained;
    row.total += obtained;
    row.maxMarks += max;
    totalObtained += obtained;
    totalMax += max;
  });

  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(2) : 0;
  return { subjectResults: [...bySubject.values()], totalObtained, totalMax, percentage, conduct: conductFor(Number(percentage)) };
}

module.exports = { summarizeMarks };
