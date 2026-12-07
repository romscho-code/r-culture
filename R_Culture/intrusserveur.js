// Qui est l'intrus ? (en équipe) : tous les membres d'une équipe reçoivent le même mot secret, sauf un « intrus » qui reçoit un mot voisin.
// Chacun donne un indice (un seul mot), puis l'équipe vote. Si l'intrus est démasqué (strictement le plus voté), l'équipe marque 1 point.
const MANCHES = 4, T_INDICE = 28000, T_VOTE = 20000, T_REVELE = 6000;
const DUREE_MAX = Math.ceil((MANCHES * (T_INDICE + T_VOTE + T_REVELE)) / 1000) + 8;
const PAIRES = [["plage", "piscine"], ["chat", "tigre"], ["pizza", "tarte"], ["avion", "hélicoptère"], ["café", "thé"], ["vélo", "moto"], ["lune", "soleil"], ["football", "rugby"],
  ["guitare", "violon"], ["pomme", "poire"], ["hôpital", "clinique"], ["lion", "chat"], ["chocolat", "caramel"], ["train", "métro"], ["hiver", "automne"], ["pirate", "cowboy"],
  ["dentiste", "médecin"], ["château", "palais"], ["fromage", "beurre"], ["rivière", "lac"], ["boulanger", "pâtissier"], ["forêt", "jungle"], ["cinéma", "théâtre"], ["souris", "hamster"],
  ["camion", "bus"], ["bonbon", "chewing-gum"], ["pluie", "neige"], ["roi", "empereur"], ["tennis", "badminton"], ["piano", "orgue"], ["crocodile", "lézard"], ["montagne", "colline"],
  ["fraise", "framboise"], ["lunettes", "jumelles"], ["école", "université"], ["voiture", "taxi"], ["ordinateur", "tablette"], ["mer", "océan"], ["magicien", "sorcier"], ["biscuit", "gâteau"]];
const melanger = l => { const t = l.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

function creer(equipes, debut) {
  const paires = melanger(PAIRES);
  return { debut, fini: false, manche: 0, phase: "attente", pf: debut, v: 0, paires,
    eq: equipes.map((e, k) => ({ k, nom: e.nom, membres: e.membres.map(m => ({ ...m })), score: 0, indices: {}, votes: {}, intrus: null, mots: null, trouve: null, ordre: [] })) };
}
function nouvelleManche(g, now) {
  g.manche++; g.phase = "indices"; g.pf = now + T_INDICE; g.v++;
  g.eq.forEach((e, k) => {
    const p = g.paires[((g.manche - 1) * g.eq.length + k) % g.paires.length], inverse = Math.random() < 0.5;
    const [normal, autre] = inverse ? [p[1], p[0]] : [p[0], p[1]];
    e.mots = { normal, autre }; e.intrus = e.membres[Math.floor(Math.random() * e.membres.length)].id; e.indices = {}; e.votes = {}; e.trouve = null;
    e.ordre = melanger(e.membres.map(m => m.id));
  });
}
const equipeDe = (g, id) => g.eq.find(e => e.membres.some(m => m.id === id));
function entree(g, id, c) {
  const e = equipeDe(g, id); if (!e || g.fini) return;
  if (c.a === "indice" && g.phase === "indices" && !e.indices[id]) {
    const t = String(c.t || "").trim().split(/\s+/)[0].slice(0, 22); if (!t) return;
    const motPerso = id === e.intrus ? e.mots.autre : e.mots.normal;
    if (t.toLowerCase() === motPerso.toLowerCase()) return;                          // on ne donne pas son propre mot tel quel
    e.indices[id] = t; g.v++;
    if (g.eq.every(x => x.membres.every(m => x.indices[m.id]))) { g.phase = "vote"; g.pf = Date.now() + T_VOTE; }
  } else if (c.a === "vote" && g.phase === "vote" && !e.votes[id]) {
    const cible = String(c.cible || ""); if (!e.membres.some(m => m.id === cible)) return;
    e.votes[id] = cible; g.v++;
    if (g.eq.every(x => x.membres.every(m => x.votes[m.id]))) revele(g, Date.now());
  }
}
function revele(g, now) {
  for (const e of g.eq) {
    const cpt = {}; Object.values(e.votes).forEach(v => cpt[v] = (cpt[v] || 0) + 1);
    const tri = Object.entries(cpt).sort((a, b) => b[1] - a[1]);
    e.trouve = !!tri.length && tri[0][0] === e.intrus && (tri.length === 1 || tri[1][1] < tri[0][1]);
    if (e.trouve) e.score++;
  }
  g.phase = "revele"; g.pf = now + T_REVELE; g.v++;
}
function maj(g, now) {
  if (g.fini || now < g.debut) return;
  if (g.phase === "attente") return nouvelleManche(g, now);
  if (now < g.pf) return;
  if (g.phase === "indices") { g.phase = "vote"; g.pf = now + T_VOTE; g.v++; }
  else if (g.phase === "vote") revele(g, now);
  else if (g.phase === "revele") { if (g.manche >= MANCHES) { g.fini = true; g.v++; } else nouvelleManche(g, now); }
}
function etatPour(g, id) {
  const e = equipeDe(g, id); if (!e) return null; const now = Date.now();
  const nom = i => (e.membres.find(m => m.id === i) || {}).nom;
  return { k: "etat", v: g.v, phase: g.fini ? "fin" : now < g.debut ? "attente" : g.phase, manche: g.manche, manches: MANCHES, reste: Math.max(0, g.pf - now),
    mot: e.mots ? (id === e.intrus ? e.mots.autre : e.mots.normal) : null, membres: e.membres.map(m => ({ id: m.id, nom: m.nom, indice: e.indices[m.id] || null, aVote: !!e.votes[m.id] })),
    monVote: e.votes[id] || null, moi: id, equipes: g.eq.map(x => ({ nom: x.nom, score: x.score })),
    revele: g.phase === "revele" ? { intrus: e.intrus, intrusNom: nom(e.intrus), trouve: e.trouve, normal: e.mots.normal, autre: e.mots.autre, votes: Object.fromEntries(Object.entries(e.votes).map(([a, b]) => [nom(a), nom(b)])) } : null };
}
const scores = g => new Map(g.eq.flatMap(e => e.membres.map(m => [m.id, e.score])));
module.exports = { creer, entree, maj, etatPour, scores, DUREE_MAX };
