import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiInstagram, FiMaximize, FiPause, FiPlay, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';
import { prefersReducedMotion } from '../ui/motionUtils';
import SectionHeading from './SectionHeading';
import { ScrollTilt, Wave } from './fx';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// A 3D cinema: one big screen and a playlist. Only the chosen video loads and plays, muted until the visitor
// asks for sound, and it pauses when scrolled away.
const VideoHighlights = ({ videos }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const video = useRef(null);
  const screen = useRef(null);
  const wanted = useRef(!prefersReducedMotion()); // what the visitor wants, apart from scrolling
  const visible = useRef(false);
  const current = videos[index];

  const sync = () => {
    const v = video.current;
    if (!v) return;
    if (wanted.current && visible.current) v.play().catch(() => { /* autoplay blocked: the play button stays */ });
    else v.pause();
  };

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; sync(); }, { threshold: 0.35 });
    io.observe(screen.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => { sync(); }, [index]);

  const choose = (i) => {
    wanted.current = true;
    visible.current = true;
    if (i === index) { sync(); return; }
    setTime(0);
    setLength(0);
    setIndex(i);
  };
  const toggle = () => { wanted.current = video.current.paused; visible.current = true; sync(); };
  const seek = (e) => { video.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (screen.current.requestFullscreen) screen.current.requestFullscreen();
    else video.current.webkitEnterFullscreen?.(); // iPhone
  };

  const control = 'shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-white text-lg hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400';

  return (
    <section className="relative w-full bg-ink-950 text-white overflow-hidden">
      <div className="absolute inset-0 home-hero-overlay" aria-hidden="true" />
      <Wave fill="#ffffff" flip className="relative z-10 -mt-px" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <SectionHeading
          dark
          align="left"
          className="!mb-6"
          eyebrow="Oasis in action"
          title="Watch us"
          highlight="teach"
          subtitle="Real classes, real students and our annual felicitation."
          action={
            <a href="https://www.instagram.com/oasispatna" target="_blank" rel="noopener noreferrer" className="home-shine self-start md:self-auto inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-white text-ink-950 font-bold text-sm hover:bg-brand-500 hover:text-white transition-colors">
              <FiInstagram className="text-lg" /> Follow on Instagram
            </a>
          }
        />

        <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6 lg:gap-8 items-center">
          <ScrollTilt className="cinema">
            <img src={current.poster} alt="" className="cinema-glow" aria-hidden="true" />
            <div ref={screen} className="cinema-screen group">
              <img src={current.poster} alt="" className="cinema-fill" aria-hidden="true" />
              <video
                ref={video}
                src={current.src}
                poster={current.poster}
                muted={muted}
                playsInline
                preload="none"
                aria-label={current.title}
                onClick={toggle}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setTime(e.target.currentTime)}
                onLoadedMetadata={(e) => setLength(e.target.duration)}
                onEnded={() => { setTime(0); setIndex((i) => (i + 1) % videos.length); }}
                className="relative w-full h-full object-contain cursor-pointer"
              />
              {!playing && (
                <button type="button" onClick={toggle} aria-label={`Play ${current.title}`} className="cinema-play"><FiPlay /></button>
              )}
              {playing && muted && (
                <button type="button" onClick={() => setMuted(false)} className="absolute top-3 right-3 md:top-4 md:right-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-ink-950 text-sm font-bold shadow-xl hover:bg-brand-500 hover:text-white transition-colors">
                  <FiVolumeX /> Tap for sound
                </button>
              )}
              <div className={`cinema-bar ${playing ? '' : 'is-shown'}`}>
                <button type="button" onClick={toggle} className={control} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <FiPause /> : <FiPlay />}</button>
                <input
                  type="range" min="0" max={length || 1} step="0.1" value={Math.min(time, length || 1)} onChange={seek}
                  aria-label="Seek" aria-valuetext={`${clock(time)} of ${clock(length)}`} className="cinema-seek" style={{ '--done': `${length ? (time / length) * 100 : 0}%` }}
                />
                <span className="hidden sm:block text-sm font-semibold tabular-nums whitespace-nowrap">{clock(time)} / {clock(length)}</span>
                <button type="button" onClick={() => setMuted((m) => !m)} className={control} aria-label={muted ? 'Turn sound on' : 'Mute'}>{muted ? <FiVolumeX /> : <FiVolume2 />}</button>
                <button type="button" onClick={fullscreen} className={control} aria-label="Full screen"><FiMaximize /></button>
              </div>
            </div>
          </ScrollTilt>

          <div className="space-y-3">
            {videos.map((v, i) => {
              const on = i === index;
              return (
                <Reveal key={v.title} delay={i * 100}>
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    aria-pressed={on}
                    className={`cinema-item ${on ? 'is-on' : ''}`}
                  >
                    <span className="relative shrink-0 w-28 aspect-video rounded-xl overflow-hidden bg-ink-900">
                      <img src={v.poster} alt="" loading="lazy" className="w-full h-full object-cover" style={{ objectPosition: v.focus }} />
                      <span className="absolute inset-0 bg-ink-950/35 flex items-center justify-center text-xl">
                        {on && playing ? <span className="cinema-eq" aria-hidden="true"><i /><i /><i /></span> : <FiPlay aria-hidden="true" />}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block font-extrabold leading-snug">{v.title}</span>
                      <span className="block mt-1 text-sm text-white/65">{v.text}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
            <Link to="/gallery" className="group inline-flex items-center gap-2 pt-2 font-bold text-brand-300 hover:text-white">
              See the photo gallery <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
      <Wave fill="#fffaf5" className="relative z-10 -mb-px" />
    </section>
  );
};

export default VideoHighlights;
