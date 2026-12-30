# Rule Finder

AI-powered board game rules assistant. Get answers about game rules, see sources directly in the rulebook. This was good practice, and the idea is now abandoned – it would have been useful, but it would be a copyright violation to host these rule books (and actually showing the answers in the rulebook is a key feature).

## Prerequisites

- Node.js 22.18+
- [Supabase](https://supabase.com) account
- [OpenAI](https://platform.openai.com) API key

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
touch .env.local
# Fill in: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY

# Set up Supabase
# 1. Run both SQL files in supabase/migrations in order in SQL Editor
# 2. Create public storage bucket named "rulebooks"

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Documentation

See **[AGENTS.md](AGENTS.md)** for architecture, code patterns, and how to make changes.


## Daily production check

Vercel Cron calls `GET /api/cron/health` during the 12:00 UTC hour each day.
Set `CRON_SECRET` as a sensitive production environment variable before deploying.
Vercel sends it as a bearer token. No token is needed in the repository.

The check reads the ready catalog, opens the first game by slug, checks for
stored rulebook text, and sends a HEAD request for its cover. This creates regular
Supabase activity without changing data or calling an AI model. It reduces
the risk of a Free plan pause but cannot resume an already paused project.
Check Vercel runtime logs for 401 (authorization) or 503 (library unavailable).

## Full-context answers

PDF.js extracts selectable text and normalized line positions on upload. Image-only
instructions and custom icon fonts may not be readable. The server sends all
numbered lines of the selected book to GPT-6 Luna and validates each source
before returning a marker. Repeated passages link to the page. When generation
fails, the response explicitly labels literal keyword matches. The question
endpoint allows 12 requests per client per minute.

Run `node --test tests/*.test.mjs` for the citation checks. To rebuild all ready
books after applying migration 002, run `node --env-file=.env.local scripts/backfill.mjs`
to validate first, then repeat with `--write` to replace context records.
The old file and vector IDs are retained for rollback and deletion only.
