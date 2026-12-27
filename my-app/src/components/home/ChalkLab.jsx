import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiCrosshair } from 'react-icons/fi';
import { useInView, prefersReducedMotion } from '../ui/motionUtils';

// Projectile motion on a blackboard. World: 80 m wide, g = 10 m/s².
const G = 10;
const WORLD = 80;
const HIT = 3;
const TARGETS = [64, 38, 72, 25, 55, 46];
const LEFT = 0.05;

const flight = (deg, v) => {
  const a = (deg * Math.PI) / 180;
  return { vx: v * Math.cos(a), vy: v * Math.sin(a), time: (2 * v * Math.sin(a)) / G, range: (v * v * Math.sin(2 * a)) / G, height: (v * Math.sin(a)) ** 2 / (2 * G) };
};

// The same "random" wobble every frame, so chalk lines do not shimmer
const wobble = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) - 0.5; };
const chalk = (ctx, points, color, width, rough = 0.6) => {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  [[1, width], [0.45, width * 0.55]].forEach(([alpha, w], pass) => {
    ctx.globalAlpha = alpha * 0.85; ctx.lineWidth = w; ctx.beginPath();
    points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x + wobble(i + pass * 50) * width * rough, y + wobble(i * 3 + pass * 70) * width * rough));
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
};
const line = (x1, y1, x2, y2) => Array.from({ length: 24 }, (_, i) => [x1 + ((x2 - x1) * i) / 23, y1 + ((y2 - y1) * i) / 23]);

