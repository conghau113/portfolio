'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Link } from '@/i18n/navigation';
import { EASE } from '@/lib/ease';
import { CV_URL } from '@/lib/site';
import { useLenis } from './SmoothScroll';

export type NavText = {
  work: string; skills: string; about: string; experience: string; contact: string;
  cta: string; cv: string; cvAria: string; menu: string; close: string; home: string; switchLabel: string; switchAria: string; skip: string;
};

const LINKS = ['work', 'skills', 'about', 'experience', 'contact'] as const;

export default function Nav({ t, other, email }: { t: NavText; other: 'en' | 'vi'; email: string }) {
  const [open, setOpen] = useState(false);
  const [onHero, setOnHero] = useState(true);
  const lenis = useLenis();
  const btn = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setOnHero(y < 120));

  // the lime CTA would vanish on the lime contact section, so it steps aside there
  const [onContact, setOnContact] = useState(false);
  useEffect(() => {
    const el = document.getElementById('contact');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnContact(e.isIntersecting), { rootMargin: '0px 0px -85% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => first.current?.focus());
    } else {
      lenis?.start();
      document.documentElement.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { setOpen(false); btn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, lenis]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    // wait one frame so Lenis is running again
    requestAnimationFrame(() => {
      if (lenis) lenis.scrollTo(el, { offset: -72, duration: 1.4 });
      else el.scrollIntoView({ behavior: 'smooth' });
    });
  };

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      {/* outside the header on purpose: it sits under the hero ink (which redraws it in lime), the buttons sit above */}
      <a
        href="#top"
        className="wordmark"
        aria-label={t.home}
        data-ink-text
        data-open={open || undefined}
        data-hide={!onHero && !open ? '' : undefined}
        onClick={go('top')}
      >
        <span>Nguyễn Công</span>
        <strong>Hậu</strong>
      </a>
      <header className="nav" data-open={open || undefined}>
        <div className="nav-r">
          <Link className="pill pill-paper" href="/" locale={other} hrefLang={other} aria-label={t.switchAria}>
            {t.switchLabel}
          </Link>
          <a className="pill pill-paper" href={CV_URL} download aria-label={t.cvAria}>
            {t.cv}<DownIcon />
          </a>
          <a className="pill pill-lime hide-sm" href={`mailto:${email}`} data-hide={onContact ? '' : undefined}>{t.cta}</a>
          <button
            ref={btn}
            type="button"
            className="pill pill-moss burger"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? t.close : t.menu}</span>
            <i aria-hidden="true" /><i aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            className="menu"
            aria-label="Menu"
            initial={{ clipPath: 'inset(0 0 100% 0 round 0 0 32px 32px)' }}
            animate={{ clipPath: 'inset(0 0 0% 0 round 0 0 0px 0px)' }}
            exit={{ clipPath: 'inset(0 0 100% 0 round 0 0 32px 32px)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <ul>
              {LINKS.map((k, i) => (
                <li key={k}>
                  <motion.a
                    ref={i === 0 ? first : undefined}
                    href={`#${k}`}
                    onClick={go(k)}
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%', transition: { duration: 0.3 } }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    <span className="n" aria-hidden="true">0{i + 1}</span>
                    {t[k]}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.a
              className="menu-mail"
              href={`mailto:${email}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              {email}
            </motion.a>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

function DownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 1.5v9M3 7l4 4 4-4M2 12.5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
