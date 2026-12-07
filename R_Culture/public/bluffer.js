// Bluffer de l'année (style Liar's Bar) : le serveur décide de tout, ici on affiche la table et on envoie ses choix.
const BLUFFER = (() => {
  const $ = s => document.querySelector(s);
  const CARTES = { A: { r: "A", s: "♠", n: "As", c: "noir" }, K: { r: "R", s: "♥", n: "Roi", c: "rouge" }, Q: { r: "D", s: "♦", n: "Dame", c: "rouge" }, J: { r: "★", s: "🃏", n: "Joker", c: "joker" }, M: { r: "☠", s: "💀", n: "MORT", c: "mort" } };
  const PLUR = { A: "As", K: "Rois", Q: "Dames" };
  let actif = null, ctx = null;
  // ----- sons générés (aucun fichier) : roulette du barillet, clic à vide, coup de feu -----
  const audio = () => { if (typeof sonsActifs !== "undefined" && !sonsActifs) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; } catch { return null; } };
  function bruit(c, t, duree, vol, freqHaut, freqBas) {
    const n = Math.floor(c.sampleRate * duree), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = "lowpass"; f.frequency.setValueAtTime(freqHaut, t); f.frequency.exponentialRampToValueAtTime(freqBas, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  function tic(c, t, freq, vol) {
    const o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.03);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.05);
  }
  function sonRoulette() {                                                         // le barillet tourne : clics de plus en plus espacés
    const c = audio(); if (!c) return; let t = c.currentTime, pas = 0.035;
    while (t < c.currentTime + 0.95) { tic(c, t, 1500 + Math.random() * 300, 0.05); bruit(c, t, 0.02, 0.04, 6000, 2000); t += pas; pas *= 1.13; }
  }
  function sonClic() { const c = audio(); if (!c) return; const t = c.currentTime; tic(c, t, 2200, 0.12); tic(c, t + 0.05, 900, 0.1); bruit(c, t, 0.03, 0.08, 7000, 1500); }
  function sonCoup() {
    const c = audio(); if (!c) return; const t = c.currentTime;
    bruit(c, t, 0.55, 0.9, 9000, 200);
    const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(35, t + 0.4);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.5);
  }
  const CSS = `
.bl{width:100%;max-width:920px;padding:12px 14px 16px;display:flex;flex-direction:column;gap:10px;position:relative}
.bl-etape{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#111a36;border:1px solid #2b3a6b;border-radius:12px;padding:8px 14px}
.bl-etape b{font-size:17px}.bl-chrono{font-weight:800;font-size:20px;color:#fbbf24;min-width:64px;text-align:right}
.bl-chrono.urgent{color:#f87171;animation:bl-puls .5s infinite alternate}
.bl-tablewrap{position:relative;height:350px}
.bl-feutre{position:absolute;left:110px;right:110px;top:26px;bottom:96px;border-radius:50%;background:radial-gradient(ellipse at center,#1b7a52 0%,#0f4d34 70%,#0a3624 100%);border:10px solid #5b3a1e;box-shadow:inset 0 0 40px #0008,0 10px 30px #000a}
.bl-centre{position:absolute;left:50%;top:150px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:360px;text-align:center}
.bl-demande{background:#0b1026cc;border:2px solid #facc15;border-radius:14px;padding:4px 16px;font-size:15px;color:#fde68a}
.bl-demande big{display:block;font-size:26px;font-weight:900;color:#fff;line-height:1.1}
.bl-pile{display:flex;justify-content:center;min-height:78px;align-items:center}
.bl-pile .bl-c{margin:0 -8px;box-shadow:0 4px 10px #0009}
.bl-qui{font-size:14px;color:#d1fae5}
.bl-seat{position:absolute;transform:translate(-50%,-50%);width:132px;text-align:center;transition:opacity .3s}
.bl-av{width:52px;height:52px;border-radius:50%;margin:0 auto 2px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:900;color:#fff;border:3px solid #334155;position:relative}
.bl-seat.cur .bl-av{border-color:#4ade80;box-shadow:0 0 0 4px #4ade8055,0 0 18px #4ade80;animation:bl-puls .7s infinite alternate}
.bl-seat.cur::after{content:"▼ son tour";position:absolute;top:-18px;left:0;right:0;font-size:12px;font-weight:800;color:#4ade80}
.bl-seat.mort{opacity:.35;filter:grayscale(1)}.bl-seat.mort .bl-av::after{content:"☠";position:absolute;font-size:30px;color:#fff}
.bl-seat.clic{cursor:pointer}.bl-seat.clic .bl-av{border-color:#f87171;animation:bl-puls .4s infinite alternate}
.bl-seat.tireur .bl-av{border-color:#f97316;box-shadow:0 0 18px #f97316}
.bl-nom{font-weight:800;font-size:14px;text-shadow:0 1px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bl-rev{display:flex;justify-content:center;gap:3px;margin:2px 0}
.bl-ch{width:15px;height:15px;border-radius:50%;border:2px solid #94a3b8;background:#0b1026}
.bl-ch.use{background:#64748b;border-color:#64748b}.bl-ch.mortel{background:#dc2626;border-color:#fca5a5}
.bl-mini{display:flex;justify-content:center;gap:2px;height:20px}
.bl-mini i{width:12px;height:18px;border-radius:2px;background:repeating-linear-gradient(45deg,#7f1d1d,#7f1d1d 3px,#b91c1c 3px,#b91c1c 6px);border:1px solid #fecaca}
.bl-c{width:62px;height:88px;border-radius:9px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:5px 3px;font-weight:900;user-select:none;position:relative}
.bl-c .r{align-self:flex-start;font-size:17px;line-height:1;padding-left:3px}.bl-c .s{font-size:30px;line-height:1}.bl-c .n{font-size:11px;font-weight:700;letter-spacing:.03em}
.bl-c.rouge{color:#c81e1e}.bl-c.joker{color:#7c3aed;background:#faf5ff}.bl-c.mort{background:#0a0a0a;color:#facc15;border-color:#facc15}
.bl-c.dos{background:repeating-linear-gradient(45deg,#7f1d1d,#7f1d1d 7px,#991b1b 7px,#991b1b 14px);border-color:#fecaca}
.bl-c.dos::after{content:"♠";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fecaca;font-size:28px}
.bl-c.flip{animation:bl-flip .6s both}
.bl-c.arrive{animation:bl-arrive .4s both}
.bl-main{display:flex;gap:8px;justify-content:center;min-height:106px;padding-top:14px}
.bl-main .bl-c{width:70px;height:100px;cursor:pointer;transition:transform .12s,box-shadow .12s}
.bl-main.actif .bl-c:hover{transform:translateY(-6px)}
.bl-main .bl-c.sel{transform:translateY(-16px);border-color:#22c55e;box-shadow:0 0 0 3px #22c55e,0 8px 16px #000a}
.bl-main .bl-c .s{font-size:34px}
.bl-legende{text-align:center;font-size:12px;color:#94a3b8;margin-top:-2px}
.bl-btns{display:flex;gap:12px;justify-content:center}
.bl-btns button{padding:11px 24px;border-radius:12px;border:0;font-weight:800;font-size:16px;cursor:pointer;color:#fff;transition:transform .1s}
.bl-btns button:hover:not(:disabled){transform:translateY(-2px)}
.bl-poser{background:linear-gradient(#22c55e,#15803d)}.bl-menteur{background:linear-gradient(#ef4444,#b91c1c)}.bl-btns button:disabled{opacity:.3;cursor:default}
.bl-log{font-size:12.5px;color:#94a3b8;min-height:62px;display:flex;flex-direction:column;justify-content:flex-end}.bl-log div:last-child{color:#fff;font-weight:700}
.bl-banniere{position:absolute;left:50%;top:150px;transform:translate(-50%,-50%);z-index:5;font-weight:900;font-size:34px;padding:10px 26px;border-radius:14px;text-align:center;pointer-events:none;animation:bl-pop .45s both;text-shadow:0 2px 0 #0006;white-space:nowrap}
.bl-banniere small{display:block;font-size:15px;font-weight:700;opacity:.95}
.bl-banniere.menteur{background:#dc2626;color:#fff;box-shadow:0 0 40px #dc2626}.bl-banniere.vrai{background:#16a34a;color:#fff;box-shadow:0 0 40px #16a34a}
.bl-banniere.mort{background:#000;color:#facc15;border:3px solid #facc15;box-shadow:0 0 50px #facc15}
.bl-banniere.bang{background:#7f1d1d;color:#fff;box-shadow:0 0 60px #ef4444;animation:bl-pop .35s both,bl-shake .5s .35s}
.bl-banniere.clic{background:#14532d;color:#fff}
.bl-barillet{position:absolute;left:50%;top:150px;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:#1e293b;border:5px solid #94a3b8;z-index:4;animation:bl-spin 1.1s ease-out both}
.bl-barillet i{position:absolute;width:26px;height:26px;border-radius:50%;background:#0b1026;border:3px solid #475569;left:calc(50% - 13px);top:calc(50% - 13px)}
@keyframes bl-flip{from{transform:rotateY(90deg) scale(.8)}to{transform:rotateY(0)}}
@keyframes bl-arrive{from{transform:translateY(-60px) rotate(-12deg);opacity:0}to{transform:none;opacity:1}}
@keyframes bl-pop{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}70%{transform:translate(-50%,-50%) scale(1.15)}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}
@keyframes bl-shake{0%,100%{transform:translate(-50%,-50%)}25%{transform:translate(-54%,-50%)}75%{transform:translate(-46%,-52%)}}
@keyframes bl-puls{from{transform:scale(1)}to{transform:scale(1.07)}}
@keyframes bl-spin{from{transform:rotate(0)}to{transform:rotate(540deg)}}`;
  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const st = document.createElement("style"); st.textContent = CSS;
    const boite = document.createElement("div"); boite.className = "bl";
    boite.innerHTML = `<div class="bl-etape"><b class="bl-consigne"></b><span class="bl-chrono"></span></div>
<div class="bl-tablewrap"><div class="bl-feutre"></div><div class="bl-centre"></div></div>
<div class="bl-main"></div><div class="bl-legende">Ta main (clique 1 à 3 cartes) · 🃏 Joker = passe pour tout · 💀 Mort (rare) = tous les autres tirent si elle est découverte</div>
<div class="bl-btns"><button class="bl-poser" type="button">Poser les cartes</button><button class="bl-menteur" type="button">✋ Menteur !</button></div><div class="bl-log"></div>`;
    scene.append(st, boite);
    const q = s => boite.querySelector(s), table = q(".bl-tablewrap");
    $("#mj-info").textContent = "Entrée = poser · M = crier « Menteur ! »";
    let d = null, recu = 0, sel = new Set(), cle = "", cleMain = "", sonTir = "";
    const monTour = () => d && d.phase === "tour" && d.cur === d.moi && d.joueurs[d.moi] && d.joueurs[d.moi].vivant;
    function poser() { if (!monTour() || !sel.size) return; post({ jouer: [...sel] }); sel = new Set(); bip && bip([[440, 0.05]], "triangle", 0.05); }
    function menteur() { if (!monTour() || !d.dernier) return; post({ menteur: true }); bip && bip([[300, 0.12]], "square", 0.07); }
    q(".bl-poser").onclick = poser; q(".bl-menteur").onclick = menteur;
    const kd = ev => { if (ev.code === "Enter") { ev.preventDefault(); poser(); } else if (ev.code === "KeyM") menteur(); };
    document.addEventListener("keydown", kd);
    function carte(c, dos, anim) {
      const e = document.createElement("div");
      if (dos) { e.className = "bl-c dos" + (anim ? " arrive" : ""); return e; }
      const k = CARTES[c]; e.className = `bl-c ${k.c}` + (anim ? " " + anim : "");
      e.innerHTML = `<span class="r">${k.r}</span><span class="s">${k.s}</span><span class="n">${k.n}</span>`; return e;
    }
    const COUL = ["#2563eb", "#db2777", "#ca8a04", "#7c3aed", "#0d9488", "#ea580c", "#4f46e5", "#be123c", "#15803d", "#475569"];
    function tableau() {
      table.querySelectorAll(".bl-seat,.bl-banniere,.bl-barillet").forEach(e => e.remove());
      const n = d.joueurs.length, W = 920 - 28, cx = W / 2, cy = 150, rx = W / 2 - 74, ry = 138;
      d.joueurs.forEach((p, i) => {
        const k = (i - d.moi + n) % n, a = Math.PI / 2 + (k * 2 * Math.PI) / n;
        const e = document.createElement("div"); e.className = "bl-seat" + (i === d.cur && d.phase === "tour" ? " cur" : "") + (!p.vivant ? " mort" : "") + (i === d.tireur ? " tireur" : "");
        e.style.left = cx + rx * Math.cos(a) + "px"; e.style.top = cy + ry * Math.sin(a) + "px";
        if (d.phase === "cible" && d.tireur === d.moi && p.vivant && i !== d.interdit) { e.classList.add("clic"); e.onclick = () => post({ cible: i }); }
        const ch = [0, 1, 2].map(j => `<span class="bl-ch${j < p.tirs ? " use" : ""}"></span>`).join("");
        e.innerHTML = `<div class="bl-av" style="background:${COUL[i % COUL.length]}">${p.bot ? "🤖" : p.nom.charAt(0).toUpperCase()}</div><div class="bl-nom">${p.nom}${i === d.moi ? " (toi)" : ""}</div>
<div class="bl-rev" title="Chambres du revolver : grises = déjà tirées">${ch}</div><div class="bl-mini">${p.vivant ? "<i></i>".repeat(p.nb) : ""}</div>`;
        table.append(e);
      });
      const c = q(".bl-centre"); c.replaceChildren();
      const dem = document.createElement("div"); dem.className = "bl-demande";
      dem.innerHTML = d.phase === "attente" ? "<big>Distribution…</big>" : d.phase === "fin" ? "<big>Partie terminée</big>" : `On pose des<big>${CARTES[d.carte].s} ${PLUR[d.carte].toUpperCase()}</big>`; c.append(dem);
      const pile = document.createElement("div"); pile.className = "bl-pile"; const qui = document.createElement("div"); qui.className = "bl-qui";
      if (d.reveal) { d.reveal.cartes.forEach(x => pile.append(carte(x, false, "flip"))); qui.textContent = `Cartes de ${d.joueurs[d.reveal.par].nom}`; }
      else if (d.dernier) { for (let i = 0; i < d.dernier.n; i++) pile.append(carte("", true, true)); qui.textContent = `${d.joueurs[d.dernier.par].nom} pose ${d.dernier.n} carte${d.dernier.n > 1 ? "s" : ""} et dit « ${PLUR[d.carte]} »`; }
      else if (d.phase === "tour") qui.textContent = `${d.joueurs[d.cur].nom} ouvre la manche`;
      c.append(pile, qui);
      const bn = (cls, t, s) => { const b = document.createElement("div"); b.className = "bl-banniere " + cls; b.innerHTML = t + (s ? `<small>${s}</small>` : ""); table.append(b); };
      if (d.tir) {
        const b = document.createElement("div"); b.className = "bl-barillet"; b.innerHTML = [0, 1, 2].map(j => `<i style="transform:rotate(${j * 120}deg) translateY(-34px)"></i>`).join(""); table.append(b); sonRoulette();
        setTimeout(() => { if (actif && d.tir) { b.remove(); bn(d.tir.mort ? "bang" : "clic", d.tir.mort ? "💥 BANG !" : "clic… ouf !", d.tir.mort ? `${d.joueurs[d.tir.cible].nom} est éliminé` : `${d.joueurs[d.tir.cible].nom} survit`); if (d.tir.mort) sonCoup(); else sonClic(); } }, 1000);
      } else if (d.reveal) {
        const v = d.reveal.verdict, P = d.joueurs[d.reveal.par].nom, C = d.joueurs[d.reveal.appelant].nom;
        if (v === "mort") bn("mort", "💀 CARTE DE LA MORT !", "tous les autres joueurs doivent tirer");
        else if (v === "menteur") bn("menteur", "MENTEUR !", `${P} mentait → il tire`);
        else bn("vrai", "C'ÉTAIT VRAI !", `${C} avait tort → il tire`);
      }
    }
    function etape() {
      const reste = Math.max(0, d.reste - (Date.now() - recu)), ch = q(".bl-chrono"), co = q(".bl-consigne"), moi = d.joueurs[d.moi];
      const mort = moi && !moi.vivant;
      let t;
      if (d.phase === "fin") t = d.gagnant !== null && d.gagnant >= 0 ? `🏆 ${d.joueurs[d.gagnant].nom} est le dernier survivant !` : "Temps écoulé : les survivants sont départagés au nombre de tirs";
      else if (d.phase === "attente") t = "Distribution des cartes…";
      else if (d.phase === "revele") t = "Les cartes sont retournées…";
      else if (d.phase === "tir") t = "Le revolver tourne…";
      else if (d.phase === "cible") t = d.tireur === d.moi ? "💀 Tu dois tirer : clique le joueur visé (toi compris)" : `${d.joueurs[d.tireur].nom} choisit sur qui tirer…`;
      else if (monTour()) t = d.dernier ? `À TOI ! Choisis 1 à 3 cartes et pose-les… ou crie « Menteur ! » (${d.joueurs[d.dernier.par].nom} a posé ${d.dernier.n} carte${d.dernier.n > 1 ? "s" : ""})` : "À TOI ! Choisis 1 à 3 cartes et pose-les (tu peux mentir)";
      else t = mort ? "Tu es éliminé… regarde la suite !" : `${d.joueurs[d.cur].nom} réfléchit…`;
      co.textContent = t; co.style.color = monTour() || (d.phase === "cible" && d.tireur === d.moi) ? "#4ade80" : "#fff";
      const aff = ["tour", "cible"].includes(d.phase) ? Math.ceil(reste / 1000) : null;
      ch.textContent = aff === null ? "" : `⏳ ${aff}`; ch.classList.toggle("urgent", aff !== null && aff <= 5);
    }
    function main() {
      const m = q(".bl-main"); m.replaceChildren(); m.classList.toggle("actif", monTour());
      (d.main || []).forEach((c, i) => { const e = carte(c, false); if (sel.has(i)) e.classList.add("sel"); e.onclick = () => { if (!monTour()) return; if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i); main(); }; m.append(e); });
      q(".bl-poser").disabled = !monTour() || !sel.size; q(".bl-menteur").disabled = !monTour() || !d.dernier;
    }
    const tic = setInterval(() => { if (d) etape(); }, 250);
    actif = { recevoir(m) {
      const nv = d === null || m.v !== d.v || m.phase !== d.phase, nm = JSON.stringify(m.main);
      if (nm !== cleMain) { cleMain = nm; sel = new Set(); }
      d = m; recu = Date.now(); etape();
      if (nv) { tableau(); const lg = q(".bl-log"); lg.replaceChildren(); d.journal.forEach(x => { const e = document.createElement("div"); e.textContent = x; lg.append(e); }); }
      main();
    }, stop() { clearInterval(tic); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
