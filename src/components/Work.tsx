'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import { gsap, wipeLines, NO_REDUCE } from '@/lib/anim';
import { zone } from '@/lib/zone';
import Lines from './Lines';
import { VISUALS } from './visuals';
import type { ProjectMeta, ProjectText } from '@/content/projects';

export type WorkCard = ProjectMeta & ProjectText & { period: string };
type WorkText = {
  label: string; title: string[]; note: string; repo: string; live: string; of: string;
  fields: { period: string; role: string; stack: string; outcome: string };
};
type Pair = [string, string];

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------------- work: each project is an "extracted" dossier ---------------- */
function Dossier({ p, t, i, n }: { p: WorkCard; t: WorkText; i: number; n: number }) {
  return (
    <article className="dossier" style={{ '--i': i } as React.CSSProperties}>
      <div className="d-vis">
        {p.image ? (
          <div className="art"><Image src={p.image} alt="" fill sizes="(max-width: 900px) 92vw, 40vw" style={{ objectFit: 'cover' }} /></div>
        ) : (
          <div className="art" dangerouslySetInnerHTML={{ __html: VISUALS[p.visual ?? ''] ?? VISUALS.generic }} />
        )}
        <span className="scan" aria-hidden="true" />
        <span className="d-no">{pad(i + 1)} <i>{t.of}</i> {pad(n)}</span>
      </div>
      <div className="d-body">
        <header>
          {p.tag && <span className="tag">{p.tag}</span>}
          <h3 data-scramble>{p.title}</h3>
          <p className="lede">{p.lede}</p>
        </header>
        <dl className="d-fields">
          <div className="f"><dt>{t.fields.period}</dt><dd>{p.period}</dd></div>
          <div className="f"><dt>{t.fields.role}</dt><dd>{p.role}</dd></div>
          <div className="f wide"><dt>{t.fields.stack}</dt><dd className="chips">{p.stack.map((x) => <span key={x}>{x}</span>)}</dd></div>
        </dl>
        <div className="d-out">
          <h4>{t.fields.outcome}</h4>
          <ul>{p.bullets.map((x, k) => <li key={k}>{x}</li>)}</ul>
        </div>
        {(p.repo || p.live) && (
          <div className="d-links">
            {p.repo && <a href={p.repo} target="_blank" rel="noreferrer" data-scramble><span data-scramble-target>{t.repo}</span> ↗</a>}
            {p.live && <a href={p.live} target="_blank" rel="noreferrer" data-scramble><span data-scramble-target>{t.live}</span> ↗</a>}
          </div>
        )}
      </div>
    </article>
  );
}

