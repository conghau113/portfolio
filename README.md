# Nguyễn Công Hậu — Portfolio

Personal portfolio built with Next.js (App Router), in English and Vietnamese.

- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl, Motion for React, Lenis, three.js
- **Routes:** `/en` and `/vi` (the proxy sends `/` to the visitor's language), with `hreflang`, sitemap and robots
- **Hero:** a cut-out portrait with WebGL ink that trails the cursor (ping-pong trail texture, noisy liquid edge) and shows a lime halftone of the photo inside; the photo itself is never distorted
- **Motion:** Motion for React with one easing, Lenis on Motion's frame loop, sections that slide over each other as rounded sheets

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

`pnpm build` checks types and builds every page statically.

## Edit content

- Text: `messages/en.json` and `messages/vi.json` (same shape; `pnpm check:content` verifies).
- Projects: metadata in `src/content/projects.json`, text in `projects.<id>` of both message files. The work grid and the timeline are generated from it.
- With Claude Code: `/add-project <folder>` and `/sync-project <id> [folder]` (see `CLAUDE.md` and `.claude/`).
- Placeholder art lives in `src/components/visuals.ts`; real screenshots go in `public/projects/<id>.webp` with `"image"` in the project entry.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repository, keep the defaults (framework: Next.js) and deploy.
3. Optional: add a custom domain, and set `NEXT_PUBLIC_SITE_URL` to it so canonical URLs and the sitemap use it.

## Structure

```
messages/            en.json, vi.json
public/portrait.jpg
src/proxy.ts         locale routing (next-intl)
src/i18n/            routing, request config, navigation
src/app/[locale]/    layout (metadata, fonts) and page
src/components/      Hero, LiquidPortrait, MotionProvider, Sections, Work, Nav, Lines, visuals
src/lib/             anim helpers, shared motion state, types
```
