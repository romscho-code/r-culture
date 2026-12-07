// Catégories bonus : sciences & nature, sport, jeux vidéo.
// Format : Question | réponse ; autre réponse acceptée ; … | (facultatif) fausses réponses connues

const SCIENCES = `
Quel est le symbole chimique de l'eau ? | H2O
Quel est le symbole chimique de l'or ? | Au
Quel est le symbole chimique du fer ? | Fe
Quel est le symbole chimique de l'argent ? | Ag
Quel est le symbole chimique du sodium ? | Na
Quel est le symbole chimique du potassium ? | K
Quel est le symbole chimique du cuivre ? | Cu
Quel est le symbole chimique du plomb ? | Pb
Quel est le symbole chimique de l'hélium ? | He
Quel est le symbole chimique de l'azote ? | N
Quelle est la formule chimique du sel de table ? | NaCl
Quel est l'élément le plus abondant de l'univers ? | hydrogène ; l'hydrogène
Quel métal est liquide à température ambiante ? | mercure ; le mercure
Quel gaz représente environ 78 % de l'air que nous respirons ? | azote ; l'azote ; diazote
Quel gaz les plantes absorbent-elles pour la photosynthèse ? | dioxyde de carbone ; CO2 ; gaz carbonique
Comment s'appelle le processus par lequel les plantes fabriquent leur énergie grâce à la lumière ? | photosynthèse ; la photosynthèse
Quelle couche de l'atmosphère nous protège des rayons ultraviolets ? | couche d'ozone ; ozone
À quelle température l'eau bout-elle, en degrés Celsius, au niveau de la mer ? | 100
À quelle température l'eau gèle-t-elle, en degrés Celsius ? | 0
Quel est le pH d'une solution neutre ? | 7 ; sept
Quelle est la vitesse approximative de la lumière, en km/s ? | 300000 ; 299792 ; 299792.458
Quelle est la vitesse approximative du son dans l'air, en m/s ? | 340 ; 343
Quelle est l'unité de force dans le Système international ? | newton ; le newton
Quelle est l'unité de puissance ? | watt ; le watt
Quelle est l'unité de tension électrique ? | volt ; le volt
Quelle est l'unité de fréquence ? | hertz ; le hertz
Quelle est l'unité de température du Système international ? | kelvin ; le kelvin
Qui a découvert la gravitation universelle, selon la légende de la pomme ? | Isaac Newton ; Newton
Qui a élaboré la théorie de la relativité ? | Albert Einstein ; Einstein
Qui a découvert la pénicilline ? | Alexander Fleming ; Fleming
Qui a mis au point le vaccin contre la rage ? | Louis Pasteur ; Pasteur
Quelle est la planète la plus proche du Soleil ? | Mercure
Quelle est la plus grande planète du système solaire ? | Jupiter
Quelle planète est surnommée la planète rouge ? | Mars
Quelle planète est célèbre pour ses anneaux ? | Saturne
Combien de planètes compte le système solaire ? | 8 ; huit
Comment s'appelle l'étoile au centre de notre système solaire ? | Soleil ; le Soleil
Comment s'appelle le satellite naturel de la Terre ? | Lune ; la Lune
Comment s'appelle notre galaxie ? | Voie lactée ; la Voie lactée
Comment s'appelle le télescope spatial lancé en 2021 ? | James Webb ; télescope James Webb ; JWST
Quel chien a été le premier être vivant en orbite autour de la Terre ? | Laïka ; Laika
Combien d'heures la Terre met-elle pour tourner sur elle-même ? | 24 ; vingt-quatre
Combien de jours la Terre met-elle pour faire le tour du Soleil ? | 365
Quel est le nom de la matière en fusion qui sort d'un volcan ? | lave ; la lave
Comment appelle-t-on l'étude des volcans ? | volcanologie
Comment appelle-t-on l'étude des séismes ? | sismologie
Comment appelle-t-on l'étude des insectes ? | entomologie
Comment appelle-t-on l'étude des oiseaux ? | ornithologie
Quelle est la plus profonde fosse océanique ? | fosse des Mariannes ; Mariannes
Combien de chromosomes un être humain possède-t-il dans chaque cellule ? | 46
Quel est l'os le plus long du corps humain ? | fémur ; le fémur
Quel organe filtre le sang pour fabriquer l'urine ? | rein ; reins ; les reins
Comment s'appelle la partie colorée de l'œil ? | iris ; l'iris
Combien de litres de sang un adulte a-t-il environ ? | 5 ; cinq
Combien de dents de lait un enfant a-t-il ? | 20 ; vingt
Combien de cœurs possède une pieuvre ? | 3 ; trois
Combien de pattes possède une araignée ? | 8 ; huit
Combien de pattes possède un insecte ? | 6 ; six
Quel est le plus grand mammifère du monde ? | baleine bleue ; la baleine bleue
Quel est l'animal terrestre le plus rapide ? | guépard ; le guépard
Quel est le plus grand oiseau du monde ? | autruche ; l'autruche
Quel est le plus grand reptile du monde ? | crocodile marin ; crocodile de mer
Comment appelle-t-on un animal qui mange uniquement de la viande ? | carnivore
Comment appelle-t-on un animal qui mange uniquement des végétaux ? | herbivore
Quelle science étudie les fossiles ? | paléontologie ; la paléontologie
Comment s'appelle le plus grand désert froid du monde ? | Antarctique ; l'Antarctique
Quelle est la planète la plus chaude du système solaire ? | Vénus
Quelle est la planète du système solaire qui tourne couchée sur le côté ? | Uranus
Quelle particule de l'atome a une charge négative ? | électron ; l'électron
Quel est le nom de la plus petite unité de la vie ? | cellule ; la cellule
Quel est le nom du pigment vert des plantes ? | chlorophylle ; la chlorophylle
Quel est le nom du grand mouvement des plaques à la surface de la Terre ? | tectonique des plaques ; tectonique
Quelle planète est la plus chaude du système solaire ? | Vénus ; Venus
Combien de chromosomes l'être humain a-t-il ? | 46 ; quarante-six
Quel est le plus grand organe du corps humain ? | peau ; la peau
Quel est le gaz le plus abondant dans l'atmosphère terrestre ? | azote ; l'azote ; diazote
Quelle est la formule chimique du sel de cuisine ? | NaCl
Comment appelle-t-on le passage de l'état liquide à l'état gazeux ? | vaporisation ; évaporation ; ébullition
Comment appelle-t-on le passage de l'état solide à l'état liquide ? | fusion ; la fusion
Quelle est l'unité de mesure de la force ? | newton ; le newton
Quelle est l'unité de mesure de la fréquence ? | hertz ; le hertz ; Hz
Quelle est l'unité de mesure de la résistance électrique ? | ohm ; l'ohm
Quelle est l'unité de mesure de l'énergie ? | joule ; le joule
Quelle est la vitesse de la lumière, environ, en km/s ? | 300000 ; 300 000
Quel scientifique a découvert la pénicilline ? | Alexander Fleming ; Fleming
Quel scientifique est à l'origine de la théorie de l'évolution par sélection naturelle ? | Charles Darwin ; Darwin
Quel est le plus petit os du corps humain ? | étrier ; l'étrier
Quelle partie de l'œil permet de faire la mise au point ? | cristallin ; le cristallin
Quel est le nom de la molécule qui porte l'information génétique ? | ADN ; l'ADN
Quelle planète a le plus de lunes connues, avec Jupiter ? | Saturne
Quel est le nom de la plus grande lune de Jupiter ? | Ganymède ; Ganymede
Comment s'appelle l'étoile la plus proche de la Terre ? | Soleil ; le Soleil
Quel est le métal liquide à température ambiante ? | mercure ; le mercure
Quel est l'élément chimique de symbole O ? | oxygène ; l'oxygène
Quel est l'élément chimique le plus léger ? | hydrogène ; l'hydrogène
Quel est le pH de l'eau pure ? | 7 ; sept
Quel animal marin possède trois cœurs ? | pieuvre ; la pieuvre ; poulpe
Quelle est la durée d'une rotation de la Terre sur elle-même ? | 24 heures ; 24 h ; un jour ; 24
Combien de temps la lumière du Soleil met-elle pour atteindre la Terre, environ ? | 8 minutes ; 8 min ; 8
Comment appelle-t-on un animal qui ne mange que des plantes ? | herbivore ; un herbivore
Comment appelle-t-on un animal qui mange de tout ? | omnivore ; un omnivore
Quelle vitamine obtient-on grâce au soleil ? | vitamine D ; D
Quelle est la couche de gaz qui nous protège des UV ? | couche d'ozone ; ozone ; l'ozone
Quel organe produit l'insuline ? | pancréas ; le pancréas
Quel est le nom de la force qui nous attire vers le sol ? | gravité ; la gravité ; pesanteur ; gravitation
`;

