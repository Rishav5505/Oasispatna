import React, { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiAward, FiBookOpen, FiUsers, FiTarget } from 'react-icons/fi';
import { Magnetic } from './fx';
import PhotoDeck from './PhotoDeck';
import Wave3D from '../three/Wave3D';
import { prefersReducedMotion } from '../ui/motionUtils';
import { getScrollY, subscribeScroll } from './scroll';

const WORDS = ['JEE.', 'NEET.', 'Olympiads.', 'NTSE.'];
const SLIDE_MS = 5000;

const RotatingWord = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-block [perspective:600px]" aria-live="off">
      <span key={i} className="home-word ui-gradient-text home-lit pb-2">{WORDS[i]}</span>
      <span className="sr-only">JEE, NEET, Olympiads and NTSE</span>
    </span>
  );
};

// Decorative maths/physics symbols drifting in the background.
const SYMBOLS = [
  { t: '∫', cls: 'top-[14%] left-[46%] text-5xl', d: '10s', r: '-12deg', delay: '0s', mobile: false },
  { t: 'π', cls: 'top-[8%] right-[8%] text-4xl', d: '8s', r: '8deg', delay: '-2s', mobile: true },
  { t: 'Δ', cls: 'bottom-[30%] right-[42%] text-4xl', d: '11s', r: '0deg', delay: '-4s', mobile: false },
  { t: 'λ', cls: 'top-[62%] right-[3%] text-5xl', d: '9s', r: '14deg', delay: '-1s', mobile: true },
  { t: 'E=mc²', cls: 'top-[10%] right-[30%] text-2xl font-black', d: '12s', r: '-6deg', delay: '-3s', mobile: false },
  { t: 'Σ', cls: 'bottom-[12%] left-[38%] text-4xl', d: '10s', r: '10deg', delay: '-5s', mobile: false },
  { t: '√x', cls: 'top-[56%] left-[52%] text-3xl', d: '13s', r: '-8deg', delay: '-6s', mobile: false },
];

const STICKERS = [
  { icon: FiAward, title: '500+ JEE Selections', sub: 'A legacy of toppers', pos: '-top-5 right-0 xl:-right-6', delay: '0s' },
  { icon: FiUsers, title: 'Small batches of 25-30', sub: 'Personal attention for every student', pos: '-bottom-6 -left-2 xl:-left-8', delay: '1.4s' },
];

const HeroSection = ({ images }) => {
  const [current, setCurrent] = useState(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % images.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [images.length, current]);

  // The hero sinks back as the page scrolls over it (--s: 0 at the top, 1 when it has left the screen)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const update = () => sectionRef.current?.style.setProperty('--s', Math.min(1, getScrollY() / window.innerHeight).toFixed(3));
    update();
    return subscribeScroll(update);
  }, []);

  // Cursor-follow glow and deck lean: write CSS variables directly (no re-render per mouse move).
  const onMouseMove = (e) => {
    const el = sectionRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    el.style.setProperty('--lx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--ly', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative mt-16 md:mt-20 w-full min-h-[calc(100svh-96px)] md:min-h-[calc(100vh-112px)] flex items-center overflow-hidden bg-ink-950"
    >
      <div className="absolute inset-0 home-hero-overlay" />
      <Wave3D className="absolute inset-x-0 bottom-0 h-[62%] md:h-[70%] opacity-80" />
      <div className="absolute inset-0 home-cursor-glow pointer-events-none" />

      {/* Gradient orbs */}
      <div className="home-orb absolute -top-24 -left-24 w-[22rem] h-[22rem] md:w-[30rem] md:h-[30rem] rounded-full bg-brand-500/30 blur-[110px] pointer-events-none" />
      <div className="home-orb absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-brand-700/25 blur-[100px] pointer-events-none" style={{ animationDelay: '-5s' }} />

      {/* Floating symbols */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        {SYMBOLS.map((s) => (
          <span
            key={s.t}
            className={`home-symbol absolute ${s.cls} ${s.mobile ? '' : 'hidden lg:block'} font-serif text-white/20`}
            style={{ '--d': s.d, '--r': s.r, '--delay': s.delay }}
          >
            {s.t}
          </span>
        ))}
      </div>
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-32 md:pt-14 md:pb-40 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <div className="relative z-10 lg:col-span-6 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-gradient text-white text-[11px] font-extrabold uppercase tracking-[0.16em] shadow-brand-glow">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-white opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-white" />
              </span>
              Admissions Open 2026-27
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 text-white text-xs font-bold">
              1,000+ students trust Oasis
            </span>
          </div>

          <h1 className="mt-6 whitespace-nowrap text-[min(2.75rem,11.2vw)] leading-[1] sm:text-6xl md:text-7xl lg:text-[3.6rem] xl:text-[4.5rem] font-black text-white tracking-tight">
            <span className="home-rise-now" style={{ '--i': 1 }}>Dream</span> <span className="home-rise-now" style={{ '--i': 2 }}>Big.</span>
            <br />
            <span className="home-rise-now" style={{ '--i': 3 }}>Crack</span> <RotatingWord />
          </h1>

          <p className="mt-5 text-white/80 text-base sm:text-lg md:text-xl font-medium max-w-xl leading-relaxed">
            Patna&apos;s most trusted institute for <span className="text-white font-bold">JEE &amp; NEET</span> preparation.
            Join the legacy of toppers today.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Magnetic className="w-full sm:w-auto">
              <a href="#demo-form" className="home-shine ui-btn-primary w-full group px-7 py-4 text-base rounded-2xl shadow-brand-glow">
                Book Free Demo
                <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </Magnetic>
            <Link
              to="/courses"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-bold text-base text-white bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white hover:text-ink-950 transition-all duration-300 active:scale-[0.98]"
            >
              <FiBookOpen /> Explore Courses
            </Link>
          </div>

          <a href="#batch-quiz" className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <span className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-brand-300"><FiTarget /></span>
            Not sure which batch? <span className="text-brand-300 underline decoration-brand-500/60 underline-offset-4 group-hover:decoration-brand-300">Take the 10-second quiz</span>
          </a>
        </div>

        <div className="home-hero-sink lg:col-span-6 min-w-0">
          <PhotoDeck images={images} current={current} onChange={setCurrent}>
            {STICKERS.map(({ icon, title, sub, pos, delay }) => (
              <div key={title} className={`home-deck-sticker absolute ${pos} hidden sm:block`}>
                <div className="animate-float-slow flex items-center gap-3 pl-2.5 pr-5 py-2.5 rounded-2xl bg-white shadow-2xl" style={{ animationDelay: delay }}>
                  <div className="w-11 h-11 rounded-xl bg-brand-gradient text-white flex items-center justify-center text-lg shadow-brand-glow">
                    <Ico as={icon} />
                  </div>
                  <div>
                    <p className="text-ink-950 font-extrabold leading-tight text-sm">{title}</p>
                    <p className="text-gray-500 text-xs font-medium mt-0.5">{sub}</p>
                  </div>
                </div>
              </div>
            ))}
          </PhotoDeck>

          {/* Slide indicators with progress */}
          <div className="relative z-10 mt-10 lg:mt-14 flex items-center justify-center gap-2" role="tablist" aria-label="Hero slides">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`Show slide ${idx + 1}`}
                aria-selected={idx === current}
                role="tab"
                className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-500 ${idx === current ? 'w-12 bg-white/25' : 'w-4 bg-white/30 hover:bg-white/60'}`}
              >
                {idx === current && <span key={current} className="home-fill absolute inset-0 bg-brand-500 rounded-full" style={{ '--dur': `${SLIDE_MS}ms` }} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
