/* ============================================
   SYSTÈME DE VOTE ÉLECTRONIQUE - JavaScript
   MIAGE Cergy Pontoise
   Vanilla JS - Client-Serveur
   ============================================ */

// ==========================================
//  VARIABLES GLOBALES
// ==========================================
const API_BASE = ''; // Même domaine => pas besoin de préfixe

let etudiantCourant = null;   // { id, identifiant, nom }
let candidatSelectionne = null; // { id, nom, programme }
let tousLesCandidats = [];    // Cache des candidats

// ==========================================
//  INITIALISATION AU CHARGEMENT DE LA PAGE
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  chargerCandidats();
});

// ==========================================
//  NAVIGATION ENTRE PAGES
// ==========================================
function showPage(pageName) {
  // Masquer toutes les pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Afficher la page demandée
  const page = document.getElementById('page-' + pageName);
  if (page) page.classList.add('active');

  // Mettre à jour la navigation
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.querySelector(`.nav-btn[data-page="${pageName}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  // Fermer le menu mobile
  document.querySelector('.nav').classList.remove('open');

  // Charger les données si nécessaire
  if (pageName === 'candidats') chargerCandidats();
  if (pageName === 'resultats') chargerResultats();

  // Réinitialiser le formulaire de vote
  if (pageName === 'vote') resetVoteForm();
}

// Toggle menu mobile
function toggleMenu() {
  document.querySelector('.nav').classList.toggle('open');
}

// ==========================================
//  API : CHARGEMENT DES CANDIDATS
// ==========================================
async function chargerCandidats() {
  const grid = document.getElementById('candidats-grid');
  grid.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <p>Chargement des candidats...</p>
    </div>
  `;

  try {
    const response = await fetch(`${API_BASE}/api/candidats`);
    const result = await response.json();

    if (!result.success) {
      throw new Error('Erreur lors du chargement');
    }

    tousLesCandidats = result.data;
    afficherCandidats(result.data);

  } catch (error) {
    grid.innerHTML = `
      <div class="loading-spinner">
        <p style="color: var(--danger);">❌ Impossible de charger les candidats. Vérifiez que le serveur est démarré.</p>
      </div>
    `;
    console.error('Erreur:', error);
  }
}

// Afficher les cartes des candidats sur la page candidats
function afficherCandidats(candidats) {
  const grid = document.getElementById('candidats-grid');

  if (candidats.length === 0) {
    grid.innerHTML = '<p>Aucun candidat inscrit pour le moment.</p>';
    return;
  }

  grid.innerHTML = candidats.map(c => `
    <div class="candidat-card">
      <div class="candidat-photo">
        <img src="/images/${c.photo}" alt="Photo de ${c.nom}"
             onerror="this.parentElement.innerHTML='👤'">
      </div>
      <div class="candidat-info">
        <div class="candidat-nom">${escapeHtml(c.nom)}</div>
        <div class="candidat-programme">${escapeHtml(c.programme)}</div>
        <button class="btn btn-primary btn-full" onclick="allerVoter()">
          ✅ Voter pour ce candidat
        </button>
      </div>
    </div>
  `).join('');
}

// Aller directement à la page de vote
function allerVoter() {
  showPage('vote');
}

// ==========================================
//  VOTE : ÉTAPE 1 - IDENTIFICATION
// ==========================================
async function verifierEtudiant() {
  const identifiantInput = document.getElementById('identifiant');
  const identifiant = identifiantInput.value.trim();
  const msgDiv = document.getElementById('msg-identification');

  if (!identifiant) {
    afficherMessage(msgDiv, "Veuillez entrer votre identifiant étudiant.", 'error');
    identifiantInput.focus();
    return;
  }

  msgDiv.className = 'message show info';
  msgDiv.textContent = 'Vérification en cours...';

  try {
    const response = await fetch(`${API_BASE}/api/vote/verifier`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifiant })
    });

    const result = await response.json();

    if (!result.success) {
      afficherMessage(msgDiv, result.message, 'error');
      return;
    }

    // Étudiant trouvé et n'a pas voté
    etudiantCourant = result.data;
    afficherMessage(msgDiv, `Bienvenue ${etudiantCourant.nom} ! Vous pouvez maintenant voter.`, 'success');

    // Passer à l'étape 2 après un court délai
    setTimeout(() => afficherEtapeSelection(), 1000);

  } catch (error) {
    afficherMessage(msgDiv, "Erreur de connexion au serveur. Veuillez réessayer.", 'error');
    console.error('Erreur:', error);
  }
}

// Permettre la soumission avec la touche Entrée
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const step1 = document.getElementById('step-identification');
    if (step1 && step1.classList.contains('active')) {
      verifierEtudiant();
    }
  }
});

// ==========================================
//  VOTE : ÉTAPE 2 - SÉLECTION DU CANDIDAT
// ==========================================
function afficherEtapeSelection() {
  // Masquer étape 1
  document.getElementById('step-identification').classList.remove('active');
  // Afficher étape 2
  document.getElementById('step-selection').classList.add('active');

  // Info étudiant
  document.getElementById('etudiant-info').textContent =
    `Étudiant : ${etudiantCourant.nom} (${etudiantCourant.identifiant})`;

  // Charger la liste des candidats à voter
  if (tousLesCandidats.length === 0) {
    chargerCandidatsPourVote();
  } else {
    afficherCandidatsPourVote(tousLesCandidats);
  }
}

