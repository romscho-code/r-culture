// R_Culture — client (aucun calcul de points ici : tout est fait par le serveur)
const $ = s => document.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
let session = null;  // { salle, id, jeton }
let etat = null;
let source = null;
let decalage = 0;    // horloge serveur - horloge locale
let tic = null;
let mancheAffichee = -1;
let catalogue = [];
let reglagesLocaux = null; // réglages en cours d'édition par l'hôte
let envoiReglages = null;
let saisieDouble = false;

const fmt = n => (Math.round(n * 100) / 100).toLocaleString("fr-FR");
const pts = n => fmt(n) + (n > 1 ? " pts" : " pt");
const classePts = p => p >= 1 ? "p1" : p > 0 ? "p05" : "p0";

async function post(route, corps) {
  const r = await fetch("/api/" + route, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...session, ...corps }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.erreur || "Erreur");
  return data;
}

fetch("/api/catalogue").then(r => r.json()).then(c => { catalogue = c; if (etat) afficher(etat); });

// ---------- accueil ----------
$("#pseudo").value = localStorage.getItem("rc-pseudo") || "";
async function entrer(route) {
  const nom = $("#pseudo").value.trim();
  const err = $("#erreur-accueil");
  err.textContent = "";
  if (!nom) { err.textContent = "Choisis d'abord un pseudo."; $("#pseudo").focus(); return; }
  localStorage.setItem("rc-pseudo", nom);
  try {
    session = null;
    const d = await post(route, { nom, salle: $("#code").value, look: PROFIL.look() });
    session = { salle: d.salle, id: d.id, jeton: d.jeton };
    sessionStorage.setItem("rc-session", JSON.stringify(session));
    connecter();
  } catch (e) { err.textContent = e.message; }
}
// lien d'invitation : http://site/?salle=ABCD pré-remplit le code
const codeLien = new URLSearchParams(location.search).get("salle");
if (codeLien) { $("#code").value = codeLien.toUpperCase().slice(0, 4); $("#pseudo").focus(); }
$("#btn-lien").onclick = async () => {
  const lien = `${location.origin}/?salle=${etat ? etat.code : ""}`;
  try { await navigator.clipboard.writeText(lien); $("#lien-copie").textContent = "Lien copié ✔"; }
  catch { $("#lien-copie").textContent = lien; }
};
$("#btn-creer").onclick = () => entrer("creer");
$("#btn-rejoindre").onclick = () => entrer("rejoindre");
$("#code").addEventListener("keydown", e => { if (e.key === "Enter") entrer("rejoindre"); });
$("#pseudo").addEventListener("keydown", e => { if (e.key === "Enter") entrer($("#code").value.trim() ? "rejoindre" : "creer"); });

// ---------- connexion temps réel ----------
function connecter() {
  if (source) source.close();
  source = new EventSource("/api/evenements?" + new URLSearchParams(session));
  source.onmessage = e => afficher(JSON.parse(e.data));
  source.addEventListener("bluffer", e => { if (typeof BLUFFER !== "undefined") BLUFFER.recevoir(JSON.parse(e.data)); });
  source.addEventListener("chasse", e => { if (typeof CHASSE !== "undefined") CHASSE.recevoir(JSON.parse(e.data)); });
  source.addEventListener("mimes", e => { if (typeof MIMES !== "undefined") MIMES.recevoir(JSON.parse(e.data)); });
  source.addEventListener("intrus", e => { if (typeof INTRUS !== "undefined") INTRUS.recevoir(JSON.parse(e.data)); });
  source.addEventListener("dessin", e => { if (typeof DESSIN !== "undefined") DESSIN.recevoir(JSON.parse(e.data)); });
  source.addEventListener("morpion", e => { if (typeof MORPION !== "undefined") MORPION.recevoir(JSON.parse(e.data)); });
  source.addEventListener("fl", e => { if (typeof FLECHES !== "undefined") FLECHES.recevoir(JSON.parse(e.data)); });
  source.onerror = () => {
    if (source.readyState === EventSource.CLOSED) {
      sessionStorage.removeItem("rc-session");
      $("#erreur-accueil").textContent = "La partie n'existe plus. Crée-en une nouvelle ou rejoins-en une autre.";
      $("#ecran-partie").classList.add("cache");
      $("#ecran-accueil").classList.remove("cache");
    }
  };
  $("#ecran-accueil").classList.add("cache");
  $("#ecran-partie").classList.remove("cache");
}

// ---------- affichage général ----------
function afficher(e) {
  etat = e;
  decalage = e.maintenant - Date.now();
  const hote = e.hoteId === session.id;
  $("#barre-info").textContent = `Partie ${e.code}` + (hote ? " · tu es l'hôte" : "");
  afficherJoueurs(e);

  ["attente", "preparation", "jeu", "minijeu", "correction", "fin"].forEach(v => $("#vue-" + v).classList.add("cache"));
  if (!["question", "revelation", "correction"].includes(e.etat)) { $("#son").pause(); }
  if (e.etat !== "correction") cleCorrection = null;

  if (e.etat === "attente") {
    $("#vue-attente").classList.remove("cache");
    afficherReglages(e, hote);
    mancheAffichee = -1;
    mjManche = -1;
  }
  if (e.etat === "preparation") $("#vue-preparation").classList.remove("cache");
  if (["question", "revelation", "pause"].includes(e.etat)) afficherJeu(e);
  else arreterChrono();
  if (["minijeu-intro", "minijeu"].includes(e.etat)) afficherMiniJeu(e);
  else { if (typeof MiniJeux !== "undefined") MiniJeux.arreter(); if (typeof FLECHES !== "undefined") FLECHES.arreter(); if (typeof MORPION !== "undefined") MORPION.arreter(); if (typeof DESSIN !== "undefined") DESSIN.arreter(); if (typeof CHASSE !== "undefined") CHASSE.arreter(); if (typeof BLUFFER !== "undefined") BLUFFER.arreter(); if (typeof MIMES !== "undefined") MIMES.arreter(); if (typeof INTRUS !== "undefined") INTRUS.arreter(); }
  if (e.etat === "correction") afficherCorrection(e, hote);
  if (e.etat === "fin") { afficherFin(e, hote); PROFIL.partieTerminee(e, session.id); }
  const bb = $("#btn-bannir"); bb.classList.toggle("cache", !(hote && e.bannissable && ["question", "revelation", "pause"].includes(e.etat)));
  if (bb.classList.contains("cache")) { bb.classList.remove("sur"); bb.textContent = "🗑"; }
}

