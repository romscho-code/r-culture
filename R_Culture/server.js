// R_Culture — serveur du quiz (Node.js 18+, aucune dépendance)
// Lancer : node server.js   puis ouvrir http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const contenu = require("./contenu");

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const DUREE_REVELATION = 10000; // ms d'affichage de la bonne réponse (mode normal)
const DUREE_PAUSE = 1500;      // ms entre deux questions (mode « réponses à la fin »)
const TOLERANCE = 300;         // ms de tolérance réseau
const MAX_JOUEURS = 20;

const salles = new Map();

// ---------- utilitaires ----------
const id = () => crypto.randomBytes(6).toString("hex");
const jeton = () => crypto.randomBytes(18).toString("hex");
function codeSalle() {
  const L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let c;
  do { c = Array.from({ length: 4 }, () => L[crypto.randomInt(L.length)]).join(""); } while (salles.has(c));
  return c;
}
function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}
function lireCorps(req) {
  return new Promise((ok, ko) => {
    let s = "";
    req.on("data", c => { s += c; if (s.length > 20000) { ko(new Error("trop long")); req.destroy(); } });
    req.on("end", () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { ko(e); } });
  });
}
// apparence cosmétique d'un joueur : seulement des identifiants courts (liste blanche de caractères), jamais de texte libre
const nettoyerLook = l => {
  if (!l || typeof l !== "object") return null;
  const idc = v => /^[a-z0-9_-]{1,16}$/.test(String(v || "")) ? String(v) : null;
  const n = Math.max(1, Math.min(99, parseInt(l.n, 10) || 1));
  return { t: idc(l.t), c: idc(l.c), f: idc(l.f), ti: idc(l.ti), n };
};
const nettoyerNom = n => String(n || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 20);
const urlMedia = (s, m) => `/media/${s.code}/${m}?v=${s.partie}`;

// ---------- état d'une salle ----------
// évite qu'un même type de question ou de mini-jeu revienne tout de suite : un mini-jeu ne revient qu'après d'autres
function nouvelleSalle() {
  const s = {
    code: codeSalle(), hoteId: null, joueurs: new Map(), clients: new Set(),
    etat: "attente", // attente | preparation | question | revelation | pause | correction | fin
    reglages: { categories: contenu.choixParDefaut(), manches: 10, secondes: 15, reponsesFin: false },
    paquet: [], manche: -1, finManche: 0, minuteur: null, revelation: null, historique: [], correction: null,
    partie: 0, dejaVus: new Set(), nbDuels: new Map(), duellistes: null, activite: Date.now()
  };
  salles.set(s.code, s);
  return s;
}

// Pendant la correction : score = points des questions déjà corrigées
function scoresCorrection(s) {
  const c = s.correction, sc = {};
  for (const j of s.joueurs.values()) sc[j.id] = 0;
  s.historique.forEach((h, i) => {
    if (i < c.index || (i === c.index && c.phase === "verdict")) for (const r of h.resultats) if (r.id in sc) sc[r.id] += r.points;
  });
  return sc;
}

function etatPublic(s) {
  const cacherScores = s.reglages.reponsesFin && ["preparation", "question", "pause", "minijeu-intro", "minijeu"].includes(s.etat);
  const enCorrection = s.etat === "correction";
  const sc = enCorrection ? scoresCorrection(s) : null;
  const hc = enCorrection ? s.historique[s.correction.index] : null;
  const joueurs = [...s.joueurs.values()].map(j => {
    let derniers = s.etat === "revelation" ? j.derniersPoints : null;
    if (enCorrection && s.correction.phase === "verdict") { const r = hc.resultats.find(x => x.id === j.id); derniers = r ? r.points : null; }
    return {
      id: j.id, nom: j.nom, connecte: j.connexions > 0,
      score: cacherScores ? null : enCorrection ? sc[j.id] : j.score,
      aRepondu: s.etat === "question" ? j.reponse !== null
        : s.etat === "minijeu-intro" ? !!(s.prets && s.prets.has(j.id)) || !!(s.duellistes && !s.duellistes.includes(j.id))
        : s.etat === "minijeu" ? !!(s.rapports && s.rapports.has(j.id)) || !!(s.duellistes && !s.duellistes.includes(j.id)) : false,
      derniersPoints: derniers,
      look: j.look || null,
      abandon: s.etat === "question" && !!(s.abandons && s.abandons.has(j.id)),
    };
  });
  if (!cacherScores) joueurs.sort((a, b) => b.score - a.score || a.nom.localeCompare(b.nom));
  const e = {
    code: s.code, etat: s.etat, hoteId: s.hoteId, joueurs, reglages: s.reglages,
    partie: s.partie, manche: s.manche + 1, totalManches: s.paquet.length, maintenant: Date.now()
  };
  e.flux = (s.flux || []).slice(-6);
  if (s.etat === "question") e.abandons = { n: s.abandons ? [...s.abandons].filter(id => { const x = s.joueurs.get(id); return x && x.connexions > 0; }).length : 0, total: actifs(s).length };
  if (["question", "revelation", "pause", "minijeu-intro", "minijeu"].includes(s.etat)) {
    const el = s.paquet[s.manche];
    if (el.minijeu) {
      const nom = id => { const x = s.joueurs.get(id); return x ? { id, nom: x.nom } : null; };
      e.minijeu = { jeu: el.minijeu, graine: el.graine, duree: MJ[el.minijeu].duree * 1000, debut: s.etat === "minijeu" ? s.debutMJ : null,
        duel: s.duellistes ? s.duellistes.map(nom).filter(Boolean) : null,
        monstre: s.monstreId ? { id: s.monstreId, nom: (nom(s.monstreId) || {}).nom } : null,
        equipes: s.equipes ? s.equipes.map(q => ({ nom: q.nom, membres: q.membres.map(m => ({ id: m.id, nom: m.nom })) })) : null,
        progres: s.duellistes && s.progres ? s.duellistes.map(id => ({ id, ...(s.progres.get(id) || { texte: "…", v: 0 }) })) : null };
    }
    // aucune réponse ici : seulement la consigne et l'adresse du média (qui ne contient pas la réponse)
    e.question = { type: el.type, consigne: el.consigne, precision: el.precision || null, sujet: el.sujet || null, saisie: el.saisie || null, or: !!el.or,
      media: el.media ? { genre: el.media.genre, url: urlMedia(s, s.manche) } : null };
    if (el.liste && s.etat !== "revelation") {
      e.question.liste = { slots: el.liste.items.map((it, i) => ({ n: i + 1, points: it.points, trouve: s.trouves && s.trouves.has(i) ? { reponse: it.reponse, nom: s.trouves.get(i).nom } : null })) };
    }
    e.finManche = s.finManche;
    e.duree = s.dureeManche;
    e.bannissable = !el.minijeu && contenu.bannissable(el) && !el.bannie;
  }
  if (s.etat === "revelation") e.revelation = s.revelation;
  if (enCorrection) {
    const verdict = s.correction.phase === "verdict";
    e.correction = {
      index: s.correction.index, total: s.historique.length, phase: s.correction.phase,
      question: { n: hc.n, type: hc.type, consigne: hc.consigne, precision: hc.precision, sujet: hc.sujet, media: hc.media },
      bonne: verdict ? hc.reponse : null, detail: verdict ? hc.detail : null,
      // ordre fixe (ordre d'arrivée des joueurs) ; points envoyés seulement au moment du verdict
      reponses: hc.ordre.map(r => verdict ? r : { id: r.id, nom: r.nom, reponse: r.reponse })
    };
  }
  if (s.etat === "fin") e.historique = s.historique;
  return e;
}