const draw = (canvas, { angle, speed, target, shot, past, burst }) => {
  const w = canvas.clientWidth; const h = canvas.clientHeight;
  if (!w) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const k = (w * (0.97 - LEFT)) / WORLD; const x0 = w * LEFT; const y0 = h - Math.max(30, h * 0.1);
  const at = (x, y) => [x0 + x * k, y0 - y * k];
  const font = Math.max(13, w / 62);
  const pen = Math.max(2, w / 420);
  const curve = (f, to) => Array.from({ length: 41 }, (_, i) => { const t = (to * i) / 40; return at(f.vx * t, f.vy * t - (G * t * t) / 2); });

  ctx.font = `${font}px Kalam, cursive`; ctx.textAlign = 'center';
  chalk(ctx, line(x0 - 8, y0, w - 8, y0), '#f4efe6', pen);
  for (let m = 20; m <= 80; m += 20) {
    chalk(ctx, line(...at(m, 0), at(m, 0)[0], y0 + 6), '#f4efe6', pen * 0.7);
    ctx.fillStyle = 'rgba(244,239,230,0.8)'; ctx.fillText(`${m} m`, Math.min(at(m, 0)[0], w - font * 1.6), y0 + 8 + font);
  }

  // Target ring standing on the ground
  const [tx] = at(target, 0);
  [3, 1.7, 0.6].forEach((r, i) => chalk(ctx, Array.from({ length: 33 }, (_, n) => [tx + Math.cos((n * Math.PI) / 16) * r * k, y0 - Math.sin((n * Math.PI) / 16) * r * k * 0.35]), i % 2 ? '#f4efe6' : '#f37021', pen));
  chalk(ctx, line(tx, y0, tx, y0 - 9 * k), '#f4efe6', pen);
  ctx.fillStyle = '#f37021'; ctx.beginPath(); ctx.moveTo(tx, y0 - 9 * k); ctx.lineTo(tx + 6 * k, y0 - 7.2 * k); ctx.lineTo(tx, y0 - 5.4 * k); ctx.fill();

  past.forEach((p) => { const f = flight(p.angle, p.speed); ctx.setLineDash([2, 9]); chalk(ctx, curve(f, f.time), 'rgba(244,239,230,0.4)', pen * 0.8); ctx.setLineDash([]); });

  // Aim: launcher and angle arc
  const a = (angle * Math.PI) / 180; const len = (4 + speed * 0.32) * k;
  chalk(ctx, line(x0, y0, x0 + Math.cos(a) * len, y0 - Math.sin(a) * len), '#f37021', pen * 2.6, 0.2);
  ctx.strokeStyle = 'rgba(244,239,230,0.8)'; ctx.lineWidth = pen * 0.7; ctx.beginPath(); ctx.arc(x0, y0, 5.5 * k, -a, 0); ctx.stroke();
  ctx.fillStyle = '#f4efe6'; ctx.textAlign = 'left'; if (w > 520) ctx.fillText(`${angle}°`, x0 + 6.6 * k, y0 - 1.2 * k);

  if (shot) {
    const f = flight(shot.angle, shot.speed);
    chalk(ctx, curve(f, shot.t), '#ffffff', pen * 1.5);
    const [bx, by] = at(f.vx * shot.t, f.vy * shot.t - (G * shot.t * shot.t) / 2);
    ctx.fillStyle = '#f37021'; ctx.beginPath(); ctx.arc(bx, by, Math.max(5, 1.1 * k), 0, 7); ctx.fill();
    if (shot.t > f.time / 2) {
      const [px, py] = at(f.range / 2, f.height);
      ctx.setLineDash([4, 6]); chalk(ctx, line(px, py, px, y0), 'rgba(251,173,120,0.9)', pen * 0.7); ctx.setLineDash([]);
      ctx.fillStyle = '#fbad78'; ctx.textAlign = 'center'; ctx.fillText(`${f.height.toFixed(1)} m high`, Math.max(px, font * 4), Math.max(font, py - 8));
    }
  }
  if (burst != null) {
    for (let i = 0; i < 34; i += 1) {
      const dir = Math.PI * (0.08 + 0.84 * (wobble(i) + 0.5)); const far = (6 + 16 * (wobble(i + 90) + 0.5)) * k * burst;
      ctx.globalAlpha = 1 - burst; ctx.fillStyle = i % 3 ? '#f4efe6' : '#f37021';
      ctx.beginPath(); ctx.arc(tx + Math.cos(dir) * far, y0 - Math.sin(dir) * far + burst * burst * 7 * k, pen * 1.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
};

const Slider = ({ id, label, unit, value, min, max, onChange }) => (
  <div>
    <label htmlFor={id} className="flex items-baseline justify-between text-white/80"><span>{label}</span><b className="text-2xl text-white tabular-nums">{value}{unit}</b></label>
    <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="home-range is-dark" style={{ '--done': `${((value - min) / (max - min)) * 100}%` }} />
  </div>
);

const ChalkLab = () => {
  const canvas = useRef(null);
  const [boardRef, inView] = useInView();
  const [angle, setAngle] = useState(30);
  const [speed, setSpeed] = useState(22);
  const [round, setRound] = useState(0);
  const [past, setPast] = useState([]);
  const [result, setResult] = useState(null);
  const [flying, setFlying] = useState(false);
  const [hits, setHits] = useState(0);
  const target = TARGETS[round % TARGETS.length];
  const live = useRef({});
  const frame = useRef(0);
  const played = useRef(false);

  const paint = useCallback((extra = {}) => {
    if (canvas.current) draw(canvas.current, { ...live.current, ...extra });
  }, []);

  useEffect(() => {
    live.current = { ...live.current, angle, speed, target, past };
    if (!flying) paint();
  }, [angle, speed, target, past, flying, paint]);

  useEffect(() => {
    const ro = new ResizeObserver(() => paint());
    ro.observe(canvas.current);
    document.fonts?.load?.('16px Kalam').then(() => paint()).catch(() => {});
    return () => { ro.disconnect(); cancelAnimationFrame(frame.current); };
  }, [paint]);

  const fire = useCallback(() => {
    const { angle: a, speed: v, target: goal, shot: old } = live.current;
    const f = flight(a, v);
    cancelAnimationFrame(frame.current);
    if (old) setPast((p) => [...p, { angle: old.angle, speed: old.speed }].slice(-3));
    setFlying(true); setResult(null);
    const began = performance.now();
    const slow = prefersReducedMotion() ? 0 : 420; // milliseconds of animation per second of flight
    const step = (now) => {
      const t = slow ? Math.min(f.time, Math.max(0, now - began) / slow) : f.time;
      live.current.shot = { angle: a, speed: v, t };
      paint();
      if (t < f.time) { frame.current = requestAnimationFrame(step); return; }
      const miss = f.range - goal;
      const hit = Math.abs(miss) <= HIT;
      setFlying(false); setResult({ hit, miss, ...f });
      if (!hit) return;
      setHits((n) => n + 1);
      if (!slow) return;
      const landed = performance.now();
      const dust = (n) => { const b = Math.min(1, (n - landed) / 900); paint({ burst: Math.max(0, b) }); if (b < 1) frame.current = requestAnimationFrame(dust); };
      frame.current = requestAnimationFrame(dust);
    };
    frame.current = requestAnimationFrame(step);
  }, [paint]);

  // The board plays the first throw by itself so visitors see what it does
  useEffect(() => {
    if (!inView || played.current) return undefined;
    const t = setTimeout(() => { played.current = true; fire(); }, 700);
    return () => clearTimeout(t);
  }, [inView, fire]);

  const next = () => { cancelAnimationFrame(frame.current); live.current.shot = null; setPast([]); setResult(null); setRound(round + 1); };

  // Point with the mouse to aim
  const aim = (e) => {
    if (e.pointerType !== 'mouse' || flying || result?.hit || !(e.buttons & 1)) return;
    const r = canvas.current.getBoundingClientRect();
    const x = e.clientX - r.left - r.width * LEFT; const y = r.height * 0.9 - (e.clientY - r.top);
    setAngle(Math.round(Math.min(70, Math.max(10, (Math.atan2(y, x) * 180) / Math.PI))));
    setSpeed(Math.round(Math.min(28, Math.max(10, 10 + (Math.hypot(x, y) / r.width) * 40))));
  };

  let say = `Hit the flag at ${target} m. Set the angle and speed, then fire.`;
  if (flying) say = 'Watch the path it draws…';
  else if (result?.hit) say = `Hit! It landed at ${result.range.toFixed(1)} m after ${result.time.toFixed(1)} seconds.`;
  else if (result) say = result.miss < 0 ? `${Math.abs(result.miss).toFixed(0)} m short. Try more speed, or an angle closer to 45°.` : `${result.miss.toFixed(0)} m too far. Try less speed, or move away from 45°.`;

  return (
    <section id="chalk-lab" className="bg-white py-12 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div ref={boardRef} className="chalk-board">
          <div className="lg:flex items-end justify-between gap-8">
            <h2 className="chalk-hand text-3xl sm:text-4xl md:text-5xl text-white leading-tight">Physics is better when you play it</h2>
            <p className="chalk-hand mt-2 lg:mt-0 text-xl md:text-2xl text-brand-300 whitespace-nowrap">R = u² sin 2θ / g</p>
          </div>
          <div className="grid lg:grid-cols-[1fr_17rem] gap-x-10 items-end">
          <canvas ref={canvas} onPointerDown={aim} onPointerMove={aim} className="chalk-canvas" role="img" aria-label={`Projectile path. Target at ${target} metres.`} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-x-10 gap-y-4 lg:pb-6">
            <p className="chalk-hand sm:col-span-2 lg:col-span-1 min-h-[3.6rem] sm:min-h-[2.2rem] lg:min-h-[8.5rem] text-lg md:text-xl lg:text-2xl text-white" aria-live="polite">{say}</p>
            <Slider id="lab-angle" label="Angle" unit="°" value={angle} min={10} max={70} onChange={setAngle} />
            <Slider id="lab-speed" label="Speed" unit=" m/s" value={speed} min={10} max={28} onChange={setSpeed} />
            {result?.hit
              ? <button type="button" onClick={next} className="ui-btn-primary px-8 py-4 rounded-2xl text-base sm:col-span-2 lg:col-span-1">Next target <FiArrowRight /></button>
              : <button type="button" onClick={fire} disabled={flying} className="ui-btn-primary px-8 py-4 rounded-2xl text-base sm:col-span-2 lg:col-span-1 disabled:opacity-60"><FiCrosshair /> Fire</button>}
          </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-lg text-gray-700"><b className="text-gray-900">{hits ? `${hits} ${hits === 1 ? 'target' : 'targets'} hit.` : 'No formula by heart.'}</b> See the idea first, then solve the question.</p>
          <a href="#demo-form" className="group shrink-0 inline-flex items-center gap-2 font-bold text-brand-600 hover:text-brand-700">Sit in a real class, free <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></a>
        </div>
      </div>
    </section>
  );
};

export default ChalkLab;
