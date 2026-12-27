import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { prefersReducedMotion } from '../ui/motionUtils';

const DEG_PER_SECOND = 4;

// Photos on the inside of a slowly turning 3D cylinder: drag, swipe or use the arrows to look around.
const EventsGallery = ({ items }) => {
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const motion = useRef({ angle: 0, speed: 0, target: null, drag: null, hover: false });
  const step = 360 / items.length;

  useEffect(() => {
    const m = motion.current;
    const still = prefersReducedMotion();
    let frame = 0;
    let last = 0;
    const tick = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (m.target != null) {
        m.angle += (m.target - m.angle) * (still ? 1 : Math.min(1, dt * 7));
        if (Math.abs(m.target - m.angle) < 0.05) m.target = null;
      } else if (!m.drag) {
        m.speed *= Math.exp(-dt * 2.5); // glide after a swipe
        m.angle += (m.speed + (still || m.hover ? 0 : DEG_PER_SECOND)) * dt;
      }
      if (ringRef.current) ringRef.current.style.setProperty('--turn', `${m.angle.toFixed(3)}deg`);
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(stageRef.current);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const turn = (dir) => {
    const m = motion.current;
    m.speed = 0;
    m.target = (Math.round((m.target ?? m.angle) / step) - dir) * step;
  };

  const onPointerDown = (e) => {
    const m = motion.current;
    m.target = null;
    m.speed = 0;
    m.drag = { x: e.clientX, t: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const m = motion.current;
    if (!m.drag) return;
    const now = performance.now();
    const deg = (e.clientX - m.drag.x) * 0.09;
    m.angle += deg;
    m.speed = Math.max(-70, Math.min(70, (deg / Math.max(8, now - m.drag.t)) * 1000));
    m.drag = { x: e.clientX, t: now };
  };
  const endDrag = () => { motion.current.drag = null; };

  const arrow = 'w-11 h-11 rounded-full bg-white border border-brand-100 text-ink-900 shadow-card flex items-center justify-center hover:bg-brand-gradient hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500';

  return (
    <section className="pb-10 md:pb-12 w-full bg-[#fffaf5] overflow-hidden" aria-label="Events and celebrations">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 md:pt-8">
        <SectionHeading
          align="left"
          className="!mb-0"
          eyebrow="Gallery"
          title="Life at"
          highlight="Oasis"
          action={<Link to="/gallery" className="self-start md:self-auto inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700 group">Full gallery <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>}
        />
      </div>

      <div
        ref={stageRef}
        className="home-wall"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onMouseEnter={() => { motion.current.hover = true; }}
        onMouseLeave={() => { motion.current.hover = false; }}
      >
        <div ref={ringRef} className="home-wall-ring">
          {items.map((item, i) => (
            <figure key={item.title} className="home-wall-card" style={{ '--at': `${i * step}deg` }}>
              <img src={item.img} alt={item.title} loading="lazy" draggable="false" />
              <figcaption>{item.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="flex justify-center items-center gap-3">
        <button type="button" onClick={() => turn(-1)} className={arrow} aria-label="Previous photo"><FiArrowLeft /></button>
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Drag to look around</span>
        <button type="button" onClick={() => turn(1)} className={arrow} aria-label="Next photo"><FiArrowRight /></button>
      </div>
    </section>
  );
};

export default EventsGallery;
