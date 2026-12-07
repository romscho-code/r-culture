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
  const libelle = (jeu, v) => jeu === "corde" ? `${v} coups` : jeu === "ballon" ? `${v} pt${v > 1 ? "s" : ""}` : jeu === "saute" ? `${v} saut${v > 1 ? "s" : ""}` : jeu === "pieces" ? `${v} pt${v > 1 ? "s" : ""}` : jeu === "sprint" ? `${s2(v)} s` : jeu === "taupes" ? `${v} taupe${v > 1 ? "s" : ""}` : jeu === "simon" ? `niveau ${v}` : ["calcul", "paires", "suite", "intrus", "anagramme", "ordre", "comparer", "compte", "code", "labyrinthe"].includes(jeu) ? `${s2(v)} s` : jeu === "pile" ? `écart total ${s2(v)} s` : ["cible", "chaine", "couleur"].includes(jeu) ? `${s2(v)} s` : jeu === "frappe" ? `${v} mot${v > 1 ? "s" : ""}` : jeu === "asteroides" ? `${(v / 1000).toFixed(1).replace(".", ",")} s de survie` : `${(v / 1000).toFixed(2).replace(".", ",")} s au total`;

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

    const jeux = { corde, frappe, asteroides, duel, cible, chaine, pile, couleur, taupes, simon, calcul, paires, suite, intrus, anagramme, ordre, comparer, compte, code, labyrinthe, ballon, saute, pieces, sprint };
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

  // ---------- paires (memory) : 6 paires, erreur = +1 s ----------
  function paires(c) {
    const r = c.rng, EM = ["🐶", "🍕", "🚀", "🎸", "🌵", "🍩", "⚽", "🐙", "🎲", "🍀", "🦊", "🍒", "🔔", "🌙"];
    const choix = EM.map(e => [r(), e]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
    const cartes = choix.concat(choix).map(e => [r(), e]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const zone = el("div", "mj-paires"); c.scene.append(zone);
    let ouvertes = [], trouvees = 0, erreurs = 0, bloque = false; const t0 = performance.now();
    const info = () => { c.info.textContent = `${trouvees} / 6 paires · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    const boutons = cartes.map((e, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "mj-carte"; b.textContent = "?";
      b.onclick = () => {
        if (bloque || b.classList.contains("ouverte") || !c.vivant()) return;
        b.classList.add("ouverte"); b.textContent = e; ouvertes.push(i); c.bip && c.bip([[500, 0.03]], "triangle", 0.04);
        if (ouvertes.length < 2) return;
        const [x, y] = ouvertes; ouvertes = [];
        if (cartes[x] === cartes[y]) {
          boutons[x].classList.add("trouvee"); boutons[y].classList.add("trouvee"); trouvees++; c.bip && c.bip([[760, 0.06]], "triangle", 0.06); info();
          if (trouvees >= 6) c.terminer(performance.now() - t0 + erreurs * 1000);
        } else {
          erreurs++; bloque = true; info(); c.bip && c.bip([[160, 0.12]], "sawtooth", 0.06);
          setTimeout(() => { for (const k of [x, y]) { boutons[k].classList.remove("ouverte"); boutons[k].textContent = "?"; } bloque = false; }, 650);
        }
      };
      zone.append(b); return b;
    });
    info();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 1000 + (6 - trouvees) * 8000); });
  }


  // ======================================================================
  // Casse-têtes : tous se jouent contre la montre (le plus rapide gagne), chaque erreur ajoute des secondes.
  // ======================================================================
  const alea = (r, n) => Math.floor(r() * n);
  const melangeR = (r, l) => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  function champNombre(zone, c, onValide, consigne) {
    const q = el("div", "mj-mot mj-moyen", ""); const champ = document.createElement("input"); champ.className = "mj-calc"; champ.autocomplete = "off"; champ.inputMode = "numeric"; champ.placeholder = "?";
    zone.append(el("div", "mj-msg", consigne), q, champ);
    champ.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); if (c.vivant() && champ.value.trim() !== "") onValide(champ.value.trim()); } };
    return { q, champ, faux() { c.bip && c.bip([[150, 0.15]], "sawtooth", 0.08); champ.value = ""; champ.classList.add("faux"); setTimeout(() => champ.classList.remove("faux"), 300); } };
  }

  // ---------- suite logique : trouve le nombre suivant ----------
  function suite(c) {
    const r = c.rng, N = 6, S = [];
    const fabs = [
      () => { const a = 2 + alea(r, 9), d = 2 + alea(r, 7); return Array.from({ length: 5 }, (_, i) => a + d * i); },                       // +d
      () => { const a = 1 + alea(r, 4), k = 2 + alea(r, 2); return Array.from({ length: 5 }, (_, i) => a * k ** i); },                     // ×k
      () => { const a = 1 + alea(r, 4); return Array.from({ length: 5 }, (_, i) => (a + i) ** 2); },                                       // carrés
      () => { let x = 1 + alea(r, 3), y = 1 + alea(r, 4); const l = [x, y]; while (l.length < 5) l.push(l[l.length - 1] + l[l.length - 2]); return l; },   // Fibonacci
      () => { const a = 20 + alea(r, 40), d1 = 2 + alea(r, 4), d2 = 3 + alea(r, 5); const l = [a]; for (let i = 0; i < 4; i++) l.push(l[i] + (i % 2 ? -d2 : d1 * 2)); return l; },   // +x −y en alternance
      () => { const a = 1 + alea(r, 5), d = 1 + alea(r, 3); const l = [a]; for (let i = 0; i < 4; i++) l.push(l[i] + d + i); return l; }                     // écart qui grandit
    ];
    const ordre = melangeR(r, [0, 1, 2, 3, 4, 5]);
    for (let i = 0; i < N; i++) { const l = fabs[ordre[i]](); S.push([l.slice(0, 4).join(" , ") + " , ?", l[4]]); }
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    let n = 0, erreurs = 0; const t0 = performance.now();
    const ch = champNombre(zone, c, v => {
      if (Number(v) === S[n][1]) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 3000); montre(); }
      else { erreurs++; ch.faux(); info(); }
    }, "Quel est le nombre suivant ? (erreur = +3 s)");
    const info = () => { c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    const montre = () => { ch.q.textContent = S[n][0]; ch.champ.value = ""; ch.champ.focus(); info(); };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 3000 + (N - n) * 12000); });
  }

  // ---------- trouve l'intrus : une case est différente ----------
  function intrus(c) {
    const r = c.rng, N = 8, PAIRES = [["🙂", "🙃"], ["🍎", "🍅"], ["😀", "😃"], ["🐶", "🐕"], ["⭐", "🌟"], ["🔵", "🟣"], ["🌕", "🌝"], ["🍊", "🏀"], ["😠", "😡"], ["🟥", "🟧"], ["🐱", "🐈"], ["💚", "💙"]];
    const jeux = melangeR(r, PAIRES).slice(0, N).map(p => ({ p: r() < 0.5 ? p : [p[1], p[0]], taille: 4 + Math.min(4, Math.floor(r() * 3) + 1), pos: 0 }));
    jeux.forEach(j => { j.pos = alea(r, j.taille * j.taille); });
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const msg = el("div", "mj-msg", "Clique la case différente des autres (erreur = +1,5 s)"); const grille = el("div", "mj-intrus"); zone.append(msg, grille);
    let n = 0, erreurs = 0; const t0 = performance.now();
    const montre = () => {
      const j = jeux[n]; grille.style.gridTemplateColumns = `repeat(${j.taille}, 1fr)`; grille.replaceChildren();
      for (let i = 0; i < j.taille * j.taille; i++) {
        const b = document.createElement("button"); b.type = "button"; b.className = "mj-case-i"; b.textContent = i === j.pos ? j.p[1] : j.p[0];
        b.onclick = () => {
          if (!c.vivant()) return;
          if (i === j.pos) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 1500); montre(); }
          else { erreurs++; b.classList.add("faux"); c.bip && c.bip([[150, 0.12]], "sawtooth", 0.08); info(); }
        };
        grille.append(b);
      }
      info();
    };
    const info = () => { c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 1500 + (N - n) * 8000); });
  }

  // ---------- mots mélangés ----------
  const MOTS_ANA = "maison jardin soleil voiture chemin fenêtre lumière montagne rivière orange banane fromage chocolat bateau avion train école cahier crayon table chaise lampe miroir tapis porte escalier cuisine salon chambre garage village océan plage sable vague nuage orage neige forêt arbre feuille fleur pomme poire raisin citron tomate carotte salade gâteau bonbon cheval lapin poisson oiseau tortue girafe lion tigre singe".split(" ");
  const nu = t => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function anagramme(c) {
    const r = c.rng, N = 5, mots = melangeR(r, MOTS_ANA).filter(m => m.length >= 5 && m.length <= 8).slice(0, N);
    const brouille = m => { const l = nu(m).split(""); let b; for (let k = 0; k < 20; k++) { b = melangeR(r, l).join(""); if (b !== nu(m)) break; } return b.toUpperCase().split("").join(" "); };
    const melanges = mots.map(brouille);
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const q = el("div", "mj-mot mj-moyen", ""); const champ = document.createElement("input"); champ.className = "mj-calc"; champ.style.width = "300px"; champ.autocomplete = "off"; champ.placeholder = "le mot";
    const passer = document.createElement("button"); passer.type = "button"; passer.className = "btn secondaire"; passer.textContent = "Passer (+10 s)";
    zone.append(el("div", "mj-msg", "Remets les lettres dans l'ordre : trouve le mot ! (erreur = +3 s)"), q, champ, passer);
    let n = 0, pen = 0; const t0 = performance.now();
    const info = () => { c.info.textContent = `${n} / ${N} mots`; };
    const montre = () => { q.textContent = melanges[n]; champ.value = ""; champ.focus(); info(); };
    const suivant = () => { n++; if (n >= N) return c.terminer(performance.now() - t0 + pen); montre(); };
    champ.onkeydown = ev => {
      if (ev.key !== "Enter") return; ev.preventDefault(); if (!c.vivant()) return;
      if (nu(champ.value.trim()) === nu(mots[n])) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); suivant(); }
      else { pen += 3000; c.bip && c.bip([[150, 0.15]], "sawtooth", 0.08); champ.value = ""; champ.classList.add("faux"); setTimeout(() => champ.classList.remove("faux"), 300); }
    };
    passer.onclick = () => { if (!c.vivant()) return; pen += 10000; suivant(); };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + pen + (N - n) * 15000); });
  }

  // ---------- ordre croissant (table de Schulte) ----------
  function ordre(c) {
    const r = c.rng, nums = melangeR(r, Array.from({ length: 16 }, (_, i) => i + 1));
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const grille = el("div", "mj-schulte"); zone.append(el("div", "mj-msg", "Clique les nombres dans l'ordre : 1, 2, 3… (erreur = +0,5 s)"), grille);
    let suiv = 1, erreurs = 0; const t0 = performance.now();
    const info = () => { c.info.textContent = `prochain : ${Math.min(suiv, 16)} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    for (const v of nums) {
      const b = document.createElement("button"); b.type = "button"; b.className = "mj-case-n"; b.textContent = v;
      b.onclick = () => {
        if (!c.vivant() || b.classList.contains("trouvee")) return;
        if (v === suiv) { b.classList.add("trouvee"); c.bip && c.bip([[500 + v * 25, 0.04]], "triangle", 0.05); suiv++; info(); if (suiv > 16) c.terminer(performance.now() - t0 + erreurs * 500); }
        else { erreurs++; b.classList.add("faux"); setTimeout(() => b.classList.remove("faux"), 250); c.bip && c.bip([[150, 0.1]], "sawtooth", 0.07); info(); }
      };
      grille.append(b);
    }
    info();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 500 + (17 - suiv) * 4000); });
  }

  // ---------- le plus grand résultat ----------
  function comparer(c) {
    const r = c.rng, N = 10, paires = [];
    const expr = () => { const t = alea(r, 3), a = 3 + alea(r, 12), b = 2 + alea(r, 9);
      return t === 0 ? [`${a} × ${b}`, a * b] : t === 1 ? [`${a * b} − ${a + b}`, a * b - a - b] : [`${a} + ${b} × ${2 + alea(r, 5)}`, null]; };
    for (let i = 0; i < N; i++) {
      let A, B, g = 0;
      do { A = expr(); B = expr(); for (const E of [A, B]) if (E[1] === null) { const [, a, b, k] = /^(\d+) \+ (\d+) × (\d+)$/.exec(E[0]).map(Number); E[1] = a + b * k; } g++; } while ((A[1] === B[1] || Math.abs(A[1] - B[1]) > 25) && g < 50);
      paires.push([A, B]);
    }
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const boites = el("div", "mj-compare"); zone.append(el("div", "mj-msg", "Clique le calcul qui donne le PLUS GRAND résultat (erreur = +2 s)"), boites);
    let n = 0, erreurs = 0; const t0 = performance.now();
    const info = () => { c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    const montre = () => {
      boites.replaceChildren();
      paires[n].forEach((E, k) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "mj-grosbtn"; b.textContent = E[0];
        b.onclick = () => {
          if (!c.vivant()) return;
          if (E[1] >= paires[n][1 - k][1]) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 2000); montre(); }
          else { erreurs++; b.classList.add("faux"); c.bip && c.bip([[150, 0.12]], "sawtooth", 0.08); info(); }
        };
        boites.append(b);
      }); info();
    };
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 2000 + (N - n) * 6000); });
  }

  // ---------- compte vite : des symboles s'affichent 2,5 s, combien de ... ? ----------
  function compte(c) {
    const r = c.rng, N = 6, EM = ["🍎", "⭐", "🐟", "🔔", "🎈", "🍀", "🚗", "🌙"];
    const manches = Array.from({ length: N }, (_, i) => {
      const [cible, a, b] = melangeR(r, EM); const nb = 3 + alea(r, 5 + Math.min(i, 3)), total = 14 + i * 2;
      const items = melangeR(r, Array.from({ length: total }, (_, k) => k < nb ? cible : k % 2 ? a : b));
      return { cible, nb, items, pos: items.map(() => [6 + r() * 84, 6 + r() * 78]) };
    });
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const msg = el("div", "mj-msg", ""), aire = el("div", "mj-compte"), rep = el("div", "mj-compare");
    zone.append(msg, aire, rep);
    let n = 0, erreurs = 0, phase = "vue"; const t0 = performance.now();
    const info = () => { c.info.textContent = `${n} / ${N} · ${erreurs} erreur${erreurs > 1 ? "s" : ""}`; };
    function montre() {
      const m = manches[n]; phase = "vue"; rep.replaceChildren(); aire.replaceChildren(); aire.style.visibility = "visible";
      msg.textContent = `Retiens bien : combien de ${m.cible} ?`;
      m.items.forEach((e, k) => { const s = el("span", "mj-sym", e); s.style.left = m.pos[k][0] + "%"; s.style.top = m.pos[k][1] + "%"; aire.append(s); });
      info();
      setTimeout(() => {
        if (!c.vivant() || n >= N || manches[n] !== m) return;
        phase = "rep"; aire.style.visibility = "hidden"; msg.textContent = `Combien de ${m.cible} y avait-il ?`;
        const choix = melangeR(r, [m.nb - 2, m.nb - 1, m.nb, m.nb + 1, m.nb + 2].filter(x => x > 0)).slice(0, 4); if (!choix.includes(m.nb)) choix[0] = m.nb;
        for (const v of melangeR(r, choix)) {
          const b = document.createElement("button"); b.type = "button"; b.className = "mj-grosbtn"; b.textContent = v;
          b.onclick = () => {
            if (!c.vivant() || phase !== "rep") return;
            if (v === m.nb) { c.bip && c.bip([[800, 0.05]], "triangle", 0.06); n++; if (n >= N) return c.terminer(performance.now() - t0 + erreurs * 3000); montre(); }
            else { erreurs++; b.disabled = true; b.classList.add("faux"); c.bip && c.bip([[150, 0.12]], "sawtooth", 0.08); info(); }
          };
          rep.append(b);
        }
      }, 2500);
    }
    montre();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + erreurs * 3000 + (N - n) * 8000); });
  }

  // ---------- code secret (mastermind) : 3 chiffres différents de 1 à 6 ----------
  function code(c) {
    const r = c.rng, secret = melangeR(r, [1, 2, 3, 4, 5, 6]).slice(0, 3), MAX = 9;
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const champ = document.createElement("input"); champ.className = "mj-calc"; champ.style.width = "180px"; champ.autocomplete = "off"; champ.inputMode = "numeric"; champ.maxLength = 3; champ.placeholder = "3 chiffres";
    const histo = el("div", "mj-code-histo", "");
    zone.append(el("div", "mj-msg", "Trouve le code : 3 chiffres DIFFÉRENTS de 1 à 6. ● = bon chiffre bien placé, ○ = bon chiffre mal placé. (chaque essai = +3 s)"), champ, histo);
    let essais = 0; const t0 = performance.now();
    const info = () => { c.info.textContent = `${essais} essai${essais > 1 ? "s" : ""} (max ${MAX})`; };
    champ.onkeydown = ev => {
      if (ev.key !== "Enter") return; ev.preventDefault(); if (!c.vivant()) return;
      const v = champ.value.replace(/\D/g, "").split("").map(Number);
      if (v.length !== 3 || new Set(v).size !== 3 || v.some(x => x < 1 || x > 6)) { champ.classList.add("faux"); setTimeout(() => champ.classList.remove("faux"), 300); return; }
      essais++; const bien = v.filter((x, i) => x === secret[i]).length, mal = v.filter((x, i) => x !== secret[i] && secret.includes(x)).length;
      histo.prepend(el("div", "mj-code-ligne", `${v.join(" ")}   →   ${"●".repeat(bien)}${"○".repeat(mal)}${bien + mal === 0 ? "—" : ""}`));
      champ.value = ""; info(); c.bip && c.bip([[bien === 3 ? 900 : 500, 0.06]], "triangle", 0.06);
      if (bien === 3) return c.terminer(performance.now() - t0 + essais * 3000);
      if (essais >= MAX) return c.terminer(performance.now() - t0 + essais * 3000 + 20000);
    };
    info(); champ.focus();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + essais * 3000 + 30000); });
  }

  // ---------- labyrinthe : même labyrinthe pour tous, de l'entrée (vert) à la sortie (drapeau), le plus vite possible ----------
  function labyrinthe(c) {
    const r = c.rng, CW = 20, CH = 13, T = 40;
    const m = Array.from({ length: CH }, () => Array(CW).fill(0));                 // bits : 1 haut, 2 droite, 4 bas, 8 gauche = passages ouverts
    const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]], vu = Array.from({ length: CH }, () => Array(CW).fill(false)), pile = [[0, 0]]; vu[0][0] = true;
    while (pile.length) {
      const [x, y] = pile[pile.length - 1], v = D.filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < CW && y + dy < CH && !vu[y + dy][x + dx]);
      if (!v.length) { pile.pop(); continue; }
      const [dx, dy, a, b] = v[Math.floor(r() * v.length)]; m[y][x] |= a; m[y + dy][x + dx] |= b; vu[y + dy][x + dx] = true; pile.push([x + dx, y + dy]);
    }
    for (let i = 0; i < 14; i++) {                                                  // quelques murs en moins : plusieurs chemins possibles
      const x = Math.floor(r() * (CW - 1)), y = Math.floor(r() * CH); if (!(m[y][x] & 2)) { m[y][x] |= 2; m[y][x + 1] |= 8; }
    }
    const cv = document.createElement("canvas"); cv.width = CW * T + 20; cv.height = CH * T + 20; cv.style.cssText = "display:block;margin:6px auto;max-width:100%;border-radius:12px;background:#0b1026";
    c.scene.append(cv); const g = cv.getContext("2d");
    let px = 0, py = 0, pas = 0; const trace = new Set(["0,0"]), t0 = performance.now(), touches = new Set(), BUT = [CW - 1, CH - 1];
    const dist = () => { const d = Array.from({ length: CH }, () => Array(CW).fill(-1)), f = [[BUT[0], BUT[1]]]; d[BUT[1]][BUT[0]] = 0;
      for (let i = 0; i < f.length; i++) { const [x, y] = f[i]; for (const [dx, dy, a] of D) if ((m[y][x] & a) && d[y + dy][x + dx] < 0) { d[y + dy][x + dx] = d[y][x] + 1; f.push([x + dx, y + dy]); } }
      return d[py][px]; };
    function dessiner() {
      g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(10, 10);
      for (const k of trace) { const [x, y] = k.split(",").map(Number); g.fillStyle = "rgba(96,165,250,.18)"; g.fillRect(x * T + 4, y * T + 4, T - 8, T - 8); }
      g.fillStyle = "#16a34a55"; g.fillRect(4, 4, T - 8, T - 8);
      g.font = (T - 12) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🏁", BUT[0] * T + T / 2, BUT[1] * T + T / 2 + 2);
      g.strokeStyle = "#93c5fd"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        if (!(m[y][x] & 1)) { g.moveTo(x * T, y * T); g.lineTo((x + 1) * T, y * T); }
        if (!(m[y][x] & 8)) { g.moveTo(x * T, y * T); g.lineTo(x * T, (y + 1) * T); }
        if (y === CH - 1) { g.moveTo(x * T, (y + 1) * T); g.lineTo((x + 1) * T, (y + 1) * T); }
        if (x === CW - 1) { g.moveTo((x + 1) * T, y * T); g.lineTo((x + 1) * T, (y + 1) * T); }
      }
      g.stroke();
      g.fillStyle = "#facc15"; g.beginPath(); g.arc(px * T + T / 2, py * T + T / 2, T * 0.3, 0, 7); g.fill();
      g.fillStyle = "#111"; g.beginPath(); g.arc(px * T + T / 2 - 5, py * T + T / 2 - 3, 2.5, 0, 7); g.arc(px * T + T / 2 + 5, py * T + T / 2 - 3, 2.5, 0, 7); g.fill();
      g.restore();
    }
    function aller(i) {
      const [dx, dy, a] = D[i]; if (!(m[py][px] & a)) return false;
      px += dx; py += dy; pas++; trace.add(px + "," + py); c.bip && c.bip([[330 + (pas % 4) * 40, 0.025]], "triangle", 0.03);
      if (px === BUT[0] && py === BUT[1]) { dessiner(); c.terminer(performance.now() - t0); }
      return true;
    }
    const CODES = { ArrowUp: 0, KeyW: 0, KeyZ: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3, KeyQ: 3 };
    let derniereDir = -1, tPas = 0;
    c.ecoute(document, "keydown", ev => { if (ev.code in CODES) { ev.preventDefault(); const i = CODES[ev.code]; touches.delete(i); touches.add(i); derniereDir = i; tPas = 0; } });
    c.ecoute(document, "keyup", ev => { if (ev.code in CODES) { touches.delete(CODES[ev.code]); } });
    let prec = performance.now();
    const boucle = () => {
      if (!c.vivant()) return; const now = performance.now(), dt = now - prec; prec = now;
      if (touches.size) { tPas -= dt; if (tPas <= 0) { const i = touches.has(derniereDir) ? derniereDir : [...touches].pop(); if (aller(i)) tPas = 85; else tPas = 0; } }
      c.info.textContent = `Temps : ${((now - t0) / 1000).toFixed(1).replace(".", ",")} s · pas : ${pas}`;
      dessiner(); if (c.vivant()) c.raf(boucle);
    };
    c.info.textContent = "Flèches / ZQSD : va de la case verte au drapeau 🏁 le plus vite possible"; dessiner(); c.raf(boucle);
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + dist() * 1500); });
  }

  // ---------- Mario Party : gonfle le ballon (5 ballons ; Espace = pomper, Entrée = encaisser) ----------
  function ballon(c) {
    const r = c.rng, N = 6, limites = Array.from({ length: N }, () => 3 + Math.floor(r() * 10));
    let k = 0, pompes = 0, total = 0, mort = false;
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const cv = document.createElement("canvas"); cv.width = 520; cv.height = 340; cv.style.cssText = "display:block;margin:0 auto;max-width:100%;background:#0b1026;border-radius:14px"; zone.append(cv);
    const g = cv.getContext("2d"); let secousse = 0, pop = 0, dernierPop = "";
    const valeur = n => n * (n + 1) / 2;
    const info = () => { c.info.textContent = `Ballon ${Math.min(k + 1, N)}/${N} · en jeu : ${valeur(pompes)} pt · encaissé : ${total} pt`; };
    function dessiner() {
      g.clearRect(0, 0, 520, 340); g.fillStyle = "#cbd5ff"; g.font = "bold 18px sans-serif"; g.textAlign = "center";
      g.fillText("ESPACE = pomper (+1, +2, +3… points)    ENTRÉE = encaisser    Attention : il peut éclater !", 260, 28);
      const rayon = 34 + pompes * 9 + (secousse ? Math.sin(Date.now() / 25) * 3 : 0), cx = 260 + (secousse ? Math.sin(Date.now() / 30) * 3 : 0), cy = 190;
      if (pop > Date.now()) { g.font = "64px sans-serif"; g.fillText("💥", 260, 210); g.font = "bold 22px sans-serif"; g.fillStyle = "#f87171"; g.fillText("Pouf ! points perdus", 260, 280); }
      else if (k < N) {
        g.fillStyle = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"][k % 6]; g.beginPath(); g.ellipse(cx, cy, rayon * 0.85, rayon, 0, 0, 7); g.fill();
        g.fillStyle = "#ffffff55"; g.beginPath(); g.ellipse(cx - rayon * 0.3, cy - rayon * 0.35, rayon * 0.18, rayon * 0.28, 0.5, 0, 7); g.fill();
        g.strokeStyle = "#e2e8f0"; g.beginPath(); g.moveTo(cx, cy + rayon); g.lineTo(cx, 330); g.stroke();
        g.fillStyle = "#fff"; g.font = "bold 26px sans-serif"; g.fillText(valeur(pompes) + " pt", cx, cy + 8);
      } else { g.font = "bold 30px sans-serif"; g.fillStyle = "#4ade80"; g.fillText(`Terminé : ${total} points`, 260, 190); }
      if (dernierPop) { g.font = "16px sans-serif"; g.fillStyle = "#94a3b8"; g.fillText(dernierPop, 260, 318); }
    }
    function suivant() { k++; pompes = 0; if (k >= N) { c.terminer(total); } info(); }
    function pomper() {
      if (!c.vivant() || k >= N || pop > Date.now()) return;
      pompes++; secousse = pompes > limites[k] - 3; c.bip && c.bip([[300 + pompes * 40, 0.05]], "triangle", 0.05);
      if (pompes > limites[k]) { pop = Date.now() + 900; dernierPop = `ballon ${k + 1} éclaté (il tenait ${limites[k]} pompes)`; c.bip && c.bip([[120, 0.25]], "sawtooth", 0.08); pompes = 0; setTimeout(() => { if (c.vivant()) suivant(); }, 900); }
      info();
    }
    function encaisser() {
      if (!c.vivant() || k >= N || pop > Date.now() || pompes === 0) return;
      total += valeur(pompes); dernierPop = `ballon ${k + 1} encaissé : +${valeur(pompes)} pt`; c.bip && c.bip([[880, 0.1]], "square", 0.06); secousse = false; suivant();
    }
    c.ecoute(document, "keydown", ev => { if (ev.code === "Space") { ev.preventDefault(); if (!ev.repeat) pomper(); } else if (ev.code === "Enter") { ev.preventDefault(); encaisser(); } });
    const boucle = () => { if (!c.vivant()) return; dessiner(); c.raf(boucle); }; info(); boucle();
    c.minuteur(() => { if (c.vivant()) c.terminer(total); });
  }

  // ---------- Mario Party : saute-corde (Espace pour sauter ; la corde accélère) ----------
  function saute(c) {
    const r = c.rng, passages = []; let t = 2200;
    for (let i = 0; i < 120; i++) { passages.push(t); t += Math.max(520, 1350 - 34 * i) + r() * 260; }
    const cv = document.createElement("canvas"); cv.width = 560; cv.height = 300; cv.style.cssText = "display:block;margin:10px auto;max-width:100%;background:#0b1026;border-radius:14px"; c.scene.append(cv);
    const g = cv.getContext("2d"), t0 = performance.now(); let saut = -1000, i = 0, reussis = 0, fini = false, finAt = 0;
    const SAUT = 470;
    c.ecoute(document, "keydown", ev => { if (ev.code === "Space" || ev.code === "ArrowUp") { ev.preventDefault(); if (!fini && performance.now() - t0 - saut > SAUT + 60) { saut = performance.now() - t0; c.bip && c.bip([[500, 0.05]], "triangle", 0.04); } } });
    function boucle() {
      if (!c.vivant()) return; const now = performance.now() - t0;
      while (!fini && i < passages.length && now >= passages[i]) {
        const enAir = now - saut < SAUT && now - saut >= 0;
        if (enAir) { reussis++; c.bip && c.bip([[700, 0.04]], "square", 0.04); i++; c.info.textContent = `${reussis} saut${reussis > 1 ? "s" : ""} réussi${reussis > 1 ? "s" : ""}`; }
        else { fini = true; finAt = now; c.bip && c.bip([[150, 0.3]], "sawtooth", 0.08); setTimeout(() => { if (c.vivant()) c.terminer(reussis); }, 1000); }
      }
      g.clearRect(0, 0, 560, 300); g.fillStyle = "#1e293b"; g.fillRect(0, 240, 560, 60);
      const h = Math.max(0, Math.sin(Math.min(1, (now - saut) / SAUT) * Math.PI)) * 90, py = 240 - 34 - h;
      const prev = i ? passages[i - 1] : passages[0] - 1400, p = Math.max(0, Math.min(1, (now - prev) / ((passages[i] || prev + 1000) - prev)));
      g.strokeStyle = "#facc15"; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 190); g.quadraticCurveTo(280, 240 - (1 - Math.cos(p * Math.PI / 2)) * 240 * 0 - Math.cos(p * Math.PI / 2) * 200 + 40, 470, 190); g.stroke();
      g.fillStyle = "#94a3b8"; g.fillRect(80, 180, 14, 62); g.fillRect(466, 180, 14, 62);
      g.font = "40px sans-serif"; g.textAlign = "center"; g.fillText(fini ? "😵" : h > 5 ? "🤸" : "🧍", 280, py + 34);
      g.fillStyle = "#cbd5ff"; g.font = "bold 18px sans-serif"; g.fillText("ESPACE pour sauter au moment où la corde arrive aux pieds !", 280, 28);
      c.raf(boucle);
    }
    c.info.textContent = "0 saut réussi"; boucle();
    c.minuteur(() => { if (c.vivant()) c.terminer(reussis); });
  }

  // ---------- Mario Party : panier de pièces (flèches ← → ; attention aux bombes) ----------
  function pieces(c) {
    const r = c.rng, L = 560, H = 360, objets = []; let t = 1000;
    while (t < c.duree) { const alea = r(); objets.push({ t, x: 30 + r() * (L - 60), type: alea < 0.2 ? "bombe" : alea < 0.3 ? "or" : "piece", v: 150 + r() * 90 }); t += 260 + r() * 330 - Math.min(150, t / 300); }
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H; cv.style.cssText = "display:block;margin:6px auto;max-width:100%;background:#0b1026;border-radius:14px"; c.scene.append(cv);
    const g = cv.getContext("2d"), t0 = performance.now(), touches = new Set(); let bx = L / 2, score = 0, prec = t0, flash = 0; const pris = new Set();
    c.ecoute(document, "keydown", ev => { if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "KeyQ"].includes(ev.code)) { ev.preventDefault(); touches.add(ev.code); } });
    c.ecoute(document, "keyup", ev => touches.delete(ev.code));
    const y = (o, now) => -20 + ((now - o.t) / 1000) * (o.v * 1.9);
    function boucle() {
      if (!c.vivant()) return; const now = performance.now(), dt = now - prec, tt = now - t0; prec = now;
      const gauche = ["ArrowLeft", "KeyA", "KeyQ"].some(k => touches.has(k)), droite = ["ArrowRight", "KeyD"].some(k => touches.has(k));
      bx = Math.max(36, Math.min(L - 36, bx + (droite - gauche) * dt * 0.46));
      g.clearRect(0, 0, L, H);
      objets.forEach((o, k) => {
        if (pris.has(k) || tt < o.t) return; const oy = y(o, tt);
        if (oy > H + 30) return;
        if (oy > H - 58 && oy < H - 18 && Math.abs(o.x - bx) < 44) {
          pris.add(k); const d = o.type === "bombe" ? -4 : o.type === "or" ? 3 : 1; score = Math.max(0, score + d); flash = o.type === "bombe" ? 1 : 0;
          c.info.textContent = `${score} point${score > 1 ? "s" : ""}`; c.bip && c.bip(o.type === "bombe" ? [[130, 0.2]] : [[800 + d * 90, 0.05]], o.type === "bombe" ? "sawtooth" : "triangle", 0.06); return;
        }
        g.font = "30px sans-serif"; g.textAlign = "center"; g.fillText(o.type === "bombe" ? "💣" : o.type === "or" ? "🪙" : "🟡", o.x, oy);
      });
      g.fillStyle = flash > 0 ? "#ef4444" : "#7c3aed"; flash = Math.max(0, flash - dt / 400); g.fillRect(bx - 40, H - 36, 80, 22); g.fillStyle = "#ddd6fe"; g.fillRect(bx - 46, H - 40, 92, 6);
      g.fillStyle = "#cbd5ff"; g.font = "bold 16px sans-serif"; g.textAlign = "left"; g.fillText("🟡 +1   🪙 +3   💣 −4      ← → pour bouger le panier", 8, 20);
      c.raf(boucle);
    }
    c.info.textContent = "0 point"; boucle();
    c.minuteur(() => { if (c.vivant()) c.terminer(score); });
  }

  // ---------- Mario Party : sprint alterné (alterne ← et → : une foulée par touche) ----------
  function sprint(c) {
    const N = 70, t0 = performance.now(); let pas = 0, derniere = "", erreurs = 0;
    const zone = el("div", "mj-pile"); c.scene.append(zone);
    const cv = document.createElement("canvas"); cv.width = 600; cv.height = 220; cv.style.cssText = "display:block;margin:6px auto;max-width:100%;background:#0b1026;border-radius:14px"; zone.append(cv);
    const g = cv.getContext("2d");
    const touche = ev => {
      const k = ev.code === "ArrowLeft" || ev.code === "KeyQ" || ev.code === "KeyA" ? "G" : ev.code === "ArrowRight" || ev.code === "KeyD" ? "D" : null; if (!k) return;
      ev.preventDefault(); if (ev.repeat || !c.vivant()) return;
      if (k === derniere) { erreurs++; return; }
      derniere = k; pas++; c.bip && c.bip([[260 + (pas % 2) * 80, 0.02]], "square", 0.03);
      if (pas >= N) { dessiner(); c.terminer(performance.now() - t0 + erreurs * 120); }
    };
    c.ecoute(document, "keydown", touche);
    function dessiner() {
      g.clearRect(0, 0, 600, 220); g.fillStyle = "#14532d"; g.fillRect(0, 110, 600, 80);
      g.fillStyle = "#fff"; for (let i = 0; i < 12; i++) g.fillRect(i * 52 + ((-pas * 6) % 52), 148, 26, 4);
      g.fillStyle = "#334155"; g.fillRect(20, 60, 560, 14); g.fillStyle = "#22c55e"; g.fillRect(20, 60, 560 * pas / N, 14);
      g.font = "34px sans-serif"; g.textAlign = "center"; g.fillText("🏁", 580, 64); g.fillText(pas % 2 ? "🏃" : "🏃‍♂️", 20 + 540 * pas / N, 140);
      g.font = "bold 16px sans-serif"; g.fillStyle = "#cbd5ff"; g.fillText("Alterne ← et → (ou Q et D) le plus vite possible !  Même touche deux fois = ignoré", 300, 28);
      g.fillStyle = derniere === "G" ? "#facc15" : "#475569"; g.fillRect(180, 190, 100, 22); g.fillStyle = derniere === "D" ? "#facc15" : "#475569"; g.fillRect(320, 190, 100, 22);
    }
    const boucle = () => { if (!c.vivant()) return; dessiner(); c.info.textContent = `${pas}/${N} foulées · ${((performance.now() - t0) / 1000).toFixed(1).replace(".", ",")} s`; c.raf(boucle); };
    boucle();
    c.minuteur(() => { if (c.vivant()) c.terminer(performance.now() - t0 + (N - pas) * 600 + erreurs * 120); });
  }

  return { demarrer, arreter, libelle };
})();
