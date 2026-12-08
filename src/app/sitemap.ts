import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const base = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { en: `${base}/en`, vi: `${base}/vi` };
  return [
    { url: `${base}/en`, lastModified: new Date(), alternates: { languages } },
    { url: `${base}/vi`, lastModified: new Date(), alternates: { languages } },
  ];
}
