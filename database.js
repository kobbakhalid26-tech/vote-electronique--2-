/**
 * ============================================
 *  DATABASE.JS - SQLite via sql.js (100% JavaScript)
 *  MIAGE Cergy Pontoise - Vote Électronique
 * ============================================
 *
 *  sql.js = SQLite compilé en WebAssembly.
 *  ZERO compilation C++ requise. Fonctionne partout.
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'vote.db');

let db = null;

// Créer le dossier data/ s'il n'existe pas
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

/**
 * Charger ou créer la base SQLite
 */
async function initDatabase() {
  const SQL = await initSqlJs();

  // Charger une base existante ou en créer une nouvelle
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // ---- Création des tables ----
  db.run(`
    CREATE TABLE IF NOT EXISTS candidats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      programme TEXT NOT NULL,
      photo TEXT DEFAULT 'default.png'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS etudiants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identifiant TEXT UNIQUE NOT NULL,
      nom TEXT NOT NULL,
      a_vote INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      etudiant_id INTEGER NOT NULL,
      candidat_id INTEGER NOT NULL,
      date_vote DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---- Données de démonstration ----
  const candidatCount = queryOne("SELECT COUNT(*) as count FROM candidats");
  if (candidatCount.count === 0) {
    const candidats = [
      { nom: 'Ahmed BENALI', programme: 'Modernisation de la plateforme pédagogique en ligne. Mise en place de tutorats entre étudiants. Amélioration de la communication avec les professeurs via un forum dédié.', photo: 'candidat1.png' },
      { nom: 'Fatima ZAHRA EL AMRANI', programme: "Création d'un espace de coworking étudiant. Organisation de workshops hebdomadaires sur les technologies du web. Développement d'une application mobile pour la vie étudiante.", photo: 'candidat2.png' },
      { nom: 'Karim OUSSAMA', programme: "Renforcement des partenariats avec les entreprises pour les stages. Mise en place d'un système de mentorat avec les alumni. Création d'un club de programmation compétitive.", photo: 'candidat3.png' },
      { nom: 'Sara IDRISSI', programme: "Digitalisation complète des processus administratifs étudiants. Mise en place de visioconférences pour les cours en distanciel. Création d'une bibliothèque numérique collaborative.", photo: 'candidat4.png' }
    ];
    for (const c of candidats) {
      db.run("INSERT INTO candidats (nom, programme, photo) VALUES (?, ?, ?)", [c.nom, c.programme, c.photo]);
    }
  }

  const etudiantCount = queryOne("SELECT COUNT(*) as count FROM etudiants");
  if (etudiantCount.count === 0) {
    const etudiants = [
      { identifiant: 'ETU001', nom: 'Youssef MARTIN' },
      { identifiant: 'ETU002', nom: 'Leila DUMONT' },
      { identifiant: 'ETU003', nom: 'Mohamed BERNARD' },
      { identifiant: 'ETU004', nom: 'Amina PETIT' },
      { identifiant: 'ETU005', nom: 'Omar LEROY' },
      { identifiant: 'ETU006', nom: 'Nadia MOREAU' },
      { identifiant: 'ETU007', nom: 'Rachid SIMON' },
      { identifiant: 'ETU008', nom: 'Houda LEBRUN' },
      { identifiant: 'ETU009', nom: 'Ali DUBOIS' },
      { identifiant: 'ETU010', nom: 'Khadija THOMAS' }
    ];
    for (const e of etudiants) {
      db.run("INSERT INTO etudiants (identifiant, nom) VALUES (?, ?)", [e.identifiant, e.nom]);
    }
  }

  sauvegarder();
  console.log('✅ Base de données SQLite initialisée avec succès !');
}

// ==========================================
//  UTILITAIRES DE REQUÊTE
// ==========================================

/** SELECT avec paramètres — retourne un tableau d'objets */
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

/** SELECT avec paramètres — retourne un seul objet */
function queryOne(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let row = null;
  if (stmt.step()) {
    row = stmt.getAsObject();
  }
  stmt.free();
  return row;
}

/** INSERT / UPDATE / DELETE — retourne { changes } */
function run(sql, params = []) {
  db.run(sql, params);
  sauvegarder();
}

/** Sauvegarder la base en fichier */
function sauvegarder() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

module.exports = { initDatabase, queryAll, queryOne, run, sauvegarder };
