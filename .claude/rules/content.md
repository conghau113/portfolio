---
paths:
  - "messages/**"
  - "src/content/**"
---

# Content and i18n rules

- `messages/en.json` and `messages/vi.json` must keep the same keys and array lengths. Edit both in one go; the PostToolUse hook runs `scripts/check-content.mjs` and blocks with a message if they drift.
- Project text shape: `{ "title", "role", "tag"?, "lede", "bullets": [] }`. Lede up to ~30 words; 2–4 bullets, each up to ~20 words, starting with a verb (Built, Led, Cut…) and saying what changed for users or the team.
- Numbers only with a source (CV, report file, README, the user). When you add one, tell the user which file it came from.
- Vietnamese: natural phrasing in first person "mình"; keep stack names, metric names (p95, hit@5) and product names in English; use "–" for date ranges and "nay" for ongoing.
- Dates in `projects.json`: `"YYYY-MM"` or `"YYYY"`; `"to": null` while ongoing. Order the array newest first.
- `stack`: at most 6–7 items, the ones that define the project (framework, backend, data, AI). No generic items like Git or VS Code.
- Placeholder art: set `visual` to an existing key in `src/components/visuals.ts` (or `generic`). Real screenshots go in `public/projects/<id>.webp` (about 1600×1200, < 250 KB) and `image: "/projects/<id>.webp"`.
- If a change affects the hero pitch, about text, stats or proof metrics, propose the change to the user instead of editing silently.
