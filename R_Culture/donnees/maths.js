// Génère des questions de calcul mental (tirage fixe : toujours les mêmes questions d'un démarrage à l'autre).
// Chaque question : { q, bons: [réponses], dur: true si plus difficile (5 secondes de plus) }
// Les réponses sont des nombres : « 13,5 », « 13.5 » et « 13,50 » sont acceptés pareil ; aucune faute de frappe tolérée sur un chiffre.

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function genererMaths() {
  const R = mulberry32(20260607);
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const choix = t => t[ri(0, t.length - 1)];
  const vus = new Set();
  const liste = [];
  const virg = n => String(n).replace(".", ",");          // 13.5 -> « 13,5 » pour l'affichage
  const ajouter = (q, rep, dur = false) => {
    if (vus.has(q)) return false;
    vus.add(q);
    const r = Number.isInteger(rep) ? [String(rep)] : [virg(rep), String(rep)];   // la 1re écriture est celle qui s'affiche
    liste.push({ q, bons: r, dur });
    return true;
  };
  const repeter = (n, f) => { let essais = 0, ok = 0; while (ok < n && essais++ < n * 40) if (f()) ok++; };

  repeter(12, () => { const a = ri(21, 89), b = ri(11, 79); return ajouter(`Combien font ${a} + ${b} ?`, a + b); });
  repeter(10, () => { const a = ri(52, 150), b = ri(11, a - 5); return ajouter(`Combien font ${a} − ${b} ?`, a - b); });
  repeter(22, () => { const a = ri(6, 12), b = ri(6, 12); return ajouter(`Combien font ${a} × ${b} ?`, a * b); });
  repeter(8, () => { const a = ri(12, 29), b = ri(3, 9); return ajouter(`Combien font ${a} × ${b} ?`, a * b, true); });
  repeter(10, () => { const b = ri(3, 12), q = ri(4, 15); return ajouter(`Combien font ${b * q} ÷ ${b} ?`, q); });
  repeter(3, () => { const n = ri(12, 99); return ajouter(`Quel est le double de ${n} ?`, 2 * n); });
  repeter(3, () => { const n = 2 * ri(15, 150); return ajouter(`Quelle est la moitié de ${n} ?`, n / 2); });
  repeter(3, () => { const n = ri(12, 60); return ajouter(`Quel est le triple de ${n} ?`, 3 * n); });
  repeter(12, () => { const p = choix([10, 20, 25, 50, 75]); const n = 20 * ri(2, 25); return ajouter(`Combien font ${p} % de ${n} ?`, n * p / 100, p === 75 || n > 300); });
  repeter(8, () => { const n = ri(11, 20); return ajouter(`Quel est le carré de ${n} ?`, n * n, n > 15); });
  repeter(8, () => { const n = ri(4, 15); return ajouter(`Quelle est la racine carrée de ${n * n} ?`, n); });
  repeter(10, () => {
    const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), t = ri(0, 3);
    if (t === 0) return ajouter(`Combien font ${a} + ${b} × ${c} ?`, a + b * c);
    if (t === 1) return ajouter(`Combien font (${a} + ${b}) × ${c} ?`, (a + b) * c);
    if (t === 2) return ajouter(`Combien font ${a * 10} − ${b} × ${c} ?`, a * 10 - b * c);
    return ajouter(`Combien font ${a + b} × ${c} − ${b} ?`, (a + b) * c - b);
  });
  repeter(8, () => { const d = choix([2, 3, 4, 5, 10]); const n = d * ri(2, 12); const u = ri(1, d - 1); return ajouter(`Combien font ${u}/${d} de ${n} ?`, n * u / d); });
  for (const [b, e, r] of [[2, 5, 32], [2, 6, 64], [2, 7, 128], [2, 8, 256], [2, 10, 1024], [3, 3, 27], [3, 4, 81], [5, 3, 125], [10, 4, 10000], [4, 3, 64]]) {
    ajouter(`Combien font ${b} puissance ${e} (${b}^${e}) ?`, r, r > 200);
  }
  repeter(6, () => { const h = ri(1, 5), m = choix([15, 30, 45, 20, 10]); return ajouter(`Combien de minutes y a-t-il dans ${h} h ${m} ?`, h * 60 + m); });
  repeter(6, () => { const a = ri(5, 15), b = ri(5, 15); const c = 3 * ri(5, 15) - a - b; return c > 0 ? ajouter(`Quelle est la moyenne de ${a}, ${b} et ${c} ?`, (a + b + c) / 3) : false; });
  repeter(6, () => { const n = ri(2, 6), p = choix([1.5, 2.5, 3.5, 4.5, 0.5, 2.25]); return ajouter(`Tu achètes ${n} articles à ${virg(p)} € l'un : combien paies-tu au total ?`, Math.round(n * p * 100) / 100); });
  repeter(5, () => { const l = ri(3, 12), L = ri(l + 1, 15); return ajouter(`Quel est le périmètre d'un rectangle de ${L} cm sur ${l} cm, en cm ?`, 2 * (L + l)); });
  repeter(5, () => { const c = ri(3, 15); return ajouter(`Quelle est l'aire d'un carré de ${c} cm de côté, en cm² ?`, c * c, c > 11); });
  repeter(3, () => { const b = 2 * ri(3, 10), h = ri(3, 12); return ajouter(`Quelle est l'aire d'un triangle de base ${b} cm et de hauteur ${h} cm, en cm² ?`, b * h / 2, true); });
  for (const [q, r] of [
    ["Combien de mètres y a-t-il dans 2,5 km ?", 2500], ["Combien de secondes y a-t-il dans 3 heures ?", 10800],
    ["Combien de centilitres y a-t-il dans 4 litres ?", 400], ["Combien de grammes y a-t-il dans 1,5 kg ?", 1500],
    ["Combien d'heures y a-t-il dans 2 jours ?", 48], ["Combien de minutes y a-t-il dans un quart d'heure ?", 15],
    ["Combien de jours y a-t-il dans 3 semaines ?", 21], ["Combien de centimètres y a-t-il dans 3,2 mètres ?", 320],
  ]) ajouter(q, r, r > 1000);
  for (const [s, r] of [["2, 4, 8, 16,", 32], ["3, 6, 9, 12,", 15], ["1, 1, 2, 3, 5, 8,", 13], ["100, 90, 80, 70,", 60], ["1, 4, 9, 16,", 25], ["5, 10, 20, 40,", 80]]) {
    ajouter(`Quel est le nombre suivant dans la suite ${s} … ?`, r, s.startsWith("1, 1"));
  }
  repeter(5, () => { const n = choix([3, 4, 6, 7, 8, 9, 11, 12]); const m = n * ri(4, 9) + ri(1, n - 1); return ajouter(`Quel est le premier multiple de ${n} supérieur à ${m} ?`, (Math.floor(m / n) + 1) * n, true); });
  for (const [n, r] of [[4, 24], [5, 120], [6, 720]]) ajouter(`Combien vaut ${n}! (factorielle ${n}, soit 1 × 2 × … × ${n}) ?`, r, true);
  for (const [q, r] of [["Combien font 3 − 8 ?", -5], ["Combien font −4 + 10 ?", 6], ["Combien font −3 × 5 ?", -15], ["Combien font 7 − 12 ?", -5]]) ajouter(q, r);
  return liste;
}

module.exports = { genererMaths };
