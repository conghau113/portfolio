'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { gsap, ScrollTrigger, wipeLines, countUp, NO_REDUCE } from '@/lib/anim';
import { scramble } from '@/lib/interactions';
import { motion } from '@/lib/motion';
import { zone } from '@/lib/zone';
import Lines from './Lines';
import type { ProofItem, Stat, Step } from '@/lib/types';

if (typeof window !== 'undefined') gsap.registerPlugin(MotionPathPlugin);

/* ---------------- marquee: speeds up and reverses with scroll velocity ---------------- */
export function Marquee({ items }: { items: string[] }) {
  const row = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      const loop = gsap.to(row.current, { xPercent: -50, repeat: -1, ease: 'none', duration: 32 });
      let dir = 1;
      const tick = () => {
        if (Math.abs(motion.v) > 0.6) dir = motion.v > 0 ? 1 : -1;
        loop.timeScale(dir * (1 + Math.min(Math.abs(motion.v) * 0.2, 8)));
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    });
  });
  return (
    <div className="marq">
      <p className="sr-only">{items.join(', ')}</p>
      <div ref={row} className="marq-row" aria-hidden="true">
        {[...items, ...items].map((s, i) => <span key={i}>{s}</span>)}
      </div>
    </div>
  );
}

/* ---------------- about ---------------- */
export function About({ t }: { t: { label: string; text: string; stats: Stat[] } }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      gsap.fromTo('.w', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: '.sum', start: 'top 80%', end: 'bottom 45%', scrub: true } });
      gsap.utils.toArray<HTMLElement>('[data-n]').forEach((el) => countUp(el));
      gsap.from('.stats > div', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.stats', start: 'top 90%', once: true } });
    });
  }, { scope });
  return (
    <section ref={scope} id="about" className="band about" {...zone('#1b2bd6', '#efeae0')}>
      <div className="wrap">
        <p className="label">{t.label}</p>
        <p className="sum">{t.text.split(' ').map((w, i) => <span key={i} className="w">{w} </span>)}</p>
        <div className="stats">
          {t.stats.map((s, i) => (
            <div key={i}>
              <b data-n={s.n} data-prefix={s.prefix} data-suffix={s.suffix}>{(s.prefix ?? '') + s.n.toLocaleString('en-US') + (s.suffix ?? '')}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- proof: a ledger of measured numbers ---------------- */
export function Proof({ t }: { t: { title: string[]; note: string; srcLabel: string; items: (ProofItem & { src: string })[] } }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const root = scope.current!;
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      wipeLines(root.querySelector('.h2')!);
      gsap.utils.toArray<HTMLElement>('.cell', root).forEach((c, i) => {
        gsap.from(c, {
          y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', delay: (i % 3) * 0.08,
          scrollTrigger: { trigger: c, start: 'top 90%', once: true, onEnter: () => scramble(c.querySelector<HTMLElement>('.num')!, 0.8) },
        });
      });
    });
  }, { scope });
  return (
    <section ref={scope} id="proof" className="band proof" {...zone('#0d1440', '#efeae0')}>
      <div className="wrap">
        <div className="proof-head">
          <h2 className="h2" data-mb><Lines lines={t.title} serifFrom={1} /></h2>
          <p>{t.note}</p>
        </div>
        <ol className="ledger">
          {t.items.map((it, i) => (
            <li key={i} className="cell" tabIndex={0}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <b data-mb><span className="num">{it.n}</span>{it.s && <small>{it.s}</small>}</b>
              <span className="cap">{it.c}</span>
              <p>{it.p}</p>
              <span className="src"><em>{t.srcLabel}</em>{it.src}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- architecture: draws itself while one invoice travels ---------------- */
const N: Record<string, [number, number, number, number, string, string, number, boolean?]> = {
  B: [30, 245, 160, 70, 'Browser', 'vi / en', 1],
  X: [250, 245, 170, 70, 'Next.js', 'BFF + UI', 1],
  A: [480, 245, 190, 70, 'NestJS API', 'auth · tenancy · RBAC', 1, true],
  K: [365, 62, 170, 64, 'Keycloak', 'OIDC · organizations', 1],
  R: [760, 245, 210, 70, 'Redis', 'BullMQ · cache · limits', 2],
  W: [760, 395, 210, 70, 'Worker', 'idempotent · retries', 3],
  F: [480, 430, 190, 70, 'FastAPI AI', 'extract · embed · answer', 3],
  L: [250, 430, 170, 70, 'LLM provider', 'schema-constrained', 3],
  P: [760, 95, 210, 70, 'PostgreSQL', 'pgvector · RLS', 4],
};
const E: [string, number, boolean?][] = [
  ['M190 280 H250', 1], ['M420 280 H480', 1], ['M335 245 C335 190 400 160 420 126', 1], ['M575 245 C575 190 510 160 490 126', 1],
  ['M670 280 H760', 2], ['M865 315 V395', 3], ['M760 430 C715 430 715 465 670 465', 3], ['M480 465 H420', 3],
  ['M670 265 C715 265 715 130 760 130', 4], ['M110 315 C110 395 575 395 575 315', 5, true],
];
/** which edges the invoice rides along at each step */
const ROUTE: number[][] = [[0, 1], [4], [5, 6, 7], [8], [9]];

export function Architecture({ t }: { t: { label: string; title: string[]; aria: string; live: string; steps: Step[] } }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const root = scope.current!;
    const eds = gsap.utils.toArray<SVGPathElement>('.ed', root);
    const nds = gsap.utils.toArray<SVGGElement>('.nd', root);
    const wsl = root.querySelector('.wsl');
    const packet = root.querySelector<SVGGElement>('.packet')!;
    const lis = gsap.utils.toArray<HTMLElement>('.steps li', root);
    const stepOn = (p: number) => { const i = Math.min(lis.length - 1, Math.floor(p * 5.05)); lis.forEach((li, k) => { li.classList.toggle('on', k <= i); li.classList.toggle('now', k === i); }); };

    const build = (st: ScrollTrigger.Vars) => {
      eds.forEach((e) => { const L = e.getTotalLength(); e.style.strokeDasharray = `${L}`; e.style.strokeDashoffset = `${L}`; });
      gsap.set(nds, { opacity: 0, scale: 0.85, transformOrigin: '50% 50%' });
      gsap.set([wsl, packet], { opacity: 0 });
      const tl = gsap.timeline({ scrollTrigger: { ...st, onUpdate: (s) => stepOn(s.progress) } });
      for (let s = 1; s <= 5; s++) {
        const at = (s - 1) * 1.6;
        tl.addLabel(`s${s}`, at);
        const n = nds.filter((x) => x.dataset.s === `${s}`);
        const e = eds.filter((x) => x.dataset.s === `${s}`);
        if (n.length) tl.to(n, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.1, ease: 'back.out(2)' }, at);
        if (e.length) tl.to(e, { strokeDashoffset: 0, duration: 0.6, stagger: 0.12, ease: 'none' }, at + 0.25);
        // the invoice rides the route of this step
        let t0 = at + 0.55;
        ROUTE[s - 1].forEach((ei) => {
          tl.set(packet, { opacity: 1 }, t0)
            .to(packet, { motionPath: { path: eds[ei], align: eds[ei], alignOrigin: [0.5, 0.5] }, duration: 0.35, ease: 'none' }, t0);
          t0 += 0.35;
        });
        tl.to(packet, { opacity: 0, duration: 0.15 }, t0);
      }
      tl.to(wsl, { opacity: 1, duration: 0.3 }, 's5+=0.6');
      return () => { eds.forEach((e) => { e.style.strokeDasharray = ''; e.style.strokeDashoffset = ''; }); lis.forEach((li) => li.classList.add('on')); };
    };

    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => { wipeLines(root.querySelector('.h2')!); });
    mm.add(`${NO_REDUCE} and (min-width: 900px) and (min-height: 620px)`, () => build({ trigger: root, start: 'top top', end: '+=220%', pin: true, scrub: 0.6 }));
    mm.add(`${NO_REDUCE} and ((max-width: 899px) or (max-height: 619px))`, () => build({ trigger: root.querySelector('.dia'), start: 'top 85%', end: 'bottom 25%', scrub: 0.6 }));
  }, { scope });

  return (
    <section ref={scope} id="arch" className="arch" {...zone('#efeae0', '#0d1440')}>
      <div className="wrap">
        <div className="arch-copy">
          <p className="label">{t.label}</p>
          <h2 className="h2" data-mb><Lines lines={t.title} serifFrom={1} /></h2>
          <ol className="steps">
            {t.steps.map((s, i) => <li key={i} className={i === 0 ? 'on now' : ''}><span className="n">{String(i + 1).padStart(2, '0')}</span><b>{s.h}</b><span className="p">{s.p}</span></li>)}
          </ol>
        </div>
        <div className="dia-scroll">
          <div className="dia">
            <svg viewBox="0 0 1000 520" role="img" aria-label={t.aria}>
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#0d1440" strokeOpacity=".07" /></pattern>
              </defs>
              <rect width="1000" height="520" fill="url(#grid)" />
              {E.map(([d, s, ws], i) => <path key={i} className={`ed${ws ? ' ws' : ''}`} data-s={s} d={d} />)}
              <text className="wsl" x="342" y="388" fontSize="13" fontWeight="700" fill="#ff4a2b">{t.live}</text>
              {Object.entries(N).map(([k, [x, y, w, h, title, sub, s, dark]]) => (
                <g key={k} className={`nd${dark ? ' k' : ''}`} data-s={s} transform={`translate(${x} ${y})`}>
                  <rect width={w} height={h} rx="12" />
                  <text x="16" y={h / 2 - 3}>{title}</text>
                  <text className="s" x="16" y={h / 2 + 17}>{sub}</text>
                </g>
              ))}
              <g className="packet">
                <rect x="-13" y="-16" width="26" height="32" rx="3" fill="#ff4a2b" />
                <path d="M-7 -8H7M-7 -2H5M-7 4H7M-7 10H2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- AI workflow: two rows cross behind a card ---------------- */
export function AiWorkflow({ t }: { t: { rowA: string; rowB: string; title: string; items: string[] } }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const root = scope.current!;
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      const st = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true };
      gsap.fromTo('.row.a', { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.row.b', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: { ...st } });
      gsap.from('.wcard', { y: 80, rotate: -3, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 60%', once: true } });
      const ticks = gsap.utils.toArray<SVGPathElement>('.wcard path', root);
      ticks.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`; });
      gsap.to(ticks, { strokeDashoffset: 0, duration: 0.5, stagger: 0.16, ease: 'power2.out', delay: 0.5, scrollTrigger: { trigger: root, start: 'top 60%', once: true } });
    });
  }, { scope });
  return (
    <section ref={scope} id="ai" className="stm" aria-labelledby="ai-h" {...zone('#1b2bd6', '#efeae0')}>
      <div className="rows" aria-hidden="true">
        <div className="row a">{Array.from({ length: 4 }, (_, i) => <span key={i}>{t.rowA}</span>)}</div>
        <div className="row b">{Array.from({ length: 4 }, (_, i) => <span key={i}>{t.rowB}</span>)}</div>
      </div>
      <div className="wcard">
        <h3 id="ai-h">{t.title}</h3>
        <ul>
          {t.items.map((x, i) => (
            <li key={i}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5 L7.5 14 L15 4" /></svg><span>{x}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
