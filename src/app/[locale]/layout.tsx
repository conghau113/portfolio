import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import '@fontsource-variable/mona-sans/standard.css';
import '../globals.css';
import '../site.css';
import { SITE_URL } from '@/lib/site';

const siteUrl = SITE_URL;

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // 1200x627 share card (LinkedIn 1.91:1), one per locale; built from scripts/og/og.html
  const ogImage = { url: `/og-${locale}.jpg`, width: 1200, height: 627, alt: t('title') };
  return {
    metadataBase: new URL(siteUrl),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: `/${locale}`, languages: { en: '/en', vi: '/vi', 'x-default': '/en' } },
    openGraph: { title: t('title'), description: t('description'), url: `/${locale}`, type: 'profile', images: [ogImage], locale: locale === 'vi' ? 'vi_VN' : 'en_US' },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('description'), images: [ogImage] },
  };
}

export const viewport: Viewport = { themeColor: '#f4f4ed', width: 'device-width', initialScale: 1 };

// .js lets CSS run the hero intro and keep Motion's hidden starting states; without JS everything stays visible.
// html.loading turns on the first-visit preloader (once per tab, not for reduced motion); a 7 s fail-safe always lifts it
const jsFlag = `(function(){var d=document.documentElement;d.classList.add('js');try{if(!sessionStorage.getItem('pf-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('loading');setTimeout(function(){if(d.classList.contains('loading')){d.classList.remove('loading');window.dispatchEvent(new Event('preloader:done'))}},7000)}}catch(e){}})();`;

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
