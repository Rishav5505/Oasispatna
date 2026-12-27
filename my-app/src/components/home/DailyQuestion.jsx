import React, { useState } from 'react';
import { FiArrowRight, FiCheck, FiX } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { Reveal } from '../ui/Motion';
import { QUESTIONS } from '../../data/questions';

// A new first question every day; visitors can keep going from there
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };

const DailyQuestion = () => {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ right: 0, done: 0 });
  const [start] = useState(today);
  const item = QUESTIONS[(start + n) % QUESTIONS.length];
  const answered = picked != null;

  const pick = (i) => {
    if (answered) return;
    setPicked(i);
    setScore((s) => ({ right: s.right + (i === item.a ? 1 : 0), done: s.done + 1 }));
  };
  const next = () => { setPicked(null); setN(n + 1); };

  const look = (i) => {
    if (!answered) return 'border-brand-100 bg-[#fffaf5] hover:border-brand-500 hover:bg-brand-50';
    if (i === item.a) return 'border-green-500 bg-green-50 text-green-800';
    return i === picked ? 'border-red-400 bg-red-50 text-red-800' : 'border-gray-100 bg-white text-gray-400';
  };

  return (
    <section id="daily-question" className="bg-white py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-5 gap-7 lg:gap-12 items-center">
        <div className="lg:col-span-2">
          <SectionHeading align="left" className="!mb-0" eyebrow="Question of the day" title="Can you solve" highlight={'this\u00a0one?'} subtitle="A fresh question every day. No login, no marks cut." />
          {score.done > 0 && <p className="mt-5 text-lg font-bold text-gray-900">{score.right} right out of {score.done}</p>}
        </div>
        <Reveal className="lg:col-span-3">
          <div className="rounded-3xl bg-white border border-brand-100 shadow-card-hover p-5 sm:p-8">
            <div key={n} className="page-step-in">
              <p className="text-sm font-bold text-brand-600">{item.s}</p>
              <h3 className="mt-1.5 text-xl md:text-2xl font-extrabold text-gray-900 leading-snug">{item.q}</h3>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {item.o.map((o, i) => (
                  <button key={o} type="button" onClick={() => pick(i)} aria-disabled={answered} className={`min-h-[3.25rem] px-4 py-3 rounded-2xl border-2 text-left font-bold flex items-center justify-between gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${look(i)}`}>
                    {o}{answered && i === item.a && <FiCheck className="shrink-0" />}{answered && i === picked && i !== item.a && <FiX className="shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 min-h-[6.5rem] sm:min-h-[4rem] flex flex-col sm:flex-row sm:items-center justify-between gap-4" aria-live="polite">
              {answered ? (
                <>
                  <p className="text-gray-700"><b className="text-gray-900">{picked === item.a ? 'Correct! ' : 'Not quite. '}</b>{item.why}</p>
                  <button type="button" onClick={next} className="ui-btn-primary shrink-0 px-5 py-3 rounded-xl">Next question <FiArrowRight /></button>
                </>
              ) : <p className="text-gray-500">Tap an answer to see the solution.</p>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default DailyQuestion;
