// Catalogue des catégories, génération des questions et récupération des médias (images, cris).
// Pour ajouter une catégorie plus tard : ajouter une entrée dans CATALOGUE et un cas dans `sourcesDe`.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { PAYS, REGIONS, TERRITOIRES } = require("./pays");
const { ANIMAUX, QUESTIONS, CLASSES, REGIMES } = require("./animaux");
const { TOUS_NOMS_GEO, noterListe, normaliser } = require("./notation");
const EXTRA = require("./donnees");
const { PERSONNES, PERSONNES_PAR_ID } = EXTRA;

const PUBLIC = path.join(__dirname, "public");
const UA = { "User-Agent": "R_Culture/7.0 (quiz educatif entre amis, usage prive)" };

// ======================================================================
// Catalogue
// ======================================================================
const AVEC_CRI = ANIMAUX.filter(a => a.son);
const CONNUS = ANIMAUX.filter(a => !a.rare);
const RARES = ANIMAUX.filter(a => a.rare);
const CATALOGUE = [
  {
    id: "drapeaux", nom: "Drapeaux", desc: "Trouve le pays à partir de son drapeau.",
    sous: [
      ...Object.entries(REGIONS).map(([id, r]) => ({ id, nom: r.nom, n: r.codes.length, defaut: true })),
      { id: "territoires", nom: "Territoires et dépendances", n: TERRITOIRES.length, defaut: false, desc: "Groenland, Hong Kong, Porto Rico…" }
    ]
  },
  // nouvelles catégories (voir le dossier donnees/)
  ...EXTRA.CATEGORIES.map(c => ({ id: c.id, nom: c.nom, desc: c.desc, equipe: !!c.equipe, extra: c, sous: c.sous.map(x => ({ id: x.id, nom: x.nom, desc: x.desc, n: x.n, defaut: x.defaut })) }))
];

// ======================================================================
// Noms en deux parties : [nom de l'animal] + liaison déjà écrite + [espèce]
// ex. « Aigle royal » -> [aigle] + [royal] ; « Baleine à bosse » -> [baleine] à [bosse]
// ======================================================================
const LIAISONS = ["de la ", "de l'", "des ", "du ", "de ", "d'", "à la ", "à l'", "aux ", "au ", "à "];
function retirerLiaison(t) {
  for (const l of LIAISONS) if (t.toLowerCase().startsWith(l)) return { lien: l.trim(), reste: t.slice(l.length) };
  return { lien: "", reste: t };
}
function structureNom(a) {
  const nl = a.nom.toLowerCase();
  for (const p of a.partiel) {
    const pl = p.toLowerCase();
    if (!nl.startsWith(pl) || !/[\s-]/.test(nl[pl.length] || "")) continue;
    const { lien, reste } = retirerLiaison(a.nom.slice(p.length).replace(/^[\s-]+/, ""));
    if (!reste.trim()) continue;
    const especes = [reste.trim()];
    // espèces alternatives tirées des autres noms (« ours blanc » -> « blanc » pour l'ours polaire)
    for (const al of a.alias) for (const b of a.partiel) {
      const all = al.toLowerCase(), bl = b.toLowerCase();
      if (all.startsWith(bl) && /[\s-]/.test(all[bl.length] || "")) {
        const r = retirerLiaison(al.slice(b.length).replace(/^[\s-]+/, "")).reste.trim();
        if (r && !especes.includes(r) && !a.partiel.some(x => x.toLowerCase() === r.toLowerCase()) && r.toLowerCase() !== bl) especes.push(r);
      }
    }
    return { bases: a.partiel, base: p, lien, especes };
  }
  return null;
}
const STRUCTURES = new Map(ANIMAUX.map(a => [a.id, structureNom(a)]));
const BASES_POOL = [...new Set(ANIMAUX.flatMap(a => STRUCTURES.get(a.id) ? a.partiel : [a.nom, ...a.alias]))];
const ESPECES_POOL = [...new Set([...STRUCTURES.values()].filter(Boolean).flatMap(s => s.especes))];

const afficherDouble = (a, lien, b) => !b ? a : !a ? `… ${lien} ${b}`.replace(/\s+/g, " ")
  : `${a} ${lien}${lien.endsWith("'") ? "" : lien ? " " : ""}${b}`;

function verdictPartie(r) {
  if (r.raison === "vide") return "vide";
  if (r.points >= 1) return "✓";
  if (r.points > 0) return r.fautes + (r.fautes > 1 ? " fautes" : " faute");
  return "✗";
}

// Petit détail affiché sous la bonne réponse (pourquoi on la connaît / ce que c'est)
function detailElement(e) {
  if (e.media && e.media.source === "personne") {
    const d = cacheDisque.descriptions[e.media.personne];
    return d ? maj1(d) : e.detail || null;
  }
  return e.detail || (e.type ? e.type.replace(/ · /g, " — ") : null);
}

