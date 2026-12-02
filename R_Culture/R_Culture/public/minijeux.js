// R_Culture — mini-jeux (frappe rapide, survie astéroïdes, duel western)
// Tous les joueurs reçoivent la même « graine » : mêmes mots, mêmes astéroïdes, mêmes délais → classement équitable.
// Le client envoie seulement son score final ; le serveur le plafonne et calcule les points.
const MiniJeux = (() => {
  const $ = s => document.querySelector(s);
  let actif = null; // { arreter() }

  function rng(graine) {                   // mulberry32
    let a = graine >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const sansAccent = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const MOTS = ("maison jardin soleil voiture chemin fenêtre lumière montagne rivière orange banane fromage chocolat bateau avion train vélo école livre cahier stylo crayon table chaise lampe miroir tapis porte escalier cuisine salon chambre garage voisin ami famille enfant parent village ville pays océan plage sable vague nuage orage neige hiver printemps été automne forêt arbre feuille fleur oiseau cheval chien chat souris lapin renard loup ours poisson tortue serpent étoile lune planète fusée robot ordinateur clavier écran musique guitare piano tambour chanson danse théâtre cinéma voyage valise billet musée château pirate trésor dragon chevalier magicien sorcière aventure mystère courage vitesse énergie silence couleur rouge bleu vert jaune violet blanc noir gris rapide lent grand petit joyeux calme fort léger lourd chaud froid doux sucré salé pomme poire fraise cerise citron melon tomate carotte salade soupe gâteau bonbon pain beurre lait café thé jus eau glace feu terre air vent pluie arc-en-ciel horloge minute seconde matin midi soir nuit semaine mois année demain hier toujours jamais parfois souvent ensemble équipe victoire défi record partie joueur manette niveau score bonus").split(" ");

  const s2 = v => (v / 1000).toFixed(2).replace(".", ",");
  const libelle = (jeu, v) => jeu === "corde" ? `${v} coups` : jeu === "taupes" ? `${v} taupe${v > 1 ? "s" : ""}` : jeu === "simon" ? `niveau ${v}` : jeu === "calcul" ? `${s2(v)} s` : jeu === "pile" ? `écart total ${s2(v)} s` : ["cible", "chaine", "couleur"].includes(jeu) ? `${s2(v)} s` : jeu === "frappe" ? `${v} mot${v > 1 ? "s" : ""}` : jeu === "asteroides" || jeu === "arene" ? `${(v / 1000).toFixed(1).replace(".", ",")} s de survie` : `${(v / 1000).toFixed(2).replace(".", ",")} s au total`;

  function arreter() { if (actif) { actif.arreter(); actif = null; } }

  // attend le départ (heure locale « debut »), affiche 3-2-1, puis lance le jeu
  function demarrer(jeu, graine, debutLocal, duree, fini, bip, progres) {
    arreter();
    const scene = $("#mj-scene"), deco = $("#mj-decompte"), info = $("#mj-info"), temps = $("#mj-temps");
    scene.replaceChildren(); info.textContent = ""; temps.textContent = "";
    let mort = false, raf = null, iv = null, fin = null, termine = false;
    const nettoyages = [];
    const ecoute = (cible, ev, f) => { cible.addEventListener(ev, f); nettoyages.push(() => cible.removeEventListener(ev, f)); };
    const terminer = score => { if (termine) return; termine = true; arreterTout(); fini(Math.max(0, Math.round(score))); };
    const arreterTout = () => { mort = true; cancelAnimationFrame(raf); clearInterval(iv); clearTimeout(fin); nettoyages.forEach(f => f()); deco.classList.add("cache"); };
    actif = { arreter: () => { arreterTout(); } };

    const jeux = { corde, frappe, asteroides, duel, cible, chaine, pile, couleur, taupes, simon, calcul, arene };
    deco.classList.remove("cache");
    let dernier = null;
    iv = setInterval(() => {
      const reste = debutLocal - Date.now();
      if (reste > 0) {
        const n = Math.ceil(reste / 1000);
        if (n !== dernier) { dernier = n; deco.className = "mj-decompte"; deco.textContent = n; bip && bip([[n === 1 ? 880 : 520, 0.15]], "square", 0.08); }
        return;
      }
      clearInterval(iv); iv = null;
      deco.classList.add("cache");
      bip && bip([[1040, 0.3]], "square", 0.08);
      const t0 = Date.now();
      const finTemps = t0 + duree;
      temps.textContent = Math.ceil(duree / 1000) + " s";
      const boucleTemps = setInterval(() => { temps.textContent = Math.max(0, Math.ceil((finTemps - Date.now()) / 1000)) + " s"; }, 200);
      nettoyages.push(() => clearInterval(boucleTemps));
      const infoSuivie = { set textContent(v) { info.textContent = v; progres && progres(String(v)); }, get textContent() { return info.textContent; } };
      jeux[jeu]({ scene, info: infoSuivie, rng: rng(graine), bip, terminer, ecoute, t0, duree, finTemps, vivant: () => !mort, raf: f => { raf = requestAnimationFrame(f); }, minuteur: f => { fin = setTimeout(f, duree + 100); } });
    }, 100);
  }

  // ---------- frappe rapide ----------
  function frappe(c) {
    const r = c.rng, suite = [];
    const pioche = () => { let m; do m = MOTS[Math.floor(r() * MOTS.length)]; while (suite.length && suite[suite.length - 1] === m); return m; };
    for (let i = 0; i < 400; i++) suite.push(pioche());
    let i = 0, score = 0;
    const root = document.createElement("div"); root.className = "mj-frappe";
    root.innerHTML = '<div class="mj-mot"></div><div class="mj-suite"></div><input autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="Tape le mot ici…"><div class="mj-compteur"></div>';
    c.scene.append(root);
    const mot = root.querySelector(".mj-mot"), apres = root.querySelector(".mj-suite"), champ = root.querySelector("input"), cpt = root.querySelector(".mj-compteur");
    const maj = () => {
      const cible = suite[i], tape = sansAccent(champ.value.trim());
      let k = 0; const cs = sansAccent(cible);
      while (k < tape.length && k < cs.length && tape[k] === cs[k]) k++;
      mot.innerHTML = ""; const b = document.createElement("span"); b.className = "bon"; b.textContent = cible.slice(0, k);
      const rs = document.createElement("span"); rs.className = "reste"; rs.textContent = cible.slice(k); mot.append(b, rs);
      apres.textContent = suite.slice(i + 1, i + 5).join("   ");
      cpt.textContent = score + " mot" + (score > 1 ? "s" : "");
      c.info.textContent = "Score : " + score;
    };
    const valider = () => {
      if (sansAccent(champ.value.trim()) === sansAccent(suite[i])) { score++; i++; champ.value = ""; c.bip && c.bip([[880, 0.05]], "triangle", 0.05); }
      else if (champ.value.trim()) { champ.classList.remove("faux"); void champ.offsetWidth; champ.classList.add("faux"); c.bip && c.bip([[160, 0.12]], "sawtooth", 0.05); }
      maj();
    };
    c.ecoute(champ, "input", () => {
      // dès que le mot est exact (même sans espace), on valide : plus rapide
      if (sansAccent(champ.value.trim()) === sansAccent(suite[i]) && champ.value.length >= suite[i].length) valider(); else maj();
    });
    c.ecoute(champ, "keydown", ev => { if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); valider(); } });
    maj(); champ.focus();
    c.minuteur(() => { if (c.vivant()) c.terminer(score); });
  }

  // ---------- survie astéroïdes ----------
  function asteroides(c) {
    const L = 900, H = 520;
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; c.scene.append(cv);
    const g = cv.getContext("2d");
    const r = c.rng;
    // programme des astéroïdes : identique pour tous les joueurs
    const prog = []; let t = 0.6;
    while (t < c.duree / 1000 + 2) {
      const vitesse = 170 + t * 9;
      prog.push({ t, cote: t > 12 ? Math.floor(r() * 4) : 0, u: r(), x: 30 + r() * (L - 60), rayon: 14 + r() * 26, vy: vitesse * (0.8 + r() * 0.5), vx: (r() - 0.5) * 90, forme: Array.from({ length: 9 }, () => 0.75 + r() * 0.4), rot: (r() - 0.5) * 3 });
      t += Math.max(0.16, 0.75 - t * 0.014) * (0.7 + r() * 0.6);
    }
    // grosse météorite : prend la moitié de l'écran, vers la fin (avertissement 1,5 s avant)
    const tGeante = Math.max(8, c.duree / 1000 - 10), coteGeante = r() < 0.5 ? 0 : 1;
    let geanteLancee = false;
    const etoiles = Array.from({ length: 70 }, () => [r() * L, r() * H, 0.5 + r() * 1.6]);
    const ast = []; let pi = 0;
    const vaisseau = { x: L / 2, y: H - 70, r: 13 };
    const touches = {};
    const cle = ev => ({ ArrowLeft: "g", q: "g", a: "g", ArrowRight: "d", d: "d", ArrowUp: "h", z: "h", w: "h", ArrowDown: "b", s: "b" })[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key];
    c.ecoute(document, "keydown", ev => { const k = cle(ev); if (k) { touches[k] = true; ev.preventDefault(); } });
    c.ecoute(document, "keyup", ev => { const k = cle(ev); if (k) touches[k] = false; });
    let prec = performance.now(), temps = 0, fini = false;
    const dessiner = () => {
      g.fillStyle = "#0b1026"; g.fillRect(0, 0, L, H);
      g.fillStyle = "#fff"; for (const [x, y, s] of etoiles) { g.globalAlpha = 0.35 + s / 3; g.fillRect((x + temps * 20 * s) % L, (y + temps * 40 * s) % H, s, s); } g.globalAlpha = 1;
      for (const a of ast) {
        g.save(); g.translate(a.x, a.y); g.rotate(a.ang); g.beginPath();
        a.forme.forEach((f, k) => { const th = k / a.forme.length * Math.PI * 2; const px = Math.cos(th) * a.rayon * f, py = Math.sin(th) * a.rayon * f; k ? g.lineTo(px, py) : g.moveTo(px, py); });
        g.closePath(); g.fillStyle = a.geante ? "#6b5b4d" : "#8a7f72"; g.fill(); g.strokeStyle = "#cfc6b8"; g.lineWidth = 2; g.stroke(); g.restore();
      }
      if (temps >= tGeante - 1.5 && !geanteLancee) {
        g.fillStyle = "rgba(239,68,68,.25)"; g.fillRect(coteGeante ? L / 2 : 0, 0, L / 2, H);
        g.fillStyle = "#fecaca"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("⚠ MÉTÉORITE GÉANTE ⚠", coteGeante ? L * 0.75 : L * 0.25, H / 2);
      }
      const v = vaisseau; g.save(); g.translate(v.x, v.y);
      g.fillStyle = fini ? "#ff5a4f" : "#7dd3fc"; g.beginPath(); g.moveTo(0, -18); g.lineTo(13, 14); g.lineTo(0, 8); g.lineTo(-13, 14); g.closePath(); g.fill();
      if (!fini) { g.fillStyle = "#fb923c"; g.beginPath(); g.moveTo(-5, 10); g.lineTo(0, 20 + Math.random() * 8); g.lineTo(5, 10); g.fill(); }
      g.restore();
    };
    const boucle = now => {
      if (!c.vivant() || fini) return;
      const dt = Math.min(0.05, (now - prec) / 1000); prec = now; temps = (Date.now() - c.t0) / 1000;
      const vit = 330;
      vaisseau.x += ((touches.d ? 1 : 0) - (touches.g ? 1 : 0)) * vit * dt;
      vaisseau.y += ((touches.b ? 1 : 0) - (touches.h ? 1 : 0)) * vit * dt;
      vaisseau.x = Math.max(14, Math.min(L - 14, vaisseau.x)); vaisseau.y = Math.max(30, Math.min(H - 20, vaisseau.y));
      while (pi < prog.length && prog[pi].t <= temps) {
        const p = prog[pi++], a = { ...p, y: -p.rayon, ang: 0 };
        if (p.cote === 1) { a.x = -p.rayon; a.y = 30 + p.u * (H - 60); a.vx = p.vy * 0.9; a.vy = (p.u - 0.5) * 60; }
        else if (p.cote === 2) { a.x = L + p.rayon; a.y = 30 + p.u * (H - 60); a.vx = -p.vy * 0.9; a.vy = (p.u - 0.5) * 60; }
        else if (p.cote === 3) { a.y = H + p.rayon; a.vy = -p.vy; }
        ast.push(a);
      }
      if (!geanteLancee && temps >= tGeante) { geanteLancee = true; ast.push({ x: coteGeante ? L * 0.75 : L * 0.25, y: -240, rayon: 235, vy: 125, vx: 0, ang: 0, rot: 0.12, geante: true, forme: Array.from({ length: 16 }, (_, k) => 0.88 + 0.12 * Math.sin(k * 2.3)) }); c.bip && c.bip([[110, 0.5]], "sawtooth", 0.12); }
      for (const a of ast) { a.y += a.vy * dt; a.x += a.vx * dt; a.ang += a.rot * dt; }
      for (let k = ast.length - 1; k >= 0; k--) { const a = ast[k]; if (a.y > H + a.rayon + 30 || a.y < -a.rayon - 300 || a.x < -a.rayon - 60 || a.x > L + a.rayon + 60) ast.splice(k, 1); }
      c.info.textContent = "Survie : " + temps.toFixed(1).replace(".", ",") + " s";
      for (const a of ast) {
        if (Math.hypot(a.x - vaisseau.x, a.y - vaisseau.y) < a.rayon * 0.82 + vaisseau.r * 0.7) {
          fini = true; dessiner(); c.bip && c.bip([[200, 0.2], [120, 0.35]], "sawtooth", 0.1);
          setTimeout(() => c.terminer(Math.min(c.duree, temps * 1000)), 700); return;
        }
      }
      dessiner();
      if (temps * 1000 >= c.duree) { fini = true; c.terminer(c.duree); return; }
      c.raf(boucle);
    };
    c.raf(boucle);
  }

  // ---------- duel western ----------
  function duel(c) {
    const r = c.rng;
    const delais = Array.from({ length: 5 }, () => 1500 + r() * 3000);
    const zone = document.createElement("div"); zone.className = "mj-duel"; c.scene.append(zone);
    let manche = 0, total = 0, signalA = null, attente = null, bloque = false;
    const affiche = (grand, petit) => { zone.innerHTML = ""; const a = document.createElement("div"); a.className = "grand"; a.textContent = grand; const b = document.createElement("div"); b.className = "petit"; b.textContent = petit || ""; zone.append(a, b); };
    const suivant = () => {
      if (!c.vivant()) return;
      if (manche >= 5) { c.terminer(total); return; }
      zone.classList.remove("signal"); signalA = null; bloque = false;
      affiche("🤠", `Duel ${manche + 1} / 5 — attends le signal…`);
      c.info.textContent = `Total : ${(total / 1000).toFixed(2).replace(".", ",")} s`;
      attente = setTimeout(() => { if (!c.vivant()) return; signalA = performance.now(); zone.classList.add("signal"); affiche("🔫 TIRE !", ""); c.bip && c.bip([[1200, 0.15]], "square", 0.1);
        attente = setTimeout(() => { if (signalA && !bloque) resultat(1500, "Trop lent !"); }, 1500); }, delais[manche]);
    };
    const resultat = (ms, msg) => {
      bloque = true; clearTimeout(attente); total += ms; manche++; zone.classList.remove("signal");
      affiche(msg, "");
      setTimeout(suivant, 1100);
    };
    const tir = ev => {
      if (ev && ev.type === "keydown") { if (ev.key !== " " && ev.key !== "Enter") return; ev.preventDefault(); }
      if (bloque || !c.vivant()) return;
      if (signalA === null) { c.bip && c.bip([[150, 0.3]], "sawtooth", 0.1); resultat(1000, "Trop tôt ! +1 s"); return; }
      const ms = Math.max(100, Math.round(performance.now() - signalA));
      c.bip && c.bip([[600, 0.05], [300, 0.15]], "square", 0.1);
      resultat(ms, ms + " ms");
    };
    c.ecoute(zone, "mousedown", tir);
    c.ecoute(document, "keydown", tir);
    c.minuteur(() => { if (c.vivant()) c.terminer(total + (5 - manche) * 1500); });
    suivant();
  }

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------- tir à la corde : marteler Espace / clic pendant 10 s ----------
  function corde(c) {
    let n = 0;
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    zone.append(el("div", "mj-msg", "Martèle Espace ou clique !"));
    const compteur = el("div", "mj-chrono", "0"); const b = el("button", "btn mj-gros", "TIRE !"); zone.append(compteur, b);
    const coup = ev => { if (ev && ev.type === "keydown") { if (ev.key !== " ") return; ev.preventDefault(); if (ev.repeat) return; } n++; compteur.textContent = n; c.info.textContent = n + " coups"; c.bip && c.bip([[300 + (n % 10) * 40, 0.03]], "square", 0.04); };
    c.ecoute(document, "keydown", coup);
    b.onmousedown = coup; b.onkeydown = ev => ev.preventDefault();
    c.minuteur(() => { if (c.vivant()) c.terminer(n); });
  }

  // ---------- premier clic : 5 cibles ----------
  function cible(c) {
    const r = c.rng, N = 5;
    const pos = Array.from({ length: N }, () => [0.08 + r() * 0.84, 0.1 + r() * 0.8]);
    const delais = Array.from({ length: N }, () => 800 + r() * 2200);
    const zone = el("div", "mj-zone"); c.scene.append(zone);
    const msg = el("div", "mj-msg", ""); zone.append(msg);
    let n = 0, total = 0, t0 = null, attente = null, bloque = false, cibleEl = null;
    const fin = (ms, texte) => { bloque = true; clearTimeout(attente); if (cibleEl) cibleEl.remove(); cibleEl = null; total += ms; n++; t0 = null; msg.textContent = texte; setTimeout(suivant, 900); };
    const suivant = () => {
      if (!c.vivant()) return;
      if (n >= N) return c.terminer(total);
      bloque = false; msg.textContent = `Cible ${n + 1} / ${N} — attends…`; c.info.textContent = "Total : " + s2(total) + " s";
      attente = setTimeout(() => {
        if (!c.vivant()) return;
        cibleEl = el("button", "mj-cible"); cibleEl.style.left = pos[n][0] * 100 + "%"; cibleEl.style.top = pos[n][1] * 100 + "%";
        cibleEl.onmousedown = ev => { ev.stopPropagation(); if (bloque) return; const ms = Math.round(performance.now() - t0); c.bip && c.bip([[700, 0.06]], "square", 0.08); fin(ms, ms + " ms"); };
        zone.append(cibleEl); msg.textContent = ""; t0 = performance.now();
        attente = setTimeout(() => { if (!bloque) fin(2000, "Trop lent !"); }, 2000);
      }, delais[n]);
    };
    c.ecoute(zone, "mousedown", () => { if (!bloque && t0 === null) { c.bip && c.bip([[150, 0.25]], "sawtooth", 0.1); fin(1000, "Trop tôt ! +1 s"); } });
    c.minuteur(() => { if (c.vivant()) c.terminer(total + (N - n) * 2000); });
    suivant();
  }

  // ---------- cibles en chaîne : 15 cibles ----------
  function chaine(c) {
    const r = c.rng, N = 15;
    const pos = Array.from({ length: N }, () => [0.06 + r() * 0.88, 0.08 + r() * 0.84]);
    const zone = el("div", "mj-zone"); c.scene.append(zone);
    let n = 0; const t0 = performance.now();
    const montre = () => {
      zone.replaceChildren();
      const b = el("button", "mj-cible petite"); b.style.left = pos[n][0] * 100 + "%"; b.style.top = pos[n][1] * 100 + "%";
      b.onmousedown = ev => { ev.stopPropagation(); n++; c.bip && c.bip([[500 + n * 40, 0.04]], "square", 0.06); if (n >= N) c.terminer(performance.now() - t0); else { c.info.textContent = `${n} / ${N}`; montre(); } };
      zone.append(b);
    };
    c.info.textContent = `0 / ${N}`; montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + (N - n) * 2000); });
  }

  // ---------- pile à l'heure : 3 essais ----------
  function pile(c) {
    const r = c.rng, cibles = [2, 3, 4, 5].sort(() => r() - 0.5).slice(0, 3);
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    let i = 0, ecart = 0, depart = null, raf = null;
    const cadre = () => {
      zone.replaceChildren();
      const T = cibles[i] * 1000;
      zone.append(el("div", "mj-msg", `Essai ${i + 1} / 3`), el("div", "mj-mot", "Pile à " + cibles[i] + ",00 s"));
      const chrono = el("div", "mj-chrono", "0,00"); const b = el("button", "btn mj-gros", "Départ");
      const res = el("div", "mj-msg", ""); zone.append(chrono, b, res);
      c.info.textContent = "Écart total : " + s2(ecart) + " s";
      const fin = () => {
        cancelAnimationFrame(raf); const reel = Math.round(performance.now() - depart), e = Math.abs(reel - T);
        ecart += e; depart = null; chrono.textContent = s2(reel); res.textContent = `Écart : ${e} ms`; b.remove(); i++;
        c.bip && c.bip([[e < 100 ? 880 : 300, 0.15]], "triangle", 0.1);
        setTimeout(() => { if (c.vivant()) i >= 3 ? c.terminer(ecart) : cadre(); }, 1500);
      };
      b.onclick = () => {
        if (depart === null) {
          depart = performance.now(); b.textContent = "STOP"; b.classList.add("stop");
          const boucle = () => { const t = performance.now() - depart; chrono.textContent = t < T * 0.4 ? s2(t) : "?,??"; if (t > T * 2) fin(); else raf = requestAnimationFrame(boucle); };
          boucle();
        } else fin();
      };
    };
    c.minuteur(() => { if (c.vivant()) c.terminer(ecart + (3 - i) * 3000); });
    cadre();
  }

  // ---------- mot-couleur : 10 mots ----------
  function couleur(c) {
    const r = c.rng, N = 10;
    const COUL = [["ROUGE", "#ef4444"], ["BLEU", "#3b82f6"], ["VERT", "#22c55e"], ["JAUNE", "#facc15"]];
    const tour = Array.from({ length: N }, () => { const m = Math.floor(r() * 4); let e; do e = Math.floor(r() * 4); while (e === m); return [m, e]; });
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    let n = 0, erreurs = 0; const t0 = performance.now();
    const montre = () => {
      zone.replaceChildren(); const [m, e] = tour[n];
      const mot = el("div", "mj-mot", COUL[m][0]); mot.style.color = COUL[e][1];
      const rang = el("div", "mj-boutons");
      COUL.forEach(([nom], k) => { const b = el("button", "btn mj-gros", nom); b.onclick = () => {
        if (k === e) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 1500); montre(); }
        else { erreurs++; c.bip && c.bip([[150, 0.15]], "sawtooth", 0.08); b.classList.add("faux"); c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; } }; rang.append(b); });
      zone.append(el("div", "mj-msg", "Clique la COULEUR d'écriture"), mot, rang);
      c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`;
    };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 1500 + (N - n) * 2500); });
  }

  // ---------- taupes : tape sur les taupes qui sortent (30 s) ----------
  function taupes(c) {
    const r = c.rng; let n = 0, actuel = -1, tm = null;
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const grille = el("div", "mj-taupes"); const trous = [];
    for (let i = 0; i < 9; i++) { const t = el("button", "mj-trou", ""); t.onmousedown = () => { if (i === actuel) { n++; c.info.textContent = n + " taupes"; c.bip && c.bip([[700 + (n % 5) * 60, 0.05]], "triangle", 0.07); actuel = -1; t.classList.remove("haut"); t.classList.add("touche"); setTimeout(() => t.classList.remove("touche"), 150); } else { c.bip && c.bip([[160, 0.08]], "sawtooth", 0.05); } }; trous.push(t); grille.append(t); }
    zone.append(el("div", "mj-msg", "Tape les taupes 🐹 avant qu'elles rentrent !"), grille);
    c.info.textContent = "0 taupe";
    const suivant = () => {
      if (!c.vivant()) return;
      if (actuel >= 0) trous[actuel].classList.remove("haut");
      let k; do k = Math.floor(r() * 9); while (k === actuel);
      actuel = k; trous[k].classList.add("haut"); trous[k].textContent = "🐹";
      const progression = Math.min(1, (Date.now() - c.t0) / c.duree);
      tm = setTimeout(() => { if (actuel >= 0) { trous[actuel].classList.remove("haut"); actuel = -1; } tm = setTimeout(suivant, 120 + r() * 250); }, 950 - progression * 420);
    };
    c.ecoute(document, "taupes-stop", () => {});
    suivant();
    const nettoie = setInterval(() => { if (!c.vivant()) { clearTimeout(tm); clearInterval(nettoie); } }, 200);
    c.minuteur(() => { clearTimeout(tm); if (c.vivant()) c.terminer(n); });
  }

  // ---------- Simon : répète la suite de couleurs ----------
  function simon(c) {
    const r = c.rng, suite = Array.from({ length: 60 }, () => Math.floor(r() * 4));
    const COUL = ["#ef4444", "#3b82f6", "#22c55e", "#facc15"], NOTES = [262, 330, 392, 523];
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const msg = el("div", "mj-msg", "Regarde…"); const grille = el("div", "mj-simon"); const bs = [];
    COUL.forEach((col, k) => { const b = el("button", "mj-case-simon", ""); b.style.background = col; b.dataset.k = k; bs.push(b); grille.append(b); });
    zone.append(msg, grille);
    let niveau = 1, pos = 0, attends = false, fini = false;
    const flash = k => { bs[k].classList.add("allume"); c.bip && c.bip([[NOTES[k], 0.25]], "sine", 0.1); setTimeout(() => bs[k].classList.remove("allume"), 280); };
    const montrer = async () => {
      attends = false; pos = 0; msg.textContent = "Regarde…"; c.info.textContent = "niveau " + (niveau - 1);
      await new Promise(ok => setTimeout(ok, 600));
      for (let i = 0; i < niveau; i++) { if (!c.vivant()) return; flash(suite[i]); await new Promise(ok => setTimeout(ok, 520)); }
      if (!c.vivant()) return; attends = true; msg.textContent = "À toi !";
    };
    bs.forEach((b, k) => b.onmousedown = () => {
      if (!attends || fini) return; flash(k);
      if (k !== suite[pos]) { fini = true; msg.textContent = "Raté !"; c.bip && c.bip([[140, 0.4]], "sawtooth", 0.1); return setTimeout(() => c.vivant() && c.terminer(niveau - 1), 700); }
      pos++;
      if (pos >= niveau) { niveau++; if (niveau > 40) return c.terminer(40); setTimeout(montrer, 400); }
    });
    montrer();
    c.minuteur(() => { if (c.vivant()) c.terminer(Math.max(0, niveau - 1)); });
  }

  // ---------- calcul éclair : 8 opérations ----------
  function calcul(c) {
    const r = c.rng, N = 8, ops = [];
    for (let i = 0; i < N; i++) {
      const t = Math.floor(r() * 3), a = 3 + Math.floor(r() * 17 + i), b = 2 + Math.floor(r() * 12);
      if (t === 0) ops.push([`${a} + ${b + 10}`, a + b + 10]);
      else if (t === 1) ops.push([`${a + b + 12} − ${b + 4}`, a + b + 12 - (b + 4)]);
      else ops.push([`${2 + Math.floor(r() * 8)} × ${3 + Math.floor(r() * 8)}`, 0]);
    }
    ops.forEach(o => { if (o[0].includes("×")) { const [x, y] = o[0].split(" × ").map(Number); o[1] = x * y; } });
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const q = el("div", "mj-mot", ""); const champ = document.createElement("input"); champ.className = "mj-calc"; champ.autocomplete = "off"; champ.inputMode = "numeric"; champ.placeholder = "?";
    zone.append(el("div", "mj-msg", "Calcule et appuie sur Entrée (erreur = +2 s)"), q, champ);
    let n = 0, erreurs = 0; const t0 = performance.now();
    const montre = () => { q.textContent = ops[n][0] + " = ?"; champ.value = ""; champ.focus(); c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    champ.onkeydown = ev => {
      if (ev.key !== "Enter") return; ev.preventDefault();
      if (Number(champ.value.trim()) === ops[n][1]) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 2000); montre(); }
      else { erreurs++; c.bip && c.bip([[150, 0.15]], "sawtooth", 0.08); champ.value = ""; champ.classList.add("faux"); setTimeout(() => champ.classList.remove("faux"), 300); c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; }
    };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 2000 + (N - n) * 8000); });
  }

  // ---------- arène en feu : survie style plateforme (barre de feu qui tourne + fusées) ----------
  function arene(c) {
    const L = 900, H = 520, r = c.rng, SOL = 440;
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; c.scene.append(cv);
    const g = cv.getContext("2d");
    const plateformes = [[150, SOL, 600, 20], [210, 330, 130, 14], [560, 330, 130, 14]];
    const P = { x: 250, y: SOL - 32, w: 22, h: 32, vx: 0, vy: 0, sol: false, coyote: 0 };
    const fusees = []; let t = 2.5;
    while (t < c.duree / 1000 + 2) { fusees.push({ t, cote: r() < 0.5 ? 0 : 1, y: 250 + r() * 190, v: 330 + t * 6 }); t += Math.max(0.55, 2.2 - t * 0.045) * (0.7 + r() * 0.6); }
    let fi = 0; const vol = []; const alertes = [];
    const touches = {};
    const cle = ev => ({ ArrowLeft: "g", q: "g", a: "g", ArrowRight: "d", d: "d", ArrowUp: "s", z: "s", w: "s", " ": "s" })[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key];
    c.ecoute(document, "keydown", ev => { const k = cle(ev); if (k) { touches[k] = true; ev.preventDefault(); } });
    c.ecoute(document, "keyup", ev => { const k = cle(ev); if (k) touches[k] = false; });
    let prec = performance.now(), temps = 0, fini = false;
    const boules = tt => { const th = tt * (1.5 + tt * 0.035), res = []; for (let d = 25; d <= 200; d += 25) res.push([450 + Math.cos(th) * d, SOL - 30 + Math.sin(th) * d, 10]); return res; };
    const dessiner = () => {
      g.fillStyle = "#1a1033"; g.fillRect(0, 0, L, H);
      g.fillStyle = "#2d1b55"; g.fillRect(0, SOL + 60, L, H);
      for (const [x, y, w, h] of plateformes) { g.fillStyle = "#b45309"; g.fillRect(x, y, w, h); g.fillStyle = "#22c55e"; g.fillRect(x, y, w, 5); }
      for (const [x, y, rr] of boules(temps)) { g.fillStyle = "#f97316"; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = "#fde047"; g.beginPath(); g.arc(x, y, rr * 0.5, 0, 7); g.fill(); }
      g.fillStyle = "#475569"; g.beginPath(); g.arc(450, SOL - 30, 9, 0, 7); g.fill();
      for (const a of alertes) { g.fillStyle = "#ef4444"; g.font = "bold 26px sans-serif"; g.textAlign = a.cote ? "right" : "left"; g.fillText("⚠", a.cote ? L - 14 : 14, a.y + 8); }
      for (const f of vol) { g.fillStyle = "#e5e7eb"; g.fillRect(f.x - 20, f.y - 8, 40, 16); g.fillStyle = "#ef4444"; g.fillRect(f.cote ? f.x - 20 : f.x + 10, f.y - 8, 10, 16); }
      g.fillStyle = fini ? "#ff5a4f" : "#ef4444"; g.fillRect(P.x - P.w / 2, P.y, P.w, P.h * 0.45);
      g.fillStyle = "#3b82f6"; g.fillRect(P.x - P.w / 2, P.y + P.h * 0.45, P.w, P.h * 0.55);
      g.fillStyle = "#fcd9b6"; g.fillRect(P.x - 6, P.y + 6, 12, 8);
    };
    const mort = () => { fini = true; dessiner(); c.bip && c.bip([[200, 0.2], [120, 0.35]], "sawtooth", 0.1); setTimeout(() => c.terminer(Math.min(c.duree, temps * 1000)), 700); };
    const boucle = now => {
      if (!c.vivant() || fini) return;
      const dt = Math.min(0.05, (now - prec) / 1000); prec = now; temps = (Date.now() - c.t0) / 1000;
      P.vx = ((touches.d ? 1 : 0) - (touches.g ? 1 : 0)) * 260;
      P.coyote = P.sol ? 0.1 : P.coyote - dt;
      if (touches.s && P.coyote > 0) { P.vy = -560; P.coyote = 0; P.sol = false; c.bip && c.bip([[520, 0.06]], "square", 0.04); }
      P.vy += 1500 * dt; const yPrec = P.y + P.h;
      P.x += P.vx * dt; P.y += P.vy * dt; P.sol = false;
      for (const [x, y, w] of plateformes) if (P.vy >= 0 && yPrec <= y + 6 && P.y + P.h >= y && P.x + P.w / 2 > x && P.x - P.w / 2 < x + w) { P.y = y - P.h; P.vy = 0; P.sol = true; }
      P.x = Math.max(11, Math.min(L - 11, P.x));
      while (fi < fusees.length && fusees[fi].t - 1 <= temps) { const f = fusees[fi++]; alertes.push({ ...f, fin: f.t }); }
      for (let k = alertes.length - 1; k >= 0; k--) if (alertes[k].fin <= temps) { const f = alertes.splice(k, 1)[0]; vol.push({ x: f.cote ? L + 20 : -20, y: f.y, v: f.v, cote: f.cote }); c.bip && c.bip([[240, 0.15]], "sawtooth", 0.05); }
      for (const f of vol) f.x += (f.cote ? -f.v : f.v) * dt;
      for (let k = vol.length - 1; k >= 0; k--) if (vol[k].x < -60 || vol[k].x > L + 60) vol.splice(k, 1);
      c.info.textContent = "Survie : " + temps.toFixed(1).replace(".", ",") + " s";
      const touche = boules(temps).some(([x, y, rr]) => x > P.x - P.w / 2 - rr && x < P.x + P.w / 2 + rr && y > P.y - rr && y < P.y + P.h + rr && Math.hypot(Math.max(Math.abs(x - P.x) - P.w / 2, 0), Math.max(Math.abs(y - (P.y + P.h / 2)) - P.h / 2, 0)) < rr * 0.85)
        || vol.some(f => Math.abs(f.x - P.x) < 20 + P.w / 2 - 3 && Math.abs(f.y - (P.y + P.h / 2)) < 8 + P.h / 2 - 3);
      if (touche || P.y > H + 20) return mort();
      dessiner();
      if (temps * 1000 >= c.duree) { fini = true; c.terminer(c.duree); return; }
      c.raf(boucle);
    };
    c.raf(boucle);
  }

  return { demarrer, arreter, libelle };
})();
