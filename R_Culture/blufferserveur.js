// Bluffer de l'année (inspiré de Liar's Bar) : tout est décidé par le serveur ; chaque joueur ne voit que sa propre main.
// Cartes : A (as), K (roi), Q (dame), J (joker = passe pour n'importe quelle carte), M (carte de la mort, noire avec un crâne).
// Revolver : 1 balle dans 3 chambres → 1 chance sur 3, puis 1 sur 2, puis 1 sur 1.
const P_MORT = 0.12, DUREE_MAX = 330, T_TOUR = 22000, T_REVELE = 4200, T_TIR = 3200, T_CIBLE = 12000, T_BOT = [1400, 3200], MAIN = 5, NOMS = { A: "As", K: "Rois", Q: "Dames" };
const alea = l => l[Math.floor(Math.random() * l.length)];
const melanger = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

function creer(joueurs, debut) {
  const pl = joueurs.map(j => ({ id: j.id, nom: j.nom, bot: false }));
  const robots = ["Robot Max", "Robot Zoé", "Robot Léo", "Robot Mia"]; let r = 0;
  while (pl.length < 3) pl.push({ id: "bot" + r, nom: robots[r++], bot: true });                 // jamais moins de 3 joueurs
  for (const p of pl) Object.assign(p, { vivant: true, tirs: 0, balle: Math.floor(Math.random() * 3), main: [], ordre: 0 });
  const g = { debut, pl, fini: false, phase: "attente", pf: debut, v: 0, morts: 0, manche: 0, carte: "A", cur: 0, dernier: null, reveal: null, file: [], tir: null, journal: [], cap: false };
  return g;
}
const vivants = g => g.pl.filter(p => p.vivant);
const suivant = (g, i) => { for (let k = 1; k <= g.pl.length; k++) { const j = (i + k) % g.pl.length; if (g.pl[j].vivant) return j; } return i; };
const log = (g, t) => { g.journal.push(t); if (g.journal.length > 6) g.journal.shift(); g.v++; };

function distribuer(g, now, depart) {
  g.manche++; g.carte = alea(["A", "K", "Q"]); g.dernier = null; g.reveal = null; g.tir = null;
  const n = vivants(g).length, par = Math.max(6, Math.ceil(n * MAIN / 3) + 1);
  const avecMort = Math.random() < P_MORT;                                                     // la carte de la mort est rare
  const pool = melanger([...Array(par).fill("A"), ...Array(par).fill("K"), ...Array(par).fill("Q"), "J", "J"]).slice(0, n * MAIN - (avecMort ? 1 : 0));
  const cartes = melanger(avecMort ? [...pool, "M"] : pool);
  let k = 0; for (const p of g.pl) p.main = p.vivant ? cartes.slice(k, k += MAIN) : [];
  g.cur = depart; g.phase = "tour"; g.pf = now + T_TOUR; g.botAt = now + T_BOT[0] + Math.random() * (T_BOT[1] - T_BOT[0]);
  log(g, `Manche ${g.manche} : on pose des ${NOMS[g.carte]} !`);
}

function jouer(g, i, idx, now) {
  const p = g.pl[i];
  idx = [...new Set(idx)].filter(k => Number.isInteger(k) && k >= 0 && k < p.main.length).slice(0, 3);
  if (!idx.length) return false;
  const cartes = idx.map(k => p.main[k]);
  p.main = p.main.filter((_, k) => !idx.includes(k));
  g.dernier = { par: i, cartes }; g.cur = suivant(g, i);
  log(g, `${p.nom} pose ${cartes.length} carte${cartes.length > 1 ? "s" : ""} (« ${NOMS[g.carte]} »).`);
  g.pf = now + T_TOUR; g.botAt = now + T_BOT[0] + Math.random() * (T_BOT[1] - T_BOT[0]);
  return true;
}

