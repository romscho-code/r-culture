// League of Noobs — simulation côté serveur (tout se passe ici : les clients envoient seulement leurs touches)
const MAPS = require("./public/lonmap.js");

const RAYON_JOUEUR = MAPS.RJ, VITESSE = MAPS.VITESSE, PV = 3;
const RECHARGE_TIR = 3, RECHARGE_PIEGE = 15, RECHARGE_PORTAIL = 8, RECHARGE_PLANTE = 20;
const VITESSE_BALLE = 650, VIE_BALLE = 0.95, RAYON_BALLE = 5;
const ARMEMENT_PIEGE = 1, DUREE_BLOCAGE = 3;
const DEBUT_ZONE = 20, FIN_ZONE = 95, RAYON_ZONE_MIN = 60, DUREE_MAX = 120;

function rng(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const arrondi = (v, n = 1) => { const f = 10 ** n; return Math.round(v * f) / f; };

function creer(joueurs, graine, debut) {
  const r = rng(graine);
  const carte = Math.floor(r() * MAPS.liste.length), M = MAPS.liste[carte];
  const ordre = joueurs.map(j => [r(), j]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const n = ordre.length, dep = r() * Math.PI * 2;
  const libre = (x, y) =>
    !M.rocks.some(([rx, ry, rr]) => Math.hypot(x - rx, y - ry) < rr + RAYON_JOUEUR + 25) &&
    !M.portals.some(([px, py]) => Math.hypot(x - px, y - py) < 70) &&
    !M.plants.some(([px, py]) => Math.hypot(x - px, y - py) < 45);
  const pl = ordre.map((j, i) => {        // chacun sur son coin de l'arène, bien séparés
    const a = dep + i * 2 * Math.PI / n;
    let rad = 0.72 * MAPS.limite(M, a);
    let x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    for (let k = 0; k < 30 && !libre(x, y); k++) { rad -= 15; x = Math.cos(a) * rad; y = Math.sin(a) * rad; }
    return { id: j.id, nom: j.nom, x, y, ang: a + Math.PI, hp: PV, vivant: true, u: false, d: false, l: false, r: false,
      blocage: 0, cdTir: 0, cdPiege: 0, cdPortail: 0, poison: 0, touche: 0, place: null };
  });
  return { carte, M, debut, t: -Math.max(0, (debut - Date.now()) / 1000), dernier: Date.now(), pl, balles: [], pieges: [], plantes: M.plants.map(() => 0),
    ev: [], fini: false, tFin: 0, n, zone: MAPS.RMAX, ordreMort: 0 };
}

function degats(g, p, n) {
  if (!p.vivant) return;
  p.hp -= n; p.touche = 0.35; g.ev.push(["hit", p.id]);
  if (p.hp <= 0) {
    p.hp = 0; p.vivant = false;
    p.place = g.pl.filter(q => q.vivant).length + 1;    // 1 = dernier survivant
    g.ev.push(["mort", p.id]);
  }
}

function poussee(x, y, cx, cy, rayonMin) {      // éloigne (x,y) d'un cercle plein
  const d = Math.hypot(x - cx, y - cy);
  if (d >= rayonMin || d === 0) return [x, y];
  return [cx + (x - cx) / d * rayonMin, cy + (y - cy) / d * rayonMin];
}

function maj(g, dtReel) {
  const M = g.M;
  if (g.fini) return;
  g.t += dtReel;
  if (g.t < 0) return;                                  // compte à rebours
  const dt = Math.min(dtReel, 0.1), t = g.t;
  g.zone = t < DEBUT_ZONE ? MAPS.RMAX : Math.max(RAYON_ZONE_MIN, MAPS.RMAX - (t - DEBUT_ZONE) / (FIN_ZONE - DEBUT_ZONE) * (MAPS.RMAX - RAYON_ZONE_MIN));
  for (let i = 0; i < g.plantes.length; i++) g.plantes[i] = Math.max(0, g.plantes[i] - dt);

  for (const p of g.pl) {
    if (!p.vivant) continue;
    p.cdTir = Math.max(0, p.cdTir - dt); p.cdPiege = Math.max(0, p.cdPiege - dt); p.cdPortail = Math.max(0, p.cdPortail - dt);
    p.touche = Math.max(0, p.touche - dt); p.blocage = Math.max(0, p.blocage - dt);
    if (p.blocage <= 0) {
      let dx = (p.r ? 1 : 0) - (p.l ? 1 : 0), dy = (p.d ? 1 : 0) - (p.u ? 1 : 0);
      const l = Math.hypot(dx, dy);
      if (l) { p.x += dx / l * VITESSE * dt; p.y += dy / l * VITESSE * dt; }
    }
    for (const [rx, ry, rr] of M.rocks) [p.x, p.y] = poussee(p.x, p.y, rx, ry, rr + RAYON_JOUEUR);
    const lim = MAPS.limite(M, Math.atan2(p.y, p.x)) - RAYON_JOUEUR, d = Math.hypot(p.x, p.y);
    if (d > lim) { p.x *= lim / d; p.y *= lim / d; }
    // portails
    if (p.cdPortail <= 0) {
      for (let i = 0; i < 2; i++) {
        const [px, py] = M.portals[i];
        if (Math.hypot(p.x - px, p.y - py) < 30) {
          const [qx, qy] = M.portals[1 - i], dd = Math.hypot(qx, qy) || 1;
          p.x = qx - qx / dd * 55; p.y = qy - qy / dd * 55; p.cdPortail = RECHARGE_PORTAIL; g.ev.push(["portail", p.id]); break;
        }
      }
    }
    // plantes de soin
    if (p.hp < PV) {
      for (let i = 0; i < M.plants.length; i++) {
        if (g.plantes[i] <= 0 && Math.hypot(p.x - M.plants[i][0], p.y - M.plants[i][1]) < 30) { p.hp++; g.plantes[i] = RECHARGE_PLANTE; g.ev.push(["soin", p.id]); break; }
      }
    }
    // poison : 1 dégât par seconde passée hors de la zone, le compteur repart à zéro dès qu'on revient dedans
    if (Math.hypot(p.x, p.y) > g.zone) { p.poison += dt; if (p.poison >= 1) { p.poison -= 1; degats(g, p, 1); } }
    else p.poison = 0;
  }

  for (const b of g.balles) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.vie -= dt;
    if (b.vie <= 0 || Math.hypot(b.x, b.y) > MAPS.limite(M, Math.atan2(b.y, b.x))) { b.vie = 0; continue; }
    if (M.rocks.some(([rx, ry, rr]) => Math.hypot(b.x - rx, b.y - ry) < rr + RAYON_BALLE)) { b.vie = 0; continue; }
    for (const p of g.pl) if (p.vivant && p.id !== b.de && Math.hypot(b.x - p.x, b.y - p.y) < RAYON_JOUEUR + RAYON_BALLE) { degats(g, p, 1); b.vie = 0; break; }
  }
  g.balles = g.balles.filter(b => b.vie > 0);

  for (const tr of g.pieges) {
    tr.age += dt;
    if (tr.age < ARMEMENT_PIEGE) continue;
    for (const p of g.pl) if (p.vivant && Math.hypot(p.x - tr.x, p.y - tr.y) < 22) { p.blocage = DUREE_BLOCAGE; tr.age = 999; g.ev.push(["piege", p.id]); break; }
  }
  g.pieges = g.pieges.filter(tr => tr.age < 90);

  // fin de partie
  const vivants = g.pl.filter(p => p.vivant);
  if ((g.n > 1 && vivants.length <= 1) || (g.n === 1 && !vivants.length) || t >= DUREE_MAX) terminer(g);
}

function terminer(g) {
  if (g.fini) return;
  g.fini = true; g.tFin = Date.now();
  const vivants = g.pl.filter(p => p.vivant).sort((a, b) => b.hp - a.hp || Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  vivants.forEach((p, i) => { p.place = i + 1; });   // les survivants se classent aux PV puis à la proximité du centre
}

function entree(g, id, m) {
  const p = g.pl.find(q => q.id === id);
  if (!p || !p.vivant || g.fini || g.t < 0) return;
  if (m.t === "in") {
    p.u = !!m.u; p.d = !!m.d; p.l = !!m.l; p.r = !!m.r;
    if (Number.isFinite(m.a)) p.ang = m.a;
    return;
  }
  const a = Number.isFinite(m.a) ? m.a : p.ang; p.ang = a;
  const dx = Math.cos(a), dy = Math.sin(a);
  if (m.t === "tir" && p.cdTir <= 0) {
    p.cdTir = RECHARGE_TIR;
    g.balles.push({ x: p.x + dx * 22, y: p.y + dy * 22, vx: dx * VITESSE_BALLE, vy: dy * VITESSE_BALLE, vie: VIE_BALLE, de: p.id });
    g.ev.push(["tir", p.id]);
  } else if (m.t === "piege" && p.cdPiege <= 0) {
    let x = p.x + dx * 55, y = p.y + dy * 55;
    if (g.M.rocks.some(([rx, ry, rr]) => Math.hypot(x - rx, y - ry) < rr + 8)) { x = p.x; y = p.y; }
    p.cdPiege = RECHARGE_PIEGE; g.pieges.push({ x, y, age: 0, de: p.id });
    g.ev.push(["pose", p.id]);
  }
}

// état envoyé aux joueurs (le navigateur cache lui-même les joueurs dans les buissons)
function instantane(g) {
  const dans = p => g.M.bushes.some(([bx, by, br]) => Math.hypot(p.x - bx, p.y - by) < br);
  const e = {
    c: g.carte, t: arrondi(g.t, 2), z: Math.round(g.zone), f: g.fini ? 1 : 0, ev: g.ev,
    p: g.pl.map(p => [p.id, p.nom, arrondi(p.x), arrondi(p.y), arrondi(p.ang, 2), p.hp, p.vivant ? 1 : 0, arrondi(p.cdTir), arrondi(p.cdPiege), arrondi(p.cdPortail),
      arrondi(p.blocage), arrondi(p.touche, 2), dans(p) ? 1 : 0, p.place || 0]),
    b: g.balles.map(b => [arrondi(b.x), arrondi(b.y), b.de, Math.round(b.vx), Math.round(b.vy)]),
    k: g.pieges.map(t => [arrondi(t.x), arrondi(t.y), t.age >= ARMEMENT_PIEGE ? 1 : 0, t.de]),
    r: g.plantes.map(v => v > 0 ? arrondi(v) : 0)
  };
  g.ev = [];
  return e;
}

module.exports = { creer, maj, entree, instantane, terminer, DUREE_MAX };
