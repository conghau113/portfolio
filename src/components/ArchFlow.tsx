'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';

/*
  Invoice Intelligence Platform, drawn from the repo's ARCHITECTURE.md (C4 containers and
  "Key flows" 6.1 / 6.2). Two flows play as a sequence of steps: a lime packet travels the
  edges of the current step, the nodes it touches light up, the caption says what happens.
  Node and edge geometry lives here; step captions come from messages (same count per flow).
*/

type NodeId = 'browser' | 'next' | 'kc' | 'api' | 'pg' | 'redis' | 'worker' | 'ai' | 'llm';
const NODES: Record<NodeId, { x: number; y: number; w: number; t: string; s: string }> = {
  browser: { x: 20, y: 218, w: 170, t: 'Browser', s: 'Next.js UI · vi / en' },
  next: { x: 250, y: 218, w: 170, t: 'Next.js', s: 'BFF · session · SSR' },
  kc: { x: 370, y: 40, w: 180, t: 'Keycloak', s: 'OIDC · organizations' },
  api: { x: 490, y: 218, w: 200, t: 'NestJS API', s: 'auth · tenancy · RBAC' },
  pg: { x: 770, y: 40, w: 190, t: 'PostgreSQL 17', s: 'RLS · pgvector' },
  redis: { x: 770, y: 218, w: 190, t: 'Redis', s: 'BullMQ · cache · limits' },
  worker: { x: 770, y: 396, w: 190, t: 'Worker', s: 'idempotent · retries' },
  ai: { x: 490, y: 396, w: 200, t: 'FastAPI AI', s: 'extract · embed · answer' },
  llm: { x: 250, y: 396, w: 170, t: 'LLM provider', s: 'Gemini · JSON Schema' },
};
const H = 64;

type EdgeId = 'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'e7' | 'e8' | 'e9' | 'e10' | 'e11' | 'e13' | 'e14';
const EDGES: Record<EdgeId, string> = {
  e1: 'M190 250 L250 250', // browser → next
  e2: 'M420 250 L490 250', // next → api
  e3: 'M335 218 C335 150 420 150 420 104', // next → keycloak
  e4: 'M590 218 C590 150 500 150 500 104', // api → keycloak
  e5: 'M690 236 C736 236 724 72 770 72', // api → postgres
  e7: 'M690 250 L770 250', // api → redis
  e8: 'M865 282 L865 396', // redis → worker
  e9: 'M770 428 L690 428', // worker → ai
  e10: 'M490 428 L420 428', // ai → llm
  e11: 'M960 428 C996 428 996 72 960 72', // worker → postgres
  e13: 'M556 282 C556 352 105 352 105 282', // api → browser (Socket.IO / SSE)
  e14: 'M590 282 L590 396', // api → ai
};

type Leg = [EdgeId, boolean?]; // [edge, reversed]
type Step = { legs: Leg[]; nodes: NodeId[] };
const FLOWS: Step[][] = [
  // 6.1 upload → extraction → review
  [
    { legs: [['e1']], nodes: ['browser', 'next'] },
    { legs: [['e2']], nodes: ['next', 'api'] },
    { legs: [['e4'], ['e4', true]], nodes: ['api', 'kc'] },
    { legs: [['e5']], nodes: ['api', 'pg'] },
    { legs: [['e7']], nodes: ['api', 'redis'] },
    { legs: [['e8']], nodes: ['redis', 'worker'] },
    { legs: [['e9']], nodes: ['worker', 'ai'] },
    { legs: [['e10'], ['e10', true]], nodes: ['ai', 'llm'] },
    { legs: [['e9', true], ['e11']], nodes: ['worker', 'pg'] },
    { legs: [['e8', true], ['e7', true], ['e13']], nodes: ['redis', 'api', 'browser'] },
  ],
  // 6.2 question → cited answer
  [
    { legs: [['e1'], ['e2']], nodes: ['browser', 'next', 'api'] },
    { legs: [['e14'], ['e10'], ['e10', true], ['e14', true]], nodes: ['api', 'ai', 'llm'] },
    { legs: [['e5'], ['e5', true]], nodes: ['api', 'pg'] },
    { legs: [['e14'], ['e10'], ['e10', true], ['e14', true]], nodes: ['api', 'ai', 'llm'] },
    { legs: [], nodes: ['api'] },
    { legs: [['e13']], nodes: ['api', 'browser'] },
  ],
];
export const FLOW_LENGTHS = FLOWS.map((f) => f.length);

export type ArchText = {
  flows: { name: string; steps: string[] }[];
  step: string; of: string; play: string; pause: string; prev: string; next: string;
  live: string; diagram: string; swipe: string;
};

const STEP_MS = 3600;