// Note une réponse pour un élément (une case ou deux cases). Toujours côté serveur.
// ---- estimation : lecture d'un nombre libre (« 1 500 », « 1,5 km », « 2 millions »…) et barème selon l'écart relatif
const MULT_MOTS = [[/milliards?|mds?\b/, 1e9], [/millions?|mio\b/, 1e6], [/mille\b|\bk\b/, 1e3]];
const UNITES_CONV = { // unité -> [famille, facteur vers l'unité de base]
  mm: ["l", 0.001], cm: ["l", 0.01], m: ["l", 1], km: ["l", 1000],
  mg: ["p", 1e-6], g: ["p", 0.001], kg: ["p", 1], t: ["p", 1000], tonne: ["p", 1000], tonnes: ["p", 1000],
  ml: ["v", 0.001], cl: ["v", 0.01], l: ["v", 1], litre: ["v", 1], litres: ["v", 1], "m3": ["v", 1000], "m³": ["v", 1000]
};
function lireNombre(txt) {
  let t = String(txt || "").toLowerCase().replace(/\u00a0|\u202f/g, " ").replace(/−/g, "-");
  const m = t.match(/-?\d[\d\s.,]*/);
  if (!m) return null;
  let num = m[0].trim();
  const reste = t.slice(t.indexOf(m[0]) + m[0].length);
  if (/^\d{1,3}( \d{3})+$/.test(num)) num = num.replace(/ /g, "");                // 1 500 000
  else num = num.replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+$/.test(num)) num = num.replace(/\./g, "");              // 1.500.000
  else if (/^\d{1,3}(,\d{3})+$/.test(num)) num = num.replace(/,/g, "");             // 1,500,000
  else num = num.replace(",", ".");
  const v = parseFloat(num);
  return Number.isFinite(v) ? { v, reste: reste.trim() } : null;
}
function noterEstimation(e, rep) {
  const L = lireNombre(Array.isArray(rep) ? rep.join(" ") : rep);
  if (!L) return { points: 0, fautes: null, raison: "vide" };
  const { valeur, unite } = e.estimation;
  let mult = 1, expMult = 1;
  for (const [re, f] of MULT_MOTS) { if (re.test(unite.toLowerCase())) { expMult = f; break; } }
  let multDit = null;
  for (const [re, f] of MULT_MOTS) { if (re.test(L.reste)) { multDit = f; break; } }
  let v = L.v * (multDit || (expMult > 1 && L.v >= expMult ? 1 : expMult));   // sans précision : unité demandée (ou nombre complet écrit en entier)
  const attendu = valeur * expMult;
  // conversion simple d'unité (le joueur écrit « 1,5 km » alors qu'on demande des m)
  const u1 = (L.reste.match(/^(?:[a-zµ]+|m³)/) || [""])[0], u0 = unite.toLowerCase().split(/\s+/).pop();
  const a = UNITES_CONV[u1], b = UNITES_CONV[u0.replace(/[^a-z³]/g, "")];
  if (a && b && a[0] === b[0] && !multDit) v = L.v * a[1] / b[1];
  const ecart = attendu === 0 ? Math.abs(v) : Math.abs(v - attendu) / Math.abs(attendu);
  const pc = Math.round(ecart * 100);
  const points = ecart <= 0.03 ? 1 : ecart <= 0.1 ? 0.75 : ecart <= 0.25 ? 0.5 : ecart <= 0.5 ? 0.25 : 0;
  const texte = (points === 1 ? "Quasi parfait" : points >= 0.75 ? "Très proche" : points >= 0.5 ? "Pas mal" : points > 0 ? "Dans le coin" : "Trop loin") + ` (écart ${pc > 999 ? ">999" : pc} %)`;
  return { points, fautes: null, raison: "estimation", texte, ecart };
}
function noterElement(e, rep) {
  if (e.estimation) return noterEstimation(e, rep);
  const base = noterBase(e, rep);
  if (e.fatals && e.fatals.length) {
    // piège : la réponse tentante fait perdre 1 point (sauf si la bonne réponse est reconnue au moins aussi bien)
    const t = noterListe(Array.isArray(rep) ? rep.join(" ") : String(rep || ""), e.fatals, e.bons, [], e.options || {});
    if (t.points > 0 && t.points > base.points) return { points: -1, fautes: null, raison: "piège", texte: "Tombé dans le piège ! (−1 pt)" };
  }
  return base;
}
function noterBase(e, rep) {
  if (e.structure) {
    const [a, b] = Array.isArray(rep) ? rep.map(x => String(x || "")) : [String(rep || ""), ""];
    if (!a.trim() && !b.trim()) return { points: 0, fautes: null, raison: "vide" };
    const st = e.structure;
    const poolA = st.poolA || BASES_POOL, poolB = st.poolB || ESPECES_POOL;
    const etiq = st.etiquettes || ["nom", "espèce"];
    const rb = noterListe(a, st.bases, poolA);
    const re = noterListe(b, st.especes, poolB);
    let double = rb.points / 2 + re.points / 2, ra = rb, rc = re;
    // personnes : « Mbappé Kylian » (cases inversées) et « Kylian Mbape » (tout dans la 1re case) sont notés comme deux cases
    if (st.etiquettes) {
      const essayer = (x, y) => {
        const r1 = noterListe(x, st.bases, poolA), r2 = noterListe(y, st.especes, poolB);
        if (r1.points / 2 + r2.points / 2 > double) { double = r1.points / 2 + r2.points / 2; ra = r1; rc = r2; }
      };
      essayer(b, a);                                          // cases inversées (prénom et nom échangés)
      const mots = (b.trim() ? [] : a.trim().split(/\s+/));
      for (let k = 1; k < mots.length; k++) {                  // tout écrit dans la 1re case : on coupe entre deux mots
        essayer(mots.slice(0, k).join(" "), mots.slice(k).join(" "));
        essayer(mots.slice(k).join(" "), mots.slice(0, k).join(" "));
      }
    }
    // si le joueur a tout écrit dans la première case (« baleine à bosse », « Kylian Mbappé »), on l'accepte aussi
    const complet = noterListe(b.trim() ? `${a} ${st.lien} ${b}` : a, e.bons, e.autres, e.partiels || []);
    if (complet.points > double) return complet;
    return { points: double, fautes: null, raison: "double", texte: `${etiq[0]} ${verdictPartie(ra)} · ${etiq[1]} ${verdictPartie(rc)}` };
  }
  return noterListe(Array.isArray(rep) ? rep.join(" ") : String(rep || ""), e.bons, e.autres, e.partiels || [], e.options || {});
}
function texteReponse(e, rep) {
  if (Array.isArray(rep)) return e.structure ? afficherDouble(rep[0] || "", e.structure.lien, rep[1] || "") : rep.join(" ");
  return rep || "";
}