function afficherJoueurs(e) {
  const moiJ = e.joueurs.find(j => j.id === session.id); if (moiJ) PROFIL.definirMoi(moiJ.nom);
  $("#nb-joueurs").textContent = `(${e.joueurs.length})`;
  const caches = e.joueurs.some(j => j.score === null);
  $("#scores-caches").classList.toggle("cache", !caches);
  $("#liste-joueurs").replaceChildren(...e.joueurs.map((j, i) => {
    const li = el("li");
    if (j.id === session.id) li.classList.add("moi");
    if (!j.connecte) li.classList.add("absent");
    const nom = el("span", "nom"); nom.append(PROFIL.pastille(j.nom, j.look));
    const sous = el("small", j.aRepondu ? "repondu" : "",
      [j.id === e.hoteId ? "hôte" : "", !j.connecte ? "déconnecté" : "", j.aRepondu ? "✓ a répondu" : ""].filter(Boolean).join(" · "));
    if (sous.textContent) nom.append(sous);
    const p = el("span", "pts", j.score === null ? "?" : fmt(j.score));
    if (j.derniersPoints) p.append(el("span", "gain " + (j.derniersPoints < 0 ? "p0" : classePts(j.derniersPoints)), (j.derniersPoints > 0 ? "+" : "") + fmt(j.derniersPoints)));
    li.append(el("span", "rang", caches ? "•" : i + 1), nom, p);
    return li;
  }));
}

// ---------- réglages (salle d'attente) ----------
function afficherReglages(e, hote) {
  $("#code-affiche").textContent = e.code;
  $("#attente-invite").textContent = hote ? "Tu es l'hôte : choisis les réglages puis lance la partie." : "Seul l'hôte peut modifier les réglages. En attente du lancement…";
  // l'hôte garde ses modifications locales pendant l'envoi ; les autres voient les réglages du serveur
  const r = hote && reglagesLocaux ? reglagesLocaux : e.reglages;
  if (!hote) reglagesLocaux = null;
  $("#reglages").disabled = !hote;
  $("#btn-lancer").classList.toggle("cache", !hote);
  $("#btn-lancer").disabled = false;

  const zone = $("#categories");
  zone.replaceChildren(...catalogue.map(c => {
    const coches = r.categories[c.id] || [];
    const active = coches.length > 0;
    const nbCo = e.joueurs.filter(j => j.connecte).length, bloquee = !!c.equipe && (nbCo % 2 !== 0 || nbCo < 2);
    const carte = el("div", "categorie" + (active && !bloquee ? " active" : "") + (bloquee ? " bloquee" : ""));
    carte.dataset.cat = c.id;
    const tete = el("label", "cat-tete");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = active && !bloquee; cb.disabled = bloquee;
    cb.onchange = () => modifier(rg => {
      rg.categories[c.id] = cb.checked ? c.sous.filter(s => s.defaut).map(s => s.id) : [];
      if (cb.checked && !rg.categories[c.id].length) rg.categories[c.id] = [c.sous[0].id];
    });
    const titre = el("span"); titre.append(el("b", null, c.nom), el("small", null, bloquee ? `Indisponible : il faut un nombre PAIR de joueurs (vous êtes ${nbCo}).` : c.desc));
    tete.append(cb, titre);
    carte.append(tete);
    const liste = el("div", "sous-cats");
    for (const s of c.sous) {
      const l = el("label", "sous-cat" + (coches.includes(s.id) ? " on" : ""));
      const scb = el("input"); scb.type = "checkbox"; scb.checked = coches.includes(s.id);
      scb.onchange = () => modifier(rg => {
        const set = new Set(rg.categories[c.id] || []);
        scb.checked ? set.add(s.id) : set.delete(s.id);
        rg.categories[c.id] = c.sous.map(x => x.id).filter(x => set.has(x));
      });
      const t = el("span"); t.append(el("b", null, s.nom), el("small", null, (s.desc ? s.desc + " · " : "") + (s.n ? s.n + (c.id === "drapeaux" ? " drapeaux" : c.id === "personnes" ? " personnes" : (c.id === "minijeux" || c.id === "reflexes" || c.id === "duels") ? " parties" : " questions") : "")));
      l.append(scb, t);
      liste.append(l);
    }
    if (c.sous.length > 2) {
      const raccourcis = el("div", "raccourcis");
      const tout = el("button", "lien", "Tout cocher"); tout.type = "button";
      tout.onclick = () => modifier(rg => { rg.categories[c.id] = c.sous.map(s => s.id); });
      const rien = el("button", "lien", "Tout décocher"); rien.type = "button";
      rien.onclick = () => modifier(rg => { rg.categories[c.id] = []; });
      raccourcis.append(tout, rien);
      liste.append(raccourcis);
    }
    carte.append(liste);
    return carte;
  }));

  document.querySelectorAll(".choix").forEach(g => g.querySelectorAll("button").forEach(b =>
    b.setAttribute("aria-pressed", +b.dataset.v === r[g.dataset.reglage])));
  $("#reponses-fin").checked = !!r.reponsesFin;

  // résumé
  const total = catalogue.reduce((n, c) => n + c.sous.filter(s => (r.categories[c.id] || []).includes(s.id)).reduce((m, s) => m + (s.n || 0), 0), 0);
  const nb = r.manches > 0 ? Math.min(r.manches, total) : total;
  $("#resume").textContent = total
    ? `${nb} question${nb > 1 ? "s" : ""} sur ${total} disponibles · ${r.secondes} s chacune · réponses ${r.reponsesFin ? "à la fin" : "après chaque question"}`
    : "Coche au moins une catégorie.";
  $("#btn-lancer").disabled = !total;
}

function modifier(f) {
  if (!etat || etat.hoteId !== session.id) return;
  reglagesLocaux = JSON.parse(JSON.stringify(reglagesLocaux || etat.reglages));
  f(reglagesLocaux);
  afficherReglages(etat, true);
  clearTimeout(envoiReglages);
  envoiReglages = setTimeout(() => post("reglages", reglagesLocaux).catch(e => { $("#erreur-attente").textContent = e.message; }), 150);
}
document.querySelectorAll(".choix").forEach(groupe => groupe.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  modifier(rg => { rg[groupe.dataset.reglage] = +b.dataset.v; });
}));
$("#reponses-fin").onchange = () => modifier(rg => { rg.reponsesFin = $("#reponses-fin").checked; });

$("#btn-lancer").onclick = async () => {
  $("#btn-lancer").disabled = true; $("#erreur-attente").textContent = "";
  clearTimeout(envoiReglages);
  try { await post("lancer", reglagesLocaux || {}); reglagesLocaux = null; }
  catch (e) { $("#erreur-attente").textContent = e.message; $("#btn-lancer").disabled = false; }
};

