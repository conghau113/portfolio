/**
 * Public URL used for canonical links, hreflang, Open Graph, robots and sitemap.
 * Production lives at conghau-dev.vercel.app (the auto-generated vercel.app name
 * redirects there). Previews use their own deployment URL; NEXT_PUBLIC_SITE_URL
 * overrides everything, e.g. for a custom domain later.
 */
// Fullstack CV, served from public/cv
export const CV_URL = '/cv/Nguyen-Cong-Hau-CV-Fullstack.pdf';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_ENV === 'production'
    ? 'https://conghau-dev.vercel.app'
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000');
