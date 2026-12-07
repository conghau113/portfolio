---
paths:
  - "messages/**"
  - "src/content/**"
---

# Content and i18n rules

- `messages/en.json` and `messages/vi.json` must keep the same keys and array lengths. Edit both in one go; the PostToolUse hook runs `scripts/check-content.mjs` and blocks with a message if they drift.
- Project text shape: `{ "title", "field", "role", "lede", "bullets": [] }`. `field` and `role` are short (2–3 words, they sit in the index table). Lede up to ~30 words; 2–3 bullets, each up to ~15 words, starting with a verb. Write for a recruiter skimming: what it is, what you owned, one concrete result. Do not copy the CV.
- Numbers only with a source (CV, report file, README, the user). When you add one, tell the user which file it came from.
- Vietnamese: natural, professional phrasing in first person "tôi" (never mix with "mình"); say what you did with a technology rather than listing it; no ad words ("giải pháp toàn diện", "mạnh mẽ"); keep stack names, metric names (p95, hit@5) and product names in English; use "–" for date ranges and "nay" for ongoing.
- Dates in `projects.json`: `"YYYY-MM"` or `"YYYY"`; `"to": null` while ongoing. Order the array newest first.
- `stack`: at most 6–7 items, the ones that define the project (framework, backend, data, AI). No generic items like Git or VS Code.
- Placeholder art: set `visual` to an existing key in `src/components/visuals.ts` (or `generic`). Real screenshots go in `public/projects/<id>.webp` (about 1600×1200, < 250 KB) and `image: "/projects/<id>.webp"`.
- If a change affects the hero intro, about text or the featured stats, propose the change to the user instead of editing silently.
