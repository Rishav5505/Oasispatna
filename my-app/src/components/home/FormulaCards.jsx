import React, { useRef, useState } from 'react';
import { FiCheck, FiRotateCcw } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { FLASHCARDS } from '../../data/flashcards';

const SUBJECTS = Object.keys(FLASHCARDS);
const freshDeck = (s) => FLASHCARDS[s].map((_, i) => i);
const THROW_MS = 380;

// A stack of real formula cards: tap to flip, swipe right if you know it, left to see it again
const FormulaCards = () => {
  const [subject, setSubject] = useState('Physics');
  const [deck, setDeck] = useState(() => freshDeck('Physics'));
  const [flipped, setFlipped] = useState(false);
  const [leaving, setLeaving] = useState(0);
  const [dx, setDx] = useState(0);
  const start = useRef(null);
  const moved = useRef(false);
  const cards = FLASHCARDS[subject];
  const known = cards.length - deck.length;

  const choose = (s) => { setSubject(s); setDeck(freshDeck(s)); setFlipped(false); setDx(0); };
  const throwCard = (dir) => {
    if (leaving || !deck.length) return;
    setLeaving(dir);
    setTimeout(() => {
      setDeck(([first, ...rest]) => (dir > 0 ? rest : [...rest, first]));
      setFlipped(false); setLeaving(0); setDx(0);
    }, THROW_MS);
  };
  const down = (e) => { start.current = e.clientX; moved.current = false; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    if (start.current == null || leaving) return;
    const d = e.clientX - start.current;
    if (Math.abs(d) > 6) moved.current = true;
    setDx(d);
  };
  const up = () => {
    if (start.current == null) return;
    start.current = null;
    if (Math.abs(dx) > 90) throwCard(Math.sign(dx)); else setDx(0);
  };

  return (
    <section id="flashcards" className="bg-[#fffaf5] py-12 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <SectionHeading align="left" className="!mb-6" title="Formulas that" highlight={'stay\u00a0with\u00a0you'} subtitle="Say the answer in your head, then flip the card. Swipe right if you knew it." />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Subject">
            {SUBJECTS.map((s) => (
              <button key={s} type="button" disabled={!!leaving} aria-pressed={s === subject} onClick={() => choose(s)} className={`px-5 py-3 rounded-2xl font-bold transition-colors ${s === subject ? 'bg-ink-950 text-white' : 'bg-white text-gray-800 border border-brand-100 hover:border-brand-500'}`}>{s}</button>
            ))}
          </div>
          <div className="mt-7 max-w-sm" aria-live="polite">
            <p className="font-bold text-gray-900">{known} of {cards.length} known</p>
            <div className="mt-2 h-2.5 rounded-full bg-brand-100 overflow-hidden"><div className="h-full origin-left bg-brand-500 transition-transform duration-500" style={{ transform: `scaleX(${known / cards.length})` }} /></div>
          </div>
        </div>
        <div className="max-w-md w-full mx-auto">
          <div className="fcards">
            {deck.length === 0 && (
              <div className="fcard-done">
                <p className="text-3xl font-extrabold">All {cards.length} done!</p>
                <p className="mt-2 text-white">Come back tomorrow and try them again.</p>
                <button type="button" onClick={() => choose(subject)} className="mt-5 px-5 py-3 rounded-xl bg-white text-brand-700 font-bold inline-flex items-center gap-2"><FiRotateCcw /> Start again</button>
              </div>
            )}
            {deck.slice(0, 3).map((n, depth) => {
              const [front, back, note] = cards[n];
              const top = depth === 0;
              const x = top ? (leaving ? leaving * 620 : dx) : 0;
              return (
                <button
                  key={`${subject}-${n}`} type="button" tabIndex={top ? 0 : -1} aria-hidden={!top}
                  className={`fcard ${top && dx && !leaving ? 'is-held' : ''}`}
                  style={{ '--depth': depth, '--x': `${x}px`, '--turn': `${x / 22}deg`, zIndex: 5 - depth, opacity: top && leaving ? 0 : 1 }}
                  onPointerDown={top ? down : undefined} onPointerMove={top ? move : undefined} onPointerUp={top ? up : undefined} onPointerCancel={top ? up : undefined}
                  onClick={() => { if (top && !moved.current) setFlipped(!flipped); moved.current = false; }}
                >
                  <span className={`fcard-in ${top && flipped ? 'is-flipped' : ''}`}>
                    <span className="fcard-face bg-white text-gray-900" aria-hidden={top && flipped}>
                      <span className="text-brand-600 font-bold">{subject}</span>
                      <span className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">{front}</span>
                      <span className="text-gray-500">Tap to flip</span>
                    </span>
                    <span className="fcard-face fcard-back bg-ink-950 text-white" aria-hidden={!(top && flipped)}>
                      <span className="text-white/75">{front}</span>
                      <span className="text-2xl sm:text-3xl font-extrabold leading-snug text-brand-300 text-balance">{back}</span>
                      <span className="text-white/85">{note}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {deck.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => throwCard(-1)} className="py-3.5 rounded-2xl font-bold bg-white border-2 border-brand-200 text-gray-900 hover:border-brand-500 inline-flex items-center justify-center gap-2"><FiRotateCcw /> Show again</button>
              <button type="button" onClick={() => throwCard(1)} className="ui-btn-primary py-3.5 rounded-2xl text-base"><FiCheck /> I knew it</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FormulaCards;
