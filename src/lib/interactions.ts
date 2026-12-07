import { gsap } from './anim';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';
const LOWER = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=/<>';

const randomLike = (c: string) => {
  if (c === ' ' || c === '·' || c === '–') return c;
  const set = c === c.toUpperCase() && c !== c.toLowerCase() ? UPPER : LOWER;
  return set[(Math.random() * set.length) | 0];
};

/**
 * "Decode" hover: letters scramble and resolve left to right.
 * Short (0.35 s by default) so it never delays reading.
 */
export function scramble(el: HTMLElement, duration = 0.35) {
  if (el.dataset.scrambling) return;
  const original = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = original;
  el.dataset.scrambling = '1';
  const chars = Array.from(original);
  const o = { p: 0 };
  gsap.to(o, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate: () => {
      const reveal = Math.floor(o.p * chars.length * 1.15);
      el.textContent = chars.map((c, i) => (i < reveal ? c : randomLike(c))).join('');
    },
    onComplete: () => {
      el.textContent = original;
      delete el.dataset.scrambling;
    },
  });
}

/** Pull an element toward the pointer while it hovers, spring back on leave. */
export function magnetic(el: HTMLElement, strength = 0.32) {
  const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - (r.left + r.width / 2)) * strength);
    yTo((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: true });
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', leave);
  return () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', leave);
    gsap.set(el, { x: 0, y: 0 });
  };
}

/** Letters for the name intro: same case as the target letter. */
export const randomGlyph = randomLike;
