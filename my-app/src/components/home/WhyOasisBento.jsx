import React from 'react';
import Ico from './Ico';
import { FiBookOpen, FiCheckCircle, FiCast, FiShield, FiSmartphone, FiClock, FiPieChart, FiArrowRight } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';
import SectionHeading from './SectionHeading';
import { TiltCard } from './fx';
import teamPhoto from '../../assets/best 3.jpg';

const ITEMS = [
  { title: 'Study Material', desc: 'Comprehensive and well-researched study material designed by subject experts', icon: FiBookOpen },
  { title: 'Topic Tests', desc: 'Regular assessment with topic-wise tests to ensure conceptual clarity', icon: FiCheckCircle },
  { title: 'Smart Class', desc: 'Comfortable learning environment with fully air-conditioned smart classrooms', icon: FiCast },
  { title: 'CCTV Safety', desc: '24/7 security and monitoring to ensure a safe learning environment', icon: FiShield },
  { title: 'Bio-metric', desc: 'Precise attendance tracking with instant notification to parents', icon: FiSmartphone },
  { title: 'Doubt Clearing', desc: 'Dedicated sessions for one-on-one doubt resolution with faculty', icon: FiClock },
];

const BentoCard = ({ title, desc, icon, className = '' }) => (
  <div className={`group relative h-full rounded-3xl p-4 md:p-5 bg-white dark:bg-ink-900 border border-gray-100 dark:border-white/5 shadow-card hover:border-brand-200 transition-colors duration-300 ${className}`}>
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center text-lg group-hover:bg-brand-gradient group-hover:text-white transition-colors duration-300"><Ico as={icon} /></span>
      <h3 className="text-base font-bold text-gray-900 dark:text-white">{title}</h3>
    </div>
    <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{desc}</p>
  </div>
);

const WhyOasisBento = () => (
  <section className="py-12 md:py-16 w-full bg-[#fffaf5] relative overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
      <SectionHeading eyebrow="Why Oasis?" className="!mb-7 md:!mb-9" title="Everything you need to" highlight="Succeed" />

      <div className="grid grid-cols-2 lg:grid-cols-4 lg:auto-rows-fr gap-3 sm:gap-4 md:gap-5">
        {/* Hero tile */}
        <Reveal className="col-span-2 lg:row-span-2">
          <div className="group relative h-full min-h-[17rem] overflow-hidden rounded-3xl p-6 md:p-7 text-white shadow-card flex flex-col justify-end">
            <img src={teamPhoto} alt="The Oasis team at the annual felicitation" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[50%_35%] group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-transparent" />
            <h3 className="relative text-2xl md:text-3xl font-extrabold tracking-tight">Top Faculty</h3>
            <p className="relative mt-1.5 text-white/85 text-sm md:text-base max-w-md">Learning from highly qualified faculty with years of experience in JEE/NEET</p>
          </div>
        </Reveal>

        {ITEMS.map((item, i) => (
          <Reveal key={item.title} delay={(i % 4) * 80}>
            <TiltCard max={14} glare={false} className="h-full rounded-3xl"><BentoCard {...item} /></TiltCard>
          </Reveal>
        ))}

        {/* Wide tile */}
        <Reveal className="col-span-2" delay={160}>
          <div className="group relative h-full overflow-hidden rounded-3xl p-5 md:p-6 bg-brand-gradient text-white shadow-brand-glow flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/15 blur-2xl group-hover:scale-125 transition-transform duration-700" />
            <div className="relative shrink-0 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl">
              <FiPieChart />
            </div>
            <div className="relative flex-1">
              <h3 className="text-lg md:text-xl font-bold mb-1">Performance Tracking</h3>
              <p className="text-white/85 text-sm leading-relaxed">Regular performance analysis and personalized feedback for improvement</p>
            </div>
            <a href="#demo-form" className="relative shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-600 font-bold text-sm hover:bg-brand-700 hover:text-white transition-colors self-start sm:self-auto">
              Try a demo <FiArrowRight />
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default WhyOasisBento;
