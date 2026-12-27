/** Admin: download the institute's data for Excel, and see who changed what. */
import React, { useState } from 'react';
import axios from 'axios';
import { FiDownload, FiDatabase, FiActivity, FiMail } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { API, authHeaders, toDateInput } from '../common/api';
import { Head, Empty, Loading, Pill, Tabs } from './ui';
import { useAction, useFormat, useLoad } from './useCampus';

const LISTS = ['students', 'teachers', 'fees', 'marks', 'attendance', 'leads'];
const TONE = { add: 'green', change: 'amber', delete: 'red' };

const Downloads = () => {
  const { t } = useI18n();
  const { busy, run } = useAction();
  const get = (name) => run(async () => {
    const { data } = await axios.get(`${API}/records/export/${name}`, { headers: authHeaders(), responseType: 'blob' });
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oasis-${name}-${toDateInput(new Date())}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, t('campus.rec.done'));
  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {LISTS.map(n => (
          <li key={n} className="ui-card p-5 flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="font-extrabold text-gray-900 dark:text-white">{t(`campus.rec.${n}`)}</p><p className="text-xs text-gray-500">{t(`campus.rec.${n}Hint`)}</p></div>
            <button type="button" disabled={busy} onClick={() => get(n)} className="ui-btn-secondary !px-4" aria-label={`${t('campus.rec.download')} ${t(`campus.rec.${n}`)}`}><FiDownload /></button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-gray-600 dark:text-gray-300">{t('campus.rec.care')}</p>
    </>
  );
};

const Activity = () => {
  const { t } = useI18n();
  const fmt = useFormat();
  const [area, setArea] = useState('');
  const { data } = useLoad(`/records/activity${area ? `?area=${encodeURIComponent(area)}` : ''}`, { list: [], areas: [] });
  const areaName = (a) => { const v = t(`campus.area.${a}`); return v === `campus.area.${a}` ? a : v; };
  if (data === null) return <Loading />;
  return (
    <div className="space-y-4">
      <select className="ui-input sm:max-w-xs" value={area} onChange={e => setArea(e.target.value)} aria-label={t('campus.rec.filter')}>
        <option value="">{t('campus.rec.all')}</option>
        {data.areas.map(a => <option key={a} value={a}>{areaName(a)}</option>)}
      </select>
      {data.list.length === 0 ? <Empty text={t('campus.rec.none')} icon={FiActivity} /> : (
        <ul className="ui-card divide-y divide-gray-100 dark:divide-white/5">
          {data.list.map(x => (
            <li key={x._id} className="px-4 sm:px-5 py-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <Pill tone={TONE[x.action]}>{t(`campus.rec.${x.action}`)}</Pill>
              <span className="font-bold text-gray-900 dark:text-white">{areaName(x.area)}</span>
              <span className="text-gray-600 dark:text-gray-300">{x.userId?.name || t('campus.removed')} ({x.role})</span>
              <span className="text-xs text-gray-500 sm:ml-auto">{fmt.stamp(x.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const MAIL_TONE = { sent: 'green', waiting: 'amber', sending: 'amber', failed: 'red', expired: 'gray' };

const Emails = () => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad('/records/emails', { sentToday: 0, limit: 300, waiting: 0, list: [] });
  if (data === null) return <Loading />;
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 max-w-xl">
        {[['campus.mail.today', `${data.sentToday} / ${data.limit}`], ['campus.mail.line', data.waiting]].map(([k, v]) => (
          <div key={k} className="ui-card p-4"><dt className="text-xs font-bold text-gray-500">{t(k)}</dt><dd className="text-2xl font-extrabold text-gray-900 dark:text-white">{v}</dd></div>
        ))}
      </dl>
      <p className="text-sm text-gray-600 dark:text-gray-300">{t('campus.mail.hint')}</p>
      {data.list.length === 0 ? <Empty text={t('campus.mail.none')} icon={FiMail} /> : (
        <ul className="ui-card divide-y divide-gray-100 dark:divide-white/5">
          {data.list.map(m => (
            <li key={m._id} className="px-4 sm:px-5 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Pill tone={MAIL_TONE[m.status]}>{t(`campus.mail.${m.status}`)}</Pill>
                <span className="font-bold text-gray-900 dark:text-white min-w-0 break-words">{m.subject}</span>
                <span className="text-xs text-gray-500 sm:ml-auto">{fmt.stamp(m.createdAt)}</span>
              </div>
              <p className="mt-1 text-gray-600 dark:text-gray-300 break-all">{m.to.join(', ')}</p>
              {m.error && <p className="mt-0.5 text-red-600 dark:text-red-400 break-words">{m.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default function Records() {
  const { t } = useI18n();
  const [tab, setTab] = useState('download');
  return (
    <div className="space-y-6">
      <Head icon={FiDatabase} title={t('campus.nav.records')} subtitle={t('campus.rec.sub')} />
      <Tabs value={tab} onChange={setTab} options={[{ id: 'download', label: t('campus.rec.tabDownload') }, { id: 'activity', label: t('campus.rec.tabActivity') }, { id: 'emails', label: t('campus.mail.tab') }]} />
      {tab === 'download' ? <Downloads /> : tab === 'activity' ? <Activity /> : <Emails />}
    </div>
  );
}
