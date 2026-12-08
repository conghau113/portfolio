'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { cancelFrame, frame } from 'motion';
import { MotionConfig } from 'motion/react';

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/**
 * Smooth scrolling with Lenis, driven by Motion's frame loop so scroll and
 * animation share one requestAnimationFrame. Off for reduced motion and touch
 * (native momentum scrolling already feels right there).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('js');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = matchMedia('(hover: none)').matches;
    if (reduce || touch) return;

    const l = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -72 } });
    const tick = ({ timestamp }: { timestamp: number }) => l.raf(timestamp);
    frame.update(tick, true);
    setLenis(l);
    // hold the page still while the first-visit preloader covers it
    const html = document.documentElement;
    const release = () => l.start();
    if (html.classList.contains('loading')) { l.stop(); window.addEventListener('preloader:done', release, { once: true }); }
    return () => {
      window.removeEventListener('preloader:done', release);
      cancelFrame(tick);
      l.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}
