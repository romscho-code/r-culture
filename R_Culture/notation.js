// Notation des réponses — exécutée UNIQUEMENT côté serveur.
//
// Barème :
//   0 faute  -> 1 point
//   1 faute  -> 0,5 point
//   2 fautes -> 0,25 point
//   3+ fautes ou réponse vide -> 0 point
//
// Une "faute" = une opération de la distance de Levenshtein (lettre en trop, en moins,
// remplacée) ; l'inversion de deux lettres voisines ("Frnace") compte pour UNE seule faute
// (variante de Damerau-Levenshtein), ce qui correspond à une faute de frappe réelle.
//
// Règle anti-confusion : jamais de points si la réponse est exactement une AUTRE réponse connue
// de la même famille (un autre pays, un autre animal, un autre « petit »…), ou si elle en est
// strictement plus proche que de la bonne réponse.

// true  : "Etats-Unis" = "États-Unis" (un accent manquant n'est pas une faute)
// false : un accent manquant ou erroné compte comme une faute
const IGNORER_ACCENTS = true;

const BAREME = [1, 0.5, 0.25]; // index = nombre de fautes

function normaliser(texte) {
  let t = String(texte || "").toLowerCase().normalize("NFC");
  t = t.replace(/[’‘`´]/g, "'").replace(/[«»"]/g, " ");
  if (IGNORER_ACCENTS) t = t.normalize("NFD").replace(/[̀-ͯ]/g, "");
  t = t.replace(/œ/g, "oe").replace(/æ/g, "ae");
  // tirets, apostrophes et points valent un espace : "Pays-Bas" = "Pays Bas", "Côte d'Ivoire" = "Cote d Ivoire"
  t = t.replace(/[-'.,!?]/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  // article en tête ignoré : "la France", "le lion", "les Pays-Bas", "l'Italie", "un chat"
  const sansArticle = t.replace(/^(la|le|les|l|un|une|des|du) /, "");
  if (sansArticle) t = sansArticle;
  return t;
}

// Distance de Damerau-Levenshtein (version "optimal string alignment")
function distance(a, b) {
  a = Array.from(a); b = Array.from(b);
  const n = a.length, m = b.length;
  if (!n) return m;
  if (!m) return n;
  const d = [];
  for (let i = 0; i <= n; i++) { d[i] = new Array(m + 1).fill(0); d[i][0] = i; }
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[n][m];
}

// Réponses numériques : « 13,50 » = « 13.5 », « 1 000 » = « 1000 », « 06 » = « 6 », « 3/4 » ; le signe − est conservé.
function cleExacte(texte) {
  let n = String(texte || "").trim().toLowerCase().replace(/[−–]/g, "-").replace(/,/g, ".").replace(/[.\s]+$/, "");
  const compact = n.replace(/\s+/g, "");
  if (/^[-+]?\d+(\.\d+)?$/.test(compact)) return String(Number(compact));
  if (/^[-+]?[\d.\/]+$/.test(compact)) return compact;
  return normaliser(texte);
}
const ESTNOMBRE = /^[-+]?[\d.\/]+$/;

function minDistance(reponse, noms) {
  let best = Infinity, nom = null;
  for (const n of noms) { const d = distance(reponse, n); if (d < best) { best = d; nom = n; } }
  return { d: best, nom };
}

/**
 * Note une réponse.
 *  bons     : réponses complètes acceptées (nom officiel + alias)            -> barème plein
 *  autres   : autres réponses connues de la même famille (jamais récompensées)
 *  partiels : nom de base seul quand il faut une précision (« baleine » pour « baleine à bosse »)
 *             -> moitié du barème (0,5 si bien écrit, 0,25 avec 1 faute, 0,125 avec 2 fautes)
 * Retourne { points, fautes, raison }.
 */
function noterListe(reponseBrute, bons, autres = [], partiels = [], opts = {}) {
  const reponse = normaliser(reponseBrute);
  if (!reponse) return { points: 0, fautes: null, raison: "vide" };
  // opts.chiffres : une réponse numérique doit être exacte (une faute de frappe sur un chiffre = une autre réponse)
  if (opts.chiffres) {
    const r = cleExacte(reponseBrute);
    if (ESTNOMBRE.test(r)) {
      return bons.some(b => cleExacte(b) === r) ? { points: 1, fautes: 0, raison: "exact" } : { points: 0, fautes: null, raison: "faux" };
    }
  }
  const bonsN = [...new Set(bons.map(normaliser))];
  const partielsN = [...new Set(partiels.map(normaliser))].filter(p => p && !bonsN.includes(p));
  if (minDistance(reponse, bonsN).d === 0) return { points: 1, fautes: 0, raison: "exact" };
  // réponses tolérantes aux fautes : pas celles qui contiennent un chiffre, ni les mots très courts (opts.court)
  let flous = opts.chiffres ? bonsN.filter(b => !/\d/.test(b)) : bonsN;
  if (opts.court) flous = flous.filter(b => b.length > opts.court);
  const fautes = flous.length ? minDistance(reponse, flous).d : Infinity;

  const exclus = new Set([...bonsN, ...partielsN]);
  const autresN = autres.map(normaliser).filter(n => n && !exclus.has(n));
  const { d: autreMin, nom: autreNom } = minDistance(reponse, autresN);

  // nom de base seul : moitié des points
  if (partielsN.length) {
    const { d: dp } = minDistance(reponse, partielsN);
    if (dp < fautes && dp < BAREME.length && (dp === 0 || autreMin > dp)) {
      return { points: BAREME[dp] / 2, fautes: dp, raison: "incomplet" };
    }
  }

  const f = Number.isFinite(fautes) ? fautes : null;
  if (autreMin === 0) return { points: 0, fautes: f, raison: "autre réponse (" + autreNom + ")" };
  if (autreMin < fautes) return { points: 0, fautes: f, raison: "plus proche de " + autreNom };

  const points = fautes < BAREME.length ? BAREME[fautes] : 0;
  return { points, fautes: f, raison: points ? "fautes" : "trop de fautes" };
}

// --- raccourci pour les pays (utilisé par les tests) ---
const { PAYS, TERRITOIRES } = require("./pays");
const GEO = [...PAYS, ...TERRITOIRES].map(([code, nom, ...alias]) => ({ code, nom, noms: [nom, ...alias] }));
const GEO_PAR_CODE = new Map(GEO.map(p => [p.code, p]));
const TOUS_NOMS_GEO = GEO.flatMap(p => p.noms);

function noter(reponse, code) {
  const p = GEO_PAR_CODE.get(code);
  if (!p) throw new Error("Pays inconnu : " + code);
  return noterListe(reponse, p.noms, TOUS_NOMS_GEO);
}

module.exports = { noter, noterListe, normaliser, cleExacte, distance, GEO, GEO_PAR_CODE, TOUS_NOMS_GEO };
