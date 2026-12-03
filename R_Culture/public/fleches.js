// Fuis la lave — course aux flèches (la hauteur est calculée par le serveur ; la suite de flèches est la même pour tous)
const FLECHES = (() => {
  const $ = s => document.querySelector(s);
  const L = 900, H = 540, GAIN = 7;
  let actif = null, dernier = null;

  function rng(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function demarrer(monId, graine, post, bip) {
    arreter(); dernier = null;
    const scene = $("#mj-scene"); scene.replaceChildren();
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; cv.className = "lon-canvas"; cv.style.cursor = "default"; scene.append(cv);
    $("#mj-info").textContent = "Tape la flèche affichée (↑ ↓ ← →) le plus vite possible !";
    const g = cv.getContext("2d");
    const r = rng(graine), suite = Array.from({ length: 2000 }, () => Math.floor(r() * 4));
    const code = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
    let idx = 0, secoue = 0, flash = 0, flashCouleur = "#22c55e";
    const affiche = new Map();                  // id -> hauteur affichée (lissée)
    const kd = ev => {
      if (!(ev.code in code)) return; ev.preventDefault(); if (ev.repeat) return;
      if (!dernier || dernier.t < 0 || dernier.f) return;
      const moiP = dernier.p.find(p => p[0] === monId); if (!moiP || !moiP[4]) return;
      if (code[ev.code] === suite[idx]) { idx++; flash = 1; flashCouleur = "#22c55e"; bip && bip([[560 + (idx % 6) * 40, 0.04]], "triangle", 0.05); post({ t: "ok", n: idx }); }
      else { secoue = 1; flash = 1; flashCouleur = "#ef4444"; bip && bip([[150, 0.12]], "sawtooth", 0.07); post({ t: "ko" }); }
    };
    document.addEventListener("keydown", kd);

    const FL = ["⬆", "➡", "⬇", "⬅"];
    const fleche = (cx, cy, d, taille, couleur) => {         // flèche dessinée
      g.save(); g.translate(cx, cy); g.rotate(d * Math.PI / 2); g.fillStyle = couleur;
      g.beginPath(); g.moveTo(0, -taille); g.lineTo(taille * 0.9, 0); g.lineTo(taille * 0.38, 0); g.lineTo(taille * 0.38, taille); g.lineTo(-taille * 0.38, taille); g.lineTo(-taille * 0.38, 0); g.lineTo(-taille * 0.9, 0); g.closePath(); g.fill(); g.restore();
    };
    const colonne = (x, y, w, h, nom, alt, vivant, estMoi, petit, mortA) => {
      g.fillStyle = "#1e293b"; g.fillRect(x, y, w, h);
      const hautLave = 46, zone = h - hautLave;
      const py = y + (1 - alt / 100) * (zone - 26) + 4;
      // lave
      const t = performance.now() / 400;
      g.fillStyle = "#dc2626"; g.beginPath(); g.moveTo(x, y + h);
      for (let i = 0; i <= w; i += 4) g.lineTo(x + i, y + zone + Math.sin(t + i / 9) * 4);
      g.lineTo(x + w, y + h); g.closePath(); g.fill();
      g.fillStyle = "#f97316"; g.fillRect(x, y + zone + 14, w, hautLave - 14);
      // alerte
      if (vivant && alt < 30) { g.fillStyle = `rgba(239,68,68,${0.15 + 0.15 * Math.sin(performance.now() / 120)})`; g.fillRect(x, y, w, zone); }
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = (petit ? 22 : 40) + "px sans-serif";
      g.fillText(vivant ? "🧗" : "🔥", x + w / 2, vivant ? py + 14 : y + zone + 20);
      g.strokeStyle = estMoi ? "#facc15" : "#475569"; g.lineWidth = estMoi ? 4 : 2; g.strokeRect(x, y, w, h);
      g.fillStyle = "#fff"; g.font = (petit ? "bold 11px" : "bold 16px") + " sans-serif"; g.textBaseline = "alphabetic";
      g.fillText(petit && w < 46 ? nom.slice(0, 4) : nom.slice(0, 12), x + w / 2, y + h + 16);
      if (!vivant) { g.fillStyle = "#fca5a5"; g.font = (petit ? "10px" : "14px") + " sans-serif"; g.fillText(mortA.toFixed(1).replace(".", ",") + " s", x + w / 2, y + h + (petit ? 28 : 34)); }
    };

    let raf = 0;
    const dessiner = () => {
      raf = requestAnimationFrame(dessiner);
      g.fillStyle = "#0f172a"; g.fillRect(0, 0, L, H);
      const s = dernier;
      if (!s) { g.fillStyle = "#fff"; g.font = "24px sans-serif"; g.textAlign = "center"; g.fillText("Connexion…", L / 2, H / 2); return; }
      const moiP = s.p.find(p => p[0] === monId);
      const autres = s.p.filter(p => p[0] !== monId);
      for (const p of s.p) { const cible = p[0] === monId && p[4] ? Math.min(100, p[2] + GAIN * Math.max(0, idx - p[3])) : p[2]; const v = affiche.has(p[0]) ? affiche.get(p[0]) : cible; affiche.set(p[0], v + (cible - v) * 0.35); }
      // mon panneau
      const vivant = moiP && moiP[4];
      if (moiP) {
        g.save(); if (secoue > 0) g.translate(Math.sin(performance.now() / 25) * 8 * secoue, 0);
        colonne(30, 70, 150, 380, moiP[1], affiche.get(monId), !!vivant, true, false, moiP[5]);
        g.restore();
        // grande flèche
        const cx = 400, cy = 230;
        g.fillStyle = flash > 0 ? flashCouleur + "55" : "#1e293b"; g.fillRect(cx - 130, cy - 130, 260, 260); g.strokeStyle = "#94a3b8"; g.lineWidth = 3; g.strokeRect(cx - 130, cy - 130, 260, 260);
        if (vivant && s.t >= 0 && !s.f) {
          fleche(cx, cy + 6, suite[idx], 90, "#f8fafc");
          for (let k = 1; k <= 3; k++) fleche(cx - 120 + k * 60 + 60, cy + 175, suite[idx + k], 16 - k * 2, `rgba(248,250,252,${0.7 - k * 0.15})`);
          g.fillStyle = "#94a3b8"; g.font = "14px sans-serif"; g.textAlign = "center"; g.fillText("suivantes", cx - 60, cy + 180);
        } else if (!vivant) { g.fillStyle = "#fca5a5"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("🔥 Tombé dans la lave !", cx, cy - 10); g.font = "20px sans-serif"; g.fillStyle = "#fff"; g.fillText(`Tu as tenu ${moiP[5].toFixed(1).replace(".", ",")} s`, cx, cy + 28); }
      }
      flash = Math.max(0, flash - 0.08); secoue = Math.max(0, secoue - 0.06);
      // les autres
      const n = autres.length;
      if (n) {
        const zoneX = 610, zoneW = 270, w = Math.min(70, (zoneW - (n - 1) * 6) / n), petit = n > 3;
        autres.forEach((p, i) => colonne(zoneX + i * (w + 6), 70, w, 380, p[1], affiche.get(p[0]), !!p[4], false, true, p[5]));
      }
      // en-tête
      g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 18px sans-serif";
      g.fillText(s.t < 0 ? "Prépare-toi…" : `⏱ ${Math.max(0, s.t).toFixed(0)} s · la lave monte : −${s.v} /s · ${s.p.filter(p => p[4]).length} en vie`, L / 2, 40);
      if (s.t < 0) { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, 0, L, H); g.fillStyle = "#fff"; g.font = "bold 96px sans-serif"; g.fillText(Math.ceil(-s.t), L / 2, H / 2 + 30); }
      if (s.f) { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H / 2 - 50, L, 100); g.fillStyle = "#facc15"; g.font = "bold 44px sans-serif"; g.fillText("Fin de la course !", L / 2, H / 2 + 14); }
    };
    raf = requestAnimationFrame(dessiner);
    actif = { arreter() { cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(s) { if (actif) dernier = s; }
  function arreter() { if (actif) { actif.arreter(); actif = null; } dernier = null; }
  return { demarrer, recevoir, arreter };
})();
