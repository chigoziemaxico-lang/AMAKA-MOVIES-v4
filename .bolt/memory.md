# Project memory

## Product intent & audience

- Movie browsing app (AMAKA-style clone): Home, Movie detail (`/movie/:id`), and new Watchlist pages, client-side routed SPA.
- Content via scraping fallback plus live APIs (TMDB, OMDb, Watchmode, Trakt, TVMaze); no custom backend, client-only app.
- Watchlist feature: pull any Trakt username's public watchlist into the app; items kept as movie/series cards with Trakt/TMDB/IMDb IDs for cross-referencing; duplicates skipped.

## Brand personality & voice

- Not yet inferred beyond existing UI intent; preserve current UI structure when making changes.

## Visual design & UX direction

- React 19 + Ant Design (`@ant-design/icons` throughout); CRA toolchain; keep existing layout/components intact.
- New UI patterns: "Where to Watch" provider tags under the video player (section hidden when no match); "Add to Watchlist" button on movie pages; watchlist shown as cards; sidebar link exposes Watchlist page.
- Detail pages merge OMDb enrichment (IMDb rating, content rating, runtime, country, plot) into the existing About section.

## Decisions, constraints & rationale

- Toolchain: CRA React 19; build outputs to `dist/` via `BUILD_PATH` (user-requested); scripts build/serve/preview all target `dist`; `vercel.json` SPA rewrite for deep links; GitHub Pages `homepage` removed.
- Env config centralized in `src/config.js` (CRA `REACT_APP_` prefix): TMDB, TVMaze, OMDb, Watchmode, Gemini, Trakt; `.env.example` documents them. All keys exposed in browser bundle — inherent to client-only; user warned.
- New integrations (all in `src/services/api.js`): Watchmode provider lookup by title/ID mapping for streaming sources; OMDb enriched details (API key now sent); Trakt watchlist fetch by public username (client ID in header). TMDB remains primary source; OMDb/Watchmode as fallbacks — all pre-existing fallbacks kept intact.
- Watchlist persistence: new Supabase table (verified live with correct access rules); Supabase client reads env vars with graceful localStorage-only fallback when `SUPABASE_*` values aren't exposed to the app — auto-switches to cloud sync once they are, no code change.
- Gemini and TVMaze keys still loaded but unused.
- Build passes cleanly to `dist/`; only benign lint warnings remain.
- Publishing cannot be done by the assistant; user must click Publish in Bolt to host at `bolt.host` and must add all env vars (including Supabase) in hosting settings since local `.env` isn't deployed.

## Open questions & assumptions

- Earlier user message was cut off mid-sentence after "Update the build command—"; remaining intent unknown (build-to-`dist` was implemented as the clear part).
- Whether an AI feature should be wired up using the Gemini key (unused).
- TVMaze key unused — confirm intended use (TVMaze API is typically keyless).
- Confirm Supabase env vars will be added in hosting settings so watchlist syncs to cloud instead of localStorage.
- `src/utils/legalVideoSources.js` still empty/unused; whether to remove it.