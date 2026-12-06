// Assemble toutes les banques de questions en catégories jouables.
// Chaque catégorie : { id, nom, desc, sous: [{ id, nom, desc, defaut, n, fabrique() }] }
//   fabrique() renvoie une liste de « groupes » d'éléments (les groupes sont tirés à parts égales).
const P = require("./personnes");
const F = require("./films");
const S = require("./scolaire");
const A = require("./autres");
const FUN = require("./fun");
const PIEGES = require("./pieges");
const LISTES = require("./listes");
const { CAPITALES } = require("./capitales");
const { genererMaths } = require("./maths");
const { PAYS } = require("../pays");

const sansAccent = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const slug = t => sansAccent(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const liste = t => String(t || "").split(";").map(x => x.trim()).filter(Boolean);

// ---------- lecture des lignes ----------
function lignes(texte) { return texte.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("//")); }

function parserQuestions(texte) {
  return lignes(texte).map(l => {
    const [q, bons, pieges, detail] = l.split("|").map(x => x.trim());
    if (!q || !bons) throw new Error("Ligne de question incorrecte : " + l);
    return { q, bons: liste(bons), pieges: liste(pieges), detail: detail || null };
  });
}

function parserPersonnes(texte, sousId) {
  return lignes(texte).map(l => {
    const [prenom, nom, wiki, prenomsAlt, nomsAlt] = l.split("|").map(x => x.trim());
    if (!prenom || !nom) throw new Error("Ligne de personne incorrecte : " + l);
    return { id: slug(prenom + " " + nom), prenom, nom, wiki: wiki || null, prenomsAlt: liste(prenomsAlt), nomsAlt: liste(nomsAlt), sous: sousId };
  });
}

// ---------- personnes connues ----------
// `mots` : mots qu'on doit retrouver dans la fiche Wikipédia pour être sûr que la photo est celle de la bonne personne.
const SOUS_PERSONNES = [
  { id: "sports", nom: "Sport", desc: "Football, tennis, basket, F1, cyclisme…", texte: P.SPORTS, mot: "sportif",
    mots: /sport|foot|tennis|basket|pilote|nageu|nage|athl|cycl|rugby|judo|boxe|boxeu|golf|gymnast|ski|biathl|handball|hockey|champion|olymp|lutte|driver|player|swimmer|athlete|cyclist|boxer|footballer|racing|motard|moto|rider|gymnast|quarterback/i },
  { id: "acteurs", nom: "Acteurs et actrices", desc: "Cinéma français et international", texte: P.ACTEURS, mot: "acteur",
    mots: /acteur|actrice|comédien|comédienne|réalisateur|cinéma|film|humoriste|actor|actress|comedian|filmmaker|director|artiste/i },
  { id: "histoire", nom: "Histoire", desc: "Rois, présidents, explorateurs, grandes figures", texte: P.HISTOIRE, mot: "",
    mots: /roi|reine|empereur|impératrice|président|premier ministre|général|homme d'état|femme d'état|homme politique|femme politique|explorat|navigat|résistant|militaire|philosoph|révolution|pape|pharaon|king|queen|emperor|empress|president|prime minister|general|statesman|explorer|navigator|politician|leader|activist|militant|dirigeant|ingénieur|inventeur|écrivain|ministre|conquérant|sainte|saint|héroïne|héros|avocat|activiste/i },
  { id: "musique", nom: "Musique", desc: "Chanteurs, groupes, compositeurs", texte: P.MUSIQUE, mot: "chanteur",
    mots: /chant|musicien|compositeur|pianiste|guitar|rappeu|auteur-compositeur|interprète|artiste|violon|dj|producteur|singer|musician|rapper|composer|songwriter|pianist|guitarist|band|vocal/i },
  { id: "sciences", nom: "Sciences et inventions", desc: "Savants, inventeurs, astronautes", texte: P.SCIENCES, mot: "scientifique",
    mots: /physicien|chimiste|scientifique|mathématicien|biologiste|inventeur|astronome|astronaute|cosmonaute|médecin|ingénieur|naturaliste|entrepreneur|informaticien|philosophe|océanograph|explorat|ethologue|primatolog|physicist|chemist|scientist|mathematician|inventor|astronomer|astronaut|engineer|biologist|physician|entrepreneur|computer|cofounder|co-fondateur|fondateur|innovateur|industriel|cinéaste|astrophysicien|neurologue|psychanalyste|chercheu|prix nobel|savant/i },
  { id: "arts", nom: "Art, littérature et cinéma", desc: "Écrivains, peintres, réalisateurs", texte: P.ART, mot: "artiste",
    mots: /écrivain|poète|poétesse|peintre|sculpt|romancier|romancière|dramaturge|auteur|artiste|architecte|dessinateur|illustrat|cinéaste|réalisateur|producteur|photographe|scénariste|écrivaine|writer|poet|painter|novelist|playwright|artist|architect|director|filmmaker|illustrator|cartoonist|animateur|mangaka|conteur|humoriste|essayiste|philosophe/i }
];

