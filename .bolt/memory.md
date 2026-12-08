# Project memory

## Product intent & audience

- Movie browsing app (AMAKA-style clone): Home page and Movie detail pages (`/movie/:id`), client-side routed SPA.
- Content sourced by scraping public sources with a bundled-data fallback plus live API integrations (TMDB, OMDb, Watchmode, Trakt, TVMaze); no custom backend.

## Brand personality & voice

- Not yet inferred beyond existing UI intent; preserve current UI structure when making changes.

## Visual design & UX direction

- Built with React 19 + Ant Design, including `@ant-design/icons` used across all pages.
- CRA-based toolchain; keep existing layout/components intact during repairs.

## Decisions, constraints & rationale

- Toolchain: CRA React 19; scripts: dev, build, lint, preview, serve, deploy, analyze, clean — all build/serve scripts point at `dist`.
- Build output moved to `dist/` via CRA's supported `BUILD_PATH` (user explicitly requested "dist" folder); `.gitignore` excludes `dist`.
- Added `vercel.json` SPA rewrite to `index.html` for deep links (e.g. `/movie/5`); removed hardcoded GitHub Pages `homepage` path.
- Central env config at `src/config.js` reads all six keys (CRA requires `REACT_APP_` prefix): TMDB, TVMaze, OMDb, Watchmode, Gemini, Trakt. Keys live in `.env`; `.env.example` documents them.
- API service now uses real keys: TMDB is preferred source for trending/movies, OMDb and Watchmode as fallbacks; TV series fetch from Trakt (client ID in header) and TVMaze; OMDb calls now send the API key (previously omitted).
- All six keys are exposed in the browser bundle — unavoidable in a client-only app; user was warned.
- Gemini and TVMaze keys are loaded but not yet powering any feature.
- Build passes cleanly; only benign lint warnings remain.
- `src/utils/legalVideoSources.js` is empty/unused; left in place.
- User's env-config message was cut off mid-sentence after "Update the build command—"; only the clear parts were implemented.

## Open questions & assumptions

- User's cut-off instruction about updating the build command — the remaining intent is unknown.
- Whether an AI feature should be wired up using the Gemini key (currently unused).
- TVMaze key is loaded but unused in features — confirm intended use (TVMaze API is typically keyless).
- Assume Vercel-style SPA deployment; user must also add the six env vars in the hosting provider's settings since local `.env` isn't deployed.
- Whether the unused empty utils file should be removed.