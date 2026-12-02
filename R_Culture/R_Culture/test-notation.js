// Lancer : node test-notation.js
process.env.SANS_RESEAU = "1"; // les tests ne téléchargent rien
const { noter, noterListe, normaliser, GEO } = require("./notation");
const { ANIMAUX } = require("./animaux");
const contenu = require("./contenu");

const cas = [
  ["France", "fr", 1],
  ["france", "fr", 1],
  ["   FRANCE  ", "fr", 1],
  ["Frnace", "fr", 0.5],
  ["Frnc", "fr", 0.25],
  ["Franc", "fr", 0.5],          // une seule lettre manquante = 1 faute
  ["Frzzzz", "fr", 0],
  ["Allemagne", "fr", 0],
  ["", "fr", 0],
  ["Etats-Unis", "us", 1],
  ["USA", "us", 1],
  ["Royaume Uni", "gb", 1],
  ["Myanmar", "mm", 1],
  ["la France", "fr", 1],
  ["Côte d’Ivoire", "ci", 1],
  ["Niger", "ng", 0],
  ["Irak", "ir", 0],
  ["Slovénie", "sk", 0],
  ["Itallie", "it", 0.5],
  ["Bresil", "br", 1],
  ["Brezil", "br", 0.5],
  ["Groenland", "gl", 1],
  ["Samoa", "as", 0],            // Samoa est un autre pays que les Samoa américaines
  ["Aland", "ax", 1],
  ["Curacao", "cw", 1]
];

let ok = 0, total = 0;
const verifier = (lib, r, attendu) => {
  total++;
  const bon = r.points === attendu;
  if (bon) ok++;
  console.log((bon ? "OK  " : "ERR ") + lib.padEnd(42) + " -> " + r.points + " (" + r.raison + ")" + (bon ? "" : "  attendu " + attendu));
};
for (const [rep, code, att] of cas) verifier(JSON.stringify(rep) + " / " + code, noter(rep, code), att);

// Animaux : on prend les vrais éléments générés par le jeu
const A = Object.fromEntries(ANIMAUX.map(a => [a.id, a]));
const nomsAnimaux = ANIMAUX.flatMap(a => [a.nom, ...a.alias, ...a.partiel]);
const imgAnimal = (rep, id, att) => verifier(`image ${JSON.stringify(rep)} / ${id}`, noterListe(rep, [A[id].nom, ...A[id].alias], nomsAnimaux, A[id].partiel), att);
imgAnimal("lion", "lion", 1);
imgAnimal("Le lion", "lion", 1);
imgAnimal("lino", "lion", 0.5);
imgAnimal("tigre", "lion", 0);
imgAnimal("chat", "chien", 0);
imgAnimal("chein", "chien", 0.5);
// noms composés : le nom de base seul vaut la moitié
imgAnimal("baleine à bosse", "baleine", 1);
imgAnimal("baleine a bose", "baleine", 0.5);   // nom complet avec 1 faute
imgAnimal("baleine", "baleine", 0.5);          // nom de base seul
imgAnimal("balene", "baleine", 0.25);          // nom de base avec 1 faute
imgAnimal("baleine bleue", "baleine", 0);      // une autre baleine
imgAnimal("ours", "ours-polaire", 0.5);
imgAnimal("ours blanc", "ours-polaire", 1);
imgAnimal("ours polaire", "ours-polaire", 1);
imgAnimal("ours brun", "ours-polaire", 0);
imgAnimal("panda", "panda-roux", 0.5);
imgAnimal("panda roux", "panda-roux", 1);
imgAnimal("loup", "loup-criniere", 0.5);
imgAnimal("loup", "loup", 1);
imgAnimal("requin", "requin-marteau", 0.5);
imgAnimal("requin marteau", "requin-marteau", 0.5);
imgAnimal("éléphant", "elephant-asie", 0.5);
imgAnimal("éléphant d'Afrique", "elephant-asie", 0);
imgAnimal("axolotl", "axolotl", 1);
imgAnimal("axolot", "axolotl", 0.5);
imgAnimal("hippopotame", "hippo-pygmee", 0.5);
imgAnimal("hippopotame", "hippopotame", 1);
imgAnimal("tortue", "tortue-luth", 0.5);


