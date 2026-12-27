import React, { useState } from 'react';
import { FiArrowRight, FiExternalLink } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { Reveal } from '../ui/Motion';

// Pattern of the most recent exams. Check the official sites every year before changing `facts`.
const EXAMS = [
  {
    id: 'main', name: 'JEE Main', goal: 'For NITs, IIITs and other engineering colleges. It is also the gate to JEE Advanced.',
    facts: [['Questions', '75'], ['Marks', '300'], ['Time', '3 hours'], ['Sessions', '2 a year']],
    chart: 'Questions by subject', bars: [['Physics', 25], ['Chemistry', 25], ['Maths', 25]],
    tip: 'Right answer +4, wrong answer −1. Accuracy matters as much as speed.', site: 'https://jeemain.nta.nic.in', program: 'TARGET', cls: 12,
  },
  {
    id: 'adv', name: 'JEE Advanced', goal: 'The only way into B.Tech at the IITs. About 2.5 lakh top JEE Main students can write it.',
    facts: [['Papers', '2'], ['Time', '3 + 3 hours'], ['Mode', 'Computer'], ['Attempts', '2 in 2 years']],
    chart: 'Subjects in each paper', bars: [['Physics', 1, 'Equal'], ['Chemistry', 1, 'Equal'], ['Maths', 1, 'Equal']],
    tip: 'Question types and total marks change every year, so practise thinking, not patterns.', site: 'https://jeeadv.ac.in', program: 'TARGET', cls: 12,
  },
  {
    id: 'neet', name: 'NEET', goal: 'One exam for MBBS, BDS and other medical courses across India.',
    facts: [['Questions', '180'], ['Marks', '720'], ['Time', '3 hours'], ['Held', 'Once a year']],
    chart: 'Questions by subject', bars: [['Physics', 45], ['Chemistry', 45], ['Biology', 90]],
    tip: 'Biology is half the paper. Finish NCERT line by line before anything else.', site: 'https://neet.nta.nic.in', program: 'ABHYAAS', cls: 11,
  },
  {
    id: 'oly', name: 'Olympiads', goal: 'For students who love Science and Maths. A strong start for JEE and NEET too.',
    facts: [['Start from', 'Class 8-9'], ['First stage', 'NSE'], ['Second stage', 'INO'], ['Dream', 'Team India']],
    chart: 'The road to Team India', bars: [['NSE', 1, 'Stage 1'], ['INO', 2, 'Stage 2'], ['Camp', 3, 'Stage 3'], ['World', 4, 'Final']],
    tip: 'Go deep in one subject first. School toppers and Olympiad winners study differently.', site: 'https://olympiads.hbcse.tifr.res.in', program: 'SHAKSHAM', cls: 9,
  },
];

const ExamExplorer = ({ onPick }) => {
  const [id, setId] = useState('main');
  const exam = EXAMS.find((e) => e.id === id);
  const max = Math.max(...exam.bars.map((b) => b[1]));
  return (
    <section id="exams" className="bg-white py-12 md:py-16 overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading align="left" className="!mb-6" eyebrow="Exam guide" title="Know your exam" highlight={'before\u00a0you\u00a0start'} />
        <div className="flex gap-2 overflow-x-auto home-noscroll -mx-4 px-4 pb-1 mb-5" role="tablist" aria-label="Exams">
          {EXAMS.map((e) => (
            <button
              key={e.id} type="button" role="tab" aria-selected={e.id === id} onClick={() => setId(e.id)}
              className={`shrink-0 px-5 py-3 rounded-2xl font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${e.id === id ? 'bg-brand-gradient text-white shadow-brand-soft' : 'bg-brand-50 text-brand-700 hover:bg-brand-100'}`}
            >{e.name}</button>
          ))}
        </div>
        <Reveal>
          <div key={id} className="page-step-in grid lg:grid-cols-2 rounded-3xl border border-brand-100 shadow-card overflow-hidden" role="tabpanel">
            <div className="p-5 sm:p-8">
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">{exam.name}</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">{exam.goal}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
                {exam.facts.map(([k, v]) => (
                  <div key={k} className="border-l-4 border-brand-300 pl-3"><dt className="text-sm text-gray-500">{k}</dt><dd className="text-xl font-extrabold text-gray-900">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-5 text-gray-700 font-medium">{exam.tip}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button type="button" onClick={() => onPick(exam.program, exam.cls)} className="home-shine ui-btn-primary px-5 py-3 rounded-xl">Prepare with {exam.program} <FiArrowRight /></button>
                <a href={exam.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700">Official site <FiExternalLink /></a>
              </div>
            </div>
            <figure className="bg-brand-50 p-5 sm:p-8 flex flex-col">
              <figcaption className="font-bold text-gray-900">{exam.chart}</figcaption>
              <div className="mt-8 flex-1 min-h-[13rem] flex items-end gap-6 sm:gap-10 px-2 pr-5 border-b-2 border-brand-200">
                {exam.bars.map(([name, n], i) => <span key={name} className={`home-bar ${n === max ? 'is-top' : ''}`} style={{ height: `${(n / max) * 88}%`, '--i': i }} />)}
              </div>
              <div className="mt-3 flex gap-6 sm:gap-10 px-2 pr-5 text-center">
                {exam.bars.map(([name, n, label]) => <p key={name} className="flex-1 min-w-0 text-xs sm:text-sm text-gray-600"><b className="block text-base text-gray-900">{label || n}</b>{name}</p>)}
              </div>
            </figure>
          </div>
        </Reveal>
        <p className="mt-3 text-sm text-gray-500">Based on the most recent pattern. The exam body can change it, so read the official notice for your year.</p>
      </div>
    </section>
  );
};

export default ExamExplorer;
