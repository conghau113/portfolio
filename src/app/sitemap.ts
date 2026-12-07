import type { MetadataRoute } from 'next';

const base = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { en: `${base}/en`, vi: `${base}/vi` };
  return [
    { url: `${base}/en`, lastModified: new Date(), alternates: { languages } },
    { url: `${base}/vi`, lastModified: new Date(), alternates: { languages } },
  ];
}
