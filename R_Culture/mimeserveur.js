// Mimes et indices (en équipe) : un joueur voit un mot secret et le fait deviner par écrit, sans jamais le citer ; ses coéquipiers proposent.
// Le serveur décide de tout : le mot n'est envoyé qu'à celui qui fait deviner, et les indices interdits sont refusés.
const DUREE_MAX = 120;
const MOTS = ("pizza vélo dentiste pirate cowboy trampoline parapluie volcan astronaute crocodile cinéma boulanger piscine bibliothèque montgolfière sorcière " +
  "ordinateur anniversaire cuisinier football tonnerre déménagement aspirateur hérisson fantôme château pyjama champignon dinosaure lunettes balançoire " +
  "bouteille carnaval hôpital igloo kangourou licorne moustache natation orchestre pingouin quarantaine radiateur saucisson tornade ventilateur zèbre " +
  "marathon cactus escalier flamant girafe hamburger invitation jonglage kayak labyrinthe magicien nuage ouragan pompier sandwich tableau violon").split(" ");

const sansAccent = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "");
const compact = t => sansAccent(t).replace(/ /g, "");
function dist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function bonneReponse(essai, mot) {
  const a = compact(essai), b = compact(mot);
  if (!a) return false;
  const sansArt = a.replace(/^(le|la|les|un|une|l)(?=.{3,})/, "");
  return a === b || sansArt === b || (b.length >= 5 && (dist(a, b) <= 1 || dist(sansArt, b) <= 1));
}
function indiceInterdit(indice, mot) {                   // l'indice ne doit pas contenir le mot (ni sa racine)
  const m = compact(mot), racine = m.length >= 6 ? m.slice(0, Math.ceil(m.length * 0.7)) : m;
  const mots = sansAccent(indice).split(" ").filter(Boolean);
  return compact(indice).includes(racine) || mots.some(w => w.length >= 4 && (m.includes(w) && w.length >= m.length - 1));
}
const melanger = l => { const t = l.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

function creer(equipes, debut) {
  const mots = melanger(MOTS);
  return { debut, fin: debut + DUREE_MAX * 1000, fini: false, sortie: [], mots,
    eq: equipes.map((e, k) => ({ k, nom: e.nom, membres: e.membres, tour: 0, motIdx: k * 30, mot: null, score: 0, essais: [], indices: [], passes: 0 })) };
}
const motDe = (g, e) => g.mots[e.motIdx % g.mots.length];
const meneur = e => e.membres[e.tour % e.membres.length];
const equipeDe = (g, id) => g.eq.find(e => e.membres.some(m => m.id === id));
function nouveauMot(g, e) {
  e.tour++; e.motIdx++; e.mot = motDe(g, e); e.essais = []; e.indices = [];
  g.sortie.push({ id: meneur(e).id, data: { k: "mot", mot: e.mot } });
}
function demarrer(g) { for (const e of g.eq) { e.mot = motDe(g, e); g.sortie.push({ id: meneur(e).id, data: { k: "mot", mot: e.mot } }); } g.lance = true; }

function entree(g, id, c) {
  const now = Date.now();
  if (g.fini || now < g.debut || now > g.fin) return;
  const e = equipeDe(g, id); if (!e) return;
  const m = meneur(e), nom = (e.membres.find(x => x.id === id) || {}).nom;
  if (c.a === "indice" && m.id === id) {
    const t = String(c.t || "").slice(0, 60).trim(); if (!t) return;
    if (indiceInterdit(t, e.mot)) { g.sortie.push({ id, data: { k: "refus", texte: "❌ Interdit : ton indice contient le mot (ou presque) !" } }); return; }
    e.indices.push(t); if (e.indices.length > 8) e.indices.shift();
  } else if (c.a === "passer" && m.id === id) {
    nouveauMot(g, e); g.sortie.push({ eq: e.k, data: { k: "info", texte: `${nom} a passé le mot` } });
  } else if (c.a === "deviner" && m.id !== id) {
    const essai = String(c.t || "").slice(0, 30).trim(); if (!essai) return;
    if (bonneReponse(essai, e.mot)) { e.score++; g.sortie.push({ eq: e.k, data: { k: "trouve", mot: e.mot, par: nom } }); nouveauMot(g, e); }
    else { e.essais.push(nom + " : " + essai); if (e.essais.length > 6) e.essais.shift(); }
  }
}
function maj(g) { if (!g.fini && Date.now() >= g.fin) g.fini = true; }
function etatEquipe(g, e) {
  return { k: "etat", eq: e.k, meneur: meneur(e).id, longueur: e.mot ? e.mot.length : 0, essais: e.essais, indices: e.indices, reste: Math.max(0, g.fin - Date.now()), debut: g.debut,
    equipes: g.eq.map(x => ({ nom: x.nom, score: x.score })), fini: g.fini };
}
const scores = g => new Map(g.eq.flatMap(e => e.membres.map(m => [m.id, e.score])));
module.exports = { creer, demarrer, entree, maj, etatEquipe, scores, DUREE_MAX, indiceInterdit, bonneReponse };