// ---------- jeu ----------
function afficherJeu(e) {
  $("#vue-jeu").classList.remove("cache");
  const q = e.question;
  $("#manche").textContent = `Question ${e.manche} / ${e.totalManches}`;
  $("#type-question").textContent = q.type;
  $("#consigne").textContent = q.consigne;
  $("#sujet").textContent = q.sujet || "";
  $("#sujet").classList.toggle("cache", !q.sujet);
  $("#precision").textContent = q.precision || "";
  $("#precision").classList.toggle("cache", !q.precision);

  $("#bandeau-or").classList.toggle("cache", !q.or);
  $("#vue-jeu").classList.toggle("or", !!q.or);
  $("#vue-jeu").classList.toggle("liste", !!q.liste);
  $("#liste-panel").classList.toggle("cache", !q.liste || e.etat === "revelation");
  if (q.liste && e.etat !== "revelation") dessinerListe(q.liste.slots);
  const nouvelle = e.etat === "question" && mancheAffichee !== e.manche;
  if (nouvelle) {
    if (q.or) bip([[784, 0.1], [988, 0.1], [1318, 0.1], [1568, 0.3]], "triangle", 0.08);
    mancheAffichee = e.manche;
    derniereListe = "";
    if (q.liste) dessinerListe(q.liste.slots);
    chargerMedia(q.media);
    const double = !!(q.saisie && q.saisie.double);
    saisieDouble = double;
    $("#case2").classList.toggle("cache", !double);
    $("#etiq1").classList.toggle("cache", !double);
    $("#lien-fixe").classList.toggle("cache", !double || !q.saisie.lien);
    $("#lien-fixe").textContent = double ? q.saisie.lien : "";
    const sa = q.saisie || {};
    $("#etiq1").textContent = sa.etiquettes ? sa.etiquettes[0] : "Nom de l'animal";
    $("#etiq2").textContent = sa.etiquettes ? sa.etiquettes[1] : "Espèce / précision";
    $("#reponse").placeholder = double ? (sa.exemples ? sa.exemples[0] : "ex. aigle, baleine…") : "Ta réponse…";
    $("#reponse2").placeholder = double ? (sa.exemples ? sa.exemples[1] : "ex. royal, à bosse…") : "";
    $("#vue-jeu").classList.toggle("question-texte", !q.media);
    $("#reponse2").value = "";
    $("#reponse2").disabled = false;
    $("#reponse").value = "";
    $("#reponse").disabled = false;
    $("#btn-repondre").disabled = false;
    $("#statut-reponse").textContent = "";
    $("#statut-reponse").className = "statut";
  }
  const moi = e.joueurs.find(j => j.id === session.id);
  if (e.etat === "question" && moi && moi.aRepondu) bloquerSaisie("Réponse envoyée — en attente des autres joueurs.", true);

  const enQuestion = e.etat === "question";
  $("#form-reponse").classList.toggle("cache", !enQuestion);
  if (nouvelle) setTimeout(() => { if (!$("#reponse").disabled) $("#reponse").focus(); }, 30);
  $("#statut-reponse").classList.toggle("cache", !enQuestion);
  const ba = $("#btn-abandon"); ba.classList.toggle("cache", !enQuestion);
  if (enQuestion && e.abandons) {
    const oui = !!(moi && moi.abandon);
    ba.classList.toggle("oui", oui);
    ba.textContent = (oui ? "✔ Tu veux passer" : "⏭️ Abandonner la question") + ` (${e.abandons.n}/${e.abandons.total} — tout le monde doit cliquer)`;
    ba.onclick = () => post("abandon", oui ? { annuler: true } : {}).catch(() => {});
  }
  $("#pause").classList.toggle("cache", e.etat !== "pause");
  $("#revelation").classList.toggle("cache", e.etat !== "revelation");
  $("#vue-jeu").classList.toggle("revele", e.etat === "revelation");
  if (e.etat === "revelation") montrerRevelation(e.revelation);
  demarrerChrono();
}

let derniereListe = "";
function dessinerListe(slots) {
  const cle = JSON.stringify(slots);
  if (cle === derniereListe) return;
  const avant = JSON.parse(derniereListe || "[]");
  derniereListe = cle;
  $("#liste-panel").replaceChildren(...slots.map((x, i) => {
    const li = el("li", x.trouve ? "trouve" : "");
    if (x.trouve && avant[i] && avant[i].trouve) li.style.animation = "none";
    li.append(el("span", "num", x.n));
    if (x.trouve) { li.append(el("span", "rep", x.trouve.reponse), el("span", "qui", x.trouve.nom)); if (!(avant[i] && avant[i].trouve)) SONS.bonne2 && SONS.bonne2(); }
    else { li.append(el("span", "val", "?"), el("span", "val", fmt(x.points) + " pt")); li.lastChild.style.marginLeft = "0"; li.children[1].style.marginLeft = "auto"; }
    return li;
  }));
}

function chargerMedia(m) {
  const img = $("#image"), lecteur = $("#lecteur"), son = $("#son");
  $("#media-erreur").classList.add("cache");
  img.classList.add("cache"); lecteur.classList.add("cache"); $("#sans-media").classList.add("cache");
  son.pause();
  if (!m) { $("#sans-media").classList.remove("cache"); return; }
  if (m.genre === "image") {
    img.removeAttribute("src");
    img.src = m.url;
    img.classList.remove("cache");
  } else {
    lecteur.classList.remove("cache");
    son.src = m.url;
    $("#lecteur-etat").textContent = "Chargement du son…";
    son.play().catch(() => { $("#lecteur-etat").textContent = "Clique sur ▶ pour écouter (autant de fois que tu veux)"; });
  }
}
$("#image").onerror = () => { if ($("#image").getAttribute("src")) { $("#image").classList.add("cache"); $("#media-erreur").classList.remove("cache"); } };
const son = $("#son");
son.onplay = () => { $("#lecteur").classList.add("joue"); $(".icone-son").textContent = "❚❚"; $("#lecteur-etat").textContent = "Lecture en cours…"; };
son.onpause = son.onended = () => { $("#lecteur").classList.remove("joue"); $(".icone-son").textContent = "▶"; $("#lecteur-etat").textContent = "Clique sur ▶ pour réécouter"; };
son.onerror = () => { if (son.getAttribute("src")) { $("#lecteur-etat").textContent = "Le son n'a pas pu être chargé."; } };
$("#btn-son").onclick = () => { if (son.paused) { son.currentTime = 0; son.play().catch(() => {}); } else son.pause(); $("#reponse").focus(); };

// Entrée dans la 1re case : on passe à la case « espèce » si elle est vide
document.addEventListener("keydown", ev => {
  if (ev.target.id === "reponse" && ev.key === "Enter" && saisieDouble && !$("#reponse2").value.trim()) {
    ev.preventDefault(); $("#reponse2").focus();
  }
});

function texteDetail(x) {
  if (x.texte) return x.texte;
  if (x.raison === "vide") return "pas de réponse";
  if (x.raison === "exact") return "parfait";
  if (x.raison === "incomplet") return "nom incomplet" + (x.fautes ? ` + ${x.fautes} faute${x.fautes > 1 ? "s" : ""}` : "");
  if (x.raison.startsWith("autre réponse") || x.raison.startsWith("plus proche") || x.raison === "faux") return "mauvaise réponse";
  if (x.raison === "trop de fautes") return "trop éloigné";
  return x.fautes + (x.fautes > 1 ? " fautes" : " faute");
}

