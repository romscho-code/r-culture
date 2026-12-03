// Course de karts — affichage et commandes (le serveur gère bananes, tours et classement)
const KARTS = (() => {
  const $ = s => document.querySelector(s);
  const L = 900, H = 540;
  let actif = null, snaps = [];

  function demarrer(monId, post, bip) {
    arreter(); snaps = [];
    const scene = $("#mj-scene"); scene.replaceChildren();
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; cv.className = "lon-canvas"; cv.style.cursor = "default"; scene.append(cv);
    $("#mj-info").textContent = "↑ ou W : accélérer · ↓ ou S : freiner · ← → ou A D : tourner · Espace : poser une banane";
    const g = cv.getContext("2d");
    const touches = { u: false, d: false, l: false, r: false };
    const code = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
    const envoi = () => post({ t: "in", ...touches });
    const kd = ev => {
      if (ev.code === "Space") { ev.preventDefault(); if (!ev.repeat) { post({ t: "ban" }); bip && bip([[300, 0.06], [220, 0.08]], "square", 0.05); } return; }
      const k = code[ev.code]; if (!k) return; ev.preventDefault(); if (!touches[k]) { touches[k] = true; envoi(); } };
    const ku = ev => { const k = code[ev.code]; if (!k) return; touches[k] = false; envoi(); };
    const md = ev => { if (ev.button === 0) post({ t: "ban" }); };
    document.addEventListener("keydown", kd); document.addEventListener("keyup", ku); cv.addEventListener("mousedown", md);
    const rappel = setInterval(envoi, 800);

    const moi = { x: 0, y: 0, ang: 0, v: 0, stun: 0, init: false, tPrec: performance.now() };
    const courant = () => {
      if (!snaps.length) return null;
      const t = performance.now() - 55; let a = snaps[0], b = snaps[0];
      for (let i = 0; i < snaps.length; i++) { if (snaps[i].tl <= t) a = snaps[i]; if (snaps[i].tl > t) { b = snaps[i]; break; } b = snaps[i]; }
      if (a === b || b.tl === a.tl) return b.s;
      const k = Math.max(0, Math.min(1, (t - a.tl) / (b.tl - a.tl)));
      return { ...b.s, p: b.s.p.map(pb => { const pa = a.s.p.find(x => x[0] === pb[0]); if (!pa) return pb; const q = pb.slice(); q[2] = pa[2] + (pb[2] - pa[2]) * k; q[3] = pa[3] + (pb[3] - pa[3]) * k;
        let da = pb[4] - pa[4]; da = Math.atan2(Math.sin(da), Math.cos(da)); q[4] = pa[4] + da * k; return q; }) };
    };
    const couleur = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},80%,55%)`; };
    const pts = KARTMAP.pts;
    const chemin = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const voiture = (x, y, a, col, stun) => {
      g.save(); g.translate(x, y); g.rotate(a + (stun > 0 ? performance.now() / 60 : 0));
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-16, -9, 34, 24);
      g.fillStyle = col; g.beginPath(); g.roundRect(-18, -11, 36, 22, 6); g.fill();
      g.fillStyle = "#e0f2fe"; g.fillRect(2, -8, 9, 16); g.fillStyle = "#111"; g.fillRect(-16, -14, 9, 4); g.fillRect(-16, 10, 9, 4); g.fillRect(9, -14, 9, 4); g.fillRect(9, 10, 9, 4);
      g.restore();
    };
    let raf = 0;
    const dessiner = () => {
      raf = requestAnimationFrame(dessiner);
      let s = courant();
      if (!s) { g.fillStyle = "#14532d"; g.fillRect(0, 0, L, H); g.fillStyle = "#fff"; g.font = "24px sans-serif"; g.textAlign = "center"; g.fillText("Connexion à la piste…", L / 2, H / 2); return; }
      const derniere = snaps[snaps.length - 1].s, serveurMoi = derniere.p.find(p => p[0] === moi_id());
      // prédiction locale de ma voiture
      const maintenant = performance.now(), dt = Math.min(0.05, (maintenant - moi.tPrec) / 1000); moi.tPrec = maintenant;
      if (serveurMoi) {
        if (!moi.init || s.t < 0) { Object.assign(moi, { x: serveurMoi[2], y: serveurMoi[3], ang: serveurMoi[4], v: 0, stun: 0, init: true }); }
        else {
          if (serveurMoi[6] > 0 && moi.stun <= 0) moi.stun = serveurMoi[6];       // banane touchée : le serveur décide
          if (!derniere.f) KARTMAP.pas(moi, touches, dt);
          const ex = serveurMoi[2] - moi.x, ey = serveurMoi[3] - moi.y, err = Math.hypot(ex, ey);
          if (err > 160) { moi.x = serveurMoi[2]; moi.y = serveurMoi[3]; moi.ang = serveurMoi[4]; moi.v = serveurMoi[5]; }
          else if (err > 30) { moi.x += ex * 0.06; moi.y += ey * 0.06; }
          if (serveurMoi[6] === 0 && moi.stun > 0 && moi.stun < 0.05) moi.stun = 0;
        }
        s = { ...s, p: s.p.map(p => p[0] === moi_id() ? [p[0], p[1], moi.x, moi.y, moi.ang, moi.v, Math.max(serveurMoi[6], moi.stun), ...p.slice(7)] : p) };
      }
      const mien = s.p.find(p => p[0] === moi_id());
      const cx = mien ? mien[2] : 0, cy = mien ? mien[3] : 0;
      g.fillStyle = "#2f6b3a"; g.fillRect(0, 0, L, H);
      g.save(); g.translate(L / 2 - cx, H / 2 - cy);
      g.lineJoin = "round"; chemin(); g.lineWidth = 2 * KARTMAP.DEMI + 26; g.strokeStyle = "#e5e7eb"; g.stroke();
      chemin(); g.lineWidth = 2 * KARTMAP.DEMI + 14; g.strokeStyle = "#dc2626"; g.setLineDash([26, 26]); g.stroke(); g.setLineDash([]);
      chemin(); g.lineWidth = 2 * KARTMAP.DEMI; g.strokeStyle = "#4b5563"; g.stroke();
      chemin(); g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([22, 24]); g.stroke(); g.setLineDash([]);
      // ligne de départ
      const [sx, sy, sa] = KARTMAP.posAt(0); g.save(); g.translate(sx, sy); g.rotate(sa);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#111" : "#fff"; g.fillRect(-8 + j * 8, -KARTMAP.DEMI + i * (2 * KARTMAP.DEMI / 8), 8, 2 * KARTMAP.DEMI / 8); } g.restore();
      // cases objets
      const M = KARTMAP; const nb = s.c.length;
      for (let k = 0; k < nb; k++) { const grp = Math.floor(k / 3), lat = [-45, 0, 45][k % 3]; const [x, y] = M.posAt(grp * M.LONG / 6 + 300, lat);
        g.globalAlpha = s.c[k] ? 0.2 : 1; g.fillStyle = "#facc15"; g.beginPath(); g.roundRect(x - 15, y - 15, 30, 30, 6); g.fill(); g.fillStyle = "#7c2d12"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", x, y + 1); g.globalAlpha = 1; }
      // bananes
      g.font = "26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (const [x, y] of s.b) g.fillText("🍌", x, y);
      // voitures
      for (const p of s.p) { const [id, nom, x, y, a, , stun] = p; voiture(x, y, a, couleur(id), stun);
        g.font = "bold 13px sans-serif"; g.textBaseline = "alphabetic"; g.textAlign = "center"; g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 3; g.strokeText(nom, x, y - 24); g.fillText(nom, x, y - 24);
        if (stun > 0) { g.font = "22px sans-serif"; g.fillText("💫", x, y - 36); } }
      g.restore();

      // ---------- interface ----------
      g.textBaseline = "alphabetic"; g.textAlign = "left";
      if (mien) {
        g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(12, 12, 200, 74);
        g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.fillText(`Tour ${Math.min(KARTMAP.TOURS, Math.max(1, mien[7]))} / ${KARTMAP.TOURS}`, 24, 42);
        g.font = "bold 22px sans-serif"; g.fillStyle = "#facc15"; g.fillText(`Place ${mien[9]} / ${s.p.length}`, 24, 72);
        g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(L / 2 - 90, H - 56, 180, 44); g.font = "28px sans-serif"; g.textAlign = "center"; g.fillStyle = "#fff";
        g.fillText(mien[8] > 0 ? "🍌".repeat(mien[8]) + "  Espace" : "— ramasse une case ? —", L / 2, H - 25);
        if (mien[6] > 0) { g.fillStyle = "#fde047"; g.font = "bold 26px sans-serif"; g.fillText("💫 Assommé !", L / 2, 70); }
        g.textAlign = "right"; g.fillStyle = "#fff"; g.font = "bold 18px sans-serif"; g.fillText(Math.max(0, Math.round(Math.abs(mien[5]) / 3.45 * 1.2)) + " km/h", L - 16, H - 20);
        if (mien[10] > 0) { g.fillStyle = "#4ade80"; g.textAlign = "center"; g.font = "bold 28px sans-serif"; g.fillText(`🏁 Arrivé en ${mien[10].toFixed(1).replace(".", ",")} s`, L / 2, 40); }
      }
      // mini-carte
      const mw = 190, mh = 120, mx = L - mw - 12, my = 12, ech = 0.098;
      g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(mx, my, mw, mh);
      g.save(); g.translate(mx + mw / 2, my + mh / 2); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * ech, y * ech) : g.moveTo(x * ech, y * ech)); g.closePath(); g.lineWidth = 6; g.strokeStyle = "#9ca3af"; g.stroke();
      for (const p of s.p) { g.fillStyle = couleur(p[0]); g.beginPath(); g.arc(p[2] * ech, p[3] * ech, p[0] === moi_id() ? 5 : 3.5, 0, 7); g.fill(); if (p[0] === moi_id()) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); } } g.restore();
      // classement rapide
      const ordre = [...s.p].sort((a, b) => a[9] - b[9]).slice(0, 5); g.textAlign = "left"; g.font = "bold 13px sans-serif";
      ordre.forEach((p, i) => { g.fillStyle = p[0] === moi_id() ? "#facc15" : "#fff"; g.strokeStyle = "#000"; g.lineWidth = 3; const t = `${p[9]}. ${p[1].slice(0, 10)}${p[10] ? " 🏁" : ""}`; g.strokeText(t, mx + 6, my + mh + 20 + i * 17); g.fillText(t, mx + 6, my + mh + 20 + i * 17); });
      if (s.t < 0) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, 0, L, H); g.fillStyle = "#fff"; g.font = "bold 96px sans-serif"; g.textAlign = "center"; g.fillText(Math.ceil(-s.t), L / 2, H / 2 + 30); }
      if (s.f) { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H / 2 - 50, L, 100); g.fillStyle = "#facc15"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("Fin de la course !", L / 2, H / 2 + 14); }
    };
    const moi_id = () => monId;
    raf = requestAnimationFrame(dessiner);
    actif = { arreter() { cancelAnimationFrame(raf); clearInterval(rappel); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); cv.removeEventListener("mousedown", md); } };
    actif.bip = bip;
  }
  function recevoir(s) {
    if (!actif) return;
    snaps.push({ tl: performance.now(), s }); if (snaps.length > 6) snaps.shift();
    const bip = actif.bip; if (!bip) return;
    for (const [k] of s.ev) {
      if (k === "banane") bip([[200, 0.1], [120, 0.25]], "sawtooth", 0.08);
      else if (k === "objet") bip([[600, 0.06], [900, 0.1]], "triangle", 0.06);
      else if (k === "fin") bip([[700, 0.1], [900, 0.1], [1200, 0.2]], "triangle", 0.08);
    }
  }
  function arreter() { if (actif) { actif.arreter(); actif = null; } snaps = []; }
  return { demarrer, recevoir, arreter };
})();