function flux(s, texte) { s.flux = s.flux || []; s.fluxId = (s.fluxId || 0) + 1; s.flux.push({ id: s.fluxId, texte }); if (s.flux.length > 20) s.flux.shift(); }
// délai personnel : un joueur au « chrono réduit » n'a que la moitié du temps
function limitePerso(s) { return s.finManche; }

function diffuser(s) {
  s.activite = Date.now();
  const data = "data: " + JSON.stringify(etatPublic(s)) + "\n\n";
  for (const c of s.clients) c.write(data);
}

// événement SSE nommé (images des mini-jeux temps réel : lave, morpion)
function envoyer(s, nom, e) {
  const data = "event: " + nom + "\ndata: " + JSON.stringify(e) + "\n\n";
  for (const c of s.clients) c.write(data);
}

// envoi ciblé : seulement à certains joueurs (le mot du dessin ne doit pas fuiter)
function envoyerA(s, ids, nom, e) {
  const data = "event: " + nom + "\ndata: " + JSON.stringify(e) + "\n\n";
  for (const c of s.clients) if (ids.includes(c.jid)) c.write(data);
}

function demarrerManche(s) {
  clearTimeout(s.minuteur);
  s.manche++;
  if (s.manche >= s.paquet.length) return terminer(s);
  for (const j of s.joueurs.values()) { j.reponse = null; j.derniersPoints = null; }
  s.abandons = new Set();
  const el = s.paquet[s.manche];
  s.revelation = null;
  if (el.minijeu) {                      // mini-jeu : écran d'explication, puis départ quand tout le monde a cliqué « OK »
    s.duellistes = null; s.equipes = null; s.monstreId = null;
    if (el.minijeu === "chasse2") {       // un joueur incarne le monstre (celui qui l'a été le moins) ; seul, c'est l'ordinateur
      const co = actifs(s);
      if (co.length >= 2) {
        s.nbMonstre = s.nbMonstre || new Map();
        const nb = j => s.nbMonstre.get(j.id) || 0;
        const m = co.map(j => [nb(j) + Math.random() * 0.9, j]).sort((a, b) => a[0] - b[0])[0][1];
        s.monstreId = m.id; s.nbMonstre.set(m.id, nb(m) + 1);
      }
    }
    if (el.equipe) {                     // équipe contre équipe : seulement avec un nombre pair de joueurs connectés
      const co = actifs(s);
      if (co.length >= 2 && co.length % 2 === 0) {
        const m = co.map(j => ({ id: j.id, nom: j.nom, r: Math.random() })).sort((a, b) => a.r - b.r).map(({ id, nom }) => ({ id, nom }));
        const h = m.length / 2;
        s.equipes = [{ nom: "🔴 Équipe Rouge", membres: m.slice(0, h) }, { nom: "🔵 Équipe Bleue", membres: m.slice(h) }];
      }
      if ((!s.equipes || co.length < 4) && EQ_GROUPES.includes(el.minijeu)) { s.equipes = null; return demarrerManche(s); }   // dessin : au moins 2 par équipe, sinon on passe la manche
    }
    if (el.duel) {                       // duel : 2 joueurs connectés qui ont le moins duellé (au hasard à égalité)
      const co = actifs(s);
      if (co.length >= 2) {
        const nb = j => s.nbDuels.get(j.id) || 0;
        const tri = co.map(j => [nb(j) + Math.random() * 0.9, j]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]);
        s.duellistes = tri.map(j => j.id);
        for (const j of tri) s.nbDuels.set(j.id, nb(j) + 1);
      }
    }
    s.etat = "minijeu-intro"; s.prets = new Set(); s.rapports = new Map(); s.finManche = 0; s.dureeManche = 0;
    s.minuteur = setTimeout(() => lancerMiniJeu(s), 120000);   // sécurité : personne ne reste bloqué
    return diffuser(s);
  }
  contenu.noterApparition(el.cle);          // historique global : après 2 apparitions, la question ne revient plus
  s.etat = "question";
  s.debutQ = Date.now();
  s.trouves = el.liste ? new Map() : null;
  s.dureeManche = el.liste ? (el.duree || 60) * 1000 : (s.reglages.secondes + (el.bonusSecondes || 0)) * 1000;
  s.finManche = Date.now() + s.dureeManche;
  s.minuteur = setTimeout(() => cloreManche(s), s.dureeManche + TOLERANCE);
  diffuser(s);
}

function cloreManche(s) {
  if (s.etat !== "question") return;
  clearTimeout(s.minuteur);
  const el = s.paquet[s.manche];
  if (el.liste) return cloreListe(s, el);
  const resultats = [];
  const notes = new Map([...s.joueurs.values()].map(j => [j.id, contenu.noterElement(el, j.reponse)]));   // calcul des points : côté serveur uniquement
  if (el.estimation) {      // estimation : le plus proche de la valeur gagne le plus de points (1 pt), puis ça descend ; à égalité, même rang
    const valides = [...notes.entries()].filter(([, r]) => r.ecart !== undefined);
    if (valides.length > 1) for (const [, r] of valides) {
      const rang = 1 + valides.filter(([, o]) => o.ecart < r.ecart - 1e-9).length;
      r.points = Math.round(((valides.length - rang) / (valides.length - 1)) * 100) / 100;
      r.texte = `${rang === 1 ? "🎯 Le plus proche" : rang + "e"} · ${r.texte.replace(/^[^(]*/, "").trim()}`;
    }
  }
  for (const j of s.joueurs.values()) {
    const r = notes.get(j.id);
    if (el.or) r.points *= 2;
    j.score += r.points;
    j.derniersPoints = r.points;
    resultats.push({ id: j.id, nom: j.nom, reponse: contenu.texteReponse(el, j.reponse), points: r.points, fautes: r.fautes, raison: r.raison, texte: r.texte || null });
  }
  finaliserManche(s, el, resultats, el.reponse);
}

function finaliserManche(s, el, resultats, bonneReponse, liste) {
  const ordre = [...resultats];
  resultats.sort((a, b) => b.points - a.points);
  s.historique.push({
    n: s.manche + 1, type: el.type, consigne: el.consigne, precision: el.precision || null, sujet: el.sujet || null, reponse: bonneReponse, detail: contenu.detailElement(el),
    media: el.media ? { genre: el.media.genre, url: urlMedia(s, s.manche) } : null, resultats, ordre
  });
  if (s.reglages.reponsesFin) {
    s.etat = "pause";
    s.minuteur = setTimeout(() => demarrerManche(s), DUREE_PAUSE);
  } else {
    s.revelation = { liste: liste || null, or: !!el.or, reponse: bonneReponse, detail: contenu.detailElement(el), resultats };
    s.etat = "revelation";
    s.minuteur = setTimeout(() => demarrerManche(s), DUREE_REVELATION);
  }
  diffuser(s);
}

