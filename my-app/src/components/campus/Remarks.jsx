/** Stars and concerns: <GiveRemarks/> teacher & admin, <MyRemarks studentId?/> student & parent. */
import React, { useState } from 'react';
import { FiStar, FiAlertCircle, FiTrash2, FiSend } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { Head, Empty, Loading, Field, ConfirmButton, StudentPicker } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const REASONS = { star: ['homework', 'participation', 'improvement', 'helping', 'other'], concern: ['homework', 'late', 'discipline', 'other'] };

const Row = ({ item, title, children }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const star = item.kind === 'star';
  return (
    <li className="ui-card p-4 flex items-start gap-3">
      <span className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-lg ${star ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20' : 'bg-red-100 text-red-600 dark:bg-red-500/20'}`}>{star ? <FiStar className="fill-current" /> : <FiAlertCircle />}</span>
      <div className="min-w-0 flex-1">
        <p className="font-extrabold text-gray-900 dark:text-white">{title}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300 break-words">{t(`campus.rem.r.${item.reason}`)}{item.note && `: ${item.note}`}</p>
        <p className="text-xs text-gray-500 mt-1">{item.byId?.name || t('campus.removed')} · {fmt.stamp(item.createdAt)}</p>
      </div>
      {children}
    </li>
  );
};

export function GiveRemarks() {
  const { t } = useI18n();
  const students = useLoad('/remarks/students');
  const given = useLoad('/remarks/given');
  const { busy, run } = useAction();
  const [form, setForm] = useState({ studentId: '', kind: 'star', reason: 'homework', note: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => call('post', '/remarks', form), t('campus.rem.done'))) { setForm(f => ({ ...f, studentId: '', note: '' })); given.reload(); }
  };
  return (
    <div className="space-y-6">
      <Head icon={FiStar} title={t('campus.nav.remarks')} subtitle={t('campus.rem.subGive')} />
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5">
        <form onSubmit={submit} className="ui-card p-5 space-y-4 self-start">
          <Field label={t('campus.student')}><StudentPicker students={students.data || []} value={form.studentId} onChange={id => setForm(f => ({ ...f, studentId: id }))} /></Field>
          <div className="grid grid-cols-2 gap-2">
            {['star', 'concern'].map(k => (
              <button key={k} type="button" aria-pressed={form.kind === k} onClick={() => setForm(f => ({ ...f, kind: k, reason: 'homework' }))} className={`py-3 rounded-xl text-sm font-bold border flex items-center justify-center gap-2 transition ${form.kind === k ? 'bg-brand-gradient text-white border-transparent' : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300'}`}>
                {k === 'star' ? <FiStar /> : <FiAlertCircle />} {t(`campus.rem.${k}`)}
              </button>
            ))}
          </div>
          <Field label={t('campus.rem.for')}><select className="ui-input" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>{REASONS[form.kind].map(r => <option key={r} value={r}>{t(`campus.rem.r.${r}`)}</option>)}</select></Field>
          <Field label={t(form.kind === 'star' ? 'campus.rem.note' : 'campus.rem.what')}><textarea className="ui-input min-h-[80px]" maxLength={300} required={form.kind === 'concern'} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></Field>
          <button type="submit" disabled={busy || !form.studentId} className="ui-btn-primary w-full justify-center"><FiSend /> {t('campus.rem.send')}</button>
          <p className="text-xs text-gray-500">{t('campus.rem.hint')}</p>
        </form>
        {given.data === null ? <Loading /> : given.data.length === 0 ? <Empty text={t('campus.rem.noneGiven')} icon={FiStar} /> : (
          <ul className="space-y-3">{given.data.map(r => (
            <Row key={r._id} item={r} title={[r.studentId?.name || t('campus.removed'), r.studentId?.classId?.name].filter(Boolean).join(' · ')}>
              <ConfirmButton disabled={busy} onConfirm={async () => { if (await run(() => call('delete', `/remarks/${r._id}`), t('campus.deleted'))) given.reload(); }}><FiTrash2 /> <span className="sr-only">{t('common.delete')}</span></ConfirmButton>
            </Row>
          ))}</ul>
        )}
      </div>
    </div>
  );
}

export function MyRemarks({ studentId }) {
  const { t } = useI18n();
  const { data } = useLoad(`/remarks/mine${studentId ? `?studentId=${studentId}` : ''}`, { stars: 0, list: [] });
  return (
    <div className="space-y-6">
      <Head icon={FiStar} title={t('campus.nav.remarks')} subtitle={t('campus.rem.subMine')} />
      {data === null ? <Loading /> : (
        <>
          <div className="rounded-3xl bg-brand-sunset text-white p-6 flex items-center gap-4"><FiStar className="text-4xl fill-white shrink-0" /><div><p className="text-3xl font-extrabold">{data.stars}</p><p className="text-sm font-semibold text-white/90">{t('campus.rem.total')}</p></div></div>
          {data.list.length === 0 ? <Empty text={t('campus.rem.noneMine')} icon={FiStar} /> : <ul className="space-y-3">{data.list.map(r => <Row key={r._id} item={r} title={t(`campus.rem.${r.kind}`)} />)}</ul>}
        </>
      )}
    </div>
  );
}
