/** <Substitutes/> admin: who takes a class when a teacher is away. <ClassChanges/> shows the result to everyone else. */
import React, { useState } from 'react';
import { FiRepeat, FiAlertTriangle, FiRotateCcw } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import { Head, Empty, Loading, Field, Pill } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const clock = (fmt, t) => (/^\d{2}:\d{2}$/.test(t) ? fmt.time(t) : t); // older rows may already read "09:00 AM"

const ClassRow = ({ item, date, onSaved }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { busy, run } = useAction();
  const save = async (value) => {
    if (!value) return;
    const body = { date, scheduleId: item._id, substituteId: value === 'cancel' ? null : value };
    if (await run(() => call('put', '/substitutions', body), t('campus.sub.saved'))) onSaved();
  };
  const undo = async () => { if (await run(() => call('delete', `/substitutions/${date}/${item._id}`), t('campus.sub.undone'))) onSaved(); };
  const needs = item.teacherAway && !item.change;
  return (
    <li className={`ui-card p-4 sm:p-5 ${needs ? '!border-red-300 dark:!border-red-500/40' : ''}`}>
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-gray-900 dark:text-white"><span className="text-brand-600">{clock(fmt, item.startTime)}</span> · {item.subject || '—'}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{[item.batch, item.room].filter(Boolean).join(' · ')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className={item.change ? 'line-through text-gray-400' : 'font-semibold text-gray-700 dark:text-gray-200'}>{item.teacher?.name || t('campus.sub.noTeacher')}</span>
            {item.teacherAway && <Pill tone="red">{t('campus.sub.away')}</Pill>}
            {item.change && <Pill tone={item.change.substitute ? 'green' : 'amber'}>{item.change.substitute ? t('campus.sub.by', { name: item.change.substitute.name }) : t('campus.sub.cancelled')}</Pill>}
          </div>
        </div>
        <div className="flex items-center gap-2 lg:w-72">
          <select className="ui-input flex-1 min-w-0" disabled={busy} value="" onChange={e => save(e.target.value)} aria-label={t('campus.sub.choose')}>
            <option value="">{t(item.change ? 'campus.sub.changeAgain' : 'campus.sub.choose')}</option>
            {item.free.map(x => <option key={x._id} value={x._id}>{x.name}</option>)}
            <option value="cancel">{t('campus.sub.cancelClass')}</option>
          </select>
          {item.change && <button type="button" disabled={busy} onClick={undo} className="ui-btn-secondary !px-3" aria-label={t('campus.sub.undo')} title={t('campus.sub.undo')}><FiRotateCcw /></button>}
        </div>
      </div>
    </li>
  );
};

export default function Substitutes() {
  const { t } = useI18n();
  const [date, setDate] = useState(() => toDateInput(new Date()));
  const { data, reload } = useLoad(`/substitutions?date=${date}`, { classes: [], onLeave: [] });
  return (
    <div className="space-y-6">
      <Head
        icon={FiRepeat} title={t('campus.nav.substitutes')} subtitle={t('campus.sub.sub')}
        action={<Field label={t('campus.sub.date')}><input type="date" className="ui-input sm:w-48" value={date} min={toDateInput(new Date())} onChange={e => e.target.value && setDate(e.target.value)} /></Field>}
      />
      {data?.onLeave.length > 0 && <p className="flex items-start gap-2 rounded-2xl bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm font-bold px-4 py-3"><FiAlertTriangle className="mt-0.5 shrink-0" /> {t('campus.sub.onLeave', { names: data.onLeave.join(', ') })}</p>}
      {data === null ? <Loading /> : data.classes.length === 0 ? <Empty text={t('campus.sub.none')} icon={FiRepeat} /> : (
        <ul className="space-y-3">{data.classes.map(c => <ClassRow key={c._id} item={c} date={date} onSaved={reload} />)}</ul>
      )}
    </div>
  );
}

// Shown above the timetable; draws nothing when there is no change
export function ClassChanges({ studentId }) {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad(`/substitutions/mine${studentId ? `?studentId=${studentId}` : ''}`);
  if (!data?.length) return null;
  return (
    <section className="ui-card p-5 mb-6">
      <h3 className="flex items-center gap-2 font-extrabold text-gray-900 dark:text-white mb-2"><FiRepeat className="text-brand-500" /> {t('campus.sub.changes')}</h3>
      <ul className="divide-y divide-gray-100 dark:divide-white/5">
        {data.map(c => (
          <li key={c._id} className="py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{c.subject} · {c.batch}</p>
              <p className="text-xs text-gray-500 mt-0.5">{fmt.day(c.date)}, {clock(fmt, c.startTime)}{c.room ? ` · ${c.room}` : ''}</p>
            </div>
            <Pill tone={c.mine ? 'brand' : c.substitute ? 'green' : 'amber'}>{c.mine ? t('campus.sub.you') : c.substitute ? t('campus.sub.by', { name: c.substitute }) : t('campus.sub.cancelled')}</Pill>
          </li>
        ))}
      </ul>
    </section>
  );
}