const PERSONNES = [];                       // toutes les personnes
const PERSONNES_PAR_ID = new Map();
for (const s of SOUS_PERSONNES) {
  s.personnes = parserPersonnes(s.texte, s.id);
  for (const p of s.personnes) {
    if (PERSONNES_PAR_ID.has(p.id)) throw new Error("Personne en double : " + p.id);
    p.mots = s.mots; p.mot = s.mot;
    PERSONNES_PAR_ID.set(p.id, p);
    PERSONNES.push(p);
  }
}
const NOMS_COMPLETS = PERSONNES.flatMap(p => [`${p.prenom} ${p.nom}`]);
const TOUS_PRENOMS = [...new Set(PERSONNES.flatMap(p => [p.prenom, ...p.prenomsAlt]))];
const TOUS_NOMS = [...new Set(PERSONNES.flatMap(p => [p.nom, ...p.nomsAlt]))];

const DETAIL_SOUS = { sports: "Sportif / sportive", acteurs: "Acteur ou actrice", histoire: "Personnage historique", musique: "Artiste musical", sciences: "Scientifique ou inventeur", arts: "Artiste, écrivain ou cinéaste" };
function elementPersonne(p, nomSous) {
  const complet = `${p.prenom} ${p.nom}`;
  return {
    cle: "personne:" + p.id, groupe: "personne:" + p.id, type: "Personnes · " + nomSous,
    detail: DETAIL_SOUS[p.sous] || "Personnalité connue",
    consigne: "Qui est cette personne ?",
    precision: "Deux cases : le prénom, puis le nom (0,5 point chacune).",
    media: { genre: "image", source: "personne", personne: p.id },
    bons: [complet, ...p.prenomsAlt.flatMap(a => [`${a} ${p.nom}`]), ...p.nomsAlt.map(n => `${p.prenom} ${n}`)],
    autres: NOMS_COMPLETS, reponse: complet,
    structure: { bases: [p.prenom, ...p.prenomsAlt], especes: [p.nom, ...p.nomsAlt], lien: "", poolA: TOUS_PRENOMS, poolB: TOUS_NOMS, etiquettes: ["prénom", "nom"] },
    saisie: { double: true, lien: "", etiquettes: ["Prénom", "Nom"], exemples: ["Prénom…", "Nom de famille…"] }
  };
}

// ---------- questions écrites ----------
function elementsQuestions(sousId, type, items, extra = {}) {
  const pool = [...new Set(items.flatMap(it => [...it.bons, ...(it.pieges || [])]))];
  return items.map((it, i) => ({
    cle: `${sousId}:${extra.prefixe || ""}${i}`, groupe: `${sousId}:${extra.prefixe || ""}${i}`, type,
    consigne: it.q, sujet: it.sujet || null,
    bons: it.bons, autres: [...pool, ...(it.pieges || [])], reponse: it.bons[0], media: null,
    options: { court: 3, chiffres: true },
    bonusSecondes: it.dur ? 5 : 0
  }));
}

// ---------- estimations : un nombre à deviner, plus on est proche plus on gagne de points ----------
function elementsEstimation(sousId, texte) {
  return lignes(texte).map((l, i) => {
    const [q, v, unite, detail] = l.split("|").map(x => x.trim());
    const cle = `estim:${sousId}:${i}`;
    return { cle, groupe: cle, type: "Estimation", consigne: `${q} (réponds en ${unite})`, sujet: null,
      estimation: { valeur: Number(v), unite }, bons: [], autres: [], reponse: `${String(v).replace(".", ",")} ${unite}`,
      media: null, options: {}, detail, bonusSecondes: 5 };
  });
}
const nbEstim = t => lignes(t).length;

