# Portfolio — Nguyễn Công Hậu

Personal portfolio of a fullstack developer (React/Next.js, NestJS, PostgreSQL, AI). Bilingual (en/vi), heavy on motion, deployed to Vercel from `main`. It is also a showcase piece: code quality and performance matter as much as looks.

## Commands

- `pnpm dev` — dev server on http://localhost:3000 (redirects to /en or /vi)
- `pnpm check` — typecheck + content check (run after every change)
- `pnpm build` — production build; `prebuild` runs the content check first
- `pnpm check:content` — en/vi parity and project data checks only

The developer works on Windows with pnpm. Do not install packages from another OS into this folder.

## Stack

Next.js 16 App Router (`src/proxy.ts`, not middleware), React 19, TypeScript strict, Tailwind CSS 4 (+ plain CSS in `src/app/globals.css` and `site.css`), next-intl 4, Motion for React (`motion/react`), Lenis, three.js (plain, no R3F). One font: Mona Sans via `@fontsource-variable/mona-sans` (wght + wdth axes, includes Vietnamese).

## Where things live

- `messages/en.json`, `messages/vi.json` — ALL user-facing text. Same shape in both files.
- `src/content/projects.json` — project metadata (dates, stack, links, visual); order = page order, newest first. Types and date formatting in `src/content/projects.ts`.
- `src/app/[locale]/page.tsx` — server component: loads messages, merges projects, passes plain props down.
- `src/components/` — `Nav` (wordmark, language, CTA, full-screen menu), `Hero` (+ `LiquidInk`: WebGL ink that follows the cursor over the cut-out portrait and shows a lime halftone inside), `WorkIndex` (all projects in one table; hover preview, click to expand), `Featured` (invoice platform case study, with `ArchFlow`: an animated architecture diagram that plays the two flows from the repo’s ARCHITECTURE.md, step captions in `featured.arch.flows`, geometry and step→edge mapping in the component; keep the caption count equal to the steps in `FLOWS`), `Skills` (three strengths with where they were used, then the stack by area: filled chips = used in client projects, outlined = personal/working knowledge), `About` (how I work), `Contact` (also `Experience`), `Preloader` (first-visit intro: moss sheet, lime ink drop, counter tied to real loading — fonts, portrait, window load; once per tab via sessionStorage; `html.loading` set in the <head> script, other code waits for the `preloader:done` event), `SmoothScroll` (Lenis + MotionConfig), `visuals.ts` (placeholder SVG art).
- `src/lib/ease.ts` — `EASE`, `reveal()`; `src/lib/text.ts` — `years()`.
- Design: paper `#f4f4ed`, moss `#282c20`, lime `#d2ff00` (after landonorris.com); sections slide over each other as rounded sheets. Labels are Mona Sans caps, not monospace. Keep copy short: the site is a summary, the CV has the detail.
- `scripts/check-content.mjs` — content validator (also a Claude Code hook).

## Content model

- A project = one entry in `src/content/projects.json` + `projects.<id>` in BOTH message files (`title`, `field`, `role`, `lede`, `bullets`).
- The work index is generated from that list (order = page order). The project with `featured: true` and a `repo` also gets the case-study section (`featured` in messages). Experience rows live in `experience.items`. Skills live in `skills` (messages): only mark a tool as `main` if a client project used it (per the CV or the user). Group names stay in English in both languages; keep tech terms (queue, cache, retry, job) in English in Vietnamese copy.
- To add or refresh a project, use the skills: `/add-project <folder or description>` and `/sync-project <id> [folder]`. Local source folders are recorded in `.claude/sources.local.json` (gitignored; see `.claude/sources.example.json`).

## Non-negotiables

- **Never invent facts.** Every number, date, metric and claim must come from the CV, a project's README/docs/reports, or the user. If a source is missing, ask. Mark nothing as measured unless a report says so.
- en and vi change together, in the same edit. Vietnamese must read naturally (not word-for-word); keep tech terms in English.
- No secrets, phone numbers or home address on the site. Email, GitHub and LinkedIn are public.
- Respect `prefers-reduced-motion`; the site must be fully readable with no JS and with motion off.
- Ask before adding a dependency, changing the design language (colours, fonts) or touching the `LiquidInk` shaders.

## Done means

1. `pnpm check` passes, and `pnpm build` passes for anything beyond copy changes.
2. Visual changes are checked in the browser at `/en` and `/vi`, at ~1440px and ~390px wide.
3. A short summary of what changed and any follow-ups.

## Git and deploy

`main` deploys to production on Vercel; any other branch or PR gets a preview URL. Work on a branch for anything non-trivial. Use `/deploy` to run the pre-flight checks and push. Never force-push, never commit `.env*`.

Detailed rules load automatically from `.claude/rules/` when editing matching files.
