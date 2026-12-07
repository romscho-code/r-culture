# R_Culture : quiz entre amis (version ordinateur)

## Nouveautés de la version 5

- **Cris et photos venant d'iNaturalist** (site scientifique gratuit) : chaque photo et chaque enregistrement y est rattaché à une espèce précise et validé par des naturalistes. Wikipédia et Wikimedia Commons servent de secours.
- **Liens enregistrés** : dès qu'un cri est trouvé, son lien précis est écrit dans `liens-cris.json` et réutilisé à chaque partie. Tu peux remplacer n'importe quel lien par un autre lien direct vers un fichier son (.mp3, .ogg, .wav, .m4a).
- **Préchargement automatique** : au démarrage, le serveur cherche tranquillement toutes les photos et tous les cris (environ 5 minutes la première fois) et les enregistre dans `cache-medias.json`. Ensuite, les parties démarrent tout de suite. `VERIFIER_MEDIAS.bat` fait la même chose et affiche le résultat animal par animal.
- **Plus de questions en double** : une seule question par animal (ou par drapeau) dans une partie, et les questions déjà posées dans la même salle sont évitées dans les parties suivantes.
- **Deux cases pour les noms d'espèces** : pour « Aigle royal », « Baleine à bosse », « Éléphant d'Afrique »… on tape le nom de l'animal dans la 1re case et l'espèce dans la 2e. Les petits mots de liaison (de, à, d', des, du…) sont déjà écrits entre les deux. Chaque case vaut 0,5 point (avec le même barème de fautes). La touche Entrée dans la 1re case passe à la 2e.

## Version 4

- **Correction à la KCulture** (option « réponses à la fin ») : après la dernière question, l'hôte refait défiler les questions dans l'ordre. Pour chaque question, les réponses de chacun apparaissent une par une, puis l'hôte révèle la bonne réponse : chaque joueur reçoit son verdict (vert, orange ou rouge) avec un petit son, et le classement monte en direct. Touches : `Espace` ou `→` pour avancer, `←` pour revenir. Les sons se coupent avec le bouton 🔊 sous la liste des joueurs.
- **Noms en plusieurs mots** : quand le nom de base ne suffit pas (« Baleine à bosse », « Ours brun », « Requin-marteau halicorne »…), la question l'indique (« Donne le nom complet (3 mots) »). Le nom de base seul (« baleine ») vaut **la moitié** des points : 0,5 s'il est bien écrit, 0,25 avec 1 faute.
- **216 animaux** au lieu de 64, dont 142 plus rares (okapi, axolotl, binturong, kakapo, oiseau-lyre, cœlacanthe…). Nouvelle sous-catégorie « Image : animaux rares ». Les cris et les questions mélangent connus et rares.
- **Galerie des photos** (`http://localhost:3000/galerie.html`, lien sur la page d'accueil) : pour chaque animal, ◀ ▶ fait défiler les photos de l'article Wikipédia. Garde celle où l'on ne voit **qu'un seul animal**. Le choix est enregistré dans `choix-images.json`. Les photos ne peuvent être changées que depuis l'ordinateur qui fait tourner le serveur. Si le site est en ligne sur Render, envoie aussi ce fichier sur GitHub.

## Version 3

- **Catégories à cocher** au lancement de la partie :
  - **Drapeaux** (197 pays) : Europe, Afrique, Asie et Moyen-Orient, Amérique du Nord/centrale/Caraïbes, Amérique du Sud, Océanie, et en option *Territoires et dépendances* (31 drapeaux : Groenland, Hong Kong, Porto Rico…).
  - **Animaux** : *Image* (reconnaître l'animal en photo), *Cri* (reconnaître l'animal à son cri, 5 secondes de bonus), *Questions* (590 questions : classe, régime alimentaire, nom du petit, nom du cri, autre nom, culture générale).
- **Option « Afficher les réponses seulement à la fin »** : décochée par défaut, la bonne réponse s'affiche après chaque question. Cochée, les scores restent secrets jusqu'à la fin, puis toutes les réponses sont dévoilées.
- **Récapitulatif de fin** : toutes les questions, les bonnes réponses et la réponse de chaque joueur, dans les deux modes.
- Les réglages choisis par l'hôte s'affichent en direct chez les autres joueurs.

## D'où viennent les images et les cris ? (gratuit)

- Drapeaux : flagcdn.com.
- Photos d'animaux : iNaturalist (photo de référence de l'espèce), sinon Wikipédia.
- Cris d'animaux : iNaturalist (enregistrements validés de l'espèce), sinon Wikimedia Commons.

