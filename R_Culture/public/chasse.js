// Chasse au monstre (style Pac-Man) : le serveur calcule tout ; ici on affiche et on envoie la direction voulue.
const CHASSE = (() => {
  const $ = s => document.querySelector(s);
  const T = 36, W = 21, H = 15;
  const COULEURS = ["#facc15", "#38bdf8", "#4ade80", "#f472b6", "#fb923c", "#a78bfa", "#f87171", "#2dd4bf", "#e2e8f0", "#fde68a"];
  let actif = null;

  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const cv = document.createElement("canvas"); cv.width = W * T; cv.height = H * T; cv.className = "lon-canvas"; cv.style.cursor = "default"; scene.append(cv);
    const g = cv.getContext("2d");
    let grille = null, etat = null, recu = 0, anim = 0, dernierSon = false;
    const aff = new Map();                       // id -> position affichée (lissée)
    // ----- prédiction locale : mon personnage réagit tout de suite (mêmes règles de déplacement que le serveur) -----
    let loc = null, tPrec = performance.now(), idMoi = null;
    const libre = (x, y) => { x = ((x % W) + W) % W; return y >= 0 && y < H && (grille[y][x] !== "#" || !!(loc && loc.phase > 0)); };   // monstre fantôme : traverse les murs
    const dirVoulue = e => {
      const cx = Math.floor(e.x), cy = Math.floor(e.y), [wx, wy] = e.want;
      if ((wx || wy) && libre(cx + wx, cy + wy)) { e.dx = wx; e.dy = wy; }
      else if (!(e.dx || e.dy) || !libre(cx + e.dx, cy + e.dy)) { e.dx = 0; e.dy = 0; }
    };
    const avancer = (e, dist) => {
      let garde = 0;
      while (dist > 1e-9 && garde++ < 20) {
        if (!e.dx && !e.dy) { dirVoulue(e); if (!e.dx && !e.dy) return; }
        const pos = e.dx ? e.x : e.y, d = e.dx || e.dy, centre = Math.floor(pos) + 0.5;
        const aller = d > 0 ? (centre > pos + 1e-9 ? centre - pos : centre + 1 - pos) : (centre < pos - 1e-9 ? pos - centre : pos - (centre - 1));
        if (dist < aller - 1e-9) { e.x += e.dx * dist; e.y += e.dy * dist; break; }
        e.x += e.dx * aller; e.y += e.dy * aller; dist -= aller;
        if (e.x < 0) e.x += W; if (e.x >= W) e.x -= W;
        dirVoulue(e);
      }
      if (e.x < 0) e.x += W; if (e.x >= W) e.x -= W;
    };
    const DIRV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
    const lisser = (id, x, y) => {
      let a = aff.get(id); if (!a) { a = { x, y }; aff.set(id, a); }
      let ddx = x - a.x; if (Math.abs(ddx) > W / 2) { a.x = x; ddx = 0; }              // passage par le tunnel
      if (Math.abs(y - a.y) > 3) a.y = y;
      const k = 1 - Math.exp(-dtF * 22);
      a.x += ddx * k; a.y += (y - a.y) * k; return a;
    };
    const posterCap = () => { post({ a: 1 }); if (loc && loc.cap <= 0) { loc.cap = 20; if (loc.mon) loc.phase = 3; else loc.inv = 2; } };
    const touches = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
    let derniere = null;
    const kd = ev => {
      if (ev.code === "Space") { ev.preventDefault(); if (!ev.repeat) { post({ s: 1 }); if (loc && loc.cd <= 0) { loc.sprint = loc.mon ? 0.8 : 0.7; loc.cd = loc.mon ? 6 : 5; } } return; }
      if (ev.code === "KeyE") { ev.preventDefault(); if (!ev.repeat) posterCap(); return; }
      const d = touches[ev.code]; if (!d) return; ev.preventDefault();
      if (d !== derniere || !ev.repeat) {
        derniere = d; post({ d });
        if (loc) {                                   // la dernière touche pressée est celle qui compte ; demi-tour immédiat
          const v = DIRV[d]; loc.want = v;
          if (loc.dx === -v[0] && loc.dy === -v[1] && (loc.dx || loc.dy)) { loc.dx = v[0]; loc.dy = v[1]; }
        }
      }
    };
    document.addEventListener("keydown", kd);
    $("#mj-info").textContent = "Flèches / ZQSD : te déplacer · Espace : sprint (5 s) · E : invisibilité 2 s (20 s) · policier : E = traverser les murs";

    function mur(x, y) { return y < 0 || y >= H || x < 0 || x >= W ? true : grille[y][x] === "#"; }
    function dessinerGrille() {
      g.fillStyle = "#050816"; g.fillRect(0, 0, W * T, H * T);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (mur(x, y)) {
          g.fillStyle = "#1e3a8a"; g.fillRect(x * T + 2, y * T + 2, T - 4, T - 4);
          g.strokeStyle = "#3b82f6"; g.lineWidth = 2; g.strokeRect(x * T + 3, y * T + 3, T - 6, T - 6);
        } else { g.fillStyle = "#334155"; g.beginPath(); g.arc(x * T + T / 2, y * T + T / 2, 2, 0, 7); g.fill(); }
      }
    }
    function robe(x, y, dx, dy, couleur, nom, moi, sprint, inv) {              // tenue 2 : longue robe blanche, bonnet de la couleur du joueur
      const cx = x * T, cy = y * T, r = T * 0.36, pas = (dx || dy) ? Math.sin(anim * 16) * 2 : 0;
      g.globalAlpha = inv ? 0.3 : 1;
      if (sprint) { g.fillStyle = "rgba(250,250,250,.25)"; g.beginPath(); g.arc(cx, cy, r * 1.7, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx, cy + r + 5, r, 4, 0, 0, 7); g.fill();
      g.fillStyle = "#e2e8f0"; g.fillRect(cx - 6 + pas, cy + r + 1, 5, 5); g.fillRect(cx + 1 - pas, cy + r + 1, 5, 5);            // pieds
      g.fillStyle = "#f8fafc"; g.beginPath(); g.moveTo(cx - r * 0.7, cy - 3); g.lineTo(cx + r * 0.7, cy - 3); g.lineTo(cx + r * 1.15, cy + r + 2); g.lineTo(cx - r * 1.15, cy + r + 2); g.closePath(); g.fill();
      g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + r + 2); g.moveTo(cx - 6, cy + 3); g.lineTo(cx - 8, cy + r + 2); g.moveTo(cx + 6, cy + 3); g.lineTo(cx + 8, cy + r + 2); g.stroke();
      g.fillStyle = "#fcd9b6"; g.beginPath(); g.arc(cx, cy - 8, r * 0.72, 0, 7); g.fill();                                       // tête
      g.fillStyle = couleur; g.beginPath(); g.arc(cx, cy - 10, r * 0.74, Math.PI, 0); g.fill(); g.fillRect(cx - r * 0.74, cy - 11, r * 1.48, 3);   // bonnet
      g.fillStyle = "#111"; const ox = (dx || 0) * 1.5, oy = (dy || 0);
      g.beginPath(); g.arc(cx - 3.5 + ox, cy - 6 + oy, 1.8, 0, 7); g.arc(cx + 3.5 + ox, cy - 6 + oy, 1.8, 0, 7); g.fill();
      if (moi) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + 8, 0, 7); g.stroke(); }
      g.fillStyle = "#fff"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText(nom, cx, cy - r - 14);
      g.globalAlpha = 1;
    }
    function pacman(x, y, dx, dy, couleur, nom, moi, sprint, inv, num) {
      if (num % 2 === 1) return robe(x, y, dx, dy, couleur, nom, moi, sprint, inv);            // un voleur qui fuit : cagoule de la couleur du joueur + masque noir
      const cx = x * T, cy = y * T, r = T * 0.36, pas = (dx || dy) ? Math.sin(anim * 16) * 3 : 0;
      g.globalAlpha = inv ? 0.3 : 1;
      if (sprint) { g.fillStyle = "rgba(250,250,250,.25)"; g.beginPath(); g.arc(cx, cy, r * 1.7, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx, cy + r + 4, r * 0.9, 4, 0, 0, 7); g.fill();
      g.fillStyle = "#1e293b"; g.fillRect(cx - 7 + pas, cy + r - 2, 5, 7); g.fillRect(cx + 2 - pas, cy + r - 2, 5, 7);        // jambes
      g.fillStyle = "#f8fafc"; for (let i = 0; i < 3; i++) g.fillRect(cx - r + 1, cy + 2 + i * 6, r * 2 - 2, 3);                 // pull rayé
      g.fillStyle = "#111827"; for (let i = 0; i < 3; i++) g.fillRect(cx - r + 1, cy + 5 + i * 6, r * 2 - 2, 3);
      g.fillStyle = "#fcd9b6"; g.beginPath(); g.arc(cx, cy - 5, r * 0.78, 0, 7); g.fill();                                       // tête
      g.fillStyle = couleur; g.beginPath(); g.arc(cx, cy - 8, r * 0.8, Math.PI, 0); g.fill(); g.fillRect(cx - r * 0.8, cy - 9, r * 1.6, 4);   // bonnet
      g.fillStyle = "#0f172a"; g.fillRect(cx - r * 0.7, cy - 6, r * 1.4, 6);                                                     // masque
      g.fillStyle = "#fff"; const ox = (dx || 0) * 1.5, oy = (dy || 0) * 1;
      g.beginPath(); g.arc(cx - 4 + ox, cy - 3 + oy, 2, 0, 7); g.arc(cx + 4 + ox, cy - 3 + oy, 2, 0, 7); g.fill();
      if (moi) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + 8, 0, 7); g.stroke(); }
      g.fillStyle = "#fff"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText(nom, cx, cy - r - 12);
      g.globalAlpha = 1;
    }
    function monstre(x, y, m) {                                               // le policier (casquette, uniforme, gyrophare)
      const cx = x * T, cy = y * T, r = T * 0.4, fort = m.etat === "ruee" || m.sprint, clign = Math.floor(anim * 6) % 2 === 0;
      g.globalAlpha = m.phase ? 0.45 : 1;
      if (fort) { g.fillStyle = clign ? "rgba(239,68,68,.35)" : "rgba(59,130,246,.35)"; g.beginPath(); g.arc(cx, cy, r * 1.9 + 3 * Math.sin(anim * 20), 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx, cy + r + 3, r, 4, 0, 0, 7); g.fill();
      const pas = (m.dx || m.dy) ? Math.sin(anim * 14) * 3 : 0;
      g.fillStyle = "#0b1b4d"; g.fillRect(cx - 8 + pas, cy + r - 4, 6, 8); g.fillRect(cx + 2 - pas, cy + r - 4, 6, 8);          // jambes
      g.fillStyle = m.humain ? "#4c1d95" : "#1d4ed8"; g.fillRect(cx - r, cy - 4, r * 2, r + 4);                                  // veste
      g.fillStyle = "#facc15"; g.beginPath(); g.arc(cx - 6, cy + 2, 3, 0, 7); g.fill();                                          // badge
      g.fillStyle = "#fcd9b6"; g.beginPath(); g.arc(cx, cy - 9, r * 0.68, 0, 7); g.fill();                                       // tête
      g.fillStyle = "#0f172a"; g.fillRect(cx - r * 0.75, cy - 18, r * 1.5, 6); g.fillRect(cx - r * 0.95, cy - 13, r * 1.9, 3);   // casquette
      g.fillStyle = "#facc15"; g.fillRect(cx - 2, cy - 18, 4, 4);
      const ox = (m.dx || 0) * 2, oy = (m.dy || 0) * 1.5;
      g.fillStyle = "#111"; g.beginPath(); g.arc(cx - 4 + ox, cy - 8 + oy, 2, 0, 7); g.arc(cx + 4 + ox, cy - 8 + oy, 2, 0, 7); g.fill();
      g.strokeStyle = "#7f1d1d"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 3, cy - 3); g.lineTo(cx + 3, cy - 3); g.stroke();   // moustache sérieuse
      g.fillStyle = clign ? "#ef4444" : "#3b82f6"; g.fillRect(cx - 4, cy - 24, 8, 5);                                            // gyrophare
      g.fillStyle = "#e2e8f0"; g.fillRect(cx - 5, cy - 20, 10, 2);
      if (m.humain && m.nom) { g.fillStyle = "#e9d5ff"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText("🚔 " + m.nom, cx, cy - r - 16); }
      else if (m.etat === "feinte") { g.fillStyle = "#f59e0b"; g.font = "bold 18px sans-serif"; g.textAlign = "center"; g.fillText("?", cx, cy - r - 16); }
      else if (m.etat === "ruee") { g.fillStyle = "#ef4444"; g.font = "bold 18px sans-serif"; g.textAlign = "center"; g.fillText("!!", cx, cy - r - 16); }
      g.globalAlpha = 1;
    }
    let raf, dtF = 0.016;
    function boucle() {
      raf = requestAnimationFrame(boucle);
      const maintenant = performance.now(); dtF = Math.min(0.05, (maintenant - tPrec) / 1000); tPrec = maintenant; anim += dtF;
      if (loc && etat && grille) {                  // mon personnage avance localement, sans attendre le serveur
        const base = loc.mon ? loc.vBase : loc.vBase;
        for (const k of ["cap", "inv", "phase"]) if (loc[k] > 0) loc[k] = Math.max(0, loc[k] - dtF);
        if (loc.cd > 0) loc.cd = Math.max(0, loc.cd - dtF); if (loc.sprint > 0) loc.sprint = Math.max(0, loc.sprint - dtF);
        avancer(loc, base * (loc.sprint > 0 || loc.sSrv ? 1.5 : 1) * dtF);
      }
      if (!grille) { g.fillStyle = "#050816"; g.fillRect(0, 0, W * T, H * T); g.fillStyle = "#fff"; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("Prépare-toi…", W * T / 2, H * T / 2); return; }
      dessinerGrille();
      if (!etat) return;
      for (let p of etat.joueurs) {
        if (p.cache) continue;
        const a = (loc && !loc.mon && p.id === monId && !p.pris) ? { x: loc.x, y: loc.y } : lisser(p.id, p.x, p.y);
        if (loc && !loc.mon && p.id === monId) { p = { ...p, dx: loc.dx, dy: loc.dy, sprint: p.sprint || loc.sprint > 0, inv: p.inv || loc.inv > 0 }; }
        if (p.pris) { g.fillStyle = "rgba(148,163,184,.55)"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText("✖", a.x * T, a.y * T + 7); continue; }
        pacman(a.x, a.y, p.dx, p.dy, COULEURS[p.num % COULEURS.length], p.nom, p.id === monId, p.sprint, p.inv, p.num);
      }
      const mi = loc && loc.mon ? { ...etat.monstre, dx: loc.dx, dy: loc.dy, sprint: etat.monstre.sprint || loc.sprint > 0, phase: etat.monstre.phase || loc.phase > 0 } : etat.monstre;
      const am = loc && loc.mon ? { x: loc.x, y: loc.y } : lisser("monstre", etat.monstre.x, etat.monstre.y); monstre(am.x, am.y, mi);
      // bandeau
      const moi = etat.joueurs.find(p => p.id === monId), jeSuisMonstre = etat.monstre.id === monId;
      g.fillStyle = "rgba(2,6,23,.75)"; g.fillRect(0, 0, W * T, 26);
      g.fillStyle = "#fff"; g.font = "bold 15px sans-serif"; g.textAlign = "left";
      const vivants = etat.joueurs.filter(p => !p.pris).length;
      g.fillText(`⏱ ${Math.max(0, Math.ceil(etat.duree - etat.temps))} s   ·   survivants : ${vivants} / ${etat.joueurs.length}`, 8, 18);
      const cd = loc ? loc.cd : (jeSuisMonstre ? etat.monstre.cd : moi ? moi.cd : 0);
      g.textAlign = "right"; g.fillStyle = cd > 0 ? "#94a3b8" : "#4ade80";
      g.fillText(jeSuisMonstre ? (cd > 0 ? `Sprint dans ${cd.toFixed(1)} s` : "Sprint prêt (Espace) !") : moi ? (moi.pris ? "Tu as été attrapé… regarde la fin !" : cd > 0 ? `Sprint dans ${cd.toFixed(1)} s` : "Sprint prêt (Espace) !") : "", W * T - 8, 18);
      const cap = loc ? loc.cap : (jeSuisMonstre ? etat.monstre.cap : moi ? moi.cap : 0);
      if (jeSuisMonstre || (moi && !moi.pris)) { g.textAlign = "left"; g.fillStyle = cap > 0 ? "#94a3b8" : "#c084fc"; g.fillText(jeSuisMonstre ? (cap > 0 ? `Murs (police) dans ${cap.toFixed(0)} s` : "E : traverser les murs !") : (cap > 0 ? `Invisibilité dans ${cap.toFixed(0)} s` : "E : invisibilité !"), 8, H * T - 10); }
      if (jeSuisMonstre && etat.phase === "jeu") { g.fillStyle = "rgba(168,85,247,.9)"; g.font = "bold 16px sans-serif"; g.textAlign = "center"; g.fillText("👹 Tu es le policier : attrape-les tous !", W * T / 2, H * T - 10); }
      if (moi && moi.pris && !dernierSon) { dernierSon = true; bip && bip([[300, 0.1], [200, 0.15], [120, 0.25]], "sawtooth", 0.08); }
      if (etat.phase === "fini") { g.fillStyle = "rgba(2,6,23,.6)"; g.fillRect(0, H * T / 2 - 30, W * T, 60); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText(vivants ? "Les survivants ont tenu bon !" : "La police a gagné !", W * T / 2, H * T / 2 + 10); }
    }
    raf = requestAnimationFrame(boucle);
    function reconcilier(m) {
      const jeSuisMonstre = m.monstre.id === monId, p = m.joueurs.find(x => x.id === monId);
      const srv = jeSuisMonstre ? m.monstre : p;
      if (!srv || (p && p.pris && !jeSuisMonstre) || m.phase === "attente") { loc = null; return; }
      const base = srv.v;
      if (!loc || loc.mon !== jeSuisMonstre) loc = { x: srv.x, y: srv.y, dx: srv.dx, dy: srv.dy, want: [0, 0], sprint: 0, cd: srv.cd, cap: srv.cap || 0, inv: 0, phase: 0, mon: jeSuisMonstre };
      let ddx = Math.abs(srv.x - loc.x); if (ddx > W / 2) ddx = W - ddx;
      if (Math.hypot(ddx, srv.y - loc.y) > 2.2) { loc.x = srv.x; loc.y = srv.y; loc.dx = srv.dx; loc.dy = srv.dy; }   // trop d'écart : on recale sur le serveur
      loc.vBase = base; loc.sSrv = !!srv.sprint; if (srv.cd > loc.cd + 0.5) loc.cd = srv.cd; if ((srv.cap || 0) > loc.cap + 0.5) loc.cap = srv.cap; if (srv.phase) loc.phase = Math.max(loc.phase, 0.05); else if (loc.phase > 0 && srv.cap < 19) loc.phase = 0;
    }
    actif = { recevoir(m) { if (m.grille) grille = m.grille; etat = m; recu = Date.now(); if (grille) reconcilier(m); }, stop() { cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
