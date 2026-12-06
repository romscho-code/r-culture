// Dessin en équipe : un joueur dessine (noir uniquement, avec gomme), ses coéquipiers devinent. Le serveur vérifie les réponses.
const DESSIN = (() => {
  const $ = s => document.querySelector(s);
  let actif = null;
  const L = 640, H = 400;

  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const boite = document.createElement("div"); boite.className = "des-boite";
    const haut = document.createElement("div"); haut.className = "des-haut";
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; cv.className = "des-canvas";
    const outils = document.createElement("div"); outils.className = "des-outils";
    const bas = document.createElement("div"); bas.className = "des-bas";
    boite.append(haut, cv, outils, bas); scene.append(boite);
    $("#mj-info").textContent = "Équipe contre équipe : fais deviner le plus de mots possible !";
    const g = cv.getContext("2d"); g.lineCap = "round"; g.lineJoin = "round";
    const vider = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, L, H); };
    vider();

    let dernierRecu = null, etat = null, mot = null, mode = "crayon", dessine = false, dernier = null, tampon = [], nouveau = true, flush = null, info = "";
    const trait = (a, b, gomme) => { g.strokeStyle = gomme ? "#fff" : "#000"; g.lineWidth = gomme ? 26 : 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * L / r.width, (ev.clientY - r.top) * H / r.height]; };
    const suisJeDessinateur = () => etat && etat.dessinateur === monId;
    const envoi = () => { if (!tampon.length) return; post({ a: "trace", pts: tampon, nouveau, gomme: mode === "gomme" }); tampon = []; nouveau = false; };

    cv.onpointerdown = ev => {
      if (!suisJeDessinateur()) return; ev.preventDefault(); cv.setPointerCapture(ev.pointerId);
      dessine = true; nouveau = true; dernier = pos(ev); tampon = [dernier]; trait(dernier, dernier, mode === "gomme");
      flush = setInterval(envoi, 90);
    };
    cv.onpointermove = ev => {
      if (!dessine) return; const p = pos(ev);
      trait(dernier, p, mode === "gomme"); dernier = p; tampon.push(p); if (tampon.length >= 40) envoi();
    };
    const fin = () => { if (!dessine) return; dessine = false; clearInterval(flush); envoi(); };
    cv.onpointerup = fin; cv.onpointercancel = fin;

    const mkBtn = (txt, f) => { const b = document.createElement("button"); b.type = "button"; b.className = "des-btn"; b.textContent = txt; b.onclick = f; return b; };
    const bCrayon = mkBtn("✏️ Crayon", () => { mode = "crayon"; maj(); }), bGomme = mkBtn("🧽 Gomme", () => { mode = "gomme"; maj(); });
    const bEff = mkBtn("🗑️ Tout effacer", () => { vider(); post({ a: "effacer" }); });
    const bPasse = mkBtn("⏭️ Passer ce mot", () => post({ a: "passer" }));
    outils.append(bCrayon, bGomme, bEff, bPasse);

    const form = document.createElement("form"); form.className = "des-form";
    const champ = document.createElement("input"); champ.placeholder = "Ton idée de mot…"; champ.maxLength = 30; champ.autocomplete = "off";
    form.append(champ, mkBtn("Proposer", () => {})); form.lastChild.type = "submit";
    form.onsubmit = ev => { ev.preventDefault(); const t = champ.value.trim(); if (t && !suisJeDessinateur()) post({ a: "deviner", t }); champ.value = ""; champ.focus(); };
    const essais = document.createElement("div"); essais.className = "des-essais";
    const score = document.createElement("div"); score.className = "pfc-score";
    bas.append(form, essais, score);

    function maj() {
      const d = suisJeDessinateur();
      outils.style.display = d ? "flex" : "none"; form.style.display = d ? "none" : "flex";
      bCrayon.classList.toggle("on", mode === "crayon"); bGomme.classList.toggle("on", mode === "gomme");
      cv.style.cursor = d ? "crosshair" : "default";
      if (!etat) { haut.textContent = "Prépare-toi…"; return; }
      const sec = Math.ceil(etat.reste / 1000);
      haut.textContent = (d ? (mot ? `🖍️ Dessine : ${mot.toUpperCase()}` : "À toi de dessiner…") : `🔎 Devine le mot (${etat.longueur} lettres)`) + `  ·  ⏱ ${sec} s`;
      essais.textContent = (info ? info + "\n" : "") + etat.essais.join("\n");
      score.textContent = etat.equipes.map(e => `${e.nom} : ${e.score}`).join("   ·   ");
    }
    const tic = setInterval(maj, 500);
    if (!document.querySelector("#mj-scene")) return;
    actif = {
      recevoir(m) {
        if (m.k === "etat") { const avant = etat && etat.dessinateur; etat = m; if (avant !== m.dessinateur) { mot = null; } if (m.dessinateur !== monId) mot = null; maj(); }
        else if (m.k === "mot") { mot = m.mot; maj(); }
        else if (m.k === "efface") { vider(); }
        else if (m.k === "trace") { let p = m.nouveau ? null : dernierRecu; for (const q of m.pts) { trait(p || q, q, m.gomme); p = q; } dernierRecu = p; }
        else if (m.k === "trouve") { info = `✅ ${m.par} a trouvé « ${m.mot} » !`; bip && bip([[660, 0.08], [880, 0.1]], "triangle", 0.06); vider(); maj(); }
        else if (m.k === "info") { info = m.texte; maj(); }
      },
      stop() { clearInterval(tic); clearInterval(flush); }
    };
    maj();
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
