import { getMessages, setRequestLocale } from 'next-intl/server';
import Nav from '@/components/Nav';
import Preloader from '@/components/Preloader';
import Hero from '@/components/Hero';
import WorkIndex from '@/components/WorkIndex';
import Featured from '@/components/Featured';
import About from '@/components/About';
import Skills from '@/components/Skills';
import { Contact, Experience } from '@/components/Contact';
import { SmoothScroll } from '@/components/SmoothScroll';
import { VISUALS } from '@/components/visuals';
import { projects, type ProjectText } from '@/content/projects';
import { years } from '@/lib/text';
import type en from '../../../messages/en.json';

type Messages = typeof en;
const EMAIL = 'conghau1132000@gmail.com';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const m = (await getMessages()) as unknown as Messages;
  const text = m.projects as Record<string, ProjectText>;

  const items = projects.map((p) => ({
    ...text[p.id],
    id: p.id,
    years: years(p, m.common.now),
    stack: p.stack,
    repo: p.repo,
    live: p.live,
    featured: p.featured,
    art: VISUALS[p.visual ?? 'generic'] ?? VISUALS.generic,
  }));
  const feat = projects.find((p) => p.featured);

  return (
    <SmoothScroll>
      <Preloader t={{ ...m.preloader, role: m.hero.role, place: m.contact.location }} />
      <Nav t={{ ...m.nav, skip: m.common.skip }} other={locale === 'vi' ? 'en' : 'vi'} email={EMAIL} />
      <main id="main">
        <Hero t={m.hero} />
        <WorkIndex t={m.work} items={items} />
        {feat?.repo && <Featured t={m.featured} repo={feat.repo} />}
        <Skills t={m.skills} />
        <About t={m.about} />
        <Experience t={m.experience} />
      </main>
      <Contact t={m.contact} email={EMAIL} locale={locale} />
    </SmoothScroll>
  );
}
