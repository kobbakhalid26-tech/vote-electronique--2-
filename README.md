# 🗳️ Système de Vote Électronique

**MIAGE Cergy Pontoise - Module : Programmation Client-Serveur**
**Filière : TIS - Informatique - 2ème Année (2022/2023)**

---

## 📋 Description

Application web de vote électronique permettant aux étudiants de consulter les candidats, déclencher leur vote et visualiser les résultats en temps réel.

## 🛠️ Technologies utilisées

| Technologie | Rôle |
|---|---|
| **HTML5** | Structure des pages |
| **CSS3** | Mise en page responsive (Mobile, Tablette, Desktop) |
| **JavaScript (Vanilla JS)** | Logique frontend (fetch API, DOM) |
| **Node.js + Express.js** | Serveur backend et API REST |
| **SQLite (better-sqlite3)** | Base de données de stockage |

## 🚀 Installation et Exécution

### Prérequis
- **Node.js** (version 16 ou supérieure) — [Télécharger Node.js](https://nodejs.org/)

### Étapes

1. **Ouvrir le projet dans Visual Studio Code**
   ```
   Fichier > Ouvrir le dossier > sélectionner le dossier "vote-electronique"
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Démarrer le serveur**
   ```bash
   npm start
   ```
   Ou en mode développement (rechargement automatique) :
   ```bash
   npm run dev
   ```

4. **Ouvrir le navigateur**
   Accédez à : **http://localhost:3000**

## 📡 API REST

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/candidats` | Récupérer tous les candidats |
| `GET` | `/api/candidats/:id` | Récupérer un candidat par ID |
| `POST` | `/api/vote/verifier` | Vérifier un étudiant (corps : `{ identifiant }`) |
| `POST` | `/api/vote` | Enregistrer un vote (corps : `{ etudiant_id, candidat_id }`) |
| `GET` | `/api/resultats` | Récupérer les résultats avec statistiques |

## 🔐 Identifiants de test

| Identifiant | Nom |
|---|---|
| ETU001 | Youssef MARTIN |
| ETU002 | Leila DUMONT |
| ETU003 | Mohamed BERNARD |
| ETU004 | Amina PETIT |
| ETU005 | Omar LEROY |
| ETU006 | Nadia MOREAU |
| ETU007 | Rachid SIMON |
| ETU008 | Houda LEBRUN |
| ETU009 | Ali DUBOIS |
| ETU010 | Khadija THOMAS |

## 📱 Responsive Design

L'application est conçue pour fonctionner sur :
- 🖥️ **Ordinateur** (grille de 4 colonnes)
- 📱 **Tablette** (grille adaptative)
- 📲 **Smartphone** (affichage en colonne)

## 📁 Structure du projet

```
vote-electronique/
├── server.js              # Serveur Express principal
├── database.js            # Configuration SQLite
├── package.json           # Dépendances du projet
├── data/
│   └── vote.db            # Base de données SQLite (créée automatiquement)
├── public/
│   ├── index.html         # Page principale
│   ├── css/
│   │   └── style.css      # Feuille de styles CSS3 responsive
│   ├── js/
│   │   └── app.js         # Logique frontend Vanilla JS
│   └── images/
│       ├── candidat1.png  # Photos des candidats (placeholders)
│       ├── candidat2.png
│       ├── candidat3.png
│       └── candidat4.png
└── README.md
```
