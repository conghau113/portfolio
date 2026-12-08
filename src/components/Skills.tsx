'use client';

import { motion } from 'motion/react';
import { reveal } from '@/lib/ease';

export type SkillsText = {
  label: string;
  title: string;
  usedAt: string;
  strengths: { h: string; p: string; used: string }[];
  legend: { main: string; more: string };
  groups: { k: string; main: string[]; more: string[] }[];
};

/**
 * What a recruiter scans for: three strengths, each with where it was used,
 * then the stack by area. Filled chips = used in client projects; outlined =
 * personal projects or working knowledge. The two kinds are separate lists,
 * so the difference is not carried by colour alone.
 */
export default function Skills({ t }: { t: SkillsText }) {
  return (
    <section id="skills" className="skills sheet" aria-labelledby="skills-title">
      <div className="wrap">
        <motion.p className="label" {...reveal()}>{t.label}</motion.p>
        <motion.h2 id="skills-title" className="display h2" {...reveal(0.05)}>{t.title}</motion.h2>

        <div className="str">
          {t.strengths.map((s, i) => (
            <motion.article key={s.h} {...reveal(i * 0.08)}>
              <span className="str-n" aria-hidden="true">0{i + 1}</span>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
              <p className="str-used"><span>{t.usedAt}</span> {s.used}</p>
            </motion.article>
          ))}
        </div>

        <motion.div className="stack" {...reveal()}>
          <div className="legend" aria-hidden="true">
            <span className="lg-main">{t.legend.main}</span>
            <span className="lg-more">{t.legend.more}</span>
          </div>
          <dl>
            {t.groups.map((g) => (
              <div key={g.k} className="sg">
                <dt>{g.k}</dt>
                <dd>
                  {g.main.length > 0 && (
                    <ul className="tags" aria-label={t.legend.main}>
                      {g.main.map((x) => <li key={x} className="on">{x}</li>)}
                    </ul>
                  )}
                  {g.more.length > 0 && (
                    <ul className="tags" aria-label={t.legend.more}>
                      {g.more.map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
