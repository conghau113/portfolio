import { getMessages, setRequestLocale } from 'next-intl/server';
import MotionProvider from '@/components/MotionProvider';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import { About, AiWorkflow, Architecture, Marquee, Proof } from '@/components/Sections';
import { Contact, Path, Skills, Work } from '@/components/Work';
import { formatPeriod, projects, type ProjectText } from '@/content/projects';
import type en from '../../../messages/en.json';

type Messages = typeof en;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const m = (await getMessages()) as unknown as Messages;
  const text = m.projects as Record<string, ProjectText>;

  // one list drives both the dossiers and the timeline
  const cards = projects.map((p) => ({ ...p, ...text[p.id], period: formatPeriod(p, m.common.now) }));
  const rows = [
    ...cards.filter((c) => c.inPath !== false).map((c) => ({ title: c.title, role: c.role, date: c.period, from: c.from, to: c.to })),
    ...m.path.extra.map((x) => ({ title: x.title, role: x.role, date: x.date, from: x.from, to: x.to })),
  ];
  const today = new Date();
  const nowM = today.getFullYear() * 12 + today.getMonth();

  return (
    <>
      <MotionProvider />
      <Nav t={m.nav} other={locale === 'vi' ? 'en' : 'vi'} />
      <main>
        <Hero t={m.hero} />
        <Marquee items={m.marquee} />
        <About t={m.about} />
        <Proof t={m.proof} />
        <Architecture t={m.arch} />
        <AiWorkflow t={m.ai} />
        <Work t={m.work} items={cards} />
        <Skills t={{ ...m.skills, items: m.skills.items as [string, string][] }} />
        <Path t={m.path} rows={rows} nowLabel={m.common.now} nowM={nowM} />
      </main>
      <Contact t={m.contact} locale={locale} />
    </>
  );
}
