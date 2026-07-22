/* ═══════════════════════════════════════════════════
   script.js — Mini-Blog "Le Carnet"
   Gestion des articles : GET, POST, DELETE via fetch
   ═══════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────
   SIMULATION DU SERVEUR (remplace un vrai backend)
   En production, supprimer les fonctions mock* et
   décommenter les blocs "CODE RÉEL" dans chaque fonction.
   ───────────────────────────────────────────────────── */

// Base de données simulée en mémoire
let articlesDB = [
  {
    id: 1,
    titre: "Bienvenue sur Le Carnet",
    auteur: "Rédacteur",
    contenu: "Ceci est un exemple d'article. Vous pouvez créer vos propres articles via le formulaire, les consulter ici, et les supprimer. Toutes les opérations passent par fetch() en JavaScript.",
    date: new Date().toISOString()
  }
];
let nextId = 2;

/** Simule un délai réseau réaliste (100–400 ms) */
function delaiReseau() {
  return new Promise(res => setTimeout(res, 100 + Math.random() * 300));
}

/** Simule GET /api/articles */
async function mockGET() {
  await delaiReseau();
  return { ok: true, status: 200, data: [...articlesDB] };
}

/** Simule POST /api/articles */
async function mockPOST(body) {
  await delaiReseau();
  if (!body.titre || !body.auteur || !body.contenu) {
    return { ok: false, status: 400, data: { error: "Tous les champs sont obligatoires" } };
  }
  const nouvelArticle = { id: nextId++, ...body, date: new Date().toISOString() };
  articlesDB.unshift(nouvelArticle);
  return { ok: true, status: 201, data: nouvelArticle };
}

/** Simule DELETE /api/articles/:id */
async function mockDELETE(id) {
  await delaiReseau();
  const index = articlesDB.findIndex(a => a.id === id);
  if (index === -1) return { ok: false, status: 404, data: { error: "Article non trouvé" } };
  articlesDB.splice(index, 1);
  return { ok: true, status: 200, data: { message: "Article supprimé" } };
}

/* ═══════════════════════════════════════════════════
   CONFIGURATION
   ═══════════════════════════════════════════════════ */
const API_URL = "/api/articles"; // URL du vrai serveur (Node.js/Express)

/* ═══════════════════════════════════════════════════
   UTILITAIRES
   ═══════════════════════════════════════════════════ */

/** Enregistre une ligne dans le journal des requêtes HTTP */
function logRequete(method, url, status) {
  const log = document.getElementById('networkLog');
  const isOk = status < 400;
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `
    <span class="method">${method}</span>
    <span style="color:#8a7a6a"> ${url}</span>
    → <span class="${isOk ? 'status-ok' : 'status-err'}">${status}</span>
    <span style="color:#aaa"> ${new Date().toLocaleTimeString()}</span>
  `;
  log.prepend(entry);
  // Garde seulement les 10 dernières entrées
  while (log.children.length > 10) log.removeChild(log.lastChild);
}

/** Affiche une notification toast (succès ou erreur) */
function showNotif(msg, type = 'success') {
  const container = document.getElementById('notifContainer');
  const notif = document.createElement('div');
  notif.className = `notif ${type}`;
  notif.textContent = msg;
  container.appendChild(notif);
  setTimeout(() => notif.remove(), 3000);
}

/** Active / désactive la barre de chargement */
function setLoading(on) {
  document.getElementById('loading').style.display = on ? 'block' : 'none';
}

/** Échappe les caractères HTML pour éviter les injections XSS */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/** Formate une date ISO en français (ex : 12 mai 2026, 14:35) */
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

/* ═══════════════════════════════════════════════════
   CHARGER LES ARTICLES — fetch GET /api/articles
   ═══════════════════════════════════════════════════ */
async function chargerArticles() {
  setLoading(true);
  try {
    // ╔═ CODE RÉEL — décommenter pour un vrai serveur ═╗
    // const response = await fetch(API_URL);
    // if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // const articles = await response.json();

    // ╔═ SIMULATION ═╗
    const reponse = await mockGET();
    logRequete('GET', API_URL, reponse.status);
    const articles = reponse.data;

    afficherArticles(articles);
  } catch (err) {
    showNotif("Erreur de connexion au serveur", 'error');
    console.error("Erreur GET :", err);
  } finally {
    setLoading(false);
  }
}

