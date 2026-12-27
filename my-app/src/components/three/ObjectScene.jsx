import React, { useEffect, useRef } from 'react';
import {
  AmbientLight, BoxGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group,
  IcosahedronGeometry, LatheGeometry, Mesh, MeshStandardMaterial, OctahedronGeometry, PerspectiveCamera, PointLight,
  Scene, Shape, SphereGeometry, TorusGeometry, Vector2,
} from 'three';
import { createRenderer, runScene } from './runScene';

const ORANGE = 0xf37021;
const LIGHT = 0xfbad78;
const CREAM = 0xfff3e8;
const DARK = 0x26262c;

const starShape = (outer, inner) => {
  const s = new Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
};

// Each builder fills `g` and may return an extra per-frame update. `add(geometry, material, [x, y, z])` returns the mesh.
const BUILDERS = {
  trophy: (g, add, m) => {
    const profile = [[0, -1.35], [0.62, -1.35], [0.5, -1.15], [0.2, -1], [0.16, -0.45], [0.35, -0.2], [0.95, 0.15], [1.25, 0.75], [1.32, 1.6], [1.22, 1.6], [1.12, 0.8], [0.8, 0.32], [0, 0.12]];
    add(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 48), m.orange);
    add(new CylinderGeometry(0.85, 0.95, 0.42, 40), m.dark, [0, -1.55, 0]);
    [1, -1].forEach((side) => {
      add(new TorusGeometry(0.46, 0.09, 12, 32, Math.PI), m.light, [side * 1.18, 0.95, 0]).rotation.z = (-side * Math.PI) / 2;
      const star = add(new ExtrudeGeometry(starShape(0.42, 0.18), { depth: 0.08, bevelEnabled: false }), m.cream, [0, 0.85, side * 1.2]);
      if (side < 0) star.rotation.y = Math.PI;
    });
  },
  pin: (g, add, m) => {
    const r = 1.05;
    const tip = 2.3;
    const from = Math.acos(r / tip);
    const pts = [new Vector2(0, 0.75 - tip)];
    for (let i = 0; i <= 28; i += 1) {
      const a = from + ((Math.PI - from) * i) / 28;
      pts.push(new Vector2(r * Math.sin(a), 0.75 - r * Math.cos(a)));
    }
    add(new LatheGeometry(pts, 48), m.orange);
    add(new CylinderGeometry(0.44, 0.44, 2.16, 36), m.cream, [0, 0.75, 0]).rotation.x = Math.PI / 2;
    const rings = [0, 1, 2].map((i) => {
      const ring = add(new TorusGeometry(1, 0.03, 8, 64), m.fade(), [0, -1.65, 0]);
      ring.rotation.x = Math.PI / 2;
      return { ring, i };
    });
    return (t) => rings.forEach(({ ring, i }) => {
      const p = (t * 0.45 + i / 3) % 1;
      ring.scale.setScalar(0.2 + p * 1.7);
      ring.material.opacity = (1 - p) * 0.9;
    });
  },
  cap: (g, add, m) => {
    add(new CylinderGeometry(0.98, 0.9, 0.85, 40), m.light, [0, -0.38, 0]);
    add(new BoxGeometry(2.7, 0.14, 2.7), m.orange, [0, 0.12, 0]);
    add(new SphereGeometry(0.13, 20, 20), m.cream, [0, 0.24, 0]);
    const cord = add(new CylinderGeometry(0.03, 0.03, 1.75, 8), m.cream, [0.62, 0.22, 0.62]);
    cord.rotation.set(0, -Math.PI / 4, Math.PI / 2);
    const tassel = new Group();
    tassel.position.set(1.24, 0.22, 1.24);
    g.add(tassel);
    tassel.add(add(new CylinderGeometry(0.03, 0.03, 0.8, 8), m.cream, [0, -0.4, 0]));
    tassel.add(add(new ConeGeometry(0.15, 0.45, 16), m.cream, [0, -0.95, 0]));
    return (t) => { tassel.rotation.z = Math.sin(t * 2) * 0.16; };
  },
  books: (g, add, m) => {
    const covers = [m.orange, m.dark, m.light];
    const books = covers.map((cover, i) => {
      const book = new Group();
      book.position.y = -0.85 + i * 0.66;
      book.rotation.y = [0.12, -0.28, 0.35][i];
      const w = 2.7 - i * 0.22;
      book.add(add(new BoxGeometry(w, 0.08, 1.9), cover, [0, 0.27, 0]));
      book.add(add(new BoxGeometry(w, 0.08, 1.9), cover, [0, -0.27, 0]));
      book.add(add(new BoxGeometry(0.08, 0.62, 1.9), cover, [-w / 2, 0, 0]));
      book.add(add(new BoxGeometry(w - 0.16, 0.46, 1.74), m.cream, [0, 0, 0]));
      g.add(book);
      return book;
    });
    return (t) => books.forEach((b, i) => { b.position.y = -0.85 + i * (0.7 + Math.sin(t * 1.2) * 0.05); });
  },
  bars: (g, add, m) => {
    const bars = [0.9, 1.4, 1.9, 2.5, 3.2].map((h, i) => {
      const geometry = new BoxGeometry(0.5, 1, 0.5);
      geometry.translate(0, 0.5, 0);
      return { bar: add(geometry, [m.light, m.dark, m.light, m.dark, m.orange][i], [(i - 2) * 0.68, -1.6, 0]), h, i };
    });
    const ball = add(new SphereGeometry(0.2, 24, 24), m.cream, [1.36, 0, 0]);
    return (t) => {
      bars.forEach(({ bar, h, i }) => { bar.scale.y = h * Math.min(1, 0.05 + Math.max(0, t - i * 0.15)) * (1 + Math.sin(t * 1.6 + i) * 0.05); });
      ball.position.y = -1.6 + bars[4].bar.scale.y + 0.25 + Math.abs(Math.sin(t * 2.4)) * 0.35;
    };
  },
};

