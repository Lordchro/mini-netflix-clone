# Mini Netflix 🎬

Clone statique de l'interface Netflix en **HTML, CSS et JavaScript vanilla** (aucun framework, aucune dépendance), connecté à l'API [TMDB](https://www.themoviedb.org/). Déployable tel quel sur **GitHub Pages**.

## ✨ Fonctionnalités

- 🎥 **Bannière héro** : film tendance en grand format avec dégradé fondu, boutons « Lecture » (bande-annonce YouTube) et « + Ma Liste »
- 📽️ **Carrousels horizontaux** : Tendances actuelles, Populaires, Les mieux notés, Séries — avec effet zoom au survol
- 🔍 **Recherche en temps réel** (films + séries) avec debounce
- ⭐ **« Ma Liste »** persistée dans le `localStorage`
- ▶️ **Modale de bande-annonce** intégrée (YouTube)
- 📱 **100 % responsive** (desktop et mobile)
- 🌙 Thème sombre Netflix (`#141414` / `#E50914`)

## 🚀 Démarrage

1. Obtenez une clé API v3 gratuite sur <https://www.themoviedb.org/settings/api>
2. Ouvrez `js/config.js` et remplacez :
   ```js
   const TMDB_API_KEY = 'VOTRE_CLE_API';
   ```
3. Lancez un serveur local (les `fetch` nécessitent un contexte HTTP, pas `file://`) :
   ```bash
   # Python
   python -m http.server 8000
   # ou Node
   npx serve .
   ```
4. Ouvrez <http://localhost:8000>

## 🌐 Déploiement GitHub Pages

1. Poussez le projet sur GitHub
2. **Settings → Pages → Source : `main` branch / `(root)`**
3. Le site est en ligne. ⚠️ Votre clé API TMDB sera visible dans le code source (nature d'un site 100 % statique) — utilisez une clé restreinte ou un compte dédié.

## 📁 Structure

```
mini-netflix-clone/
├── index.html        # Structure de la page
├── css/
│   └── style.css     # Thème sombre Netflix + responsive
├── js/
│   ├── config.js     # Clé API + URLs TMDB
│   ├── api.js        # Fonctions fetch TMDB
│   └── app.js        # Logique d'affichage
├── .gitignore
├── README.md
└── HANDOFF.md
```

## 🔗 Crédits

Ce produit utilise l'API TMDB mais n'est pas approuvé ou certifié par TMDB.