// capitales qui portent (presque) le même nom que leur pays : trop faciles, retirées
const CAPITALE_MEME_NOM = new Set(["dj", "gt", "kw", "lu", "mc", "pa", "sm", "sg", "sv", "st", "va"]);
// questions pièges : la réponse tentante (pieges) fait perdre 1 point
function elementsPieges(sousId, type, items) {
  const pool = [...new Set(items.flatMap(it => [...it.bons, ...it.pieges]))];
  return items.map((it, i) => ({
    cle: `${sousId}:${i}`, groupe: `${sousId}:${i}`, type, consigne: it.q, sujet: null,
    bons: it.bons, fatals: it.pieges, autres: pool, reponse: it.bons[0], media: null, detail: it.detail,
    options: { court: 3, chiffres: true }, bonusSecondes: 0
  }));
}

// listes à réponses multiples : réponses de la plus facile (0,25 pt) à la plus difficile (0,5 pt)
function parserListes(texte) {
  const res = []; let cur = null;
  for (const l of lignes(texte)) {
    if (l.startsWith("# ")) { cur = { titre: l.slice(2).trim(), items: [] }; res.push(cur); }
    else if (cur) cur.items.push(liste(l));
  }
  return res;
}
function elementsListes(sousId, texte) {
  return parserListes(texte).map((L, i) => {
    const n = L.items.length;
    const items = L.items.map((bons, k) => ({ reponse: bons[0], bons, points: Math.round((0.25 + 0.25 * (n > 1 ? k / (n - 1) : 1)) * 20) / 20 }));
    const cle = `liste:${sousId}:${i}`;
    return { cle, groupe: cle, type: "Listes · " + (sousId === "monde" ? "Monde" : sousId === "divertissement" ? "Divertissement" : "Sciences"),
      consigne: L.titre, sujet: null, liste: { items }, bons: [], autres: [], reponse: items.map((x, k) => `${k + 1}. ${x.reponse}`).join(" · "),
      media: null, duree: 60, bonusSecondes: 0, detail: `${n} réponses à trouver, de 0,25 à 0,5 pt chacune` };
  });
}
const nbListes = t => parserListes(t).length;

function capitales() {
  const lignesCap = lignes(CAPITALES).map(l => { const [code, ...reste] = l.split(" "); return [code, liste(reste.join(" "))]; });
  const parCode = new Map(PAYS.map(p => [p[0], p]));
  const toutes = lignesCap.flatMap(([, v]) => v);
  const elements = [];
  for (const [code, bons] of lignesCap) {
    const pays = parCode.get(code);
    if (!pays || !bons.length || CAPITALE_MEME_NOM.has(code)) continue;
    elements.push({
      cle: "capitale:" + code, groupe: "capitale:" + code, type: "Scolaire · Géographie",
      consigne: "Quelle est la capitale de ce pays ?", sujet: pays[1],
      bons, autres: toutes, reponse: bons[0], media: null, options: { court: 3, chiffres: true }, bonusSecondes: 0
    });
  }
  return elements;
}

// ---------- catalogue ----------
const parse = t => parserQuestions(t);
const BANQUES = {
  anime: parse(F.ANIME), serie: parse(F.SERIES), film: parse(F.FILMS), dessin: parse(F.DESSINS),
  francais: parse(S.FRANCAIS), histoire: parse(S.HISTOIRE), geo: parse(S.GEOGRAPHIE), culture: parse(S.CULTURE),
  mathsMain: parse(S.MATHS), mathsAuto: genererMaths(),
  cliches: parse(PIEGES.CLICHES), evidences: parse(PIEGES.EVIDENCES), vraifaux: parse(FUN.VRAIFAUX), emojis: parse(FUN.EMOJIS), expressions: parse(FUN.EXPRESSIONS),
  sciences: parse(A.SCIENCES), sport: parse(A.SPORT), jeux: parse(A.JEUX)
};
const nbCapitales = capitales().length;

