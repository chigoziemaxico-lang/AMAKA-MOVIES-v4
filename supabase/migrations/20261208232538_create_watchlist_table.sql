/*
# Create watchlist table (single-tenant, no auth)

1. New Tables
- `watchlist`: one row per movie/series the user saves.
  - `id` (uuid, primary key, auto-generated)
  - `tmdb_id` (text, nullable) — external ID from TMDB
  - `imdb_id` (text, nullable) — external ID from OMDb, used for Trakt/Watchmode lookups
  - `title` (text, not null) — display title
  - `year` (text, nullable) — release year
  - `type` (text, not null, default 'movie') — 'movie' or 'series'
  - `poster` (text, nullable) — poster image URL
  - `trakt_slug` (text, nullable) — Trakt slug for watchlist sync
  - `watchmode_title_id` (text, nullable) — Watchmode title ID for provider lookup
  - `created_at` (timestamptz, default now())
2. Constraints
  - Unique on (title, year) so the same title cannot be added twice.
3. Security
  - Enable RLS on `watchlist`.
  - Grant SELECT, INSERT, DELETE to anon and authenticated (no sign-in in this app; data is intentionally shared).
  - Four separate policies, all TO anon, authenticated, using (true) because this is a single-tenant no-auth app.
*/

CREATE TABLE IF NOT EXISTS watchlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id text,
  imdb_id text,
  title text NOT NULL,
  year text,
  type text NOT NULL DEFAULT 'movie',
  poster text,
  trakt_slug text,
  watchmode_title_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS watchlist_title_year_key
ON watchlist (title, year);

ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON watchlist TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_watchlist" ON watchlist;
CREATE POLICY "anon_select_watchlist" ON watchlist
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_watchlist" ON watchlist;
CREATE POLICY "anon_insert_watchlist" ON watchlist
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_watchlist" ON watchlist;
CREATE POLICY "anon_delete_watchlist" ON watchlist
FOR DELETE TO anon, authenticated USING (true);
