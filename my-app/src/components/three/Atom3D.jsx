import React, { lazy } from 'react';
import LazyScene from './LazyScene';

const AtomScene = lazy(() => import('./AtomScene'));

const Atom3D = ({ className }) => <LazyScene className={className}><AtomScene /></LazyScene>;

export default Atom3D;