// ---------- listes à réponses multiples ----------
function cloreListe(s, el) {
  const slots = el.liste.items.map((it, i) => ({ n: i + 1, reponse: it.reponse, points: it.points, par: s.trouves.has(i) ? s.trouves.get(i).nom : null }));
  const resultats = [];
  for (const j of s.joueurs.values()) {
    const miens = el.liste.items.map((it, i) => [it, i]).filter(([, i]) => s.trouves.has(i) && s.trouves.get(i).id === j.id);
    let points = miens.reduce((t, [it]) => t + it.points, 0) * (el.or ? 2 : 1);
    points = Math.round(points * 100) / 100;
    j.score += points; j.derniersPoints = points;
    resultats.push({ id: j.id, nom: j.nom, reponse: miens.map(([it]) => it.reponse).join(", "), points, fautes: null, raison: "liste",
      texte: `${miens.length} réponse${miens.length > 1 ? "s" : ""} trouvée${miens.length > 1 ? "s" : ""} sur ${slots.length}` });
  }
  finaliserManche(s, el, resultats, `${slots.filter(x => x.par).length} / ${slots.length} trouvées`, slots);
}

// ---------- mini-jeux ----------
const sec = n => (n / 1000).toFixed(2).replace(".", ",");
const FL = require("./flserveur");
const MOR = require("./morpionserveur");
const DES = require("./dessinserveur");
const CH = require("./chasseserveur");
const BL = require("./blufferserveur");
const MIM = require("./mimeserveur");
const INT = require("./intrusserveur");
const EQ_GROUPES = ["dessin", "mimes", "intrus"];                   // jeux d'équipe qui demandent au moins 2 joueurs par équipe
const MJ = {
  mimes: { duree: MIM.DUREE_MAX, mieux: "haut", unite: n => `${n} mot${n > 1 ? "s" : ""} trouvé${n > 1 ? "s" : ""}`, max: 100, solo: [3, 0] },
  intrus: { duree: INT.DUREE_MAX, mieux: "haut", unite: n => `${n} intrus démasqué${n > 1 ? "s" : ""}`, max: 10, solo: [3, 0] },
  bluffer: { duree: BL.DUREE_MAX, mieux: "haut", unite: n => n % 10 === 0 ? "éliminé" : "survivant", max: 100000, solo: [33, 0] },
  chasse: { duree: CH.DUREE_MAX + 2, mieux: "haut", unite: n => `${(n / 1000).toFixed(1).replace(".", ",")} s`, max: 80000, solo: [50000, 0] },
  chasse2: { duree: CH.DUREE_MAX + 2, mieux: "haut", unite: n => `${(n / 1000).toFixed(1).replace(".", ",")} s`, max: 80000, solo: [50000, 0] },
  dessin: { duree: DES.DUREE_MAX, mieux: "haut", unite: n => `${n} mot${n > 1 ? "s" : ""} trouvé${n > 1 ? "s" : ""}`, max: 100, solo: [3, 0] },
  suite: { duree: 90, mieux: "bas", unite: n => `${sec(n)} s`, max: 150000, min: 2500, solo: [25000, 70000] },
  intrus: { duree: 90, mieux: "bas", unite: n => `${sec(n)} s`, max: 150000, min: 2500, solo: [20000, 60000] },
  anagramme: { duree: 100, mieux: "bas", unite: n => `${sec(n)} s`, max: 170000, min: 2500, solo: [30000, 80000] },
  ordre: { duree: 70, mieux: "bas", unite: n => `${sec(n)} s`, max: 110000, min: 2500, solo: [25000, 50000] },
  comparer: { duree: 70, mieux: "bas", unite: n => `${sec(n)} s`, max: 110000, min: 2500, solo: [15000, 40000] },
  compte: { duree: 80, mieux: "bas", unite: n => `${sec(n)} s`, max: 130000, min: 2500, solo: [25000, 60000] },
  labyrinthe: { duree: 90, mieux: "bas", unite: n => `${sec(n)} s`, max: 330000, min: 4000, solo: [20000, 90000] },
  code: { duree: 100, mieux: "bas", unite: n => `${sec(n)} s`, max: 170000, min: 2500, solo: [25000, 80000] },
  paires: { duree: 70, mieux: "bas", unite: n => `${sec(n)} s`, max: 120000, min: 4000, solo: [20000, 50000] },
  morpion: { duree: MOR.DUREE_MAX, mieux: "haut", unite: n => `${n - 1} pt${n - 1 > 1 ? "s" : ""}`, max: 100, solo: [4, 0] },
  fl: { duree: FL.DUREE_MAX, mieux: "haut", unite: n => `${(n / 1000).toFixed(1).replace(".", ",")} s`, max: 130000, solo: [60000, 0] },
  ballon: { duree: 60, mieux: "haut", unite: n => `${n} pt${n > 1 ? "s" : ""}`, max: 400, solo: [120, 0] },
  saute: { duree: 60, mieux: "haut", unite: n => `${n} saut${n > 1 ? "s" : ""}`, max: 120, solo: [30, 0] },
  pieces: { duree: 40, mieux: "haut", unite: n => `${n} pt${n > 1 ? "s" : ""}`, max: 400, solo: [40, 0] },
  sprint: { duree: 40, mieux: "bas", unite: n => `${sec(n)} s`, max: 80000, min: 4000, solo: [12000, 30000] },
  taupes: { duree: 30, mieux: "haut", unite: n => `${n} taupe${n > 1 ? "s" : ""}`, max: 120, solo: [25, 0] },
  simon: { duree: 60, mieux: "haut", unite: n => `niveau ${n}`, max: 40, solo: [9, 0] },
  calcul: { duree: 60, mieux: "bas", unite: n => `${sec(n)} s`, max: 90000, min: 3000, solo: [15000, 45000] },
  corde: { duree: 10, mieux: "haut", unite: n => `${n} coups`, max: 120, solo: [70, 0] },
  frappe: { duree: 45, mieux: "haut", unite: n => `${n} mot${n > 1 ? "s" : ""}`, max: 220, solo: [30, 0] },
  asteroides: { duree: 40, mieux: "haut", unite: n => `${(n / 1000).toFixed(1).replace(".", ",")} s`, max: 40000, solo: [30000, 0] },
  duel: { duree: 40, mieux: "bas", unite: n => `${sec(n)} s au total`, max: 20000, min: 500, solo: [1500, 3000] },
  cible: { duree: 30, mieux: "bas", unite: n => `${sec(n)} s au total`, max: 12000, min: 600, solo: [2500, 6000] },
  chaine: { duree: 30, mieux: "bas", unite: n => `${sec(n)} s`, max: 60000, min: 2000, solo: [12000, 30000] },
  pile: { duree: 50, mieux: "bas", unite: n => `écart total ${sec(n)} s`, max: 12000, min: 0, solo: [300, 2500] },
  couleur: { duree: 40, mieux: "bas", unite: n => `${sec(n)} s`, max: 60000, min: 2500, solo: [8000, 25000] }
};
function actifs(s) { return [...s.joueurs.values()].filter(j => j.connexions > 0); }
// qui doit cliquer « OK » et jouer : tout le monde, ou seulement les 2 duellistes
function participants(s) { return s.duellistes ? actifs(s).filter(j => s.duellistes.includes(j.id)) : actifs(s); }
function verifierTousPrets(s) {
  const a = participants(s);
  if (s.etat === "minijeu-intro" && a.length && a.every(j => s.prets.has(j.id))) lancerMiniJeu(s);
}
function verifierTousRapports(s) {
  const a = participants(s);
  if (s.etat === "minijeu" && (!a.length || a.every(j => s.rapports.has(j.id)))) cloreMiniJeu(s);
}
function lancerMiniJeu(s) {
  if (s.etat !== "minijeu-intro") return;
  clearTimeout(s.minuteur);
  const el = s.paquet[s.manche], d = MJ[el.minijeu].duree * 1000;
  s.etat = "minijeu";
  s.rapports = new Map();
  s.progres = new Map();
  s.debutMJ = Date.now() + 4000;            // 3-2-1 affiché chez tous les joueurs
  s.dureeManche = d;
  s.finManche = s.debutMJ + d;
  s.minuteur = setTimeout(() => cloreMiniJeu(s), 4000 + d + 6000);
  if (el.minijeu === "fl") demarrerFl(s, el);
  if (el.minijeu === "morpion") demarrerMorpion(s);
  if (el.minijeu === "bluffer") demarrerBluffer(s);
  if (el.minijeu === "dessin") demarrerDessin(s);
  if (el.minijeu === "mimes") demarrerMimes(s);
  if (el.minijeu === "intrus") demarrerIntrus(s);
  if (el.minijeu === "chasse" || el.minijeu === "chasse2") demarrerChasse(s, el);
  diffuser(s);
}

