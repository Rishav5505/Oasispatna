import React, { useEffect, useState } from 'react';
import { FiExternalLink } from 'react-icons/fi';
import { EXAM_DATES } from '../../data/examDates';

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');
const day = (at) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

const Tile = ({ value, label }) => (
  <div className="text-center">
    <span className="count-tile"><span key={value} className="count-digit">{value}</span></span>
    <span className="block mt-1.5 text-xs sm:text-sm text-white/70">{label}</span>
  </div>
);

const ExamCountdown = () => {
  const [now, setNow] = useState(() => Date.now());
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const coming = EXAM_DATES.filter((e) => new Date(e.at).getTime() > now);
  if (!coming.length) return null;
  const exam = coming.find((e) => e.id === picked) || coming[0];
  const left = new Date(exam.at).getTime() - now;

  return (
    <section className="px-4 sm:px-6 pt-5" aria-label="Exam countdown">
      <div className="max-w-7xl mx-auto rounded-3xl bg-ink-950 text-white p-5 md:px-8 md:py-6 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">{exam.name} {exam.part} is coming</h2>
          <p className="mt-1 text-white/75">
            Starts {day(exam.at)}. <a href={exam.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-300 hover:text-white underline underline-offset-4">Confirm on the official site <FiExternalLink /></a>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {coming.map((e) => (
              <button key={e.id} type="button" aria-pressed={e.id === exam.id} onClick={() => setPicked(e.id)} className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-colors ${e.id === exam.id ? 'bg-brand-500 text-ink-950' : 'bg-white/10 hover:bg-white/20'}`}>{e.name} {e.part}</button>
            ))}
          </div>
        </div>
        <div className="flex gap-2.5 sm:gap-4 justify-between sm:justify-start" role="timer" aria-label={`${Math.floor(left / DAY)} days left`}>
          <Tile value={Math.floor(left / DAY)} label="days" />
          <Tile value={pad(Math.floor(left / 3600000) % 24)} label="hours" />
          <Tile value={pad(Math.floor(left / 60000) % 60)} label="minutes" />
          <Tile value={pad(Math.floor(left / 1000) % 60)} label="seconds" />
        </div>
      </div>
    </section>
  );
};

export default ExamCountdown;