/* ═══════════════════════════════════════════════════
   PUBLIER UN ARTICLE — fetch POST /api/articles
   ═══════════════════════════════════════════════════ */
async function publierArticle() {
  const titre   = document.getElementById('titre').value.trim();
  const auteur  = document.getElementById('auteur').value.trim();
  const contenu = document.getElementById('contenu').value.trim();

  // Validation côté client (avant d'envoyer la requête)
  if (!titre || !auteur || !contenu) {
    showNotif("Veuillez remplir tous les champs", 'error');
    return;
  }

  const btn = document.getElementById('btnPublier');
  btn.disabled = true;
  btn.textContent = "Envoi en cours…";

  try {
    // ╔═ CODE RÉEL — décommenter pour un vrai serveur ═╗
    // const response = await fetch(API_URL, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ titre, auteur, contenu })
    // });
    // const data = await response.json();
    // if (!response.ok) throw new Error(data.error);

    // ╔═ SIMULATION ═╗
    const reponse = await mockPOST({ titre, auteur, contenu });
    logRequete('POST', API_URL, reponse.status);
    if (!reponse.ok) throw new Error(reponse.data.error);

    // Succès : vider le formulaire et recharger la liste
    document.getElementById('titre').value   = '';
    document.getElementById('auteur').value  = '';
    document.getElementById('contenu').value = '';

    showNotif("Article publié avec succès ✦");
    await chargerArticles();

  } catch (err) {
    showNotif(err.message || "Erreur lors de la publication", 'error');
    console.error("Erreur POST :", err);
  } finally {
    btn.disabled = false;
    btn.textContent = "✦ Publier l'article";
  }
}

/* ═══════════════════════════════════════════════════
   SUPPRIMER UN ARTICLE — fetch DELETE /api/articles/:id
   ═══════════════════════════════════════════════════ */
async function supprimerArticle(id) {
  if (!confirm("Supprimer cet article définitivement ?")) return;

  try {
    // ╔═ CODE RÉEL — décommenter pour un vrai serveur ═╗
    // const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    // if (!response.ok) throw new Error("Suppression échouée");

    // ╔═ SIMULATION ═╗
    const reponse = await mockDELETE(id);
    logRequete('DELETE', `${API_URL}/${id}`, reponse.status);
    if (!reponse.ok) throw new Error(reponse.data.error);

    showNotif("Article supprimé");
    await chargerArticles(); // Recharge depuis le "serveur"

  } catch (err) {
    showNotif(err.message || "Erreur lors de la suppression", 'error');
    console.error("Erreur DELETE :", err);
  }
}

/* ═══════════════════════════════════════════════════
   AFFICHER LES ARTICLES dans le DOM
   ═══════════════════════════════════════════════════ */
function afficherArticles(articles) {
  const feed  = document.getElementById('feed');
  const count = document.getElementById('articleCount');

  count.textContent = `${articles.length} article(s)`;

  if (articles.length === 0) {
    feed.innerHTML = `
      <div class="empty-state">
        <div class="big">∅</div>
        <p>Aucun article pour le moment.<br>Soyez le premier à écrire !</p>
      </div>`;
    return;
  }

  feed.innerHTML = articles.map(article => `
    <div class="article-card" id="article-${article.id}">
      <div class="card-header">
        <h3>${escapeHTML(article.titre)}</h3>
        <button class="btn-delete" onclick="supprimerArticle(${article.id})">
          Supprimer
        </button>
      </div>
      <div class="card-body">${escapeHTML(article.contenu)}</div>
      <div class="card-footer">
        <span class="card-author">— ${escapeHTML(article.auteur)}</span>
        <span class="card-meta">${formatDate(article.date)}</span>
      </div>
    </div>
  `).join('');
}

/* ═══════════════════════════════════════════════════
   INITIALISATION au chargement de la page
   ═══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Affiche la date du jour dans le header
  document.getElementById('dateStrip').textContent =
    new Date().toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

  // Chargement initial des articles
  chargerArticles();
});