// ---------- Fuis la lave (course aux flèches) ----------
function demarrerFl(s, el) {
  clearInterval(s.flTimer);
  s.fl = FL.creer(participants(s).map(j => ({ id: j.id, nom: j.nom })), el.graine, s.debutMJ);
  let prec = Date.now(), fin = false;
  s.flTimer = setInterval(() => {
    const g = s.fl;
    if (!g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.flTimer);
    const now = Date.now(), dt = (now - prec) / 1000; prec = now;
    FL.maj(g, dt);
    let change = false;
    for (const m of g.nouveauxMorts.splice(0)) { s.rapports.set(m.id, m.ms); change = true; }
    envoyer(s, "fl", FL.instantane(g));
    if (change) diffuser(s);
    if (g.fini && !fin) { fin = true; setTimeout(() => { clearInterval(s.flTimer); s.fl = null; for (const j of participants(s)) if (!s.rapports.has(j.id)) s.rapports.set(j.id, 1); verifierTousRapports(s); }, 2500); }
  }, 40);
}

// ---------- Chasse au monstre ----------
function demarrerChasse(s, el) {
  clearInterval(s.chTimer);
  s.chasse = CH.creer(participants(s).map(j => ({ id: j.id, nom: j.nom })), s.monstreId, el.graine, s.debutMJ);
  let prec = Date.now(), fin = false, n = 0;
  s.chTimer = setInterval(() => {
    const g = s.chasse;
    if (!g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.chTimer);
    const now = Date.now(), dt = (now - prec) / 1000; prec = now;
    CH.maj(g, dt);
    let change = false;
    for (const p of g.nouveauxPris.splice(0)) { s.rapports.set(p.id, p.ms); change = true; }
    if (n++ % 2 === 0) {
      const snap = CH.instantane(g, (n >> 1) % 25 === 0 || n < 6);
      if (g.mon.humain && g.pl.some(p => p.inv > 0)) {       // le monstre-joueur ne voit pas les joueurs invisibles
        const autres = [...s.joueurs.keys()].filter(id => id !== g.mon.id);
        envoyerA(s, autres, "chasse", snap); envoyerA(s, [g.mon.id], "chasse", CH.pourMonstre(snap));
      } else envoyer(s, "chasse", snap);
    }
    if (change) diffuser(s);
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => {
        clearInterval(s.chTimer);
        for (const p of g.pl) if (!s.rapports.has(p.id)) s.rapports.set(p.id, Math.round(CH.DUREE_MAX * 1000));
        if (g.mon.id) s.rapports.set(g.mon.id, 1);
        s.chasse = null;
        verifierTousRapports(s);
      }, 2200);
    }
  }, 20);
}

// ---------- Dessin en équipe ----------
function viderDessin(s, g) {
  for (const o of g.sortie.splice(0)) {
    if (o.id) envoyerA(s, [o.id], "dessin", o.data);
    else { const e = g.eq[o.eq]; envoyerA(s, e.membres.map(m => m.id).filter(id => id !== o.sauf), "dessin", o.data); }
  }
}
function demarrerDessin(s) {
  clearInterval(s.desTimer);
  s.des = DES.creer(s.equipes, s.debutMJ);
  let fin = false;
  s.desTimer = setInterval(() => {
    const g = s.des;
    if (!g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.desTimer);
    if (!g.lance && Date.now() >= g.debut) DES.demarrer(g);
    DES.maj(g);
    viderDessin(s, g);
    for (const e of g.eq) envoyerA(s, e.membres.map(m => m.id), "dessin", DES.etatEquipe(g, e));
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => {
        clearInterval(s.desTimer);
        for (const [id, v] of DES.scores(g)) s.rapports.set(id, v);
        s.des = null;
        verifierTousRapports(s);
      }, 1500);
    }
  }, 300);
}

// ---------- Mimes et indices (en équipe) ----------
function viderMimes(s, g) {
  for (const o of g.sortie.splice(0)) {
    if (o.id) envoyerA(s, [o.id], "mimes", o.data);
    else envoyerA(s, g.eq[o.eq].membres.map(m => m.id), "mimes", o.data);
  }
}
function demarrerMimes(s) {
  clearInterval(s.mimTimer);
  s.mim = MIM.creer(s.equipes, s.debutMJ);
  let fin = false;
  s.mimTimer = setInterval(() => {
    const g = s.mim;
    if (!g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.mimTimer);
    if (!g.lance && Date.now() >= g.debut) MIM.demarrer(g);
    MIM.maj(g); viderMimes(s, g);
    for (const e of g.eq) envoyerA(s, e.membres.map(m => m.id), "mimes", MIM.etatEquipe(g, e));
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => { clearInterval(s.mimTimer); for (const [id, v] of MIM.scores(g)) s.rapports.set(id, v); s.mim = null; verifierTousRapports(s); }, 1500);
    }
  }, 300);
}

// ---------- Qui est l'intrus ? (en équipe) ----------
function demarrerIntrus(s) {
  clearInterval(s.intTimer);
  const g = s.intr = INT.creer(s.equipes, s.debutMJ);
  let fin = false, vu = -1, dernier = 0;
  const envoyerTous = () => { for (const e of g.eq) for (const m of e.membres) envoyerA(s, [m.id], "intrus", INT.etatPour(g, m.id)); };
  s.intTimer = setInterval(() => {
    if (s.intr !== g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.intTimer);
    const now = Date.now(); INT.maj(g, now);
    if (g.v !== vu || now - dernier > 1000) { vu = g.v; dernier = now; envoyerTous(); }
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => { clearInterval(s.intTimer); for (const [id, v] of INT.scores(g)) s.rapports.set(id, v); s.intr = null; verifierTousRapports(s); }, 2500);
    }
  }, 250);
}