export function Work({ t, items }: { t: WorkText; items: WorkCard[] }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const root = scope.current!;
    const cards = gsap.utils.toArray<HTMLElement>('.dossier', root);
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      wipeLines(root.querySelector('.h2')!);
    });
    // stacked dossiers: the one underneath settles back as the next slides over it
    mm.add(`${NO_REDUCE} and (min-width: 900px) and (min-height: 700px)`, () => {
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(c, { scale: 0.94, filter: 'brightness(0.55)', ease: 'none', transformOrigin: '50% 0%', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true } });
      });
    });
    mm.add(`${NO_REDUCE} and ((max-width: 899px) or (max-height: 699px))`, () => {
      cards.forEach((c) => gsap.from(c, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
    });
  }, { scope });

  return (
    <section ref={scope} id="work" className="band work" {...zone('#0d1440', '#efeae0')}>
      <div className="wrap">
        <div className="work-head">
          <p className="label">{t.label} <span className="count">({pad(items.length)})</span></p>
          <h2 className="h2" data-mb><Lines lines={t.title} serifFrom={1} /></h2>
          <p className="note">{t.note}</p>
        </div>
        <div className="dossiers">
          {items.map((p, i) => <Dossier key={p.id} p={p} t={t} i={i} n={items.length} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- skills ---------------- */
export function Skills({ t }: { t: { label: string; title: string[]; tiers: { k: string; v: string }[]; items: Pair[] } }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      wipeLines(scope.current!.querySelector('.h2')!);
      gsap.from('.sk > div', { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: '.sk', start: 'top 85%', once: true } });
    });
  }, { scope });
  return (
    <section ref={scope} id="skills" className="band paper" {...zone('#efeae0', '#0d1440')}>
      <div className="wrap">
        <p className="label">{t.label}</p>
        <h2 className="h2" data-mb><Lines lines={t.title} serifFrom={1} /></h2>
        <dl className="sk-tiers">
          {t.tiers.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>)}
        </dl>
        <div className="sk">
          {t.items.map(([h, p], i) => (
            <div key={h}>
              <span className="idx">{pad(i + 1)}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- path: a Gantt of the years ---------------- */
export type PathRow = { title: string; role: string; date: string; from: string; to: string | null };
type PathText = { label: string; title: string[]; legend: string; company: { label: string; from: string; to: string } };

const toMonth = (d: string, end = false) => {
  const [y, m] = d.split('-').map(Number);
  return y * 12 + (m ? m - 1 : end ? 11 : 0);
};

/** nowM = year * 12 + month index, computed on the server so the client renders the same chart */
export function Path({ t, rows, nowLabel, nowM }: { t: PathText; rows: PathRow[]; nowLabel: string; nowM: number }) {
  const scope = useRef<HTMLElement>(null);
  const startY = Math.min(...rows.map((r) => Number(r.from.slice(0, 4))));
  const endY = Math.max(Math.floor(nowM / 12) + 1, ...rows.map((r) => (r.to ? Number(r.to.slice(0, 4)) + 1 : 0)));
  const s0 = startY * 12, span = endY * 12 - s0;
  const pct = (m: number) => `${((m - s0) / span) * 100}%`;
  const years = Array.from({ length: endY - startY + 1 }, (_, i) => startY + i);
  const band = { l: toMonth(t.company.from), r: toMonth(t.company.to, true) + 1 };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      wipeLines(scope.current!.querySelector('.h2')!);
      gsap.from('.bar', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.gantt', start: 'top 80%', once: true } });
      gsap.from('.fpt', { opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.gantt', start: 'top 80%', once: true } });
    });
  }, { scope });

  return (
    <section ref={scope} id="path" className="band path" {...zone('#1b2bd6', '#efeae0')}>
      <div className="wrap">
        <p className="label">{t.label}</p>
        <h2 className="h2" data-mb><Lines lines={t.title} serifFrom={1} /></h2>
        <div className="gantt">
          <div className="axis" aria-hidden="true">
            {years.map((y) => <span key={y} style={{ left: pct(y * 12) }}>{y}</span>)}
          </div>
          <div className="plot">
            <div className="overlay" aria-hidden="true">
              <div className="fpt" style={{ left: pct(band.l), width: `calc(${pct(band.r)} - ${pct(band.l)})` }}><span>{t.company.label}</span></div>
              <div className="nowline" style={{ left: pct(nowM + 1) }}><span>{nowLabel}</span></div>
            </div>
            {rows.map((r) => {
              const l = toMonth(r.from);
              const rr = r.to ? toMonth(r.to, true) + 1 : nowM + 1;
              return (
                <div className="g-row" key={r.title} tabIndex={0}>
                  <div className="who"><b>{r.title}</b><span>{r.role}</span><span className="when">{r.date}</span></div>
                  <div className="track">
                    <span className={`bar${r.to ? '' : ' open'}${(rr - s0) / span > 0.72 ? ' flip' : ''}`} style={{ left: pct(l), width: `calc(${pct(rr)} - ${pct(l)})` }}>
                      <em>{r.date}</em>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="legend">{t.legend}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- contact + footer ---------------- */
type ContactText = {
  title: string[]; note: string; lead: string; email: string; copy: string; copied: string; copyFailed: string; time: string;
  location: string; availability: string; availabilityValue: string; elsewhere: string; top: string; rights: string;
};
const EMAIL = 'conghau1132000@gmail.com';

function Clock({ locale }: { locale: string }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' });
    const set = () => setTime(fmt.format(new Date()));
    set();
    const id = setInterval(set, 20_000);
    return () => clearInterval(id);
  }, [locale]);
  return time ? <><time>{time}</time>{' '}</> : null;
}

export function Contact({ t, locale }: { t: ContactText; locale: string }) {
  const scope = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied('ok'); } catch { setCopied('fail'); }
    setTimeout(() => setCopied('idle'), 2200);
  };
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(NO_REDUCE, () => {
      gsap.from('h2 > span', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: scope.current, start: 'top 80%', once: true } });
      gsap.from('.c-info > div, .c-actions', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.c-actions', start: 'top 92%', once: true } });
    });
  }, { scope });
  return (
    <footer ref={scope} id="contact" className="contact">
      <div className="wrap c-main">
        <h2 data-mb><span className="l1">{t.title[0]}</span><span className="serif l2">{t.title[1]}</span></h2>
        <p className="c-lead">{t.lead}</p>
        <div className="c-actions">
          <a className="big-btn" href={`mailto:${EMAIL}`} data-magnetic="0.35" data-scramble>
            <span data-scramble-target>{t.email}</span>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 17 17 5M8 5h9v9" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </a>
          <button type="button" className="copy" onClick={copy}>
            <span className="mail">{EMAIL}</span>
            <span className="state" aria-hidden="true">{copied === 'ok' ? t.copied : copied === 'fail' ? t.copyFailed : t.copy}</span>
          </button>
          <span className="sr-only" role="status">{copied === 'ok' ? t.copied : copied === 'fail' ? t.copyFailed : ''}</span>
        </div>
        <dl className="c-info">
          <div><dt>{t.time}</dt><dd><Clock locale={locale} /><span className="dim">{t.location}</span></dd></div>
          <div><dt>{t.availability}</dt><dd><i className="dot" aria-hidden="true" />{t.availabilityValue}</dd></div>
          <div><dt>{t.elsewhere}</dt><dd className="links">
            <a href="https://github.com/conghau113" target="_blank" rel="noreferrer" data-scramble><span data-scramble-target>GitHub</span> ↗</a>
            <a href="https://linkedin.com/in/cong-hau-nguyen" target="_blank" rel="noreferrer" data-scramble><span data-scramble-target>LinkedIn</span> ↗</a>
          </dd></div>
        </dl>
      </div>
      <div className="wrap c-foot">
        <span>{t.rights}</span>
        <span className="dim">{t.note}</span>
        <a href="#top" data-scramble><span data-scramble-target>{t.top}</span> ↑</a>
      </div>
    </footer>
  );
}
