/** The one easing used across the site (after landonorris.com): fast start, long soft landing. */
export const EASE = [0.65, 0.05, 0, 1] as const;
export const DUR = 0.9;

/** Spread on a motion element to fade it up once when it scrolls into view. */
export const reveal = (delay = 0, y = 32) => ({
  'data-reveal': '',
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -12% 0px' },
  transition: { duration: DUR, ease: EASE, delay },
});
