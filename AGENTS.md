# AGENTS.md

Guide for AI agents and developers making code changes to this project.

## Feature Index

| Feature | Description | Key Files |
|---------|-------------|-----------|
| **Upload rulebook** | Upload PDF (up to 50MB), PDF.js text and positions | `UploadForm.tsx`, `create-upload/`, `upload-assets/` |
| **Ask questions** | Natural language Q&A about rules | `ChatPanel.tsx`, `ask/route.ts` |
| **Page citations** | Verified excerpts link to the source line | `ask/route.ts` (extraction), `ChatPanel.tsx` (buttons) |
| **PDF viewer** | View rulebook with page navigation | `RulebookViewer.tsx`, `GamePageClient.tsx` |
| **Auto-scroll to citations** | Clicking citation jumps to that page in viewer | `GamePageClient.tsx`, `RulebookViewer.tsx` (citation target) |
| **Home page** | Hero with search, example answer strip, game list beside a large cover | `HomeHero.tsx`, `useHideOnScroll.ts`, `ExampleStrip.tsx`, `GamePicker.tsx`, `lib/sample-questions.ts` |
| **Search games** | Filters the games already loaded on the home page | `HomeSearch.tsx` |
| **Browse library** | Grid of all uploaded rulebooks | `games/page.tsx`, `GameCard.tsx` |
| **Delete rulebooks** | Batch delete with full resource cleanup | `ManageGamesClient.tsx`, `delete/route.ts` |
| **Responsive layout** | Desktop: side-by-side / Mobile: tabs | `GamePageClient.tsx` |

## Repo Map

```
src/
├── app/                      # Next.js App Router
│   ├── api/rulebooks/        # API routes
│   │   ├── ask/              # Q&A endpoint (Luna full-context answers)
│   │   ├── create-upload/    # Creates DB row + signed upload URL
│   │   ├── delete/           # Batch delete with resource cleanup
│   │   ├── search/           # Search rulebooks by title
│   │   └── upload-assets/    # Thumbnail upload
│   ├── games/[slug]/         # Rulebook viewer + chat page
│   ├── manage/               # Admin page: list + delete rulebooks
│   └── upload/               # Upload form page
├── components/               # React components
│   ├── ui/                   # Shadcn/ui primitives
│   ├── ChatPanel.tsx         # Q&A chat interface
│   ├── ManageGamesClient.tsx # Admin: list, select, delete rulebooks
│   ├── RulebookViewer.tsx    # PDF viewer (pdf.js)
│   ├── UploadForm.tsx        # Upload flow orchestrator
│   ├── HomeHero.tsx          # Home header, video hero
│   ├── HomeSearch.tsx        # Home game search
│   └── GamePicker.tsx        # Home game list + large cover
├── lib/                      # Business logic
│   ├── supabase/             # Supabase client helpers
│   ├── openai.ts             # OpenAI client singleton
│   ├── passages.ts           # PDF.js lines and normalized coordinates
│   └── slug.ts               # URL slug generation
└── types/
    ├── database.ts           # Supabase table types
    └── index.ts              # Shared app types (ApiResponse, etc.)

supabase/migrations/          # Database schema SQL
```

## Stack

- **Framework:** Next.js 16 (App Router), TypeScript strict mode
- **Styling:** Tailwind CSS v4 (mobile-first), Shadcn/ui components
- **Database:** Supabase (Postgres + Storage)
- **AI:** OpenAI Responses API (GPT-6 Luna)
- **Deployment:** Vercel

**Installed Shadcn components:** button, input, command, card, skeleton, sonner, dialog

## Key Rules

### React
- Server Components by default; Client Components only when interactivity required
- Use existing Shadcn components before creating custom ones
- Handle loading, error, and empty states explicitly

### API Routes
- Validate input at the boundary
- Return `{ data }` on success, `{ error: string }` on failure
- Use `ApiResponse<T>` discriminated union for all responses
- Keep orchestration in routes, business logic in `lib/`

### TypeScript
- Explicit return types on all exported functions
- Prefer discriminated unions over optional fields for state

### Files
- Components: `components/<ComponentName>.tsx`
- API helpers: `lib/<domain>.ts`
- Types: `types/database.ts` (Supabase), `types/index.ts` (shared)

## Key Constraints

| Constraint | Why | Impact |
|------------|-----|--------|
| Never POST raw PDFs through API routes | Vercel 4.5MB request body limit | Upload directly to Supabase Storage from client |
| 1-based page.line IDs | Enables verified navigation | Preserve line order and normalized coordinates |
| pdf.js runs client-side only | Uses browser APIs (canvas, DOMMatrix) | Must use `next/dynamic` with `ssr: false` |

