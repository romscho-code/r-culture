// Profil du joueur : niveaux, XP et éléments décoratifs à débloquer.
// Tout est lié au PSEUDO et gardé dans le navigateur (localStorage). Rien de ce qui est affiché ne donne d'avantage en jeu.
const PROFIL = (() => {
  const CLE = "rc-profil";
  const NIVEAU_MAX = 30;
  const cumul = n => 30 * (n - 1) * n / 2;                 // XP total nécessaire pour atteindre le niveau n (2 → 30, 5 → 300, 10 → 1350, 30 → 13050)
  const niveauDe = xp => { let n = 1; while (n < NIVEAU_MAX && xp >= cumul(n + 1)) n++; return n; };

  const TETES = [
    { id: "smile", ico: "🙂", niv: 1, nom: "Sourire" }, { id: "cool", ico: "😎", niv: 2, nom: "Lunettes" },
    { id: "chat", ico: "🐱", niv: 3, nom: "Chat" }, { id: "renard", ico: "🦊", niv: 4, nom: "Renard" },
    { id: "panda", ico: "🐼", niv: 5, nom: "Panda" }, { id: "grenouille", ico: "🐸", niv: 6, nom: "Grenouille" },
    { id: "hibou", ico: "🦉", niv: 7, nom: "Hibou" }, { id: "lion", ico: "🦁", niv: 8, nom: "Lion" },
    { id: "robot", ico: "🤖", niv: 10, nom: "Robot" }, { id: "alien", ico: "👽", niv: 12, nom: "Alien" },
    { id: "pieuvre", ico: "🐙", niv: 13, nom: "Pieuvre" }, { id: "licorne", ico: "🦄", niv: 14, nom: "Licorne" },
    { id: "fantome", ico: "👻", niv: 16, nom: "Fantôme" }, { id: "dragon", ico: "🐲", niv: 18, nom: "Dragon" },
    { id: "ninja", ico: "🥷", niv: 21, nom: "Ninja" }, { id: "couronne", ico: "👑", niv: 24, nom: "Couronne" },
    { id: "phenix", ico: "🔥", niv: 27, nom: "Phénix" }, { id: "etoile", ico: "🌟", niv: 30, nom: "Étoile" }
  ];
  const COULEURS = [
    { id: "n0", niv: 1, nom: "Simple" }, { id: "bleu", niv: 3, nom: "Bleu" }, { id: "vert", niv: 5, nom: "Vert" },
    { id: "orange", niv: 7, nom: "Orange" }, { id: "rose", niv: 9, nom: "Rose" }, { id: "degrade", niv: 11, nom: "Dégradé" },
    { id: "neon", niv: 14, nom: "Néon" }, { id: "glace", niv: 17, nom: "Glace" }, { id: "arc", niv: 20, nom: "Arc-en-ciel" },
    { id: "or", niv: 23, nom: "Or brillant" }, { id: "galaxie", niv: 26, nom: "Galaxie" }, { id: "lave", niv: 29, nom: "Lave" }
  ];
  const CADRES = [
    { id: "aucun", niv: 1, nom: "Aucun" }, { id: "fin", niv: 4, nom: "Fin" }, { id: "or", niv: 8, nom: "Doré" },
    { id: "double", niv: 12, nom: "Double" }, { id: "halo", niv: 15, nom: "Halo" }, { id: "pointille", niv: 19, nom: "Pointillé" },
    { id: "feu", niv: 22, nom: "Flamme" }, { id: "arc", niv: 25, nom: "Arc-en-ciel" }, { id: "roi", niv: 28, nom: "Royal" }
  ];
  const THEMES = [
    { id: "classique", niv: 1, nom: "Classique", v: ["#1f4fd1", "#163a9c", "#e8eefc", "#dfe6ff", "#fde9c4"] },
    { id: "ocean", niv: 6, nom: "Océan", v: ["#0b7a9b", "#075a74", "#e1f4f9", "#cdeef7", "#d6f5e8"] },
    { id: "foret", niv: 10, nom: "Forêt", v: ["#2e8b57", "#1f6840", "#e4f5ea", "#d4f0dc", "#f3ecc8"] },
    { id: "couchant", niv: 15, nom: "Coucher de soleil", v: ["#d9531e", "#a83d12", "#fdeadf", "#ffe0cc", "#ffd9e8"] },
    { id: "bonbon", niv: 19, nom: "Bonbon", v: ["#c2338f", "#8f2468", "#fbe6f3", "#ffd9ee", "#d9e6ff"] },
    { id: "nuit", niv: 24, nom: "Nuit violette", v: ["#6b3fd4", "#4a28a0", "#ece6fb", "#ddd2fb", "#cfe0ff"] }
  ];
  const TITRES = [
    { id: "novice", niv: 1, nom: "Novice" }, { id: "curieux", niv: 3, nom: "Curieux" }, { id: "habitue", niv: 5, nom: "Habitué" },
    { id: "malin", niv: 8, nom: "Malin" }, { id: "erudit", niv: 12, nom: "Érudit" }, { id: "expert", niv: 16, nom: "Expert" },
    { id: "maitre", niv: 20, nom: "Maître" }, { id: "sage", niv: 25, nom: "Grand sage" }, { id: "legende", niv: 30, nom: "Légende" }
  ];
  const SECTIONS = [
    { cle: "t", titre: "Tête", liste: TETES }, { cle: "c", titre: "Couleur du pseudo", liste: COULEURS },
    { cle: "f", titre: "Cadre", liste: CADRES }, { cle: "th", titre: "Thème du site", liste: THEMES }, { cle: "ti", titre: "Titre", liste: TITRES }
  ];
  const DEFAUT = { t: "smile", c: "n0", f: "aucun", th: "classique", ti: "novice" };

  const lire = () => { try { const d = JSON.parse(localStorage.getItem(CLE)); return d && typeof d === "object" ? { xp: d.xp || {}, choix: d.choix || {}, vus: d.vus || [] } : { xp: {}, choix: {}, vus: [] }; } catch { return { xp: {}, choix: {}, vus: [] }; } };
  const ecrire = d => { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch {} };

  let moi = null, moiNom = null;                                          // pseudo du joueur en partie (renseigné par app.js)
  const pseudo = () => (moi || (document.getElementById("pseudo") && document.getElementById("pseudo").value) || localStorage.getItem("rc-pseudo") || "").trim().toLowerCase();
  const trouver = (liste, id) => liste.find(x => x.id === id);

  function etat() {
    const d = lire(), p = pseudo();
    const xp = d.xp[p] || 0, niv = niveauDe(xp);
    const ch = { ...DEFAUT, ...(d.choix[p] || {}) };
    for (const s of SECTIONS) { const x = trouver(s.liste, ch[s.cle]); if (!x || x.niv > niv) ch[s.cle] = DEFAUT[s.cle]; }   // choix non débloqué → valeur par défaut
    const debut = cumul(niv), fin = niv >= NIVEAU_MAX ? debut : cumul(niv + 1);
    return { p, xp, niv, ch, debut, fin };
  }
  const look = () => { const e = etat(); return { t: e.ch.t, c: e.ch.c, f: e.ch.f, ti: e.ch.ti, n: e.niv }; };

  // ---------- affichage d'un joueur (liste, classement) ----------
  function avatar(l) {
    const t = trouver(TETES, l && l.t) || TETES[0];
    const a = document.createElement("span");
    a.className = "av cadre-" + ((l && /^[a-z0-9_-]+$/.test(l.f || "") && l.f) || "aucun");
    a.textContent = t.ico;
    return a;
  }
  function pastille(nom, l) {
    const w = document.createElement("span"); w.className = "pj";
    w.append(avatar(l));
    const n = document.createElement("span");
    n.className = "pn pn-" + ((l && /^[a-z0-9_-]+$/.test(l.c || "") && l.c) || "n0");
    n.textContent = nom;
    w.append(n);
    if (l && l.n > 1) { const b = document.createElement("span"); b.className = "niv-badge"; b.textContent = "Nv " + l.n; w.append(b); }
    return w;
  }

  // ---------- thème ----------
  function appliquerTheme() {
    const e = etat(), th = trouver(THEMES, e.ch.th) || THEMES[0], r = document.documentElement.style;
    ["--accent", "--accent-fonce", "--accent-pale", "--halo1", "--halo2"].forEach((k, i) => r.setProperty(k, th.v[i]));
  }

  // ---------- synchronisation avec le serveur ----------
  function envoyer() { if (typeof session !== "undefined" && session && typeof post === "function") post("profil", { look: look() }).catch(() => {}); }

  // ---------- XP à la fin d'une partie ----------
  function toast(texte, haut) {
    const t = document.createElement("div"); t.className = "toast-xp" + (haut ? " haut" : ""); t.textContent = texte;
    document.body.append(t); setTimeout(() => t.classList.add("sort"), 5200); setTimeout(() => t.remove(), 6000);
  }
  function nouveautes(a, b) {
    const r = [];
    for (const s of SECTIONS) for (const x of s.liste) if (x.niv > a && x.niv <= b) r.push((s.cle === "t" ? x.ico + " " : "") + x.nom);
    return r;
  }
  function partieTerminee(e, monId) {
    if (!e || !monId || e.partie == null) return;
    const cle = e.code + ":" + e.partie, d = lire();
    if (d.vus.includes(cle)) return;
    const moiJ = e.joueurs.find(j => j.id === monId);
    if (!moiJ) return;
    d.vus.push(cle); d.vus = d.vus.slice(-30);
    const p = pseudo();
    const rang = e.joueurs.filter(j => (j.score || 0) > (moiJ.score || 0)).length;       // 0 = premier (ex æquo compris)
    const manches = Math.max(1, e.totalManches || 1);
    let gain = 15 + Math.min(40, Math.round((moiJ.score || 0) * 2)) + Math.min(15, manches);
    if (e.joueurs.length >= 2) gain += [20, 10, 5][rang] || 0;
    if (e.joueurs.length >= 3) gain += 5;
    const avant = d.xp[p] || 0, nivAvant = niveauDe(avant);
    d.xp[p] = avant + gain;
    ecrire(d);
    const nivApres = niveauDe(d.xp[p]);
    toast(`+${gain} XP` + (nivApres > nivAvant ? ` · Niveau ${nivApres} !` : ""));
    if (nivApres > nivAvant) {
      const n = nouveautes(nivAvant, nivApres);
      if (n.length) setTimeout(() => toast("Débloqué : " + n.join(", "), true), 900);
      appliquerTheme(); envoyer();
    }
    majBouton();
  }

  // ---------- fenêtre « Mon profil » ----------
  function ouvrir() {
    const e0 = etat();
    if (!e0.p) { toast("Choisis d'abord un pseudo : le profil est lié à ton pseudo."); return; }
    document.getElementById("profil-modal") && document.getElementById("profil-modal").remove();
    const fond = document.createElement("div"); fond.id = "profil-modal"; fond.className = "profil-fond";
    fond.addEventListener("mousedown", ev => { if (ev.target === fond) fermer(); });
    const boite = document.createElement("div"); boite.className = "profil-boite";
    fond.append(boite); document.body.append(fond);
    const dessiner = () => {
      const e = etat();
      boite.replaceChildren();
      const ent = document.createElement("div"); ent.className = "profil-ent";
      const apercu = document.createElement("div"); apercu.className = "profil-apercu";
      apercu.append(pastille(moiNom || (document.getElementById("pseudo") && document.getElementById("pseudo").value.trim()) || e.p, look()));
      const titre = trouver(TITRES, e.ch.ti);
      const sousT = document.createElement("small"); sousT.textContent = titre ? titre.nom : ""; apercu.append(sousT);
      const x = document.createElement("button"); x.type = "button"; x.className = "profil-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Fermer"); x.onclick = fermer;
      ent.append(apercu, x); boite.append(ent);
      const barre = document.createElement("div"); barre.className = "profil-xp";
      const pc = e.niv >= NIVEAU_MAX ? 100 : Math.round((e.xp - e.debut) / (e.fin - e.debut) * 100);
      barre.innerHTML = `<div class="profil-niv"><b>Niveau ${e.niv}</b><span>${e.niv >= NIVEAU_MAX ? "niveau maximum" : (e.xp - e.debut) + " / " + (e.fin - e.debut) + " XP"}</span></div><div class="profil-jauge"><i style="width:${pc}%"></i></div>`;
      boite.append(barre);
      const prochain = SECTIONS.flatMap(s => s.liste.filter(y => y.niv > e.niv).map(y => ({ ...y, s }))).sort((a, b) => a.niv - b.niv)[0];
      const info = document.createElement("p"); info.className = "profil-info";
      info.textContent = prochain ? `Prochain déblocage au niveau ${prochain.niv} : ${prochain.s.cle === "t" ? prochain.ico + " " : ""}${prochain.nom} (${prochain.s.titre.toLowerCase()}).` : "Tout est débloqué, bravo !";
      boite.append(info);
      const aide = document.createElement("p"); aide.className = "profil-aide";
      aide.textContent = "Tu gagnes de l'XP à la fin de chaque partie (plus si tu marques des points et montes sur le podium). Le niveau est lié à ton pseudo, sur cet ordinateur.";
      boite.append(aide);
      for (const s of SECTIONS) {
        const h = document.createElement("h4"); h.textContent = s.titre; boite.append(h);
        const g = document.createElement("div"); g.className = "profil-grille";
        for (const y of s.liste) {
          const b = document.createElement("button"); b.type = "button"; b.className = "puce";
          const verrou = y.niv > e.niv;
          if (verrou) b.disabled = true;
          if (e.ch[s.cle] === y.id) b.classList.add("choisi");
          if (s.cle === "t") b.innerHTML = `<span class="puce-ico">${y.ico}</span>`;
          else if (s.cle === "c") b.innerHTML = `<span class="pn pn-${y.id}">Pseudo</span>`;
          else if (s.cle === "f") b.innerHTML = `<span class="av cadre-${y.id}">🙂</span>`;
          else if (s.cle === "th") b.innerHTML = `<span class="puce-th" style="background:linear-gradient(135deg,${y.v[0]} 50%,${y.v[3]} 50%)"></span>`;
          const lib = document.createElement("span"); lib.className = "puce-nom"; lib.textContent = verrou ? "🔒 Niv " + y.niv : y.nom;
          b.append(lib); b.title = y.nom + (verrou ? " — débloqué au niveau " + y.niv : "");
          b.onclick = () => {
            const d = lire(); d.choix[e.p] = { ...(d.choix[e.p] || {}), [s.cle]: y.id }; ecrire(d);
            appliquerTheme(); envoyer(); dessiner(); majBouton();
          };
          g.append(b);
        }
        boite.append(g);
      }
    };
    dessiner();
    document.addEventListener("keydown", echap);
  }
  function echap(ev) { if (ev.key === "Escape") fermer(); }
  function fermer() { const m = document.getElementById("profil-modal"); if (m) m.remove(); document.removeEventListener("keydown", echap); }

  function majBouton() {
    const b = document.getElementById("btn-profil"); if (!b) return;
    const e = etat();
    b.textContent = e.p ? `${(trouver(TETES, e.ch.t) || TETES[0]).ico} Nv ${e.niv} · Mon profil` : "Mon profil";
  }

  function init() {
    const b = document.getElementById("btn-profil");
    if (b) b.onclick = ouvrir;
    const inp = document.getElementById("pseudo");
    if (inp) inp.addEventListener("input", () => { appliquerTheme(); majBouton(); });
    appliquerTheme(); majBouton();
  }
  document.addEventListener("DOMContentLoaded", init);

  return { look, pastille, avatar, partieTerminee, ouvrir, init, definirMoi: nom => { if (nom && nom.toLowerCase() !== moi) { moi = nom.toLowerCase(); moiNom = nom; appliquerTheme(); majBouton(); } }, appliquerTheme, _niveauDe: niveauDe, _etat: etat };
})();
