/** Parent view: the child's library books and gate passes on one page. */
import React from 'react';
import { FiShield, FiLogOut } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { Head, Empty, Loading } from './ui';
import { useLoad } from './useCampus';
import { MyBooks } from './Library';
import { PassCard } from './GatePass';

export default function CampusRecord({ studentId }) {
  const { t } = useI18n();
  const { data } = useLoad(`/gate-pass?studentId=${studentId}`);
  const h3 = 'text-lg font-extrabold tracking-tight text-gray-900 dark:text-white mb-3';
  return (
    <div className="space-y-6">
      <Head icon={FiShield} title={t('campus.nav.campus')} subtitle={t('campus.recordSub')} />
      <section><h3 className={h3}>{t('campus.lib.mineChild')}</h3><MyBooks studentId={studentId} /></section>
      <section>
        <h3 className={h3}>{t('campus.nav.gatepass')}</h3>
        {data === null ? <Loading /> : data.length === 0 ? <Empty text={t('campus.gate.noneParent')} icon={FiLogOut} /> : <ul className="space-y-3">{data.map(p => <PassCard key={p._id} pass={p} />)}</ul>}
      </section>
    </div>
  );
}