// --- saisie en deux cases : [nom] + [espèce] ---
const el = id => { const a = A[id]; return { structure: contenu.STRUCTURES.get(id), bons: [a.nom, ...a.alias], partiels: a.partiel, autres: nomsAnimaux }; };
const deux = (rep, id, att) => verifier(`2 cases ${JSON.stringify(rep)} / ${id}`, contenu.noterElement(el(id), rep), att);
deux(["aigle", "royal"], "aigle", 1);
deux(["aigle", ""], "aigle", 0.5);
deux(["", "royal"], "aigle", 0.5);
deux(["aigel", "royal"], "aigle", 0.75);
deux(["aigle", "royl"], "aigle", 0.75);
deux(["aigle", "royale"], "aigle", 0.5);          // « royale » = espèce de la grue royale
deux(["faucon", "royal"], "aigle", 0.5);
deux(["baleine", "bosse"], "baleine", 1);
deux(["baleine", "bleue"], "baleine", 0.5);
deux(["baleine à bosse", ""], "baleine", 1);       // tout écrit dans la 1re case : accepté
deux(["ours", "blanc"], "ours-polaire", 1);
deux(["ours", "polaire"], "ours-polaire", 1);
deux(["ours", "brun"], "ours-polaire", 0.5);
deux(["éléphant", "afrique"], "elephant", 1);
deux(["elephant", "asie"], "elephant", 0.5);
deux(["", ""], "aigle", 0);
deux(["requin", "blanc"], "requin", 1);
deux(["requin marteau", "halicorne"], "requin-marteau", 1);

const G = contenu.QUESTIONS_GROUPES;
const q = (groupe, cle) => G[groupe].find(e => e.cle === cle);
const question = (groupe, cle, rep, att) => { const e = q(groupe, cle); verifier(`${cle} ${JSON.stringify(rep)}`, noterListe(rep, e.bons, e.autres), att); };
question("petit", "petit:cheval", "poulain", 1);
question("petit", "petit:cheval", "poulin", 0.5);
question("petit", "petit:cheval", "veau", 0);
question("cri", "nomcri:lion", "rugissement", 1);
question("cri", "nomcri:lion", "rugit", 1);
question("cri", "nomcri:lion", "hurlement", 0);
question("classe", "classe:dauphin", "mammifère", 1);
question("classe", "classe:dauphin", "mammiferes", 1);
question("classe", "classe:dauphin", "poisson", 0);
question("regime", "regime:vache", "herbivore", 1);
question("regime", "regime:vache", "carnivore", 0);
question("autre", "autre:orque", "épaulard", 1);
question("autre", "autre:orque", "orque", 0);
question("culture", "culture:10", "8", 1);
question("culture", "culture:10", "huit", 1);
question("culture", "culture:10", "six", 0);

// Contrôles automatiques : chaque réponse acceptée doit valoir 1 point, et aucun nom ne doit être partagé
let conflits = 0;
const vu = new Map();
for (const p of GEO) for (const n of p.noms.map(normaliser)) {
  if (vu.has(n) && vu.get(n) !== p.code) { console.log("Nom de pays partagé :", n, vu.get(n), p.code); conflits++; }
  vu.set(n, p.code);
  if (noter(n, p.code).points !== 1) { console.log("Nom non reconnu :", n, p.code); conflits++; }
}
const vuA = new Map();
for (const a of ANIMAUX) for (const n of [a.nom, ...a.alias].map(normaliser)) {
  if (vuA.has(n) && vuA.get(n) !== a.id) { console.log("Nom d'animal partagé :", n, vuA.get(n), a.id); conflits++; }
  vuA.set(n, a.id);
}
let nbQuestions = 0;
for (const liste of Object.values(G)) for (const e of liste) {
  nbQuestions++;
  for (const b of e.bons) if (noterListe(b, e.bons, e.autres).points !== 1) { console.log("Réponse non reconnue :", e.cle, b); conflits++; }
}
for (const a of ANIMAUX) for (const b of [a.nom, ...a.alias])
  if (noterListe(b, [a.nom, ...a.alias], nomsAnimaux, a.partiel).points !== 1) { console.log("Nom d'animal non reconnu :", a.id, b); conflits++; }


// --- pas de doublons : une seule question par sujet dans une partie ---
(async () => {
  process.env.SANS_RESEAU = "1";
  let doublons = 0;
  for (let k = 0; k < 20; k++) {
    const p = await contenu.construirePaquet({ animaux: ["questions"] }, 40);
    const vus = new Set();
    for (const e of p) { if (vus.has(e.groupe)) doublons++; vus.add(e.groupe); }
  }
  console.log(doublons ? `ERR ${doublons} doublon(s) dans les parties tirées` : "OK  aucune question en double sur 20 parties de 40 questions");
  if (doublons) conflits++;
  console.log(`\n${ok}/${total} cas OK · ${GEO.length} drapeaux · ${ANIMAUX.length} animaux · ${nbQuestions} questions · ${conflits} conflit(s)`);
  process.exit(ok === total && !conflits ? 0 : 1);
})();