const SPORT = `
Combien de joueurs de chaque équipe sont sur le terrain en football ? | 11 ; onze
Quel pays a gagné la Coupe du monde de football en 2018 ? | France ; la France
Quel pays a gagné la Coupe du monde de football en 2022 ? | Argentine ; l'Argentine
Quel pays a gagné la Coupe du monde de football en 2014 ? | Allemagne ; l'Allemagne
Quel pays a gagné la Coupe du monde de football en 2010 ? | Espagne ; l'Espagne
Quel pays a gagné la Coupe du monde de football en 2006 ? | Italie ; l'Italie
Quel pays a gagné la Coupe du monde de football en 1998 ? | France ; la France
Quel pays a remporté le plus de Coupes du monde de football ? | Brésil ; le Brésil
Combien de Coupes du monde de football le Brésil a-t-il gagnées ? | 5 ; cinq
Quel pays a remporté l'Euro de football en 2016 ? | Portugal ; le Portugal
Quel pays a remporté l'Euro de football en 2024 ? | Espagne ; l'Espagne
Quel club est surnommé les Merengues ? | Real Madrid
Quel club a remporté le plus de Ligues des champions ? | Real Madrid
Quel joueur a remporté le plus de Ballons d'or ? | Lionel Messi ; Messi
De quelle couleur est le maillot du leader du Tour de France ? | jaune
Sur quelle surface se joue le tournoi de Roland-Garros ? | terre battue ; la terre battue
Sur quelle surface se joue le tournoi de Wimbledon ? | gazon ; herbe ; le gazon
Combien de joueurs de chaque équipe sont sur le terrain en rugby à XV ? | 15 ; quinze
Combien de joueurs de chaque équipe sont sur le terrain en rugby à XIII ? | 13 ; treize
Combien de joueurs de chaque équipe sont sur le terrain en handball ? | 7 ; sept
Combien de points vaut un essai au rugby à XV ? | 5 ; cinq
Combien y a-t-il d'anneaux olympiques ? | 5 ; cinq
Quelle ville a accueilli les Jeux olympiques d'été de 2024 ? | Paris
Quelle ville a accueilli les Jeux olympiques d'été de 2016 ? | Rio de Janeiro ; Rio
Quelle ville a accueilli les Jeux olympiques d'été de 2012 ? | Londres
Quelle ville a accueilli les Jeux olympiques d'été de 2008 ? | Pékin ; Beijing
Quelle est la distance d'un marathon, en kilomètres ? | 42,195 ; 42.195
Quel est le record du monde du 100 mètres masculin, en secondes ? | 9,58 ; 9.58
Quelle est la hauteur d'un panier de basket, en mètres ? | 3,05 ; 3.05
Dans quel pays est né le judo ? | Japon ; le Japon
Dans quel pays est né le football moderne ? | Angleterre ; l'Angleterre
Quel est le sport national du Japon, avec des lutteurs imposants ? | sumo ; le sumo
Quel sport se joue avec un volant ? | badminton ; le badminton
Quel sport se joue avec un palet sur la glace ? | hockey sur glace ; hockey
Dans quel sport parle-t-on de birdie et de green ? | golf ; le golf
Dans quel sport parle-t-on de mêlée et de touche ? | rugby ; le rugby
Quelle franchise NBA Michael Jordan a-t-il rendue célèbre ? | Chicago Bulls ; Bulls
Quelle franchise NBA a pour couleurs le violet et le jaune ? | Lakers ; Los Angeles Lakers
Quel pilote partage le record de 7 titres de champion du monde de F1 avec Lewis Hamilton ? | Michael Schumacher ; Schumacher
Quelle écurie de F1 est célèbre pour ses voitures rouges ? | Ferrari ; la Ferrari
Dans quelle ville se disputent les 24 Heures, célèbre course d'endurance automobile ? | Le Mans
Dans quel pays se trouve le circuit de Spa-Francorchamps ? | Belgique ; la Belgique
Quel est le sport pratiqué par Teddy Riner ? | judo ; le judo
Quel est le sport pratiqué par Tiger Woods ? | golf ; le golf
Quel est le sport pratiqué par Usain Bolt ? | athlétisme ; sprint ; course
Quel est le sport pratiqué par Simone Biles ? | gymnastique ; la gymnastique
Quel sport pratique Léon Marchand ? | natation ; la natation
Quel sport pratique Victor Wembanyama ? | basket ; basketball ; basket-ball
Quel sport pratique Antoine Dupont ? | rugby ; le rugby
Quel sport pratique Rafael Nadal ? | tennis ; le tennis
Quel sport pratique Tadej Pogačar ? | cyclisme ; vélo ; le cyclisme
Quel est le nom du trophée du vainqueur de la Coupe du monde de rugby ? | Coupe Webb Ellis ; Webb Ellis
Quelle équipe a gagné le plus de titres de champion de France de football ? | Paris Saint-Germain ; PSG
Combien de manches faut-il gagner pour remporter un match de tennis masculin en Grand Chelem ? | 3 ; trois
Quel sport pratique-t-on sur un tatami ? | judo ; karaté
Dans quel sport utilise-t-on un guidon, des pédales et une selle ? | cyclisme ; vélo
Combien de joueurs y a-t-il dans une équipe de rugby à XV sur le terrain ? | 15 ; quinze
Combien de joueurs y a-t-il dans une équipe de handball sur le terrain ? | 7 ; sept
Combien de joueurs y a-t-il dans une équipe de volley-ball sur le terrain ? | 6 ; six
Combien de points vaut un essai au rugby ? | 5 ; cinq
Combien de sets faut-il gagner pour remporter un match de tennis masculin en Grand Chelem ? | 3 ; trois
Dans quelle ville se trouve le stade Roland-Garros ? | Paris
Sur quelle surface se joue Roland-Garros ? | terre battue ; la terre battue
Sur quelle surface se joue Wimbledon ? | gazon ; le gazon ; herbe
Quelle est la distance d'un marathon, en km ? | 42,195 ; 42 ; 42.195
Combien de mètres mesure une piscine olympique ? | 50 ; 50 m ; cinquante
Quel pays a organisé les Jeux olympiques de 2016 ? | Brésil ; le Brésil
Quelle ville a accueilli les Jeux olympiques de 2024 ? | Paris
Quel pays a gagné la Coupe du monde de football 2022 ? | Argentine ; l'Argentine
Quel pays a gagné la Coupe du monde de football 2018 ? | France ; la France
Quel est le surnom de l'équipe de France de football ? | Les Bleus ; Bleus
Quelle est la couleur du maillot du leader du Tour de France ? | jaune ; le jaune
Quel sport pratique Teddy Riner ? | judo ; le judo
Quel sport pratique Tony Parker ? | basket ; le basket ; basketball
Quel sport pratique Usain Bolt ? | athlétisme ; sprint ; course ; course à pied
Quel sport utilise un « birdie » ou un « par » ? | golf ; le golf
Combien de trous compte un parcours de golf standard ? | 18 ; dix-huit
Comment s'appelle le but marqué au basket derrière la ligne à 3 points, combien vaut-il ? | 3 ; trois
Combien de temps dure un match de basket NBA, en minutes ? | 48 ; quarante-huit
Dans quel sport marque-t-on un « ace » ? | tennis ; le tennis
Dans quel sport pratique-t-on le « slam dunk » ? | basket ; le basket ; basketball
Dans quel sport peut-on être « hors-jeu » avec une balle ovale ? | rugby ; le rugby
Quelle est la forme du ballon de rugby ? | ovale ; ovoïde ; ellipse
Quel est le sport national du Japon, avec les sumos ? | sumo ; le sumo
`;

