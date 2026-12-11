// ============================================
// app.js — Logique d'affichage Mini Netflix
// Dépend de : js/config.js et js/api.js
// ============================================

/* ---------- Références DOM ---------- */
const headerEl = document.getElementById('header');
const heroBackdropEl = document.getElementById('hero-backdrop');
const heroTitleEl = document.getElementById('hero-title');
const heroOverviewEl = document.getElementById('hero-overview');
const heroTrailerBtn = document.getElementById('hero-trailer');
const heroMylistBtn = document.getElementById('hero-mylist');
const rowsContainerEl = document.getElementById('rows');
const searchFormEl = document.getElementById('search-form');
const searchInputEl = document.getElementById('search-input');
const mylistBtnEl = document.getElementById('mylist-btn');
const searchResultsEl = document.getElementById('search-results');
const searchResultsTitleEl = document.getElementById('search-results-title');
const searchGridEl = document.getElementById('search-grid');
const statusMessageEl = document.getElementById('status-message');
const detailsModalEl = document.getElementById('details-modal');
const detailsPosterEl = document.getElementById('details-poster');
const detailsFrameEl = document.getElementById('details-frame');
const detailsTitleEl = document.getElementById('details-title');
const detailsYearEl = document.getElementById('details-year');
const detailsRatingEl = document.getElementById('details-rating');
const detailsOverviewEl = document.getElementById('details-overview');
const detailsMylistBtn = document.getElementById('details-mylist');
const detailsCloseEls = [
  document.getElementById('details-close'),
  document.getElementById('details-close-btn'),
];

/* ---------- État global ---------- */
let currentHeroItem = null;
let myList = loadMyList();
let mylistRowEl = null; // rangée "Ma Liste" courante (mise à jour sans rechargement)

const STORAGE_KEY = 'mini-netflix-mylist';

/* ---------- Helpers locaux ---------- */

function loadMyList() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveMyList() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(myList));
}

function isInMyList(id) {
  return myList.some((item) => item.id === id);
}

/** Normalise un résultat TMDB (film ou série) en objet commun. */
function normalizeItem(item) {
  if (!item || item.media_type === 'person') return null;
  return {
    id: item.id,
    mediaType: item.media_type || (item.name ? 'tv' : 'movie'),
    title: item.title || item.name || 'Sans titre',
    overview: item.overview || '',
    posterPath: item.poster_path || null,
    backdropPath: item.backdrop_path || null,
    rating: typeof item.vote_average === 'number' ? item.vote_average : null,
    releaseDate: item.release_date || item.first_air_date || null,
  };
}

function showStatus(message) {
  statusMessageEl.textContent = message;
  statusMessageEl.hidden = !message;
}

/* ---------- Création de cartes ---------- */

function createCard(item, container) {
  const card = document.createElement('article');
  card.className = 'card';
  card.title = item.title;

  if (item.posterPath) {
    const img = document.createElement('img');
    img.src = getImageUrl(item.posterPath, TMDB_POSTER_SIZE);
    img.alt = item.title;
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    const fallback = document.createElement('div');
    fallback.className = 'card__fallback';
    fallback.textContent = item.title;
    card.appendChild(fallback);
  }

  const label = document.createElement('div');
  label.className = 'card__title';
  label.textContent = item.title;
  card.appendChild(label);

  card.addEventListener('click', () => openDetailsModal(item));
  container.appendChild(card);
}

/* ---------- Bannière Héro ---------- */

function renderHero(item) {
  if (!item) return;
  currentHeroItem = item;
  heroTitleEl.textContent = item.title;
  heroOverviewEl.textContent = item.overview || 'Aucune description disponible.';
  heroBackdropEl.style.backgroundImage = item.backdropPath
    ? `url(${getImageUrl(item.backdropPath, TMDB_BACKDROP_SIZE)})`
    : 'none';
  updateHeroMyListButton();
}