const CATEGORIES = [
  {
    id: "personnes", nom: "Personnes connues", desc: "Reconnais la personne sur la photo : prénom + nom (0,5 pt chacun).",
    sous: SOUS_PERSONNES.map(s => ({
      id: s.id, nom: s.nom, desc: s.desc, defaut: true, n: s.personnes.length,
      fabrique: () => [s.personnes.map(p => elementPersonne(p, s.nom))]
    }))
  },
  {
    id: "films", nom: "Films et séries", desc: "Questions sur les séries, films et dessins animés.",
    sous: [
      { id: "serie", nom: "Séries", desc: "Netflix, séries cultes, séries françaises", defaut: true, n: BANQUES.serie.length, fabrique: () => [elementsQuestions("serie", "Films · Séries", BANQUES.serie)] },
      { id: "film", nom: "Films", desc: "Cinéma français et américain", defaut: true, n: BANQUES.film.length, fabrique: () => [elementsQuestions("film", "Films · Cinéma", BANQUES.film)] },
      { id: "dessin", nom: "Dessins animés", desc: "Disney, Pixar, BD animées, cartoons", defaut: true, n: BANQUES.dessin.length, fabrique: () => [elementsQuestions("dessin", "Films · Dessin animé", BANQUES.dessin)] }
    ]
  },
  {
    id: "scolaire", nom: "Matières scolaires", desc: "Maths, français, histoire, géographie, culture générale.",
    sous: [
      { id: "maths", nom: "Maths", desc: "Calcul mental, géométrie, vocabulaire", defaut: true, n: BANQUES.mathsMain.length + BANQUES.mathsAuto.length,
        fabrique: () => [elementsQuestions("maths", "Scolaire · Maths", BANQUES.mathsAuto, { prefixe: "a" }), elementsQuestions("maths", "Scolaire · Maths", BANQUES.mathsMain, { prefixe: "m" })] },
      { id: "francais", nom: "Français", desc: "Orthographe, conjugaison, littérature, proverbes", defaut: true, n: BANQUES.francais.length, fabrique: () => [elementsQuestions("francais", "Scolaire · Français", BANQUES.francais)] },
      { id: "histoire", nom: "Histoire", desc: "Dates et grands événements", defaut: true, n: BANQUES.histoire.length, fabrique: () => [elementsQuestions("histoire", "Scolaire · Histoire", BANQUES.histoire)] },
      { id: "geographie", nom: "Géographie", desc: "Capitales, fleuves, montagnes, départements", defaut: true, n: BANQUES.geo.length + nbCapitales,
        fabrique: () => [elementsQuestions("geo", "Scolaire · Géographie", BANQUES.geo), capitales()] },
      { id: "culture", nom: "Culture générale", desc: "Tout ce qui ne rentre pas ailleurs", defaut: true, n: BANQUES.culture.length, fabrique: () => [elementsQuestions("culture", "Scolaire · Culture générale", BANQUES.culture)] }
    ]
  },
  {
    id: "autres", nom: "Autres thèmes", desc: "Sciences, sport et jeux vidéo.",
    sous: [
      { id: "sciences", nom: "Sciences et nature", desc: "Physique, chimie, espace, corps humain", defaut: true, n: BANQUES.sciences.length, fabrique: () => [elementsQuestions("sciences", "Sciences · Nature", BANQUES.sciences)] },
      { id: "sport", nom: "Sport (questions)", desc: "Règles, records, compétitions", defaut: true, n: BANQUES.sport.length, fabrique: () => [elementsQuestions("sport", "Sport · Questions", BANQUES.sport)] },
      { id: "jeux", nom: "Jeux vidéo", desc: "Mario, Zelda, Minecraft, consoles…", defaut: true, n: BANQUES.jeux.length, fabrique: () => [elementsQuestions("jeux", "Jeux vidéo", BANQUES.jeux)] }
    ]
  }
];

// ---------- anagrammes (générés, mélange identique pour tous grâce à une graine) ----------
function anagrammes() {
  let a = 12345;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mots = [...new Set(FUN.MOTS)];
  const pool = mots;
  return mots.map((m, i) => {
    let l = [...m.toUpperCase()], v = m.toUpperCase();
    for (let k = 0; k < 20 && v === m.toUpperCase(); k++) { for (let j = l.length - 1; j > 0; j--) { const x = Math.floor(r() * (j + 1)); [l[j], l[x]] = [l[x], l[j]]; } v = l.join(""); }
    return { cle: "anagramme:" + slug(m), groupe: "anagramme:" + slug(m), type: "Fun · Anagramme", consigne: "Remets les lettres dans l'ordre : quel est ce mot ?", sujet: [...v].join(" "),
      bons: [m], autres: pool, reponse: m, media: null, options: { court: 3, chiffres: true }, bonusSecondes: 10, detail: "Anagramme (" + m.length + " lettres)" };
  });
}