## Architecture and Key Data Flows

### Upload Flow (Client-Orchestrated)

**Trigger:** Form submit in `UploadForm.tsx`

**Steps:**
1. `create-upload` — Supabase: insert row + signed URL
2. Client direct upload — Supabase Storage (bypasses Vercel 4.5MB limit)
3. Extract selectable text with PDF.js and `src/lib/passages.ts`.
4. `upload-assets` accepts the thumbnail and validated pages for pending uploads. Store context before marking ready.

### Ask Flow (Q&A)

1. POST `/api/rulebooks/ask` with `{ rulebookId, question }`.
2. Enforce the per-client limit. Load the selected book from `rulebook_contexts`.
3. Send all numbered lines to Luna. Validate excerpts with `src/lib/evidence.ts`.
4. Pass verified citations to the viewer through React state. Repeated text uses page-only navigation.
5. If generation fails, explicitly label keyword matches.

### Delete Flow

**Trigger:** Select rulebooks + click Delete in `ManageGamesClient.tsx`

**UI pattern:** Two-click confirmation (first click shows "Confirm Deletion", second click executes)

**Steps (order is critical):**
1. Fetch rulebooks and their `openai_vector_store_id` values
2. Fetch all `rulebook_pages` to get `openai_file_id` values
3. Delete OpenAI vector stores FIRST (releases attached files)
4. Delete OpenAI files SECOND (now released from vector stores)
5. Delete Supabase Storage files (PDFs and thumbnails)
6. Delete database row (cascade deletes `rulebook_pages`)

**Ordering invariant:**
- Vector stores MUST be deleted before files — OpenAI files attached to a vector store cannot be deleted while still attached

**Resources cleaned up:**
- OpenAI: vector store + all page files
- Supabase Storage: `pdfs/<rulebookId>.pdf`, `thumbnails/<rulebookId>.png`
- Database: `rulebooks` row (cascades to `rulebook_pages`)

**Failure handling:**
- Individual OpenAI resource deletion failures are logged but don't abort the operation
- Storage file deletion errors are ignored (files may not exist)
- Only hard fails on Supabase DB errors

**Key files:**
- `src/components/ManageGamesClient.tsx` — UI with multi-select and confirmation
- `src/app/api/rulebooks/delete/route.ts` — batch delete endpoint

### Integration Reference

| Integration | Purpose | Called From |
|-------------|---------|-------------|
| Supabase DB | All CRUD operations | `lib/supabase/server.ts` via route handlers |
| Supabase Storage | PDF + thumbnail storage | `create-upload/`, `upload-assets/`, client direct |
| OpenAI Responses | Full-context questions | `ask/route.ts` |
| OpenAI Files and Vector Stores | Legacy cleanup only | `delete/route.ts` |

## Database

**Tables:**
- `rulebook_contexts` — rulebook_id and pages with text, x and y
- `question_limits` — temporary request counters
- `rulebooks` — id, slug, title, year, pdf_url, thumbnail_url, page_count, status, openai_vector_store_id, ingested_pages, error_message
- `rulebook_pages` — id, rulebook_id, page_number, openai_file_id, text_length

**Storage bucket:** `rulebooks` (public)
- `pdfs/<rulebookId>.pdf`
- `thumbnails/<rulebookId>.png`

**Schema:** `supabase/migrations/`

## Critical Patterns

### Citation validation

Use stored coordinates only. Reject mismatched excerpts and never present unverified generated answers.

### pdf.js SSR Fix

Components using pdf.js must be dynamically imported:

```typescript
const RulebookViewer = dynamic(() => import("@/components/RulebookViewer"), {
  ssr: false,
});
```

### Canvas Race Condition

Track both `renderedPages` AND `renderingPages` refs to prevent concurrent renders to the same canvas.

### OpenAI Model

Use `gpt-6-luna` for the ask endpoint. Do not change this model.

## Validation

```bash
npm run lint      # ESLint
npm run build     # Type check + production build
```

**Manual testing checklist:**
1. Upload a small PDF (5-10 pages)
2. Wait for ingestion to complete (status → ready)
3. Ask a question about the rulebook
4. Verify answer includes citation buttons
5. Click citation — PDF should scroll to correct page
6. Delete rulebook via `/manage` — verify context cascades on deletion

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL    # Supabase project URL
SUPABASE_SERVICE_ROLE_KEY   # Supabase service role (server-side only)
OPENAI_API_KEY              # OpenAI API key
```
