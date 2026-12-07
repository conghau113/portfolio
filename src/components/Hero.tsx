'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform } from 'motion/react';
import { useLenis } from './SmoothScroll';

const LiquidInk = dynamic(() => import('./LiquidInk'), { ssr: false });

export type HeroText = {
  status: string; first: string; last: string; role: string; stack: string; intro: string;
  ctaWork: string; ctaContact: string; hint: string; photoAlt: string;
};

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 4.5V13H4.5" stroke="currentColor" strokeWidth="1.8" /></svg>
);

export default function Hero({ t }: { t: HeroText }) {
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ink, setInk] = useState(false);
  const lenis = useLenis();

  // the WebGL ink is extra: load it once the page is idle, so it never competes with the first paint
  useEffect(() => {
    const go = () => setInk(true);
    const ric = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 600));
    const id = ric(go, { timeout: 1800 });
    return () => (window.cancelIdleCallback ?? clearTimeout)(id as number);
  }, []);

  // parallax: the name drifts up and the photo sinks a little as the hero scrolls away
  const { scrollY } = useScroll();
  const nameY = useTransform(scrollY, (v) => Math.min(v, 1200) * -0.16);
  const mediaY = useTransform(scrollY, (v) => Math.min(v, 1200) * 0.1);

  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el || !lenis) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: -72, duration: 1.4 });
  };

  return (
    <section id="top" ref={section} className="hero" aria-labelledby="hero-name">
      <div className="hero-in wrap">
        <p className="status" style={{ ['--i' as string]: 0 }}>
          <i aria-hidden="true" />
          {t.status}
        </p>

        <motion.h1 id="hero-name" className="hero-name display" style={{ y: nameY }}>
          <span className="ln"><span style={{ ['--i' as string]: 1 }}>{t.first}</span></span>
          <span className="ln"><span style={{ ['--i' as string]: 2 }}>{t.last}</span></span>
        </motion.h1>

        <div className="hero-copy">
          <p className="role" style={{ ['--i' as string]: 4 }}>
            <strong>{t.role}</strong>
            <span>{t.stack}</span>
          </p>
          <p className="intro" style={{ ['--i' as string]: 5 }}>{t.intro}</p>
          <div className="ctas" style={{ ['--i' as string]: 6 }}>
            <a className="btn btn-dark" href="#work" onClick={jump('work')}>{t.ctaWork}<Arrow /></a>
            <a className="btn btn-line" href="#contact" onClick={jump('contact')}>{t.ctaContact}</a>
          </div>
        </div>
      </div>

      <motion.div className="hero-media" style={{ y: mediaY }}>
        <div ref={box} className="pbox">
          <Image
            src="/portrait-cut.webp"
            alt={t.photoAlt}
            fill
            priority
            sizes="(max-width: 760px) 80vw, 46vw"
          />
        </div>
        {ink && <LiquidInk box={box} src="/portrait-cut-sm.webp" />}
        <span className="hint" aria-hidden="true"><i />{t.hint}</span>
      </motion.div>
    </section>
  );
}
