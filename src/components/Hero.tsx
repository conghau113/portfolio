'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useGSAP } from '@gsap/react';
import { gsap, NO_REDUCE } from '@/lib/anim';
import { randomGlyph } from '@/lib/interactions';
import { zone } from '@/lib/zone';
import type { LensField } from './ExtractionLens';

const ExtractionLens = dynamic(() => import('./ExtractionLens'), { ssr: false });

export type HeroText = {
  eyebrow: string; first: string; last: string; tagline: string; pitch: string; status: string;
  ctaWork: string; ctaContact: string; hint: string; photoAlt: string; scanIdle: string;
  fields: LensField[]; facts: { k: string; v: string }[];
};

const chars = (s: string) => Array.from(s).map((c, i) => (c === ' ' ? ' ' : <span key={i} className="ch">{c}</span>));

export default function Hero({ t }: { t: HeroText }) {
  const host = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState(false);
  const [live, setLive] = useState(false);
  const onReady = useCallback(() => setLive(true), []);

  // start WebGL once the page is idle: the photo stays the fast first paint (LCP)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setLens(true), { timeout: 1200 });
    else { const id = setTimeout(() => setLens(true), 600); return () => clearTimeout(id); }
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      const root = document.documentElement;
      clearTimeout((window as Window & { __pf?: number }).__pf);
      const tl = gsap.timeline({ onStart: () => root.classList.add('ready') });

      // name "decodes": each letter flickers through random glyphs, then settles
      const letters = gsap.utils.toArray<HTMLElement>('.ch');
      letters.forEach((c) => { c.dataset.final = c.textContent ?? ''; c.style.width = `${c.getBoundingClientRect().width}px`; c.style.opacity = '0'; });
      letters.forEach((c, i) => {
        const at = 0.15 + i * 0.045;
        const fin = c.dataset.final!;
        tl.call(() => { c.style.opacity = '1'; c.textContent = randomGlyph(fin); }, [], at);
        for (let k = 1; k < 5; k++) tl.call(() => { c.textContent = randomGlyph(fin); }, [], at + k * 0.055);
        tl.call(() => { c.textContent = fin; c.style.width = ''; }, [], at + 0.3);
      });
      tl.fromTo('[data-intro]', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.07 }, 0.35)
        .fromTo('.pbox', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out', transformOrigin: '50% 100%' }, 0);

      const st = { trigger: host.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero-copy', { yPercent: -12, opacity: 0.1, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-media', { yPercent: 8, scale: 0.94, transformOrigin: '70% 100%', ease: 'none', scrollTrigger: { ...st } });
      return () => letters.forEach((c) => { c.textContent = c.dataset.final ?? c.textContent; c.style.width = ''; c.style.opacity = ''; });
    });
    mm.add('(prefers-reduced-motion: reduce)', () => { document.documentElement.classList.add('ready'); });
  }, { scope: host });

  return (
    <header ref={host} id="top" className="hero" {...zone('#000000', '#efeae0')}>
      <div ref={wrap} className={`hero-media${live ? ' live' : ''}`}>
        <div ref={box} className="pbox">
          <Image src="/portrait.jpg" alt={t.photoAlt} fill priority sizes="(max-width: 760px) 80vw, 46vw" />
        </div>
        {lens && <ExtractionLens boxRef={box} wrapRef={wrap} hostRef={host} src="/portrait.jpg" fields={t.fields} idleLabel={t.scanIdle} onReady={onReady} />}
      </div>

      <div className="hero-copy">
        <p className="status" data-intro><i aria-hidden="true" />{t.status}<span className="sep" aria-hidden="true">/</span><span className="eb">{t.eyebrow}</span></p>
        <h1 className="name" aria-label={`${t.first} ${t.last}`}>
          <span className="ln" aria-hidden="true">{chars(t.first)}</span>
          <span className="ln" aria-hidden="true">{chars(t.last)}</span>
        </h1>
        <p className="tagline serif" data-intro>{t.tagline}</p>
        <p className="pitch" data-intro>{t.pitch}</p>
        <div className="ctas" data-intro>
          <a className="btn primary" href="#work" data-magnetic="0.25" data-scramble><span data-scramble-target>{t.ctaWork}</span><span aria-hidden="true">↘</span></a>
          <a className="btn ghost" href="#contact" data-magnetic="0.25" data-scramble><span data-scramble-target>{t.ctaContact}</span></a>
        </div>
        <dl className="facts" data-intro>
          {t.facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
        </dl>
      </div>

      <p className="hint" data-intro>
        <svg width="16" height="22" viewBox="0 0 16 22" aria-hidden="true"><rect x="1" y="1" width="14" height="20" rx="7" fill="none" stroke="currentColor" /><line x1="8" y1="5" x2="8" y2="9" stroke="currentColor" /></svg>
        {t.hint}
      </p>
    </header>
  );
}
