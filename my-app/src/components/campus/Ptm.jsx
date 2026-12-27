/** Parent-teacher meetings: <PtmAdmin classes teachers/>, <PtmTeacher/>, <PtmParent studentId childName/>. */
import React, { useState } from 'react';
import { FiUsers, FiPlus, FiCalendar, FiClock, FiTrash2, FiPhone, FiCheck, FiX } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import Modal from '../common/Modal';
import { Head, Empty, Loading, Field, Pill, ConfirmButton } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const today = () => toDateInput(new Date());
const slotAt = (event, slot) => new Date(`${event.date}T${slot}:00`);

const EventHead = ({ event, children }) => {
  const fmt = useFormat();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-lg font-extrabold text-gray-900 dark:text-white break-words">{event.title}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 flex flex-wrap gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><FiCalendar className="text-brand-500" /> {fmt.day(event.date)}</span>
          <span className="inline-flex items-center gap-1.5"><FiClock className="text-brand-500" /> {fmt.time(event.startTime)} – {fmt.time(event.endTime)}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">{event.classIds.map(c => c.name).join(', ')}</p>
        {event.note && <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 whitespace-pre-line break-words">{event.note}</p>}
      </div>
      {children}
    </div>
  );
};

const Remark = ({ text }) => {
  const { t } = useI18n();
  return <p className="mt-2 text-sm text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-white/5 rounded-xl px-3 py-2 break-words"><b>{t('campus.ptm.remark')}:</b> {text}</p>;
};

/* ---------------------------- Admin ---------------------------- */
const Chips = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto ui-scrollbar">
    {options.map(o => {
      const on = value.includes(o._id);
      return (
        <button
          key={o._id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter(x => x !== o._id) : [...value, o._id])}
          className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition ${on ? 'bg-brand-gradient text-white border-transparent' : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300'}`}
        >{o.name}</button>
      );
    })}
  </div>
);

