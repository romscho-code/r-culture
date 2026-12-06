// Dessin en équipe : dans chaque équipe, un joueur dessine (trait noir seulement) et les autres devinent le mot.
// Tout est décidé par le serveur : le mot n'est envoyé qu'au dessinateur, et les propositions sont vérifiées ici.
const DUREE_MAX = 120;
const MOTS = ("chat chien maison soleil lune arbre fleur voiture vélo avion bateau train poisson oiseau cheval vache cochon lapin escargot araignée papillon " +
  "pomme banane fraise cerise pizza gâteau glace fromage œuf pain bouteille verre tasse assiette fourchette couteau chaise table lit porte fenêtre clé " +
  "lunettes chapeau chaussure chaussette pantalon robe parapluie montre téléphone ordinateur livre crayon ballon guitare piano tambour étoile nuage " +
  "pluie neige montagne plage volcan château pont tour fusée robot dragon pirate fantôme sorcière requin tortue girafe éléphant serpent grenouille").split(" ");

const sansAccent = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function dist(a, b) {                              // distance d'édition simple
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function bonneReponse(essai, mot) {
  const a = sansAccent(essai), b = sansAccent(mot);
  if (!a) return false;
  const sansArt = a.replace(/^(le|la|les|un|une|l)(?=.{3,})/, "");
  return a === b || sansArt === b || (b.length >= 5 && (dist(a, b) <= 1 || dist(sansArt, b) <= 1));
}
function melanger(l) { const t = l.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }

// equipes : [{ nom, membres: [{id, nom}] }, ...]
function creer(equipes, debut) {
  const mots = melanger(MOTS);
  return {
    debut, fin: debut + DUREE_MAX * 1000, fini: false, sortie: [],
    eq: equipes.map((e, k) => ({ k, nom: e.nom, membres: e.membres, tour: 0, motIdx: k * 40, mot: null, score: 0, essais: [], nTraits: 0 })),
    mots
  };
}
const motDe = (g, e) => g.mots[e.motIdx % g.mots.length];
const dessinateur = e => e.membres[e.tour % e.membres.length];
const equipeDe = (g, id) => g.eq.find(e => e.membres.some(m => m.id === id));

function nouveauMot(g, e, rotation) {
  if (rotation) e.tour++;
  e.motIdx++; e.mot = motDe(g, e); e.essais = []; e.nTraits = 0;
  const d = dessinateur(e);
  g.sortie.push({ eq: e.k, data: { k: "efface" } });
  g.sortie.push({ id: d.id, data: { k: "mot", mot: e.mot } });
}
function demarrer(g) { for (const e of g.eq) { e.mot = motDe(g, e); g.sortie.push({ id: dessinateur(e).id, data: { k: "mot", mot: e.mot } }); } g.lance = true; }

function entree(g, id, corps) {
  const now = Date.now();
  if (g.fini || now < g.debut || now > g.fin) return;
  const e = equipeDe(g, id); if (!e) return;
  const d = dessinateur(e);
  if (corps.a === "trace" && d.id === id) {
    const pts = (Array.isArray(corps.pts) ? corps.pts : []).slice(0, 80).map(p => [Math.max(0, Math.min(640, +p[0] || 0)), Math.max(0, Math.min(400, +p[1] || 0))]);
    if (!pts.length || e.nTraits > 4000) return;
    e.nTraits += pts.length;
    g.sortie.push({ eq: e.k, sauf: id, data: { k: "trace", pts, nouveau: !!corps.nouveau, gomme: !!corps.gomme } });
  } else if (corps.a === "effacer" && d.id === id) {
    g.sortie.push({ eq: e.k, sauf: id, data: { k: "efface" } });
  } else if (corps.a === "passer" && d.id === id) {
    nouveauMot(g, e, true);
    g.sortie.push({ eq: e.k, data: { k: "info", texte: `${d.nom} a passé le mot` } });
  } else if (corps.a === "deviner" && d.id !== id) {
    const essai = String(corps.t || "").slice(0, 30).trim(); if (!essai) return;
    const nom = (e.membres.find(m => m.id === id) || {}).nom;
    if (bonneReponse(essai, e.mot)) {
      e.score++;
      g.sortie.push({ eq: e.k, data: { k: "trouve", mot: e.mot, par: nom } });
      nouveauMot(g, e, true);
    } else {
      e.essais.push(nom + " : " + essai); if (e.essais.length > 6) e.essais.shift();
    }
  }
}
function maj(g) { if (!g.fini && Date.now() >= g.fin) g.fini = true; }
function etatEquipe(g, e) {
  return { k: "etat", eq: e.k, dessinateur: dessinateur(e).id, longueur: e.mot ? e.mot.length : 0, essais: e.essais, reste: Math.max(0, g.fin - Date.now()), debut: g.debut,
    equipes: g.eq.map(x => ({ nom: x.nom, score: x.score })), fini: g.fini };
}
function scores(g) { return new Map(g.eq.flatMap(e => e.membres.map(m => [m.id, e.score]))); }
module.exports = { creer, demarrer, entree, maj, etatEquipe, scores, DUREE_MAX };
