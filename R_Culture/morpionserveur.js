// Morpion : 3 parties, chacune contre un autre joueur (adversaire changé à chaque partie quand c'est possible).
// Si le nombre de joueurs est impair (ou si on joue seul), le joueur restant affronte un robot.
// Victoire = 2 pts, nul = 1 pt. Tout est décidé par le serveur.
const NB_PARTIES = 3, T_COUP = 6000, T_PARTIE = 40000, T_ENTRE = 2500, DUREE_MAX = Math.ceil(NB_PARTIES * (T_PARTIE + T_ENTRE) / 1000) + 4;
const LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const gagnant = g => { for (const [a, b, c] of LIGNES) if (g[a] && g[a] === g[b] && g[a] === g[c]) return g[a]; return null; };
const libres = g => g.map((v, i) => v ? -1 : i).filter(i => i >= 0);
const alea = l => l[Math.floor(Math.random() * l.length)];

function coupRobot(grille, sym) {
  const autre = sym === "X" ? "O" : "X", L = libres(grille);
  for (const s of [sym, autre]) for (const i of L) { const t = grille.slice(); t[i] = s; if (gagnant(t) === s) return i; }
  if (Math.random() < 0.25) return alea(L);                // le robot se trompe parfois
  if (L.includes(4)) return 4;
  const coins = L.filter(i => [0, 2, 6, 8].includes(i));
  return coins.length ? alea(coins) : alea(L);
}

function creer(joueurs, debut) {
  const g = { debut, fini: false, pl: joueurs.map(j => ({ id: j.id, nom: j.nom, pts: 0 })), partie: -1, parties: [], phase: "attente", finPhase: debut, ordre: joueurs.map(j => j.id) };
  return g;
}
function nouvellesParties(g, now) {
  const n = g.ordre.length, r = g.partie;
  const o = g.ordre.map((_, i) => g.ordre[(i + r) % n]);          // rotation : les paires changent
  g.parties = [];
  for (let i = 0; i < o.length; i += 2) {
    const a = o[i], b = o[i + 1] || null;                           // null = robot
    g.parties.push({ a, b, grille: Array(9).fill(null), trait: (r % 2 === 0) ? "X" : "O", symA: r % 2 === 0 ? "X" : "O", fin: false, vainqueur: null, dernier: now, bot: now + 900 });
  }
  g.debutPartie = now; g.phase = "jeu";
}
function jouer(g, p, i, sym) {
  p.grille[i] = sym; p.trait = sym === "X" ? "O" : "X"; p.dernier = Date.now(); p.bot = Date.now() + 700 + Math.random() * 500;
  const w = gagnant(p.grille);
  if (w) { p.fin = true; p.vainqueur = w; } else if (!libres(p.grille).length) { p.fin = true; p.vainqueur = "nul"; }
}
const symDe = (p, id) => id === p.a ? p.symA : (p.symA === "X" ? "O" : "X");
function entree(g, id, i) {
  if (g.phase !== "jeu" || !(i >= 0 && i <= 8)) return;
  const p = g.parties.find(x => x.a === id || x.b === id);
  if (!p || p.fin || p.grille[i]) return;
  const sym = symDe(p, id);
  if (p.trait !== sym) return;
  jouer(g, p, i, sym);
}
function attribuer(g, p) {
  const pts = (id, sym) => p.vainqueur === "nul" ? 1 : p.vainqueur === sym ? 2 : 0;
  for (const id of [p.a, p.b]) { if (!id) continue; const j = g.pl.find(x => x.id === id); j.pts += pts(id, symDe(p, id)); }
  p.compte = true;
}
function maj(g) {
  const now = Date.now();
  if (g.fini) return;
  if (g.phase === "attente" && now >= g.debut) { g.partie = 0; nouvellesParties(g, now); }
  if (g.phase === "jeu") {
    for (const p of g.parties) {
      if (p.fin) continue;
      const sym = p.trait, humain = sym === p.symA ? p.a : p.b;
      if (!humain) { if (now >= p.bot) jouer(g, p, coupRobot(p.grille, sym), sym); }
      else if (now - p.dernier > T_COUP) jouer(g, p, alea(libres(p.grille)), sym);     // trop lent : coup au hasard
      if (now - g.debutPartie > T_PARTIE && !p.fin) { p.fin = true; p.vainqueur = "nul"; }
    }
    if (g.parties.every(p => p.fin)) {
      for (const p of g.parties) if (!p.compte) attribuer(g, p);
      g.phase = "entre"; g.finPhase = now + T_ENTRE;
    }
  } else if (g.phase === "entre" && now >= g.finPhase) {
    if (g.partie + 1 >= NB_PARTIES) { g.fini = true; g.phase = "fini"; }
    else { g.partie++; nouvellesParties(g, now); }
  }
}
function instantane(g) {
  maj(g);
  const nom = id => id ? (g.pl.find(x => x.id === id) || {}).nom : "🤖 Robot";
  return { phase: g.phase, partie: Math.max(0, g.partie), n: NB_PARTIES, t: Date.now(), debut: g.debut,
    reste: g.phase === "jeu" ? Math.max(0, T_COUP - (Date.now() - Math.min(...g.parties.filter(p => !p.fin).map(p => p.dernier), Date.now()))) : 0,
    parties: g.parties.map(p => ({ a: p.a, b: p.b, na: nom(p.a), nb: nom(p.b), symA: p.symA, grille: p.grille, trait: p.trait, fin: p.fin, vainqueur: p.vainqueur, dernier: p.dernier })),
    joueurs: g.pl.map(p => ({ id: p.id, nom: p.nom, pts: p.pts })) };
}
function scores(g) { return new Map(g.pl.map(p => [p.id, p.pts + 1])); }
module.exports = { creer, entree, maj, instantane, scores, DUREE_MAX, NB_PARTIES, T_COUP };