export function PtmAdmin({ classes = [], teachers = [] }) {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data, reload } = useLoad('/ptm');
  const { busy, run } = useAction();
  const [form, setForm] = useState(null);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const create = async (e) => {
    e.preventDefault();
    if (await run(() => call('post', '/ptm', form), t('campus.ptm.created'))) { setForm(null); reload(); }
  };
  const start = () => setForm({ title: t('campus.ptm.defaultTitle'), date: today(), startTime: '10:00', endTime: '13:00', slotMinutes: 10, classIds: [], teacherIds: [], note: '' });

  return (
    <div className="space-y-6">
      <Head icon={FiUsers} title={t('campus.nav.ptm')} subtitle={t('campus.ptm.subAdmin')} action={<button type="button" onClick={start} className="ui-btn-primary"><FiPlus /> {t('campus.ptm.new')}</button>} />
      {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.ptm.noneAdmin')} icon={FiUsers} /> : (
        <ul className="space-y-4">
          {data.map(ev => (
            <li key={ev._id} className="ui-card p-5">
              <EventHead event={ev}>
                <ConfirmButton disabled={busy} onConfirm={async () => { if (await run(() => call('delete', `/ptm/${ev._id}`), t('campus.deleted'))) reload(); }}><FiTrash2 /> {t('campus.ptm.cancelEvent')}</ConfirmButton>
              </EventHead>
              <details className="mt-3">
                <summary className="cursor-pointer py-1 text-sm font-bold text-brand-600">{t('campus.ptm.booked', { n: ev.bookings.length, total: ev.slots.length * ev.teacherIds.length })}</summary>
                {ev.bookings.length === 0 ? <p className="text-sm text-gray-500 mt-2">{t('campus.ptm.noneBooked')}</p> : (
                  <ul className="mt-2 divide-y divide-gray-100 dark:divide-white/5">
                    {ev.bookings.map(b => (
                      <li key={b._id} className="py-2.5 text-sm text-gray-700 dark:text-gray-200">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <b className="w-20">{fmt.time(b.slot)}</b><span>{b.studentId?.name || t('campus.removed')} → {b.teacherId?.name || t('campus.removed')}</span>
                          {b.attended !== null && b.attended !== undefined && <Pill tone={b.attended ? 'green' : 'red'}>{t(b.attended ? 'campus.ptm.came' : 'campus.ptm.absent')}</Pill>}
                        </div>
                        {b.remark && <Remark text={b.remark} />}
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={t('campus.ptm.new')}>
        {form && (
          <form onSubmit={create} className="space-y-4">
            <Field label={t('campus.ptm.title')}><input className="ui-input" required maxLength={150} value={form.title} onChange={set('title')} /></Field>
            <Field label={t('campus.ptm.date')}><input className="ui-input" type="date" required min={today()} value={form.date} onChange={set('date')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('common.from')}><input className="ui-input" type="time" required value={form.startTime} onChange={set('startTime')} /></Field>
              <Field label={t('common.to')}><input className="ui-input" type="time" required value={form.endTime} onChange={set('endTime')} /></Field>
            </div>
            <Field label={t('campus.ptm.minutes')}>
              <select className="ui-input" value={form.slotMinutes} onChange={set('slotMinutes')}>{[5, 10, 15, 20, 30].map(n => <option key={n} value={n}>{t('campus.ptm.min', { n })}</option>)}</select>
            </Field>
            <div><p className="text-xs font-bold text-gray-500 mb-1.5">{t('campus.ptm.classes')}</p><Chips options={classes} value={form.classIds} onChange={v => setForm(f => ({ ...f, classIds: v }))} /></div>
            <div><p className="text-xs font-bold text-gray-500 mb-1.5">{t('campus.ptm.teachers')}</p><Chips options={teachers} value={form.teacherIds} onChange={v => setForm(f => ({ ...f, teacherIds: v }))} /></div>
            <Field label={t('campus.ptm.note')}><textarea className="ui-input" maxLength={500} value={form.note} onChange={set('note')} /></Field>
            <button type="submit" disabled={busy || !form.classIds.length} className="ui-btn-primary w-full justify-center">{t('campus.ptm.create')}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* --------------------------- Teacher --------------------------- */
const MeetingRow = ({ b, started, onSaved }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { busy, run } = useAction();
  const [remark, setRemark] = useState(b.remark || '');
  const save = async (body) => { if (await run(() => call('patch', `/ptm/bookings/${b._id}`, body), t('campus.saved'))) onSaved(); };
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <b className="text-brand-600">{fmt.time(b.slot)}</b>
        <span className="font-bold text-gray-900 dark:text-white">{b.studentId?.name || t('campus.removed')}</span>
        <span className="text-xs text-gray-500">{b.studentId?.classId?.name}</span>
        {b.attended !== null && b.attended !== undefined && <Pill tone={b.attended ? 'green' : 'red'}>{t(b.attended ? 'campus.ptm.came' : 'campus.ptm.absent')}</Pill>}
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{b.parentId?.name}{b.parentId?.phone && <a href={`tel:${b.parentId.phone}`} className="ml-3 py-1 inline-flex items-center gap-1 font-bold text-brand-600"><FiPhone /> {b.parentId.phone}</a>}</p>
      {b.note && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 break-words">{t('campus.ptm.wants')}: {b.note}</p>}
      {started && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => save({ attended: true })} className="ui-btn-secondary !py-2 !text-sm"><FiCheck /> {t('campus.ptm.came')}</button>
            <button type="button" disabled={busy} onClick={() => save({ attended: false })} className="ui-btn-secondary !py-2 !text-sm"><FiX /> {t('campus.ptm.absent')}</button>
          </div>
          <div className="flex gap-2">
            <input className="ui-input flex-1 min-w-0" maxLength={500} value={remark} onChange={e => setRemark(e.target.value)} placeholder={t('campus.ptm.remarkPh')} aria-label={t('campus.ptm.remarkPh')} />
            <button type="button" disabled={busy || remark.trim() === (b.remark || '')} onClick={() => save({ remark })} className="ui-btn-primary !px-4">{t('common.save')}</button>
          </div>
        </div>
      )}
    </li>
  );
};

export function PtmTeacher() {
  const { t } = useI18n();
  const { data, reload } = useLoad('/ptm');
  return (
    <div className="space-y-6">
      <Head icon={FiUsers} title={t('campus.nav.ptm')} subtitle={t('campus.ptm.subTeacher')} />
      {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.ptm.none')} icon={FiUsers} /> : data.map(ev => (
        <div key={ev._id} className="ui-card p-5">
          <EventHead event={ev}><Pill tone="brand">{t('campus.ptm.booked', { n: ev.bookings.length, total: ev.slots.length })}</Pill></EventHead>
          {ev.bookings.length === 0 ? <p className="text-sm text-gray-500 mt-4">{t('campus.ptm.noneBooked')}</p> : (
            <ul className="mt-2 divide-y divide-gray-100 dark:divide-white/5">{ev.bookings.map(b => <MeetingRow key={b._id} b={b} started={ev.date <= today()} onSaved={reload} />)}</ul>
          )}
        </div>
      ))}
    </div>
  );
}

/* --------------------------- Parent ---------------------------- */
const BookForm = ({ event, studentId, onDone }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { busy, run } = useAction();
  const [now] = useState(() => new Date());
  const [pick, setPick] = useState({ teacherId: '', slot: '', note: '' });
  const bookedWith = event.bookings.map(b => b.teacherId?._id);
  const mySlots = event.bookings.map(b => b.slot);
  const teachers = event.teacherIds.filter(x => !bookedWith.includes(x._id));
  const free = event.slots.filter(s => slotAt(event, s) > now && !mySlots.includes(s) && !event.taken.some(x => x.teacherId === pick.teacherId && x.slot === s));
  if (!teachers.length || slotAt(event, event.slots[event.slots.length - 1]) <= now) return null;

  const book = async (e) => {
    e.preventDefault();
    if (await run(() => call('post', `/ptm/${event._id}/book`, { ...pick, studentId }), t('campus.ptm.done'))) setPick({ teacherId: '', slot: '', note: '' });
    onDone(); // also after a clash, so the taken time disappears
  };
  return (
    <form onSubmit={book} className="mt-5 pt-5 border-t border-gray-100 dark:border-white/5 space-y-4">
      <Field label={t('campus.ptm.teacher')}>
        <select className="ui-input" required value={pick.teacherId} onChange={e => setPick({ ...pick, teacherId: e.target.value, slot: '' })}>
          <option value="">{t('campus.ptm.choose')}</option>
          {teachers.map(x => <option key={x._id} value={x._id}>{x.name}</option>)}
        </select>
      </Field>
      {pick.teacherId && (
        <div>
          <p className="text-xs font-bold text-gray-500 mb-1.5">{t('campus.ptm.time')}</p>
          {free.length === 0 ? <p className="text-sm text-gray-500">{t('campus.ptm.full')}</p> : (
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
              {free.map(s => (
                <button key={s} type="button" aria-pressed={pick.slot === s} onClick={() => setPick({ ...pick, slot: s })} className={`py-2.5 rounded-xl text-sm font-bold border transition ${pick.slot === s ? 'bg-brand-gradient text-white border-transparent' : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:border-brand-300'}`}>{fmt.time(s)}</button>
              ))}
            </div>
          )}
        </div>
      )}
      {pick.slot && (
        <>
          <Field label={t('campus.ptm.wantsLabel')}><input className="ui-input" maxLength={300} value={pick.note} onChange={e => setPick({ ...pick, note: e.target.value })} /></Field>
          <button type="submit" disabled={busy} className="ui-btn-primary w-full sm:w-auto justify-center"><FiCheck /> {t('campus.ptm.book')}</button>
        </>
      )}
    </form>
  );
};

export function PtmParent({ studentId, childName }) {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data, reload } = useLoad(`/ptm?studentId=${studentId}`);
  const { busy, run } = useAction();
  const [now] = useState(() => new Date());
  const cancel = async (id) => { if (await run(() => call('delete', `/ptm/bookings/${id}`), t('campus.ptm.cancelled'))) reload(); };
  return (
    <div className="space-y-6">
      <Head icon={FiUsers} title={t('campus.nav.ptm')} subtitle={t('campus.ptm.subParent', { name: childName })} />
      {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.ptm.none')} icon={FiUsers} /> : data.map(ev => (
        <div key={ev._id} className="ui-card p-5">
          <EventHead event={ev} />
          {ev.bookings.map(b => (
            <div key={b._id} className="mt-4 rounded-2xl border border-brand-200 dark:border-brand-500/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-gray-900 dark:text-white"><span className="text-brand-600">{fmt.time(b.slot)}</span> · {b.teacherId?.name || t('campus.removed')}</p>
                {slotAt(ev, b.slot) > now && <ConfirmButton disabled={busy} onConfirm={() => cancel(b._id)}>{t('campus.ptm.cancel')}</ConfirmButton>}
              </div>
              {b.remark && <Remark text={b.remark} />}
            </div>
          ))}
          <BookForm event={ev} studentId={studentId} onDone={reload} />
        </div>
      ))}
    </div>
  );
}
