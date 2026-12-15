'use client';

import { useEffect, useRef, useState } from 'react';

/*
  First-visit intro. A moss sheet with a lime ink drop that swells as the page
  loads and a big counter that only reaches 100 once the things the hero needs
  are really there (web font, cut-out portrait, window load). Then the counter
  slides away and the sheet lifts off with a liquid edge, uncovering the hero,
  whose own intro starts at that moment.

  - Shown once per tab session; skipped for reduced motion and without JS
    (the <head> script adds html.loading only in those conditions, so the sheet
    is in the server HTML and covers the page before React runs).
  - Never blocks for long: a minimum of ~2.3 s so it reads as intentional, a
    hard stop at 5 s, and a fail-safe in the head script at 7 s.
  - React StrictMode (dev) runs the effect twice: cleanup only cancels timers, it
    must not lift the sheet, or the second run finds nothing to do.
  - Other code waits for the "preloader:done" event (Lenis, the hero ink).
*/

const MIN_MS = 2300;   // long enough to read as an intro, short enough not to annoy
const HOLD_MS = 280;   // rest on 100 for a beat before the sheet lifts
const MAX_MS = 5000;

function whenLoaded() {
  return new Promise<void>((res) => (document.readyState === 'complete' ? res() : window.addEventListener('load', () => res(), { once: true })));
}
function whenImage(sel: string) {
  const img = document.querySelector<HTMLImageElement>(sel);
  if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
  return new Promise<void>((res) => {
    img.addEventListener('load', () => res(), { once: true });
    img.addEventListener('error', () => res(), { once: true });
  });
}

export default function Preloader({ t }: { t: { loading: string; role: string; place: string } }) {
  const [state, setState] = useState<'run' | 'out' | 'gone'>('run');
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drop = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains('loading')) { setState('gone'); return; }

    let done = 0;
    const tasks = [document.fonts.ready.then(() => undefined), whenImage('.pbox img'), whenLoaded()];
    tasks.forEach((p) => p.then(() => { done += 1; }));

    const t0 = performance.now();
    let shown = 0, raf = 0;
    const tick = (now: number) => {
      const el = now - t0;
      const real = done / tasks.length;
      const ready = real === 1 || el > MAX_MS;
      // time sets the pace, real progress sets the ceiling: never 100 before it's true
      const x = Math.min(el / MIN_MS, 1);
      const pace = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;   // ease in-out, so every number is seen
      const ceiling = ready ? 100 : 12 + real * 76;
      shown += (Math.min(pace * 100, ceiling) - shown) * 0.2;
      const v = Math.min(100, Math.round(shown));
      if (num.current) num.current.dataset.v = String(v).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (drop.current) drop.current.style.transform = `scale(${0.35 + (shown / 100) * 0.75})`;
      if (ready && v >= 100 && el >= MIN_MS) { t0hold = window.setTimeout(finish, HOLD_MS); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    let t1 = 0, t2 = 0, t0hold = 0;
    function finish() {
      setState('out');
      try { sessionStorage.setItem('pf-intro', '1'); } catch { /* private mode */ }
      // uncover the hero while the sheet is lifting, so its intro overlaps the exit
      t1 = window.setTimeout(() => {
        html.classList.remove('loading');
        window.dispatchEvent(new Event('preloader:done'));
      }, 450);
      t2 = window.setTimeout(() => setState('gone'), 1400);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t0hold); clearTimeout(t1); clearTimeout(t2);
    };
  }, []);

  if (state === 'gone') return null;
  return (
    // All visible text is CSS generated content (attr()), not DOM text: link-preview bots,
    // fetch-to-markdown tools and screen readers would otherwise read "000Loading" at the top.
    <div className="preloader" data-state={state} aria-hidden="true">
      <div className="pl-top">
        <span className="pl-name" data-text="Nguyễn Công Hậu" />
        <span className="pl-meta" data-text={`${t.role}\n${t.place}`} />
      </div>
      <span className="pl-drop-wrap"><span ref={drop} className="pl-drop" /></span>
      <div className="pl-bottom">
        <span className="pl-count"><span ref={num} data-v="000" /></span>
        <span className="pl-label" data-text={t.loading} />
      </div>
      <span className="pl-bar"><span ref={bar} /></span>
    </div>
  );
}