let confettiManche = -1;
function confettis() {
  const f = ["🎉", "✨", "⭐", "🎊", "🥳"];
  for (let i = 0; i < 28; i++) {
    const c = el("span", "confetti", f[i % f.length]);
    c.style.left = Math.random() * 100 + "vw"; c.style.animationDelay = Math.random() * 0.6 + "s"; c.style.fontSize = 18 + Math.random() * 22 + "px";
    document.body.append(c); setTimeout(() => c.remove(), 3600);
  }
}
function montrerRevelation(r) {
  $("#liste-revelee").classList.toggle("cache", !r.liste);
  if (r.liste) $("#liste-revelee").replaceChildren(...r.liste.map(x => {
    const li = el("li", x.par ? "trouve" : "rate");
    li.append(el("span", "num", x.n), el("span", "rep", x.reponse), el("span", "qui", x.par ? x.par + " · +" + fmt(x.points) : "non trouvée"));
    return li;
  }));
  $(".carte-reponse").classList.toggle("or", !!r.or);
  const moi = etat && etat.joueurs.find(j => j.id === session.id), mr = r.resultats.find(x => x.id === session.id);
  if (mr && confettiManche !== etat.manche) {
    confettiManche = etat.manche;
    if (mr.points >= 1) { confettis(); SONS.parfait(); } else if (mr.points > 0) SONS.moyen(); else SONS.rate();
  }
  $("#bonne-reponse").textContent = r.reponse;
  $("#detail-reponse").textContent = (r.or ? "⭐ Points doublés ! " : "") + (r.detail || "");
  $("#detail-reponse").classList.toggle("cache", !r.detail);
  $("#table-resultats").replaceChildren(...r.resultats.map(x => {
    const tr = el("tr");
    const a = el("td", null, x.nom); a.style.fontWeight = 600;
    tr.append(a, el("td", "rep", x.reponse || "—"), el("td", "detail", texteDetail(x)), el("td", classePts(x.points), pts(x.points)));
    return tr;
  }));
}

function bloquerSaisie(msg, ok) {
  $("#reponse").disabled = true;
  $("#reponse2").disabled = true;
  $("#btn-repondre").disabled = true;
  $("#statut-reponse").textContent = msg;
  $("#statut-reponse").className = "statut" + (ok ? " ok" : "");
}