// ---------- Bluffer de l'année ----------
function demarrerBluffer(s) {
  clearInterval(s.blTimer);
  const g = s.bl = BL.creer(participants(s).map(j => ({ id: j.id, nom: j.nom })), s.debutMJ);
  let fin = false, vu = -1, dernier = 0;
  s.blTimer = setInterval(() => {
    if (s.bl !== g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.blTimer);
    const now = Date.now(); BL.maj(g, now);
    if (g.v !== vu || now - dernier > 1000) {
      vu = g.v; dernier = now;
      for (const id of s.joueurs.keys()) envoyerA(s, [id], "bluffer", BL.instantane(g, id));
    }
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => {
        clearInterval(s.blTimer);
        for (const [id, v] of BL.scores(g)) s.rapports.set(id, v);
        s.bl = null;
        verifierTousRapports(s);
      }, 4500);
    }
  }, 250);
}

// ---------- Morpion ----------
function demarrerMorpion(s) {
  clearInterval(s.morTimer);
  s.mor = MOR.creer(participants(s).map(j => ({ id: j.id, nom: j.nom })), s.debutMJ);
  let fin = false;
  s.morTimer = setInterval(() => {
    const g = s.mor;
    if (!g || s.etat !== "minijeu" || salles.get(s.code) !== s) return clearInterval(s.morTimer);
    envoyer(s, "morpion", MOR.instantane(g));
    if (g.fini && !fin) {
      fin = true;
      setTimeout(() => {
        clearInterval(s.morTimer);
        for (const [id, v] of MOR.scores(g)) s.rapports.set(id, v);
        s.mor = null;
        verifierTousRapports(s);
      }, 1200);
    }
  }, 150);
}

function cloreMiniJeu(s) {
  if (s.etat !== "minijeu") return;
  clearTimeout(s.minuteur);
  const el = s.paquet[s.manche], cfg = MJ[el.minijeu];
  const joueurs = [...s.joueurs.values()];
  const valide = j => s.rapports.has(j.id) && (cfg.mieux === "bas" || s.rapports.get(j.id) > 0);
  const meilleur = (a, b) => cfg.mieux === "haut" ? a > b : a < b;
  const n = joueurs.length;
  if (s.monstreId && el.minijeu === "chasse2") return cloreMonstre(s, el, cfg);
  if (s.equipes) return cloreEquipes(s, el, cfg, valide, meilleur);
  if (s.duellistes) return cloreDuel(s, el, cfg, valide, meilleur);
  const resultats = joueurs.map(j => {
    const v = valide(j) ? s.rapports.get(j.id) : null;
    let points = 0, rang = null;
    if (v !== null) {
      rang = 1 + joueurs.filter(o => valide(o) && meilleur(s.rapports.get(o.id), v)).length;
      if (n > 1) points = Math.round(((n - rang) / (n - 1)) * 100) / 100;
      else points = Math.round(Math.max(0, Math.min(1, (v - cfg.solo[1]) / (cfg.solo[0] - cfg.solo[1]))) * 4) / 4;
    }
    return { id: j.id, nom: j.nom, reponse: v === null ? "" : cfg.unite(v), points, fautes: null, raison: "mj", rang,
      texte: v === null ? "pas de score" : n > 1 ? (rang === 1 ? "1er" : rang + "e") + " sur " + n : "score personnel" };
  });
  for (const r of resultats) { const j = s.joueurs.get(r.id); j.score += r.points; j.derniersPoints = r.points; }
  const gagnants = resultats.filter(r => r.rang === 1);
  const titre = !gagnants.length ? "Personne n'a marqué de points"
    : n === 1 ? "Ton score : " + gagnants[0].reponse
    : "🏆 " + gagnants.map(g => g.nom).join(" & ") + " — " + gagnants[0].reponse;
  finaliserManche(s, el, resultats, titre);
}

// un joueur était le monstre : les survivants sont classés par temps de survie, le monstre marque d'autant plus qu'il a attrapé vite
function cloreMonstre(s, el, cfg) {
  const mid = s.monstreId, D = CH.DUREE_MAX * 1000;
  const humains = [...s.joueurs.values()].filter(j => j.id !== mid && s.rapports.has(j.id));
  const t = j => Math.min(D, s.rapports.get(j.id)), nh = humains.length;
  const resultats = [...s.joueurs.values()].map(j => {
    if (j.id === mid) {
      const pts = nh ? Math.round(Math.max(0, 1 - humains.reduce((a, h) => a + t(h) / D, 0) / nh) * 100) / 100 : 0;
      const pris = humains.filter(h => t(h) < D).length;
      return { id: j.id, nom: j.nom, reponse: "👹 monstre", points: pts, fautes: null, raison: "mj", rang: null, texte: `Monstre : ${pris} / ${nh} joueur${nh > 1 ? "s" : ""} attrapé${pris > 1 ? "s" : ""}` };
    }
    if (!humains.includes(j)) return { id: j.id, nom: j.nom, reponse: "", points: 0, fautes: null, raison: "mj", rang: null, texte: "spectateur" };
    const rang = 1 + humains.filter(o => t(o) > t(j)).length;
    const points = nh > 1 ? Math.round(((nh - rang) / (nh - 1)) * 100) / 100 : Math.round(Math.min(1, t(j) / D) * 100) / 100;
    return { id: j.id, nom: j.nom, reponse: cfg.unite(t(j)), points, fautes: null, raison: "mj", rang, texte: t(j) >= D ? "a survécu jusqu'au bout !" : "attrapé" };
  });
  for (const r of resultats) { const j = s.joueurs.get(r.id); j.score += r.points; j.derniersPoints = r.points; }
  const nomM = (s.joueurs.get(mid) || {}).nom;
  s.monstreId = null;
  finaliserManche(s, el, resultats, `👹 Le monstre était ${nomM}`);
}

