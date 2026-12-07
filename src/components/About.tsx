'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { reveal } from '@/lib/ease';

export type AboutText = {
  label: string; statement: string;
  points: { h: string; p: string }[];
  stackLabel: string; tiers: { k: string; v: string }[];
};

function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const o = useTransform(p, [i / n, (i + 1) / n], [0.16, 1]);
  return <motion.span style={{ opacity: o }}>{w} </motion.span>;
}

export default function About({ t }: { t: AboutText }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = t.statement.split(' ');

  return (
    <section id="about" className="about sheet" aria-labelledby="about-label">
      <div className="wrap">
        <motion.p id="about-label" className="label" {...reveal()}>{t.label}</motion.p>
        <p ref={ref} className="statement display">
          <span className="sr-only">{t.statement}</span>
          <span aria-hidden="true">
            {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
          </span>
        </p>

        <div className="points">
          {t.points.map((x, i) => (
            <motion.div key={x.h} {...reveal(i * 0.08)}>
              <span className="pt-n" aria-hidden="true">0{i + 1}</span>
              <h3>{x.h}</h3>
              <p>{x.p}</p>
            </motion.div>
          ))}
        </div>

        <motion.div className="tiers" {...reveal()}>
          <h3 className="label">{t.stackLabel}</h3>
          <dl>
            {t.tiers.map((x) => (
              <div key={x.k}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
