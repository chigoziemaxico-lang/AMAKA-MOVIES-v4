# Project memory

## Product intent & audience

- Movie browsing app (AMAKA-style clone): Home page and Movie detail pages (`/movie/:id`), client-side routed SPA.
- Content sourced by scraping public sources with a bundled-data fallback; no backend or API keys currently required.

## Brand personality & voice

- Not yet inferred beyond existing UI intent; preserve current UI structure when making changes.

## Visual design & UX direction

- Built with React 19 + Ant Design, including `@ant-design/icons` used across all pages.
- CRA-based toolchain; keep existing layout/components intact during repairs.

## Decisions, constraints & rationale

- Toolchain: CRA React 19; scripts: dev, build, lint, preview.
- Removed hardcoded `homepage` GitHub Pages path so assets resolve at site root on any host (prevented blank screen).
- Added `vercel.json` SPA rewrite to `index.html` for deep links (e.g. `/movie/5`).
- Fixed invalid `package.json` (stray literal `\n`) and added missing `@ant-design/icons` dependency.
- Build passes cleanly; only benign lint warnings (hook deps, one intentionally kept state variable) remain.
- `src/utils/legalVideoSources.js` is empty and unused; left in place, safe to delete.
- TMDB API key exists only as placeholder comments in the API service — no env vars to configure.

## Open questions & assumptions

- Assume Vercel-style SPA deployment; confirm if a different host is intended.
- Whether TMDB integration will be activated later (placeholders exist) — would need an API key then.
- Whether the unused empty utils file should be removed.