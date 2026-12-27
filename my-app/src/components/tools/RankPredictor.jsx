import '../home/home.css';
import React, { useState } from 'react';
import { FiTrendingUp, FiInfo } from 'react-icons/fi';
import { MAX_MARKS, predict } from '../../utils/rankPredictor';
import { useI18n } from '../../i18n/useI18n';

const inr = (n) => n.toLocaleString('en-IN');

// Marks slider -> estimated percentile and rank range. `initialMarks` comes from the student's own tests.
const RankPredictor = ({ initialMarks = 150, note }) => {
  const { t } = useI18n();
  const [marks, setMarks] = useState(initialMarks);
  const { percentile, best, worst } = predict(marks);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="ui-card p-6 md:p-8">
        <label htmlFor="rank-marks" className="block text-sm font-bold text-gray-700 dark:text-gray-200">{t('student.rank.marks')}</label>
        <div className="flex items-baseline gap-2 mt-3">
          <input
            type="number" min="0" max={MAX_MARKS} value={marks} aria-label={t('student.rank.marks')}
            onChange={(e) => setMarks(Math.min(MAX_MARKS, Math.max(0, Math.round(Number(e.target.value) || 0))))}
            className="ui-input !w-32 !text-3xl !font-extrabold tabular-nums dark:text-white"
          />
          <span className="text-lg font-bold text-gray-400">/ {MAX_MARKS}</span>
        </div>
        <input id="rank-marks" type="range" min="0" max={MAX_MARKS} value={marks} onChange={(e) => setMarks(Number(e.target.value))} className="home-range mt-6" style={{ '--done': `${(marks / MAX_MARKS) * 100}%` }} />
        {note && <p className="mt-4 text-sm font-semibold text-brand-600 dark:text-brand-300">{note}</p>}
        <p className="mt-4 flex gap-2 text-xs text-gray-500 dark:text-gray-400"><FiInfo className="shrink-0 mt-0.5" /> {t('student.rank.disclaimer')}</p>
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-brand-sunset text-white p-6 md:p-8 shadow-brand-glow" aria-live="polite">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <p className="relative flex items-center gap-2 text-sm font-bold text-white/80"><FiTrendingUp /> {t('student.rank.expected')}</p>
        <p className="relative mt-3 text-3xl md:text-5xl font-extrabold tracking-tight tabular-nums">{inr(best)} – {inr(worst)}</p>
        <p className="relative mt-6 text-sm font-bold text-white/80">{t('student.rank.percentile')}</p>
        <p className="relative text-2xl font-extrabold tabular-nums">≈ {percentile.toFixed(percentile > 99 ? 2 : 1)}</p>
      </div>
    </div>
  );
};

export default RankPredictor;
