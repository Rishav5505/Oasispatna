import React, { useRef } from 'react';
import './home/home.css';
import Wave3D from './three/Wave3D';

// Dark 3D header shared by every inner page. `visual` is the 3D piece on the right; `overlap` leaves room for
// cards that slide up over the bottom edge.
const PageHero = ({ eyebrow, title, highlight, subtitle, visual, visualOnPhone = true, overlap = false, children }) => {
  const ref = useRef(null);
  const onMouseMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
    ref.current.style.setProperty('--lx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty('--ly', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  return (
    <header ref={ref} onMouseMove={onMouseMove} className="relative overflow-hidden bg-ink-950 text-white">
      <div className="absolute inset-0 home-hero-overlay" />
      <Wave3D className="page-hero-wave absolute inset-x-0 bottom-0 h-[60%]" />
      <div className="absolute inset-0 home-cursor-glow pointer-events-none" />
      <div className={`relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 md:pt-36 ${overlap ? 'pb-24 md:pb-28' : 'pb-14 md:pb-20'} grid lg:grid-cols-[1.35fr_1fr] gap-8 items-center`}>
        <div className="relative z-10 min-w-0 animate-fade-up">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 mb-5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" /> {eyebrow}
            </span>
          )}
          <h1 className="!text-4xl md:!text-6xl font-extrabold tracking-tight leading-[1.08] text-balance text-white">
            {title}{highlight && <> <span className="ui-gradient-text">{highlight}</span></>}
          </h1>
          {subtitle && <p className="mt-5 text-base md:text-xl text-white/75 max-w-2xl leading-relaxed">{subtitle}</p>}
          {children}
        </div>
        {visual && <div className={`min-w-0 ${visualOnPhone ? '' : 'hidden lg:block'}`}>{visual}</div>}
      </div>
    </header>
  );
};

export default PageHero;
