---
name: sync-project
description: Refresh an existing portfolio project from its source folder (for example the invoice-intelligence-platform repo) - finds what changed since the last sync and proposes updated description, stack and metrics in en and vi.
argument-hint: "<project-id> [path-to-project-folder]"
---

# Sync a project

Input: $ARGUMENTS (first word = project id, optional second = folder path)

## 1. Locate the source

- Folder = the path argument, else `.claude/sources.local.json` → `<id>.path`. If neither exists, ask the user for the folder and remind them they can run `/add-dir <folder>` so reads don't prompt.
- Read the current entry: `src/content/projects.json` (`id`) and `projects.<id>` in both message files. Note any numbers in `messages/*.json → featured.stats` that come from this project.

## 2. Find what changed

- `lastSynced` from `.claude/sources.local.json` (if missing, use the last 3 months).
- `git -C "<folder>" log --since="<lastSynced>" --pretty=format:"%ad %s" --date=short`
- Re-read files that commonly carry facts: `README*`, project overview/roadmap docs, ADR index, `CHANGELOG*`, and report/eval files (accuracy, load tests, cost, RAG metrics). Compare dates and numbers with what the site says.
- Never open `.env*`, keys or customer data.

## 3. Propose a diff

Show the user, before editing:
- What is new (features, milestones), what is outdated, and what should be removed.
- Updated `stack` if the dependencies changed.
- Updated or new numbers, each with its source file and date. Keep the old number if no newer measured value exists.
- The exact en and vi text changes, and any featured/about items to update.

## 4. Apply after approval

- Edit `src/content/projects.json` and `projects.<id>` in both message files (and featured stats if approved).
- Set `lastSynced` to today in `.claude/sources.local.json`.
- Run `pnpm check`, then show the changed card at `/en` and `/vi`.
