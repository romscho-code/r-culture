// Mimes et indices (équipe) : un joueur fait deviner un mot secret par écrit (sans le citer), les autres proposent.
const MIMES = (() => {
  const $ = s => document.querySelector(s);
  let actif = null;
  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const boite = document.createElement("div"); boite.className = "des-boite"; boite.style.maxWidth = "720px"; boite.style.margin = "0 auto";
    const haut = document.createElement("div"); haut.className = "des-haut";
    const mot = document.createElement("div"); mot.style.cssText = "font-size:2.2rem;font-weight:900;color:#facc15;letter-spacing:.05em;min-height:2.6rem;text-align:center";
    const indices = document.createElement("div"); indices.style.cssText = "width:100%;min-height:150px;background:#0f172a;border:2px solid #334155;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:flex-end";
    const form = document.createElement("form"); form.className = "des-form";
    const champ = document.createElement("input"); champ.maxLength = 60; champ.autocomplete = "off";
    const envoyer = document.createElement("button"); envoyer.type = "submit"; envoyer.className = "des-btn"; envoyer.textContent = "Envoyer";
    const passer = document.createElement("button"); passer.type = "button"; passer.className = "des-btn"; passer.textContent = "⏭️ Passer ce mot"; passer.onclick = () => post({ a: "passer" });
    form.append(champ, envoyer, passer);
    const essais = document.createElement("div"); essais.className = "des-essais";
    const score = document.createElement("div"); score.className = "pfc-score";
    boite.append(haut, mot, indices, form, essais, score); scene.append(boite);
    $("#mj-info").textContent = "Fais deviner le mot par écrit, sans le citer (ni sa racine) !";
    let etat = null, secret = null, info = "", refus = "";
    form.onsubmit = ev => { ev.preventDefault(); const t = champ.value.trim(); if (!t) return; post(meneur() ? { a: "indice", t } : { a: "deviner", t }); champ.value = ""; champ.focus(); };
    const meneur = () => etat && etat.meneur === monId;
    function maj() {
      const m = meneur();
      passer.style.display = m ? "" : "none"; envoyer.textContent = m ? "Envoyer l'indice" : "Proposer";
      champ.placeholder = m ? "Un indice (sans le mot !)…" : "Ton idée de mot…";
      if (!etat) { haut.textContent = "Prépare-toi…"; return; }
      haut.textContent = (m ? "🗣️ À TOI de faire deviner :" : `🔎 Devine le mot (${etat.longueur} lettres)`) + `  ·  ⏱ ${Math.ceil(etat.reste / 1000)} s`;
      mot.textContent = m && secret ? secret.toUpperCase() : "? ".repeat(Math.min(etat.longueur, 14)).trim();
      indices.replaceChildren();
      if (!etat.indices.length) { const e = document.createElement("div"); e.style.color = "#64748b"; e.textContent = m ? "Écris ton premier indice…" : "En attente des indices…"; indices.append(e); }
      etat.indices.forEach((t, i) => { const e = document.createElement("div"); e.textContent = "💬 " + t; e.style.cssText = `background:#1e293b;border-radius:10px;padding:5px 12px;font-weight:${i === etat.indices.length - 1 ? 800 : 500}`; indices.append(e); });
      essais.textContent = (refus ? refus + "\n" : info ? info + "\n" : "") + etat.essais.join("\n");
      score.textContent = etat.equipes.map(e => `${e.nom} : ${e.score}`).join("   ·   ");
    }
    const tic = setInterval(maj, 500);
    actif = { recevoir(m) {
      if (m.k === "etat") { if (etat && etat.meneur !== m.meneur) { secret = null; refus = ""; } etat = m; if (m.meneur !== monId) secret = null; maj(); }
      else if (m.k === "mot") { secret = m.mot; refus = ""; maj(); }
      else if (m.k === "refus") { refus = m.texte; bip && bip([[200, 0.15]], "sawtooth", 0.06); maj(); }
      else if (m.k === "trouve") { info = `✅ ${m.par} a trouvé « ${m.mot} » !`; refus = ""; bip && bip([[660, 0.08], [880, 0.1]], "triangle", 0.06); maj(); }
      else if (m.k === "info") { info = m.texte; maj(); }
    }, stop() { clearInterval(tic); } };
    maj();
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
