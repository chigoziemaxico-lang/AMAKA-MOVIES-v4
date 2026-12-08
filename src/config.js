// Central runtime configuration for external movie & database services.
// All values come from REACT_APP_* environment variables defined in .env
// (or injected by the hosting platform). CRA only exposes REACT_APP_* to the browser.

const env = process.env;

export const API_KEYS = {
  TMDB: env.REACT_APP_TMDB_KEY || '',
  TVMAZE: env.REACT_APP_TVMAZE_KEY || '',
  OMDB: env.REACT_APP_OMDB_KEY || '',
  WATCHMODE: env.REACT_APP_WATCHMODE_KEY || '',
  GEMINI: env.REACT_APP_GEMINI_API_KEY || '',
  TRAKT: env.REACT_APP_TRAKT_CLIENT_ID || '',
};

export const API_BASE_URLS = {
  TMDB: env.REACT_APP_TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  OMDB: env.REACT_APP_OMDB_BASE_URL || 'https://www.omdbapi.com/',
  TVMAZE: env.REACT_APP_TVMAZE_BASE_URL || 'https://api.tvmaze.com',
  WATCHMODE: env.REACT_APP_WATCHMODE_BASE_URL || 'https://api.watchmode.com/v1',
  TRAKT: env.REACT_APP_TRAKT_BASE_URL || 'https://api.trakt.tv',
};

export default { API_KEYS, API_BASE_URLS };