// ---------- mini-jeux ----------
// Chaque manche « mini-jeu » : explication, tout le monde clique « OK », puis le jeu se lance. Classement → points selon le nombre de joueurs.
const MINIJEUX = {
  frappe: { nom: "Frappe rapide", type: "Mini-jeux · Frappe rapide", detail: "Frappe rapide : le plus de mots recopiés en 45 secondes", desc: "Recopie le plus de mots possible en 45 s." },
  morpion: { nom: "Morpion", type: "Mini-jeux · Morpion", detail: "Morpion : 3 parties, victoire = 2 pts, nul = 1 pt", desc: "3 parties de morpion contre d'autres joueurs (ou un robot si on est en nombre impair)." },
  chasse: { nom: "Chasse au monstre", type: "Mini-jeux · Chasse au monstre", detail: "Chasse au monstre : survivre le plus longtemps dans le labyrinthe", desc: "Style Pac-Man : un monstre de plus en plus rapide (avec feintes et ruées) te course dans un labyrinthe." },
  chasse2: { nom: "Chasse au monstre (un joueur = le monstre)", type: "Mini-jeux · Monstre joueur", detail: "Monstre joueur : un joueur incarne le monstre, les autres survivent", desc: "Un des joueurs devient le monstre et traque les autres dans le labyrinthe (il change à chaque manche)." },
  paires: { nom: "Paires", type: "Mini-jeux · Paires", detail: "Paires : retrouver les 6 paires de cartes le plus vite possible", desc: "Memory : retrouve les 6 paires de cartes le plus vite possible (erreur = +1 s)." },
  fl: { nom: "Fuis la lave", type: "Mini-jeux · Fuis la lave", detail: "Fuis la lave : le dernier à tomber dans la lave gagne", desc: "Tape vite les flèches affichées, sinon ton personnage descend vers la lave (de plus en plus vite)." },
  asteroides: { nom: "Survie astéroïdes", type: "Mini-jeux · Survie astéroïdes", detail: "Survie astéroïdes : le vaisseau qui tient le plus longtemps gagne", desc: "Esquive les astéroïdes le plus longtemps possible." },
  duel: { nom: "Duel western", type: "Mini-jeux · Duel western", detail: "Duel western : le tireur le plus rapide gagne", desc: "Tire au signal : 5 duels, le plus rapide gagne." }
};
const REFLEXES = {
  cible: { nom: "Premier clic", type: "Réflexes · Premier clic", detail: "Premier clic : celui qui clique le plus vite sur la cible gagne", desc: "Une cible apparaît quelque part : clique dessus le plus vite possible (5 cibles)." },
  chaine: { nom: "Cibles en chaîne", type: "Réflexes · Cibles en chaîne", detail: "Cibles en chaîne : 15 cibles touchées le plus vite possible", desc: "Touche 15 cibles à la suite, le plus rapide gagne." },
  pile: { nom: "Pile à l'heure", type: "Réflexes · Pile à l'heure", detail: "Pile à l'heure : stopper le chrono au plus près du temps demandé", desc: "Clique au plus près du temps demandé (ex. 2,00 s), chrono caché à la fin." },
  taupes: { nom: "Taupes", type: "Réflexes · Taupes", detail: "Taupes : le plus de taupes touchées en 30 secondes", desc: "Tape les taupes qui sortent des trous pendant 30 s." },
  simon: { nom: "Simon", type: "Réflexes · Simon", detail: "Simon : répéter la plus longue suite de couleurs", desc: "Mémorise et répète une suite de couleurs de plus en plus longue." },
  calcul: { nom: "Calcul éclair", type: "Réflexes · Calcul éclair", detail: "Calcul éclair : 8 opérations résolues le plus vite possible", desc: "8 petits calculs de tête, le plus rapide gagne." },
  couleur: { nom: "Mot-couleur", type: "Réflexes · Mot-couleur", detail: "Mot-couleur : cliquer la couleur d'écriture, pas le mot lu", desc: "Clique la couleur dans laquelle le mot est écrit (pas ce qu'il dit !)." }
};
Object.assign(MINIJEUX, REFLEXES);
function elementsMiniJeu(id, defM, duel) {
  const m = defM || MINIJEUX[id], pre = duel ? "duel" : "mj";
  return Array.from({ length: 12 }, (_, i) => ({
    duel: !!duel,
    cle: `${pre}:${id}:${i}`, groupe: `${pre}:${id}:${i}`, type: m.type, consigne: "Mini-jeu : " + m.nom, minijeu: id, graine: 1000 + i * 7919 + id.length * 31,
    detail: m.detail, bons: [], autres: [], reponse: "", media: null, bonusSecondes: 0
  }));
}
CATEGORIES.push({
  id: "pieges", nom: "Pièges", desc: "Attention : une réponse tentante (cliché, préjugé, idée reçue) te fait PERDRE 1 point !",
  sous: [
    { id: "cliches", nom: "Clichés et préjugés", desc: "Ne tombe pas dans le cliché : la bonne réponse donne 1 pt, le piège −1 pt", defaut: true, n: BANQUES.cliches.length, fabrique: () => [elementsPieges("cliches", "Pièges · Clichés", BANQUES.cliches)] },
    { id: "evidences", nom: "Fausses évidences", desc: "Capitales et faits où la réponse qui vient en premier est fausse", defaut: true, n: BANQUES.evidences.length, fabrique: () => [elementsPieges("evidences", "Pièges · Fausses évidences", BANQUES.evidences)] }
  ]
});
const ESTIM = require("./estimation");
CATEGORIES.push({
  id: "estimation", nom: "Estimation", desc: "Estime une taille, un poids, une quantité ou une durée : le joueur le plus proche de la valeur gagne le plus de points (1 pt), puis ça descend.",
  sous: [
    { id: "tailles", nom: "Tailles et distances", desc: "Hauteur d'un monument, longueur d'un fleuve, distance…", defaut: true, n: nbEstim(ESTIM.TAILLES), fabrique: () => [elementsEstimation("tailles", ESTIM.TAILLES)] },
    { id: "poids", nom: "Poids et volumes", desc: "Combien pèse un éléphant ? Quel volume pour une piscine ?", defaut: true, n: nbEstim(ESTIM.POIDS), fabrique: () => [elementsEstimation("poids", ESTIM.POIDS)] },
    { id: "quantites", nom: "Quantités et populations", desc: "Habitants, os, touches, marches…", defaut: true, n: nbEstim(ESTIM.QUANTITES), fabrique: () => [elementsEstimation("quantites", ESTIM.QUANTITES)] },
    { id: "temps", nom: "Vitesses, températures et durées", desc: "Vitesse de la lumière, âge de la Terre, records…", defaut: true, n: nbEstim(ESTIM.TEMPS), fabrique: () => [elementsEstimation("temps", ESTIM.TEMPS)] }
  ]
});
CATEGORIES.push({
  id: "listes", nom: "Listes à compléter", desc: "Plusieurs réponses à trouver en 60 s : chacune vaut de 0,25 pt (facile) à 0,5 pt (difficile), et une fois trouvée elle n'est plus disponible pour les autres.",
  sous: [
    { id: "monde", nom: "Monde et géographie", desc: "Planètes, océans, pays, villes…", defaut: true, n: nbListes(LISTES.MONDE), fabrique: () => [elementsListes("monde", LISTES.MONDE)] },
    { id: "divertissement", nom: "Divertissement", desc: "Dessins animés, séries, cinéma, musique…", defaut: true, n: nbListes(LISTES.DIVERTISSEMENT), fabrique: () => [elementsListes("divertissement", LISTES.DIVERTISSEMENT)] },
    { id: "science", nom: "Sciences et culture", desc: "Couleurs, notes, gaz, sens…", defaut: true, n: nbListes(LISTES.SCIENCE), fabrique: () => [elementsListes("science", LISTES.SCIENCE)] }
  ]
});
CATEGORIES.push({
  id: "fun", nom: "Fun", desc: "Vrai ou faux, devinettes en émojis, expressions à compléter, anagrammes.",
  sous: [
    { id: "vraifaux", nom: "Vrai ou faux", desc: "Idées reçues et vérités surprenantes (réponds « vrai » ou « faux »)", defaut: true, n: BANQUES.vraifaux.length, fabrique: () => [elementsQuestions("vraifaux", "Fun · Vrai ou faux", BANQUES.vraifaux)] },
    { id: "emojis", nom: "Devinettes en émojis", desc: "Films, dessins animés, pays, jeux… racontés en émojis", defaut: true, n: BANQUES.emojis.length, fabrique: () => [elementsQuestions("emojis", "Fun · Émojis", BANQUES.emojis)] },
    { id: "expressions", nom: "Expressions et proverbes", desc: "Complète l'expression française", defaut: true, n: BANQUES.expressions.length, fabrique: () => [elementsQuestions("expressions", "Fun · Expressions", BANQUES.expressions)] },
    { id: "anagrammes", nom: "Anagrammes", desc: "Retrouve le mot dont les lettres sont mélangées", defaut: true, n: FUN.MOTS.length, fabrique: () => [anagrammes()] }
  ]
});
CATEGORIES.push({
  id: "minijeux", nom: "Mini-jeux", desc: "Parties rapides à jouer ensemble : le classement donne les points (solo ou à plusieurs).",
  sous: ["frappe", "asteroides", "fl", "chasse", "chasse2", "paires", "morpion", "duel"].map(k => [k, MINIJEUX[k]]).map(([id, m]) => ({ id, nom: m.nom, desc: m.desc, defaut: true, n: 12, fabrique: () => [elementsMiniJeu(id)] }))
});

