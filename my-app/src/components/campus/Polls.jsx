/** <PollDesk/> admin: ask a question. <ActivePolls/> student, parent, teacher: vote (above the notices). */
import React, { useState } from 'react';
import { FiBarChart2, FiPlus, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import Modal from '../common/Modal';
import { Head, Empty, Loading, Field, Pill, ConfirmButton } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const ROLES = ['student', 'parent', 'teacher'];

const Options = ({ poll, onVote, busy }) => (
  <div className="mt-3 space-y-2">
    {poll.options.map((o, i) => {
      const pct = poll.counts && poll.total ? Math.round((poll.counts[i] / poll.total) * 100) : 0;
      const body = (
        <>
          {poll.counts && <span className="absolute inset-y-0 left-0 bg-brand-100 dark:bg-brand-500/20" style={{ width: `${pct}%` }} />}
          <span className="relative flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 min-w-0 break-words">{poll.mine === i && <FiCheck className="text-brand-600 shrink-0" />}{o}</span>
            {poll.counts && <span className="shrink-0 text-gray-600 dark:text-gray-300">{poll.counts[i]} · {pct}%</span>}
          </span>
        </>
      );
      const cls = `relative overflow-hidden block w-full text-left rounded-xl border px-4 py-3 text-sm font-bold text-gray-800 dark:text-gray-100 ${poll.mine === i ? 'border-brand-400' : 'border-gray-200 dark:border-white/10'}`;
      return onVote ? <button key={i} type="button" disabled={busy} aria-pressed={poll.mine === i} onClick={() => onVote(i)} className={`${cls} hover:border-brand-400`}>{body}</button> : <div key={i} className={cls}>{body}</div>;
    })}
  </div>
);

export function ActivePolls() {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data, reload } = useLoad('/polls');
  const { busy, run } = useAction();
  if (!data?.length) return null;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      {data.map(p => (
        <section key={p._id} className="ui-card p-5">
          <p className="flex items-center gap-2 text-xs font-bold text-brand-600 mb-1"><FiBarChart2 /> {t('campus.poll.one')}</p>
          <h3 className="font-extrabold text-gray-900 dark:text-white break-words">{p.question}</h3>
          <Options poll={p} busy={busy} onVote={async i => { if (await run(() => call('post', `/polls/${p._id}/vote`, { option: i }), t('campus.poll.voted'))) reload(); }} />
          <p className="text-xs text-gray-500 mt-3">{t('campus.poll.until', { date: fmt.day(p.closesOn) })}{p.mine !== null && ` · ${t('campus.poll.canChange')}`}</p>
        </section>
      ))}
    </div>
  );
}

export function PollDesk() {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data, reload } = useLoad('/polls');
  const { busy, run } = useAction();
  const [form, setForm] = useState(null);
  const start = () => { const d = new Date(); d.setDate(d.getDate() + 7); setForm({ question: '', options: ['', ''], roles: ['student', 'parent'], closesOn: toDateInput(d) }); };
  const create = async (e) => { e.preventDefault(); if (await run(() => call('post', '/polls', form), t('campus.poll.created'))) { setForm(null); reload(); } };
  const toggle = (r) => setForm(f => ({ ...f, roles: f.roles.includes(r) ? f.roles.filter(x => x !== r) : [...f.roles, r] }));
  return (
    <div className="space-y-6">
      <Head icon={FiBarChart2} title={t('campus.nav.polls')} subtitle={t('campus.poll.sub')} action={<button type="button" onClick={start} className="ui-btn-primary"><FiPlus /> {t('campus.poll.new')}</button>} />
      {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.poll.none')} icon={FiBarChart2} /> : (
        <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {data.map(p => (
            <li key={p._id} className="ui-card p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-extrabold text-gray-900 dark:text-white break-words min-w-0">{p.question}</h3>
                <ConfirmButton disabled={busy} onConfirm={async () => { if (await run(() => call('delete', `/polls/${p._id}`), t('campus.deleted'))) reload(); }}><FiTrash2 /> <span className="sr-only">{t('common.delete')}</span></ConfirmButton>
              </div>
              <Options poll={p} />
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <Pill tone={p.closed ? 'gray' : 'green'}>{p.closed ? t('campus.poll.closed') : t('campus.poll.until', { date: fmt.day(p.closesOn) })}</Pill>
                {t('campus.poll.votes', { n: p.total })} · {p.roles.map(r => t(`campus.role.${r}`)).join(', ')}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={t('campus.poll.new')}>
        {form && (
          <form onSubmit={create} className="space-y-4">
            <Field label={t('campus.poll.question')}><input className="ui-input" required maxLength={300} value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} placeholder={t('campus.poll.example')} /></Field>
            {form.options.map((o, i) => (
              <div key={i} className="flex items-end gap-2">
                <Field label={t('campus.poll.option', { n: i + 1 })} className="flex-1"><input className="ui-input" required maxLength={100} value={o} onChange={e => setForm(f => ({ ...f, options: f.options.map((x, n) => (n === i ? e.target.value : x)) }))} /></Field>
                {form.options.length > 2 && <button type="button" onClick={() => setForm(f => ({ ...f, options: f.options.filter((_, n) => n !== i) }))} aria-label={t('common.delete')} className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-gray-500 hover:text-red-600"><FiX /></button>}
              </div>
            ))}
            {form.options.length < 6 && <button type="button" onClick={() => setForm(f => ({ ...f, options: [...f.options, ''] }))} className="ui-btn-secondary !text-sm"><FiPlus /> {t('campus.poll.addOption')}</button>}
            <div>
              <p className="text-xs font-bold text-gray-500 mb-1.5">{t('campus.poll.who')}</p>
              <div className="flex flex-wrap gap-2">{ROLES.map(r => <button key={r} type="button" aria-pressed={form.roles.includes(r)} onClick={() => toggle(r)} className={`px-4 py-2 rounded-xl text-sm font-bold border ${form.roles.includes(r) ? 'bg-brand-gradient text-white border-transparent' : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300'}`}>{t(`campus.role.${r}`)}</button>)}</div>
            </div>
            <Field label={t('campus.poll.lastDay')}><input type="date" className="ui-input" required min={toDateInput(new Date())} value={form.closesOn} onChange={e => setForm({ ...form, closesOn: e.target.value })} /></Field>
            <button type="submit" disabled={busy || !form.roles.length} className="ui-btn-primary w-full justify-center">{t('campus.poll.create')}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
