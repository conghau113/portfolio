---
name: deploy
description: Pre-flight checks, commit and push so Vercel deploys (main = production, other branches = preview).
disable-model-invocation: true
argument-hint: "[commit message]"
---

# Deploy

Commit message (optional): $ARGUMENTS

1. Show `git status` and the current branch. If there is no git remote yet, stop and walk the user through first-time setup (below).
2. Run `pnpm check` and `pnpm build`. Stop on any error and fix it first.
3. Review the diff for secrets, phone numbers, `.env*` files and large binaries; stop if any appear.
4. Commit with a conventional message (`feat:`, `fix:`, `content:`, `chore:`), using $ARGUMENTS when given.
5. Tell the user where this push goes: `main` → production; any other branch → a preview deployment. Ask for confirmation, then `git push` (never `--force`).
6. Afterwards: remind the user that Vercel builds automatically; the URL appears in the Vercel dashboard (and as a PR check on GitHub for branches). Offer to open the deployed site in the browser to smoke-test `/en`, `/vi`, the hero and the language switch.

## First-time setup (only if no remote)

1. `git init -b main` (if needed), `git add -A`, `git commit -m "chore: initial portfolio"`.
2. The user creates an empty GitHub repository (or `gh repo create <name> --public --source . --push` if the GitHub CLI is installed and signed in).
3. In Vercel: Add New → Project → import the repository → keep the Next.js defaults → Deploy.
4. Optional: add the custom domain in Vercel, then set `NEXT_PUBLIC_SITE_URL` (Production) to `https://<domain>` and redeploy so canonical URLs and the sitemap use it.