// ---------- mini-jeux ----------
let mjManche = -1, mjLance = false;
const MJ_TEXTES = {
  frappe: { emoji: "⌨️", titre: "Frappe rapide", regles: "Des mots s'affichent un par un. Tape-les le plus vite possible puis appuie sur Espace ou Entrée. Tu as 45 secondes : chaque mot juste = 1 point de score. Si tu te trompes, corrige-toi !" },
  asteroides: { emoji: "🚀", titre: "Survie astéroïdes", regles: "Pilote ton vaisseau avec les flèches (ou Z Q S D) et esquive les astéroïdes qui tombent. Ça s'accélère, les astéroïdes finissent par arriver de partout, et vers la fin une MÉTÉORITE GÉANTE couvre la moitié de l'écran : place-toi du bon côté ! Celui qui survit le plus longtemps gagne (40 secondes maximum)." },
  corde: { emoji: "🪢", titre: "Tir à la corde", regles: "Pendant 10 secondes, martèle la barre Espace (ou clique) le plus vite possible. Celui qui fait le plus de coups l'emporte." },
  cible: { emoji: "🎯", titre: "Premier clic", regles: "5 cibles apparaissent à des endroits différents. Clique dessus le plus vite possible. Cliquer avant l'apparition = pénalité de 1 seconde. Le total le plus bas gagne." },
  chaine: { emoji: "⚡", titre: "Cibles en chaîne", regles: "15 cibles apparaissent l'une après l'autre : touche-les toutes le plus vite possible. Le chrono part dès la première. Le temps le plus bas gagne." },
  pile: { emoji: "⏱️", titre: "Pile à l'heure", regles: "3 essais. On te donne un temps (ex. 2,00 s) : clique sur Départ, puis sur Stop quand tu penses que ce temps est écoulé. Le chrono disparaît en cours de route ! L'écart total le plus petit gagne." },
  couleur: { emoji: "🎨", titre: "Mot-couleur", regles: "10 mots s'affichent (ex. « ROUGE » écrit en bleu). Clique sur le bouton de la COULEUR D'ÉCRITURE, pas sur le mot lu. Une erreur = +1,5 s. Le temps le plus bas gagne." },
  chasse: { emoji: "👻", titre: "Chasse au monstre", regles: "Tous les joueurs sont dans le même labyrinthe, style Pac-Man. Vous êtes des voleurs en cavale et un policier contrôlé par l'ordinateur vous course : il accélère peu à peu, fait des feintes (point d'interrogation « ? » : il fait mine de partir) puis des ruées (« !! » : il fonce, gyrophare allumé). Déplace-toi avec les flèches ou ZQSD (tu tournes aux croisements), Espace = sprint (recharge 5 s), E = invisibilité pendant 2 s (recharge 20 s : l'ordinateur perd ta trace), et utilise les tunnels sur les côtés. Si le policier te touche, tu es arrêté : le survivant le plus longtemps gagne." },
  chasse2: { emoji: "👹", titre: "Le monstre, c'est un joueur", regles: "Même labyrinthe, mais le policier est un joueur tiré au sort (il change à chaque manche) ! Les autres survivent le plus longtemps possible (flèches ou ZQSD, Espace = sprint, E = invisibilité 2 s, recharge 20 s : le monstre ne te voit plus). Le monstre accélère peu à peu et peut faire des sprints par surprise (Espace, recharge 6 s) et traverser les murs 3 s (touche E, recharge 20 s) : il marque d'autant plus de points qu'il attrape vite tout le monde. Les survivants sont classés par temps de survie." },
  suite: { emoji: "🔢", titre: "Suite logique", regles: "6 suites de nombres s'affichent : trouve le nombre qui suit (additions, multiplications, carrés, Fibonacci…), tape-le et appuie sur Entrée. Chaque erreur ajoute 3 secondes. Le plus rapide gagne." },
  intrus: { emoji: "🔍", titre: "Trouve l'intrus", regles: "Dans une grille de symboles presque identiques, un seul est différent : clique dessus ! 8 grilles de plus en plus grandes. Chaque erreur ajoute 1,5 seconde. Le plus rapide gagne." },
  anagramme: { emoji: "🔤", titre: "Mots mélangés", regles: "5 mots dont les lettres sont mélangées : retrouve-les et tape-les, puis Entrée (les accents ne comptent pas). Erreur = +3 s, « Passer » = +10 s. Le plus rapide gagne." },
  ordre: { emoji: "1️⃣", titre: "Ordre croissant", regles: "Les nombres de 1 à 16 sont dispersés dans une grille : clique-les dans l'ordre, 1, 2, 3… le plus vite possible. Chaque erreur ajoute 0,5 seconde." },
  comparer: { emoji: "⚖️", titre: "Le plus grand résultat", regles: "Deux calculs s'affichent : clique celui qui donne le PLUS GRAND résultat (attention aux priorités : × avant +). 10 fois. Erreur = +2 s." },
  compte: { emoji: "👁️", titre: "Compte vite", regles: "Un nuage de symboles s'affiche pendant 2,5 secondes, puis disparaît : combien y avait-il d'un symbole donné ? Choisis la bonne réponse. 6 fois, erreur = +3 s." },
  ballon: { emoji: "🎈", titre: "Gonfle le ballon", regles: "6 ballons à gonfler. ESPACE = pomper (la 1re pompe vaut 1 pt, la 2e fait 3 pts au total, la 3e 6 pts… ça monte vite), ENTRÉE = encaisser les points du ballon. Mais chaque ballon peut éclater à tout moment (limite cachée, identique pour tous) : tu perds alors ses points. Le plus de points gagne." },
  saute: { emoji: "🤸", titre: "Saute-corde", regles: "La corde passe de plus en plus vite. Appuie sur ESPACE pour sauter au bon moment : si la corde te touche, c'est fini. Le plus de sauts réussis gagne (60 s maximum)." },
  pieces: { emoji: "🧺", titre: "Panier de pièces", regles: "Déplace ton panier avec ← et → (ou Q et D) pour attraper ce qui tombe : 🟡 +1 point, 🪙 +3 points, mais 💣 −4 points ! Le plus de points en 40 secondes gagne." },
  sprint: { emoji: "🏃", titre: "Sprint alterné", regles: "Alterne les touches ← et → (ou Q et D) le plus vite possible : une foulée par touche, et appuyer deux fois sur la même ne compte pas. 70 foulées pour franchir la ligne : le plus rapide gagne." },
  labyrinthe: { emoji: "🧭", titre: "Labyrinthe", regles: "Le même labyrinthe pour tous les joueurs : pars de la case verte (en haut à gauche) et rejoins le drapeau 🏁 (en bas à droite) le plus vite possible, avec les flèches ou ZQSD (reste appuyé pour avancer). Les cases déjà visitées restent colorées. Le plus rapide gagne." },
  code: { emoji: "🔐", titre: "Code secret", regles: "Un code secret de 3 chiffres DIFFÉRENTS (de 1 à 6) est caché. Propose un code : ● = bon chiffre bien placé, ○ = bon chiffre mal placé. Chaque essai ajoute 3 secondes : cherche malin !" },
  mimes: { emoji: "🗣️", titre: "Mimes et indices", regles: "Jeu d'équipe (rouge contre bleu). Dans chaque équipe, un joueur voit un mot secret et le fait deviner en écrivant des indices — sans jamais citer le mot (ni sa racine : l'indice est refusé). Ses coéquipiers tapent leurs propositions. Dès qu'un mot est trouvé, un autre joueur de l'équipe prend le relais. L'équipe qui trouve le plus de mots gagne. À partir de 4 joueurs." },
  intrus: { emoji: "🕵️", titre: "Qui est l'intrus ?", regles: "Jeu d'équipe (rouge contre bleu), 4 manches. Dans chaque équipe, tous reçoivent le MÊME mot secret, sauf un intrus qui reçoit un mot voisin (sans le savoir !). Chacun donne un indice d'un seul mot, puis l'équipe vote pour démasquer l'intrus (tu peux voter pour toi). Intrus démasqué (strictement le plus voté) = 1 point pour l'équipe. L'équipe qui démasque le plus d'intrus gagne. À partir de 4 joueurs." },
  dessin: { emoji: "🎨", titre: "Dessin en équipe", regles: "Dans chaque équipe, un joueur dessine le mot secret au trait noir (gomme et « tout effacer » possibles, interdit d'écrire des lettres !) et ses coéquipiers tapent leurs propositions. Dès qu'un mot est trouvé, un autre joueur de l'équipe devient dessinateur et un nouveau mot arrive. Tu peux passer un mot trop difficile. Après 2 minutes, l'équipe qui a fait deviner le plus de mots gagne." },
  bluffer: { emoji: "🔫", titre: "Bluffer de l'année", regles: "Inspiré de Liar's Bar. Chaque manche, une carte est tirée au sort (As, Roi ou Dame) : à ton tour, pose 1 à 3 cartes face cachée en prétendant que ce sont des cartes de ce type — tu peux mentir ! Le joueur suivant peut te croire (et poser à son tour) ou crier « Menteur ! » : les cartes sont retournées. Si tu mentais, tu tires sur toi avec le revolver ; sinon c'est lui qui tire. Le joker 🃏 compte pour n'importe quelle carte. La carte de la mort 💀 (noire) est rare (environ une manche sur huit) : si elle est retournée, tous les AUTRES joueurs doivent tirer, sur eux-mêmes ou sur un autre joueur (pas sur celui qui l'a posée). Revolver : 1 chance sur 3 de mourir au premier tir, puis 1 sur 2, puis 1 sur 1. Si tu n'as plus de cartes, tu dois crier « Menteur ! ». Le dernier survivant gagne. Seul ou en petit nombre, des robots complètent la table." },
  morpion: { emoji: "❌", titre: "Morpion", regles: "3 parties de morpion, chacune contre un autre joueur (un robot 🤖 si tu es seul ou en nombre impair). Clique une case (ou touche 1 à 9) : tu as 6 secondes par coup, sinon un coup est joué au hasard. Aligne 3 symboles : victoire = 2 points, match nul = 1 point. Le plus de points gagne." },
  paires: { emoji: "🃏", titre: "Paires", regles: "12 cartes face cachée (6 paires d'émojis). Clique deux cartes : si elles sont identiques elles restent visibles, sinon elles se retournent. Retrouve les 6 paires le plus vite possible. Chaque erreur ajoute 1 seconde. Même jeu pour tous les joueurs." },
  fl: { emoji: "🌋", titre: "Fuis la lave", regles: "Une flèche (↑ ↓ ← →) s'affiche : tape-la le plus vite possible, puis la suivante, et ainsi de suite. Chaque bonne flèche te fait remonter ; si tu es trop lent, ton personnage descend vers la lave, et ça va de plus en plus vite ! Une mauvaise touche te fait redescendre. Tu vois les autres joueurs à droite pour savoir où tu en es. Le dernier à tomber gagne ; tu es classé selon le temps tenu." },
  taupes: { emoji: "🐹", titre: "Taupes", regles: "Pendant 30 secondes, des taupes sortent des trous une par une. Clique dessus avant qu'elles rentrent ! Ça accélère. Le plus de taupes touchées gagne." },
  simon: { emoji: "🧠", titre: "Simon", regles: "Les couleurs s'allument dans un certain ordre : regarde bien puis répète la suite en cliquant. À chaque niveau, une couleur de plus. Une erreur et c'est fini : le plus haut niveau gagne." },
  calcul: { emoji: "🧮", titre: "Calcul éclair", regles: "8 petits calculs de tête (additions, soustractions, tables). Tape le résultat puis Entrée. Une erreur = +2 s. Le temps le plus bas gagne." },
  duel: { emoji: "🤠", titre: "Duel western", regles: "5 duels. Attends le signal rouge « TIRE ! » puis clique (ou Espace) le plus vite possible. Tirer trop tôt = pénalité de 1 seconde. Le total de temps le plus bas gagne." }
};
function afficherMiniJeu(e) {
  $("#vue-minijeu").classList.remove("cache");
  const m = e.minijeu, t = MJ_TEXTES[m.jeu], n = e.joueurs.filter(j => j.connecte).length;
  const duel = m.duel && m.duel.length === 2 ? m.duel : null;
  const spectateur = !!duel && !duel.some(d => d.id === session.id);
  const nomsDuel = duel ? `⚔️ ${duel[0].nom}  contre  ${duel[1].nom}` : "";
  if (e.etat === "minijeu-intro") {
    mjLance = false; MiniJeux.arreter(); FLECHES.arreter(); MORPION.arreter(); DESSIN.arreter(); CHASSE.arreter(); BLUFFER.arreter(); MIMES.arreter(); INTRUS.arreter();
    $("#mj-intro").classList.remove("cache"); $("#mj-jeu").classList.add("cache"); $("#mj-fini").classList.add("cache");
    $("#mj-etiq").textContent = (duel ? "Duel" : "Mini-jeu") + ` · manche ${e.manche} / ${e.totalManches}`;
    $("#mj-titre").textContent = t.titre; $("#mj-emoji").textContent = t.emoji; $("#mj-regles").textContent = t.regles;
    const eqs = m.equipes;
    const mon = m.monstre;
    $("#mj-points").textContent = mon ? `👹 Le monstre de cette manche : ${mon.nom}${mon.id === session.id ? " (c'est toi !)" : ""}. Survivants : classement au temps de survie ; monstre : points selon la vitesse à laquelle il attrape tout le monde.` : eqs ? `${eqs[0].nom} (${eqs[0].membres.map(x => x.nom).join(", ")}) contre ${eqs[1].nom} (${eqs[1].membres.map(x => x.nom).join(", ")}) — l'équipe gagnante marque 1 point par joueur (0,5 en cas d'égalité).` : duel ? `${nomsDuel} — le gagnant vole 1 point au perdant !${spectateur ? " Tu regardes ce duel." : ""}` : n > 1 ? `Classement : 1er = 1 pt, dernier = 0, les autres entre les deux (${n} joueurs).` : "En solo : tes points dépendent de ton score (1 pt maximum).";
    const moi = e.joueurs.find(j => j.id === session.id);
    const pret = moi && moi.aRepondu;
    $("#btn-pret").classList.toggle("cache", !!pret || spectateur);
    const prets = duel ? duel.filter(d => (e.joueurs.find(j => j.id === d.id) || {}).aRepondu).length : e.joueurs.filter(j => j.aRepondu).length;
    const attendus = duel ? 2 : n;
    $("#mj-attente").textContent = spectateur ? `En attente des duellistes (${prets} / 2 prêts)…` : pret ? `Prêt ! En attente des autres joueurs (${prets} / ${n})…` : "";
    $("#mj-attente").className = "statut" + (pret ? " ok" : "");
    if (mjManche !== e.manche) { mjManche = e.manche; $("#btn-pret").disabled = false; }
    return;
  }
  // etat "minijeu"
  $("#mj-intro").classList.add("cache");
  if (spectateur) {
    $("#mj-jeu").classList.add("cache"); $("#mj-fini").classList.remove("cache");
    $("#mj-fini").querySelector("h2").textContent = "👀 Duel en direct !";
    $("#mj-score-final").textContent = `${t.emoji} ${t.titre}`;
    const zone = $("#mj-spec"); zone.classList.remove("cache");
    zone.replaceChildren(...duel.map(d => {
      const pr = (m.progres || []).find(x => x.id === d.id);
      const fini = (e.joueurs.find(j => j.id === d.id) || {}).aRepondu;
      const b = el("div", "spec-joueur" + (fini ? " fini" : ""));
      b.append(el("b", null, d.nom), el("div", "spec-val", (fini ? "✔ " : "") + (pr && pr.texte ? pr.texte : "…")));
      return b;
    }));
    return;
  }
  $("#mj-spec").classList.add("cache");
  $("#mj-fini").querySelector("h2").textContent = "Score envoyé ✔";
  if (!mjLance) {
    mjLance = true;
    $("#mj-jeu").classList.remove("cache"); $("#mj-fini").classList.add("cache");
    $("#mj-nom").textContent = t.emoji + " " + t.titre;
    const fin = async score => {
      $("#mj-jeu").classList.add("cache"); $("#mj-fini").classList.remove("cache");
      $("#mj-score-final").textContent = MiniJeux.libelle(m.jeu, score);
      try { await post("mjscore", { score }); } catch (er) { console.error(er); }
    };
    let dernierEnvoi = 0, enAttente = null;
    const progres = duel ? texte => { const maintenant = Date.now(); clearTimeout(enAttente);
      if (maintenant - dernierEnvoi > 350) { dernierEnvoi = maintenant; post("mjprogres", { texte }).catch(() => {}); }
      else enAttente = setTimeout(() => { dernierEnvoi = Date.now(); post("mjprogres", { texte }).catch(() => {}); }, 350); } : null;
    if (m.jeu === "chasse" || m.jeu === "chasse2") { $("#mj-nom").textContent = t.emoji + " " + t.titre; CHASSE.demarrer(session.id, corps => post("chasse", corps).catch(() => {}), bip); return; }
    if (m.jeu === "bluffer") { $("#mj-nom").textContent = t.emoji + " " + t.titre; BLUFFER.demarrer(session.id, corps => post("bluffer", corps).catch(() => {}), bip); return; }
    if (m.jeu === "mimes") { $("#mj-nom").textContent = t.emoji + " " + t.titre; MIMES.demarrer(session.id, corps => post("mimes", corps).catch(() => {}), bip); return; }
    if (m.jeu === "intrus") { $("#mj-nom").textContent = t.emoji + " " + t.titre; INTRUS.demarrer(session.id, corps => post("intrus", corps).catch(() => {}), bip); return; }
    if (m.jeu === "dessin") { $("#mj-nom").textContent = t.emoji + " " + t.titre; DESSIN.demarrer(session.id, corps => post("dessin", corps).catch(() => {}), bip); return; }
    if (m.jeu === "morpion") { $("#mj-nom").textContent = t.emoji + " " + t.titre; MORPION.demarrer(session.id, corps => post("morpion", corps).catch(() => {}), bip); return; }
    if (m.jeu === "fl") { $("#mj-nom").textContent = t.emoji + " " + t.titre; FLECHES.demarrer(session.id, m.graine, corps => post("fl", corps).catch(() => {}), bip); return; }
    MiniJeux.demarrer(m.jeu, m.graine, m.debut - decalage, m.duree, fin, bip, progres);
  }
}
$("#btn-pret").onclick = async () => { $("#btn-pret").disabled = true; try { await post("pret", {}); } catch (e) { $("#mj-attente").textContent = e.message; $("#btn-pret").disabled = false; } };