function appeler(g, now) {                                                                      // le joueur courant crie « Menteur ! »
  const d = g.dernier, P = g.pl[d.par], C = g.pl[g.cur];
  const mort = d.cartes.includes("M"), menteur = d.cartes.some(c => c !== g.carte && c !== "J");
  g.reveal = { cartes: d.cartes, par: d.par, appelant: g.cur, verdict: mort ? "mort" : menteur ? "menteur" : "honnete" };
  log(g, `${C.nom} crie « Menteur ! » sur ${P.nom}…`);
  g.phase = "revele"; g.pf = now + T_REVELE;
  if (mort) { g.file = vivants(g).filter(p => p !== P).map(p => ({ tireur: g.pl.indexOf(p), mort: true })); }
  else g.file = [{ tireur: menteur ? d.par : g.cur, cible: menteur ? d.par : g.cur }];
  g.departApres = mort ? suivant(g, d.par) : g.cur;
}

function suiteFile(g, now) {                                                                    // prochain tir de la file
  while (g.file.length && !g.pl[g.file[0].tireur].vivant) g.file.shift();
  if (vivants(g).length <= 1) g.file = [];
  if (!g.file.length) return finTirs(g, now);
  const f = g.file[0];
  if (f.mort && f.cible === undefined) { g.phase = "cible"; g.pf = now + T_CIBLE; g.botAt = now + 1200 + Math.random() * 1500; g.v++; return; }
  tirer(g, f, now);
}
function choixCible(g, f) {                                                                     // cible par défaut / robot : le joueur le plus exposé (jamais le poseur)
  const P = g.reveal.par, ok = g.pl.map((p, i) => i).filter(i => g.pl[i].vivant && i !== P);
  const autres = ok.filter(i => i !== f.tireur);
  return autres.length ? autres.sort((a, b) => g.pl[b].tirs - g.pl[a].tirs || Math.random() - 0.5)[0] : f.tireur;
}
function tirer(g, f, now) {
  const c = g.pl[f.cible], T = g.pl[f.tireur], mort = c.tirs === c.balle; c.tirs++;
  if (mort) { c.vivant = false; c.ordre = ++g.morts; c.main = []; }
  g.tir = { tireur: f.tireur, cible: f.cible, mort, tirs: c.tirs };
  log(g, `${T.nom} ${f.cible === f.tireur ? "se tire dessus" : "tire sur " + c.nom} : ${mort ? "💥 BANG, " + c.nom + " est éliminé !" : "clic… " + c.nom + " survit."}`);
  g.phase = "tir"; g.pf = now + T_TIR; g.file.shift();
}
function finTirs(g, now) {
  if (vivants(g).length <= 1) { g.fini = true; g.phase = "fin"; g.pf = now; g.v++; return; }
  let dep = g.departApres; if (!g.pl[dep].vivant) dep = suivant(g, dep);
  distribuer(g, now, dep);
}

function entree(g, id, c) {
  const now = Date.now(), i = g.pl.findIndex(p => p.id === id);
  if (i < 0 || g.fini || !g.pl[i].vivant) return;
  if (g.phase === "tour" && g.cur === i) {
    if (c.menteur && g.dernier) appeler(g, now);
    else if (Array.isArray(c.jouer)) jouer(g, i, c.jouer.map(Number), now) && (g.v++);
  } else if (g.phase === "cible" && g.file[0] && g.file[0].tireur === i) {
    const k = Number(c.cible), f = g.file[0];
    if (Number.isInteger(k) && g.pl[k] && g.pl[k].vivant && k !== g.reveal.par) { f.cible = k; tirer(g, f, now); }
  }
}

