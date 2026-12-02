// Vérifie (et enregistre) la photo et le cri de chaque animal. Internet nécessaire.
// Lancer : node verifier-medias.js   (ou double-clic sur VERIFIER_MEDIAS.bat)
// Les liens trouvés sont enregistrés dans cache-medias.json et liens-cris.json :
// ensuite les parties démarrent immédiatement.
const contenu = require("./contenu");
const { ANIMAUX, PERSONNES } = contenu;

const source = urls => !urls ? "" : /inaturalist/.test(urls[0]) ? "iNaturalist" : /wikipedia|wikimedia/.test(urls[0]) ? "Wikimedia" : urls[0].startsWith("file:") ? "fichier perso" : new URL(urls[0]).host;

(async () => {
  console.log(`Vérification de ${ANIMAUX.length} animaux (photo + cri).`);
  console.log("iNaturalist demande d'espacer les requêtes : compte environ 5 minutes la première fois.\n");
  const echecs = [];
  let n = 0;
  for (const a of ANIMAUX) {
    n++;
    const ligne = [`${String(n).padStart(3)}/${ANIMAUX.length}  ${a.nom.padEnd(26)}`];
    for (const [genre, src] of [["photo", "animal"], ["cri", "cri"]]) {
      if (genre === "cri" && !a.son) { ligne.push("cri : -".padEnd(36)); continue; }
      const m = { genre: genre === "cri" ? "audio" : "image", source: src, animal: a.id };
      try {
        const urls = await contenu.urlsMedia(m);
        const { buf } = await contenu.octetsMedia(m);
        ligne.push(`${genre} : OK ${source(urls)} (${Math.round(buf.length / 1024)} Ko)`.padEnd(36));
      } catch (e) {
        ligne.push(`${genre} : ÉCHEC`.padEnd(36));
        echecs.push(`${a.nom} (${genre}) : ${contenu.erreurs.get(contenu.cleMedia(m)) || e.message}`);
      }
    }
    console.log(ligne.join(" "));
  }
  console.log(`\nVérification de ${PERSONNES.length} photos de personnes (Wikipédia)…`);
  let np = 0, ok = 0;
  for (const p of PERSONNES) {
    np++;
    const m = { genre: "image", source: "personne", personne: p.id };
    try { await contenu.urlsMedia(m); const { buf } = await contenu.octetsMedia(m); ok++; if (np % 50 === 0) console.log(`  ${np}/${PERSONNES.length}…`); }
    catch (e) { echecs.push(`${p.prenom} ${p.nom} (photo) : ${contenu.erreurs.get(contenu.cleMedia(m)) || e.message}`); }
  }
  console.log(`Personnes : ${ok}/${PERSONNES.length} photos trouvées.`);
  await new Promise(r => setTimeout(r, 800)); // laisse le temps d'enregistrer les fichiers
  console.log(`\nTerminé : ${echecs.length} échec(s).`);
  if (echecs.length) console.log("Détail (ces questions seront simplement sautées en jeu) :\n - " + echecs.join("\n - "));
  console.log("\nLes liens des cris sont dans liens-cris.json : tu peux en remplacer un par n'importe quel lien direct vers un fichier son (.mp3, .ogg, .wav, .m4a).");
})();
