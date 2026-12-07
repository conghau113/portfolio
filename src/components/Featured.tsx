'use client';

import { motion } from 'motion/react';
import { EASE, reveal } from '@/lib/ease';

export type FeaturedText = {
  label: string; title: string; lead: string;
  steps: { h: string; p: string }[];
  stats: { v: string; l: string; n: string }[];
  stack: string; repo: string; status: string; note: string;
};

export default function Featured({ t, repo, art }: { t: FeaturedText; repo: string; art: string }) {
  return (
    <section id="featured" className="feat" aria-labelledby="feat-title">
      <div className="wrap">
        <div className="feat-top">
          <div>
            <motion.p className="label" {...reveal()}>{t.label}</motion.p>
            <motion.h2 id="feat-title" className="display feat-title" {...reveal(0.05)}>{t.title}</motion.h2>
            <motion.p className="feat-lead" {...reveal(0.1)}>{t.lead}</motion.p>
          </div>
          <motion.div
            className="feat-art"
            aria-hidden="true"
            data-reveal=""
            initial={{ opacity: 0, rotate: 0, y: 60 }}
            whileInView={{ opacity: 1, rotate: -3, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.1, ease: EASE }}
            dangerouslySetInnerHTML={{ __html: art }}
          />
        </div>

        <ol className="flow">
          <motion.span
            className="flow-line"
            aria-hidden="true"
            data-reveal=""
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '0px 0px -20% 0px' }}
            transition={{ duration: 1.4, ease: EASE }}
          />
          {t.steps.map((s, i) => (
            <motion.li key={s.h} {...reveal(0.15 + i * 0.12, 20)}>
              <span className="flow-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
            </motion.li>
          ))}
        </ol>

        <dl className="stats">
          {t.stats.map((s, i) => (
            <motion.div key={s.v} {...reveal(i * 0.08)}>
              <dt className="display">{s.v}</dt>
              <dd>
                <strong>{s.l}</strong>
                <span>{s.n}</span>
              </dd>
            </motion.div>
          ))}
        </dl>
        <motion.p className="stats-note" {...reveal()}>{t.note}</motion.p>

        <motion.div className="feat-foot" {...reveal()}>
          <p className="feat-stack">{t.stack}</p>
          <p className="muted">{t.status}</p>
          <a className="btn btn-dark" href={repo} target="_blank" rel="noreferrer">{t.repo} ↗</a>
        </motion.div>
      </div>
    </section>
  );
}