// ======================================================================
// Génération des questions
// ======================================================================
const pluriel = m => /(eau|eu)$/.test(m) ? m + "x" : /[sx]$/.test(m) ? m : m + "s";
const NOMS_ANIMAUX = ANIMAUX.flatMap(a => [a.nom, ...a.alias, ...a.partiel]);
const nbMots = n => n.trim().split(/\s+/).length;
const TOUS = champ => ANIMAUX.flatMap(a => a[champ] || []);

const CAPITALE_DE = new Map();
try {
  const { CAPITALES } = require("./donnees/capitales");
  for (const l of CAPITALES.split("\n")) { const m = l.trim().match(/^([a-z0-9-]+)\s+([^;]+)/i); if (m) CAPITALE_DE.set(m[1], m[2].trim()); }
} catch {}
function drapeau(code, nom, alias, territoire) {
  const cap = CAPITALE_DE.get(code);
  return {
    detail: territoire ? `Territoire · ${nom}` : cap ? `Pays · capitale : ${cap}` : `Pays · ${nom}`,
    cle: "drapeau:" + code, groupe: "drapeau:" + code, type: "Drapeaux",
    consigne: territoire ? "À quel territoire appartient ce drapeau ?" : "À quel pays appartient ce drapeau ?",
    bons: [nom, ...alias], autres: TOUS_NOMS_GEO, reponse: nom,
    media: { genre: "image", source: "drapeau", code }
  };
}

const maj1 = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const detailAnimal = a => maj1([a.classe, a.regime && a.regime.join("/"), a.sci && "(" + a.sci + ")"].filter(Boolean).join(" · "));
const imageAnimal = a => ({ genre: "image", source: "animal", animal: a.id });

// élément « reconnais l'animal » (image ou cri), avec deux cases si le nom a une espèce
function elementNomAnimal(a, cle, type, consigne, media, extra = {}) {
  const st = STRUCTURES.get(a.id);
  return {
    detail: detailAnimal(a),
    cle, groupe: "animal:" + a.id, type, consigne, media, ...extra,
    bons: [a.nom, ...a.alias], partiels: a.partiel, autres: NOMS_ANIMAUX, reponse: a.nom,
    structure: st,
    saisie: st ? { double: true, lien: st.lien } : null,
    precision: st ? "Deux cases : le nom de l'animal, puis son espèce (chaque case vaut 0,5 pt)."
      : a.partiel.length ? `Donne le nom complet (${nbMots(a.nom)} mots) : le nom de base seul vaut la moitié des points.` : null
  };
}

// Questions sur un animal : objet { type -> [éléments] } pour bien mélanger les types
function questionsAnimaux() {
  const g = { classe: [], regime: [], petit: [], cri: [], autre: [], culture: [] };
  for (const a of ANIMAUX) {
    const base = { type: "Animaux · questions", sujet: a.nom, detail: detailAnimal(a), media: imageAnimal(a), groupe: "animal:" + a.id };
    g.classe.push({ ...base, cle: "classe:" + a.id, consigne: "À quelle classe appartient cet animal ? (mammifère, oiseau, reptile…)",
      bons: [a.classe, pluriel(a.classe)], autres: CLASSES.flatMap(c => [c, pluriel(c)]), reponse: a.classe });
    if (a.regime) g.regime.push({ ...base, cle: "regime:" + a.id, consigne: "Quel est son régime alimentaire ? (carnivore, herbivore, omnivore…)",
      bons: a.regime, autres: REGIMES, reponse: a.regime.join(" / ") });
    if (a.petit) g.petit.push({ ...base, cle: "petit:" + a.id, consigne: "Comment appelle-t-on son petit ?",
      bons: a.petit, autres: TOUS("petit"), reponse: a.petit[0] });
    if (a.cri) g.cri.push({ ...base, cle: "nomcri:" + a.id, consigne: "Comment appelle-t-on son cri ?",
      bons: a.cri, autres: TOUS("cri"), reponse: a.cri[0] });
    if (a.autre) g.autre.push({ ...base, cle: "autre:" + a.id, consigne: "Quel est son autre nom ?",
      bons: a.autre, autres: [...NOMS_ANIMAUX, ...TOUS("autre")].filter(n => !a.autre.includes(n)), reponse: a.autre[0] });
  }
  QUESTIONS.forEach(([q, bons, pieges, lie], i) => g.culture.push({
    cle: "culture:" + i, groupe: lie ? "animal:" + lie : "culture:" + i, type: "Animaux · culture générale",
    consigne: q, bons, autres: [...pieges, ...NOMS_ANIMAUX], reponse: bons[0], media: null
  }));
  return g;
}
const QUESTIONS_GROUPES = questionsAnimaux();

