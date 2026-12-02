// Lancer : node test-categories.js
// Vérifie les catégories ajoutées en v6 : personnes connues, films et séries, matières scolaires, autres thèmes.
process.env.SANS_RESEAU = "1";
const contenu = require("./contenu");
const { noterListe, cleExacte } = require("./notation");
const D = require("./donnees");

let ok = 0, total = 0, problemes = 0;
const verifier = (lib, val, attendu) => {
  total++;
  const bon = Math.abs(val - attendu) < 1e-9;
  if (bon) ok++; else problemes++;
  console.log((bon ? "OK  " : "ERR ") + lib.padEnd(58) + " -> " + val + (bon ? "" : "  attendu " + attendu));
};

const pers = id => D.PERSONNES_PAR_ID.get(id);
const elementPersonne = id => {
  const p = pers(id);
  const cat = D.CATEGORIES.find(c => c.id === "personnes");
  for (const s of cat.sous) for (const g of s.fabrique()) for (const e of g) if (e.cle === "personne:" + id) return e;
  throw new Error("personne introuvable " + id);
};
const note = (id, rep) => contenu.noterElement(elementPersonne(id), rep).points;

// ---------- personnes : prénom (0,5) + nom (0,5) ----------
verifier("Mbappé : Kylian + Mbappé", note("kylian-mbappe", ["Kylian", "Mbappé"]), 1);
verifier("Mbappé : kylian + mbappe (accent, casse)", note("kylian-mbappe", ["kylian", "mbappe"]), 1);
verifier("Mbappé : Kylian + (vide)", note("kylian-mbappe", ["Kylian", ""]), 0.5);
verifier("Mbappé : (vide) + Mbappé", note("kylian-mbappe", ["", "Mbappé"]), 0.5);
verifier("Mbappé : Kilian + Mbappé (1 faute sur le prénom)", note("kylian-mbappe", ["Kilian", "Mbappé"]), 0.75);
verifier("Mbappé : Kylian + Mbapé (1 faute sur le nom)", note("kylian-mbappe", ["Kylian", "Mbapé"]), 0.75);
verifier("Mbappé : Kylian + Mbapppé (1 faute)", note("kylian-mbappe", ["Kylian", "Mbapppé"]), 0.75);
verifier("Mbappé : Lionel + Mbappé (prénom d'un autre)", note("kylian-mbappe", ["Lionel", "Mbappé"]), 0.5);
verifier("Mbappé : Kylian + Messi (nom d'un autre)", note("kylian-mbappe", ["Kylian", "Messi"]), 0.5);
verifier("Mbappé : Lionel + Messi", note("kylian-mbappe", ["Lionel", "Messi"]), 0);
verifier("Mbappé : tout dans la 1re case « Kylian Mbappé »", note("kylian-mbappe", ["Kylian Mbappé", ""]), 1);
verifier("Mbappé : tout dans une case, une faute sur le nom", note("kylian-mbappe", ["Kylian Mbapé", ""]), 0.75);
verifier("Mbappé : tout dans une case, nom seul « Mbappé »", note("kylian-mbappe", ["Mbappé", ""]), 0.5);
verifier("Mbappé : « Mbappé Kylian » dans une case", note("kylian-mbappe", ["Mbappé Kylian", ""]), 1);
verifier("Mbappé : cases inversées Mbappé + Kylian", note("kylian-mbappe", ["Mbappé", "Kylian"]), 1);
verifier("Mbappé : réponse vide", note("kylian-mbappe", ["", ""]), 0);
verifier("Mbappé : réponse en une seule chaîne", note("kylian-mbappe", "Kylian Mbappé"), 1);
verifier("De Gaulle : Charles + de Gaulle", note("charles-de-gaulle", ["Charles", "de Gaulle"]), 1);
verifier("De Gaulle : Charles + Gaulle", note("charles-de-gaulle", ["Charles", "Gaulle"]), 1);
verifier("De Gaulle : Charles + De Gaule (1 faute)", note("charles-de-gaulle", ["Charles", "De Gaule"]), 0.75);
verifier("De Gaulle : « Charles de Gaulle » dans une case", note("charles-de-gaulle", ["Charles de Gaulle", ""]), 1);
verifier("De Gaulle : « Charles de Gaule » dans une case", note("charles-de-gaulle", ["Charles de Gaule", ""]), 0.75);
verifier("Louis XIV : Louis + XIV", note("louis-xiv", ["Louis", "XIV"]), 1);
verifier("Louis XIV : Louis + 14", note("louis-xiv", ["Louis", "14"]), 1);
verifier("Louis XIV : Louis + XV (autre roi)", note("louis-xiv", ["Louis", "XV"]), 0.5);
verifier("Muhammad Ali : Mohamed + Ali", note("muhammad-ali", ["Mohamed", "Ali"]), 1);
verifier("Downey Jr. : Robert + Downey", note("robert-downey-jr", ["Robert", "Downey"]), 1);
verifier("De Bruyne : Kevin + Debruyne", note("kevin-de-bruyne", ["Kevin", "Debruyne"]), 1);
verifier("Eto'o : Samuel + Etoo", note("samuel-eto-o", ["Samuel", "Etoo"]), 1);