function updateHeroMyListButton() {
  if (!currentHeroItem) return;
  const inList = isInMyList(currentHeroItem.id);
  heroMylistBtn.innerHTML = inList
    ? '<span class="btn__icon">✓</span> Dans ma liste'
    : '<span class="btn__icon">+</span> Ma Liste';
}

/* ---------- Rangées horizontales ---------- */

/** Construit une rangée (section + carrousel) sans l'ajouter au DOM. */
function buildRow(title, items) {
  const row = document.createElement('section');
  row.className = 'row';

  const heading = document.createElement('h2');
  heading.className = 'row__title';
  heading.textContent = title;
  row.appendChild(heading);

  const scroller = document.createElement('div');
  scroller.className = 'row__scroller';
  row.appendChild(scroller);

  items.forEach((item) => createCard(item, scroller));
  return row;
}

function renderRow(title, items) {
  rowsContainerEl.appendChild(buildRow(title, items));
}
/* ---------- Recherche ---------- */

let searchTimeout = null;

function handleSearchInput() {
  clearTimeout(searchTimeout);
  const query = searchInputEl.value.trim();

  if (!query) {
    showSearchMode(false);
    return;
  }

  searchTimeout = setTimeout(() => runSearch(query), 400);
}

async function runSearch(query) {
  showSearchMode(true);
  searchResultsTitleEl.textContent = `Résultats pour « ${query} »`;
  searchGridEl.innerHTML = '';
  showStatus('');

  try {
    const data = await searchMulti(query);
    const items = data.results
      .map(normalizeItem)
      .filter((item) => item && (item.posterPath || item.overview));

    if (items.length === 0) {
      showStatus('Aucun résultat. Essayez un autre mot-clé.');
      return;
    }
    items.forEach((item) => createCard(item, searchGridEl));
  } catch (error) {
    console.error(error);
    showStatus('Une erreur est survenue lors de la recherche.');
  }
}

/** Bascule entre la vue "accueil" (héro + rangées) et la vue recherche. */
function showSearchMode(active) {
  searchResultsEl.hidden = !active;
  rowsContainerEl.hidden = active;
  document.getElementById('hero').hidden = active;
  if (!active) showStatus('');
}

/* ---------- Ma Liste (localStorage) ---------- */

function toggleMyList(item) {
  if (!item) return;
  if (isInMyList(item.id)) {
    myList = myList.filter((entry) => entry.id !== item.id);
  } else {
    myList.push(item);
  }
  saveMyList();
  renderMyListRow();
  updateHeroMyListButton();
  updateModalMyListButton();
}

/**
 * Met à jour la rangée "Ma Liste" sans recharger toute la page :
 * on remplace uniquement cette rangée en tête du conteneur.
 */
function renderMyListRow() {
  if (mylistRowEl) {
    mylistRowEl.remove();
    mylistRowEl = null;
  }
  if (myList.length > 0) {
    const row = buildRow('Ma Liste', myList);
    rowsContainerEl.prepend(row);
    mylistRowEl = row;
  }
}

/* ---------- Modale de détails ---------- */

let currentItem = null;

async function openDetailsModal(item) {
  if (!item) return;
  currentItem = item;

  // Affichage immédiat avec les données déjà disponibles,
  // puis enrichissement avec les détails complets TMDB.
  detailsTitleEl.textContent = item.title;
  detailsYearEl.textContent = item.releaseDate || '';
  detailsRatingEl.textContent = item.rating
    ? `★ ${item.rating.toFixed(1)}`
    : '';
  detailsOverviewEl.textContent =
    item.overview || 'Aucune description disponible.';
  setModalMedia(item.backdropPath);
  updateModalMyListButton();

  detailsModalEl.hidden = false;
  document.body.style.overflow = 'hidden';

  try {
    const [details, videosData] = await Promise.all([
      getDetails(item.mediaType, item.id),
      getVideos(item.mediaType, item.id),
    ]);
    // Ignore la réponse si l'utilisateur a déjà fermé ou changé de média.
    if (detailsModalEl.hidden || currentItem !== item) return;

    detailsTitleEl.textContent = details.title || details.name || item.title;
    const releaseDate = details.release_date || details.first_air_date || '';
    detailsYearEl.textContent = releaseDate
      ? `Sortie : ${formatDate(releaseDate)}`
      : '';
    if (typeof details.vote_average === 'number') {
      detailsRatingEl.textContent = `★ ${details.vote_average.toFixed(1)}`;
    }
    if (details.overview) detailsOverviewEl.textContent = details.overview;

    // Lecteur YouTube si une bande-annonce existe, sinon image de fond.
    const trailer =
      (videosData.results || []).find(
        (v) => v.type === 'Trailer' && v.site === 'YouTube'
      ) || (videosData.results || []).find((v) => v.site === 'YouTube');

    if (trailer) {
      detailsFrameEl.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
      detailsFrameEl.hidden = false;
      detailsPosterEl.hidden = true;
    } else {
      setModalMedia(details.backdrop_path || details.poster_path);
    }
  } catch (error) {
    console.error(error);
    // On garde la modale ouverte avec les données déjà affichées.
  }
}

