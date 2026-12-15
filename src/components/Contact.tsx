'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { EASE, reveal } from '@/lib/ease';
import { CV_URL } from '@/lib/site';
import { useLenis } from './SmoothScroll';

export type ExperienceText = { label: string; items: { when: string; what: string; role: string; note: string }[] };
export type ContactText = {
  title: string; lead: string; cv: string; cvMeta: string; copy: string; copied: string; copyFailed: string;
  time: string; location: string; elsewhere: string; top: string; rights: string; built: string;
};

export function Experience({ t }: { t: ExperienceText }) {
  return (
    <section id="experience" className="exp" aria-labelledby="exp-label">
      <div className="wrap">
        <motion.h2 id="exp-label" className="label" {...reveal()}>{t.label}</motion.h2>
        <ol className="exp-list">
          {t.items.map((x, i) => (
            <motion.li key={x.what} {...reveal(i * 0.06, 20)}>
              <span className="exp-when">{x.when}</span>
              <div className="exp-what">
                <h3>{x.what}</h3>
                <p>{x.role}</p>
              </div>
              <p className="exp-note">{x.note}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Clock() {
  const [t, setT] = useState<{ hm: string; s: string } | null>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' });
    const tick = () => {
      const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
      setT({ hm: `${p.hour}:${p.minute}`, s: p.second });
    };
    tick();
    // start on the next whole second so the seconds change in step with the system clock
    let id = 0;
    const lead = window.setTimeout(() => { tick(); id = window.setInterval(tick, 1000); }, 1000 - (Date.now() % 1000));
    return () => { clearTimeout(lead); clearInterval(id); };
  }, []);
  return t ? <time className="clock">{t.hm}<span className="clock-s">:{t.s}</span></time> : null;
}

export function Contact({ t, email }: { t: ContactText; email: string; locale?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const lenis = useLenis();
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setState('ok'); } catch { setState('fail'); }
    setTimeout(() => setState('idle'), 2200);
  };
  const label = state === 'ok' ? t.copied : state === 'fail' ? t.copyFailed : t.copy;

  return (
    <section id="contact" className="contact sheet" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className="display contact-title">
          {t.title.split(' ').map((w, i) => (
            <span className="ln" key={i}>
              <motion.span
                data-reveal=""
                initial={{ y: '105%' }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: EASE, delay: i * 0.05 }}
              >
                {w}
              </motion.span>{' '}
            </span>
          ))}
        </h2>
        <motion.p className="contact-lead" {...reveal(0.1)}>{t.lead}</motion.p>

        <motion.div className="mail" {...reveal(0.15)}>
          <a className="mail-link" href={`mailto:${email}`}>{email}</a>
          <button type="button" className="pill pill-moss" onClick={copy}>
            <span aria-hidden="true">{label}</span>
            <span className="sr-only">{t.copy} {email}</span>
          </button>
          <span className="sr-only" role="status">{state === 'idle' ? '' : label}</span>
        </motion.div>

        <motion.p className="cv-dl" {...reveal(0.2)}>
          <a className="pill pill-moss" href={CV_URL} download>
            {t.cv}
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1.5v9M3 7l4 4 4-4M2 12.5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <span>{t.cvMeta}</span>
        </motion.p>

        <div className="contact-grid">
          <div>
            <h3>{t.time}</h3>
            <p><Clock /> <span>{t.location}</span></p>
          </div>
          <div>
            <h3>{t.elsewhere}</h3>
            <p className="links">
              <a href="https://github.com/conghau113" target="_blank" rel="noreferrer">GitHub ↗</a>
              <a href="https://linkedin.com/in/cong-hau-nguyen" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </p>
          </div>
        </div>

        <footer className="foot">
          <span>{t.rights}</span>
          <span>{t.built}</span>
          <a
            href="#top"
            onClick={(e) => { if (lenis) { e.preventDefault(); lenis.scrollTo(0, { duration: 1.6 }); } }}
          >
            {t.top} ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