// équipe contre équipe : on additionne les scores des membres ; chaque membre de l'équipe gagnante marque 1 pt (0,5 chacun si égalité)
function cloreEquipes(s, el, cfg, valide, meilleur) {
  const total = q => q.membres.reduce((n, m) => { const j = s.joueurs.get(m.id); return n + (j && valide(j) ? s.rapports.get(m.id) : cfg.mieux === "bas" ? cfg.max : 0); }, 0);
  const [A, B] = s.equipes, ta = total(A), tb = total(B);
  const gagnante = ta === tb ? null : (meilleur(ta, tb) ? A : B);
  const affiche = (q, t) => EQ_GROUPES.includes(el.minijeu) ? cfg.unite(Math.round(t / q.membres.length)) : cfg.unite(t);
  const resultats = [...s.joueurs.values()].map(j => {
    const q = s.equipes.find(x => x.membres.some(m => m.id === j.id));
    if (!q) return { id: j.id, nom: j.nom, reponse: "", points: 0, fautes: null, raison: "mj", rang: null, texte: "spectateur" };
    const v = valide(j) ? s.rapports.get(j.id) : null;
    const points = !gagnante ? 0.5 : q === gagnante ? 1 : 0;
    return { id: j.id, nom: j.nom, reponse: v === null ? "" : cfg.unite(v), points, fautes: null, raison: "mj", rang: null,
      texte: `${q.nom} : ${affiche(q, q === A ? ta : tb)} · ${!gagnante ? "égalité" : q === gagnante ? "victoire" : "défaite"}` };
  });
  for (const r of resultats) { const j = s.joueurs.get(r.id); j.score += r.points; j.derniersPoints = r.points; }
  const titre = !gagnante ? `🤝 Égalité entre les deux équipes (${affiche(A, ta)})` : `🏆 ${gagnante.nom} gagne (${affiche(A, ta)} contre ${affiche(B, tb)})`;
  s.equipes = null;
  finaliserManche(s, el, resultats, titre);
}

// duel : le gagnant vole 1 point au perdant (un perdant à 0 ne descend pas sous 0)
function cloreDuel(s, el, cfg, valide, meilleur) {
  const [ia, ib] = s.duellistes, A = s.joueurs.get(ia), B = s.joueurs.get(ib);
  const va = A && valide(A) ? s.rapports.get(ia) : null, vb = B && valide(B) ? s.rapports.get(ib) : null;
  let gagnant = null, perdant = null;
  if (va !== null && vb === null) { gagnant = A; perdant = B; }
  else if (vb !== null && va === null) { gagnant = B; perdant = A; }
  else if (va !== null && vb !== null && va !== vb) { [gagnant, perdant] = meilleur(va, vb) ? [A, B] : [B, A]; }
  const vol = perdant ? Math.min(1, perdant.score) : 0;
  const resultats = [...s.joueurs.values()].map(j => {
    const duelliste = j.id === ia || j.id === ib;
    const v = j.id === ia ? va : j.id === ib ? vb : null;
    let points = 0, texte = "spectateur";
    if (duelliste) {
      if (!gagnant) texte = "égalité : personne ne perd de point";
      else if (j === gagnant) { points = 1; texte = vol ? "vole 1 point" : "gagne le duel (l'autre n'avait aucun point à perdre)"; }
      else { points = -vol; texte = vol ? "se fait voler 1 point" : "perd le duel (aucun point à perdre)"; }
      if (v === null) texte = "pas de score · " + texte;
    }
    return { id: j.id, nom: j.nom, reponse: duelliste ? (v === null ? "" : cfg.unite(v)) : "", points, fautes: null, raison: "mj", rang: null, texte };
  });
  for (const r of resultats) { const j = s.joueurs.get(r.id); j.score += r.points; j.derniersPoints = r.points; }
  const titre = !gagnant ? `⚔️ Égalité entre ${A.nom} et ${B.nom}` : `⚔️ ${gagnant.nom} bat ${perdant.nom}${vol ? " et lui vole 1 point !" : " !"}`;
  s.duellistes = null;
  finaliserManche(s, el, resultats, titre);
}

function terminer(s) {
  clearTimeout(s.minuteur);
  // mode « réponses à la fin » : correction question par question, menée par l'hôte
  if (s.reglages.reponsesFin && s.historique.length && s.etat !== "correction") {
    s.etat = "correction";
    s.correction = { index: 0, phase: "reponses" };
  } else {
    s.etat = "fin";
    s.correction = null;
  }
  diffuser(s);
}

function verifierTousRepondu(s) {
  if (s.paquet[s.manche] && s.paquet[s.manche].liste) return;
  const actifs = [...s.joueurs.values()].filter(j => j.connexions > 0);
  if (actifs.length && actifs.every(j => j.reponse !== null)) cloreManche(s);
}

function joueurAuth(s, corps) {
  const j = s && s.joueurs.get(corps.id);
  return j && j.jeton === corps.jeton ? j : null;
}

function lireReglages(corps, actuels) {
  return {
    categories: corps.categories !== undefined ? contenu.validerChoix(corps.categories) : actuels.categories,
    manches: corps.manches !== undefined ? Math.max(0, Math.min(1000, parseInt(corps.manches, 10) || 0)) : actuels.manches,
    secondes: corps.secondes !== undefined ? Math.max(5, Math.min(60, parseInt(corps.secondes, 10) || 15)) : actuels.secondes,
    reponsesFin: corps.reponsesFin !== undefined ? !!corps.reponsesFin : actuels.reponsesFin,
  };
}