/** Affiche l'image de fond dans la zone média (fallback sans bande-annonce). */
function setModalMedia(backdropPath) {
  if (backdropPath) {
    detailsPosterEl.src = getImageUrl(backdropPath, TMDB_BACKDROP_SIZE);
    detailsPosterEl.hidden = false;
  } else {
    detailsPosterEl.hidden = true;
  }
  detailsFrameEl.src = '';
  detailsFrameEl.hidden = true;
}

/** Formate une date ISO (YYYY-MM-DD) en date française lisible. */
function formatDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function updateModalMyListButton() {
  if (!currentItem) return;
  const inList = isInMyList(currentItem.id);
  detailsMylistBtn.innerHTML = inList
    ? '<span class="btn__icon">✓</span> Dans Ma Liste'
    : '<span class="btn__icon">+</span> Ma Liste';
}

function closeDetailsModal() {
  detailsModalEl.hidden = true;
  detailsFrameEl.src = '';
  currentItem = null;
  document.body.style.overflow = '';
}

/* ---------- Chargement initial ---------- */

async function renderAllRows() {
  rowsContainerEl.innerHTML = '';
  mylistRowEl = null;
  renderMyListRow();

  const [trending, popular, topRated, series] = await Promise.all([
    getTrendingWeek(),
    getPopularMovies(),
    getTopRatedMovies(),
    getPopularSeries(),
  ]);

  renderRow(
    'Tendances actuelles',
    trending.results.map(normalizeItem).filter(Boolean)
  );
  renderRow('Populaires', popular.results.map(normalizeItem).filter(Boolean));
  renderRow('Les mieux notés', topRated.results.map(normalizeItem).filter(Boolean));
  renderRow('Séries', series.results.map(normalizeItem).filter(Boolean));
}

async function init() {
  showStatus('Chargement…');
  try {
    const trendingData = await getTrendingWeek();
    renderHero(normalizeItem(pickHeroItem(trendingData)));
    await renderAllRows();
    showStatus('');
  } catch (error) {
    console.error(error);
    showStatus(
      'Impossible de charger le contenu. Vérifiez votre clé API dans js/config.js.'
    );
  }
}

/* ---------- Événements ---------- */

window.addEventListener('scroll', () => {
  headerEl.classList.toggle('header--scrolled', window.scrollY > 50);
});

searchFormEl.addEventListener('submit', (event) => event.preventDefault());
searchInputEl.addEventListener('input', handleSearchInput);

heroTrailerBtn.addEventListener('click', () => openDetailsModal(currentHeroItem));
heroMylistBtn.addEventListener('click', () => toggleMyList(currentHeroItem));

mylistBtnEl.addEventListener('click', () => {
  showSearchMode(false);
  searchInputEl.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

detailsMylistBtn.addEventListener('click', () => toggleMyList(currentItem));

detailsCloseEls.forEach((el) => el.addEventListener('click', closeDetailsModal));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !detailsModalEl.hidden) closeDetailsModal();
});

/* ---------- Démarrage ---------- */
init();