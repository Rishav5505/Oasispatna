import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiArrowLeft, FiArrowRight, FiX } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PageHero from '../../components/PageHero';
import AutoDeck from '../../components/home/AutoDeck';
import { TiltCard } from '../../components/home/fx';
import { Reveal } from '../../components/ui/Motion';

// Coaching Photos for Gallery
import coaching1 from '../../assets/474589765_1276841513370808_7764133733018340516_n.jpg';
import coaching2 from '../../assets/474709499_1278016816586611_5145336952645222805_n.jpg';
import coaching3 from '../../assets/475415780_1285121682542791_8365407221338603766_n.jpg';
import coaching4 from '../../assets/475650196_1285121685876124_4721209917245273032_n.jpg';
import coaching5 from '../../assets/475679772_1285121712542788_7912544254822272362_n.jpg';
import coaching6 from '../../assets/475774089_1285121659209460_7756818827304219133_n.jpg';
import coaching7 from '../../assets/475874688_1285121709209455_8696569436817650851_n.jpg';
import coaching8 from '../../assets/475970746_1284020299319596_786940650357844988_n.jpg';
import coaching9 from '../../assets/476155997_1285121702542789_8367462175423701049_n.jpg';
import coaching10 from '../../assets/476640718_1290058428715783_719137760532989198_n.jpg';
import coaching11 from '../../assets/476644184_1290058588715767_7843985879107140710_n.jpg';
import coaching12 from '../../assets/552586383_1326566728853861_1335730407087314294_n.jpg';
import best1 from '../../assets/best.jpg';
import best2 from '../../assets/best 2.jpg';
import best3 from '../../assets/best 3.jpg';

const IMAGES = [
  { img: coaching1, title: "Scholarship Distribution Ceremony", category: "Events" },
  { img: coaching2, title: "Interactive Classroom Session", category: "Academic" },
  { img: best1, title: "Top Rankers Celebration", category: "Results" },
  { img: coaching3, title: "Expert Doubt Solving", category: "Academic" },
  { img: coaching4, title: "Academic Excellence Awards", category: "Events" },
  { img: coaching5, title: "Concept Building Workshop", category: "Academic" },
  { img: best2, title: "Wall of Fame", category: "Results" },
  { img: coaching6, title: "Student Mentorship Program", category: "Mentorship" },
  { img: coaching7, title: "Intensive Exam Drill", category: "Academic" },
  { img: coaching8, title: "Peer Learning Group", category: "Mentorship" },
  { img: best3, title: "Successful Batch 2024", category: "Results" },
  { img: coaching9, title: "Modern Campus Life", category: "Facility" },
  { img: coaching10, title: "Annual Prize Distribution", category: "Events" },
  { img: coaching11, title: "Achievement Gala", category: "Events" },
  { img: coaching12, title: "Dream High Session", category: "Mentorship" },
];

const DECK = [best2, coaching2, coaching5, best3, coaching10];
const CATEGORIES = ['All', ...new Set(IMAGES.map((i) => i.category))];

const Lightbox = ({ items, index, onMove, onClose }) => {
  const item = items[index];
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onMove(-1);
      if (e.key === 'ArrowRight') onMove(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onMove]);

  const btn = 'w-12 h-12 rounded-full bg-white text-ink-950 text-xl flex items-center justify-center hover:bg-brand-500 hover:text-white transition-colors';
  return (
    <div className="fixed inset-0 z-[200] bg-ink-950/90 backdrop-blur-sm flex flex-col items-center justify-center gap-5 p-4" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <figure key={item.title} className="page-modal max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <img src={item.img} alt={item.title} className="max-h-[70vh] w-auto max-w-full mx-auto rounded-3xl border-2 border-brand-500" />
        <figcaption className="mt-4 text-center text-white text-lg font-bold">{item.title}</figcaption>
      </figure>
      <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => onMove(-1)} className={btn} aria-label="Previous photo"><FiArrowLeft /></button>
        <button type="button" ref={closeRef} onClick={onClose} className={btn} aria-label="Close"><FiX /></button>
        <button type="button" onClick={() => onMove(1)} className={btn} aria-label="Next photo"><FiArrowRight /></button>
      </div>
    </div>
  );
};

const Gallery = () => {
  const [category, setCategory] = useState('All');
  const [open, setOpen] = useState(null);
  const shown = category === 'All' ? IMAGES : IMAGES.filter((i) => i.category === category);
  const count = shown.length;
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d) => setOpen((i) => (i + d + count) % count), [count]);

  return (
    <div className="home-3d min-h-screen bg-[#fffaf5]">
      <Navbar />
      <PageHero
        eyebrow="Visualizing excellence"
        title="Experience"
        highlight="Oasis"
        subtitle="Capturing the journey of excellence, hard work, and celebration at Oasis JEE Classes."
        visual={<AutoDeck images={DECK} />}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        <div className="flex gap-2 overflow-x-auto home-noscroll pb-3 mb-6" role="group" aria-label="Filter photos">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold transition-colors ${c === category ? 'bg-brand-gradient text-white shadow-brand-soft' : 'bg-white text-ink-900 border border-brand-100 hover:border-brand-400'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {shown.map((item, i) => (
            <Reveal key={`${category}-${item.title}`} delay={(i % 3) * 90}>
              <TiltCard max={12} className="rounded-3xl">
                <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo: ${item.title}`} className="group relative block w-full aspect-[4/3] overflow-hidden rounded-3xl shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500">
                  <img src={item.img} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent" />
                  <span className="absolute left-5 right-5 bottom-4 text-left text-white">
                    <span className="block text-xs font-bold text-brand-300">{item.category}</span>
                    <span className="block text-lg font-bold leading-tight">{item.title}</span>
                  </span>
                </button>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {open !== null && createPortal(<Lightbox items={shown} index={open} onMove={move} onClose={close} />, document.body)}
      <Footer />
    </div>
  );
};

export default Gallery;
