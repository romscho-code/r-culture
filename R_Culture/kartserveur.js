// Course de karts — simulation côté serveur (bananes qui ralentissent / assomment, cases objets)
const K = require("./public/kartmap.js");
const DUREE_MAX = 100, ATTENTE_APRES_PREMIER = 15, STUN = 1.3, RAYON_BANANE = 24, RAYON_CAISSE = 26, REAPPARITION = 4;

function creer(joueurs, graine, debut) {
  const n = joueurs.length;
  const pl = joueurs.map((j, i) => {          // départ en grille derrière la ligne
    const rang = Math.floor(i / 2), lat = (i % 2 ? 1 : -1) * 28;
    const [x, y, a] = K.posAt(K.LONG - 70 - rang * 58, lat);
    return { id: j.id, nom: j.nom, x, y, ang: a, v: 0, stun: 0, u: false, d: false, l: false, r: false, croise: 0, dernierS: K.LONG - 70 - rang * 58, s: 0, objet: 0, fini: false, tFini: 0, metrique: 0 };
  });
  const caisses = []; for (let k = 0; k < 6; k++) for (const lat of [-45, 0, 45]) { const [x, y] = K.posAt(k * K.LONG / 6 + 300, lat); caisses.push({ x, y, dans: 0 }); }
  return { debut, t: -Math.max(0, (debut - Date.now()) / 1000), n, pl, bananes: [], caisses, ev: [], fini: false, tFin: 0, premier: null, id: 0 };
}

function maj(g, dtReel) {
  if (g.fini) return;
  g.t += dtReel;
  if (g.t < 0) return;
  const dt = Math.min(0.1, dtReel);
  for (const c of g.caisses) c.dans = Math.max(0, c.dans - dt);
  for (const p of g.pl) {
    if (p.fini) { p.v *= 0.97; continue; }
    const pr = K.pas(p, p, dt);
    // tours : on compte les passages de la ligne (un passage de départ au tout début)
    if (p.dernierS > K.LONG * 0.75 && pr.s < K.LONG * 0.25) p.croise++;
    else if (p.dernierS < K.LONG * 0.25 && pr.s > K.LONG * 0.75) p.croise--;
    p.dernierS = pr.s;
    p.metrique = (p.croise - 1) * K.LONG + (p.croise === 0 && pr.s > K.LONG * 0.5 ? pr.s - K.LONG + K.LONG : pr.s);
    if (p.croise >= K.TOURS + 1) { p.fini = true; p.tFini = g.t; g.ev.push(["fin", p.id]); if (g.premier === null) g.premier = g.t; }
    // cases objets
    if (!p.objet) for (const c of g.caisses) if (!c.dans && Math.hypot(p.x - c.x, p.y - c.y) < RAYON_CAISSE + 14) { c.dans = REAPPARITION; p.objet = 2; g.ev.push(["objet", p.id]); break; }
    // bananes
    for (const b of g.bananes) {
      if (b.vie <= 0 || (b.de === p.id && g.t - b.t0 < 0.7)) continue;
      if (Math.hypot(p.x - b.x, p.y - b.y) < RAYON_BANANE + 12) { b.vie = 0; p.stun = STUN; g.ev.push(["banane", p.id]); }
    }
  }
  g.bananes = g.bananes.filter(b => b.vie > 0 && g.t - b.t0 < 45);
  const tousFinis = g.pl.every(p => p.fini);
  if (tousFinis || g.t >= DUREE_MAX || (g.premier !== null && g.t - g.premier > ATTENTE_APRES_PREMIER)) terminer(g);
}

function terminer(g) { if (g.fini) return; g.fini = true; g.tFin = Date.now(); }

function entree(g, id, m) {
  const p = g.pl.find(q => q.id === id);
  if (!p || g.fini || g.t < 0) return;
  if (m.t === "in") { p.u = !!m.u; p.d = !!m.d; p.l = !!m.l; p.r = !!m.r; return; }
  if (m.t === "ban" && p.objet > 0 && !p.fini) {
    p.objet--; g.id++;
    g.bananes.push({ x: p.x - Math.cos(p.ang) * 40, y: p.y - Math.sin(p.ang) * 40, de: p.id, t0: g.t, vie: 1, id: g.id });
    if (g.bananes.length > 40) g.bananes.shift();
    g.ev.push(["pose", p.id]);
  }
}

// classement en cours : arrivés (par temps) puis les autres par distance parcourue
function classement(g) {
  return [...g.pl].sort((a, b) => (b.fini - a.fini) || (a.fini && b.fini ? a.tFini - b.tFini : b.metrique - a.metrique));
}

// score (ms) pour le classement final : temps d'arrivée, sinon 120 s + distance restante
function scores(g) {
  const res = new Map();
  for (const p of g.pl) res.set(p.id, p.fini ? Math.max(1000, Math.round(p.tFini * 1000)) : Math.round(120000 + Math.max(0, K.TOURS * K.LONG - p.metrique) * 5));
  return res;
}

function instantane(g) {
  const ordre = classement(g).map(p => p.id);
  const e = {
    t: Math.round(g.t * 100) / 100, f: g.fini ? 1 : 0, ev: g.ev,
    p: g.pl.map(p => [p.id, p.nom, Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.ang * 100) / 100, Math.round(p.v), Math.round(p.stun * 10) / 10,
      Math.min(K.TOURS, Math.max(0, p.croise)), p.objet, ordre.indexOf(p.id) + 1, p.fini ? Math.round(p.tFini * 10) / 10 : 0]),
    b: g.bananes.map(b => [Math.round(b.x), Math.round(b.y)]),
    c: g.caisses.map(c => c.dans > 0 ? 1 : 0)
  };
  g.ev = [];
  return e;
}

module.exports = { creer, maj, entree, instantane, terminer, scores, DUREE_MAX };
