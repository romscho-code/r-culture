// Bluffer de l'année (style Liar's Bar) : le serveur décide de tout, ici on affiche la table et on envoie ses choix.
const BLUFFER = (() => {
  const $ = s => document.querySelector(s);
  const NOMC = { A: "As", K: "Roi", Q: "Dame", J: "Joker", M: "Mort" }, SYM = { A: "A", K: "R", Q: "D", J: "🃏", M: "💀" };
  const PLUR = { A: "As", K: "Rois", Q: "Dames" };
  let actif = null;
  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const st = document.createElement("style");
    st.textContent = `.bl{width:100%;max-width:880px;padding:14px;display:flex;flex-direction:column;gap:10px;font-family:inherit}
.bl-haut{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.bl-cible{font-size:20px;font-weight:700;background:#1e293b;border:2px solid #facc15;border-radius:12px;padding:6px 14px}
.bl-chrono{font-weight:700;color:#fbbf24}
.bl-joueurs{display:flex;gap:8px;flex-wrap:wrap}
.bl-j{background:#16213e;border:2px solid #334155;border-radius:10px;padding:6px 10px;min-width:118px;text-align:center;font-size:14px}
.bl-j.cur{border-color:#4ade80;box-shadow:0 0 10px #4ade8088}.bl-j.mort{opacity:.4;filter:grayscale(1)}.bl-j.moi{background:#1e2a52}
.bl-j.clic{cursor:pointer;border-color:#f87171}.bl-j.clic:hover{background:#4c1d24}
.bl-balles{letter-spacing:2px;font-size:13px}
.bl-table{min-height:96px;background:#0f3d2e;border:2px solid #14532d;border-radius:14px;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center}
.bl-cartes{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.bl-c{width:52px;height:74px;border-radius:8px;border:2px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:800;font-size:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;user-select:none}
.bl-c small{font-size:10px;font-weight:600}
.bl-c.dos{background:repeating-linear-gradient(45deg,#7f1d1d,#7f1d1d 6px,#991b1b 6px,#991b1b 12px);color:#fff;border-color:#fecaca}
.bl-c.rouge{color:#b91c1c}.bl-c.mort{background:#0a0a0a;color:#fff;border-color:#facc15}
.bl-main .bl-c{cursor:pointer;transition:transform .1s}.bl-main .bl-c:hover{transform:translateY(-4px)}.bl-main .bl-c.sel{transform:translateY(-12px);border-color:#4ade80;box-shadow:0 0 10px #4ade80}
.bl-btns{display:flex;gap:10px;justify-content:center}
.bl-btns button{padding:9px 18px;border-radius:10px;border:0;font-weight:700;font-size:15px;cursor:pointer;color:#fff}
.bl-poser{background:#16a34a}.bl-menteur{background:#dc2626}.bl-btns button:disabled{opacity:.35;cursor:default}
.bl-log{font-size:13px;color:#cbd5e1;min-height:84px}.bl-log div:last-child{color:#fff;font-weight:700}
.bl-msg{text-align:center;font-weight:700;min-height:22px}`;
    const boite = document.createElement("div"); boite.className = "bl";
    boite.innerHTML = `<div class="bl-haut"><div class="bl-cible"></div><div class="bl-chrono"></div></div><div class="bl-joueurs"></div>
<div class="bl-table"></div><div class="bl-msg"></div><div class="bl-cartes bl-main"></div>
<div class="bl-btns"><button class="bl-poser" type="button">Poser</button><button class="bl-menteur" type="button">✋ Menteur !</button></div><div class="bl-log"></div>`;
    scene.append(st, boite);
    const q = s => boite.querySelector(s);
    $("#mj-info").textContent = "Clique tes cartes (1 à 3) puis « Poser », ou crie « Menteur ! » · touches : Entrée = poser, M = menteur";
    let d = null, recu = 0, sel = new Set(), vMain = "";
    function carte(c, dos) {
      const e = document.createElement("div"); e.className = "bl-c" + (dos ? " dos" : c === "M" ? " mort" : c === "K" || c === "Q" ? " rouge" : "");
      if (!dos) e.innerHTML = `${SYM[c]}<small>${NOMC[c]}</small>`; else e.textContent = "?"; return e;
    }
    const mon = () => d && d.joueurs[d.moi];
    function envoyerPoser() { if (!d || d.phase !== "tour" || d.cur !== d.moi || !sel.size) return; post({ jouer: [...sel] }); sel = new Set(); bip && bip([[440, 0.05]], "triangle", 0.05); }
    function menteur() { if (!d || d.phase !== "tour" || d.cur !== d.moi || !d.dernier) return; post({ menteur: true }); bip && bip([[300, 0.1]], "square", 0.06); }
    q(".bl-poser").onclick = envoyerPoser; q(".bl-menteur").onclick = menteur;
    const kd = ev => { if (ev.code === "Enter") { ev.preventDefault(); envoyerPoser(); } else if (ev.code === "KeyM") menteur(); };
    document.addEventListener("keydown", kd);
    function dessiner() {
      if (!d) return;
      const reste = Math.max(0, d.reste - (Date.now() - recu));
      q(".bl-cible").textContent = d.phase === "attente" ? "Distribution…" : d.phase === "fin" ? "Partie terminée" : `Manche ${d.manche} · on pose des ${PLUR[d.carte]}`;
      q(".bl-chrono").textContent = ["tour", "cible"].includes(d.phase) ? `⏳ ${Math.ceil(reste / 1000)} s` : "";
      const jo = q(".bl-joueurs"); jo.replaceChildren();
      d.joueurs.forEach((p, i) => {
        const e = document.createElement("div"); e.className = "bl-j" + (i === d.cur && d.phase === "tour" ? " cur" : "") + (!p.vivant ? " mort" : "") + (i === d.moi ? " moi" : "");
        const cibleOk = d.phase === "cible" && d.tireur === d.moi && p.vivant && i !== d.interdit;
        if (cibleOk) { e.classList.add("clic"); e.onclick = () => post({ cible: i }); }
        const dangers = p.vivant ? "🔫" + "●".repeat(p.tirs) + "○".repeat(Math.max(0, 2 - p.tirs)) : "☠";
        e.innerHTML = `<b>${p.bot ? "🤖 " : ""}${p.nom}${i === d.moi ? " (toi)" : ""}</b><div class="bl-balles">${dangers}</div><div>${p.vivant ? "🂠 " + p.nb : "éliminé"}</div>`;
        jo.append(e);
      });
      const t = q(".bl-table"); t.replaceChildren();
      const ligne = document.createElement("div"); ligne.className = "bl-cartes";
      if (d.reveal) {
        const l = document.createElement("div"); l.textContent = `Les cartes de ${d.joueurs[d.reveal.par].nom} sont retournées :`; t.append(l);
        d.reveal.cartes.forEach(c => ligne.append(carte(c, false))); t.append(ligne);
        const v = document.createElement("div"); v.style.fontWeight = "700";
        v.textContent = d.reveal.verdict === "mort" ? "💀 CARTE DE LA MORT ! Tous les autres joueurs doivent tirer !" : d.reveal.verdict === "menteur" ? "Il mentait !" : "Il disait vrai !"; t.append(v);
      } else if (d.dernier) {
        const l = document.createElement("div"); l.textContent = `${d.joueurs[d.dernier.par].nom} a posé ${d.dernier.n} carte${d.dernier.n > 1 ? "s" : ""} (des ${PLUR[d.carte]}, dit-il…)`; t.append(l);
        for (let i = 0; i < d.dernier.n; i++) ligne.append(carte("?", true)); t.append(ligne);
      } else t.textContent = d.phase === "tour" ? `${d.joueurs[d.cur].nom} commence : des ${PLUR[d.carte]} !` : "…";
      const m = q(".bl-msg"), moi = mon(), monTour = d.phase === "tour" && d.cur === d.moi && moi && moi.vivant;
      m.style.color = "#fff";
      if (d.tir) { m.textContent = d.tir.mort ? `💥 BANG ! ${d.joueurs[d.tir.cible].nom} est éliminé` : `clic… ${d.joueurs[d.tir.cible].nom} survit`; m.style.color = d.tir.mort ? "#f87171" : "#4ade80"; }
      else if (d.phase === "cible") m.textContent = d.tireur === d.moi ? "💀 Choisis sur qui tirer (clique un joueur, toi compris)" : `${d.joueurs[d.tireur].nom} choisit sa cible…`;
      else if (monTour) { m.textContent = d.dernier ? "À toi : pose des cartes ou crie « Menteur ! »" : "À toi : pose 1 à 3 cartes"; m.style.color = "#4ade80"; }
      else if (moi && !moi.vivant && d.phase !== "fin") m.textContent = "Tu es éliminé… regarde la suite !";
      else if (d.phase === "tour") m.textContent = `${d.joueurs[d.cur].nom} réfléchit…`;
      else if (d.phase === "fin") m.textContent = d.gagnant >= 0 && d.gagnant !== null ? `🏆 ${d.joueurs[d.gagnant].nom} survit !` : "Fin du temps : les survivants sont départagés au nombre de tirs";
      else m.textContent = "";
      const ma = q(".bl-main"); ma.replaceChildren();
      (d.main || []).forEach((c, i) => { const e = carte(c, false); if (sel.has(i)) e.classList.add("sel"); e.onclick = () => { if (!monTour) return; if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i); dessiner(); }; ma.append(e); });
      q(".bl-poser").disabled = !monTour || !sel.size; q(".bl-menteur").disabled = !monTour || !d.dernier;
      const lg = q(".bl-log"); lg.replaceChildren(); d.journal.forEach(x => { const e = document.createElement("div"); e.textContent = x; lg.append(e); });
    }
    const tic = setInterval(dessiner, 250);
    actif = { recevoir(m) { const nouvelle = JSON.stringify(m.main); if (nouvelle !== vMain) { vMain = nouvelle; sel = new Set(); } d = m; recu = Date.now(); dessiner(); }, stop() { clearInterval(tic); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(m) { if (actif) actif.recevoir(m); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
