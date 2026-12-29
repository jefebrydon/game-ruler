# Rule Finder

AI-powered board game rules assistant. Get answers about game rules, see sources directly in the rulebook. This was good practice, and the idea is now abandoned – it would have been useful, but it would be a copyright violation to host these rule books (and actually showing the answers in the rulebook is a key feature).

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) account
- [OpenAI](https://platform.openai.com) API key
- [Google AI](https://aistudio.google.com) API key (Gemini)

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Fill in: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY, GOOGLE_AI_API_KEY

# Set up Supabase
# 1. Run supabase/migrations/001_initial_schema.sql in SQL Editor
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
indexed pages, and sends a HEAD request for its cover. This creates regular
Supabase activity without changing data or calling an AI model. It reduces
the risk of a Free plan pause but cannot resume an already paused project.
Check Vercel runtime logs for 401 (authorization) or 503 (library unavailable).