// ---------- casse-têtes : se jouent contre la montre, chaque erreur ajoute des secondes ----------
const TETES = {
  suite: { nom: "Suite logique", type: "Casse-têtes · Suite logique", detail: "Suite logique : 6 suites de nombres à compléter le plus vite possible", desc: "Trouve le nombre qui suit dans 6 suites logiques." },
  intrus: { nom: "Trouve l'intrus", type: "Casse-têtes · Trouve l'intrus", detail: "Trouve l'intrus : repérer la case différente dans 8 grilles", desc: "Dans une grille de symboles quasi identiques, trouve celui qui est différent (8 grilles)." },
  anagramme: { nom: "Mots mélangés", type: "Casse-têtes · Mots mélangés", detail: "Mots mélangés : retrouver 5 mots dont les lettres sont mélangées", desc: "Remets les lettres dans l'ordre pour retrouver 5 mots." },
  ordre: { nom: "Ordre croissant", type: "Casse-têtes · Ordre croissant", detail: "Ordre croissant : cliquer les nombres de 1 à 16 dans l'ordre", desc: "Clique les nombres de 1 à 16, dispersés dans une grille, dans l'ordre." },
  comparer: { nom: "Le plus grand résultat", type: "Casse-têtes · Le plus grand", detail: "Le plus grand résultat : choisir le calcul qui donne le plus grand nombre (10 duels de calculs)", desc: "Deux calculs s'affichent : clique celui dont le résultat est le plus grand (10 fois)." },
  compte: { nom: "Compte vite", type: "Casse-têtes · Compte vite", detail: "Compte vite : compter un symbole dans un nuage affiché 2,5 s", desc: "Un nuage de symboles s'affiche 2,5 s : combien y a-t-il d'un symbole donné ? (6 fois)" },
  code: { nom: "Code secret", type: "Casse-têtes · Code secret", detail: "Code secret : trouver un code à 3 chiffres avec des indices (Mastermind)", desc: "Trouve le code secret à 3 chiffres grâce aux indices ● et ○ (type Mastermind)." }
};
Object.assign(MINIJEUX, TETES);
CATEGORIES.push({
  id: "tetes", nom: "Casse-têtes", desc: "Brain teasers contre la montre : logique, observation, mots, calcul… le plus rapide (avec le moins d'erreurs) gagne.",
  sous: Object.entries(TETES).map(([id, m]) => ({ id, nom: m.nom, desc: m.desc, defaut: true, n: 12, fabrique: () => [elementsMiniJeu(id)] }))
});

