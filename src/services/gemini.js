import { API_KEYS, API_BASE_URLS } from '../config';
import { getWatchlist } from './watchlist';

const GEMINI_MODEL = 'gemini-2.0-flash';

// Ask Gemini for personalized recommendations based on the user's watchlist
// and what's currently popular, then enrich each pick with TMDB poster data.
export async function getAIRecommendations(catalog, limit = 6) {
  if (!API_KEYS.GEMINI) {
    return { picks: [], reason: 'unconfigured' };
  }

  let watchlistTitles = [];
  try {
    const list = await getWatchlist();
    watchlistTitles = (list || []).map(i => i.title).slice(0, 10);
  } catch {
    watchlistTitles = [];
  }

  const catalogTitles = (catalog || []).slice(0, 15).map(m => `${m.title} (${m.year})`);

  const prompt = `You are a movie recommendation engine for a streaming app.
User's watchlist (may be empty): ${watchlistTitles.length ? watchlistTitles.join(', ') : 'none yet'}
Currently popular on the platform: ${catalogTitles.join(', ')}

Recommend ${limit} movies or series the user is likely to enjoy. Personalize using the watchlist if present; otherwise recommend acclaimed recent titles across varied genres.
Prefer titles matching this regex-free JSON shape and respond with ONLY valid JSON, no markdown fences:
[{"title": "...", "year": 2024, "type": "Movie" or "Series", "reason": "one short sentence why"}]`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${API_KEYS.GEMINI}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
        }),
      }
    );
    if (!res.ok) {
      console.log('Gemini request failed:', res.status);
      return { picks: [], reason: 'error' };
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { picks: [], reason: 'error' };

    const cleaned = text.replace(/```json|```/g, '').trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) return { picks: [], reason: 'error' };
      parsed = JSON.parse(match[0]);
    }
    if (!Array.isArray(parsed)) return { picks: [], reason: 'error' };

    const picks = parsed
      .filter(p => p && p.title)
      .slice(0, limit)
      .map(p => ({
        title: p.title,
        year: p.year ? String(p.year) : '',
        type: p.type === 'Series' ? 'Series' : 'Movie',
        reason: p.reason || 'Recommended for you by AI.',
        poster: 'https://image.tmdb.org/t/p/w500/default.jpg',
        backdrop: 'https://image.tmdb.org/t/p/w1280/default.jpg',
        rating: '',
        genre: '',
      }));

    await enrichWithTMDB(picks);
    return { picks, reason: 'ok' };
  } catch (error) {
    console.log('Gemini recommendations failed:', error.message);
    return { picks: [], reason: 'error' };
  }
}

// Fill in poster, backdrop, rating and genre from TMDB search
async function enrichWithTMDB(picks) {
  if (!API_KEYS.TMDB) return;
  await Promise.all(
    picks.map(async pick => {
      try {
        const typePath = pick.type === 'Series' ? 'tv' : 'movie';
        const res = await fetch(
          `${API_BASE_URLS.TMDB}/search/${typePath}?api_key=${API_KEYS.TMDB}&query=${encodeURIComponent(pick.title)}&year=${pick.year || ''}`
        );
        if (!res.ok) return;
        const data = await res.json();
        const hit = data.results?.[0];
        if (!hit) return;
        if (hit.poster_path) pick.poster = `https://image.tmdb.org/t/p/w500${hit.poster_path}`;
        if (hit.backdrop_path) pick.backdrop = `https://image.tmdb.org/t/p/w1280${hit.backdrop_path}`;
        if (hit.vote_average) pick.rating = hit.vote_average.toFixed(1);
        if (hit.genre_ids && hit.genre_ids.length) {
          const names = GENRE_MAP;
          const genres = hit.genre_ids.map(id => names[id]).filter(Boolean);
          pick.genre = genres.join(', ');
        }
      } catch (error) {
        console.log(`TMDB enrichment failed for "${pick.title}":`, error.message);
      }
    })
  );
}

const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Musical', 9648: 'Mystery', 10749: 'Romance',
  878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
  10759: 'Action & Adventure', 10765: 'Sci-Fi & Fantasy', 10768: 'War & Politics',
};
