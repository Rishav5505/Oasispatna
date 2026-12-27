import React, { lazy } from 'react';
import LazyScene from './LazyScene';

const WaveScene = lazy(() => import('./WaveScene'));

const Wave3D = ({ className }) => <LazyScene className={className}><WaveScene /></LazyScene>;

export default Wave3D;