const JEUX = `
Comment s'appelle le plombier moustachu de Nintendo ? | Mario
Comment s'appelle le frère de Mario ? | Luigi
Comment s'appelle la princesse que Mario doit sauver ? | Peach ; Princesse Peach
Comment s'appelle le grand méchant de Super Mario ? | Bowser
Comment s'appelle le dinosaure vert ami de Mario ? | Yoshi
Dans Mario, quel champignon fait grandir Mario ? | Super Champignon ; champignon rouge
Comment s'appelle le héros de la série The Legend of Zelda ? | Link
Comment s'appelle la princesse de The Legend of Zelda ? | Zelda
Comment s'appelle le grand méchant de The Legend of Zelda ? | Ganon ; Ganondorf
Quel instrument donne son nom à Ocarina of Time ? | ocarina
Comment s'appelle le hérisson bleu de Sega ? | Sonic
Comment s'appelle le renard à deux queues, ami de Sonic ? | Tails
Comment s'appelle l'ennemi principal de Sonic ? | Eggman ; Docteur Robotnik ; Robotnik
De quelle couleur est Pac-Man ? | jaune
Comment s'appelle le fantôme rouge de Pac-Man ? | Blinky
Dans quel pays le jeu Tetris a-t-il été créé ? | Russie ; URSS
Quelle créature verte explose dans Minecraft ? | creeper ; Creeper
Comment s'appelle la dimension infernale de Minecraft ? | Nether ; le Nether
Comment s'appelle le dragon final de Minecraft ? | Ender Dragon ; dragon de l'Ender
Quel est le jeu vidéo le plus vendu de tous les temps ? | Minecraft
Quel studio a créé Fortnite ? | Epic Games
Comment s'appelle la monnaie dans Fortnite ? | V-Bucks ; Vbucks ; V Bucks
Comment s'appelle la ville fictive inspirée de Los Angeles dans GTA V ? | Los Santos
Quelle ville réelle inspire Vice City dans GTA ? | Miami
Comment s'appelle l'héroïne aventurière de Tomb Raider ? | Lara Croft ; Lara
Comment s'appelle le héros en armure verte de la série Halo ? | Master Chief ; Chef
Comment s'appelle le héros de God of War ? | Kratos
Comment s'appelle le héros de la série Uncharted ? | Nathan Drake ; Drake
Comment s'appelle le héros de la série Metal Gear Solid ? | Solid Snake ; Snake
Comment s'appelle le chasseur de monstres de The Witcher 3 ? | Geralt ; Geralt de Riv
Comment s'appelle la série dont fait partie Skyrim ? | The Elder Scrolls ; Elder Scrolls
Comment s'appelle la société pharmaceutique à l'origine du virus dans Resident Evil ? | Umbrella ; Umbrella Corporation
Comment s'appelle le combattant en kimono blanc et bandeau rouge de Street Fighter ? | Ryu
Comment s'appelle l'oiseau-monture jaune de Final Fantasy ? | Chocobo
Dans Among Us, comment appelle-t-on les joueurs qui sabotent et tuent ? | imposteurs ; imposteur
Dans Animal Crossing, comment s'appelle le raton laveur commerçant ? | Tom Nook ; Nook
Quelle est la couleur de Kirby ? | rose
Quel animal est Donkey Kong ? | gorille ; singe
Quelle société a créé la console PlayStation ? | Sony
Quelle société a créé la console Xbox ? | Microsoft
Quelle société a créé la console Switch ? | Nintendo
Quelle console portable de Nintendo est sortie en 1989 ? | Game Boy ; Gameboy
Dans Rocket League, quel sport est pratiqué avec des voitures ? | football ; foot
Dans Mario Kart, quelle couleur de carapace poursuit le premier joueur et le touche presque toujours ? | bleue ; bleu
Dans Pokémon Rouge et Bleu, quel Pokémon est le numéro 25 du Pokédex ? | Pikachu
Dans The Last of Us, comment s'appelle la jeune fille que Joel doit protéger ? | Ellie
Dans Overwatch, quel est le nom du héros cyborg ninja ? | Genji
Dans League of Legends, comment s'appelle la carte principale du jeu ? | Faille de l'invocateur ; la Faille de l'invocateur ; Summoner's Rift
Dans Assassin's Creed, comment s'appelle la confrérie rivale des Templiers ? | Assassins ; les Assassins ; confrérie des Assassins
Comment s'appelle la princesse que Mario sauve souvent ? | Peach ; princesse Peach
Comment s'appelle le héros de la série Zelda ? | Link
Comment s'appelle la princesse de Zelda ? | Zelda
Quel jeu consiste à construire avec des blocs dans un monde cubique ? | Minecraft
Comment s'appelle le « Pokémon » électrique jaune ? | Pikachu
Combien de Pokémon y avait-il dans la première génération ? | 151
Quel est le nom du jeu de tir où des équipes de 100 joueurs se battent sur une île, créé par Epic Games ? | Fortnite
Dans Among Us, comment appelle-t-on les imposteurs ? | imposteurs ; imposteur ; les imposteurs
Quel est le nom de la console portable de Nintendo sortie en 1989 ? | Game Boy ; Gameboy
Quelle console de Sony est sortie en 1994 ? | PlayStation ; PS1 ; PlayStation 1
Quelle entreprise a créé la Xbox ? | Microsoft
Quel jeu de Valve se joue avec un « portail » ? | Portal
Quel est le nom du jeu de rôle de Blizzard avec des orcs et des humains ? | World of Warcraft ; Warcraft ; WoW
Dans Tetris, comment s'appellent les pièces ? | tétriminos ; tetriminos ; tétrimino
Quelle est la mascotte de Sega, hérisson ? | Sonic
Comment s'appelle le gorille qui lance des tonneaux dans les jeux Nintendo ? | Donkey Kong
Comment s'appelle la tortue ennemie de Mario, roi des Koopas ? | Bowser
Quel jeu de Mojang met en scène des « creepers » ? | Minecraft
Quel est le nom du village dans « Animal Crossing » dont vous êtes le maire ? | votre village ; village
Dans quel jeu incarne-t-on Master Chief ? | Halo
Dans quel jeu vidéo doit-on « attraper les tous » ? | Pokémon ; Pokemon
Comment s'appelle le personnage principal de la saga « Assassin's Creed » dans le premier jeu ? | Altaïr ; Altair
Dans quel jeu y a-t-il des « Creeper », « Enderman » et « Ender Dragon » ? | Minecraft
Comment s'appelle la mascotte de la PlayStation dans les années 90 (un marsupial) ? | Crash Bandicoot ; Crash
`;

module.exports = { SCIENCES, SPORT, JEUX };
