// ============================================
// api.js — Fonctions fetch vers l'API TMDB
// Dépend de : js/config.js (doit être chargé avant)
// ============================================

/**
 * Construit une URL API TMDB complète avec la clé injectée.
 * @param {string} path - Chemin de l'endpoint (ex: "/trending/movie/week")
 * @param {object} params - Paramètres de requête additionnels
 * @returns {string} URL finale
 */
function buildTmdbUrl(path, params = {}) {
  const url = new URL(TMDB_BASE_URL + path);
  url.searchParams.set('api_key', TMDB_API_KEY);
  url.searchParams.set('language', 'fr-FR');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

/**
 * Effectue une requête GET vers l'API TMDB et retourne les données JSON.
 * @param {string} path - Chemin de l'endpoint
 * @param {object} params - Paramètres de requête additionnels
 * @returns {Promise<object>} Données JSON de la réponse
 */
async function fetchFromTmdb(path, params = {}) {
  const response = await fetch(buildTmdbUrl(path, params));
  if (!response.ok) {
    throw new Error(`Erreur TMDB (${response.status}) sur ${path}`);
  }
  return response.json();
}

// --------------------------------------------
// Endpoints utilisés par l'application
// --------------------------------------------

/** Films et séries tendance de la semaine. */
function getTrendingWeek() {
  return fetchFromTmdb('/trending/all/week');
}

/** Films populaires. */
function getPopularMovies() {
  return fetchFromTmdb('/movie/popular');
}

/** Séries populaires. */
function getPopularSeries() {
  return fetchFromTmdb('/tv/popular');
}

/** Films les mieux notés. */
function getTopRatedMovies() {
  return fetchFromTmdb('/movie/top_rated');
}

/** Recherche multi (films + séries) par mot-clé. */
function searchMulti(query) {
  return fetchFromTmdb('/search/multi', { query, include_adult: 'false' });
}

/**
 * Récupère les détails complets d'un film ou d'une série.
 * @param {'movie'|'tv'} type - Type de média
 * @param {number} id - Identifiant TMDB du média
 * @returns {Promise<object>} Détails complets du média
 */
function getDetails(type, id) {
  return fetchFromTmdb(`/${type}/${id}`);
}

// --------------------------------------------
// Helpers
// --------------------------------------------

/**
 * Récupère la vidéo (bande-annonce YouTube) d'un film ou d'une série.
 * @param {'movie'|'tv'} type - Type de média
 * @param {number} id - Identifiant TMDB du média
 * @returns {Promise<object>} Objet contenant la liste des vidéos
 */
function getVideos(type, id) {
  return fetchFromTmdb(`/${type}/${id}/videos`);
}

/**
 * Construit l'URL complète d'une image TMDB.
 * @param {string} path - Chemin relatif de l'image (ex: "/abc123.jpg")
 * @param {string} [size] - URL de base de taille (défaut : original)
 * @returns {string} URL complète de l'image
 */
function getImageUrl(path, size = TMDB_IMAGE_BASE_URL) {
  return path ? size + path : '';
}

/**
 * Sélectionne le meilleur film tendance pour la bannière héro
 * (celui qui possède une image de fond et une description).
 * @param {object} data - Réponse de getTrendingWeek()
 * @returns {object|null} Élément du catalogue
 */
function pickHeroItem(data) {
  const results = (data.results || []).filter(
    (item) =>
      item.backdrop_path &&
      item.overview &&
      (item.media_type === 'movie' || item.media_type === 'tv')
  );
  return results[0] || null;
}