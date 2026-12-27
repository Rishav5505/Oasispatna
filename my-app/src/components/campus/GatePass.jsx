/** Gate pass desk for admin and staff: student leaves early -> parents are told at once. */
import React, { useState } from 'react';
import { FiLogOut, FiCornerDownLeft, FiPhone } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { Head, Empty, Loading, Field, Pill, StudentPicker } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const BLANK = { studentId: '', reason: '', pickedBy: '', phone: '' };

export const PassCard = ({ pass, onReturn, busy }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  return (
    <li className="ui-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <p className="font-extrabold text-gray-900 dark:text-white">{pass.studentId?.name || t('campus.removed')}</p>
          <span className="text-xs font-semibold text-gray-500">{[pass.studentId?.classId?.name, pass.studentId?.batchId?.name].filter(Boolean).join(' · ')}</span>
          <span className="text-xs font-bold text-gray-400">{pass.passNo}</span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 break-words">{pass.reason}</p>
        <p className="text-xs text-gray-500 mt-1">
          {t('campus.gate.outAt', { time: fmt.stamp(pass.outAt) })} · {pass.pickedBy ? t('campus.gate.with', { name: pass.pickedBy }) : t('campus.gate.alone')}
        </p>
        {pass.phone && <a href={`tel:${pass.phone}`} className="mt-1 py-1 inline-flex items-center gap-1.5 text-xs font-bold text-brand-600"><FiPhone /> {pass.phone}</a>}
      </div>
      {pass.returnedAt
        ? <Pill tone="green">{t('campus.gate.back', { time: fmt.stamp(pass.returnedAt) })}</Pill>
        : onReturn
          ? <button type="button" disabled={busy} onClick={() => onReturn(pass._id)} className="ui-btn-secondary !text-sm self-start"><FiCornerDownLeft /> {t('campus.gate.markBack')}</button>
          : <Pill tone="amber">{t('campus.gate.out')}</Pill>}
    </li>
  );
};

export default function GatePass({ students = [] }) {
  const { t } = useI18n();
  const { data, reload } = useLoad('/gate-pass');
  const { busy, run } = useAction();
  const [form, setForm] = useState(BLANK);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const out = await run(() => call('post', '/gate-pass', form), t('campus.gate.done'));
    if (out) { setForm(BLANK); reload(); }
  };
  const markBack = async (id) => { if (await run(() => call('patch', `/gate-pass/${id}/return`))) reload(); };

  return (
    <div className="space-y-6">
      <Head icon={FiLogOut} title={t('campus.nav.gatepass')} subtitle={t('campus.gate.sub')} />
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5">
        <form onSubmit={submit} className="ui-card p-5 space-y-4 self-start">
          <Field label={t('campus.student')}><StudentPicker students={students} value={form.studentId} onChange={id => setForm(f => ({ ...f, studentId: id }))} /></Field>
          <Field label={t('campus.gate.reason')}><input className="ui-input" required maxLength={300} value={form.reason} onChange={set('reason')} placeholder={t('campus.gate.reasonPh')} /></Field>
          <Field label={t('campus.gate.pickedBy')}><input className="ui-input" maxLength={100} value={form.pickedBy} onChange={set('pickedBy')} placeholder={t('campus.gate.pickedPh')} /></Field>
          <Field label={t('campus.gate.phone')}><input className="ui-input" type="tel" maxLength={20} value={form.phone} onChange={set('phone')} /></Field>
          <button type="submit" disabled={busy || !form.studentId} className="ui-btn-primary w-full justify-center"><FiLogOut /> {t('campus.gate.issue')}</button>
          <p className="text-xs text-gray-500">{t('campus.gate.hint')}</p>
        </form>
        {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.gate.none')} icon={FiLogOut} /> : (
          <ul className="space-y-3">{data.map(p => <PassCard key={p._id} pass={p} onReturn={markBack} busy={busy} />)}</ul>
        )}
      </div>
    </div>
  );
}
