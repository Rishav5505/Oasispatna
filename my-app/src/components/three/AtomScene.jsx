import React, { useEffect, useRef } from 'react';
import {
  AmbientLight, BoxGeometry, DirectionalLight, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial,
  OctahedronGeometry, PerspectiveCamera, PointLight, Scene, SphereGeometry, TorusGeometry,
} from 'three';
import { createRenderer, runScene } from './runScene';

const ORANGE = 0xf37021;
const LIGHT = 0xfbad78;
const DARK = 0x1a1a1f;

// Nucleus positions: points spread evenly over a small sphere
const NUCLEUS = Array.from({ length: 16 }, (_, i) => {
  const y = 1 - (i / 15) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r * 0.42, y * 0.42, Math.sin(a) * r * 0.42];
});

// Decorative 3D atom in brand colours. Loaded lazily through ./Atom3D.
const AtomScene = () => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const renderer = createRenderer(host, { antialias: true });
    if (!renderer) return undefined;

    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = 7.6;
    scene.add(new AmbientLight(0xffffff, 1.1));
    const key = new DirectionalLight(0xffffff, 2.6);
    key.position.set(3, 4, 5);
    const glow = new PointLight(ORANGE, 30, 20);
    glow.position.set(-3, -2, 3);
    scene.add(key, glow);

    const disposables = [];
    const keep = (x) => { disposables.push(x); return x; };
    const material = (color, extra) => keep(new MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.35, ...extra }));
    const orange = material(ORANGE, { emissive: ORANGE, emissiveIntensity: 0.18 });
    const light = material(LIGHT);
    const dark = material(DARK, { metalness: 0.7 });
    const ringMat = material(LIGHT, { transparent: true, opacity: 0.75 });

    const atom = new Group();
    const nucleus = new Group();
    const ball = keep(new SphereGeometry(0.27, 24, 24));
    NUCLEUS.forEach(([x, y, z], i) => {
      const m = new Mesh(ball, i % 3 === 0 ? dark : i % 3 === 1 ? orange : light);
      m.position.set(x, y, z);
      nucleus.add(m);
    });
    atom.add(nucleus);

    const RADIUS = 2;
    const ringGeo = keep(new TorusGeometry(RADIUS, 0.022, 10, 120));
    const electronGeo = keep(new SphereGeometry(0.13, 20, 20));
    const electrons = [0, 1, 2].map((i) => {
      const orbit = new Group();
      // Same tilt for every orbit, then turned 60 degrees apart on screen: the classic atom shape
      orbit.rotation.set(Math.PI / 2.5, 0, (i * Math.PI) / 3, 'ZXY');
      orbit.add(new Mesh(ringGeo, ringMat));
      const e = new Mesh(electronGeo, orange);
      orbit.add(e);
      atom.add(orbit);
      return { e, speed: 1.1 + i * 0.25, phase: i * 2.1 };
    });
    scene.add(atom);

    const floaters = [
      [keep(new BoxGeometry(0.34, 0.34, 0.34)), light, [-2.1, 1.5, -0.6]],
      [keep(new OctahedronGeometry(0.26)), orange, [2.15, 1.45, 0]],
      [keep(new IcosahedronGeometry(0.24)), dark, [1.9, -1.75, 0.3]],
    ].map(([geo, mat, pos], i) => {
      const m = new Mesh(geo, mat);
      m.position.set(...pos);
      scene.add(m);
      return { m, y: pos[1], i };
    });

    let time = 0;
    const draw = (dt, pointer) => {
      time += dt;
      nucleus.rotation.set(time * 0.3, time * 0.5, 0);
      electrons.forEach(({ e, speed, phase }) => {
        const a = time * speed + phase;
        e.position.set(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, 0);
      });
      floaters.forEach(({ m, y, i }) => {
        m.rotation.set(time * 0.5 + i, time * 0.4, 0);
        m.position.y = y + Math.sin(time * 0.9 + i * 2) * 0.14;
      });
      atom.rotation.y += (time * 0.12 + pointer.x * 0.5 - atom.rotation.y) * 0.05;
      atom.rotation.x += (pointer.y * 0.35 - atom.rotation.x) * 0.05;
      renderer.render(scene, camera);
    };

    return runScene({ host, renderer, camera, draw, disposables });
  }, []);

  return <div ref={hostRef} className="w-full h-full animate-fade-in" />;
};

export default AtomScene;
