// Small building blocks shared by the campus pages (help desk, PTM, feedback, library, gate pass).
import React, { useMemo, useState } from 'react';
import { FiInbox, FiSearch, FiX } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';

export const Head = ({ icon, title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-center gap-3 min-w-0">
      <span className="w-11 h-11 shrink-0 rounded-xl bg-brand-gradient text-white flex items-center justify-center text-lg shadow-brand-soft">{React.createElement(icon)}</span>
      <div className="min-w-0">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);

export const Empty = ({ text, icon: Icon = FiInbox }) => (
  <div className="ui-card py-12 px-5 flex flex-col items-center text-center gap-3">
    <span className="w-14 h-14 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center text-2xl">{Icon && <Icon />}</span>
    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 max-w-sm">{text}</p>
  </div>
);

export const Loading = () => <div className="space-y-3" aria-busy="true">{[0, 1, 2].map(i => <div key={i} className="ui-skeleton h-24" />)}</div>;

export const Field = ({ label, children, className = '' }) => (
  <label className={`block min-w-0 ${className}`}>
    <span className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5">{label}</span>
    {children}
  </label>
);

const TONES = {
  gray: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  green: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
};
export const Pill = ({ tone = 'gray', children }) => <span className={`ui-badge self-start sm:self-center ${TONES[tone]}`}>{children}</span>;

export const Tabs = ({ value, onChange, options }) => (
  <div role="tablist" className="flex max-w-full overflow-x-auto no-scrollbar p-1 rounded-2xl bg-gray-100 dark:bg-white/10 w-fit">
    {options.map(o => (
      <button
        key={o.id} type="button" role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}
        className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${value === o.id ? 'bg-white dark:bg-ink-800 text-brand-600 shadow-card' : 'text-gray-500 dark:text-gray-300 hover:text-brand-600'}`}
      >
        {o.label}{o.count > 0 && <span className="ml-1.5 ui-badge bg-brand-gradient text-white !px-1.5 !py-0.5">{o.count}</span>}
      </button>
    ))}
  </div>
);

export const SearchBox = ({ value, onChange, placeholder }) => (
  <div className="relative flex-1 min-w-0">
    <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    <input className="ui-input !pl-10" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
  </div>
);

// Two-tap button, so a delete/cancel never happens by accident
export const ConfirmButton = ({ onConfirm, children, disabled, className = '' }) => {
  const { t } = useI18n();
  const [ask, setAsk] = useState(false);
  if (!ask) {
    return <button type="button" disabled={disabled} onClick={() => setAsk(true)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 ${className}`}>{children}</button>;
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" disabled={disabled} onClick={() => { setAsk(false); onConfirm(); }} className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700">{t('campus.sure')}</button>
      <button type="button" onClick={() => setAsk(false)} className="px-3 py-2 rounded-xl text-xs font-bold bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300">{t('common.no')}</button>
    </span>
  );
};

// Type a name, tap the student
export const StudentPicker = ({ students, value, onChange }) => {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const picked = students.find(s => s._id === value);
  const matches = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? students.filter(s => `${s.name} ${s.classId?.name || ''}`.toLowerCase().includes(k)).slice(0, 6) : [];
  }, [q, students]);

  if (picked) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 px-3.5 py-2.5">
        <span className="min-w-0 truncate text-sm font-bold text-gray-900 dark:text-white">{picked.name} <span className="font-semibold text-gray-500">{picked.classId?.name}</span></span>
        <button type="button" onClick={() => { onChange(''); setQ(''); }} aria-label={t('campus.change')} className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-gray-500 hover:text-red-600"><FiX /></button>
      </div>
    );
  }
  return (
    <div>
      <SearchBox value={q} onChange={setQ} placeholder={t('campus.findStudent')} />
      {q.trim() && (
        <ul className="mt-2 rounded-xl border border-gray-100 dark:border-white/10 divide-y divide-gray-100 dark:divide-white/5 overflow-hidden">
          {matches.length === 0 && <li className="px-4 py-3 text-sm text-gray-500">{t('campus.noStudent')}</li>}
          {matches.map(s => (
            <li key={s._id}>
              <button type="button" onClick={() => { onChange(s._id); setQ(''); }} className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-800 dark:text-gray-100 hover:bg-brand-50 dark:hover:bg-white/5">
                {s.name} <span className="font-semibold text-gray-500">{[s.classId?.name, s.batchId?.name].filter(Boolean).join(' · ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