// ---------- chronomètre ----------
function demarrerChrono() { if (!tic) tic = setInterval(majChrono, 200); majChrono(); }
function arreterChrono() { clearInterval(tic); tic = null; }
function majChrono() {
  if (!etat || !etat.finManche) return;
  const reste = etat.etat === "question" ? Math.max(0, etat.finManche - (Date.now() + decalage)) : 0;
  const s = Math.ceil(reste / 1000);
  $("#chrono-val").textContent = s;
  const urgent = etat.etat === "question" && s <= 5;
  $("#chrono").classList.toggle("urgent", urgent);
  $(".jauge").classList.toggle("urgent", urgent);
  $("#jauge").style.width = (reste / (etat.duree || 1) * 100) + "%";
  tictac(etat.etat === "question" ? s : null, etat.duree);
  if (etat.etat === "question" && reste === 0 && !$("#reponse").disabled) bloquerSaisie("Temps écoulé !");
}

$("#form-reponse").addEventListener("submit", async ev => {
  ev.preventDefault();
  if (etat && etat.question && etat.question.liste) {               // liste : on peut envoyer autant de réponses qu'on veut
    const t = $("#reponse").value.trim(); if (!t) return;
    $("#reponse").value = "";
    try {
      const r = await post("liste", { reponse: t });
      $("#statut-reponse").textContent = r.ok ? `✔ n°${r.numero} : ${r.reponse} (+${fmt(r.points)} pt)` : "✘ " + r.message;
      $("#statut-reponse").className = "statut" + (r.ok ? " ok" : "");
      if (r.ok) SONS.parfait(); else SONS.rate();
    } catch (e) { $("#statut-reponse").textContent = e.message; }
    $("#reponse").focus();
    return;
  }
  const texte = $("#reponse").value;
  const texte2 = $("#reponse2").value;
  if (!texte.trim() && !(saisieDouble && texte2.trim())) { $("#statut-reponse").textContent = "Écris une réponse (ou laisse le temps s'écouler)."; return; }
  bloquerSaisie("Envoi…");
  try { await post("repondre", { reponse: saisieDouble ? [texte, texte2] : texte }); bloquerSaisie("Réponse envoyée — en attente des autres joueurs.", true); }
  catch (e) { bloquerSaisie(e.message); }
});

