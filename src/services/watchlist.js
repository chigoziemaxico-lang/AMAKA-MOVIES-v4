import { supabase, supabaseConfigured } from '../lib/supabase';

const LOCAL_KEY = 'amaka-watchlist';

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
}

export async function getWatchlist() {
  if (supabaseConfigured) {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) return data || [];
    console.error('Supabase watchlist read failed, falling back to local:', error.message);
  }
  return readLocal();
}

export async function addToWatchlist(item) {
  const entry = {
    tmdb_id: item.tmdbId ? String(item.tmdbId) : null,
    imdb_id: item.imdbId || null,
    title: item.title,
    year: item.year ? String(item.year) : null,
    type: item.type === 'Series' ? 'series' : 'movie',
    poster: item.poster || null,
    trakt_slug: item.traktSlug || null,
    watchmode_title_id: item.watchmodeTitleId ? String(item.watchmodeTitleId) : null,
  };

  if (supabaseConfigured) {
    const { error } = await supabase.from('watchlist').insert(entry);
    if (!error) return { ok: true };
    console.error('Supabase watchlist insert failed:', error.message);
  }

  const items = readLocal();
  if (!items.some(i => i.title === entry.title && i.year === entry.year)) {
    items.unshift({ ...entry, id: crypto.randomUUID(), created_at: new Date().toISOString() });
    writeLocal(items);
  }
  return { ok: true };
}

export async function removeFromWatchlist(title, year) {
  if (supabaseConfigured) {
    let query = supabase.from('watchlist').delete().eq('title', title);
    if (year) query = query.eq('year', String(year));
    const { error } = await query;
    if (!error) return { ok: true };
    console.error('Supabase watchlist delete failed:', error.message);
  }

  writeLocal(readLocal().filter(i => !(i.title === title && String(i.year || '') === String(year || ''))));
  return { ok: true };
}

export async function isInWatchlist(title, year) {
  const items = await getWatchlist();
  return items.some(i => i.title === title && String(i.year || '') === String(year || ''));
}
