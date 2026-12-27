/** Help desk. role: student | parent | teacher (own tickets) or admin | staff (everyone's). */
import React, { useState } from 'react';
import { FiLifeBuoy, FiPlus, FiSend, FiChevronDown, FiCheck, FiRotateCcw } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import Modal from '../common/Modal';
import { Head, Empty, Loading, Field, Pill, Tabs } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const CATEGORIES = ['fees', 'classes', 'teacher', 'facility', 'app', 'other'];
const TONE = { open: 'amber', in_progress: 'brand', resolved: 'green' };
const BLANK = { category: 'classes', subject: '', message: '' };

const TicketCard = ({ ticket, office, onChanged }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { busy, run } = useAction();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const reply = async (e) => {
    e.preventDefault();
    if (await run(() => call('post', `/helpdesk/${ticket._id}/reply`, { message: text }), t('campus.desk.sent'))) { setText(''); onChanged(); }
  };
  const setStatus = async (status) => { if (await run(() => call('patch', `/helpdesk/${ticket._id}`, { status }))) onChanged(); };

  return (
    <li className="ui-card overflow-hidden">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full text-left p-4 sm:p-5 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Pill tone={TONE[ticket.status]}>{t(`campus.desk.status.${ticket.status}`)}</Pill>
            <Pill>{t(`campus.desk.cat.${ticket.category}`)}</Pill>
            <span className="text-xs font-bold text-gray-400">{ticket.ticketNo}</span>
          </div>
          <p className="font-extrabold text-gray-900 dark:text-white break-words">{ticket.subject}</p>
          <p className="text-xs text-gray-500 mt-1">
            {office && `${ticket.userId?.name || t('campus.removed')} · ${t(`campus.role.${ticket.role}`)} · `}{fmt.stamp(ticket.updatedAt)}
          </p>
        </div>
        <FiChevronDown className={`mt-1 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 sm:px-5 pb-5 space-y-3 border-t border-gray-100 dark:border-white/5 pt-4">
          {ticket.messages.map(m => {
            const mine = office === m.fromOffice;
            return (
              <div key={m._id} className={`max-w-[88%] w-fit rounded-2xl px-4 py-2.5 ${mine ? 'ml-auto bg-brand-50 dark:bg-brand-500/15' : 'bg-gray-100 dark:bg-white/5'}`}>
                <p className="text-sm text-gray-800 dark:text-gray-100 whitespace-pre-line break-words">{m.text}</p>
                <p className="text-[11px] text-gray-500 mt-1">{m.fromOffice ? t('campus.desk.office') : (m.by?.name || t('campus.removed'))} · {fmt.stamp(m.at)}</p>
              </div>
            );
          })}
          <form onSubmit={reply} className="flex gap-2 pt-1">
            <input className="ui-input flex-1 min-w-0" value={text} onChange={e => setText(e.target.value)} maxLength={2000} placeholder={t('campus.desk.replyPh')} aria-label={t('campus.desk.replyPh')} />
            <button type="submit" disabled={busy || !text.trim()} className="ui-btn-primary !px-4" aria-label={t('campus.desk.send')}><FiSend /></button>
          </form>
          {office && (ticket.status !== 'resolved'
            ? <button type="button" disabled={busy} onClick={() => setStatus('resolved')} className="ui-btn-secondary !text-sm"><FiCheck /> {t('campus.desk.resolve')}</button>
            : <button type="button" disabled={busy} onClick={() => setStatus('open')} className="ui-btn-secondary !text-sm"><FiRotateCcw /> {t('campus.desk.reopen')}</button>)}
          {!office && ticket.status === 'resolved' && <p className="text-xs text-gray-500">{t('campus.desk.reopenHint')}</p>}
        </div>
      )}
    </li>
  );
};

export default function HelpDesk({ role, onCountChange }) {
  const { t } = useI18n();
  const office = role === 'admin' || role === 'staff';
  const { data, reload } = useLoad('/helpdesk');
  const { busy, run } = useAction();
  const [status, setStatus] = useState('active');
  const [form, setForm] = useState(null);

  const changed = () => { reload(); onCountChange?.(); };
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => call('post', '/helpdesk', form), t('campus.desk.created'))) { setForm(null); setStatus('active'); reload(); }
  };
  const active = (data || []).filter(x => x.status !== 'resolved');
  const done = (data || []).filter(x => x.status === 'resolved');
  const list = status === 'active' ? active : done;

  return (
    <div className="space-y-6">
      <Head
        icon={FiLifeBuoy} title={t('campus.nav.helpdesk')} subtitle={t(office ? 'campus.desk.subOffice' : 'campus.desk.sub')}
        action={!office && <button type="button" onClick={() => setForm(BLANK)} className="ui-btn-primary"><FiPlus /> {t('campus.desk.new')}</button>}
      />
      <Tabs value={status} onChange={setStatus} options={[{ id: 'active', label: t('campus.desk.active'), count: active.length }, { id: 'done', label: t('campus.desk.status.resolved') }]} />
      {data === null ? <Loading /> : list.length === 0 ? <Empty text={t(status === 'active' ? 'campus.desk.none' : 'campus.desk.noneDone')} /> : (
        <ul className="space-y-3">{list.map(x => <TicketCard key={x._id} ticket={x} office={office} onChanged={changed} />)}</ul>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={t('campus.desk.new')}>
        {form && (
          <form onSubmit={submit} className="space-y-4">
            <Field label={t('campus.desk.about')}>
              <select className="ui-input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.filter(c => role !== 'teacher' || c !== 'teacher').map(c => <option key={c} value={c}>{t(`campus.desk.cat.${c}`)}</option>)}
              </select>
            </Field>
            {form.category === 'teacher' && <p className="text-xs font-semibold text-gray-500">{t('campus.desk.private')}</p>}
            <Field label={t('campus.desk.subject')}><input className="ui-input" required maxLength={150} value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} /></Field>
            <Field label={t('campus.desk.message')}><textarea className="ui-input min-h-[120px]" required maxLength={2000} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
            <button type="submit" disabled={busy} className="ui-btn-primary w-full justify-center"><FiSend /> {t('campus.desk.send')}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
