import React, { lazy } from 'react';
import LazyScene from './LazyScene';

const ObjectScene = lazy(() => import('./ObjectScene'));

// kind: trophy | pin | cap | books | bars
const Object3D = ({ kind, className }) => <LazyScene className={className}><ObjectScene kind={kind} /></LazyScene>;

export default Object3D;
