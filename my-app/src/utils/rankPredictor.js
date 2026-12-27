// Rough JEE Main estimate. The marks -> percentile curve is approximate and moves with every
// session's difficulty, so the result is always shown as a range.
export const MAX_MARKS = 300;
const CANDIDATES = 1500000;

const CURVE = [[0, 5], [20, 30], [40, 58], [60, 75], [80, 85], [100, 91], [120, 94.5], [140, 96.7], [160, 98], [180, 98.9], [200, 99.45], [220, 99.75], [250, 99.93], [280, 99.99], [300, 100]];

export const percentileFor = (marks) => {
  const m = Math.min(MAX_MARKS, Math.max(0, Number(marks) || 0));
  const i = Math.max(1, CURVE.findIndex(([x]) => x >= m));
  const [x0, y0] = CURVE[i - 1];
  const [x1, y1] = CURVE[i];
  return y0 + ((m - x0) / (x1 - x0)) * (y1 - y0);
};

const rankAt = (marks) => Math.max(1, Math.round(((100 - percentileFor(marks)) / 100) * CANDIDATES));
const roundRank = (n) => {
  const step = n > 100000 ? 5000 : n > 10000 ? 500 : n > 1000 ? 100 : n > 100 ? 10 : 1;
  return Math.max(1, Math.round(n / step) * step);
};

// { percentile, best, worst }: the range covers about 10 marks either way
export const predict = (marks) => ({
  percentile: percentileFor(marks),
  best: roundRank(rankAt(Number(marks) + 10)),
  worst: roundRank(rankAt(Number(marks) - 10)),
});
