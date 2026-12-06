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
    const lisser = (id, x, y) => {
      let a = aff.get(id); if (!a) { a = { x, y }; aff.set(id, a); }
      let ddx = x - a.x; if (Math.abs(ddx) > W / 2) { a.x = x; ddx = 0; }              // passage par le tunnel
      if (Math.abs(y - a.y) > 3) a.y = y;
      a.x += ddx * 0.45; a.y += (y - a.y) * 0.45; return a;
    };
    const touches = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
    let derniere = null;
    const kd = ev => {
      if (ev.code === "Space") { ev.preventDefault(); if (!ev.repeat) post({ s: 1 }); return; }
      const d = touches[ev.code]; if (!d) return; ev.preventDefault();
      if (d !== derniere || !ev.repeat) { derniere = d; post({ d }); }
    };
    document.addEventListener("keydown", kd);
    $("#mj-info").textContent = "Flèches / ZQSD : te déplacer · Espace : sprint (recharge 5 s) · tunnel sur les côtés";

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
    function pacman(x, y, dx, dy, couleur, nom, moi, sprint) {
      const cx = x * T, cy = y * T, r = T * 0.4, ang = (dx === 1 ? 0 : dx === -1 ? Math.PI : dy === 1 ? Math.PI / 2 : dy === -1 ? -Math.PI / 2 : 0);
      const bouche = (0.12 + 0.28 * Math.abs(Math.sin(anim * 9))) * (dx || dy ? 1 : 0.3);
      if (sprint) { g.fillStyle = "rgba(250,250,250,.25)"; g.beginPath(); g.arc(cx, cy, r * 1.5, 0, 7); g.fill(); }
      g.fillStyle = couleur; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, ang + bouche, ang + Math.PI * 2 - bouche); g.closePath(); g.fill();
      if (moi) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + 4, 0, 7); g.stroke(); }
      g.fillStyle = "#fff"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText(nom, cx, cy - r - 6);
    }
    function monstre(x, y, m) {
      const cx = x * T, cy = y * T, r = T * 0.46;
      const couleur = m.humain ? "#a855f7" : m.etat === "ruee" ? "#ef4444" : m.etat === "feinte" ? "#f59e0b" : "#dc2626";
      if (m.etat === "ruee" || m.sprint) { g.fillStyle = "rgba(239,68,68,.3)"; g.beginPath(); g.arc(cx, cy, r * 1.7 + 3 * Math.sin(anim * 20), 0, 7); g.fill(); }
      g.fillStyle = couleur; g.beginPath(); g.arc(cx, cy - 2, r, Math.PI, 0); g.lineTo(cx + r, cy + r - 2);
      for (let i = 0; i < 4; i++) g.lineTo(cx + r - (i + 0.5) * (r * 2 / 4), cy + r - 2 - (i % 2 === 0 ? 7 : 0));
      g.lineTo(cx - r, cy + r - 2); g.closePath(); g.fill();
      const ox = (m.dx || 0) * 3, oy = (m.dy || 0) * 3;
      for (const s of [-1, 1]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + s * 6, cy - 4, 5, 0, 7); g.fill(); g.fillStyle = m.etat === "feinte" ? "#f59e0b" : "#1d4ed8"; g.beginPath(); g.arc(cx + s * 6 + ox, cy - 4 + oy, 2.5, 0, 7); g.fill(); }
      if (m.humain && m.nom) { g.fillStyle = "#e9d5ff"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText("👹 " + m.nom, cx, cy - r - 8); }
      else if (m.etat === "feinte") { g.fillStyle = "#f59e0b"; g.font = "bold 18px sans-serif"; g.textAlign = "center"; g.fillText("?", cx, cy - r - 6); }
      else if (m.etat === "ruee") { g.fillStyle = "#ef4444"; g.font = "bold 18px sans-serif"; g.textAlign = "center"; g.fillText("!!", cx, cy - r - 6); }
    }
    let raf;
    function boucle() {
      raf = requestAnimationFrame(boucle); anim += 0.016;
      if (!grille) { g.fillStyle = "#050816"; g.fillRect(0, 0, W * T, H * T); g.fillStyle = "#fff"; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("Prépare-toi…", W * T / 2, H * T / 2); return; }
      dessinerGrille();
      if (!etat) return;
      for (const p of etat.joueurs) {
        const a = lisser(p.id, p.x, p.y);
        if (p.pris) { g.fillStyle = "rgba(148,163,184,.55)"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText("✖", a.x * T, a.y * T + 7); continue; }
        pacman(a.x, a.y, p.dx, p.dy, COULEURS[p.num % COULEURS.length], p.nom, p.id === monId, p.sprint);
      }
      const am = lisser("monstre", etat.monstre.x, etat.monstre.y); monstre(am.x, am.y, etat.monstre);
      // bandeau
      const moi = etat.joueurs.find(p => p.id === monId), jeSuisMonstre = etat.monstre.id === monId;
      g.fillStyle = "rgba(2,6,23,.75)"; g.fillRect(0, 0, W * T, 26);
      g.fillStyle = "#fff"; g.font = "bold 15px sans-serif"; g.textAlign = "left";
      const vivants = etat.joueurs.filter(p => !p.pris).length;
      g.fillText(`⏱ ${Math.max(0, Math.ceil(etat.duree - etat.temps))} s   ·   survivants : ${vivants} / ${etat.joueurs.length}`, 8, 18);
      const cd = jeSuisMonstre ? etat.monstre.cd : moi ? moi.cd : 0;
      g.textAlign = "right"; g.fillStyle = cd > 0 ? "#94a3b8" : "#4ade80";
      g.fillText(jeSuisMonstre ? (cd > 0 ? `Sprint dans ${cd.toFixed(1)} s` : "Sprint prêt (Espace) !") : moi ? (moi.pris ? "Tu as été attrapé… regarde la fin !" : cd > 0 ? `Sprint dans ${cd.toFixed(1)} s` : "Sprint prêt (Espace) !") : "", W * T - 8, 18);
      if (jeSuisMonstre && etat.phase === "jeu") { g.fillStyle = "rgba(168,85,247,.9)"; g.font = "bold 16px sans-serif"; g.textAlign = "center"; g.fillText("👹 Tu es le monstre : attrape-les tous !", W * T / 2, H * T - 10); }
      if (moi && moi.pris && !dernierSon) { dernierSon = true; bip && bip([[300, 0.1], [200, 0.15], [120, 0.25]], "sawtooth", 0.08); }
      if (etat.phase === "fini") { g.fillStyle = "rgba(2,6,23,.6)"; g.fillRect(0, H * T / 2 - 30, W * T, 60); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText(vivants ? "Les survivants ont tenu bon !" : "Le monstre a gagné !", W * T / 2, H * T / 2 + 10); }
    }
    raf = requestAnimationFrame(boucle);
    actif = { recevoir(m) { if (m.grille) grille = m.grille; etat = m; recu = Date.now(); }, stop() { cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
