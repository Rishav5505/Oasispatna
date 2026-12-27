/** <AdmitCardDesk/> admin: roll numbers, rooms and seats for an exam. <MyAdmitCards/> student / parent dashboard card. */
import React, { useState } from 'react';
import { FiCreditCard, FiPlus, FiTrash2, FiPrinter, FiSend, FiShuffle, FiGrid } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import { Head, Empty, Loading, Field, Pill } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';
import { printAdmitCards, printSeating } from './printAdmitCards';

const PlanEditor = ({ examId }) => {
  const { data, reload } = useLoad(`/admit-cards/exam/${examId}`, { failed: true });
  if (data === null) return <Loading />;
  if (data.failed) return null;
  return <PlanForm key={data.plan?.updatedAt || 'new'} data={data} onSaved={reload} />;
};

const PlanForm = ({ data, onSaved }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { busy, run } = useAction();
  const { exam, plan, students } = data;
  const [form, setForm] = useState(() => ({
    startTime: plan?.startTime || '10:00', endTime: plan?.endTime || '13:00', instructions: plan?.instructions ?? t('campus.admit.defaultRules'),
    rooms: plan?.rooms || [{ name: '1', seats: 30 }],
  }));
  const setRoom = (i, k, v) => setForm(f => ({ ...f, rooms: f.rooms.map((r, n) => (n === i ? { ...r, [k]: v } : r)) }));
  const total = form.rooms.reduce((n, r) => n + (Number(r.seats) || 0), 0);
  const seats = (plan?.seats || []).filter(s => s.studentId);
  const date = fmt.day(exam.date);
  const time = plan ? `${fmt.time(plan.startTime)} – ${fmt.time(plan.endTime)}` : '';

  const make = async (e) => { e.preventDefault(); if (await run(() => call('post', `/admit-cards/exam/${exam._id}`, form), t('campus.admit.made'))) onSaved(); };
  const publish = async () => { if (await run(() => call('post', `/admit-cards/exam/${exam._id}/publish`), t('campus.admit.sent'))) onSaved(); };
  const cards = () => printAdmitCards([...seats].sort((a, b) => a.rollNo.localeCompare(b.rollNo)).map(s => ({
    exam: exam.name, date, time, subjects: exam.subjects.map(x => x.name), rollNo: s.rollNo, room: s.room, seat: s.seat, instructions: plan.instructions,
    student: { name: s.studentId.name, fatherName: s.studentId.fatherName, className: exam.classId?.name, batchName: s.studentId.batchId?.name },
  })));
  const byRoom = plan ? plan.rooms.map(r => ({ name: r.name, seats: seats.filter(s => s.room === r.name).sort((a, b) => a.seat - b.seat).map(s => ({ seat: s.seat, rollNo: s.rollNo, name: s.studentId.name, batch: s.studentId.batchId?.name || '' })) })).filter(r => r.seats.length) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5">
      <form onSubmit={make} className="ui-card p-5 space-y-4 self-start">
        <p className="text-sm text-gray-600 dark:text-gray-300"><b>{exam.classId?.name}</b> · {date} · {t('campus.admit.students', { n: students })}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('common.from')}><input type="time" required className="ui-input" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} /></Field>
          <Field label={t('common.to')}><input type="time" required className="ui-input" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} /></Field>
        </div>
        <div className="space-y-2">
          {form.rooms.map((r, i) => (
            <div key={i} className="flex items-end gap-2">
              <Field label={t('campus.admit.room')} className="flex-1"><input required maxLength={40} className="ui-input" value={r.name} onChange={e => setRoom(i, 'name', e.target.value)} /></Field>
              <Field label={t('campus.admit.seats')} className="w-24"><input required type="number" min={1} max={500} className="ui-input" value={r.seats} onChange={e => setRoom(i, 'seats', e.target.value)} /></Field>
              <button type="button" disabled={form.rooms.length === 1} onClick={() => setForm(f => ({ ...f, rooms: f.rooms.filter((_, n) => n !== i) }))} aria-label={t('campus.admit.removeRoom')} className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-gray-500 hover:text-red-600 disabled:opacity-30"><FiTrash2 /></button>
            </div>
          ))}
          <button type="button" onClick={() => setForm(f => ({ ...f, rooms: [...f.rooms, { name: String(f.rooms.length + 1), seats: 30 }] }))} className="ui-btn-secondary !text-sm"><FiPlus /> {t('campus.admit.addRoom')}</button>
          <p className={`text-xs font-bold ${total < students ? 'text-red-600' : 'text-gray-500'}`}>{t('campus.admit.total', { seats: total, students })}</p>
        </div>
        <Field label={t('campus.admit.rules')}><textarea className="ui-input min-h-[90px]" maxLength={1000} value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} /></Field>
        <button type="submit" disabled={busy || total < students} className="ui-btn-primary w-full justify-center"><FiShuffle /> {t(plan ? 'campus.admit.again' : 'campus.admit.make')}</button>
        {plan?.published && <p className="text-xs text-gray-500">{t('campus.admit.againHint')}</p>}
      </form>

      {!plan ? <Empty text={t('campus.admit.noPlan')} icon={FiGrid} /> : (
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={plan.published ? 'green' : 'amber'}>{t(plan.published ? 'campus.admit.published' : 'campus.admit.draft')}</Pill>
            {!plan.published && <button type="button" disabled={busy} onClick={publish} className="ui-btn-primary !py-2 !text-sm"><FiSend /> {t('campus.admit.publish')}</button>}
            <button type="button" onClick={cards} className="ui-btn-secondary !py-2 !text-sm"><FiPrinter /> {t('campus.admit.printCards')}</button>
            <button type="button" onClick={() => printSeating({ exam: exam.name, date, time, rooms: byRoom })} className="ui-btn-secondary !py-2 !text-sm"><FiPrinter /> {t('campus.admit.printSeats')}</button>
          </div>
          {byRoom.map(r => (
            <section key={r.name} className="ui-card p-5">
              <h3 className="font-extrabold text-gray-900 dark:text-white mb-3">{t('campus.admit.room')} {r.name} <span className="text-sm font-semibold text-gray-500">({r.seats.length})</span></h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                {r.seats.map(s => (
                  <li key={s.seat} className="flex items-center gap-3 rounded-xl bg-gray-50 dark:bg-white/5 px-3 py-2">
                    <b className="w-8 text-brand-600">{s.seat}</b>
                    <span className="min-w-0"><span className="block truncate text-sm font-bold text-gray-900 dark:text-white">{s.name}</span><span className="text-xs text-gray-500">{s.rollNo}</span></span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export function AdmitCardDesk() {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad('/exams');
  const [examId, setExamId] = useState('');
  const today = toDateInput(new Date());
  const exams = (data || []).filter(e => e.classId && toDateInput(e.date) >= today).sort((a, b) => new Date(a.date) - new Date(b.date));
  return (
    <div className="space-y-6">
      <Head icon={FiCreditCard} title={t('campus.nav.admitcards')} subtitle={t('campus.admit.sub')} />
      {data === null ? <Loading /> : exams.length === 0 ? <Empty text={t('campus.admit.noExam')} icon={FiCreditCard} /> : (
        <>
          <Field label={t('campus.admit.exam')} className="max-w-xl">
            <select className="ui-input" value={examId} onChange={e => setExamId(e.target.value)}>
              <option value="">{t('campus.admit.choose')}</option>
              {exams.map(e => <option key={e._id} value={e._id}>{e.name} · {e.classId.name} · {fmt.day(e.date)}</option>)}
            </select>
          </Field>
          {examId && <PlanEditor key={examId} examId={examId} />}
        </>
      )}
    </div>
  );
}

export function MyAdmitCards({ studentId }) {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad(`/admit-cards/mine${studentId ? `?studentId=${studentId}` : ''}`);
  if (!data?.length) return null;
  const time = (c) => `${fmt.time(c.startTime)} – ${fmt.time(c.endTime)}`;
  return (
    <>
      {data.map(c => (
        <section key={c._id} className="ui-card p-5 !border-brand-200 dark:!border-brand-500/30">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-brand-600">{t('campus.admit.card')}</p>
              <p className="text-lg font-extrabold text-gray-900 dark:text-white">{c.exam}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">{fmt.day(c.date)}, {time(c)}</p>
            </div>
            <button type="button" onClick={() => printAdmitCards([{ ...c, date: fmt.day(c.date), time: time(c) }])} className="ui-btn-primary !text-sm"><FiPrinter /> {t('campus.admit.download')}</button>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[['campus.admit.roll', c.rollNo], ['campus.admit.room', c.room], ['campus.admit.seat', c.seat]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-gray-50 dark:bg-white/5 py-2.5 px-1"><dt className="text-xs font-semibold text-gray-500">{t(k)}</dt><dd className="font-extrabold text-gray-900 dark:text-white break-words">{v}</dd></div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}
