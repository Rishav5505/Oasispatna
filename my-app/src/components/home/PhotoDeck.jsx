import React, { useRef } from 'react';

const SWIPE_PX = 40;

// 3D coverflow: the current photo faces the visitor, the others turn away behind it.
// Tap a side photo or swipe to change; on desktop the whole deck leans with the mouse (--lx / --ly from the hero).
const PhotoDeck = ({ images, current, onChange, children, alt = 'Students and events at Oasis JEE Classes, Patna', portrait = false }) => {
  const startX = useRef(null);
  const swiped = useRef(false);
  const n = images.length;
  const half = Math.floor(n / 2);

  const onPointerDown = (e) => { startX.current = e.clientX; swiped.current = false; };
  const onPointerUp = (e) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    swiped.current = true;
    onChange((current + (dx < 0 ? 1 : -1) + n) % n);
  };

  return (
    <div
      className={`home-deck ${portrait ? 'is-portrait' : ''}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { startX.current = null; }}
    >
      <div className="home-deck-lean">
        <span className="home-deck-floor" aria-hidden="true" />
        {images.map((img, idx) => {
          const offset = ((idx - current + n + half) % n) - half;
          const front = offset === 0;
          return (
            <button
              key={img}
              type="button"
              tabIndex={-1}
              aria-hidden={!front}
              aria-label={front ? 'Current photo' : undefined}
              onClick={() => { if (!swiped.current && !front) onChange(idx); }}
              className={`home-deck-card ${front ? 'is-front' : ''}`}
              style={{ '--o': offset, '--a': Math.abs(offset), zIndex: 10 - Math.abs(offset) }}
            >
              <img
                src={img}
                alt={front ? alt : ''}
                draggable="false"
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : undefined}
              />
            </button>
          );
        })}
        {children}
      </div>
    </div>
  );
};

export default PhotoDeck;