// tic-tac : une fois par seconde dans les 10 dernières secondes, de plus en plus aigu et rapide
let dernierTic = null;
function tictac(s, duree) {
  if (s === null || s <= 0) { dernierTic = null; return; }
  const limite = Math.min(10, Math.floor((duree || 15000) / 2000));
  if (s > limite || s === dernierTic) return;
  dernierTic = s;
  const tac = s % 2 === 0;
  if (s <= 3) { bip([[tac ? 1500 : 1900, 0.05]], "square", 0.1); setTimeout(() => bip([[tac ? 1100 : 1400, 0.05]], "square", 0.09), 250); }
  else if (s <= 5) bip([[tac ? 1100 : 1400, 0.05]], "square", 0.09);
  else bip([[tac ? 700 : 900, 0.04]], "triangle", 0.12);
}

// ---------- effets sonores (générés, aucun fichier) ----------
let sonsActifs = localStorage.getItem("rc-sons") !== "non";
let ctxAudio = null;
function bip(notes, type = "sine", vol = 0.12) {
  if (!sonsActifs) return;
  try {
    ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
    let t = ctxAudio.currentTime;
    for (const [freq, duree] of notes) {
      const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
      o.connect(g).connect(ctxAudio.destination); o.start(t); o.stop(t + duree);
      t += duree * 0.85;
    }
  } catch {}
}
const SONS = {
  apparition: () => bip([[660, 0.06]], "triangle", 0.05),
  parfait: () => bip([[660, 0.12], [880, 0.12], [1320, 0.25]], "triangle"),
  moyen: () => bip([[520, 0.12], [660, 0.2]], "triangle"),
  rate: () => bip([[180, 0.18], [140, 0.3]], "sawtooth", 0.07),
  bonne2: () => bip([[660, 0.07], [990, 0.12]], "triangle", 0.1),
  bonne: () => bip([[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.3]], "square", 0.05)
};
function majBoutonSons() { $("#btn-son-onoff").textContent = sonsActifs ? "🔊 Effets sonores : activés" : "🔇 Effets sonores : coupés"; }
$("#btn-son-onoff").onclick = () => { sonsActifs = !sonsActifs; localStorage.setItem("rc-sons", sonsActifs ? "oui" : "non"); majBoutonSons(); };
majBoutonSons();

