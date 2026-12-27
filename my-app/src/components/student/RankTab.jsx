import React, { useEffect, useState } from 'react';
import { FiTrendingUp } from 'react-icons/fi';
import RankPredictor from '../tools/RankPredictor';
import { MAX_MARKS } from '../../utils/rankPredictor';
import { api } from './practiceApi';
import { PageHeader, SkeletonCards } from './StudentUI';
import { useI18n } from '../../i18n/useI18n';

// Average of the student's JEE Main mocks (or of all tests when there is no mock), scaled to 300
const averageMarks = (tests) => {
  const done = tests.filter((t) => t.attempted && t.totalMarks > 0);
  const mocks = done.filter((t) => t.pattern === 'jee_main');
  const used = mocks.length ? mocks : done;
  if (!used.length) return null;
  const avg = used.reduce((s, t) => s + Math.max(0, t.score) / t.totalMarks, 0) / used.length;
  return { marks: Math.round(avg * MAX_MARKS), count: used.length };
};

const RankTab = ({ studentId }) => {
  const { t } = useI18n();
  const [avg, setAvg] = useState(undefined); // undefined = loading, null = no tests

  useEffect(() => {
    let live = true;
    api.get(`/tests/student/${studentId}`)
      .then((d) => { if (live) setAvg(averageMarks(Array.isArray(d) ? d : [])); })
      .catch(() => { if (live) setAvg(null); });
    return () => { live = false; };
  }, [studentId]);

  return (
    <div className="space-y-6">
      <PageHeader icon={FiTrendingUp} title={t('student.nav.rank')} subtitle={t('student.rank.subtitle')} />
      {avg === undefined
        ? <SkeletonCards count={2} className="grid grid-cols-1 lg:grid-cols-2 gap-5" />
        : <RankPredictor initialMarks={avg ? avg.marks : 150} note={avg ? t('student.rank.fromTests', { count: avg.count, marks: avg.marks }) : t('student.rank.noTests')} />}
    </div>
  );
};

export default RankTab;
