Application web de gestion de bibliothèque — Projet JavaScript Avancé

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=flat&logo=javascript&logoColor=black)
![LocalStorage](https://img.shields.io/badge/localStorage-4CAF50?style=flat&logoColor=white)

Objectif

Développer une application web de gestion de bibliothèque en **JavaScript Vanilla** (frontend uniquement, sans framework, sans backend)

Fonctionnalités

Fonctionnalité; Description 

- Ajouter Formulaire complet avec validation (titre et auteur obligatoires)
- Consulter  Modale de détail avec toutes les métadonnées du livre 
- Modifier Pré-remplissage du formulaire avec les données existantes 
- Recherche Temps réel sur le titre, l'auteur et la catégorie 
- Filtre Par catégorie via menu déroulant dynamique 
- Pagination 8 livres par page avec navigation

- Structure du projet


ma-bibliotheque/
├── index.html          ← Page unique de l'application
├── books.xml           ← Données initiales (10 livres)
├── css/
│   └── style.css       ← Styles complets (659 lignes)
├── js/
│   └── app.js          ← Logique applicative (529 lignes)
└── assets/
    └── images/         ← Couvertures des livres

-Lancement

Prérequis
- [Visual Studio Code](https://code.visualstudio.com/)
- Extension **Live Server** (Ritwick Dey)

- Étapes

1. **Cloner le dépôt**
```bash
git clone https://github.com/Abdel-13/ma-bibliotheque.git
```

2. **Ouvrir le dossier dans VS Code**
```
Fichier → Ouvrir le dossier → sélectionner ma-bibliotheque/
```

3. **Lancer Live Server**
```
Clic droit sur index.html → "Open with Live Server"
```

4. **L'application s'ouvre automatiquement sur**
```
http://127.0.0.1:5500/index.html
```
**Live Server est obligatoire** — Le fichier `books.xml` est chargé via `fetch()` qui ne fonctionne pas avec le protocole `file://` (ouverture directe du fichier).

---

Barème d'évaluation (20 points)

| Critère | Points |
|---|---|
| CRUD (Ajouter, Modifier, Supprimer, Voir) | 6 pts |
| Recherche / Filtre | 3 pts |
| Pagination (8 livres/page) | 3 pts |
| Interface utilisateur | 6 pts |
| Qualité du code | 2 pts |
| **Total** | **20 pts** |

---

 Catalogue initial

10 livres répartis en 9 catégories : COOKING · WEB · POLITIQUE · COMPUTER · DANSE/MUSIC · SOCIALE · RESEAUX · DROIT · ENFANTS · SPORT


 Ressources

[Vidéo de démonstration](https://www.youtube.com/watch?v=JPI2mlJYO4s&t=29s)
[Ressources du projet (images + XML)](https://github.com/XMAN-MHD/ma-bibliotheque)
