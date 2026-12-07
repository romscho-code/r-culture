// Chasse au monstre (style Pac-Man) : labyrinthe vu de dessus, tous les joueurs survivent le plus longtemps possible.
// Le monstre est soit l'ordinateur (de plus en plus rapide, avec des feintes et des ruées), soit un joueur.
// Mouvement sur grille (comme Pac-Man : on tourne aux croisements). Tout est calculé par le serveur.
const W = 21, H = 15, DUREE_MAX = 75, T_FINAL = 1;
const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

function rng(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function labyrinthe(graine) {
  const r = rng(graine), m = Array.from({ length: H }, () => Array(W).fill("#"));
  const cw = (W - 1) / 2, ch = (H - 1) / 2, vu = Array.from({ length: ch }, () => Array(cw).fill(false));
  const pile = [[Math.floor(r() * cw), Math.floor(r() * ch)]]; vu[pile[0][1]][pile[0][0]] = true; m[pile[0][1] * 2 + 1][pile[0][0] * 2 + 1] = ".";
  while (pile.length) {
    const [cx, cy] = pile[pile.length - 1];
    const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [cx + d[0], cy + d[1], d]).filter(([x, y]) => x >= 0 && y >= 0 && x < cw && y < ch && !vu[y][x]);
    if (!v.length) { pile.pop(); continue; }
    const [nx, ny, d] = v[Math.floor(r() * v.length)];
    vu[ny][nx] = true; m[ny * 2 + 1][nx * 2 + 1] = "."; m[cy * 2 + 1 + d[1]][cx * 2 + 1 + d[0]] = ".";
    pile.push([nx, ny]);
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {            // boucles : on perce des murs (sinon le labyrinthe est un arbre)
    if (m[y][x] === "#" && (x % 2) !== (y % 2) && r() < 0.32) m[y][x] = ".";
  }
  m[7][0] = "."; m[7][W - 1] = ".";                                              // tunnel qui traverse l'écran
  return m.map(l => l.join(""));
}
const libre = (g, x, y) => { x = ((x % W) + W) % W; return y >= 0 && y < H && g.m[y][x] !== "#"; };

function bfs(g, dx, dy) {                                                        // distances depuis une case
  const d = Array.from({ length: H }, () => Array(W).fill(-1)), file = [[dx, dy]]; d[dy][dx] = 0;
  for (let i = 0; i < file.length; i++) {
    const [x, y] = file[i];
    for (const [ax, ay] of Object.values(DIRS)) { const nx = ((x + ax) % W + W) % W, ny = y + ay; if (libre(g, nx, ny) && d[ny][nx] < 0) { d[ny][nx] = d[y][x] + 1; file.push([nx, ny]); } }
  }
  return d;
}

const libreE = (g, e, x, y) => e.phase > 0 ? (y >= 0 && y < H) : libre(g, x, y);     // le monstre « fantôme » traverse les murs

function dirVoulue(g, e) {                                                       // au centre d'une case : choisir où aller
  const cx = Math.floor(e.x), cy = Math.floor(e.y);
  if (e.ia) decisionIA(g, e, cx, cy);
  const [wx, wy] = e.want;
  if ((wx || wy) && libreE(g, e, cx + wx, cy + wy)) { e.dx = wx; e.dy = wy; }
  else if (!(e.dx || e.dy) || !libreE(g, e, cx + e.dx, cy + e.dy)) { e.dx = 0; e.dy = 0; }
}
function avancer(g, e, dist) {
  let garde = 0;
  while (dist > 1e-9 && garde++ < 20) {
    if (!e.dx && !e.dy) { dirVoulue(g, e); if (!e.dx && !e.dy) return; }
    const pos = e.dx ? e.x : e.y, d = e.dx || e.dy, centre = Math.floor(pos) + 0.5;
    const aller = d > 0 ? (centre > pos + 1e-9 ? centre - pos : centre + 1 - pos) : (centre < pos - 1e-9 ? pos - centre : pos - (centre - 1));
    if (dist < aller - 1e-9) { e.x += e.dx * dist; e.y += e.dy * dist; break; }
    e.x += e.dx * aller; e.y += e.dy * aller; dist -= aller;
    if (e.x < 0) e.x += W; if (e.x >= W) e.x -= W;
    dirVoulue(g, e);
  }
  if (e.x < 0) e.x += W; if (e.x >= W) e.x -= W;
}

function decisionIA(g, e, cx, cy) {
  const m = g.mon, vivants = g.pl.filter(p => !p.pris);
  if (!vivants.length) { e.want = [0, 0]; return; }
  const maintenant = g.t, visibles = vivants.filter(p => !(p.inv > 0));
  let but = null;                                                               // case visée [x, y]
  if (visibles.length) {
    let cible = visibles.find(p => p.id === m.cibleId);
    if (!cible || maintenant > m.reChoix) {
      const dm = bfs(g, cx, cy);
      const tri = visibles.map(p => [dm[Math.floor(p.y)][Math.floor(p.x)], p]).sort((a, b) => a[0] - b[0]);
      cible = (tri.length > 1 && Math.random() < 0.3 ? tri[1] : tri[0])[1];     // pas toujours le plus proche : moins prévisible
      m.cibleId = cible.id; m.reChoix = maintenant + 3 + Math.random() * 2.5;
    }
    but = [Math.floor(cible.x), Math.floor(cible.y)]; m.dernierVu = but;
  } else if (m.dernierVu && !(m.dernierVu[0] === cx && m.dernierVu[1] === cy)) but = m.dernierVu;    // la cible a disparu : il va où il l'a vue
  else {                                                                        // plus rien en vue : il rôde
    m.dernierVu = null;
    if (!m.errance || (m.errance[0] === cx && m.errance[1] === cy) || maintenant > m.finErrance) {
      const cases = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (g.m[y][x] === ".") cases.push([x, y]);
      m.errance = cases[Math.floor(Math.random() * cases.length)]; m.finErrance = maintenant + 4;
    }
    but = m.errance;
  }
  const dm = bfs(g, but[0], but[1]);
  const options = Object.values(DIRS).filter(([ax, ay]) => libre(g, cx + ax, cy + ay)).map(([ax, ay]) => ({ d: [ax, ay], v: dm[cy + ay][((cx + ax) % W + W) % W], retour: ax === -e.dx && ay === -e.dy && (e.dx || e.dy) })).filter(o => o.v >= 0);
  if (!options.length) { e.want = [0, 0]; return; }
  let choix;
  if (m.etat === "feinte" && visibles.length) {                                   // la feinte : il fait mine de s'éloigner
    const sansRetour = options.filter(o => !o.retour); choix = (sansRetour.length ? sansRetour : options).sort((a, b) => b.v - a.v)[0];
  } else choix = options.sort((a, b) => a.v - b.v)[0];
  e.want = choix.d;
}

function creer(joueurs, monstreId, graine, debut) {
  const g = { m: labyrinthe(graine), debut, fini: false, t: -1, pl: [], nouveauxPris: [], monstreId, tFin: 0 };
  const [mx, my] = [11, 7];
  const dm = bfs(g, mx, my), choisis = [];
  const cases = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (g.m[y][x] === ".") cases.push([x, y]);
  const humains = joueurs.filter(j => j.id !== monstreId);
  for (let k = 0; k < humains.length; k++) {                                     // départs éloignés du monstre et les uns des autres
    const cartes = choisis.map(c => bfs(g, c[0], c[1]));
    let meilleur = null, bv = -1;
    for (const c of cases) { const v = Math.min(dm[c[1]][c[0]], ...cartes.map(d => d[c[1]][c[0]]), 99) + Math.random() * 0.5; if (v > bv && !choisis.some(x => x[0] === c[0] && x[1] === c[1])) { bv = v; meilleur = c; } }
    choisis.push(meilleur);
  }
  g.pl = humains.map((j, i) => ({ id: j.id, nom: j.nom, x: choisis[i][0] + 0.5, y: choisis[i][1] + 0.5, dx: 0, dy: 0, want: [0, 0], pris: false, tPris: 0, sprint: 0, cd: 0, inv: 0, cap: 0, num: i }));
  const mj = joueurs.find(j => j.id === monstreId);
  g.mon = { id: monstreId || null, nom: mj ? mj.nom : null, x: mx + 0.5, y: my + 0.5, dx: 0, dy: 0, want: [0, 0], ia: !monstreId, etat: "chasse", jusque: 7, sprint: 0, cd: 0, phase: 0, cap: 0, cibleId: null, reChoix: 0, humain: !!monstreId, dernierVu: null, errance: null, finErrance: 0 };
  return g;
}
function entree(g, id, c) {
  if (g.fini || g.t < 0) return;
  const e = id === g.mon.id ? g.mon : g.pl.find(p => p.id === id);
  if (!e || e.pris) return;
  const d = c && DIRS[c.d];
  if (d) { e.want = d; if (e.dx === -d[0] && e.dy === -d[1] && (e.dx || e.dy)) { e.dx = d[0]; e.dy = d[1]; } else if (!e.dx && !e.dy) { /* à l'arrêt : dirVoulue au prochain pas */ } }
  if (c && c.a && e.cap <= 0) {                                                 // capacité spéciale (délai 20 s) : invisibilité 2 s / monstre fantôme 3 s
    if (id === g.mon.id) { if (g.mon.humain) { e.phase = 3; e.cap = CAP_DELAI; } } else { e.inv = 2; e.cap = CAP_DELAI; }
  }
  if (c && c.s && e.cd <= 0) { e.sprint = id === g.mon.id ? 0.8 : 0.7; e.cd = id === g.mon.id ? 6 : 5; }
}
const vitesseJoueur = 4.4, CAP_DELAI = 20;
function vitesseMonstre(g) {
  const t = Math.max(0, g.t), m = g.mon;
  if (m.humain) return (4.2 + 0.035 * t) * (m.sprint > 0 ? 1.5 : 1);
  const base = Math.min(6.0, 3.5 + 0.05 * t);
  return base * (m.etat === "ruee" ? 1.4 : m.etat === "feinte" ? 0.85 : 1);
}
function maj(g, dt) {
  g.t = (Date.now() - g.debut) / 1000;
  if (g.t < 0 || g.fini) return;
  dt = Math.min(dt, 0.1);
  const m = g.mon;
  for (const e of [m, ...g.pl]) { for (const k of ["cd", "sprint", "cap", "inv", "phase"]) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt); }
  if (!(m.phase > 0) && m.humain && libre(g, Math.floor(m.x), Math.floor(m.y)) === false) m.phase = 0.05;   // fin du fantôme dans un mur : il continue jusqu'à en sortir
  if (m.ia) {                                                                    // machine à états du monstre : chasse → feinte → ruée
    if (g.t >= m.jusque) {
      if (m.etat === "chasse") { m.etat = "feinte"; m.jusque = g.t + 1.1; }
      else if (m.etat === "feinte") { m.etat = "ruee"; m.jusque = g.t + 1.6; m.reChoix = 0; }
      else { m.etat = "chasse"; m.jusque = g.t + 5 + Math.random() * 5; }
    }
  }
  avancer(g, m, vitesseMonstre(g) * dt);
  for (const p of g.pl) if (!p.pris) avancer(g, p, vitesseJoueur * (p.sprint > 0 ? 1.5 : 1) * dt);
  for (const p of g.pl) {
    if (p.pris) continue;
    let dx = Math.abs(p.x - m.x); if (dx > W / 2) dx = W - dx;
    if (Math.hypot(dx, p.y - m.y) < 0.62) { p.pris = true; p.tPris = Math.max(1, Math.round(g.t * 1000)); g.nouveauxPris.push({ id: p.id, ms: p.tPris }); }
  }
  if (g.t >= DUREE_MAX || g.pl.every(p => p.pris)) { g.fini = true; g.tFin = Math.min(g.t, DUREE_MAX); }
}
const r2 = v => Math.round(v * 100) / 100;
function instantane(g, avecGrille) {
  return { t: Date.now(), phase: g.t < 0 ? "attente" : g.fini ? "fini" : "jeu", temps: r2(Math.max(0, Math.min(g.t, DUREE_MAX))), duree: DUREE_MAX,
    grille: avecGrille ? g.m : null,
    monstre: { x: r2(g.mon.x), y: r2(g.mon.y), dx: g.mon.dx, dy: g.mon.dy, etat: g.mon.etat, humain: g.mon.humain, id: g.mon.id, nom: g.mon.nom, cd: r2(g.mon.cd), sprint: g.mon.sprint > 0, phase: g.mon.phase > 0, cap: r2(g.mon.cap), v: r2(vitesseMonstre(g) / (g.mon.humain && g.mon.sprint > 0 ? 1.5 : 1)) },
    joueurs: g.pl.map(p => ({ id: p.id, nom: p.nom, num: p.num, x: r2(p.x), y: r2(p.y), dx: p.dx, dy: p.dy, pris: p.pris, tPris: p.tPris, cd: r2(p.cd), sprint: p.sprint > 0, inv: p.inv > 0, cap: r2(p.cap), v: vitesseJoueur })) };
}
function pourMonstre(snap) {                                                       // ce que voit le monstre-joueur : les invisibles disparaissent
  return { ...snap, joueurs: snap.joueurs.map(p => p.inv && !p.pris ? { ...p, cache: true, x: -9, y: -9 } : p) };
}
module.exports = { pourMonstre, creer, entree, maj, instantane, labyrinthe, avancer, bfs, DUREE_MAX, W, H };
