import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

/** Lando-style line wipe: a colour block slides in, the line appears, the block slides out. */
export function wipeLines(el: Element, trigger: Element = el) {
  const lines = el.querySelectorAll<HTMLElement>('.l');
  const tl = gsap.timeline({ scrollTrigger: { trigger, start: 'top 86%', once: true } });
  lines.forEach((l, i) => {
    const lt = l.querySelector('.lt');
    const wb = l.querySelector('.wb');
    if (!lt || !wb) return;
    gsap.set(lt, { opacity: 0 });
    tl.fromTo(wb, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.42, ease: 'power3.in' }, i * 0.12)
      .set(lt, { opacity: 1 })
      .set(wb, { transformOrigin: '100% 50%' })
      .to(wb, { scaleX: 0, duration: 0.5, ease: 'power3.out' });
  });
  return tl;
}

/** Count a number up once it scrolls into view. */
export function countUp(el: HTMLElement) {
  const n = Number(el.dataset.n ?? 0);
  const pre = el.dataset.prefix ?? '';
  const suf = el.dataset.suffix ?? '';
  const o = { v: 0 };
  el.textContent = pre + '0' + suf;
  return gsap.to(o, {
    v: n, duration: 1.6, ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    onUpdate: () => { el.textContent = pre + Math.round(o.v).toLocaleString('en-US') + suf; },
  });
}

export const NO_REDUCE = '(prefers-reduced-motion: no-preference)';
export { gsap, ScrollTrigger };
