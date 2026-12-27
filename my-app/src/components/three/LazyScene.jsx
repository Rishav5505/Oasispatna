import React, { Suspense, useEffect, useState } from 'react';

// A failed download of the 3D code must never break the page around it
class Quiet extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

// Decorative 3D canvas. Waits until the page is idle before fetching three.js; skipped when the visitor saves data.
const LazyScene = ({ children, className = '' }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => setReady(true), { timeout: 2500 });
    return () => cancel(id);
  }, []);
  return (
    <div className={`pointer-events-none ${className}`} aria-hidden="true">
      {ready && <Quiet><Suspense fallback={null}>{children}</Suspense></Quiet>}
    </div>
  );
};

export default LazyScene;
