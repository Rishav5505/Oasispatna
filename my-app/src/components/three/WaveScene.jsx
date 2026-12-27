import React, { useEffect, useRef } from 'react';
import { BufferAttribute, BufferGeometry, Color, PerspectiveCamera, Points, Scene, ShaderMaterial } from 'three';
import { createRenderer, runScene } from './runScene';

const COLS = 110;
const ROWS = 44;
const GAP = 0.32;

const VERTEX = `
  uniform float uTime;
  uniform float uSize;
  varying float vHeight;
  varying float vFade;
  void main() {
    vec3 p = position;
    float h = sin(p.x * 0.55 + uTime * 0.9) * 0.45 + sin(p.z * 0.8 + uTime * 0.7) * 0.35 + sin((p.x + p.z) * 0.35 - uTime * 0.5) * 0.4;
    p.y += h;
    vHeight = clamp(h * 0.5 + 0.5, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFade = smoothstep(17.0, 5.0, -mv.z);
    gl_PointSize = uSize * (0.7 + vHeight) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;

const FRAGMENT = `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  varying float vHeight;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.15, d) * vFade * (0.35 + vHeight * 0.65);
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(uLow, uHigh, vHeight), a);
  }`;

// A rolling sea of brand-coloured dots. The waves are computed on the graphics chip, so it stays light.
const WaveScene = () => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const renderer = createRenderer(host);
    if (!renderer) return undefined;

    const positions = new Float32Array(COLS * ROWS * 3);
    for (let i = 0; i < COLS * ROWS; i += 1) {
      positions[i * 3] = ((i % COLS) - COLS / 2) * GAP;
      positions[i * 3 + 2] = (Math.floor(i / COLS) - ROWS / 2) * GAP;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 42 * renderer.getPixelRatio() },
        uLow: { value: new Color(0xe15814).convertLinearToSRGB() },
        uHigh: { value: new Color(0xfbad78).convertLinearToSRGB() },
      },
    });

    const scene = new Scene();
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    const camera = new PerspectiveCamera(50, 1, 0.1, 40);
    camera.position.set(0, 3, 8.5);
    camera.lookAt(0, 0.4, 0);

    const draw = (dt, pointer) => {
      material.uniforms.uTime.value += dt;
      camera.position.x += (pointer.x * 1.4 - camera.position.x) * 0.04;
      camera.position.y += (3 - pointer.y * 0.5 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.4, 0);
      renderer.render(scene, camera);
    };
    return runScene({ host, renderer, camera, draw, disposables: [geometry, material] });
  }, []);

  return <div ref={hostRef} className="w-full h-full animate-fade-in" />;
};

export default WaveScene;