Le serveur les télécharge lui-même : l'adresse vue par les joueurs ne contient jamais la réponse.
Si une image ou un cri est introuvable, la question est simplement remplacée par une autre.

**Vérifier les médias** : double-clique sur `VERIFIER_MEDIAS.bat` (Internet nécessaire). La liste affichée indique, pour chaque animal, si l'image et le cri se téléchargent bien.

**Mettre tes propres fichiers** (prioritaires sur Internet) :
- `public/animaux/<id>.jpg` pour une photo, par exemple `public/animaux/lion.jpg`
- `public/cris/<id>.mp3` pour un cri, par exemple `public/cris/loup.mp3`
- `public/drapeaux/<code>.png` pour un drapeau, par exemple `public/drapeaux/fr.png`

Les `<id>` des animaux sont dans `animaux.js` (premier mot de chaque ligne, par exemple `"lion"`, `"ours-brun"`).

## Ajouter des animaux ou des questions

- Animaux : ajoute une ligne dans `animaux.js` en copiant une ligne existante.
- Questions de culture générale : ajoute une ligne dans la liste `QUESTIONS` de `animaux.js`.
- Nouvelle catégorie (plus tard) : tout est prévu dans `contenu.js` (liste `CATALOGUE`).

---


Tout est gratuit : Node.js, GitHub et Render (hébergement) ont des offres gratuites, et le projet n'utilise aucune bibliothèque externe.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `server.js` | Serveur : parties, chronomètre, **calcul des points** (côté serveur, anti-triche) |
| `notation.js` | Barème + distance de Levenshtein + contrôle « autre réponse » |
| `contenu.js` | Catégories, tirage des questions, récupération des images et des cris |
| `animaux.js` | 216 animaux et les questions de culture générale |
| `public/galerie.html` | Galerie pour choisir la photo de chaque animal |
| `choix-images.json` | Créé automatiquement : les photos choisies dans la galerie |
| `liens-cris.json` | Créé automatiquement : le lien précis du cri de chaque animal (modifiable) |
| `cache-medias.json` | Créé automatiquement : les espèces et photos trouvées sur iNaturalist |
| `LANCER.bat` / `VERIFIER_MEDIAS.bat` | Double-clic pour lancer le jeu / vérifier les médias |
| `pays.js` | 197 pays + 31 territoires, classés par région, avec leurs autres noms officiels |
| `test-notation.js` | Vérifie le barème (`npm test`) |
| `public/` | La page du jeu (HTML, CSS, JS), conçue pour PC et Mac uniquement |

## Barème appliqué

| Réponse | Points |
|---|---|
| Orthographe parfaite | 1 |
| 1 faute | 0,5 |
| 2 fautes | 0,25 |
| 3 fautes ou plus / pas de réponse | 0 |

- Ignorés : majuscules, espaces au début/à la fin, accents, tirets/apostrophes (« Pays Bas » = « Pays-Bas »), article en tête (« la France »).
- Une inversion de deux lettres voisines (« Frnace ») compte pour **1** faute.
- **Jamais de points pour un autre pays** : si la réponse est exactement le nom d'un autre pays (ex. « Niger » pour le Nigeria, « Iran » pour l'Irak), ou si elle est plus proche d'un autre pays que du bon, c'est 0.
- Pour qu'un accent manquant compte comme une faute : dans `notation.js`, mettre `IGNORER_ACCENTS = false`.
- Pour ajouter un alias : ajouter le texte à la fin de la ligne du pays dans `pays.js`.

## Anti-triche (côté serveur)

- Les points sont calculés uniquement par le serveur, jamais par le navigateur.
- L'adresse de l'image du drapeau ne contient pas le nom ni le code du pays.
- Le serveur refuse les réponses hors délai, les doubles réponses, les faux jetons de session, et le lancement de partie par quelqu'un d'autre que l'hôte.

---

## Étape 1 : essayer sur ton PC (5 minutes)

