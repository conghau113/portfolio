'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/anim';
import { motion } from '@/lib/motion';
import { magnetic, scramble } from '@/lib/interactions';

/**
 * One ticker drives everything: Lenis smooth scroll, the smoothed scroll velocity,
 * a light directional blur on [data-mb] headings and the page colour flow.
 * Also wires the shared hover behaviours: [data-scramble] text and [data-magnetic] buttons.
 */
export default function MotionProvider() {
  useEffect(() => {
    const root = document.documentElement;
    const cleanups: (() => void)[] = [];
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // active section in the nav (works with or without motion)
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav a[href^="#"]')];
    const sections = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute('href')!)).filter(Boolean) as HTMLElement[];
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${en.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIO.observe(s));
    cleanups.push(() => navIO.disconnect());

    if (reduce) {
      root.classList.add('ready');
      return () => cleanups.forEach((c) => c());
    }
    root.classList.add('flow');

    // hover behaviours (fine pointers only)
    if (finePointer) {
      const onOver = (e: MouseEvent) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-scramble]');
        if (!el || el.contains(e.relatedTarget as Node)) return;
        const t = el.matches('[data-scramble-target]') ? el : el.querySelector<HTMLElement>('[data-scramble-target]') ?? el;
        scramble(t);
      };
      document.addEventListener('mouseover', onOver);
      cleanups.push(() => document.removeEventListener('mouseover', onOver));
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => cleanups.push(magnetic(el, Number(el.dataset.magnetic) || 0.32)));
    }

    const lenis = new Lenis({ lerp: 0.09 });
    motion.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const blur = document.getElementById('mbYb');
    const applied = new Set<HTMLElement>();
    const clearBlur = () => {
      applied.forEach((el) => { el.style.filter = ''; });
      applied.clear();
    };
    let current: HTMLElement | null = null;

    const tick = () => {
      motion.v += (lenis.velocity - motion.v) * 0.3;
      const speed = Math.abs(motion.v);
      // light touch: only big headings and numbers blur, capped at 6px
      const amount = motion.blur ? Math.min(Math.max(speed - 6, 0) * 0.22, 6) : 0;
      if (amount < 0.4) {
        if (applied.size) clearBlur();
      } else {
        blur?.setAttribute('stdDeviation', `0 ${amount.toFixed(2)}`);
        document.querySelectorAll<HTMLElement>('[data-mb]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -40 || r.top > window.innerHeight + 40) return;
          el.style.filter = 'url(#mbY)';
          applied.add(el);
        });
      }
      // page colour follows whichever zone crosses the middle of the viewport
      const line = window.innerHeight * 0.5;
      for (const z of document.querySelectorAll<HTMLElement>('[data-bg]')) {
        const r = z.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          if (z !== current) {
            current = z;
            gsap.to(document.body, { backgroundColor: z.dataset.bg, color: z.dataset.fg, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          }
          break;
        }
      }
    };
    gsap.ticker.add(tick);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href')!;
      const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.4 });
      history.replaceState(null, '', id);
    };
    document.addEventListener('click', onClick);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      cleanups.forEach((c) => c());
      gsap.ticker.remove(raf);
      gsap.ticker.remove(tick);
      document.removeEventListener('click', onClick);
      window.removeEventListener('load', refresh);
      clearBlur();
      lenis.destroy();
      motion.lenis = null;
      root.classList.remove('flow');
    };
  }, []);

  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="mbY" x="-5%" y="-25%" width="110%" height="150%">
        <feGaussianBlur id="mbYb" stdDeviation="0 0" />
      </filter>
    </svg>
  );
}