// Pour une catégorie et ses sous-catégories cochées : liste de « sources », chacune = liste de groupes
function sourcesDe(cat, sousIds) {
  if (cat === "drapeaux") {
    const elements = [];
    for (const s of sousIds) {
      if (s === "territoires") TERRITOIRES.forEach(([c, n, ...al]) => elements.push(drapeau(c, n, al, true)));
      else if (REGIONS[s]) {
        const set = new Set(REGIONS[s].codes);
        PAYS.filter(p => set.has(p[0])).forEach(([c, n, ...al]) => elements.push(drapeau(c, n, al, false)));
      }
    }
    return elements.length ? [[elements]] : [];
  }
  if (cat === "animaux") {
    const sources = [];
    if (sousIds.includes("image")) sources.push([CONNUS.map(a => elementNomAnimal(a, "image:" + a.id, "Animaux · image", "Quel est cet animal ?", imageAnimal(a)))]);
    if (sousIds.includes("image-rares")) sources.push([RARES.map(a => elementNomAnimal(a, "image:" + a.id, "Animaux rares · image", "Quel est cet animal ?", imageAnimal(a)))]);
    if (sousIds.includes("questions")) sources.push(Object.values(QUESTIONS_GROUPES).filter(l => l.length));
    return sources;
  }
  const c = CATALOGUE.find(x => x.id === cat);
  if (c && c.extra) {
    return sousIds.map(id => c.extra.sous.find(x => x.id === id)).filter(Boolean)
      .map(x => x.fabrique().filter(g => g.length)).filter(src => src.length);
  }
  return [];
}

