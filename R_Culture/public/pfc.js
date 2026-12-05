// Pierre-feuille-ciseaux : tout est décidé par le serveur ; ici on affiche et on envoie son choix.
const PFC = (() => {
  const $ = s => document.querySelector(s);
  const ICONES = { pierre: "✊", feuille: "✋", ciseaux: "✌️" };
  let actif = null;

  function demarrer(monId, post, bip) {
    arreter();
    const scene = $("#mj-scene"); scene.replaceChildren();
    const boite = document.createElement("div"); boite.className = "pfc-boite";
    const titre = document.createElement("div"); titre.className = "pfc-titre";
    const chrono = document.createElement("div"); chrono.className = "pfc-chrono";
    const boutons = document.createElement("div"); boutons.className = "pfc-boutons";
    const arene = document.createElement("div"); arene.className = "pfc-arene";
    const score = document.createElement("div"); score.className = "pfc-score";
    boite.append(titre, chrono, boutons, arene, score); scene.append(boite);
    $("#mj-info").textContent = "Choisis vite : pierre bat ciseaux, ciseaux bat feuille, feuille bat pierre.";
    let choisi = null, rManche = -1, dernier = null, recu = 0, aBipe = -1;
    const btns = {};
    for (const c of ["pierre", "feuille", "ciseaux"]) {
      const b = document.createElement("button"); b.type = "button"; b.className = "pfc-btn";
      b.innerHTML = `<span>${ICONES[c]}</span><small>${c}</small>`;
      b.onclick = () => choisir(c);
      btns[c] = b; boutons.append(b);
    }
    function choisir(c) {
      if (!dernier || dernier.phase !== "choix" || choisi) return;
      choisi = c; post({ c }); bip && bip([[520, 0.05]], "triangle", 0.05); dessiner();
    }
    const touche = { Digit1: "pierre", Numpad1: "pierre", KeyP: "pierre", Digit2: "feuille", Numpad2: "feuille", KeyF: "feuille", Digit3: "ciseaux", Numpad3: "ciseaux", KeyC: "ciseaux" };
    const kd = ev => { const c = touche[ev.code]; if (c && !ev.repeat) { ev.preventDefault(); choisir(c); } };
    document.addEventListener("keydown", kd);

    function dessiner() {
      const d = dernier; if (!d) return;
      if (d.r !== rManche) { rManche = d.r; choisi = null; }
      const reste = Math.max(0, d.reste - (Date.now() - recu));
      const peutJouer = d.phase === "choix" && !choisi;
      for (const c in btns) { btns[c].disabled = !peutJouer; btns[c].classList.toggle("pris", choisi === c); }
      if (d.phase === "attente") { titre.textContent = "Prépare-toi…"; chrono.textContent = ""; arene.replaceChildren(); }
      else if (d.phase === "choix") {
        titre.textContent = `Manche ${d.r + 1} / ${d.n}`;
        chrono.textContent = choisi ? "Choix enregistré ✔ — en attente des autres…" : `Choisis ! ${Math.ceil(reste / 1000)} s  (touches 1 · 2 · 3)`;
        arene.replaceChildren(...d.joueurs.map(j => { const x = document.createElement("div"); x.className = "pfc-j" + (d.chose.includes(j.id) ? " pret" : "");
          x.innerHTML = `<b></b><span>${d.chose.includes(j.id) ? "✔ a choisi" : "réfléchit…"}</span>`; x.firstChild.textContent = j.nom; return x; }));
      } else {
        titre.textContent = d.phase === "fini" ? "Terminé !" : `Manche ${d.r + 1} / ${d.n} — résultat`;
        chrono.textContent = "";
        if (aBipe !== d.r && d.revele) { aBipe = d.r; const moi = d.joueurs.find(j => j.id === monId); bip && bip(moi && moi.gain > 0 ? [[660, 0.08], [880, 0.1]] : [[200, 0.12]], "triangle", 0.06); }
        arene.replaceChildren(...d.joueurs.map(j => { const c = d.revele && d.revele[j.id]; const x = document.createElement("div");
          x.className = "pfc-j revele" + (j.gain > 0 ? " gagne" : "") + (j.id === monId ? " moi" : "");
          x.innerHTML = `<b></b><span class="gros">${c ? ICONES[c] : "💤"}</span><span>${j.gain > 0 ? "+" + j.gain : "0"}</span>`; x.firstChild.textContent = j.nom; return x; }));
      }
      score.textContent = "Victoires : " + d.joueurs.map(j => `${j.nom} ${j.pts}`).join(" · ");
    }
    const tic = setInterval(dessiner, 120);
    actif = { recevoir(d) { dernier = d; recu = Date.now(); dessiner(); }, stop() { clearInterval(tic); document.removeEventListener("keydown", kd); } };
  }
  function recevoir(d) { if (actif) actif.recevoir(d); }
  function arreter() { if (actif) actif.stop(); actif = null; }
  return { demarrer, recevoir, arreter };
})();