1. Installe **Node.js LTS** (gratuit) : https://nodejs.org → bouton « LTS » → installe avec les options par défaut.
2. Décompresse `R_Culture.zip`, par exemple sur ton Bureau.
3. Ouvre le dossier `R_Culture`, clique dans la barre d'adresse de l'explorateur, tape `cmd` puis Entrée.
4. Dans la fenêtre noire, tape : `node server.js`
5. Ouvre **http://localhost:3000** dans ton navigateur. Pour tester à plusieurs, ouvre un deuxième onglet et rejoins la partie avec le code.

Pour arrêter le serveur : `Ctrl + C` dans la fenêtre noire.

**Jouer avec des amis chez toi (même Wi-Fi)** : dans la fenêtre `cmd`, tape `ipconfig` et note l'« Adresse IPv4 » (ex. `192.168.1.24`). Tes amis ouvrent `http://192.168.1.24:3000`. Si Windows demande d'autoriser Node.js dans le pare-feu, accepte pour les « réseaux privés ».

## Étape 2 : mettre le site en ligne gratuitement (15 minutes)

Pour jouer avec des amis qui ne sont pas chez toi.

### A. Mettre le code sur GitHub
1. Crée un compte gratuit sur https://github.com
2. En haut à droite : **+** → **New repository** → nom : `r-culture` → **Public** → **Create repository**.
3. Sur la page qui s'ouvre, clique sur **uploading an existing file**.
4. Glisse **tout le contenu** du dossier `R_Culture` (les fichiers ET le dossier `public`) → **Commit changes**.

### B. Héberger sur Render
1. Crée un compte gratuit sur https://render.com avec **« Sign in with GitHub »**.
2. **New +** → **Web Service** → choisis le dépôt `r-culture`.
3. Réglages :
   - Language / Runtime : **Node**
   - Build Command : `npm install`
   - Start Command : `node server.js`
   - Instance Type : **Free**
4. **Create Web Service**. Après 1 à 3 minutes, Render affiche une adresse du type `https://r-culture-xxxx.onrender.com` : c'est ton site, à partager.

À savoir avec l'offre gratuite de Render :
- Le site **s'endort après environ 15 minutes sans visite**. La première ouverture suivante prend 30 à 60 secondes : ouvre-le un peu avant de jouer.
- Les parties en cours sont perdues si le serveur redémarre (mise en veille, mise à jour). Rien d'autre n'est stocké.

### Mettre à jour le site plus tard
Sur GitHub, ouvre le fichier à changer → icône crayon → modifie → **Commit changes**. Render redéploie tout seul en 1 à 2 minutes.

---

## Dépannage

- **« node n'est pas reconnu »** : redémarre l'ordinateur après l'installation de Node.js.
- **Les drapeaux ne s'affichent pas** : le serveur les télécharge depuis flagcdn.com (gratuit). Pour fonctionner sans Internet, place des images `fr.png`, `de.png`… (codes ISO en minuscules) dans `public/drapeaux/` : le serveur les utilisera en priorité.
- **Port déjà utilisé** : lance `set PORT=4000 && node server.js` puis ouvre http://localhost:4000


## Version 6 : nouvelles catégories

- **Personnes connues** (sport, acteurs, histoire, musique, sciences, art/cinéma) : photo + deux cases *prénom* et *nom*, 0,5 pt chacune avec le même barème de fautes. « Mbappé Kylian » ou tout écrit dans la 1re case est accepté. Photos prises sur Wikipédia (la page est vérifiée : même nom, bon métier ; sinon la question est sautée). Pour imposer une photo : mets `public/personnes/<prenom-nom>.jpg` (ex. `kylian-mbappe.jpg`).
- **Films et séries** : anime, séries, films, dessins animés (questions écrites).
- **Matières scolaires** : maths (calcul mental généré + questions), français, histoire, géographie (capitales de ~190 pays, fleuves, départements…), culture générale.
- **Autres thèmes** : sciences et nature, sport, jeux vidéo.
- Les réponses **chiffrées sont exactes** (1798 ≠ 1789), les mots de 3 lettres ou moins aussi ; « 13,5 » = « 13.5 ».
- Toutes les questions sont dans le dossier `donnees/` (un fichier texte par thème, une ligne = une question : `Question | réponse ; autre réponse`). Tu peux en ajouter ou en supprimer.
- `node test-categories.js` lance les tests de ces catégories. `VERIFIER_MEDIAS.bat` vérifie aussi les photos de personnes.

