import React, { useRef } from 'react';
import { prefersReducedMotion } from './motionUtils';

const canTilt = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion();

// Card that leans towards the mouse. Children with class "tilt-pop" float above the surface.
export const Tilt3D = ({ children, className = '', max = 9, ...rest }) => {
  const ref = useRef(null);
  const onMouseMove = (e) => {
    const el = ref.current;
    if (!el || !canTilt()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateY(-4px)`;
  };
  const onMouseLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <div ref={ref} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave} className={`tilt-3d ${className}`} {...rest}>
      {children}
    </div>
  );
};

// Pure-CSS spinning cube for dashboard banners
export const Cube3D = ({ className = '' }) => (
  <div className={`cube-3d-stage pointer-events-none ${className}`} aria-hidden="true">
    <div className="cube-3d">
      {['∫', 'π', 'Δ', 'λ', 'Σ', '√'].map((s) => <span key={s}>{s}</span>)}
    </div>
  </div>
);
