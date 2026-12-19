# Year-in-Review Analyst

A full-stack personal and team reflection workspace that turns scattered notes, journals, retrospectives, and exported spreadsheets into citation-grounded briefings, interactive Q&A, next-year commitments, printable PDFs, and privacy-safe shareable stories.

## Architecture

- **Frontend (`src/`)**: React 19 + TypeScript + Tailwind CSS v4 built with Vite.
  - `src/components/`: Focused UI modules (`Header`, `SourceSidebar`, `InsightsDashboard`, `ChatPanel`, `NextYearPlan`, `ShareableStory`, `WrappedCard`, `EvidenceDrawer`, `NewWorkspaceModal`, `AuthPage`, `ErrorBoundary`, `Toast`).
  - `src/hooks/`: Reusable state, auth, debouncing, privacy sync, and cached API hooks (`useWorkspaces`, `useAuth`, `useDebouncedValue`, `usePrivacySync`, `useReviewApi`).
  - `src/utils/`: Pure helpers for stats, privacy redaction, file parsing, formatting, validation, PDF export, Wrapped card rendering, and request caching.
- **Backend (`server.ts`, `server/`)**: Thin Express entry point with modular routes and services.
  - `server/middleware/security.ts`: Security headers, bounded in-memory rate limiting, and safe JSON error handling.
  - `server/routes/`: REST endpoints for auth (`/api/auth/*`), health (`/api/health`), analysis (`/api/analyze`), Q&A (`/api/ask`), claim challenges (`/api/challenge`), story drafting (`/api/story`), and note extraction (`/api/extract-records`).
  - `server/services/`: Input validation & sanitization (`requestValidation.ts`), privacy scrubbing (`privacyScrub.ts`), session signing (`authService.ts`), prompt schemas (`prompts.ts`), and Gemini API client (`geminiService.ts`).

## Privacy & Security Controls

- **Sensitive-record exclusion**: Records marked *Sensitive* can be withheld from shareable stories and Wrapped snapshots.
- **Inline redaction**: Client-side scrubbing removes dollar amounts, emails, URLs, internal codes, and custom terms (including regex metacharacters like `C++` or `foo(bar)`).
- **Session security**: Protected `/api/*` routes require a server-verified HMAC-SHA256 `Authorization: Bearer` token held strictly in React memory (never persisted to `localStorage`).
- **Backend hardening**:
  - Baseline HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP-friendly `frame-ancestors`, and `x-powered-by` disabled).
  - Bounded in-memory rate limiting on `/api/*` (60 req/min general; 20 req/min on login/signup) returning `429` with `Retry-After`.
  - Strict payload validation, ASCII control-character stripping, record-count caps, and `1mb` JSON limit.
  - Safe generic client error messages; API keys and raw upstream stack details are never returned or logged.

## Performance Optimizations

- **Code splitting**: All main tabs, `EvidenceDrawer`, `NewWorkspaceModal`, `WrappedCard`, and `pdfExport` (`jsPDF` / `html2canvas`) load lazily on demand via `React.lazy` + `Suspense` and dynamic `import()`.
- **Memoization**: Derived analytics, chart points, and summary rows use `useMemo`; event handlers use `useCallback`; key presentational components (`Header`, `Footer`, `RecordRow`, `EvidenceCharts`, `WrappedCard`) use `React.memo`.
- **Debounced inputs & persistence**: Record search, reflection focus text, custom redaction terms, and `localStorage` workspace serialization are debounced (flushed on page unload/unmount).
- **Request caching & deduplication**: `useReviewApi` deduplicates concurrent calls and caches identical payloads in a bounded in-memory TTL cache (`RequestCache`), automatically cleared when the auth token changes.

## Accessibility

- Explicit `htmlFor`/`id` bindings on forms, `role="tablist"`/`role="tab"`/`aria-selected` on view switches, `role="group"`/`aria-pressed` on toggle controls, and clear `aria-label` text on icon buttons.
- Dialogs and drawers (`EvidenceDrawer`, `NewWorkspaceModal`) support `Escape` closing, keyboard focus trapping, and focus restoration.
- Consistent `focus-visible` ring styles and high-contrast light/dark themes across interactive controls.

## Testing

Run the full Vitest suite:

```bash
npx vitest run
```

Test suites in `src/__tests__/` cover:
- Authentication normalization, token verification, and account flows (`auth.test.ts`).
- Privacy scrubbing, regex cache safety, and memoized/edge-case stats (`efficiency.test.ts`, `privacyScrub.test.ts`).
- File parsing edge cases, formatting, and validation helpers (`utils.test.ts`, `fileParserEdge.test.ts`).
- Server request validation, security headers, rate limiting, and JSON error handling (`requestValidation.test.ts`).
- Gemini error sanitization, JSON response parsing, and retry logic (`geminiService.test.ts`).
- Deterministic request cache keys, TTL expiration, and bounded eviction (`requestCache.test.ts`).
- PDF export and Wrapped card data builders (`pdfExport.test.ts`, `wrappedCard.test.ts`).

## Gemini API Usage

All Gemini calls run exclusively on the server via the `@google/genai` SDK (`server/services/geminiService.ts`) using structured JSON response schemas (`ANALYZE_SCHEMA`, `ASK_SCHEMA`, `CHALLENGE_SCHEMA`, `STORY_SCHEMA`, `buildExtractSchema`). Set `GEMINI_API_KEY` in the environment (see `.env.example`) to enable live analysis endpoints; never expose the key in client-side code.

## Scripts

```bash
npm run dev    # Start Express + Vite dev server on port 3000
npm run lint   # Run TypeScript type checks (tsc --noEmit)
npm run build  # Build production Vite bundle into dist/
npm test       # Run Vitest unit & integration tests
```
