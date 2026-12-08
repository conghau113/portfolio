'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import { EASE, reveal } from '@/lib/ease';

export type WorkItem = {
  id: string; title: string; field: string; role: string; years: string;
  lede: string; bullets: string[]; stack: string[]; art: string;
  repo?: string; live?: string; featured?: boolean;
};
export type WorkText = {
  label: string; title: string; summary: string;
  cols: { project: string; field: string; role: string; year: string };
  open: string; close: string; did: string; stack: string; repo: string; live: string; badge: string;
};

export default function WorkIndex({ t, items }: { t: WorkText; items: WorkItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [fine, setFine] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    setMounted(true);
    setFine(matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  // floating preview that trails the cursor (desktop only)
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 28, mass: 0.6 });
  const vx = useVelocity(x);
  const rotate = useTransform(vx, [-1600, 1600], [-9, 9], { clamp: true });
  const onMove = (e: React.PointerEvent) => { mx.set(e.clientX); my.set(e.clientY); };
  // the card belongs to the row header only: leaving a header (into an open row's details, say) hides it.
  // pointerenter also fires when the page scrolls a row under a still cursor; take the position from it,
  // and when the card is not showing yet, put it there at once instead of springing in from the last spot
  const onEnter = (id: string) => (e: React.PointerEvent) => {
    mx.set(e.clientX); my.set(e.clientY);
    if (!hover) { x.jump(e.clientX); y.jump(e.clientY); }
    setHover(id);
  };
  const shown = fine && hover && hover !== open ? items.find((i) => i.id === hover) : undefined;

  return (
    <section id="work" className="work sheet" aria-labelledby="work-title">
      <div className="wrap">
        <header className="work-head">
          <motion.p className="label" {...reveal()}>{t.label}</motion.p>
          <motion.h2 id="work-title" className="display h2" {...reveal(0.05)}>{t.title}</motion.h2>
          <motion.p className="work-sum" {...reveal(0.1)}>{t.summary}</motion.p>
        </header>

        <div className="idx-cols" aria-hidden="true">
          <span>{t.cols.project}</span><span>{t.cols.field}</span><span>{t.cols.role}</span><span>{t.cols.year}</span>
        </div>

        <ol ref={list} className="idx" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          {items.map((p, i) => {
            const isOpen = open === p.id;
            return (
              <motion.li key={p.id} className="row" data-open={isOpen || undefined} {...reveal(i * 0.05, 24)}>
                <h3>
                  <button
                    type="button"
                    className="row-h"
                    aria-expanded={isOpen}
                    aria-controls={`p-${p.id}`}
                    onClick={() => setOpen(isOpen ? null : p.id)}
                    onPointerEnter={onEnter(p.id)}
                    onPointerLeave={() => setHover((h) => (h === p.id ? null : h))}
                  >
                    <span className="c-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="c-t">
                      {p.title}
                      {p.featured && <em className="badge">{t.badge}</em>}
                    </span>
                    <span className="c-f">{p.field}</span>
                    <span className="c-r">{p.role}</span>
                    <span className="c-y">{p.years}</span>
                    <span className="c-i" aria-hidden="true"><i /><i /></span>
                    <span className="sr-only">{isOpen ? t.close : t.open}</span>
                  </button>
                </h3>
                <motion.div
                  id={`p-${p.id}`}
                  className="row-b"
                  role="region"
                  aria-label={p.title}
                  initial={false}
                  animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ height: { duration: 0.7, ease: EASE }, opacity: { duration: isOpen ? 0.5 : 0.2, delay: isOpen ? 0.15 : 0 } }}
                  inert={mounted && !isOpen ? true : undefined}
                >
                  <div className="row-b-in">
                    <div className="row-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} />
                    <div className="row-text">
                      <p className="lede">{p.lede}</p>
                      <div className="row-cols">
                        <div>
                          <h4>{t.did}</h4>
                          <ul className="ticks">{p.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                        </div>
                        <div>
                          <h4>{t.stack}</h4>
                          <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                          {(p.repo || p.live) && (
                            <div className="row-links">
                              {p.repo && <a className="btn btn-lime" href={p.repo} target="_blank" rel="noreferrer">{t.repo} ↗</a>}
                              {p.live && <a className="btn btn-line" href={p.live} target="_blank" rel="noreferrer">{t.live} ↗</a>}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {fine && (
        <motion.div className="peek" style={{ x, y, rotate }} aria-hidden="true">
          <AnimatePresence mode="popLayout">
            {shown && (
              <motion.div
                key={shown.id}
                className="peek-card"
                initial={{ opacity: 0, scale: 0.6, clipPath: 'inset(50% 50% 50% 50% round 20px)' }}
                animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.25 } }}
                transition={{ duration: 0.55, ease: EASE }}
                dangerouslySetInnerHTML={{ __html: shown.art }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
