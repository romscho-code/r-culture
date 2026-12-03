// League of Noobs — affichage et commandes (le serveur calcule tout)
const LON = (() => {
  const $ = s => document.querySelector(s);
  const L = 900, H = 540;
  let actif = null, snaps = [], moi = null, envoyer = null, bip = null;

  function demarrer(monId, post, sons) {
    arreter();
    moi = monId; envoyer = post; bip = sons; snaps = [];
    const scene = $("#mj-scene"); scene.replaceChildren();
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; cv.className = "lon-canvas"; scene.append(cv);
    $("#mj-info").textContent = "WASD / ZQSD : bouger · clic gauche : tirer · clic droit : piège";
    const g = cv.getContext("2d");
    const touches = { u: false, d: false, l: false, r: false };
    let ang = 0, dernierEnvoi = 0, angEnvoye = 0, spect = 0, finie = false;
    const moiLocal = { x: 0, y: 0, init: false, tPrec: performance.now() };
    const mem = new Map();                       // id -> dernier PV vu
    const code = { KeyW: "u", ArrowUp: "u", KeyA: "l", ArrowLeft: "l", KeyS: "d", ArrowDown: "d", KeyD: "r", ArrowRight: "r" };
    const envoiIn = () => { dernierEnvoi = Date.now(); angEnvoye = ang; envoyer({ t: "in", ...touches, a: +ang.toFixed(3) }); };
    const kd = ev => { const k = code[ev.code]; if (!k) return; ev.preventDefault(); if (!touches[k]) { touches[k] = true; envoiIn(); } };
    const ku = ev => { const k = code[ev.code]; if (!k) return; touches[k] = false; envoiIn(); };
    const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * L / r.width - L / 2, (ev.clientY - r.top) * H / r.height - H / 2]; };
    const mm = ev => { const [dx, dy] = pos(ev); ang = Math.atan2(dy, dx); if (Date.now() - dernierEnvoi > 90 && Math.abs(ang - angEnvoye) > 0.06) envoiIn(); };
    const md = ev => { ev.preventDefault(); const [dx, dy] = pos(ev); ang = Math.atan2(dy, dx);
      const s = courant(); const moiP = s && s.p.find(p => p[0] === moi);
      if (!moiP || !moiP[6]) { if (ev.button === 0) spect++; return; }
      envoyer({ t: ev.button === 2 ? "piege" : "tir", a: +ang.toFixed(3) }); };
    const cm = ev => ev.preventDefault();
    document.addEventListener("keydown", kd); document.addEventListener("keyup", ku);
    cv.addEventListener("mousemove", mm); cv.addEventListener("mousedown", md); cv.addEventListener("contextmenu", cm);
    const intervalle = setInterval(() => { if (Date.now() - dernierEnvoi > 1500) envoiIn(); }, 500);   // rappel d'état (touche relâchée perdue…)

    // snapshot interpolé : on affiche légèrement dans le passé
    const courant = () => {
      if (!snaps.length) return null;
      const t = performance.now() - 55;
      let a = snaps[0], b = snaps[0];
      for (let i = 0; i < snaps.length; i++) { if (snaps[i].tl <= t) a = snaps[i]; if (snaps[i].tl > t) { b = snaps[i]; break; } b = snaps[i]; }
      if (a === b || b.tl === a.tl) return b.s;
      const k = Math.max(0, Math.min(1, (t - a.tl) / (b.tl - a.tl)));
      const res = { ...b.s, p: b.s.p.map(pb => { const pa = a.s.p.find(x => x[0] === pb[0]); if (!pa) return pb; const q = pb.slice(); q[2] = pa[2] + (pb[2] - pa[2]) * k; q[3] = pa[3] + (pb[3] - pa[3]) * k; return q; }),
        b: b.s.b.map(bb => bb) };
      return res;
    };

    const RMAX = LONMAP.RMAX;
    let raf = 0;
    const dessiner = () => {
      raf = requestAnimationFrame(dessiner);
      let s = courant(); g.fillStyle = "#0b1020"; g.fillRect(0, 0, L, H);
      if (!s) { g.fillStyle = "#fff"; g.font = "24px sans-serif"; g.textAlign = "center"; g.fillText("Connexion à l'arène…", L / 2, H / 2); return; }
      const M = LONMAP.liste[s.c];
      const mien0 = s.p.find(p => p[0] === moi);
      const mien = mien0 ? mien0.slice() : mien0;
      // prédiction locale : mon déplacement est calculé tout de suite chez moi (fluide), le serveur ne fait que corriger
      const nowP = performance.now(), dtP = Math.min(0.05, (nowP - moiLocal.tPrec) / 1000); moiLocal.tPrec = nowP;
      const dernier = snaps.length ? snaps[snaps.length - 1].s.p.find(p => p[0] === moi) : null;
      if (mien && dernier && mien[6]) {
        if (!moiLocal.init || s.t < 0) { moiLocal.x = dernier[2]; moiLocal.y = dernier[3]; moiLocal.init = true; }
        else {
          const bloque = dernier[10] > 0;
          let dx = (touches.r ? 1 : 0) - (touches.l ? 1 : 0), dy = (touches.d ? 1 : 0) - (touches.u ? 1 : 0); const ln = Math.hypot(dx, dy);
          if (ln && !bloque) { moiLocal.x += dx / ln * LONMAP.VITESSE * dtP; moiLocal.y += dy / ln * LONMAP.VITESSE * dtP; }
          for (const [rx, ry, rr] of M.rocks) { const d = Math.hypot(moiLocal.x - rx, moiLocal.y - ry), mn = rr + LONMAP.RJ; if (d < mn && d > 0) { moiLocal.x = rx + (moiLocal.x - rx) / d * mn; moiLocal.y = ry + (moiLocal.y - ry) / d * mn; } }
          const lim = LONMAP.limite(M, Math.atan2(moiLocal.y, moiLocal.x)) - LONMAP.RJ, dd = Math.hypot(moiLocal.x, moiLocal.y);
          if (dd > lim) { moiLocal.x *= lim / dd; moiLocal.y *= lim / dd; }
          const ex = dernier[2] - moiLocal.x, ey = dernier[3] - moiLocal.y, err = Math.hypot(ex, ey);
          if (err > 140) { moiLocal.x = dernier[2]; moiLocal.y = dernier[3]; }                 // téléportation, piège, etc.
          else if (bloque || !(touches.u || touches.d || touches.l || touches.r)) { moiLocal.x += ex * 0.2; moiLocal.y += ey * 0.2; }
          else if (err > 70) { moiLocal.x += ex * 0.05; moiLocal.y += ey * 0.05; }
        }
        mien[2] = moiLocal.x; mien[3] = moiLocal.y;
        const k = s.p.findIndex(p => p[0] === moi); s = { ...s, p: s.p.map((p, i) => i === k ? mien : p) };
      } else if (mien && !mien[6]) moiLocal.init = false;
      const vivants = s.p.filter(p => p[6]);
      let cible = mien && mien[6] ? mien : (vivants.length ? vivants[spect % vivants.length] : mien || s.p[0]);
      const cx = cible ? cible[2] : 0, cy = cible ? cible[3] : 0;
      const jeuMoiVivant = !!(mien && mien[6]);
      g.save(); g.translate(L / 2 - cx, H / 2 - cy);
      // sol
      g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = LONMAP.limite(M, a); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); const sol = g.createRadialGradient(0, 0, 20, 0, 0, RMAX); sol.addColorStop(0, "#3c7a47"); sol.addColorStop(1, "#2a5934"); g.fillStyle = sol; g.fill();
      g.lineWidth = 6; g.strokeStyle = "#1c3a24"; g.stroke();
      // poison (hors de la zone)
      g.save(); g.beginPath(); g.rect(cx - L, cy - H, L * 2, H * 2); g.arc(0, 0, s.z, 0, Math.PI * 2, true); g.clip("evenodd");
      g.fillStyle = "rgba(168,38,200,.38)"; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = LONMAP.limite(M, a); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.arc(0, 0, s.z, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      // plantes
      M.plants.forEach(([x, y], i) => { const pret = !s.r[i]; g.globalAlpha = pret ? 1 : 0.25; g.font = "30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🌿", x, y); if (pret) { g.strokeStyle = "rgba(190,255,190,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke(); } g.globalAlpha = 1; });
      // portails
      const tps = performance.now() / 600;
      M.portals.forEach(([x, y]) => { for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(${150 + k * 40},90,255,${0.9 - k * 0.2})`; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 30 - k * 8, 30 - k * 8, tps * (k % 2 ? -1 : 1), 0, Math.PI * 1.5); g.stroke(); } });
      // pièges
      for (const [x, y, arme, de] of s.k) { const proche = Math.hypot(x - cx, y - cy) < 130; if (de !== moi && !proche) continue;
        g.fillStyle = arme ? "#f87171" : "#fbbf24"; g.globalAlpha = de === moi ? 1 : 0.7; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 7 : 15; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.globalAlpha = 1; }
      // balles
      g.fillStyle = "#fde047";
      const age = snaps.length ? Math.min(0.12, (performance.now() - snaps[snaps.length - 1].tl) / 1000) : 0;
      for (const [x, y, , vx, vy] of s.b) { g.beginPath(); g.arc(x + (vx || 0) * age, y + (vy || 0) * age, 6, 0, 7); g.fill(); }
      // joueurs
      const couleur = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},75%,58%)`; };
      for (const p of s.p) {
        const [id, nom, x, y, a, hp, vivant, , , , blocage, touche, buisson] = p;
        const dist = Math.hypot(x - cx, y - cy);
        if (!vivant) { if (id === moi || dist < 600) { g.font = "22px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("💀", x, y); } continue; }
        const estMoi = id === moi;
        if (buisson && !estMoi && dist > 120 && !(jeuMoiVivant === false && false)) continue;       // caché dans un buisson
        g.globalAlpha = buisson ? 0.6 : 1;
        g.fillStyle = touche > 0 ? "#fff" : couleur(id); g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
        g.strokeStyle = estMoi ? "#fff" : "#111"; g.lineWidth = estMoi ? 3 : 2; g.stroke();
        g.strokeStyle = "#111"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); g.stroke();
        if (blocage > 0) { g.font = "22px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⛓️", x, y - 2); }
        g.globalAlpha = 1;
        g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 3; g.strokeText(nom, x, y - 36); g.fillText(nom, x, y - 36);
        g.font = "13px sans-serif"; g.fillText("♥".repeat(hp), x, y - 22);
        if (mem.has(id) && mem.get(id) > hp) bip && bip([[160, 0.15]], "sawtooth", 0.08);
        mem.set(id, hp);
      }
      // rochers puis buissons (par-dessus)
      for (const [x, y, r] of M.rocks) { g.fillStyle = "#6b7280"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#9ca3af"; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, 7); g.fill(); g.strokeStyle = "#374151"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
      const dedans = mien && mien[12];
      for (const [x, y, r] of M.bushes) { g.globalAlpha = dedans && Math.hypot(x - cx, y - cy) < r ? 0.45 : 0.93; g.fillStyle = "#166534"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#15803d"; for (let k = 0; k < 6; k++) { const aa = k * 1.05; g.beginPath(); g.arc(x + Math.cos(aa) * r * 0.5, y + Math.sin(aa) * r * 0.5, r * 0.45, 0, 7); g.fill(); } g.globalAlpha = 1; }
      g.restore();

      // ---------- interface ----------
      g.textBaseline = "alphabetic";
      if (s.t < 0) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, 0, L, H); g.fillStyle = "#fff"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.fillText(Math.ceil(-s.t), L / 2, H / 2 + 20); g.font = "22px sans-serif"; g.fillText(M.nom, L / 2, H / 2 + 60); }
      const reste = Math.max(0, Math.ceil(120 - s.t)), nb = s.p.filter(p => p[6]).length;
      g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(L / 2 - 130, 8, 260, 30); g.fillStyle = "#fff"; g.font = "bold 16px sans-serif"; g.textAlign = "center";
      g.fillText(`${nb} en vie · ${s.t < 0 ? "" : reste + " s"} · ${M.nom}`, L / 2, 29);
      if (jeuMoiVivant) {
        const barre = (x, y, w, titre, v, max, col) => { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x, y, w, 22); g.fillStyle = v <= 0 ? col : "#6b7280"; g.fillRect(x, y, w * (1 - Math.max(0, v) / max), 22); g.fillStyle = "#fff"; g.font = "bold 13px sans-serif"; g.textAlign = "left"; g.fillText(titre + (v > 0 ? ` ${Math.ceil(v)} s` : " ✔"), x + 6, y + 16); };
        barre(14, H - 100, 180, "🔫 Tir", mien[7], 3, "#22c55e"); barre(14, H - 70, 180, "🪤 Piège", mien[8], 15, "#f59e0b"); barre(14, H - 40, 180, "🌀 Portail", mien[9], 8, "#a78bfa");
        g.font = "28px sans-serif"; g.textAlign = "right"; g.fillStyle = "#ef4444"; g.fillText("♥".repeat(mien[5]) + "♡".repeat(3 - mien[5]), L - 14, H - 14);
        if (mien[10] > 0) { g.fillStyle = "#fbbf24"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText(`⛓️ Bloqué ${mien[10].toFixed(1)} s`, L / 2, H - 20); }
        if (s.t >= 0 && Math.hypot(mien[2], mien[3]) > s.z) { g.fillStyle = "#e879f9"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText("☠ POISON : retourne dans la zone !", L / 2, 66); }
      } else if (s.t >= 0) {
        g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(L / 2 - 230, H - 60, 460, 40); g.fillStyle = "#fff"; g.font = "bold 16px sans-serif"; g.textAlign = "center";
        g.fillText(mien ? `Éliminé (${mien[13]}${mien[13] === 1 ? "er" : "e"}) — tu regardes · clic = changer de joueur` : "Tu regardes la partie", L / 2, H - 34);
      }
      if (s.f) { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H / 2 - 50, L, 100); g.fillStyle = "#facc15"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("Fin de la partie !", L / 2, H / 2 + 14); }
    };
    raf = requestAnimationFrame(dessiner);
    actif = { arreter() { cancelAnimationFrame(raf); clearInterval(intervalle); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); cv.removeEventListener("mousemove", mm); cv.removeEventListener("mousedown", md); cv.removeEventListener("contextmenu", cm); } };
  }

  function recevoir(s) {
    if (!actif) return;
    snaps.push({ tl: performance.now(), s }); if (snaps.length > 6) snaps.shift();
    if (bip) for (const [k, id] of s.ev) {
      if (k === "tir") bip([[620, 0.06], [420, 0.08]], "square", 0.05);
      else if (k === "soin") bip([[660, 0.08], [880, 0.12]], "sine", 0.08);
      else if (k === "portail") bip([[300, 0.1], [700, 0.15]], "sine", 0.07);
      else if (k === "piege") bip([[200, 0.12], [120, 0.2]], "sawtooth", 0.07);
      else if (k === "mort") bip([[260, 0.15], [130, 0.4]], "sawtooth", 0.1);
    }
  }
  function arreter() { if (actif) { actif.arreter(); actif = null; } snaps = []; }
  return { demarrer, recevoir, arreter };
})();
