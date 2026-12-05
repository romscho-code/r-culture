// Pierre-feuille-ciseaux à plusieurs : 5 manches, tout le monde choisit en même temps (5 s).
// Chaque manche, on compare chaque joueur à tous les autres : victoire = 1 pt. Les choix sont révélés ensemble.
const NB_MANCHES = 5, T_CHOIX = 5000, T_REVEL = 2800, DUREE_MAX = Math.ceil((5 * (T_CHOIX + T_REVEL)) / 1000) + 3;
const BAT = { pierre: "ciseaux", ciseaux: "feuille", feuille: "pierre" };

function creer(joueurs, debut) {
  return { debut, fini: false, pl: joueurs.map(j => ({ id: j.id, nom: j.nom, pts: 0, gain: 0, choix: null, histo: [] })), manche: 0, calcules: new Set() };
}
function entree(g, id, c) {
  const p = g.pl.find(x => x.id === id);
  const now = Date.now();
  if (!p || !BAT[c] || g.fini) return;
  const { phase } = etat(g, now);
  if (phase === "choix" && !p.choix) p.choix = c;     // un seul choix par manche, définitif
}
function etat(g, now) {
  const t = now - g.debut;
  if (t < 0) return { phase: "attente", r: 0, reste: -t };
  const cycle = T_CHOIX + T_REVEL, r = Math.floor(t / cycle);
  if (r >= NB_MANCHES) return { phase: "fini", r: NB_MANCHES - 1, reste: 0 };
  const dans = t - r * cycle;
  return dans < T_CHOIX ? { phase: "choix", r, reste: T_CHOIX - dans } : { phase: "revele", r, reste: cycle - dans };
}
function maj(g) {
  const e = etat(g, Date.now());
  g.manche = e.r;
  if ((e.phase === "revele" || e.phase === "fini") && !g.calcules.has(e.r)) {
    g.calcules.add(e.r);
    for (const p of g.pl) {
      p.gain = g.pl.filter(o => o !== p && p.choix && (!o.choix || BAT[p.choix] === o.choix)).length;
      p.pts += p.gain;
      p.histo.push(p.choix);
    }
    g.derniers = Object.fromEntries(g.pl.map(p => [p.id, p.choix]));
    for (const p of g.pl) p.choix = null;
  }
  if (e.phase === "fini") g.fini = true;
  return e;
}
function instantane(g) {
  const e = maj(g);
  const revele = e.phase === "revele" || e.phase === "fini";
  return { phase: e.phase, r: e.r, n: NB_MANCHES, reste: e.reste, t: Date.now(),
    chose: g.pl.filter(p => p.choix).map(p => p.id),
    revele: revele ? g.derniers : null,
    joueurs: g.pl.map(p => ({ id: p.id, nom: p.nom, pts: p.pts, gain: revele ? p.gain : 0 })) };
}
function scores(g) { return new Map(g.pl.map(p => [p.id, p.pts + 1])); }   // +1 : le jeu « plus haut = mieux » ignore les scores à 0
module.exports = { creer, entree, maj, instantane, scores, DUREE_MAX, NB_MANCHES };
