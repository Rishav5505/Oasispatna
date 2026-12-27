/** Student's own attendance: total, each subject, a month calendar and the classes of the chosen day. */
import React, { useMemo, useState } from 'react';
import { FiCheckCircle, FiChevronLeft, FiChevronRight, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import { Head, Empty, Loading, Pill } from '../campus/ui';
import { useFormat, useLoad } from '../campus/useCampus';

const GOAL = 75;
const count = (list) => {
  const present = list.filter(r => r.status === 'present').length;
  return { present, total: list.length, pct: list.length ? Math.round((present / list.length) * 100) : 0 };
};
const DAY_STYLE = {
  present: 'bg-emerald-500 text-white',
  absent: 'bg-rose-500 text-white',
  mixed: 'bg-amber-400 text-gray-900',
};

export default function MyAttendance({ studentId }) {
  const { t, lang } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad(`/attendance/student/${studentId}`, false);
  const [subject, setSubject] = useState('');
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [picked, setPicked] = useState(() => toDateInput(new Date()));

  const subjects = useMemo(() => {
    const map = new Map();
    (data || []).forEach(r => { const n = r.subjectId?.name || '—'; map.set(n, [...(map.get(n) || []), r]); });
    return [...map].map(([name, list]) => ({ name, ...count(list) })).sort((a, b) => a.pct - b.pct);
  }, [data]);
  const shown = useMemo(() => (data || []).filter(r => !subject || (r.subjectId?.name || '—') === subject), [data, subject]);
  const byDay = useMemo(() => {
    const map = {};
    shown.forEach(r => { const k = toDateInput(r.date); (map[k] = map[k] || []).push(r); });
    return map;
  }, [shown]);

  if (data === null) return <Loading />;
  const head = <Head icon={FiCheckCircle} title={t('student.nav.myAttendance')} subtitle={t('student.att.sub')} />;
  if (!data || !data.length) return <div className="space-y-6">{head}<Empty text={t(data ? 'student.att.none' : 'student.att.failed')} icon={data ? FiCalendar : FiAlertTriangle} /></div>;

  const all = count(shown);
  const need = Math.ceil((GOAL * all.total - 100 * all.present) / (100 - GOAL));
  const canMiss = Math.floor((100 * all.present) / GOAL - all.total);
  const advice = need > 0 ? t('student.att.need', { n: need }) : canMiss > 0 ? t('student.att.canMiss', { n: canMiss }) : t('student.att.edge');

  const now = new Date();
  const isThisMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (n) => { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); setPicked(''); };
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + i).toLocaleDateString(locale, { weekday: 'short' }));
  const inMonth = count(shown.filter(r => { const d = new Date(r.date); return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth(); }));

  return (
    <div className="space-y-6">
      {head}
      <section className="ui-card p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-3 text-center">
          {[['student.att.rate', `${all.pct}%`, all.pct >= GOAL ? 'text-emerald-600' : 'text-rose-600'], ['student.att.present', all.present, 'text-gray-900 dark:text-white'], ['student.att.absent', all.total - all.present, 'text-gray-900 dark:text-white']].map(([k, v, cls]) => (
            <div key={k} className="rounded-2xl bg-gray-50 dark:bg-white/5 p-3 sm:p-4"><p className="text-xs font-bold text-gray-500">{t(k)}</p><p className={`text-2xl sm:text-3xl font-extrabold mt-1 ${cls}`}>{v}</p></div>
          ))}
        </div>
        <p className={`mt-4 rounded-xl px-4 py-3 text-sm font-bold ${need > 0 ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'}`}>{advice}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="ui-card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <button type="button" onClick={() => move(-1)} aria-label={t('student.att.prev')} className="w-11 h-11 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-white/5"><FiChevronLeft /></button>
            <div className="text-center">
              <h2 className="!text-lg font-extrabold text-gray-900 dark:text-white">{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h2>
              <p className="text-xs text-gray-500">{inMonth.total ? t('student.att.month', { p: inMonth.present, n: inMonth.total }) : t('student.att.monthNone')}</p>
            </div>
            <button type="button" disabled={isThisMonth} onClick={() => move(1)} aria-label={t('student.att.next')} className="w-11 h-11 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-white/5 disabled:opacity-30"><FiChevronRight /></button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {weekdays.map(d => <span key={d} className="text-xs font-bold text-gray-500 pb-1">{d}</span>)}
            {Array.from({ length: month.getDay() }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const key = toDateInput(new Date(month.getFullYear(), month.getMonth(), i + 1));
              const list = byDay[key];
              const c = list && count(list);
              const state = c && (c.present === c.total ? 'present' : c.present === 0 ? 'absent' : 'mixed');
              return (
                <button
                  key={key} type="button" disabled={!list} onClick={() => setPicked(key)} aria-pressed={picked === key}
                  aria-label={list ? `${fmt.day(key)}: ${t('student.att.month', { p: c.present, n: c.total })}` : fmt.day(key)}
                  className={`aspect-square min-h-[36px] w-full rounded-xl text-sm font-bold ${state ? DAY_STYLE[state] : 'text-gray-400 dark:text-gray-500'} ${picked === key && list ? 'ring-2 ring-offset-2 ring-gray-900 dark:ring-white dark:ring-offset-gray-900' : ''}`}
                >{i + 1}</button>
              );
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
            {['present', 'absent', 'mixed'].map(s => <li key={s} className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded ${DAY_STYLE[s]}`} />{t(`student.att.${s}`)}</li>)}
          </ul>
          {byDay[picked] && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-white mb-2">{fmt.day(picked)}</h3>
              <ul className="space-y-2">
                {byDay[picked].map(r => (
                  <li key={r._id} className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-gray-700 dark:text-gray-200">{r.subjectId?.name || '—'}</span><Pill tone={r.status === 'present' ? 'green' : 'red'}>{t(`student.att.${r.status}`)}</Pill></li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="ui-card p-5 sm:p-6">
          <h2 className="!text-lg font-extrabold text-gray-900 dark:text-white">{t('student.att.bySubject')}</h2>
          <p className="text-xs text-gray-500 mb-3">{t('student.att.tap')}</p>
          <ul className="space-y-2">
            {[{ name: '', ...count(data) }, ...subjects].map(s => (
              <li key={s.name || 'all'}>
                <button type="button" aria-pressed={subject === s.name} onClick={() => setSubject(s.name)} className={`w-full text-left rounded-xl border px-4 py-3 ${subject === s.name ? 'border-brand-400 bg-brand-50 dark:bg-brand-500/10' : 'border-gray-200 dark:border-white/10'}`}>
                  <span className="flex items-center justify-between gap-3 text-sm font-bold text-gray-900 dark:text-white"><span>{s.name || t('student.att.all')}</span><span>{s.pct}% <span className="font-semibold text-gray-500">({s.present}/{s.total})</span></span></span>
                  <span className="mt-2 block h-1.5 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden"><span className={`block h-full rounded-full ${s.pct >= GOAL ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${s.pct}%` }} /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