// ---------- correction question par question (mode « réponses à la fin ») ----------
let cleCorrection = null, minuteursCorr = [];
function afficherCorrection(e, hote) {
  $("#vue-correction").classList.remove("cache");
  const c = e.correction, q = c.question;
  const dernier = c.index === c.total - 1;
  $("#corr-num").textContent = `Question ${c.index + 1} / ${c.total}`;
  $("#corr-type").textContent = q.type;
  $("#corr-nav").classList.toggle("cache", !hote);
  $("#aide-clavier").classList.toggle("cache", !hote);
  $("#corr-invite").classList.toggle("cache", hote);
  $("#btn-corr-prec").disabled = c.index === 0 && c.phase === "reponses";
  $("#btn-corr-suiv").textContent = c.phase === "reponses" ? "Révéler la réponse ▶" : dernier ? "Voir le classement 🏆" : "Question suivante ▶";

  const cle = c.index + ":" + c.phase;
  if (cle === cleCorrection) return;           // déjà affiché : on ne rejoue pas les animations
  const memeQuestion = cleCorrection && cleCorrection.split(":")[0] === String(c.index);
  cleCorrection = cle;
  minuteursCorr.forEach(clearTimeout); minuteursCorr = [];

  if (!memeQuestion) {
    $("#corr-consigne").textContent = q.consigne;
    $("#corr-sujet").textContent = q.sujet || ""; $("#corr-sujet").classList.toggle("cache", !q.sujet);
    $("#corr-precision").textContent = q.precision || ""; $("#corr-precision").classList.toggle("cache", !q.precision);
    const img = $("#corr-image"), bouton = $("#corr-son");
    img.classList.add("cache"); bouton.classList.add("cache"); $("#corr-sans").classList.add("cache");
    son.pause();
    if (!q.media) $("#corr-sans").classList.remove("cache");
    else if (q.media.genre === "image") { img.src = q.media.url; img.classList.remove("cache"); }
    else { bouton.classList.remove("cache"); bouton.dataset.url = q.media.url; }
  }

  const liste = $("#corr-reponses");
  const verdict = c.phase === "verdict";
  $("#corr-bonne").classList.toggle("cache", !verdict);
  $("#corr-bonne").classList.remove("pop");
  if (verdict) {
    $("#corr-bonne-texte").textContent = c.bonne;
    $("#corr-detail").textContent = c.detail || "";
    void $("#corr-bonne").offsetWidth; $("#corr-bonne").classList.add("pop");
    SONS.bonne();
  }

  if (!verdict || !memeQuestion) {
    // les réponses apparaissent une par une
    liste.replaceChildren(...c.reponses.map((r, i) => {
      const li = el("li", "corr-ligne");
      li.dataset.id = r.id;
      li.append(el("span", "corr-nom", r.nom), el("span", "corr-rep" + (r.reponse ? "" : " vide"), r.reponse || "pas de réponse"), el("span", "corr-pts"));
      if (!verdict) {
        li.style.animationDelay = (i * 0.55) + "s";
        li.classList.add("entre");
        minuteursCorr.push(setTimeout(SONS.apparition, i * 550));
      }
      return li;
    }));
  }
  if (verdict) {
    // puis le verdict tombe pour chacun, avec un son
    c.reponses.forEach((r, i) => {
      const li = liste.querySelector(`[data-id="${r.id}"]`);
      if (!li) return;
      minuteursCorr.push(setTimeout(() => {
        li.classList.remove("entre");
        li.style.animationDelay = "0s";
        li.classList.add("juge", classePts(r.points));
        const p = li.querySelector(".corr-pts");
        p.textContent = (r.points > 0 ? "+" : "") + pts(r.points);
        p.title = texteDetail(r);
        li.querySelector(".corr-rep").title = texteDetail(r);
        li.append(el("small", "corr-detail", texteDetail(r)));
        (r.points >= 1 ? SONS.parfait : r.points > 0 ? SONS.moyen : SONS.rate)();
      }, 700 + i * 650));
    });
  }
}
$("#corr-son").onclick = () => { const b = $("#corr-son"); if (son.paused) { son.src = b.dataset.url; son.play().catch(() => {}); } else son.pause(); };
$("#btn-corr-suiv").onclick = () => post("correction", { action: "suivant" }).catch(e => console.error(e));
$("#btn-corr-prec").onclick = () => post("correction", { action: "precedent" }).catch(e => console.error(e));
document.addEventListener("keydown", ev => {
  if (!etat || etat.etat !== "correction" || etat.hoteId !== session.id) return;
  if (ev.target.tagName === "INPUT") return;
  if (ev.key === " " || ev.key === "ArrowRight" || ev.key === "Enter") { ev.preventDefault(); $("#btn-corr-suiv").click(); }
  if (ev.key === "ArrowLeft") { ev.preventDefault(); $("#btn-corr-prec").click(); }
});

// ---------- fin ----------
function afficherFin(e, hote) {
  $("#vue-fin").classList.remove("cache");
  const premier = e.joueurs[0];
  const exaequo = e.joueurs.filter(j => premier && j.score === premier.score);
  $("#gagnant").textContent = !premier ? "" : exaequo.length > 1 ? "Égalité : " + exaequo.map(j => j.nom).join(", ") : premier.nom + " gagne !";
  $("#classement").replaceChildren(...e.joueurs.map((j, i) => {
    const li = el("li"); li.append((() => { const s = el("span", "ligne-classement", `${i + 1}. `); s.append(PROFIL.pastille(j.nom, j.look)); return s; })(), el("b", null, pts(j.score))); return li;
  }));
  $("#btn-rejouer").classList.toggle("cache", !hote);
  $("#fin-invite").classList.toggle("cache", hote);

  $("#recap").replaceChildren(...(e.historique || []).map(h => {
    const bloc = el("div", "recap-q");
    const media = el("div", "recap-media");
    if (h.media && h.media.genre === "image") { const i = el("img"); i.src = h.media.url; i.alt = ""; i.loading = "lazy"; media.append(i); }
    else if (h.media && h.media.genre === "audio") {
      const b = el("button", "mini-son", "▶"); b.type = "button"; b.title = "Réécouter le cri";
      b.onclick = () => { son.src = h.media.url; son.play().catch(() => {}); };
      media.append(b);
    } else media.append(el("span", "mini-q", "?"));
    const texte = el("div", "recap-texte");
    texte.append(el("small", null, `${h.n}. ${h.type}${h.sujet ? " · " + h.sujet : ""}`), el("p", "recap-consigne", h.consigne), el("p", "recap-reponse", "→ " + h.reponse + (h.detail ? " (" + h.detail + ")" : "")));
    const joueurs = el("div", "recap-joueurs");
    for (const x of h.resultats) {
      const chip = el("span", "chip " + classePts(x.points));
      chip.append(el("b", null, x.nom + " "), document.createTextNode((x.reponse || "—") + " · " + fmt(x.points)));
      chip.title = texteDetail(x);
      joueurs.append(chip);
    }
    bloc.append(media, texte, joueurs);
    return bloc;
  }));
}

$("#btn-rejouer").onclick = () => post("retour", {}).catch(e => console.error(e));
$("#btn-quitter").onclick = async () => {
  try { await post("quitter", {}); } catch {}
  sessionStorage.removeItem("rc-session");
  location.reload();
};

// reprise après un rechargement de la page
try {
  const s = JSON.parse(sessionStorage.getItem("rc-session"));
  if (s) { session = s; connecter(); }
} catch {}


// écrire directement : n'importe quelle touche pendant une question va dans la case de réponse
document.addEventListener("keydown", ev => {
  if (!etat || etat.etat !== "question" || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
  const a = document.activeElement; if (a && ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName)) return;
  const r = $("#reponse"); if (r && !r.disabled && !$("#form-reponse").classList.contains("cache")) r.focus();
});




// ---------- hôte : supprimer définitivement la question en cours (bouton discret en bas à gauche) ----------
(() => {
  const b = document.getElementById("btn-bannir"); let t = null;
  b.addEventListener("click", async () => {
    if (!b.classList.contains("sur")) { b.classList.add("sur"); b.textContent = "Supprimer pour toujours ? Re-clique"; clearTimeout(t); t = setTimeout(() => { b.classList.remove("sur"); b.textContent = "🗑"; }, 3500); return; }
    clearTimeout(t); b.classList.remove("sur"); b.textContent = "🗑";
    try { await post("bannir", {}); b.textContent = "✓ supprimée"; b.classList.add("fait"); setTimeout(() => { b.classList.remove("fait"); b.textContent = "🗑"; }, 2000); }
    catch (e) { b.textContent = "✗ " + e.message; setTimeout(() => { b.textContent = "🗑"; }, 2500); }
  });
})();
