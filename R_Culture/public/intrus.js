// Qui est l'intrus ? (équipe) : même mot pour tous sauf un intrus ; un indice chacun puis un vote.
const INTRUS = (() => {
  const $ = s => document.querySelector(s);
  let actif = null;
  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const boite = document.createElement("div"); boite.className = "des-boite"; boite.style.cssText = "max-width:720px;margin:0 auto";
    const haut = document.createElement("div"); haut.className = "des-haut";
    const mot = document.createElement("div"); mot.style.cssText = "background:#1e293b;border:2px solid #facc15;border-radius:16px;padding:10px 28px;text-align:center";
    const liste = document.createElement("div"); liste.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;justify-content:center;width:100%";
    const form = document.createElement("form"); form.className = "des-form";
    const champ = document.createElement("input"); champ.maxLength = 22; champ.placeholder = "Ton indice : UN seul mot"; champ.autocomplete = "off";
    const ok = document.createElement("button"); ok.type = "submit"; ok.className = "des-btn"; ok.textContent = "Donner l'indice"; form.append(champ, ok);
    const msg = document.createElement("div"); msg.className = "des-essais"; msg.style.fontWeight = "700";
    const score = document.createElement("div"); score.className = "pfc-score";
    boite.append(haut, mot, liste, form, msg, score); scene.append(boite);
    $("#mj-info").textContent = "Même mot pour tous… sauf pour l'intrus. Donne un indice, puis vote !";
    let d = null, recu = 0, sigListe = "";
    form.onsubmit = ev => { ev.preventDefault(); const t = champ.value.trim(); if (!t || !d || d.phase !== "indices") return; post({ a: "indice", t }); champ.value = ""; };
    function carte(m, extra) {
      const e = document.createElement("div"); e.style.cssText = "background:#16213e;border:2px solid #334155;border-radius:12px;padding:8px 14px;min-width:130px;text-align:center" + (extra || "");
      return e;
    }
    function dessiner() {
      if (!d) { haut.textContent = "Prépare-toi…"; return; }
      const reste = Math.max(0, d.reste - (Date.now() - recu)), s = Math.ceil(reste / 1000);
      const titres = { attente: "Distribution des mots…", indices: `Manche ${d.manche}/${d.manches} · Donne un indice (⏱ ${s} s)`, vote: `Qui est l'intrus ? Vote ! (⏱ ${s} s)`, revele: "Résultat", fin: "Terminé" };
      haut.textContent = titres[d.phase] || "";
      mot.innerHTML = d.mot ? `<div style="font-size:.85rem;color:#94a3b8">Ton mot secret</div><div style="font-size:2rem;font-weight:900;color:#facc15">${d.mot.toUpperCase()}</div>` : "";
      form.style.display = d.phase === "indices" ? "flex" : "none";
      const sig = JSON.stringify([d.phase, d.manche, d.monVote, d.membres, d.revele && d.revele.intrus]);
      if (sig !== sigListe) {   // on ne reconstruit les cartes que si quelque chose a changé (sinon le clic est perdu)
      sigListe = sig;
      liste.replaceChildren();
      d.membres.forEach(m => {
        const e = carte(m, d.phase === "vote" && !d.monVote ? ";cursor:pointer;border-color:#f87171" : "");
        const moi = m.id === monId;
        e.innerHTML = `<b>${m.nom}${moi ? " (toi)" : ""}</b><div style="font-size:1.1rem;min-height:1.5rem;margin-top:4px">${m.indice ? "« " + m.indice.replace(/</g, "&lt;") + " »" : d.phase === "indices" ? "…" : "—"}</div>` + (d.phase === "vote" ? `<div style="font-size:.8rem;color:#94a3b8">${m.aVote ? "a voté ✔" : "réfléchit…"}</div>` : "");
        if (d.monVote === m.id) e.style.borderColor = "#4ade80";
        if (d.phase === "vote" && !d.monVote) e.onmousedown = () => { post({ a: "vote", cible: m.id }); bip && bip([[500, 0.06]], "triangle", 0.06); };
        liste.append(e);
      });
      }
      if (d.phase === "indices") msg.textContent = "Un seul mot : assez précis pour que tes coéquipiers te reconnaissent, assez vague pour ne pas trahir ton mot si tu es l'intrus !";
      else if (d.phase === "vote") msg.textContent = d.monVote ? "Vote enregistré, en attente des autres…" : "Clique sur le joueur que tu soupçonnes (toi compris si tu penses être l'intrus).";
      else if (d.phase === "revele" && d.revele) {
        const r = d.revele; msg.style.color = r.trouve ? "#4ade80" : "#f87171";
        msg.textContent = (r.trouve ? "✅ Intrus démasqué : " : "❌ L'intrus s'en sort : ") + r.intrusNom + `  (mot normal « ${r.normal} », mot de l'intrus « ${r.autre} »)\nVotes : ` + Object.entries(r.votes).map(([a, b]) => `${a}→${b}`).join(" · ");
      } else msg.textContent = "";
      if (d.phase !== "revele") msg.style.color = "#cbd5e1";
      score.textContent = d.equipes.map(e => `${e.nom} : ${e.score}`).join("   ·   ");
    }
    const tic = setInterval(dessiner, 400);
    actif = { recevoir(m) { if (m.k === "etat") { if (d && m.phase === "revele" && d.phase !== "revele") bip && bip([[m.revele && m.revele.trouve ? 880 : 200, 0.2]], "triangle", 0.08); d = m; recu = Date.now(); dessiner(); } }, stop() { clearInterval(tic); } };
    dessiner();
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
