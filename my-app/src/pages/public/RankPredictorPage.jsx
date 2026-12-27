import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { Reveal } from '../../components/ui/Motion';
import PublicPage from '../../components/PublicPage';
import RankPredictor from '../../components/tools/RankPredictor';

const RankPredictorPage = () => (
  <PublicPage object="bars" title="JEE Main rank predictor" subtitle="Move the slider to your expected marks and see where you may stand.">
    <RankPredictor />
    <Reveal className="mt-12 flex flex-col sm:flex-row sm:items-center gap-5 justify-between rounded-3xl bg-[#fffaf5] border border-brand-100 p-6 md:p-8">
      <div>
        <h2 className="!text-2xl font-extrabold text-gray-900">Not sure of your marks yet?</h2>
        <p className="mt-1 text-gray-600">Take our free online scholarship test and see your score at once.</p>
      </div>
      <Link to="/scholarship-test" className="ui-btn-primary px-6 py-3.5 rounded-2xl text-base shrink-0">Start the test <FiArrowRight /></Link>
    </Reveal>
  </PublicPage>
);

export default RankPredictorPage;
