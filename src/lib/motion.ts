import type Lenis from 'lenis';

/** Shared, mutable motion state: one ticker writes it, everything else reads it. */
export const motion = {
  lenis: null as Lenis | null,
  /** smoothed scroll velocity in px per frame (signed) */
  v: 0,
  blur: true,
};

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
