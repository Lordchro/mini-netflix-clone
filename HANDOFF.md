# HANDOFF — Mini Netflix Clone

> Document de passation. Dernière mise à jour : 11/12/2026.

## 📦 État du projet

Projet **initialisé et fonctionnel** en HTML/CSS/JS vanilla, sans build, sans dépendance. Déployable directement sur GitHub Pages.

## 🏗️ Architecture créée

```
mini-netflix-clone/
├── index.html          # Structure : header fixe, héro, conteneur de rangées,
│                       # zone de résultats de recherche, modale bande-annonce, footer
├── css/
│   └── style.css       # Thème sombre (#141414 fond, #E50914 accent), variables CSS,
│                       # header fixe avec fond dynamique au scroll, héro avec
│                       # double dégradé, carrousels scrollables (scrollbar masquée),
│                       # cartes avec zoom au survol, breakpoints 768px / 480px
├── js/
│   ├── config.js       # TMDB_API_KEY (à remplacer), TMDB_BASE_URL,
│   │                   # TMDB_IMAGE_BASE_URL (original) + tailles w500 / w1280
│   ├── api.js          # buildTmdbUrl() injecte la clé + language=fr-FR ;
│   │                   # fetchFromTmdb() ; getTrendingWeek(), getPopularMovies(),
│   │                   # getPopularSeries(), getTopRatedMovies(), searchMulti(),
│   │                   # getVideos(), getImageUrl(), pickHeroItem()
│   └── app.js          # Rendu héro + 4 rangées, recherche debounce (400 ms),
│                       # modale YouTube, toggle "Ma Liste" → localStorage,
│                       # normalisation films/séries via normalizeItem()
├── .gitignore          # node_modules, OS, IDE, .env, config.local.js
├── README.md
└── HANDOFF.md
```

### Points techniques importants

- **Ordre de chargement des scripts** : `config.js` → `api.js` → `app.js` (dépendance via variables globales, pas de modules ES — volontaire pour la simplicité GitHub Pages).
- **Langue des requêtes** : `language=fr-FR` est injecté dans toutes les requêtes (`buildTmdbUrl`).
- **Clé API** : placeholder `'VOTRE_CLE_API'` dans `js/config.js`. Sans clé valide, l'app affiche un message d'erreur explicite.
- **Recherche** : remplace la vue accueil (héro + rangées masquées via `hidden`) ; vider l'input restaurer l'accueil.
- **Ma Liste** : clé `localStorage` = `mini-netflix-mylist`, rangée dédiée affichée en tête si non vide.
- **Bande-annonce** : `getVideos()` sélectionne un Trailer YouTube (fallback : toute vidéo YouTube) ; fermeture par ✕, clic sur le fond ou touche `Échap`.
- **Syntaxe vérifiée** : `node --check` OK sur les 3 fichiers JS.

## ✅ Prochaines étapes recommandées

1. **Gestion avancée de « Ma Liste »** :
   - bouton `+`/`✓` directement sur chaque carte (pas seulement héro + modale) ;
   - page dédiée « Ma Liste » avec possibilité de supprimer un titre ;
   - gestion des erreurs de quota `localStorage` et d'objets obsolètes.
2. **Améliorations UX** : squelettes de chargement (skeletons), pagination infinie des rangées, lazy-loading des images de fond, indicateur de note sur les cartes.
3. **Sécurité clé API** : pour GitHub Pages, utiliser une clé TMDB restreinte (restreindre par référent / domaine) ; envisager un proxy serverless si la clé doit rester privée.
4. **Recherche** : réduire le debounce (400 ms) ou ajouter un annulateur de requête (`AbortController`) pour éviter les réponses obsolètes en cas de saisie rapide.

## 🔄 Journal des modifications (11/12/2026 — modale de détails)

- **Modale de détails** (`index.html`, `css/style.css`, `js/app.js`) : l'ancienne modale « bande-annonce » a été remplacée par une **modale de détails** (`#details-modal`) contenant :
  - zone média 16:9 : `iframe` YouTube (bande-annonce avec autoplay) **ou** image de fond TMDB en fallback si aucune vidéo ;
  - titre, date de sortie (format français via `formatDate()`), note (`vote_average`), synopsis complet ;
  - bouton `+ Ma Liste` / `✓ Dans Ma Liste` synchronisé avec le héro et le `localStorage`.
- **Masquage par défaut** : la modale porte l'attribut `hidden` au chargement ; `.details-modal[hidden] { display: none; }` neutralise le `display: flex` (sinon l'attribut `hidden` serait ignoré par le CSS).
- **Ouverture** : au clic sur une carte (rangées ou résultats de recherche) ou sur le bouton « Lecture » du héro → `openDetailsModal(item)` lance en parallèle `getDetails()` (`/movie/{id}` ou `/tv/{id}`) et `getVideos()` (`/videos`). Affichage immédiat avec les données de la carte, puis enrichissement ; les réponses obsolètes sont ignorées (garde `currentItem`).
- **Fermeture** : croix ✕, clic sur le fond (backdrop) ou touche `Échap` → `closeDetailsModal()` (reset du `iframe`, déverrouillage du scroll).
- **api.js** : nouvelle fonction `getDetails(type, id)`.
- **Ma Liste** : `toggleMyList()` ne rappel plus `renderAllRows()` (qui re-fetchait les 4 endpoints TMDB) ; la rangée « Ma Liste » est mise à jour localement via `renderMyListRow()` + `buildRow()` (réf. `mylistRowEl`), sans rechargement ni requête réseau.
- **normalizeItem()** : inclut désormais `rating` (`vote_average`) et `releaseDate` (`release_date` / `first_air_date`).
- **Vérification** : `node --check` OK sur `app.js`, `api.js`, `config.js` ; aucune référence résiduelle à l'ancienne modale.

## 🗂️ Journal des modifications (11/12/2026 — ajout au portfolio)

- **Portfolio** (`C:\Users\chron\lordchro.github.io\index.html`, dépôt GitHub `Lordchro/lordchro.github.io`) : nouvelle section « 💼 Projets » (`#projets`) ajoutée entre « Projet phare » et « Compétences ».
- Carte **Mini-Netflix Clone** créée dans une grille responsive `.projects-grid` (`auto-fit, minmax(280px, 1fr)` → 1 colonne sur mobile), en réutilisant les classes existantes du portfolio (`.card`, `.badge-row`, `.badge`, `.btn btn-primary` / `.btn btn-secondary`).
- Badges : HTML5, CSS3, JavaScript (ES6+), API TMDB.
- Boutons : « Démo en ligne → » (https://lordchro.github.io/mini-netflix-clone/) et « Code source » (https://github.com/Lordchro/mini-netflix-clone), tous deux avec `target="_blank" rel="noopener noreferrer"`.
- Vérification : équilibre des balises OK (section 4/4, div 13/13), aucun lien `_blank` sans `noopener noreferrer`. Modification locale non commitée — push à faire quand voulu.

## 🧪 Comment tester localement

```bash
# À la racine du projet (les fetch nécessitent un serveur HTTP)
python -m http.server 8000
# puis ouvrir http://localhost:8000 avec une clé valide dans js/config.js
```