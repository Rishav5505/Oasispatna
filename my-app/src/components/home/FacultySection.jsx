import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiRotateCw } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';
import SectionHeading from './SectionHeading';

const FacultyCard = ({ member }) => {
  const [failed, setFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const subjects = String(member.subjects || '').split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className={`home-flip aspect-[4/5] ${flipped ? 'is-flipped' : ''}`}>
      <div className="home-flip-inner">
        {/* Front */}
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className="home-flip-face text-left rounded-3xl overflow-hidden bg-ink-900 shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-400"
          aria-label={`${member.name} — show details`}
        >
          {member.photo && !failed ? (
            <img
              src={member.photo}
              alt={member.name}
              loading="lazy"
              onError={() => setFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-6xl bg-brand-sunset">{member.icon}</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 via-40% to-transparent" />
          <span className="absolute top-4 left-4 ui-badge bg-white text-brand-700">{member.classes}</span>
          <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white flex items-center justify-center" aria-hidden="true">
            <FiRotateCw />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5">
            <h3 className="text-xl font-extrabold text-white tracking-tight">{member.name}</h3>
            <p className="mt-1 text-brand-300 font-semibold text-sm">{member.subjects}</p>
          </div>
        </button>

        {/* Back */}
        <div className="home-flip-face home-flip-back rounded-3xl overflow-hidden bg-brand-gradient text-white p-5 flex flex-col">
          <div className="absolute inset-0 opacity-[0.1] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
          <div className="relative flex items-center gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{member.classes}</p>
              <h3 className="text-xl font-extrabold leading-tight">{member.name}</h3>
            </div>
          </div>
          <p className="relative mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">Teaches</p>
          <div className="relative mt-2 flex flex-wrap gap-2">
            {subjects.map((s) => (
              <span key={s} className="px-3 py-1.5 rounded-full bg-white text-brand-600 text-sm font-bold">{s}</span>
            ))}
          </div>
          <p className="relative mt-4 text-white/90 text-sm leading-relaxed">
            Sit in a real class with {member.name.split(' ')[0]} — book a free demo and see the Oasis way of teaching.
          </p>
          <div className="relative mt-auto flex items-center gap-2">
            <a href="#demo-form" className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white text-brand-600 font-bold text-sm hover:bg-brand-700 hover:text-white transition-colors">
              Book a demo <FiArrowRight />
            </a>
            <button
              type="button"
              onClick={() => setFlipped(false)}
              className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center hover:bg-white/25"
              aria-label="Flip back"
            >
              <FiRotateCw />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FacultySection = ({ members }) => (
  <section className="py-12 md:py-16 w-full bg-white relative overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading
        align="left"
        className="!mb-7"
        eyebrow="Meet the Mentors"
        title="Our Expert"
        highlight="Faculty"
        subtitle="Learn from IIT alumni and experienced educators."
      />
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory home-noscroll -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
        {members.map((member, i) => (
          <Reveal key={member.id} delay={i * 120} className="shrink-0 w-[78%] sm:w-auto snap-center">
            <FacultyCard member={member} />
          </Reveal>
        ))}
        <Reveal delay={360} className="shrink-0 w-[78%] sm:w-auto snap-center">
          <Link to="/faculty" className="group h-full aspect-[4/5] flex flex-col justify-end p-5 rounded-3xl bg-brand-gradient text-white shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-300">
            <span className="mb-auto w-12 h-12 rounded-full bg-white text-brand-600 flex items-center justify-center text-xl group-hover:translate-x-1 transition-transform"><FiArrowRight /></span>
            <span className="text-2xl font-extrabold tracking-tight leading-tight">Meet the whole team</span>
            <span className="mt-1.5 text-sm text-white/85">See who teaches your subject at Oasis.</span>
          </Link>
        </Reveal>
      </div>
    </div>
  </section>
);

export default FacultySection;
