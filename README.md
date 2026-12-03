# PromptHussle

A festival-inspired AI prompt library built with Next.js 15, TypeScript, Tailwind CSS 4 — with the **whole content backend stored in a GitHub repository**. Prompts live as JSON in `data/`, and uploaded images are converted to **AVIF** and committed to `public/images/`. No database required.

## How the GitHub backend works

- **Public grid / detail pages:** read `data/prompts.json` (cached with ISR) and serve images from the **jsDelivr CDN** (`cdn.jsdelivr.net/gh/{owner}/{repo}@{branch}/...`).
- **Admin edits:** every save/upload **commits** a change back to your GitHub repo. Images are run through `sharp` → AVIF on upload, then pushed via the GitHub API.
- **Admin access:** a single password (env `ADMIN_PASSWORD`) with a signed cookie session. The route is hidden from the site and marked noindex.

## Setup

### 1. Environment variables (`.env.local` or Vercel)

```
GITHUB_TOKEN=ghp_your_personal_access_token_with_repo_scope
GITHUB_OWNER=your-github-username
GITHUB_REPO=prompthussle
GITHUB_BRANCH=main

ADMIN_PASSWORD=choose-a-strong-password
ADMIN_SESSION_SECRET=long-random-secret-at-least-32-chars
```

- Create a GitHub token under **Settings → Developer settings → Personal access tokens** with the **repo** scope (or a fine-grained token limited to your repo with *Contents: Read & write*).
- `GITHUB_TOKEN` / `ADMIN_*` must be server-side only — never `NEXT_PUBLIC_`.

### 2. Commit the seed data

Commit `data/festivals.json`, `data/tools.json`, `data/prompts.json` (and optionally `public/images/`) to your repo. Without `GITHUB_*` set, the site runs on the built-in sample library, and `/admin` shows the setup panel.

### 3. Admin access

1. Go to `/admin/login` (route is unlinked and noindex).
2. Enter the password from `ADMIN_PASSWORD`.
3. Dashboard is at `/admin`. Changes commit straight to your repo.

## Images → AVIF

- **Via the admin panel:** drag & drop an image; it is converted to AVIF server-side and pushed to `public/images/`.
- **Bulk CLI** — convert an entire local folder and push every file as AVIF:

  ```bash
  $env:GITHUB_OWNER="you"; $env:GITHUB_REPO="prompthussle"; $env:GITHUB_TOKEN="ghp_..."
  npm run convert-images -- "C:/path/to/your/images"
  ```

  Then reference each file in `data/prompts.json` via `"image": "public/images/name.avif"`.

## Project map

- `src/lib/github.ts` — GitHub API + jsDelivr URL helpers
- `src/lib/repo-store.ts` — read/write `data/*.json` + AVIF upload commits
- `src/lib/admin-auth.ts` — signed admin cookie sessions
- `src/lib/prompts-data.ts` — public data layer (GitHub, with sample fallback)
- `src/app/api/admin/` — prompts, image upload, categories, bulk import, analytics, login
- `src/app/admin/` — hidden admin sign-in and CMS
- `data/` — prompts, festivals and tools as trackable JSON (the "database")

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