## Version 7 : mini-jeux, détails, tic-tac

- **Réponse plus lisible** : la bonne réponse reste 10 secondes (au lieu de 6), dans une grande carte verte, avec un **détail** dessous (personnes : leur description Wikipédia, ex. « acteur français » ; animaux : classe, régime, nom scientifique ; drapeaux : capitale ; questions : le thème). Le détail apparaît aussi dans la correction et le récapitulatif de fin.
- **Chrono qui stresse** : un tic-tac dans les 10 dernières secondes (plus aigu à 5 s, double tic à 3 s). Il se coupe avec le bouton « Effets sonores » en bas à droite.
- **Catégorie « Mini-jeux »** (à cocher dans le salon, comme les autres) :
  - **Frappe rapide** : recopier un maximum de mots en 45 s.
  - **Survie astéroïdes** : esquiver (flèches ou Z Q S D) pendant 40 s max.
  - **Duel western** : 5 duels, cliquer/Espace au signal rouge ; trop tôt = +1 s.
  - Chaque mini-jeu commence par une explication ; il ne se lance que quand **tous** les joueurs connectés ont cliqué « OK, j'ai compris ! » (sécurité : départ auto après 2 min). Puis 3-2-1.
  - Points : à plusieurs, classement (1er = 1 pt, dernier = 0, les autres entre les deux). Seul : points selon le score (1 pt max).
  - Tous les joueurs ont les mêmes mots / astéroïdes / délais (même « graine »). Le serveur plafonne les scores envoyés.

## Version 7b : catégorie « Réflexes »

