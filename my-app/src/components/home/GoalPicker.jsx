import React from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { TiltCard } from './fx';
import { Reveal } from '../ui/Motion';

const Atom = () => (
  <svg viewBox="0 0 120 120" className="goal-art" aria-hidden="true">
    {[0, 60, 120].map((a, i) => (
      <g key={a} transform={`rotate(${a} 60 60)`}>
        <ellipse cx="60" cy="60" rx="52" ry="20" fill="none" stroke="#f37021" strokeWidth="2" opacity="0.7" />
        <circle r="5" fill="#fff" className="goal-electron" style={{ '--i': i }} />
      </g>
    ))}
    <circle cx="60" cy="60" r="10" fill="#f37021" />
  </svg>
);

const Dna = () => (
  <svg viewBox="0 0 120 120" className="goal-art" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i} style={{ '--i': i }}>
        <line x1="26" x2="94" y1={12 + i * 12} y2={12 + i * 12} stroke="#fff" strokeWidth="2" opacity="0.55" className="goal-rung" />
        <circle cx="60" cy={12 + i * 12} r="5" fill="#fff" className="goal-base" />
        <circle cx="60" cy={12 + i * 12} r="5" fill="#782f16" className="goal-base is-other" />
      </g>
    ))}
  </svg>
);

const Medal = () => (
  <svg viewBox="0 0 120 120" className="goal-art" aria-hidden="true">
    <path d="M38 4h18l8 34H50zM82 4H64l-8 34h14z" fill="#111114" />
    <g className="goal-medal">
      <circle cx="60" cy="74" r="36" fill="#e15814" /><circle cx="60" cy="74" r="28" fill="#f78a47" />
      <path d="m60 54 6 13 14 1.6-10.500 9.600 3 14L60 85l-12.500 7.200 3-14L40 68.600 54 67z" fill="#fff" />
    </g>
  </svg>
);

const CUBES = [[60, 88], [34, 88], [86, 88], [47, 62], [73, 62], [60, 36]];
const Blocks = () => (
  <svg viewBox="0 0 120 120" className="goal-art" aria-hidden="true">
    {CUBES.map(([x, y], i) => (
      <g key={`${x}-${y}`} className="goal-cube" style={{ '--i': i }}>
        <path d={`M${x} ${y - 14}l13 7-13 7-13-7z`} fill="#fbad78" /><path d={`M${x - 13} ${y - 7}l13 7v15l-13-7z`} fill="#f37021" /><path d={`M${x + 13} ${y - 7}l-13 7v15l13-7z`} fill="#ba4212" />
      </g>
    ))}
  </svg>
);

const GOALS = [
  { id: 'main', title: 'JEE', text: 'I want to be an engineer', art: Atom, look: 'bg-ink-950 text-white border border-white/20', sub: 'text-white/75' },
  { id: 'neet', title: 'NEET', text: 'I want to be a doctor', art: Dna, look: 'bg-brand-gradient text-white', sub: 'text-white' },
  { id: 'oly', title: 'Olympiads', text: 'I love hard problems', art: Medal, look: 'bg-white text-gray-900', sub: 'text-gray-600' },
  { id: 'foundation', title: 'Class 7–10', text: 'I want a strong base', art: Blocks, look: 'bg-brand-100 text-gray-900', sub: 'text-gray-700' },
];

// The first choice on the page: it overlaps the hero and leads to the right section
const GoalPicker = ({ onGoal }) => (
  <section className="relative z-20 px-4 sm:px-6 -mt-24" aria-label="Choose your goal">
    <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
      {GOALS.map(({ id, title, text, art, look, sub }, i) => (
        <Reveal key={id} delay={i * 90}>
          <TiltCard max={14} className="h-full rounded-3xl">
            <button type="button" onClick={() => onGoal(id)} className={`goal group relative w-full h-full text-left rounded-3xl p-4 md:p-6 shadow-card-hover overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500 ${look}`}>
              {React.createElement(art)}
              <span className="block mt-3 text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">{title}</span>
              <span className={`mt-1 flex items-end justify-between gap-2 text-sm md:text-base font-medium ${sub}`}>{text}<FiArrowRight className="shrink-0 mb-0.5 text-xl group-hover:translate-x-1 transition-transform" /></span>
            </button>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  </section>
);

export default GoalPicker;
