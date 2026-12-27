import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { TiltCard } from './fx';
import { AnimatedNumber, Reveal } from '../ui/Motion';
import { TOPPERS } from '../../data/toppers';
import photo from '../../assets/best 2.jpg';

const STATS = [[15, '+', 'years of teaching'], [500, '+', 'JEE selections'], [1000, '+', 'successful students'], [100, '%', 'doubts cleared']];

const Bar = ({ label, value }) => (
  <div>
    <p className="flex justify-between text-sm"><span className="text-gray-600">{label}</span><b className="text-gray-900 tabular-nums">{value}</b></p>
    <span className="mt-1 block h-2.5 rounded-full bg-brand-100 overflow-hidden"><span className="score-fill" style={{ width: `${value}%` }} /></span>
  </div>
);

const ResultsPreview = () => (
  <section className="bg-[#fffaf5] py-12 md:py-16 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading
        align="left" className="!mb-7" eyebrow="Results" title="Results from" highlight={'these\u00a0classrooms'}
        action={<Link to="/results" className="self-start md:self-auto group inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700">All results <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>}
      />
      <dl className="mb-8 grid grid-cols-2 lg:grid-cols-4 gap-y-6">
        {STATS.map(([value, suffix, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-gray-600 font-medium">{label}</dt>
            <dd className="text-5xl md:text-7xl font-extrabold tracking-tight text-brand-600 leading-none"><AnimatedNumber value={value} suffix={suffix} duration={1600} /></dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-4 text-xl font-extrabold text-gray-900">2024 board performers</h3>
      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Reveal className="relative min-h-[15rem] rounded-3xl overflow-hidden">
          <img src={photo} alt="Students with their medals at the annual felicitation" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          <p className="absolute left-4 bottom-4 px-4 py-2 rounded-xl bg-white text-gray-900 font-bold text-sm">Annual felicitation ceremony</p>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          {TOPPERS.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}>
              <TiltCard max={12} className="h-full rounded-3xl">
                <div className="h-full rounded-3xl bg-white border border-brand-100 shadow-card p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-4">
                    <span className="shrink-0 w-11 h-11 rounded-full bg-brand-gradient text-white font-extrabold flex items-center justify-center" aria-hidden="true">{t.name[0]}</span>
                    <h3 className="text-base font-extrabold text-gray-900 leading-tight">{t.name}</h3>
                  </div>
                  <div className="space-y-3"><Bar label="Maths" value={t.maths} /><Bar label="Science" value={t.science} /></div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default ResultsPreview;
