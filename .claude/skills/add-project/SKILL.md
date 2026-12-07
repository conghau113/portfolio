---
name: add-project
description: Add a new project to the portfolio from a local project folder or a short description. Reads the project's own files for facts, drafts en/vi text and metadata, and writes it after the user approves.
argument-hint: "[path-to-project-folder | short description]"
---

# Add a project

Input: $ARGUMENTS

## 1. Gather facts (read-only)

If the input is a folder path:
- Read, when present: `README*`, `package.json` / `pyproject.toml` / `go.mod`, `docs/**` (overview, architecture, ADRs), `CHANGELOG*`, report or eval folders (`eval/`, `reports/`, `docs/reports/`), CI config.
- Run `git -C "<path>" log --since="12 months ago" --pretty=format:"%ad %s" --date=short -n 80` to see what was actually built and when; use the first and last commit dates as a hint for `from`/`to`.
- Never open `.env*`, keys, credentials or customer data. Skip `node_modules`, build output and lockfiles.

If the input is only a description, ask the user for: dates, role, team size, stack, links, and any measured results.

## 2. Draft (show it, do not write yet)

Present to the user:
1. Metadata for `src/content/projects.json`: `id` (short slug), `from`, `to` (null if ongoing), `kind` (personal/client/internal), `stack` (≤7 defining items), `repo`/`live` if public, `visual` (`generic` or an existing key).
2. English text: `title`, `role`, optional `tag`, `lede`, 2–4 `bullets`.
3. Vietnamese text for the same keys, written naturally.
4. A sources table: each number or strong claim → the file it came from.
5. Optional follow-ups: new proof metrics, about/hero wording, a screenshot to capture.

Follow `.claude/rules/content.md`. Never invent metrics; if something useful is unmeasured, say so and suggest how to measure it.

## 3. Write after approval

- Insert the metadata into `src/content/projects.json` at the right position (newest first).
- Add `projects.<id>` to both `messages/en.json` and `messages/vi.json`.
- If the user gave a local folder, record it in `.claude/sources.local.json` as `{ "<id>": { "path": "<folder>", "lastSynced": "<today YYYY-MM-DD>" } }` (create the file if needed; it is gitignored).
- Run `pnpm check`. Then show the work section in the browser at `/en` and `/vi`.