const TILT = { trophy: 0.12, pin: 0.2, cap: 0.42, books: 0.42, bars: 0.25 };

// One slowly turning brand-coloured 3D object: trophy, pin, cap, books or bars.
const ObjectScene = ({ kind }) => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const renderer = createRenderer(host, { antialias: true });
    if (!renderer) return undefined;

    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = 7.4;
    const key = new DirectionalLight(0xffffff, 2.8);
    key.position.set(3, 4, 5);
    const glow = new PointLight(ORANGE, 30, 20);
    glow.position.set(-3, -2, 3);
    scene.add(new AmbientLight(0xffffff, 1.2), key, glow);

    const disposables = [];
    const material = (color, extra) => {
      const mat = new MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.3, ...extra });
      disposables.push(mat);
      return mat;
    };
    const m = {
      orange: material(ORANGE, { emissive: ORANGE, emissiveIntensity: 0.15, side: DoubleSide }),
      light: material(LIGHT),
      cream: material(CREAM, { metalness: 0.05 }),
      dark: material(DARK, { metalness: 0.6 }),
      fade: () => material(LIGHT, { transparent: true }),
    };

    const object = new Group();
    const add = (geometry, mat, position = [0, 0, 0]) => {
      disposables.push(geometry);
      const mesh = new Mesh(geometry, mat);
      mesh.position.set(...position);
      object.add(mesh);
      return mesh;
    };
    const update = BUILDERS[kind](object, add, m);
    scene.add(object);

    const floaters = [
      [new BoxGeometry(0.3, 0.3, 0.3), m.light, [-2.05, 1.6, -0.5]],
      [new OctahedronGeometry(0.24), m.orange, [2.1, 1.5, 0]],
      [new IcosahedronGeometry(0.2), m.cream, [2, -1.5, 0.3]],
    ].map(([geometry, mat, position], i) => {
      disposables.push(geometry);
      const mesh = new Mesh(geometry, mat);
      mesh.position.set(...position);
      scene.add(mesh);
      return { mesh, y: position[1], i };
    });

    let time = 0;
    const lean = { x: 0, y: 0 };
    const draw = (dt, pointer) => {
      time += dt;
      lean.x += (pointer.x * 0.35 - lean.x) * 0.06;
      lean.y += (pointer.y * 0.2 - lean.y) * 0.06;
      // Bars read left to right, so they sway; everything else makes full turns
      const turn = kind === 'bars' ? -0.35 + Math.sin(time * 0.6) * 0.35 : time * 0.55 - 0.5;
      object.rotation.set(TILT[kind] + lean.y, turn + lean.x, 0);
      object.position.y = Math.sin(time * 1.1) * 0.08;
      floaters.forEach(({ mesh, y, i }) => {
        mesh.rotation.set(time * 0.5 + i, time * 0.4, 0);
        mesh.position.y = y + Math.sin(time * 0.9 + i * 2) * 0.14;
      });
      // Reduced motion draws a single frame: show it in its settled state
      update?.(dt === 0 && time === 0 ? 2 : time);
      renderer.render(scene, camera);
    };
    return runScene({ host, renderer, camera, draw, disposables });
  }, [kind]);

  return <div ref={hostRef} className="w-full h-full animate-fade-in" />;
};

export default ObjectScene;
