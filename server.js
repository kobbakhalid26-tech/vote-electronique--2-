/**
 * ============================================
 *  SERVER.JS - API REST avec Express.js
 *  MIAGE Cergy Pontoise - Vote Électronique
 *
 *  Technologies : Node.js + Express.js + SQLite (sql.js)
 *  Stockage : SQLite (100% JavaScript - aucun prérequis C++)
 * ============================================
 */

const express = require('express');
const path = require('path');
const { initDatabase, queryAll, queryOne, run } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques du frontend
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
//       API REST - CANDIDATS
// ==========================================

// GET /api/candidats — Récupérer tous les candidats
app.get('/api/candidats', (req, res) => {
  try {
    const candidats = queryAll('SELECT * FROM candidats');
    res.json({ success: true, data: candidats });
  } catch (error) {
    console.error('Erreur:', error.message);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/candidats/:id — Récupérer un candidat par ID
app.get('/api/candidats/:id', (req, res) => {
  try {
    const candidat = queryOne('SELECT * FROM candidats WHERE id = ?', [req.params.id]);
    if (!candidat) {
      return res.status(404).json({ success: false, message: 'Candidat non trouvé' });
    }
    res.json({ success: true, data: candidat });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ==========================================
//       API REST - VOTE
// ==========================================

// POST /api/vote/verifier — Vérifier l'identité d'un étudiant
app.post('/api/vote/verifier', (req, res) => {
  try {
    const { identifiant } = req.body;
    if (!identifiant) {
      return res.json({ success: false, message: "Veuillez entrer votre identifiant." });
    }

    const etudiant = queryOne('SELECT * FROM etudiants WHERE identifiant = ?', [identifiant]);

    if (!etudiant) {
      return res.json({ success: false, message: 'Identifiant étudiant non reconnu.' });
    }

    if (etudiant.a_vote === 1) {
      return res.json({ success: false, message: 'Vous avez déjà voté. Un seul vote est autorisé.' });
    }

    res.json({ success: true, data: etudiant });

  } catch (error) {
    console.error('Erreur:', error.message);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/vote — Enregistrer un vote
app.post('/api/vote', (req, res) => {
  try {
    const { etudiant_id, candidat_id } = req.body;

    // Vérifier l'étudiant
    const etudiant = queryOne('SELECT * FROM etudiants WHERE id = ?', [etudiant_id]);
    if (!etudiant) {
      return res.status(404).json({ success: false, message: 'Étudiant non trouvé.' });
    }

    if (etudiant.a_vote === 1) {
      return res.status(403).json({ success: false, message: 'Cet étudiant a déjà voté.' });
    }

    // Vérifier le candidat
    const candidat = queryOne('SELECT * FROM candidats WHERE id = ?', [candidat_id]);
    if (!candidat) {
      return res.status(404).json({ success: false, message: 'Candidat non trouvé.' });
    }

    // Enregistrer le vote
    run('INSERT INTO votes (etudiant_id, candidat_id) VALUES (?, ?)', [etudiant_id, candidat_id]);
    // Marquer l'étudiant comme ayant voté
    run('UPDATE etudiants SET a_vote = 1 WHERE id = ?', [etudiant_id]);

    res.json({ success: true, message: 'Votre vote a été enregistré avec succès ! Merci de votre participation.' });

  } catch (error) {
    console.error('Erreur:', error.message);
    res.status(500).json({ success: false, message: 'Erreur serveur lors du vote.' });
  }
});

// ==========================================
//       API REST - RÉSULTATS
// ==========================================

// GET /api/resultats — Récupérer les résultats des votes
app.get('/api/resultats', (req, res) => {
  try {
    const resultats = queryAll(`
      SELECT
        c.id,
        c.nom,
        c.programme,
        c.photo,
        COUNT(v.id) AS nombre_votes
      FROM candidats c
      LEFT JOIN votes v ON c.id = v.candidat_id
      GROUP BY c.id
      ORDER BY nombre_votes DESC
    `);

    const totalVotes = queryOne('SELECT COUNT(*) as total FROM votes').total;
    const totalEtudiants = queryOne('SELECT COUNT(*) as total FROM etudiants').total;
    const votesExprimes = queryOne('SELECT COUNT(*) as total FROM etudiants WHERE a_vote = 1').total;

    res.json({
      success: true,
      data: {
        resultats,
        totalVotes,
        totalEtudiants,
        votesExprimes,
        tauxParticipation: totalEtudiants > 0
          ? ((votesExprimes / totalEtudiants) * 100).toFixed(1)
          : 0
      }
    });

  } catch (error) {
    console.error('Erreur:', error.message);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ==========================================
//       PAGE PRINCIPALE
// ==========================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ==========================================
//       DÉMARRAGE DU SERVEUR
// ==========================================

// Initialiser la BDD (async car sql.js charge le WASM) puis démarrer le serveur
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════════╗');
    console.log('  ║   SYSTÈME DE VOTE ÉLECTRONIQUE               ║');
    console.log('  ║   MIAGE Cergy Pontoise                       ║');
    console.log('  ║                                               ║');
    console.log(`  ║   Serveur démarré sur : http://localhost:${PORT}    ║`);
    console.log('  ║   Appuyez sur Ctrl+C pour arrêter            ║');
    console.log('  ╚══════════════════════════════════════════════╝');
    console.log('');
  });
}).catch(err => {
  console.error('Impossible de démarrer le serveur:', err.message);
  process.exit(1);
});