function robotJoue(g, i, now) {
  const p = g.pl[i], d = g.dernier;
  if (d && (!p.main.length || Math.random() < Math.min(0.75, 0.15 + 0.2 * (d.cartes.length - 1) + 0.04 * g.pl[d.par].tirs + (p.main.filter(c => c === g.carte).length >= 3 ? 0.15 : 0)))) return appeler(g, now);
  const bonnes = p.main.map((c, k) => [c, k]).filter(([c]) => c === g.carte || c === "J").map(([, k]) => k);
  const mauvaises = p.main.map((c, k) => [c, k]).filter(([c]) => c !== g.carte && c !== "J" && c !== "M").map(([, k]) => k);
  const mort = p.main.indexOf("M");
  const n = 1 + (Math.random() < 0.35 ? 1 : 0) + (Math.random() < 0.12 ? 1 : 0);
  let choix = bonnes.slice(0, n);
  if (!choix.length) choix = melanger(mauvaises.slice()).slice(0, n);
  else if (Math.random() < 0.12 && mauvaises.length) choix = [mauvaises[0]];                      // bluff gratuit
  if (mort >= 0 && (Math.random() < 0.3 || !choix.length)) choix = [...choix.slice(0, 2), mort];
  if (!choix.length) choix = [0];
  jouer(g, i, choix, now);
}

function maj(g, now) {
  if (g.fini) return;
  if (now < g.debut) return;
  if (g.phase === "attente") { distribuer(g, now, Math.floor(Math.random() * g.pl.length)); return; }
  if (!g.cap && now - g.debut > DUREE_MAX * 1000 - 1500) { g.cap = true; g.fini = true; g.phase = "fin"; g.v++; return; }
  if (g.phase === "tour") {
    const p = g.pl[g.cur];
    if (g.dernier && !p.main.length) { if (now > g.pf - T_TOUR + 1200) appeler(g, now); return; }  // plus de cartes : obligé d'appeler
    if (p.bot) { if (now > g.botAt) robotJoue(g, g.cur, now); return; }
    if (now > g.pf) {                                                                            // trop lent : coup automatique
      if (g.dernier && Math.random() < 0.5) appeler(g, now); else jouer(g, g.cur, [Math.floor(Math.random() * p.main.length)], now);
      g.v++;
    }
  } else if (g.phase === "revele") { if (now > g.pf) suiteFile(g, now); }
  else if (g.phase === "cible") {
    const f = g.file[0], T = g.pl[f.tireur];
    if ((T.bot && now > g.botAt) || now > g.pf) { f.cible = choixCible(g, f); tirer(g, f, now); }
  } else if (g.phase === "tir") { if (now > g.pf) suiteFile(g, now); }
}

function instantane(g, id) {
  const me = g.pl.findIndex(p => p.id === id), now = Date.now();
  return { t: now, v: g.v, phase: g.fini ? "fin" : now < g.debut ? "attente" : g.phase, reste: Math.max(0, g.pf - now), carte: g.carte, manche: g.manche,
    joueurs: g.pl.map(p => ({ id: p.id, nom: p.nom, bot: p.bot, vivant: p.vivant, tirs: p.tirs, nb: p.main.length })), cur: g.cur, moi: me,
    main: me >= 0 ? g.pl[me].main : [], dernier: g.dernier ? { par: g.dernier.par, n: g.dernier.cartes.length } : null,
    reveal: g.reveal && ["revele", "cible", "tir"].includes(g.phase) ? g.reveal : null, tir: g.phase === "tir" ? g.tir : null,
    tireur: g.phase === "cible" && g.file[0] ? g.file[0].tireur : null, interdit: g.phase === "cible" && g.reveal ? g.reveal.par : null,
    journal: g.journal, gagnant: g.fini ? g.pl.findIndex(p => p.vivant) : null, cap: g.cap };
}

// valeur de classement : éliminé = 10 × ordre d'élimination ; survivant = au-dessus de tous les éliminés, départagé par le nombre de tirs subis
function scores(g) {
  const m = new Map(), morts = g.morts;
  for (const p of g.pl) if (!p.bot) m.set(p.id, p.vivant ? (morts + 1) * 10 + (3 - p.tirs) : p.ordre * 10);
  return m;
}
module.exports = { creer, entree, maj, instantane, scores, DUREE_MAX };
