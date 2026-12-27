/** Monthly teacher feedback: <GiveFeedback/> student, <MyFeedback/> teacher, <FeedbackReport/> admin. */
import React, { useState } from 'react';
import { FiStar, FiCheckCircle, FiLock } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import { Head, Empty, Loading, Field, Pill } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const PARTS = ['teaching', 'doubts', 'punctuality'];

const Stars = ({ label, value, onChange }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3" role="radiogroup" aria-label={label}>
    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{label}</span>
    <span className="flex">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}/5`} onClick={() => onChange(n)} className="w-10 h-10 flex items-center justify-center">
          <FiStar className={`text-xl transition-colors ${n <= (value || 0) ? 'text-brand-500 fill-brand-500' : 'text-gray-300 dark:text-gray-600'}`} />
        </button>
      ))}
    </span>
  </div>
);

const TeacherForm = ({ teacher, onSaved }) => {
  const { t } = useI18n();
  const { busy, run } = useAction();
  const [form, setForm] = useState(teacher.feedback || {});
  const ready = PARTS.every(p => form[p]);
  const save = async (e) => {
    e.preventDefault();
    if (await run(() => call('put', `/feedback/${teacher._id}`, form), t('campus.fb.thanks'))) onSaved();
  };
  return (
    <form onSubmit={save} className="ui-card p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <p className="font-extrabold text-gray-900 dark:text-white">{teacher.name}</p>
          <p className="text-xs text-gray-500">{teacher.subjects.join(', ')}</p>
        </div>
        {teacher.feedback && <Pill tone="green"><FiCheckCircle /> {t('campus.fb.given')}</Pill>}
      </div>
      {PARTS.map(p => <Stars key={p} label={t(`campus.fb.${p}`)} value={form[p]} onChange={n => setForm(f => ({ ...f, [p]: n }))} />)}
      <textarea className="ui-input mt-2 min-h-[72px]" maxLength={500} value={form.comment || ''} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} placeholder={t('campus.fb.commentPh')} aria-label={t('campus.fb.commentPh')} />
      <button type="submit" disabled={busy || !ready} className="ui-btn-primary w-full justify-center mt-3">{t(teacher.feedback ? 'campus.fb.update' : 'campus.fb.send')}</button>
    </form>
  );
};

export function GiveFeedback() {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data, reload } = useLoad('/feedback/my-teachers', { month: '', teachers: [] });
  return (
    <div className="space-y-6">
      <Head icon={FiStar} title={t('campus.nav.feedback')} subtitle={data?.month ? t('campus.fb.sub', { month: fmt.month(data.month) }) : ''} />
      <p className="flex items-start gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300"><FiLock className="mt-0.5 shrink-0 text-brand-500" /> {t('campus.fb.private')}</p>
      {data === null ? <Loading /> : data.teachers.length === 0 ? <Empty text={t('campus.fb.noTeachers')} icon={FiStar} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">{data.teachers.map(x => <TeacherForm key={x._id} teacher={x} onSaved={reload} />)}</div>
      )}
    </div>
  );
}

const Averages = ({ row }) => {
  const { t } = useI18n();
  return (
    <div className="space-y-2.5">
      {PARTS.map(p => (
        <div key={p}>
          <div className="flex justify-between text-xs font-bold mb-1"><span className="text-gray-600 dark:text-gray-300">{t(`campus.fb.${p}`)}</span><span className="text-gray-900 dark:text-white">{row[p]} / 5</span></div>
          <div className="h-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-brand-gradient" style={{ width: `${row[p] * 20}%` }} /></div>
        </div>
      ))}
    </div>
  );
};

const Score = ({ row, title }) => {
  const { t } = useI18n();
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="min-w-0"><p className="font-extrabold text-gray-900 dark:text-white">{title}</p><p className="text-xs text-gray-500">{t('campus.fb.answers', { n: row.count })}</p></div>
      {!row.hidden && <span className="flex items-center gap-1.5 text-xl font-extrabold text-gray-900 dark:text-white"><FiStar className="text-brand-500 fill-brand-500" />{row.overall}</span>}
    </div>
  );
};

export function MyFeedback() {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad('/feedback/me', { months: [], minAnswers: 3 });
  return (
    <div className="space-y-6">
      <Head icon={FiStar} title={t('campus.nav.myFeedback')} subtitle={t('campus.fb.subTeacher')} />
      {data === null ? <Loading /> : data.months.length === 0 ? <Empty text={t('campus.fb.noneTeacher')} icon={FiStar} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.months.map(m => (
            <div key={m.month} className="ui-card p-5">
              <Score row={m} title={fmt.month(m.month)} />
              {m.hidden ? <p className="text-sm text-gray-500">{t('campus.fb.hidden', { n: data.minAnswers })}</p> : <Averages row={m} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FeedbackReport() {
  const { t } = useI18n();
  const now = toDateInput(new Date()).slice(0, 7);
  const [month, setMonth] = useState(now);
  const { data } = useLoad(`/feedback?month=${month}`, { teachers: [] });
  return (
    <div className="space-y-6">
      <Head
        icon={FiStar} title={t('campus.nav.feedback')} subtitle={t('campus.fb.subAdmin')}
        action={<Field label={t('campus.fb.month')}><input type="month" className="ui-input sm:w-52" value={month} max={now} onChange={e => e.target.value && setMonth(e.target.value)} /></Field>}
      />
      {data === null ? <Loading /> : data.teachers.length === 0 ? <Empty text={t('campus.fb.noneAdmin')} icon={FiStar} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {data.teachers.map(x => (
            <div key={x._id} className="ui-card p-5">
              <Score row={x} title={x.name} />
              <Averages row={x} />
              {x.comments.length > 0 && (
                <details className="mt-4">
                  <summary className="cursor-pointer py-1 text-sm font-bold text-brand-600">{t('campus.fb.comments', { n: x.comments.length })}</summary>
                  <ul className="mt-2 space-y-2">{x.comments.map((c, i) => <li key={i} className="text-sm text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-white/5 rounded-xl px-3 py-2 whitespace-pre-line break-words">{c}</li>)}</ul>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
