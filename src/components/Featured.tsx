'use client';

import { motion } from 'motion/react';
import { reveal } from '@/lib/ease';
import ArchFlow, { type ArchText } from './ArchFlow';

export type FeaturedText = {
  label: string; title: string; lead: string; problem: string;
  arch: ArchText;
  stats: { v: string; l: string; n: string }[];
  stack: string; repo: string; docs: string; status: string; note: string;
};

export default function Featured({ t, repo }: { t: FeaturedText; repo: string }) {
  return (
    <section id="featured" className="feat" aria-labelledby="feat-title">
      <div className="wrap">
        <div className="feat-top">
          <div>
            <motion.p className="label" {...reveal()}>{t.label}</motion.p>
            <motion.h2 id="feat-title" className="display feat-title" {...reveal(0.05)}>{t.title}</motion.h2>
          </div>
          <div className="feat-copy">
            <motion.p className="feat-problem" {...reveal(0.1)}>{t.problem}</motion.p>
            <motion.p className="feat-lead" {...reveal(0.15)}>{t.lead}</motion.p>
          </div>
        </div>

        <motion.div {...reveal(0.1, 48)}>
          <ArchFlow t={t.arch} />
        </motion.div>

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
          <div>
            <p className="feat-stack">{t.stack}</p>
            <p className="muted">{t.status}</p>
          </div>
          <div className="feat-links">
            <a className="btn btn-line" href={`${repo}/blob/main/docs/architecture/ARCHITECTURE.md`} target="_blank" rel="noreferrer">{t.docs} ↗</a>
            <a className="btn btn-dark" href={repo} target="_blank" rel="noreferrer">{t.repo} ↗</a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
