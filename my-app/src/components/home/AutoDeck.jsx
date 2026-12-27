import React, { useEffect, useState } from 'react';
import PhotoDeck from './PhotoDeck';
import { prefersReducedMotion } from '../ui/motionUtils';

// PhotoDeck that moves on by itself
const AutoDeck = ({ images, ...rest }) => {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const t = setInterval(() => setCurrent((c) => (c + 1) % images.length), 3500);
    return () => clearInterval(t);
  }, [images.length, current]);
  return <PhotoDeck images={images} current={current} onChange={setCurrent} {...rest} />;
};

export default AutoDeck;
