import { WebGLRenderer } from 'three';
import { prefersReducedMotion } from '../ui/motionUtils';

export const createRenderer = (host, options) => {
  try {
    const renderer = new WebGLRenderer({ alpha: true, powerPreference: 'low-power', ...options });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null; // no WebGL: the page simply has no 3D object
  }
};

// Sizes and animates a scene. Runs only while on screen, in a visible tab, and when the visitor allows motion.
// `draw(dt, pointer)` updates and renders one frame. Returns the cleanup function.
export const runScene = ({ host, renderer, camera, draw, disposables }) => {
  const pointer = { x: 0, y: 0 };
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let last = 0;
  const frame = () => {
    const now = performance.now();
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    draw(dt, pointer);
  };

  const ro = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(0, pointer);
  });
  ro.observe(host);

  const still = prefersReducedMotion();
  let onScreen = false;
  const sync = () => {
    last = 0;
    renderer.setAnimationLoop(onScreen && !document.hidden && !still ? frame : null);
  };
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
  io.observe(host);
  document.addEventListener('visibilitychange', sync);

  return () => {
    renderer.setAnimationLoop(null);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', sync);
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
};