// ---------- API ----------
async function api(req, res, url) {
  const route = url.pathname;

  if (route === "/api/catalogue" && req.method === "GET") return json(res, 200, contenu.catalogue());

  // ----- galerie des photos d'animaux -----
  if (route === "/api/galerie" && req.method === "GET") return json(res, 200, { animaux: contenu.listeGalerie(), modifiable: depuisCetOrdinateur(req) });
  if (route === "/api/galerie/info" && req.method === "GET") return json(res, 200, await contenu.infoImage(url.searchParams.get("id")));
  if (route === "/api/galerie/changer" && req.method === "POST") {
    if (!depuisCetOrdinateur(req)) return json(res, 403, { erreur: "Les photos ne peuvent être changées que depuis l'ordinateur qui fait tourner le serveur." });
    let corps;
    try { corps = await lireCorps(req); } catch { return json(res, 400, { erreur: "Requête invalide" }); }
    try { return json(res, 200, await contenu.changerImage(String(corps.id), corps.sens)); }
    catch (e) { return json(res, 400, { erreur: e.message }); }
  }

  if (route === "/api/evenements" && req.method === "GET") {
    const s = salles.get(url.searchParams.get("salle"));
    const j = joueurAuth(s, { id: url.searchParams.get("id"), jeton: url.searchParams.get("jeton") });
    if (!j) return json(res, 403, { erreur: "Session invalide" });
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive", "X-Accel-Buffering": "no" });
    res.write("retry: 2000\n\n");
    res.jid = j.id; s.clients.add(res); j.connexions++;
    diffuser(s);
    const ping = setInterval(() => res.write(": ping\n\n"), 20000);
    req.on("close", () => {
      clearInterval(ping); s.clients.delete(res); j.connexions--;
      if (s.etat === "question") verifierTousRepondu(s);
      verifierTousPrets(s); verifierTousRapports(s);
      diffuser(s);
    });
    return;
  }

  if (req.method !== "POST") return json(res, 405, { erreur: "Méthode non autorisée" });
  let corps;
  try { corps = await lireCorps(req); } catch { return json(res, 400, { erreur: "Requête invalide" }); }

  if (route === "/api/creer" || route === "/api/rejoindre") {
    const nom = nettoyerNom(corps.nom);
    if (!nom) return json(res, 400, { erreur: "Choisis un pseudo." });
    let s;
    if (route === "/api/creer") s = nouvelleSalle();
    else {
      s = salles.get(String(corps.salle || "").toUpperCase().trim());
      if (!s) return json(res, 404, { erreur: "Aucune partie avec ce code." });
      if (s.joueurs.size >= MAX_JOUEURS) return json(res, 400, { erreur: "La partie est pleine." });
      if ([...s.joueurs.values()].some(j => j.nom.toLowerCase() === nom.toLowerCase())) return json(res, 400, { erreur: "Ce pseudo est déjà pris dans cette partie." });
    }
    const j = { id: id(), jeton: jeton(), nom, score: 0, reponse: null, derniersPoints: null, connexions: 0, look: nettoyerLook(corps.look) };
    s.joueurs.set(j.id, j);
    if (!s.hoteId) s.hoteId = j.id;
    diffuser(s);
    return json(res, 200, { salle: s.code, id: j.id, jeton: j.jeton });
  }

  const s = salles.get(corps.salle);
  const j = joueurAuth(s, corps);
  if (!j) return json(res, 403, { erreur: "Session invalide" });
  const hote = j.id === s.hoteId;

  if (route === "/api/reglages") {
    if (!hote) return json(res, 403, { erreur: "Seul l'hôte peut changer les réglages." });
    if (s.etat !== "attente" && s.etat !== "fin") return json(res, 400, { erreur: "Partie en cours." });
    s.reglages = lireReglages(corps, s.reglages);
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/lancer") {
    if (!hote) return json(res, 403, { erreur: "Seul l'hôte peut lancer la partie." });
    if (s.etat !== "attente" && s.etat !== "fin") return json(res, 400, { erreur: "Partie déjà en cours." });
    s.reglages = lireReglages(corps, s.reglages);
    const nbCo = actifs(s).length;
    if (nbCo % 2 !== 0 || nbCo < 2) delete s.reglages.categories.equipes;       // équipes : nombre de joueurs pair uniquement
    if (!Object.keys(s.reglages.categories).length) return json(res, 400, { erreur: nbCo % 2 ? "Les jeux d'équipe demandent un nombre pair de joueurs : choisis d'autres catégories." : "Coche au moins une catégorie." });
    s.etat = "preparation";
    diffuser(s);
    let paquet = [];
    try { paquet = await contenu.construirePaquet(s.reglages.categories, s.reglages.manches, s.dejaVus); } catch (e) { console.error(e); }
    if (!paquet.length) {
      s.etat = "attente"; diffuser(s);
      return json(res, 400, { erreur: "Impossible de préparer les questions (connexion Internet ?)." });
    }
    // « questions en or » : points doublés (environ 1 question sur 5, jamais les 2 premières)
    s.paquet = paquet.map((e, i) => ({ ...e, graine: e.minijeu ? Math.floor(Math.random() * 2147483000) + 1 : e.graine, or: !e.minijeu && !e.fatals && i >= 2 && Math.random() < 0.22 }));
    for (const e of paquet) s.dejaVus.add(e.cle);   // ces questions seront évitées dans les parties suivantes
    s.partie++;
    s.manche = -1;
    s.historique = [];
    for (const x of s.joueurs.values()) { x.score = 0; x.derniersPoints = null; }
    contenu.prechargerMedias(paquet.slice(0, 3)).then(() => contenu.prechargerMedias(paquet.slice(3)));
    await contenu.prechargerMedias(paquet.slice(0, 1));
    demarrerManche(s);
    return json(res, 200, { ok: true, questions: paquet.length });
  }

  if (route === "/api/repondre") {
    if (s.etat !== "question") return json(res, 400, { erreur: "Pas de question en cours." });
    if (Date.now() > limitePerso(s) + TOLERANCE) return json(res, 400, { erreur: "Temps écoulé." });
    if (j.reponse !== null) return json(res, 400, { erreur: "Réponse déjà envoyée." });
    j.reponse = Array.isArray(corps.reponse)
      ? corps.reponse.slice(0, 2).map(x => String(x || "").slice(0, 60))
      : String(corps.reponse || "").slice(0, 60);
    diffuser(s);
    verifierTousRepondu(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/profil") {                       // change l'apparence (tête, couleur du pseudo, cadre, niveau)
    j.look = nettoyerLook(corps.look);
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/bannir") {                       // l'hôte supprime définitivement la question en cours (catégories "questions" uniquement)
    if (!hote) return json(res, 403, { erreur: "Seul l'hôte peut supprimer une question." });
    if (!["question", "revelation", "pause"].includes(s.etat)) return json(res, 400, { erreur: "Pas de question en cours." });
    const el = s.paquet[s.manche];
    if (!contenu.bannir(el)) return json(res, 400, { erreur: "Cette question ne peut pas être supprimée." });
    el.bannie = true;
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/abandon") {                      // abandonner la question : il faut que TOUS les joueurs connectés le demandent
    if (s.etat !== "question") return json(res, 400, { erreur: "Pas de question en cours." });
    if (!s.abandons) s.abandons = new Set();
    if (corps.annuler) s.abandons.delete(j.id); else s.abandons.add(j.id);
    diffuser(s);
    const ac = actifs(s);
    if (ac.length && ac.every(x => s.abandons.has(x.id))) cloreManche(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/liste") {
    if (s.etat !== "question") return json(res, 400, { erreur: "Pas de question en cours." });
    const el = s.paquet[s.manche];
    if (!el.liste) return json(res, 400, { erreur: "Cette question n'est pas une liste." });
    if (Date.now() > limitePerso(s) + TOLERANCE) return json(res, 400, { erreur: "Temps écoulé." });
    const rep = String(corps.reponse || "").slice(0, 60);
    if (!rep.trim()) return json(res, 200, { ok: false, message: "Écris une réponse." });
    // la réponse est comparée à toutes les entrées de la liste ; les autres entrées servent de « mauvaises réponses » pour éviter les confusions
    const items = el.liste.items;
    let meilleur = -1, pm = 0;
    items.forEach((it, i) => {
      const autres = items.filter((_, k) => k !== i).flatMap(x => x.bons);
      const r = contenu.noterElement({ bons: it.bons, autres, options: { court: 3, chiffres: true } }, rep);
      if (r.points > pm) { pm = r.points; meilleur = i; }
    });
    if (meilleur < 0 || pm < 0.5) return json(res, 200, { ok: false, message: "Pas dans la liste." });
    if (s.trouves.has(meilleur)) {
      const par = s.trouves.get(meilleur);
      return json(res, 200, { ok: false, message: par.id === j.id ? "Tu l'as déjà trouvée." : `Déjà trouvée par ${par.nom} !` });
    }
    s.trouves.set(meilleur, { id: j.id, nom: j.nom });
    diffuser(s);
    const fini = s.trouves.size === items.length;
    if (fini) cloreManche(s);
    return json(res, 200, { ok: true, reponse: items[meilleur].reponse, points: items[meilleur].points, numero: meilleur + 1 });
  }

  if (route === "/api/fl") {
    if (s.etat === "minijeu" && s.fl) FL.entree(s.fl, j.id, { t: String(corps.t), n: corps.n });
    return json(res, 200, { ok: true });
  }

  if (route === "/api/chasse") {
    if (s.etat === "minijeu" && s.chasse) CH.entree(s.chasse, j.id, { d: String(corps.d || ""), s: !!corps.s, a: !!corps.a });
    return json(res, 200, { ok: true });
  }

  if (route === "/api/dessin") {
    if (s.etat === "minijeu" && s.des) { DES.entree(s.des, j.id, corps); viderDessin(s, s.des); }
    return json(res, 200, { ok: true });
  }

  if (route === "/api/mimes") {
    if (s.etat === "minijeu" && s.mim) { MIM.entree(s.mim, j.id, corps); viderMimes(s, s.mim); }
    return json(res, 200, { ok: true });
  }
  if (route === "/api/intrus") {
    if (s.etat === "minijeu" && s.intr) INT.entree(s.intr, j.id, corps);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/bluffer") {
    if (s.etat === "minijeu" && s.bl) { BL.entree(s.bl, j.id, corps); }
    return json(res, 200, { ok: true });
  }

  if (route === "/api/morpion") {
    if (s.etat === "minijeu" && s.mor) MOR.entree(s.mor, j.id, Number(corps.i));
    return json(res, 200, { ok: true });
  }

  if (route === "/api/mjprogres") {
    if (s.etat !== "minijeu" || !s.duellistes || !s.duellistes.includes(j.id)) return json(res, 200, { ok: true });
    s.progres = s.progres || new Map();
    s.progres.set(j.id, { texte: String(corps.texte || "").slice(0, 40), v: Math.max(0, Math.min(1000000, Number(corps.v) || 0)) });
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/pret") {
    if (s.etat !== "minijeu-intro") return json(res, 400, { erreur: "Pas de mini-jeu en attente." });
    if (s.duellistes && !s.duellistes.includes(j.id)) return json(res, 200, { ok: true });
    s.prets.add(j.id);
    diffuser(s);
    verifierTousPrets(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/mjscore") {
    if (s.etat !== "minijeu") return json(res, 400, { erreur: "Pas de mini-jeu en cours." });
    if (s.rapports.has(j.id) || (s.duellistes && !s.duellistes.includes(j.id))) return json(res, 200, { ok: true });
    const el = s.paquet[s.manche], cfg = MJ[el.minijeu];
    if (Date.now() < s.debutMJ - 500) return json(res, 400, { erreur: "Trop tôt." });
    let v = Math.round(Number(corps.score));
    if (!Number.isFinite(v)) return json(res, 400, { erreur: "Score invalide." });
    v = Math.max(cfg.min || 0, Math.min(cfg.max, v));   // plafonds anti-triche
    s.rapports.set(j.id, v);
    diffuser(s);
    verifierTousRapports(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/correction") {
    if (!hote) return json(res, 403, { erreur: "Seul l'hôte mène la correction." });
    if (s.etat !== "correction") return json(res, 400, { erreur: "Pas de correction en cours." });
    const c = s.correction;
    if (corps.action === "precedent") {
      if (c.phase === "verdict") c.phase = "reponses";
      else if (c.index > 0) { c.index--; c.phase = "verdict"; }
    } else if (corps.action === "fin") {
      return terminer(s), json(res, 200, { ok: true });
    } else {
      if (c.phase === "reponses") c.phase = "verdict";
      else if (c.index < s.historique.length - 1) { c.index++; c.phase = "reponses"; }
      else { terminer(s); return json(res, 200, { ok: true }); }
    }
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/retour") {
    if (!hote) return json(res, 403, { erreur: "Seul l'hôte peut faire ça." });
    clearTimeout(s.minuteur);
    s.etat = "attente"; s.manche = -1; s.paquet = []; s.revelation = null; s.historique = []; s.correction = null;
    for (const x of s.joueurs.values()) { x.score = 0; x.derniersPoints = null; x.reponse = null; }
    diffuser(s);
    return json(res, 200, { ok: true });
  }

  if (route === "/api/quitter") {
    s.joueurs.delete(j.id);
    if (s.hoteId === j.id) s.hoteId = s.joueurs.keys().next().value || null;
    if (!s.joueurs.size) { clearTimeout(s.minuteur); salles.delete(s.code); }
    else { if (s.etat === "question") verifierTousRepondu(s); verifierTousPrets(s); verifierTousRapports(s); diffuser(s); }
    return json(res, 200, { ok: true });
  }

  json(res, 404, { erreur: "Route inconnue" });
}

function depuisCetOrdinateur(req) {
  const ip = req.socket.remoteAddress || "";
  return ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(ip) && !req.headers["x-forwarded-for"];
}

async function imageGalerie(res, id, i) {
  try {
    const { type, buf } = await contenu.octetsGalerie(id, parseInt(i, 10) || 0);
    res.writeHead(200, { "Content-Type": type, "Content-Length": buf.length, "Cache-Control": "no-cache" });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end(); }
}

// ---------- médias (servis par le serveur pour cacher la réponse) ----------
async function media(req, res, codeSalle, manche) {
  const s = salles.get(codeSalle);
  const m = parseInt(manche, 10);
  const el = s && s.paquet[m];
  if (!el || !el.media || m > s.manche) { res.writeHead(404); return res.end(); }
  try {
    const { type, buf } = await contenu.octetsMedia(el.media);
    // gestion des « Range » pour que le lecteur audio puisse rejouer / avancer
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const debut = range[1] ? parseInt(range[1], 10) : 0;
      const fin = range[2] ? Math.min(parseInt(range[2], 10), buf.length - 1) : buf.length - 1;
      res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${debut}-${fin}/${buf.length}`, "Accept-Ranges": "bytes", "Content-Length": fin - debut + 1, "Cache-Control": "private, max-age=3600" });
      return res.end(buf.subarray(debut, fin + 1));
    }
    res.writeHead(200, { "Content-Type": type, "Content-Length": buf.length, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" });
    res.end(buf);
  } catch (e) {
    console.error("Média indisponible :", el.cle, "→", e.message);
    res.writeHead(502); res.end();
  }
}

// ---------- fichiers statiques ----------
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
function statique(res, pathname) {
  const fichier = path.normalize(path.join(PUBLIC, pathname === "/" ? "index.html" : pathname));
  if (!fichier.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(fichier, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Introuvable"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fichier)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
}

const serveur = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) return api(req, res, url).catch(e => { console.error(e); json(res, 500, { erreur: "Erreur serveur" }); });
  const m = url.pathname.match(/^\/media\/([A-Z]{4})\/(\d+)$/);
  if (m) return media(req, res, m[1], m[2]);
  const g = url.pathname.match(/^\/galerie\/image\/([a-z0-9-]+)$/);
  if (g) return imageGalerie(res, g[1], url.searchParams.get("i"));
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  statique(res, p);
});

// Ménage : supprime les parties inactives depuis 2 heures
setInterval(() => {
  for (const [c, s] of salles) if (Date.now() - s.activite > 2 * 3600 * 1000 && !s.clients.size) { clearTimeout(s.minuteur); salles.delete(c); }
}, 10 * 60 * 1000);

serveur.listen(PORT, () => {
  console.log(`R_Culture en ligne : http://localhost:${PORT}`);
  // recherche tranquille de toutes les photos et de tous les cris, enregistrés pour les prochaines fois
  if (!process.env.SANS_PRECHAUFFAGE) setTimeout(() => contenu.prechauffer().then(() => console.log("Photos et cris : préchargement terminé.")), 3000);
});
