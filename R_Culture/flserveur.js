// « Fuis la lave » — course aux flèches : tape la bonne flèche pour remonter, sinon tu descends vers la lave.
// Le serveur gère la hauteur de chacun (et la montée de la difficulté) ; les joueurs se voient en direct.
const GAIN = 7, PENALITE = 10, DUREE_MAX = 100;
const vitesseChute = t => 5 + 0.4 * t;          // points de hauteur perdus par seconde : de plus en plus vite

function rng(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function creer(joueurs, graine, debut) {
  const r = rng(graine);
  return { debut, t: -Math.max(0, (debut - Date.now()) / 1000), n: joueurs.length, fini: false, tFin: 0, nouveauxMorts: [],
    pl: joueurs.map(j => ({ id: j.id, nom: j.nom, alt: 100, idx: 0, vivant: true, mortA: 0, raté: 0 })), graine, vitesse: vitesseChute };
}

function maj(g, dtReel) {
  if (g.fini) return;
  g.t += dtReel;
  if (g.t < 0) return;
  const dt = Math.min(0.1, dtReel);
  for (const p of g.pl) {
    if (!p.vivant) continue;
    p.alt -= vitesseChute(g.t) * dt;
    if (p.alt <= 0) { p.alt = 0; p.vivant = false; p.mortA = g.t; g.nouveauxMorts.push({ id: p.id, ms: Math.max(1, Math.round(g.t * 1000)) }); }
  }
  const vivants = g.pl.filter(p => p.vivant).length;
  if ((g.n > 1 && vivants <= 1) || (g.n === 1 && !vivants) || g.t >= DUREE_MAX) terminer(g);
}

function terminer(g) {
  if (g.fini) return;
  g.fini = true; g.tFin = Date.now();
  const vivants = g.pl.filter(p => p.vivant);
  // les survivants : temps de la partie, plus un petit bonus pour le dernier debout (qui bat forcément ceux déjà tombés)
  for (const p of vivants) g.nouveauxMorts.push({ id: p.id, ms: Math.round((g.t + (vivants.length === 1 && g.n > 1 ? 3 : 0) + p.alt / 100) * 1000) });
}

// le navigateur connaît la suite de flèches (même graine) : il annonce combien de bonnes flèches il a tapées
function entree(g, id, m) {
  const p = g.pl.find(q => q.id === id);
  if (!p || !p.vivant || g.fini || g.t < 0) return;
  if (m.t === "ok") {
    const n = Math.floor(Number(m.n));
    if (!Number.isFinite(n) || n <= p.idx) return;
    const delta = Math.min(n - p.idx, 6);                 // plafond anti-triche
    p.idx += delta; p.alt = Math.min(100, p.alt + GAIN * delta);
  } else if (m.t === "ko") { p.alt = Math.max(1, p.alt - PENALITE); p.raté++; }
}

function instantane(g) {
  return { t: Math.round(g.t * 100) / 100, f: g.fini ? 1 : 0, v: Math.round(vitesseChute(Math.max(0, g.t)) * 10) / 10,
    p: g.pl.map(p => [p.id, p.nom, Math.round(p.alt * 10) / 10, p.idx, p.vivant ? 1 : 0, Math.round(p.mortA * 10) / 10]) };
}

module.exports = { creer, maj, entree, instantane, terminer, DUREE_MAX };