async function chargerCandidatsPourVote() {
  try {
    const response = await fetch(`${API_BASE}/api/candidats`);
    const result = await response.json();
    if (result.success) {
      tousLesCandidats = result.data;
      afficherCandidatsPourVote(result.data);
    }
  } catch (error) {
    console.error('Erreur:', error);
  }
}

function afficherCandidatsPourVote(candidats) {
  const list = document.getElementById('candidats-vote-list');
  list.innerHTML = candidats.map(c => `
    <div class="candidat-vote-item" onclick="selectionnerCandidat(${c.id}, '${escapeHtml(c.nom)}')" data-id="${c.id}">
      <div class="candidat-vote-avatar">👤</div>
      <div>
        <div class="candidat-vote-name">${escapeHtml(c.nom)}</div>
        <div class="candidat-vote-programme">${escapeHtml(c.programme).substring(0, 80)}...</div>
      </div>
      <div class="candidat-vote-radio"></div>
    </div>
  `).join('');
}

function selectionnerCandidat(id, nom) {
  candidatSelectionne = { id, nom };

  // Mettre à jour l'UI
  document.querySelectorAll('.candidat-vote-item').forEach(item => {
    item.classList.remove('selected');
    if (parseInt(item.dataset.id) === id) {
      item.classList.add('selected');
    }
  });

  // Passer à la confirmation après un court délai
  setTimeout(() => afficherEtapeConfirmation(), 500);
}

// ==========================================
//  VOTE : ÉTAPE 3 - CONFIRMATION
// ==========================================
function afficherEtapeConfirmation() {
  document.getElementById('step-selection').classList.remove('active');
  document.getElementById('step-confirmation').classList.add('active');

  document.getElementById('confirmation-details').innerHTML = `
    <div class="confirmation-candidat">${escapeHtml(candidatSelectionne.nom)}</div>
    <div class="confirmation-etudiant">
      Vote de : ${escapeHtml(etudiantCourant.nom)} (${etudiantCourant.identifiant})
    </div>
  `;
}

function retourSelection() {
  document.getElementById('step-confirmation').classList.remove('active');
  document.getElementById('step-selection').classList.add('active');
  candidatSelectionne = null;
}

// ==========================================
//  VOTE : ENREGISTREMENT DU VOTE
// ==========================================
async function confirmerVote() {
  if (!etudiantCourant || !candidatSelectionne) return;

  try {
    const response = await fetch(`${API_BASE}/api/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        etudiant_id: etudiantCourant.id,
        candidat_id: candidatSelectionne.id
      })
    });

    const result = await response.json();

    if (!result.success) {
      alert('Erreur : ' + result.message);
      return;
    }

    // Afficher le message de succès
    document.getElementById('step-confirmation').classList.remove('active');
    document.getElementById('step-succes').classList.add('active');
    document.getElementById('message-succes').textContent = result.message;

  } catch (error) {
    alert("Erreur de connexion au serveur lors de l'enregistrement du vote.");
    console.error('Erreur:', error);
  }
}

// ==========================================
//  RÉSULTATS
// ==========================================
async function chargerResultats() {
  const list = document.getElementById('resultats-list');
  list.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <p>Chargement des résultats...</p>
    </div>
  `;

  try {
    const response = await fetch(`${API_BASE}/api/resultats`);
    const result = await response.json();

    if (!result.success) throw new Error('Erreur');

    afficherResultats(result.data);

  } catch (error) {
    list.innerHTML = `
      <div class="loading-spinner">
        <p style="color: var(--danger);">❌ Impossible de charger les résultats.</p>
      </div>
    `;
    console.error('Erreur:', error);
  }
}

function afficherResultats(data) {
  // Mettre à jour les statistiques
  document.getElementById('stat-total-votes').textContent = data.votesExprimes;
  document.getElementById('stat-total-etudiants').textContent = data.totalEtudiants;
  document.getElementById('stat-taux').textContent = data.tauxParticipation + '%';

  const list = document.getElementById('resultats-list');

  if (data.resultats.length === 0 || data.totalVotes === 0) {
    list.innerHTML = '<p>Aucun vote enregistré pour le moment.</p>';
    return;
  }

  list.innerHTML = data.resultats.map((c, index) => {
    const pourcentage = ((c.nombre_votes / data.totalVotes) * 100).toFixed(1);
    let rankClass = 'other';
    if (index === 0) rankClass = 'first';
    else if (index === 1) rankClass = 'second';
    else if (index === 2) rankClass = 'third';

    return `
      <div class="resultat-item">
        <div class="resultat-rank ${rankClass}">${index + 1}</div>
        <div class="resultat-info">
          <div class="resultat-nom">${escapeHtml(c.nom)}</div>
          <div class="resultat-bar-container">
            <div class="resultat-bar" style="width: ${pourcentage}%"></div>
          </div>
        </div>
        <div class="resultat-votes">
          <div class="resultat-count">${c.nombre_votes}</div>
          <div class="resultat-pourcent">${pourcentage}%</div>
        </div>
      </div>
    `;
  }).join('');
}

function voirResultats() {
  showPage('resultats');
}

// ==========================================
//  UTILITAIRES
// ==========================================

// Réinitialiser le formulaire de vote
function resetVoteForm() {
  etudiantCourant = null;
  candidatSelectionne = null;

  document.getElementById('identifiant').value = '';
  document.getElementById('msg-identification').className = 'message';

  document.querySelectorAll('.vote-step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-identification').classList.add('active');
}

// Afficher un message dans un conteneur
function afficherMessage(element, text, type) {
  element.textContent = text;
  element.className = `message show ${type}`;
}

// Échapper le HTML pour prévenir les injections XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