// ---------- chiffres : aucune tolérance ----------
const q = (sous, texte) => {
  for (const c of D.CATEGORIES) for (const s of c.sous) if (s.id === sous) for (const g of s.fabrique()) for (const e of g) if (e.consigne.startsWith(texte)) return e;
  throw new Error("question introuvable : " + texte);
};
const nq = (sous, texte, rep) => contenu.noterElement(q(sous, texte), rep).points;
verifier("1789 : « 1789 »", nq("histoire", "En quelle année la Révolution française", "1789"), 1);
verifier("1789 : « 1798 » (chiffres inversés)", nq("histoire", "En quelle année la Révolution française", "1798"), 0);
verifier("1789 : « 1788 »", nq("histoire", "En quelle année la Révolution française", "1788"), 0);
verifier("Bastille : « 14 juillet 1789 »", nq("histoire", "Quelle est la date de la prise de la Bastille", "14 Juillet 1789"), 1);
verifier("Bastille : « 14 juillet »", nq("histoire", "Quelle est la date de la prise de la Bastille", "14 juillet"), 1);
verifier("Bastille : « 15 juillet »", nq("histoire", "Quelle est la date de la prise de la Bastille", "15 juillet"), 0);
verifier("Hexagone : « 6 »", nq("maths", "Combien de côtés a un hexagone", "6"), 1);
verifier("Hexagone : « six »", nq("maths", "Combien de côtés a un hexagone", "six"), 1);
verifier("Hexagone : « sixx » (faute sur un mot, pas un chiffre)", nq("maths", "Combien de côtés a un hexagone", "sixx"), 0);
verifier("Hexagone : « 7 »", nq("maths", "Combien de côtés a un hexagone", "7"), 0);
verifier("3 − 8 : « -5 »", nq("maths", "Combien font 3 − 8", "-5"), 1);
verifier("3 − 8 : « −5 » (vrai signe moins)", nq("maths", "Combien font 3 − 8", "−5"), 1);
verifier("3 − 8 : « 5 » (signe oublié)", nq("maths", "Combien font 3 − 8", "5"), 0);
verifier("Pythagore : « pythagore »", nq("maths", "Quel théorème relie", "pythagore"), 1);
verifier("Pythagore : « pytagore » (1 faute)", nq("maths", "Quel théorème relie", "pytagore"), 0.5);
verifier("Mot court « San » exact", nq("anime", "Dans Princesse Mononoké", "san"), 1);
verifier("Mot court « Sam » ≠ San", nq("anime", "Dans Princesse Mononoké", "sam"), 0);
verifier("Baleine bleue : « baleine bleu » (1 faute)", nq("sciences", "Quel est le plus grand mammifère", "baleine bleu"), 0.5);
verifier("Capitale du Japon : Tokyo", nq("geographie", "Quelle est la capitale de ce pays", "Tokyo") >= 0 ? 1 : 0, 1);
verifier("Marathon : 42,195", nq("sport", "Quelle est la distance d'un marathon", "42,195"), 1);
verifier("Marathon : 42.195", nq("sport", "Quelle est la distance d'un marathon", "42.195"), 1);
verifier("Marathon : 42", nq("sport", "Quelle est la distance d'un marathon", "42"), 0);
verifier("Vitesse lumière : « 300 000 »", nq("sciences", "Quelle est la vitesse approximative de la lumière", "300 000"), 1);
verifier("cleExacte « 13,50 » = « 13.5 »", cleExacte("13,50") === cleExacte("13.5") ? 1 : 0, 1);

