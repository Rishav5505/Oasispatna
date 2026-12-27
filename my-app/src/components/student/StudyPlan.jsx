import React, { useCallback, useEffect, useState } from 'react';
import { FiCheck, FiRefreshCw, FiTarget, FiZap } from 'react-icons/fi';
import { toast } from '../../utils/notify';
import { api } from './practiceApi';
import { errorMessage } from './helpers';
import { EmptyState, ErrorState, PageHeader, SkeletonRows } from './StudentUI';
import { useI18n } from '../../i18n/useI18n';

const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const StudyPlan = ({ onNavigate }) => {
  const { t, lang } = useI18n();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setPlan(await api.get('/study-plan/me'));
      setError('');
    } catch (err) {
      setError(errorMessage(err, t('student.plan.loadError')));
    } finally {
      setLoading(false);
    }
  }, [t]);
  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const generate = async () => {
    setBusy(true);
    try {
      setPlan(await api.post('/study-plan/generate'));
      toast.success(t('student.plan.ready'));
    } catch (err) {
      toast.error(errorMessage(err, t('student.plan.makeError')));
    } finally {
      setBusy(false);
    }
  };

  const setDone = (p, id, done) => ({ ...p, days: p.days.map((d) => ({ ...d, tasks: d.tasks.map((x) => (x._id === id ? { ...x, done } : x)) })) });
  const toggle = async (task) => {
    setPlan((p) => setDone(p, task._id, !task.done));
    try {
      await api.put(`/study-plan/tasks/${task._id}`, { done: !task.done });
    } catch (err) {
      setPlan((p) => setDone(p, task._id, task.done));
      toast.error(errorMessage(err, t('student.plan.saveError')));
    }
  };

  const tasks = plan ? plan.days.flatMap((d) => d.tasks) : [];
  const done = tasks.filter((x) => x.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const today = todayIST();
  const makeButton = (
    <button type="button" onClick={generate} disabled={busy} className="ui-btn-primary">
      {plan ? <FiRefreshCw className={busy ? 'animate-spin' : ''} /> : <FiZap />} {busy ? t('student.plan.making') : plan ? t('student.plan.remake') : t('student.plan.make')}
    </button>
  );

  return (
    <div className="space-y-6">
      <PageHeader icon={FiTarget} title={t('student.nav.plan')} subtitle={t('student.plan.subtitle')} action={plan ? makeButton : null} />
      {loading ? <SkeletonRows count={5} /> : error ? <ErrorState message={error} onRetry={load} /> : !plan ? (
        <EmptyState icon={<FiTarget />} title={t('student.plan.emptyTitle')} message={t('student.plan.emptyText')} action={makeButton} />
      ) : (
        <>
          <div className="ui-card p-5 md:p-6">
            <div className="flex items-center justify-between text-sm font-bold text-gray-700 dark:text-gray-200">
              <span>{t('student.plan.progress', { done, total: tasks.length })}</span><span className="text-brand-600">{pct}%</span>
            </div>
            <div className="h-2.5 mt-3 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden"><div className="h-full bg-brand-gradient rounded-full transition-all duration-500" style={{ width: `${pct}%` }} /></div>
            {plan.focus.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold text-gray-500 mb-2">{t('student.plan.focus')}</p>
                <div className="flex flex-wrap gap-2">
                  {plan.focus.map((f) => (
                    <button key={f.subject + f.chapter} type="button" onClick={() => onNavigate?.('mistakes')} className="px-3 py-1.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300 text-xs font-bold hover:bg-brand-100 dark:hover:bg-brand-500/20">
                      {f.chapter} · {f.mistakes}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {plan.days.map((d) => (
              <section key={d.date} className={`ui-card p-5 ${d.date === today ? '!border-brand-500 ring-2 ring-brand-500/20' : ''}`}>
                <h3 className="flex items-center justify-between text-base font-extrabold text-gray-900 dark:text-white mb-3">
                  {new Date(`${d.date}T12:00:00`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                  {d.date === today && <span className="ui-badge bg-brand-gradient text-white">{t('student.plan.today')}</span>}
                </h3>
                <ul className="space-y-2">
                  {d.tasks.map((task) => (
                    <li key={task._id}>
                      <button type="button" role="checkbox" aria-checked={task.done} onClick={() => toggle(task)} className="w-full flex items-start gap-3 p-2.5 -mx-1 rounded-xl text-left hover:bg-gray-50 dark:hover:bg-white/5">
                        <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center text-xs ${task.done ? 'bg-brand-500 border-brand-500 text-white' : 'border-gray-300 dark:border-white/20'}`}>{task.done && <FiCheck />}</span>
                        <span className="min-w-0">
                          <span className={`block text-sm font-semibold ${task.done ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-100'}`}>{task.title}</span>
                          <span className="block text-xs text-gray-500">{[task.subject, `${task.minutes} min`].filter(Boolean).join(' · ')}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default StudyPlan;
