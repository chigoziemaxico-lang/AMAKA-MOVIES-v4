# Project memory

## Product intent & audience

- Movie browsing app (AMAKA-style clone): Home, Movie detail (`/movie/:id`), and Watchlist pages, client-side routed SPA.
- Content via scraping fallback plus live APIs (TMDB, OMDb, Watchmode, Trakt, TVMaze, Gemini); no custom backend, client-only app.
- Watchlist feature: pull any Trakt username's public watchlist into the app; items kept as cards with Trakt/TMDB/IMDb IDs; duplicates skipped.
- New: AI-powered "Picked for You" recommendations on the home page — Gemini takes the user's watchlist titles (or acclaimed recent titles if watchlist is empty) plus trending catalog and returns 6 picks, each with a one-line reason; each pick is cross-referenced to TMDB for real poster/rating/genres.

## Brand personality & voice

- Not yet inferred beyond existing UI intent; preserve current UI structure when making changes.

## Visual design & UX direction

- React 19 + Ant Design (`@ant-design/icons` throughout); CRA toolchain; keep existing layout/components intact.
- "Picked for You" section sits directly below the hero carousel; cards show reason text; background-fetch so home page never waits on AI.
- Existing patterns: "Where to Watch" provider tags under video player (hidden when no match); "Add to Watchlist" button on movie pages; watchlist as cards; sidebar link for Watchlist page.
- Detail pages merge OMDb enrichment (IMDb rating, content rating, runtime, country, plot) into the About section.

## Decisions, constraints & rationale

- Toolchain: CRA React 19; builds to `dist/` via `BUILD_PATH`; `vercel.json` SPA rewrite; GitHub Pages `homepage` removed.
- Env config centralized in `src/config.js` (CRA `REACT_APP_` prefix); `.env.example` documents keys; all keys exposed in browser bundle — inherent to client-only, user warned (incl. Gemini quota/billing note: one AI request per home page visit).
- New Gemini recommendations service: watchlist titles + trending catalog as prompt context; results enriched via TMDB title search. Graceful failure: section shows short notice if no key/API error; existing fallbacks untouched.
- Title-based routing added: AI pick cards link to a title route; detail page resolves titles via TMDB lookup (numeric-ID route still primary).
- TMDB primary source; OMDb/Watchmode fallbacks; all pre-existing fallbacks kept intact.
- Watchlist persistence: Supabase table (verified live); graceful localStorage-only fallback until `SUPABASE_*` env vars are set — auto-switches to cloud sync, no code change.
- TVMaze key still loaded but unused.
- Build passes cleanly to `dist/`; only benign lint warnings remain.
- Publishing must be done by the user (Publish in Bolt); all env vars (incl. Supabase, Gemini) must be added in hosting settings since local `.env` isn't deployed.

## Open questions & assumptions

- TVMaze key unused — confirm intended use (TVMaze API is typically keyless).
- Confirm Supabase env vars will be added in hosting settings so watchlist syncs to cloud instead of localStorage.
- `src/utils/legalVideoSources.js` still empty/unused; whether to remove it.
- Whether Gemini request frequency (one per home page visit) needs throttling/caching given possible quota/billing.