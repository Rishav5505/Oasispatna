import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiFileText, FiTarget } from 'react-icons/fi';
import Ico from './Ico';
import SectionHeading from './SectionHeading';
import { TiltCard } from './fx';
import { MAX_MARKS, predict } from '../../utils/rankPredictor';

const inr = (n) => n.toLocaleString('en-IN');
const ARC = Math.PI * 80;

const CARDS = [
  { to: '/scholarship-test', icon: FiTarget, title: 'Free scholarship test', text: 'Take it online from home and see your score at once. Up to 100% scholarship.', cta: 'Take the test' },
  { to: '/admission', icon: FiFileText, title: 'Online admission', text: 'Five short steps: student, parent, academics, documents, review. Track your status later.', cta: 'Apply now' },
];

const RankDial = () => {
  const [marks, setMarks] = useState(150);
  const { percentile, best, worst } = predict(marks);
  return (
    <div className="h-full rounded-3xl bg-white border border-brand-100 shadow-card p-5 sm:p-8 grid sm:grid-cols-2 gap-6 items-center">
      <div>
        <h3 className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900">JEE Main rank predictor</h3>
        <label htmlFor="home-marks" className="mt-5 block text-gray-600">Your expected marks</label>
        <p className="mt-1 text-5xl font-black tabular-nums text-brand-600">{marks}<span className="text-xl text-gray-400 font-bold"> / {MAX_MARKS}</span></p>
        <input id="home-marks" type="range" min="0" max={MAX_MARKS} value={marks} onChange={(e) => setMarks(Number(e.target.value))} className="home-range mt-5" style={{ '--done': `${(marks / MAX_MARKS) * 100}%` }} />
        <Link to="/rank-predictor" className="group mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700">Open full predictor <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>
      </div>
      <div className="text-center" aria-live="polite">
        <svg viewBox="0 0 200 112" className="w-full max-w-[17rem] mx-auto" role="img" aria-label={`About ${percentile.toFixed(1)} percentile`}>
          <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#ffe9d9" strokeWidth="18" strokeLinecap="round" />
          <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#f37021" strokeWidth="18" strokeLinecap="round" strokeDasharray={ARC} strokeDashoffset={ARC * (1 - percentile / 100)} className="home-dial" />
          <text x="100" y="86" textAnchor="middle" fontSize="32" fontWeight="900" fill="#111114">{percentile.toFixed(percentile > 99 ? 2 : 1)}</text>
          <text x="100" y="105" textAnchor="middle" fontSize="11" fontWeight="600" fill="#6b7280">percentile</text>
        </svg>
        <p className="mt-4 text-gray-600">Expected rank</p>
        <p className="text-2xl font-extrabold tabular-nums text-gray-900">{inr(best)} – {inr(worst)}</p>
        <p className="mt-1 text-xs text-gray-500">A rough estimate. It changes with every session.</p>
      </div>
    </div>
  );
};

const FreeTools = () => (
  <section className="bg-[#fffaf5] py-12 md:py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading align="left" className="!mb-7" eyebrow="Try it now" title="Check where" highlight={'you\u00a0stand'} />
      <div className="grid lg:grid-cols-3 gap-4 md:gap-5">
        <div className="lg:col-span-2"><RankDial /></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-5">
          {CARDS.map(({ to, icon, title, text, cta }, i) => (
            <TiltCard key={to} max={8} className="h-full rounded-3xl">
              <Link to={to} className={`group h-full flex flex-col p-5 md:p-6 rounded-3xl shadow-card ${i ? 'bg-brand-100 text-gray-900' : 'bg-brand-gradient text-white'}`}>
                <span className="flex items-center gap-3 text-lg font-extrabold"><Ico as={icon} className={i ? 'text-brand-600 text-2xl' : 'text-2xl'} /> {title}</span>
                <span className={`mt-2 mb-4 text-sm leading-relaxed ${i ? 'text-gray-700' : 'text-white/90'}`}>{text}</span>
                <span className="mt-auto inline-flex items-center gap-2 font-bold">{cta} <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></span>
              </Link>
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default FreeTools;