CATEGORIES.push({
  id: "reflexes", nom: "Réflexes", desc: "Épreuves de rapidité et de précision : le plus rapide / le plus précis gagne.",
  sous: Object.entries(REFLEXES).map(([id, m]) => ({ id, nom: m.nom, desc: m.desc, defaut: true, n: 12, fabrique: () => [elementsMiniJeu(id)] }))
});

// ---------- duels : 2 joueurs s'affrontent, le gagnant vole 1 point au perdant ----------
const DUELS = {
  paires: { nom: "Duel de paires", type: "Duels · Paires", detail: "Duel de paires : le plus rapide à retrouver les paires", desc: "Même jeu de cartes pour les deux, le plus rapide l'emporte." },
  morpion: { nom: "Duel de morpion", type: "Duels · Morpion", detail: "Duel de morpion : 3 parties face à face", desc: "3 parties de morpion face à face." },
  duel: { nom: "Duel éclair", type: "Duels · Duel éclair", detail: "Duel éclair : le plus rapide au signal", desc: "Au signal, tire le plus vite : 5 manches." },
  corde: { nom: "Tir à la corde", type: "Duels · Tir à la corde", detail: "Tir à la corde : le plus de coups en 10 secondes", desc: "Martèle Espace (ou clique) le plus de fois possible en 10 s." },
  cible: { nom: "Duel de cibles", type: "Duels · Duel de cibles", detail: "Duel de cibles : le plus rapide sur 5 cibles", desc: "5 cibles à toucher, le plus rapide l'emporte." },
  pile: { nom: "Duel de précision", type: "Duels · Duel de précision", detail: "Duel de précision : le plus proche du temps demandé", desc: "Stoppe le chrono au plus près du temps demandé." },
  taupes: { nom: "Duel de taupes", type: "Duels · Duel de taupes", detail: "Duel de taupes : le plus de taupes touchées", desc: "Même taupes pour les deux, le plus de touches l'emporte." },
  simon: { nom: "Duel Simon", type: "Duels · Duel Simon", detail: "Duel Simon : la plus longue suite mémorisée", desc: "Qui retient la plus longue suite de couleurs ?" },
  calcul: { nom: "Duel de calcul", type: "Duels · Duel de calcul", detail: "Duel de calcul : 8 opérations, le plus rapide gagne", desc: "8 calculs de tête, le plus rapide l'emporte." },
  couleur: { nom: "Duel mot-couleur", type: "Duels · Duel mot-couleur", detail: "Duel mot-couleur : la couleur d'écriture, vite et sans erreur", desc: "Clique la couleur d'écriture des mots, sans te tromper." }
};
CATEGORIES.push({
  id: "duels", nom: "Duels", desc: "Deux joueurs s'affrontent devant les autres : le gagnant vole 1 point au perdant ! (seul : épreuve normale)",
  sous: Object.entries(DUELS).map(([id, m]) => ({ id, nom: m.nom, desc: m.desc, defaut: true, n: 12, fabrique: () => [elementsMiniJeu(id, m, true)] }))
});

