// Morpion : le serveur décide de tout ; ici on affiche la grille et on envoie son coup.
const MORPION = (() => {
  const $ = s => document.querySelector(s);
  let actif = null;
  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const boite = document.createElement("div"); boite.className = "pfc-boite";
    const titre = document.createElement("div"); titre.className = "pfc-titre";
    const sous = document.createElement("div"); sous.className = "pfc-chrono";
    const grille = document.createElement("div"); grille.className = "mor-grille";
    const score = document.createElement("div"); score.className = "pfc-score";
    boite.append(titre, sous, grille, score); scene.append(boite);
    $("#mj-info").textContent = "Aligne 3 symboles : victoire = 2 pts, nul = 1 pt. 6 s par coup.";
    const cases = Array.from({ length: 9 }, (_, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "mor-case"; b.onclick = () => envoyer(i); grille.append(b); return b; });
    let d = null, recu = 0, dernierBip = "";
    function ma(d) { return d.parties.find(p => p.a === monId || p.b === monId); }
    function envoyer(i) { if (!d) return; const p = ma(d); if (!p || p.fin || d.phase !== "jeu") return; const sym = p.a === monId ? p.symA : (p.symA === "X" ? "O" : "X"); if (p.trait !== sym || p.grille[i]) return; p.grille[i] = sym; post({ i }); bip && bip([[520, 0.05]], "triangle", 0.05); dessiner(); }
    const kd = ev => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(ev.code); if (m) { ev.preventDefault(); envoyer(+m[1] - 1); } };
    document.addEventListener("keydown", kd);
    function dessiner() {
      if (!d) return;
      const p = ma(d);
      titre.textContent = d.phase === "fini" ? "Terminé !" : `Partie ${d.partie + 1} / ${d.n}`;
      if (!p) { sous.textContent = "…"; return; }
      const sym = p.a === monId ? p.symA : (p.symA === "X" ? "O" : "X"), adv = p.a === monId ? p.nb : p.na;
      if (p.fin) sous.textContent = p.vainqueur === "nul" ? `Match nul contre ${adv} (+1)` : p.vainqueur === sym ? `Gagné contre ${adv} ! (+2)` : `Perdu contre ${adv}…`;
      else {
        sous.textContent = `Tu es ${sym === "X" ? "❌" : "⭕"} contre ${adv} — ${p.trait === sym ? "à toi de jouer !" : "il/elle réfléchit…"}`;
      }
      p.grille.forEach((v, i) => { const b = cases[i]; b.textContent = v === "X" ? "❌" : v === "O" ? "⭕" : ""; b.disabled = !!v || p.fin || p.trait !== sym; });
      score.textContent = "Points : " + d.joueurs.map(j => `${j.nom} ${j.pts}`).join(" · ");
      const cle = d.partie + ":" + p.fin + ":" + p.vainqueur;
      if (p.fin && cle !== dernierBip) { dernierBip = cle; bip && bip(p.vainqueur === sym ? [[660, 0.08], [880, 0.1]] : [[200, 0.12]], "triangle", 0.06); }
    }
    actif = { recevoir(x) { d = x; recu = Date.now(); dessiner(); }, stop() { document.removeEventListener("keydown", kd); } };
  }
  function recevoir(x) { if (actif) actif.recevoir(x); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