function melanger(t) {
  t = [...t];
  for (let i = t.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}
const auHasard = t => t[crypto.randomInt(t.length)];

// Construit la liste des questions.
// - mélange équilibré : au hasard entre catégories, puis sous-catégories, puis types
// - jamais deux questions sur le même sujet dans une partie (même animal, même drapeau…)
// - les questions déjà posées dans les parties précédentes de la salle (dejaVus) sont évitées tant que possible
// - un élément dont le média est introuvable est remplacé par un autre
async function construirePaquet(choixCategories, nombre, dejaVus = new Set()) {
  const construire = niveau => {             // 2 : évite les questions déjà vues ici et celles retirées ; 1 : seulement les retirées ; 0 : tout
    const cats = [];                         // chaque catégorie : tableau de sources, avec .id = identifiant de la catégorie
    for (const [cat, sous] of Object.entries(choixCategories || {})) {
      const sources = sourcesDe(cat, sous || [])
        .map(groupes => groupes.map(g => melanger(niveau === 2 ? g.filter(e => !dejaVus.has(e.cle) && !retiree(e)) : niveau === 1 ? g.filter(e => !retiree(e)) : g.filter(e => !banni(e)))))
        .filter(s => s.some(g => g.length));
      if (sources.length) { sources.id = cat; cats.push(sources); }
    }
    return cats;
  };
  const compter = cats => cats.reduce((n, c) => n + c.reduce((m, s) => m + s.reduce((k, g) => k + g.length, 0), 0), 0);
  const toutes = construire(0);
  const voulu0 = nombre > 0 ? nombre : compter(toutes);
  let cats = construire(2);
  if (compter(cats) < voulu0) cats = construire(1);   // pas assez de questions neuves : on garde au moins les non-retirées
  if (compter(cats) === 0) cats = toutes;             // tout est retiré : en dernier recours on repart de tout (pour ne jamais bloquer une partie)

  const dispo = c => c.some(s => s.some(g => g.length));
  const reste = () => cats.some(dispo);
  const groupes = new Set();
  // une partie ne propose jamais deux fois le même mini-jeu (même en version équipe) ni deux fois la même question
  const identite = e => e.minijeu ? "jeu:" + e.minijeu : "q:" + String(e.consigne).trim().toLowerCase() + "|" + String(e.reponse || e.groupe).trim().toLowerCase();
  const tirerDans = c => {                    // un élément de cette catégorie qui n'a pas déjà été pris
    while (dispo(c)) {
      const s = auHasard(c.filter(s => s.some(g => g.length)));
      const e = auHasard(s.filter(g => g.length)).pop();
      if (groupes.has(e.groupe) || groupes.has(identite(e))) continue;
      return e;
    }
    return null;
  };
  const voulu = Math.min(voulu0, compter(cats));
  // rotation des catégories : une catégorie qui vient de passer ne revient qu'après 2 autres catégories (1,2,3,1… ; avec 2 catégories : 1,2,1,2…)
  const ecart = Math.min(2, cats.length - 1), recents = [];
  const paquet = [];
  while (paquet.length < voulu && reste()) {
    let eligibles = cats.filter(c => dispo(c) && !recents.slice(recents.length - ecart).includes(c.id));
    if (ecart <= 0 || !eligibles.length) eligibles = cats.filter(dispo);
    const c = auHasard(eligibles);
    const e = tirerDans(c);
    if (!e) continue;
    if (!(await mediaDisponible(e.media, true))) continue;      // média introuvable : on passe
    groupes.add(e.groupe); groupes.add(identite(e));
    paquet.push({ ...e, cat: c.id }); recents.push(c.id);
  }
  return paquet;
}

// ======================================================================
// Médias
//  - drapeaux : flagcdn.com
//  - photos   : iNaturalist (photo de référence de l'espèce), puis Wikipédia en secours
//  - cris     : iNaturalist (enregistrements validés de l'espèce), puis Wikimedia Commons en secours
//  Les liens trouvés sont enregistrés (cache-medias.json, liens-cris.json) et réutilisés tels quels.
// ======================================================================
const cacheUrls = new Map();   // clé média -> [urls] (ou null si introuvable)
const cacheOctets = new Map(); // clé média -> { type, buf }
const erreurs = new Map();     // clé média -> dernière erreur (pour le diagnostic)
const cleMedia = m => m ? [m.source, m.code || m.animal || m.personne].join(":") : null;

// ----- fichiers JSON enregistrés à côté du serveur -----
function lireJson(f, defaut) { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")); } catch { return defaut; } }
const minuteursEcriture = {};
function ecrireJson(f, data) {
  clearTimeout(minuteursEcriture[f]);
  minuteursEcriture[f] = setTimeout(() => {
    try { fs.writeFileSync(path.join(__dirname, f), JSON.stringify(data, null, 2)); } catch (e) { console.warn("Écriture impossible", f, e.message); }
  }, 500);
}
const cacheDisque = lireJson("cache-medias.json", { taxons: {}, sons: {}, photos: {}, personnes: {}, descriptions: {} });
for (const k of ["taxons", "sons", "photos", "personnes", "descriptions"]) cacheDisque[k] = cacheDisque[k] || {};
// historique GLOBAL : combien de fois chaque question est déjà apparue (toutes parties confondues). À 2 apparitions, elle n'est plus proposée.
const MAX_APPARITIONS = 2;
const apparitions = lireJson("historique-questions.json", {});
const noterApparition = cle => { if (!cle) return; apparitions[cle] = (apparitions[cle] || 0) + 1; ecrireJson("historique-questions.json", apparitions); };
// questions supprimées à la main par l'hôte (bouton discret) : plus jamais proposées
const bannies = new Set(lireJson("questions-bannies.json", []));
const CATS_BANNISSABLES = new Set(["personnes", "scolaire", "fouras", "autres", "estimation", "pieges", "listes"]);
const bannissable = e => !!e && !e.minijeu && !!e.cle && CATS_BANNISSABLES.has(e.cat);
const banni = e => !!e && !!e.cle && bannies.has(e.cle);
const bannir = e => { if (!bannissable(e)) return false; bannies.add(e.cle); ecrireJson("questions-bannies.json", [...bannies]); return true; };
const retiree = e => !e.minijeu && (banni(e) || (apparitions[e.cle] || 0) >= MAX_APPARITIONS);
const liensCris = lireJson("liens-cris.json", {});       // id -> lien précis du cri (modifiable à la main)
let choixImages = lireJson("choix-images.json", {});      // id -> numéro de la photo choisie dans la galerie

// ----- accès réseau -----
// Wikipédia / Wikimedia : au plus 6 requêtes simultanées
let enCours = 0; const file = [];
const prendre = () => new Promise(ok => { if (enCours < 6) { enCours++; ok(); } else file.push(ok); });
const rendre = () => { const suivant = file.shift(); if (suivant) suivant(); else enCours--; };
async function getJson(url) {
  await prendre();
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error("HTTP " + r.status + " sur " + new URL(url).host);
    return await r.json();
  } finally { rendre(); }
}
// iNaturalist : une requête à la fois, espacées (leur limite : ~1 requête/seconde)
// les demandes d'une partie passent avant le préchargement en tâche de fond
const fileINat = { haute: [], basse: [] };
let iNatOccupe = false, dernierINat = 0;
function inat(url, prioritaire = true) {
  return new Promise((ok, ko) => {
    (prioritaire ? fileINat.haute : fileINat.basse).push({ url, ok, ko });
    pomperINat();
  });
}
async function pomperINat() {
  if (iNatOccupe) return;
  const t = fileINat.haute.shift() || fileINat.basse.shift();
  if (!t) return;
  iNatOccupe = true;
  const attente = Math.max(0, dernierINat + 700 - Date.now());
  await new Promise(r => setTimeout(r, attente));
  try {
    const r = await fetch(t.url, { headers: { ...UA, Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
    dernierINat = Date.now();
    if (r.status === 429) { fileINat.haute.unshift(t); await new Promise(r => setTimeout(r, 5000)); }
    else if (!r.ok) t.ko(new Error("HTTP " + r.status + " sur iNaturalist"));
    else t.ok(await r.json());
  } catch (e) { dernierINat = Date.now(); t.ko(e); }
  iNatOccupe = false;
  pomperINat();
}

function fichierLocal(dossier, id, extensions) {
  for (const ext of extensions) {
    const f = path.join(PUBLIC, dossier, id + ext);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// ----- iNaturalist -----
const RANGS = new Set(["species", "subspecies", "variety", "form", "hybrid"]);
const grandePhoto = u => u ? u.replace(/\/(square|small|medium|thumb)\.(jpe?g|png)/i, "/large.$2") : null;

async function taxonINat(a, prioritaire) {
  if (a.sci in cacheDisque.taxons) return cacheDisque.taxons[a.sci];
  const j = await inat(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(a.sci)}&per_page=10&is_active=true`, prioritaire);
  const res = j.results || [];
  const sci = a.sci.toLowerCase();
  const genre = sci.split(" ")[0];
  const t = res.find(r => (r.name || "").toLowerCase() === sci)
    || res.find(r => (r.matched_term || "").toLowerCase() === sci)
    || res.find(r => RANGS.has(r.rank) && (r.name || "").toLowerCase().startsWith(genre));
  const info = t ? {
    id: t.id, nom: t.name,
    photo: t.default_photo ? { urls: [grandePhoto(t.default_photo.medium_url), t.default_photo.medium_url].filter(Boolean), credit: t.default_photo.attribution || "" } : null
  } : null;
  cacheDisque.taxons[a.sci] = info;
  ecrireJson("cache-medias.json", cacheDisque);
  return info;
}

async function photosINat(a, prioritaire) {
  if (cacheDisque.photos[a.id]) return cacheDisque.photos[a.id];
  const t = await taxonINat(a, prioritaire);
  if (!t) return [];
  const j = await inat(`https://api.inaturalist.org/v1/taxa/${t.id}`, prioritaire);
  const r = (j.results || [])[0] || {};
  const liste = (r.taxon_photos || []).map(tp => tp.photo).filter(p => p && p.medium_url)
    .map(p => ({ urls: [grandePhoto(p.medium_url), p.medium_url], credit: p.attribution || "" }));
  if (t.photo && !liste.some(p => p.urls[1] === t.photo.urls[1])) liste.unshift(t.photo);
  cacheDisque.photos[a.id] = liste;
  ecrireJson("cache-medias.json", cacheDisque);
  return liste;
}

const EXT_SON = /\.(mp3|m4a|wav|ogg|oga|mp4|aac|flac|webm)(\?|$)/i;
async function sonINat(a, prioritaire) {
  const t = await taxonINat(a, prioritaire);
  if (!t) throw new Error("espèce introuvable sur iNaturalist (" + a.sci + ")");
  for (const qualite of ["&quality_grade=research", ""]) {
    const j = await inat(`https://api.inaturalist.org/v1/observations?taxon_id=${t.id}&sounds=true${qualite}&per_page=20&order_by=votes`, prioritaire);
    for (const o of j.results || []) for (const s of o.sounds || []) {
      if (s.file_url && EXT_SON.test(s.file_url) && !/soundcloud/i.test(s.file_url)) {
        return [s.file_url.startsWith("//") ? "https:" + s.file_url : s.file_url];
      }
    }
  }
  throw new Error("aucun enregistrement sur iNaturalist");
}

// ----- secours : Wikipédia (photos) et Wikimedia Commons (cris) -----
const nomFichier = u => decodeURIComponent(u.split("/").pop()).replace(/^\d+px-/, "").toLowerCase();
const agrandir = u => (u.startsWith("//") ? "https:" + u : u).replace(/\/\d+px-/, "/800px-");
const EXCLURE = /(map|carte|distribution|range|aire|r[ée]partition|logo|icon|skull|cr[âa]ne|squelette|skeleton|egg|oeuf|œuf|\.svg|\.gif|\.tif)/i;

async function photosWikipedia(a) {
  for (const [langue, titre] of [["fr", a.wiki], ["fr", a.sci], ["en", a.sci]]) {
    try {
      const j = await getJson(`https://${langue}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre.replace(/ /g, "_"))}`);
      if (!j.thumbnail || j.type === "disambiguation") continue;
      const liste = [{ urls: [agrandir(j.thumbnail.source), j.thumbnail.source], credit: "Wikipédia", fichier: nomFichier(j.thumbnail.source) }];
      try {
        const canon = encodeURIComponent((j.titles && j.titles.canonical) || titre.replace(/ /g, "_"));
        const m = await getJson(`https://${langue}.wikipedia.org/api/rest_v1/page/media-list/${canon}`);
        for (const it of m.items || []) {
          if (it.type !== "image" || !it.srcset || !it.srcset.length || EXCLURE.test(it.title || "")) continue;
          const src = agrandir(it.srcset[it.srcset.length - 1].src);
          const f = nomFichier(src);
          if (!liste.some(x => x.fichier === f)) liste.push({ urls: [src, agrandir(it.srcset[0].src)], credit: "Wikipédia", fichier: f });
        }
      } catch {}
      return liste;
    } catch {}
  }
  return [];
}

async function criCommons(a) {
  for (const q of [`"${a.sci}" filetype:audio`, `intitle:"${a.en}" filetype:audio`]) {
    const j = await getJson("https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=" + encodeURIComponent(q));
    for (const r of (j.query && j.query.search) || []) {
      const titre = r.title.replace(/^File:/, "");
      if (!EXT_SON.test(titre) || /\.mid/i.test(titre)) continue;
      return ["https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(titre.replace(/ /g, "_"))];
    }
  }
  throw new Error("aucun fichier sur Wikimedia Commons");
}

// ----- photos de personnes : page Wikipédia de la personne (photo d'en-tête) -----
const sansAccent = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Vérifie que la page trouvée est bien celle de la bonne personne (même nom + bon métier) et qu'elle a une photo.
function verifierPagePersonne(p, j) {
  if (!j || j.type === "disambiguation") return { erreur: "page d'homonymie" };
  if (!j.thumbnail || !j.thumbnail.source) return { erreur: "pas de photo sur la page « " + (j.title || "?") + " »" };
  if (/\.svg/i.test(j.thumbnail.source)) return { erreur: "image vectorielle (logo ?) sur « " + j.title + " »" };
  const resume = [j.title, j.description, j.extract].join(" ");
  const jetons = sansAccent(p.nom).split(/[^a-z0-9]+/).filter(x => x.length >= 3 || /^[ivx]+$/.test(x));
  const t = sansAccent(resume);
  if (jetons.length && !jetons.some(x => t.includes(x))) return { erreur: "la page « " + j.title + " » ne parle pas de " + p.nom };
  if (p.mots && !p.mots.test([j.description, j.extract].join(" "))) return { erreur: "la page « " + j.title + " » (" + (j.description || "sans description") + ") ne correspond pas au métier attendu" };
  return { urls: [agrandir(j.thumbnail.source), j.thumbnail.source], description: j.description || null };
}

async function resumeWikipedia(langue, titre) {
  return getJson(`https://${langue}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre.replace(/ /g, "_"))}?redirect=true`);
}

async function urlsPersonne(p) {
  const local = fichierLocal("personnes", p.id, [".jpg", ".jpeg", ".png", ".webp"]);
  if (local) return ["file:" + local];
  if (cacheDisque.personnes[p.id]) return cacheDisque.personnes[p.id];
  const raisons = [];
  const essai = async (langue, titre) => {
    try {
      const r = verifierPagePersonne(p, await resumeWikipedia(langue, titre));
      if (r.urls) { cacheDisque.personnes[p.id] = r.urls; if (r.description) cacheDisque.descriptions[p.id] = r.description; ecrireJson("cache-medias.json", cacheDisque); return r.urls; }
      raisons.push(`${langue}.wikipedia « ${titre} » : ${r.erreur}`);
    } catch (e) { raisons.push(`${langue}.wikipedia « ${titre} » : ${e.message}`); }
    return null;
  };
  const complet = `${p.prenom} ${p.nom}`;
  const titres = [["fr", p.wiki || complet]];
  if (p.wiki) titres.push(["fr", complet]);
  titres.push(["en", p.wiki || complet]);
  for (const [l, t] of titres) { const u = await essai(l, t); if (u) return u; }
  // dernier recours : recherche Wikipédia
  for (const langue of ["fr", "en"]) {
    try {
      const q = `${complet} ${langue === "fr" ? p.mot || "" : ""}`.trim();
      const j = await getJson(`https://${langue}.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=3&srsearch=${encodeURIComponent(q)}`);
      for (const r of (j.query && j.query.search) || []) { const u = await essai(langue, r.title); if (u) return u; }
    } catch (e) { raisons.push("recherche " + langue + " : " + e.message); }
  }
  erreurs.set("personne:" + p.id, raisons.join(" | "));
  return null;
}

// ----- photos d'animaux : liste de photos possibles, choix enregistré via la galerie -----
const cacheCandidats = new Map();
async function candidatsImages(a, prioritaire = true) {
  if (cacheCandidats.has(a.id)) return cacheCandidats.get(a.id);
  let liste = [];
  try { liste = await photosINat(a, prioritaire); } catch (e) { erreurs.set("animal:" + a.id, "iNaturalist : " + e.message); }
  try { liste = liste.concat(await photosWikipedia(a)); } catch {}
  cacheCandidats.set(a.id, liste);
  return liste;
}

async function urlsImageAnimal(a, prioritaire) {
  const local = fichierLocal("animaux", a.id, [".jpg", ".jpeg", ".png", ".webp"]);
  if (local) return ["file:" + local];
  const i = choixImages[a.id] || 0;
  if (!i) {
    // photo n°1 : la photo de référence de l'espèce sur iNaturalist (une seule requête)
    try { const t = await taxonINat(a, prioritaire); if (t && t.photo) return t.photo.urls; }
    catch (e) { erreurs.set("animal:" + a.id, "iNaturalist : " + e.message); }
  }
  const liste = await candidatsImages(a, prioritaire);
  return liste.length ? liste[i % liste.length].urls : null;
}

async function urlsCri(a, prioritaire) {
  const local = fichierLocal("cris", a.id, [".mp3", ".ogg", ".wav", ".m4a"]);
  if (local) return ["file:" + local];
  if (liensCris[a.id]) return [liensCris[a.id]];          // lien précis enregistré (ou collé à la main)
  const essais = [];
  for (const [nom, f] of [["iNaturalist", () => sonINat(a, prioritaire)], ["Wikimedia Commons", () => criCommons(a)]]) {
    try {
      const urls = await f();
      liensCris[a.id] = urls[0];
      ecrireJson("liens-cris.json", liensCris);
      return urls;
    } catch (e) { essais.push(nom + " : " + e.message); }
  }
  erreurs.set("cri:" + a.id, essais.join(" | "));
  return null;
}

async function urlsMedia(m, prioritaire = true) {
  const cle = cleMedia(m);
  if (cacheUrls.has(cle)) return cacheUrls.get(cle);
  let urls = null;
  if (m.source === "drapeau") {
    const local = fichierLocal("drapeaux", m.code, [".png", ".svg", ".jpg"]);
    urls = [local ? "file:" + local : `https://flagcdn.com/w640/${m.code}.png`];
  } else if (m.source === "personne") {
    urls = await urlsPersonne(PERSONNES_PAR_ID.get(m.personne));
    if (!urls) cacheUrls.set(cle, null);   // on ne réessaie pas pendant cette session (la partie saute la question)
  } else {
    const a = ANIMAUX.find(x => x.id === m.animal);
    urls = m.source === "cri" ? await urlsCri(a, prioritaire) : await urlsImageAnimal(a, prioritaire);
  }
  if (urls) cacheUrls.set(cle, urls);
  else console.warn("Média introuvable :", cle, erreurs.get(cle) || "");
  return urls;
}

async function mediaDisponible(m, prioritaire) {
  if (!m || process.env.SANS_RESEAU) return true;   // SANS_RESEAU : utilisé par les tests
  try { return !!(await urlsMedia(m, prioritaire)); } catch (e) { erreurs.set(cleMedia(m), e.message); return false; }
}

const TYPES = { ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".oga": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".mp4": "audio/mp4", ".aac": "audio/aac", ".flac": "audio/flac", ".webm": "audio/webm" };

async function telecharger(urls) {
  let derniere = "aucun lien";
  for (const u of urls) {
    try {
      if (u.startsWith("file:")) {
        const f = u.slice(5);
        return { type: TYPES[path.extname(f).toLowerCase()] || "application/octet-stream", buf: fs.readFileSync(f) };
      }
      const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (!r.ok) { derniere = "HTTP " + r.status + " sur " + new URL(u).host; continue; }
      const ext = path.extname(new URL(u).pathname).toLowerCase();
      let type = r.headers.get("content-type") || "";
      if (!type || /octet-stream|binary/.test(type)) type = TYPES[ext] || "application/octet-stream";
      return { type, buf: Buffer.from(await r.arrayBuffer()) };
    } catch (e) { derniere = e.message; }
  }
  throw new Error("téléchargement impossible (" + derniere + ")");
}
function memoriser(cle, res) {
  if (cacheOctets.size > 400) cacheOctets.delete(cacheOctets.keys().next().value);
  cacheOctets.set(cle, res);
  return res;
}

async function octetsMedia(m) {
  const cle = cleMedia(m);
  if (cacheOctets.has(cle)) return cacheOctets.get(cle);
  const urls = await urlsMedia(m);
  if (!urls) throw new Error("introuvable : " + (erreurs.get(cle) || "aucune source"));
  try { return memoriser(cle, await telecharger(urls)); }
  catch (e) {
    // lien enregistré mort : on l'oublie pour en chercher un autre la prochaine fois
    if (m.source === "cri" && liensCris[m.animal]) { delete liensCris[m.animal]; ecrireJson("liens-cris.json", liensCris); }
    cacheUrls.delete(cle);
    erreurs.set(cle, e.message);
    throw e;
  }
}

// Télécharge à l'avance les médias d'une partie
async function prechargerMedias(paquet) {
  for (const e of paquet) if (e.media) { try { await octetsMedia(e.media); } catch {} }
}

// Préchargement lent en tâche de fond de toutes les photos et de tous les cris (enregistré sur le disque)
async function prechauffer() {
  // photos des personnes (Wikipédia, rapide) : 3 à la fois
  const fileP = PERSONNES.filter(p => !cacheDisque.personnes[p.id] && !fichierLocal("personnes", p.id, [".jpg", ".jpeg", ".png", ".webp"]));
  const ouvrier = async () => { for (let p; (p = fileP.shift());) { try { await urlsPersonne(p); } catch {} } };
  await Promise.all([ouvrier(), ouvrier(), ouvrier()]);
  for (const a of ANIMAUX) {
    try { await urlsImageAnimal(a, false); } catch {}
  }
}

// ----- galerie -----
async function changerImage(id, sens) {
  const a = ANIMAUX.find(x => x.id === id);
  if (!a) throw new Error("animal inconnu");
  const liste = await candidatsImages(a);
  if (!liste.length) throw new Error("aucune photo trouvée");
  const i = (((choixImages[id] || 0) + (sens < 0 ? -1 : 1)) % liste.length + liste.length) % liste.length;
  if (i) choixImages[id] = i; else delete choixImages[id];
  fs.writeFileSync(path.join(__dirname, "choix-images.json"), JSON.stringify(choixImages, null, 2));
  const cle = "animal:" + id;
  cacheUrls.delete(cle); cacheOctets.delete(cle);
  return { index: i, total: liste.length, credit: liste[i].credit || "" };
}
async function infoImage(id) {
  const a = ANIMAUX.find(x => x.id === id);
  const liste = a ? await candidatsImages(a) : [];
  const i = liste.length ? (choixImages[id] || 0) % liste.length : 0;
  return { index: i, total: liste.length, credit: liste.length ? liste[i].credit || "" : "" };
}
async function octetsGalerie(id, i) {
  const a = ANIMAUX.find(x => x.id === id);
  if (!a) throw new Error("animal inconnu");
  const local = fichierLocal("animaux", a.id, [".jpg", ".jpeg", ".png", ".webp"]);
  if (local) return telecharger(["file:" + local]);
  const cle = `galerie:${id}:${i}`;
  if (cacheOctets.has(cle)) return cacheOctets.get(cle);
  let urls;
  if (!i) { try { const t = await taxonINat(a); if (t && t.photo) urls = t.photo.urls; } catch {} }
  if (!urls) {
    const liste = await candidatsImages(a);
    if (!liste.length) throw new Error("aucune photo");
    urls = liste[((i % liste.length) + liste.length) % liste.length].urls;
  }
  return memoriser(cle, await telecharger(urls));
}
const listeGalerie = () => ANIMAUX.map(a => ({ id: a.id, nom: a.nom, rare: a.rare, choisi: choixImages[a.id] || 0 }));

// ----- catalogue / réglages -----
const catalogue = () => CATALOGUE.map(c => ({ id: c.id, nom: c.nom, desc: c.desc, equipe: !!c.equipe, sous: c.sous.map(s => ({ id: s.id, nom: s.nom, desc: s.desc, n: s.n, defaut: s.defaut })) }));
function validerChoix(choix) {
  const propre = {};
  for (const c of CATALOGUE) {
    const sous = Array.isArray(choix && choix[c.id]) ? choix[c.id].filter(s => c.sous.some(x => x.id === s)) : [];
    if (sous.length) propre[c.id] = [...new Set(sous)];
  }
  return propre;
}
// Par défaut : seulement les drapeaux des 6 régions (l'hôte coche le reste)
const choixParDefaut = () => ({ drapeaux: CATALOGUE[0].sous.filter(s => s.defaut).map(s => s.id) });

module.exports = {
  catalogue, construirePaquet, noterApparition, retiree, bannir, bannissable, octetsMedia, prechargerMedias, prechauffer, validerChoix, choixParDefaut,
  urlsMedia, noterElement, detailElement, texteReponse, erreurs, cleMedia,
  octetsGalerie, changerImage, infoImage, listeGalerie,
  ANIMAUX, QUESTIONS_GROUPES, STRUCTURES, BASES_POOL, ESPECES_POOL, PERSONNES, CATALOGUE, sourcesDe
};