export default function ArchFlow({ t }: { t: ArchText }) {
  const [flow, setFlow] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // pointer or focus inside: don't advance under the reader
  const [reduce, setReduce] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: '-20% 0px -20% 0px' });
  const paths = useRef<Partial<Record<EdgeId, SVGPathElement | null>>>({});
  const dot = useRef<SVGCircleElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGCircleElement>(null);

  useEffect(() => setReduce(matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  const cur = FLOWS[flow][step];
  const n = FLOWS[flow].length;
  const go = useCallback((s: number) => setStep(((s % n) + n) % n), [n]);

  // auto-advance while visible, playing, not held and motion is allowed
  useEffect(() => {
    if (!inView || !playing || hold || reduce) return;
    const id = window.setTimeout(() => go(step + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [inView, playing, hold, reduce, step, go]);

  // on narrow screens the diagram scrolls sideways: bring this step's nodes into view
  useEffect(() => {
    const sc = scroller.current;
    if (!sc || sc.scrollWidth <= sc.clientWidth + 4) return;
    const xs = cur.nodes.map((id) => NODES[id].x + NODES[id].w / 2);
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    const k = sc.scrollWidth / 1000;
    sc.scrollTo({ left: mid * k - sc.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [cur, reduce]);

  // move the packet along this step's legs
  useEffect(() => {
    const d = dot.current, tr = trail.current;
    if (!d || !tr) return;
    const legs = cur.legs;
    if (!legs.length || reduce) {
      d.style.opacity = '0'; tr.style.opacity = '0';
      return;
    }
    const at = (p: number) => {
      const i = Math.min(Math.floor(p), legs.length - 1);
      const [id, rev] = legs[i];
      const el = paths.current[id];
      if (!el) return null;
      const len = el.getTotalLength();
      const k = Math.min(1, Math.max(0, p - i));
      return el.getPointAtLength((rev ? 1 - k : k) * len);
    };
    d.style.opacity = '1'; tr.style.opacity = '.35';
    const ctl = animate(0, legs.length, {
      duration: Math.min(2.6, 0.9 * legs.length),
      ease: [0.65, 0.05, 0, 1],
      onUpdate: (p) => {
        const a = at(p), b = at(Math.max(0, p - 0.08));
        if (a) { d.setAttribute('cx', String(a.x)); d.setAttribute('cy', String(a.y)); }
        if (b) { tr.setAttribute('cx', String(b.x)); tr.setAttribute('cy', String(b.y)); }
      },
    });
    return () => ctl.stop();
  }, [flow, step, cur, reduce]);

  const activeEdges = new Set(cur.legs.map(([id]) => id));
  const activeNodes = new Set(cur.nodes);
  const steps = t.flows[flow].steps;

  return (
    <div
      ref={box}
      className="arch"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <div className="arch-bar">
        <div className="arch-tabs" role="tablist">
          {t.flows.map((f, i) => (
            <button
              key={f.name}
              type="button"
              role="tab"
              aria-selected={flow === i}
              className="arch-tab"
              onClick={() => { setFlow(i); setStep(0); }}
            >
              {f.name}
            </button>
          ))}
        </div>
        {!reduce && (
          <button type="button" className="arch-play" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
            {playing ? t.pause : t.play}
          </button>
        )}
      </div>

      <div ref={scroller} className="arch-scroll">
        <svg className="arch-svg" viewBox="0 0 1000 480" role="img" aria-label={t.diagram}>
          <g className="edges">
            {(Object.keys(EDGES) as EdgeId[]).map((id) => (
              <path
                key={id}
                ref={(el) => { paths.current[id] = el; }}
                d={EDGES[id]}
                className={`edge${id === 'e13' ? ' rt' : ''}${activeEdges.has(id) ? ' on' : ''}`}
              />
            ))}
          </g>
          <text className="rt-label" x="330" y="360" textAnchor="middle">{t.live}</text>
          <g className="nodes">
            {(Object.keys(NODES) as NodeId[]).map((id) => {
              const nd = NODES[id];
              return (
                <g key={id} className={`node${activeNodes.has(id) ? ' on' : ''}${id === 'api' ? ' hub' : ''}`} transform={`translate(${nd.x} ${nd.y})`}>
                  <rect width={nd.w} height={H} rx="12" />
                  <text className="nt" x="16" y="28">{nd.t}</text>
                  <text className="ns" x="16" y="48">{nd.s}</text>
                </g>
              );
            })}
          </g>
          <circle ref={trail} className="trail" r="9" cx="-20" cy="-20" />
          <circle ref={dot} className="dot" r="7" cx="-20" cy="-20" />
        </svg>
      </div>
      <p className="arch-swipe" aria-hidden="true">{t.swipe}</p>

      <div className="arch-cap">
        <div className="arch-count" aria-hidden="true">
          <strong>{String(step + 1).padStart(2, '0')}</strong>
          <span>/ {String(n).padStart(2, '0')}</span>
        </div>
        <p className="arch-text" aria-live="polite">
          <span className="sr-only">{t.step} {step + 1} {t.of} {n}: </span>
          {steps[step]}
        </p>
        <div className="arch-nav">
          <button type="button" className="arch-btn" onClick={() => go(step - 1)} aria-label={t.prev}>←</button>
          <button type="button" className="arch-btn" onClick={() => go(step + 1)} aria-label={t.next}>→</button>
        </div>
      </div>
      <ol className="arch-dots" aria-hidden="true">
        {steps.map((_, i) => (
          <li key={i} data-on={i === step || undefined} data-done={i < step || undefined}>
            <button type="button" tabIndex={-1} onClick={() => go(i)} />
          </li>
        ))}
      </ol>
    </div>
  );
}