Nouvelle catégorie à cocher dans le salon (même fonctionnement que les mini-jeux : explication, « OK, j'ai compris » de tous, 3-2-1, classement) :
- **Premier clic** : 5 cibles à cliquer le plus vite possible (cliquer trop tôt = +1 s).
- **Cibles en chaîne** : 15 cibles à toucher à la suite, chrono total.
- **Pile à l'heure** : 3 essais pour stopper un chrono à un temps demandé (2, 3, 4 ou 5 s) ; le chrono disparaît en cours de route. Le plus petit écart gagne.
- **Mot-couleur** : cliquer la couleur d'écriture d'un mot (pas le mot lu), +1,5 s par erreur.

## Version 7c : catégorie « Duels » + capitales

- **Capitales** : les pays dont la capitale porte le même nom (Monaco, Singapour, Luxembourg, Panama, Djibouti, Koweït, Guatemala, Saint-Marin, Salvador, Sao Tomé) ne sont plus posés.
- **Duels** : à chaque manche, 2 joueurs connectés (ceux qui ont le moins duellé) s'affrontent devant les autres. Le gagnant **vole 1 point** au perdant (un perdant à 0 ne descend pas sous 0). Égalité : personne ne perd. Épreuves : Duel éclair, Tir à la corde (10 s à marteler Espace), Duel de cibles, Duel de précision, Duel mot-couleur. Seuls les 2 duellistes cliquent « OK » ; les autres regardent. Seul dans la partie : épreuve normale.

## Version 7d : catégorie « Fun » + bonus

- **Fun** : Vrai ou faux (réponds « vrai » ou « faux », ou V / F), Devinettes en émojis, Expressions et proverbes à compléter, Anagrammes (lettres mélangées, +10 s).
- **Question en or** : environ 1 question sur 5 (jamais les deux premières) vaut **points doublés**, avec bandeau doré et son spécial.
- **Confettis** quand tu marques au moins 1 point sur une question.

## Version 7e : « Pièges » et « Listes à compléter »

- **Pièges** : la question a l'air normale, mais une réponse tentante (cliché, préjugé, idée reçue) te fait **perdre 1 point**. Bonne réponse = +1 pt ; autre mauvaise réponse = 0. Deux sous-catégories : Clichés et préjugés, Fausses évidences (capitales qu'on confond, etc.). Après la réponse, une explication s'affiche. Pas de « question en or » sur ces questions.
- **Listes à compléter** : plusieurs réponses à trouver en **60 secondes**, numérotées en colonne. Chaque réponse vaut de **0,25 pt (la plus simple) à 0,5 pt (la plus difficile)**. Dès qu'un joueur en trouve une, elle s'affiche pour tout le monde (avec son nom) et les autres ne peuvent plus la donner. On peut envoyer autant de réponses qu'on veut ; la manche s'arrête si tout est trouvé.
- Pour ajouter des questions : `donnees/pieges.js` (Question | bonnes ; alias | pièges ; alias | explication) et `donnees/listes.js` (# titre puis une réponse par ligne, de la plus facile à la plus difficile).

## Inviter des amis avec un lien
Dans le salon, le bouton **« Copier le lien d'invitation »** donne une adresse du type `https://ton-site.onrender.com/?salle=ABCD` : l'ami l'ouvre, choisit son pseudo, clique « Rejoindre ». N'importe quel joueur peut créer une partie et en devient l'hôte.


## Version 8
- **Spectateurs de duel** : les autres joueurs voient en direct la progression des deux duellistes.
- **Écriture automatique** : à chaque question, le curseur est déjà dans la case ; taper au clavier suffit (plus besoin de cliquer).
- **Nouveaux mini-jeux** (Réflexes et Duels) : Taupes, Simon, Calcul éclair ; et dans Mini-jeux : Arène en feu (saut, barre de feu, fusées).
- **Survie astéroïdes** : astéroïdes de tous les côtés après ~12 s, et une météorite géante (moitié de l'écran) vers la fin.
- **Listes à compléter** : 23 listes de plus (48 au total).
- **Malus** : option dans le salon (case « Activer les malus » + choix des malus). Tous les 4 questions chaque joueur gagne une carte, jouable via le bouton « 🎴 Malus » (en bas à droite) : chrono réduit, gel 5 s, écran flou, écran à l'envers, sans effacer, vol de 0,25 pt, bouclier.

## Version 8b
- Le mini-jeu « Arène en feu » est retiré.
- **Plus de répétitions** : un même type de question ne revient jamais deux fois de suite, et un mini-jeu ne revient qu'après 3 autres mini-jeux différents (quand il y en a assez de cochés).
- **League of Noobs** (Mini-jeux, non coché par défaut car une partie dure jusqu'à 2 min) : arène vue de dessus, 3 cartes (clairière, ruines, marais), chacun apparaît isolé avec 3 cœurs.
  - Déplacement : W A S D (ou Z Q S D sur clavier français) ; clic gauche = tir (3 s de rechargement) ; clic droit = piège devant soi (15 s ; armé après 1 s ; bloque 3 s celui qui marche dessus).
  - Buissons pour se cacher, plantes 🌿 qui soignent 1 cœur (elles repoussent après 20 s), portails 🌀 (8 s d'attente), rochers qui bloquent les balles.
  - Zone de poison qui rétrécit : 1 seconde dehors = −1 cœur (le compteur repart à zéro en rentrant dans la zone).
  - Dernier en vie : 2 pts, 2e : 1 pt, 3e : 0,5 pt. Les éliminés regardent la fin (clic = changer de joueur).

## Version 8c
- **League of Noobs plus fluide** : ton déplacement est calculé tout de suite chez toi (le serveur ne fait que corriger), les balles sont lissées, vitesse portée à 290 (proche de LoL).
- **Fuis la lave** (Mini-jeux) : tape la flèche affichée (↑ ↓ ← → ou W A S D) le plus vite possible. Chaque bonne flèche te fait remonter ; trop lent, ton personnage descend vers la lave, de plus en plus vite avec le temps. Mauvaise touche = tu redescends. On voit tous les autres joueurs en direct. Classement selon le temps tenu.

## Version 8d
- Catégories **« Anime et manga »** et **« Cri » (animaux)** supprimées.
- **Course de karts** (Mini-jeux) : circuit en vue de dessus, 3 tours. ↑/W accélérer, ↓/S freiner, ←/→ (ou A/D) tourner, Espace (ou clic) poser une banane. Les cases « ? » donnent 2 bananes ; une banane assomme 1,3 s celui qui roule dessus (le poseur aussi, après 0,7 s). Sortir de la piste ralentit. Classement au temps (les non-arrivés après 15 s sont classés à la distance parcourue).

## Version 8e
- **League of Noobs supprimé.**
- **Questions qui disparaissent** : une question posée 2 fois (toutes parties confondues) n'est plus jamais reposée (sauf les mini-jeux). Le compteur est dans `historique-questions.json` ; supprime ce fichier pour tout remettre à zéro. Sur Render gratuit, le disque est effacé à chaque redéploiement/redémarrage : le compteur repart alors de zéro. S'il ne reste plus assez de questions, les plus anciennes reviennent.
- **Mini-jeux aléatoires** : chaque mini-jeu (Simon, taupes, etc.) a maintenant une suite différente à chaque partie.
- **Pierre-feuille-ciseaux** (Mini-jeux et Duels) : 5 manches, choix simultanés (clic ou touches 1/2/3), 1 point par adversaire battu.
- **Estimation** (nouvelle catégorie, ~100 questions) : tailles, poids, quantités, vitesses… On répond par un nombre ; écart ≤3 % = 1 pt, ≤10 % = 0,75, ≤25 % = 0,5, ≤50 % = 0,25. Unités acceptées : « 1,5 km », « 6 tonnes », « 2 millions »…

## Version 8f
- **Course de karts supprimée.**
- **Paires** (Mini-jeux et Duels) : memory de 12 cartes (6 paires d'émojis), même jeu pour tous ; le plus rapide gagne, chaque erreur = +1 s.

## Version 8g
- **Pierre-feuille-ciseaux supprimé**, remplacé par le **Morpion** (Mini-jeux et Duels) : 3 parties, chacune contre un autre joueur (robot si nombre impair ou en solo), 6 s par coup, victoire = 2 pts, nul = 1 pt.

## Version 9
- **Catégorie « Équipes »** (équipe rouge contre équipe bleue, tirage au sort) : cochable seulement si le nombre de joueurs connectés est **pair** (sinon elle est grisée, et le serveur l'ignore au lancement). 4 jeux :
  - **Dessin en équipe** (à partir de 4 joueurs) : un joueur dessine au trait noir (crayon, gomme, « tout effacer », « passer le mot »), ses coéquipiers proposent des mots ; à chaque mot trouvé, un autre joueur de l'équipe dessine. 2 minutes, l'équipe qui a fait deviner le plus de mots gagne. Le mot n'est envoyé qu'au dessinateur.
  - **Taupes**, **Calcul éclair** et **Frappe rapide** en équipe : on additionne les scores (ou les temps) de l'équipe.
  - L'équipe gagnante marque 1 point par joueur (0,5 chacun en cas d'égalité).

## Version 9b
- **Chasse au monstre** (Mini-jeux) : labyrinthe façon Pac-Man (nouveau labyrinthe à chaque partie, tunnel sur les côtés). Tous les joueurs y sont ; un monstre contrôlé par l'ordinateur les poursuit, de plus en plus vite, avec des **feintes** (« ? » : il fait mine de s'éloigner) puis des **ruées** (« !! » : il fonce), et il ne vise pas toujours le plus proche. Flèches ou ZQSD pour se déplacer, **Espace = sprint** (recharge 5 s). Touché = éliminé ; le survivant le plus longtemps gagne (75 s maximum).
- **Le monstre, c'est un joueur** (Mini-jeux) : même labyrinthe, mais un joueur tiré au sort (il change à chaque manche) incarne le monstre (sprint par surprise, recharge 6 s). Les survivants sont classés au temps de survie ; le monstre marque d'autant plus qu'il attrape vite tout le monde. Seul, le monstre est l'ordinateur.

## Version 9c
- **Plus de répétitions** : dans une même partie, un mini-jeu (même en version duel ou équipe) et une question ne sont jamais proposés deux fois, quelles que soient les options cochées. S'il n'y a pas assez de contenu différent pour le nombre de manches demandé, la partie est plus courte (ex. seuls les mini-jeux : environ 17 manches maximum).
- **Malus supprimés** (cartes, boutons, réglage).
- **Estimation** : le joueur le plus proche de la valeur gagne 1 pt, les suivants moins (classement par proximité) ; pas de réponse = 0.

## Version 9d
- **Nouvelle catégorie « Casse-têtes »** (7 brain teasers contre la montre, le plus rapide avec le moins d'erreurs gagne) : Suite logique, Trouve l'intrus, Mots mélangés, Ordre croissant, Le plus grand résultat, Compte vite, Code secret (type Mastermind). Les suites, grilles et mots changent à chaque partie.

## Version 9e
- **Catégories** : « Réflexes » et « Casse-têtes » fusionnées en **« Réflexes et casse-têtes »** ; **Duels**, **Animaux** et **Films et séries** supprimés.
- **Rotation des catégories** : dans une partie, une catégorie ne revient qu'après 2 autres catégories (1, 2, 3, 1… ; avec 2 catégories : 1, 2, 1, 2… ; l'ordre est aléatoire). Les mini-jeux n'apparaissent donc plus trop souvent.
- **Questions retirées** : une question posée 2 fois (toutes parties confondues) disparaît, pour toutes les catégories de questions (drapeaux, personnes, scolaire, autres thèmes, pièges, estimation, listes, fun). Mini-jeux, réflexes/casse-têtes et équipes ne sont jamais retirés (mais jamais deux fois dans la même partie). Si tout le contenu choisi est retiré, la partie utilise quand même ce qui reste.
- **Chasse au monstre plus réactive** : ton personnage réagit instantanément (prédiction locale), le serveur calcule 50 fois par seconde. Tu peux appuyer sur une direction à l'avance : le personnage la prend dès que le passage est libre ; la dernière touche pressée est celle qui compte.

## Version 9f
- Chasse au monstre : touche **E** = capacité (délai 20 s). Les joueurs poursuivis deviennent invisibles 2 s ; le monstre-joueur traverse les murs 3 s. L'ordinateur, quand sa cible disparaît, va à la dernière case où il l'a vue, puis rôde (plus de blocage).
- Environ 230 nouvelles questions (maths, français, histoire, géographie, culture).

## Version 9g
- Nouveau mini-jeu **Bluffer de l'année** (style Liar's Bar) : cartes As/Roi/Dame/Joker + carte de la mort, revolver 1/3 → 1/2 → 1/1, robots si moins de 3 joueurs.

## Version 9h
- Bluffer : table de poker avec joueurs autour, cartes, revolver animé, bannières (MENTEUR, BANG, carte de la mort).
- Nouveau logo (logo.svg, favicon.svg) et habillage du site (fond, boutons, cartes, titres en dégradé).

- Bluffer : sons (barillet qui tourne, clic à vide, coup de feu).

- Bluffer : la carte de la mort est rare (12 % des manches).

## Version 9i
- Chasse : le monstre devient un policier (gyrophare), les survivants des voleurs masqués.
- Nouvelle catégorie **Énigmes du Père Fouras** (49 énigmes, charades, pièges de logique) : donnees/fouras.js.

- Chasse : seconde tenue de survivant (longue robe blanche, bonnet de couleur).

## Version 9j
- Nouveau mini-jeu **Labyrinthe** (casse-têtes) : même labyrinthe pour tous, le plus rapide gagne.
- Environ 120 questions en plus (sciences, sport, jeux vidéo, vrai/faux, émojis, expressions, clichés, fausses évidences).

## Version 9k
- Jeux d'équipe : **Mimes et indices**, **Qui est l'intrus ?** (mimeserveur.js, intrusserveur.js).
- Mini-jeux façon Mario Party : Gonfle le ballon, Saute-corde, Panier de pièces, Sprint alterné.
- Bouton « Abandonner la question » : la question passe quand TOUS les joueurs connectés ont cliqué.

## Version 9l
- **Supprimer une question (hôte)** : petit bouton 🗑 discret en bas à gauche, visible uniquement pour l'hôte et uniquement sur les questions de : personnes connues, matières scolaires, énigmes du Père Fouras, autres thèmes, estimation, pièges, listes à compléter (jamais sur les mini-jeux). Il faut cliquer deux fois (confirmation). La question n'est plus jamais proposée (fichier `questions-bannies.json`, qui est effacé quand Render redémarre le site gratuit).
- **Niveaux et XP** : bouton « Mon profil » en haut à droite. L'XP (gagnée à la fin de chaque partie) est liée au pseudo et gardée dans le navigateur. 30 niveaux : têtes (18), couleurs de pseudo (simple → dégradé, néon, arc-en-ciel animé, or, galaxie, lave), cadres, thèmes de couleurs du site, titres. Les autres joueurs voient ta tête, ton pseudo stylé et ton niveau.

## Version 9m
- Mimes et indices / Dessin en équipe : le mot secret n'était plus affiché quand le meneur/dessinateur changeait (on voyait « ?????? »). Corrigé.
- Qui est l'intrus : les cartes à cliquer étaient reconstruites en permanence et le clic était perdu (jeu « figé »). Corrigé.
