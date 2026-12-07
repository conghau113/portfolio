# Portfolio — Nguyễn Công Hậu

Personal portfolio of a fullstack developer (React/Next.js, NestJS, PostgreSQL, AI). Bilingual (en/vi), heavy on motion, deployed to Vercel from `main`. It is also a showcase piece: code quality and performance matter as much as looks.

## Commands

- `pnpm dev` — dev server on http://localhost:3000 (redirects to /en or /vi)
- `pnpm check` — typecheck + content check (run after every change)
- `pnpm build` — production build; `prebuild` runs the content check first
- `pnpm check:content` — en/vi parity and project data checks only

The developer works on Windows with pnpm. Do not install packages from another OS into this folder.

## Stack

Next.js 16 App Router (`src/proxy.ts`, not middleware), React 19, TypeScript strict, Tailwind CSS 4 (+ plain CSS in `src/app/*.css`), next-intl 4, GSAP 3 (ScrollTrigger, MotionPath) + `@gsap/react`, Lenis, three.js (plain, no R3F). Fonts are self-hosted: Archivo (wdth axis) and Newsreader italic via `@fontsource-variable`, JetBrains Mono from `public/fonts` (`src/app/fonts.css`); all include Vietnamese.

## Where things live

- `messages/en.json`, `messages/vi.json` — ALL user-facing text. Same shape in both files.
- `src/content/projects.json` — project metadata (dates, stack, links, visual); order = page order, newest first. Types and date formatting in `src/content/projects.ts`.
- `src/app/[locale]/page.tsx` — server component: loads messages, merges projects, passes plain props down.
- `src/components/` — `Hero`, `ExtractionLens` (WebGL drop that reads the portrait as glyphs), `MotionProvider` (Lenis + ticker + blur + colour flow + hover wiring), `Sections` (marquee, about, proof ledger, architecture, AI), `Work` (dossiers, skills, Gantt path, contact/footer), `visuals.ts` (placeholder SVG art).
- `src/lib/anim.ts` — `wipeLines`, `countUp`, `NO_REDUCE`; `src/lib/interactions.ts` — `scramble` (decode hover) and `magnetic`; `src/lib/motion.ts` — shared velocity state.
- Design idea: **extraction** (raw input → structured, verified data). Reuse its marks: mono labels, bracket corners, scan lines, decode hovers. Hover hooks: `data-scramble` (+ `data-scramble-target`), `data-magnetic="0.3"`.
- `scripts/check-content.mjs` — content validator (also a Claude Code hook).

## Content model

- A project = one entry in `src/content/projects.json` + `projects.<id>` in BOTH message files (`title`, `role`, optional `tag`, `lede`, `bullets`).
- The dossiers and the Gantt timeline are both generated from that list. Education rows live in `path.extra` (with `from`/`to`), the FPT band in `path.company`. Proof items carry a `src` line shown on hover.
- To add or refresh a project, use the skills: `/add-project <folder or description>` and `/sync-project <id> [folder]`. Local source folders are recorded in `.claude/sources.local.json` (gitignored; see `.claude/sources.example.json`).

## Non-negotiables

- **Never invent facts.** Every number, date, metric and claim must come from the CV, a project's README/docs/reports, or the user. If a source is missing, ask. Mark nothing as measured unless a report says so.
- en and vi change together, in the same edit. Vietnamese must read naturally (not word-for-word); keep tech terms in English.
- No secrets, phone numbers or home address on the site. Email, GitHub and LinkedIn are public.
- Respect `prefers-reduced-motion`; the site must be fully readable with no JS and with motion off.
- Ask before adding a dependency, changing the design language (colours, fonts) or touching `LiquidPortrait` shaders.

## Done means

1. `pnpm check` passes, and `pnpm build` passes for anything beyond copy changes.
2. Visual changes are checked in the browser at `/en` and `/vi`, at ~1440px and ~390px wide.
3. A short summary of what changed and any follow-ups.

## Git and deploy

`main` deploys to production on Vercel; any other branch or PR gets a preview URL. Work on a branch for anything non-trivial. Use `/deploy` to run the pre-flight checks and push. Never force-push, never commit `.env*`.

Detailed rules load automatically from `.claude/rules/` when editing matching files.