// ---------- équipes : 2 équipes (rouge / bleue), seulement avec un nombre pair de joueurs ----------
const EQUIPES = {
  dessin: { nom: "Dessin en équipe", type: "Équipes · Dessin", detail: "Dessin en équipe : l'équipe qui fait deviner le plus de mots gagne", desc: "Un joueur dessine (trait noir), ses coéquipiers devinent : l'équipe qui trouve le plus de mots gagne (à partir de 4 joueurs)." },
  taupes: { nom: "Taupes en équipe", type: "Équipes · Taupes", detail: "Taupes en équipe : total des taupes touchées par l'équipe", desc: "Tout le monde tape des taupes : on additionne les scores de l'équipe." },
  calcul: { nom: "Calcul éclair en équipe", type: "Équipes · Calcul éclair", detail: "Calcul éclair en équipe : temps total de l'équipe", desc: "8 calculs chacun : l'équipe au temps total le plus court gagne." },
  frappe: { nom: "Frappe rapide en équipe", type: "Équipes · Frappe rapide", detail: "Frappe rapide en équipe : total des mots recopiés", desc: "Recopie un maximum de mots : on additionne les scores de l'équipe." }
};
CATEGORIES.push({
  id: "equipes", equipe: true, nom: "Équipes", desc: "Équipe contre équipe (rouge / bleue, tirées au sort) : nombre de joueurs PAIR uniquement. L'équipe gagnante marque 1 pt par joueur.",
  sous: Object.entries(EQUIPES).map(([id, m]) => ({ id, nom: m.nom, desc: m.desc, defaut: true, n: 12, fabrique: () => [elementsMiniJeu(id, m).map(e => ({ ...e, equipe: true, cle: "eq" + e.cle, groupe: "eq" + e.groupe }))] }))
});

module.exports = { CATEGORIES, PERSONNES, PERSONNES_PAR_ID, TOUS_PRENOMS, TOUS_NOMS, BANQUES, parserQuestions };