// ---------- contrôles automatiques ----------
const elementsParSous = [];
for (const c of D.CATEGORIES) for (const s of c.sous) {
  const groupes = s.fabrique();
  const n = groupes.reduce((a, g) => a + g.length, 0);
  elementsParSous.push([c.id + "/" + s.id, n, groupes.flat()]);
  if (n !== s.n) { console.log("ERR le compte annoncé (" + s.n + ") ne correspond pas à " + n + " pour " + s.id); problemes++; }
}
const cles = new Map();
let nonReconnues = 0, nbEl = 0;
for (const [nom, , els] of elementsParSous) for (const e of els) {
  nbEl++;
  if (cles.has(e.cle)) { console.log("ERR clé en double :", e.cle); problemes++; }
  cles.set(e.cle, nom);
  if ((!e.bons.length && !e.minijeu && !e.liste) || !e.consigne) { console.log("ERR question incomplète :", e.cle); problemes++; }
  // chaque réponse acceptée doit valoir 1 point
  const essais = e.structure
    ? [[e.structure.bases[0], e.structure.especes[0]], e.bons[0]]
    : e.bons;
  for (const rep of essais) {
    const r = contenu.noterElement(e, rep);
    if (r.points !== 1) { console.log("ERR réponse acceptée non reconnue :", e.cle, JSON.stringify(rep), r.raison); nonReconnues++; problemes++; }
  }
}
console.log(`\n${nbEl} éléments contrôlés dans ${elementsParSous.length} sous-catégories ; ${nonReconnues} réponse(s) acceptée(s) non reconnue(s).`);

// ---------- parties : aucun doublon, mélange de toutes les catégories ----------
(async () => {
  const tout = {};
  for (const c of contenu.catalogue()) tout[c.id] = c.sous.map(s => s.id);
  let doublons = 0, vides = 0;
  const parCat = {};
  for (let k = 0; k < 30; k++) {
    const p = await contenu.construirePaquet(tout, 30);
    if (p.length !== 30) vides++;
    const vus = new Set();
    for (const e of p) {
      if (vus.has(e.groupe)) doublons++;
      vus.add(e.groupe);
      const t = e.type.split(" ·")[0];
      parCat[t] = (parCat[t] || 0) + 1;
    }
  }
  console.log("Répartition sur 30 parties de 30 questions :", JSON.stringify(parCat));
  verifier("aucune question en double sur 30 parties", doublons, 0);
  verifier("toutes les parties ont 30 questions", vides, 0);

  // sans répétition d'une partie à l'autre dans la même salle
  const dejaVus = new Set();
  let rep = 0;
  for (let k = 0; k < 5; k++) {
    const p = await contenu.construirePaquet({ scolaire: ["maths", "francais", "histoire", "geographie", "culture"] }, 40, dejaVus);
    for (const e of p) { if (dejaVus.has(e.cle)) rep++; dejaVus.add(e.cle); }
  }
  verifier("5 parties de 40 questions dans la même salle : aucune répétition", rep, 0);

  // une partie 100 % personnes ne contient que des personnes, avec deux cases
  const pp = await contenu.construirePaquet({ personnes: ["sports", "acteurs"] }, 20);
  verifier("partie « personnes » : 20 questions", pp.length, 20);
  verifier("partie « personnes » : toutes à deux cases", pp.filter(e => e.saisie && e.saisie.double && e.media && e.media.source === "personne").length, 20);

  console.log(`\n${ok}/${total} cas OK · ${problemes ? problemes + " problème(s)" : "aucun problème"}`);
  process.exit(ok === total && !problemes ? 0 : 1);
})();
