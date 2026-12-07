// Catégorie « Fun » : vrai ou faux, devinettes en émojis, expressions à compléter, anagrammes (générés).
// Format : Question | réponse ; alias | piège
const V = "vrai ; v | faux ; f", F = "faux ; f | vrai ; v";
const VRAIFAUX = `
Vrai ou faux : la Grande Muraille de Chine est visible à l'œil nu depuis la Lune. | ${F}
Vrai ou faux : les chauves-souris sont des mammifères. | ${V}
Vrai ou faux : Napoléon était particulièrement petit pour son époque. | ${F}
Vrai ou faux : le miel peut se conserver des milliers d'années. | ${V}
Vrai ou faux : les tomates sont des légumes d'un point de vue botanique. | ${F}
Vrai ou faux : l'Australie est à la fois un pays et un continent. | ${V}
Vrai ou faux : les poissons rouges ont une mémoire de 3 secondes. | ${F}
Vrai ou faux : la foudre ne tombe jamais deux fois au même endroit. | ${F}
Vrai ou faux : les pieuvres ont trois cœurs. | ${V}
Vrai ou faux : l'Everest est la montagne la plus haute du monde au-dessus du niveau de la mer. | ${V}
Vrai ou faux : les humains n'utilisent que 10 % de leur cerveau. | ${F}
Vrai ou faux : la Tour Eiffel peut grandir de quelques centimètres en été. | ${V}
Vrai ou faux : le Sahara est le plus grand désert du monde. | ${F}
Vrai ou faux : les requins sont des poissons. | ${V}
Vrai ou faux : les autruches enfouissent leur tête dans le sable quand elles ont peur. | ${F}
Vrai ou faux : le Soleil est une étoile. | ${V}
Vrai ou faux : Vénus est la planète la plus proche du Soleil. | ${F}
Vrai ou faux : les araignées sont des insectes. | ${F}
Vrai ou faux : les bananes poussent sur des arbres. | ${F}
Vrai ou faux : le cœur d'une crevette est situé dans sa tête. | ${V}
Vrai ou faux : Marseille est la capitale de la France. | ${F}
Vrai ou faux : un jour sur Vénus dure plus longtemps qu'une année sur Vénus. | ${V}
Vrai ou faux : les koalas sont des ours. | ${F}
Vrai ou faux : le Canada compte plus de lacs que tous les autres pays réunis. | ${V}
Vrai ou faux : les dauphins sont des mammifères. | ${V}
Vrai ou faux : la Joconde est exposée au musée d'Orsay. | ${F}
Vrai ou faux : les empreintes digitales des koalas ressemblent à celles des humains. | ${V}
Vrai ou faux : le verre est fabriqué à partir de sable. | ${V}
Vrai ou faux : le Nil est le plus long fleuve de France. | ${F}
Vrai ou faux : un kilo de plumes pèse moins lourd qu'un kilo de plomb. | ${F}
Vrai ou faux : la Lune tourne autour de la Terre. | ${V}
Vrai ou faux : il y a 7 jours dans une semaine et 12 mois dans une année. | ${V}
Vrai ou faux : les girafes ont plus de vertèbres du cou que les humains. | ${F}
Vrai ou faux : le roi Louis XIV était surnommé le Roi-Soleil. | ${V}
Vrai ou faux : la tomate est originaire d'Italie. | ${F}
Vrai ou faux : les escargots ont des dents. | ${V}
Vrai ou faux : Mario est apparu pour la première fois dans le jeu Super Mario Bros. | ${F}
Vrai ou faux : Pikachu est un Pokémon de type Électrik. | ${V}
Vrai ou faux : dans Minecraft, les Creepers explosent. | ${V}
Vrai ou faux : Harry Potter est écrit par J.K. Rowling. | ${V}
Vrai ou faux : Naruto est le héros de l'anime One Piece. | ${F}
Vrai ou faux : Luffy rêve de devenir le roi des pirates. | ${V}
Vrai ou faux : Dans la Reine des neiges, la sœur d'Elsa s'appelle Anna. | ${V}
Vrai ou faux : Zeus est le roi des dieux dans la mythologie grecque. | ${V}
Vrai ou faux : la Révolution française a commencé en 1889. | ${F}
Vrai ou faux : Léonard de Vinci a peint La Joconde. | ${V}
Vrai ou faux : le football se joue avec 12 joueurs par équipe sur le terrain. | ${F}
Vrai ou faux : le marathon fait 42,195 km. | ${V}
Vrai ou faux : la France a gagné la Coupe du monde de football en 2018. | ${V}
Vrai ou faux : l'or est plus léger que l'argent. | ${F}
Vrai ou faux : le corps humain adulte compte plus de 200 os. | ${V}
Vrai ou faux : l'eau bout à 100 degrés au niveau de la mer. | ${V}
Vrai ou faux : le cœur humain est situé exactement au milieu de la poitrine. | ${F}
Vrai ou faux : les abeilles produisent du miel. | ${V}
Vrai ou faux : les baleines respirent avec des branchies. | ${F}
Vrai ou faux : le mot « ananas » vient d'une langue amérindienne. | ${V}
Vrai ou faux : Paris se trouve sur la Seine. | ${V}
Vrai ou faux : le Japon est une île unique. | ${F}
Vrai ou faux : un triangle équilatéral a trois côtés égaux. | ${V}
Vrai ou faux : 0 est un nombre pair. | ${V}
Vrai ou faux : 51 est un nombre premier. | ${F}
Vrai ou faux : le pi vaut exactement 3,14. | ${F}
Vrai ou faux : le miel ne se périme jamais. | vrai ; v | faux ; f
Vrai ou faux : la foudre ne frappe jamais deux fois au même endroit. | faux ; f | vrai ; v
Vrai ou faux : les tomates sont botaniquement des fruits. | vrai ; v | faux ; f
Vrai ou faux : l'Everest est la montagne la plus haute mesurée depuis le centre de la Terre. | faux ; f | vrai ; v
Vrai ou faux : un caméléon change de couleur surtout pour se camoufler. | faux ; f | vrai ; v
Vrai ou faux : les baleines sont des poissons. | faux ; f | vrai ; v
Vrai ou faux : les chauves-souris sont aveugles. | faux ; f | vrai ; v
Vrai ou faux : la Lune est plus petite que Mercure. | faux ; f | vrai ; v
Vrai ou faux : l'eau chaude gèle parfois plus vite que l'eau froide. | vrai ; v | faux ; f
Vrai ou faux : les autruches enfoncent leur tête dans le sable quand elles ont peur. | faux ; f | vrai ; v
Vrai ou faux : Cléopâtre vivait plus près de nous dans le temps que de la construction de la grande pyramide. | vrai ; v | faux ; f
Vrai ou faux : le cœur d'une crevette se trouve dans sa tête. | vrai ; v | faux ; f
Vrai ou faux : le Sahara est le plus grand désert du monde, toutes catégories. | faux ; f | vrai ; v
Vrai ou faux : on perd la majeure partie de sa chaleur corporelle par la tête. | faux ; f | vrai ; v
Vrai ou faux : les vaches ont quatre estomacs. | faux ; f | vrai ; v
Vrai ou faux : il y a plus de 8 planètes visibles à l'œil nu depuis la Terre. | faux ; f | vrai ; v
Vrai ou faux : le verre est un liquide qui coule très lentement. | faux ; f | vrai ; v
Vrai ou faux : l'Australie est plus large que la Lune. | vrai ; v | faux ; f
Vrai ou faux : Paris est situé plus au nord que Montréal. | vrai ; v | faux ; f
Vrai ou faux : les crocodiles existent depuis avant les dinosaures. | vrai ; v | faux ; f
Vrai ou faux : Albert Einstein a échoué en mathématiques à l'école. | faux ; f | vrai ; v
Vrai ou faux : le Canada compte plus de lacs que le reste du monde réuni. | vrai ; v | faux ; f
Vrai ou faux : les escargots peuvent dormir pendant des années. | vrai ; v | faux ; f
`;

// Devinettes en émojis : réponse (alias)
const EMOJIS = `
🦁👑 : quel film d'animation Disney ? | Le Roi Lion ; Roi Lion
🧊👸❄️ : quel film d'animation ? | La Reine des neiges ; Reine des neiges
🐠🔍 : quel film Pixar ? | Le Monde de Nemo ; Nemo ; Le Monde de Dory
🕷️🧑 : quel super-héros ? | Spider-Man ; Spiderman ; L'Homme-Araignée
🦇🃏 : quel super-héros affronte ce méchant ? | Batman
🧙‍♂️💍🌋 : quelle saga ? | Le Seigneur des Anneaux ; Seigneur des Anneaux
⚡👓🧹 : quelle saga ? | Harry Potter
🦖🏝️ : quel film ? | Jurassic Park ; Jurassic World
🚢🧊💔 : quel film ? | Titanic
🤖❤️🌱 : quel film Pixar ? | WALL-E ; Wall-E ; Wall E
🐀👨‍🍳 : quel film Pixar ? | Ratatouille
🧸🤠🚀 : quel film Pixar ? | Toy Story
🏴‍☠️🦜🌊 : quelle saga ? | Pirates des Caraïbes ; Pirates des Caraibes
🥷🍥🦊 : quel anime ? | Naruto
🏴‍☠️👒🍖 : quel anime ? | One Piece
🐉⚽🔮 : quel anime ? | Dragon Ball ; Dragon Ball Z
🧟‍♂️🧱🔪 : quel anime avec des titans ? | L'Attaque des Titans ; Attaque des Titans ; Shingeki no Kyojin
🐱🚌🌳 : quel film d'animation japonais ? | Mon voisin Totoro ; Totoro
🍄🔧👑 : quel jeu vidéo ? | Super Mario ; Mario
🟩⛏️💥 : quel jeu vidéo ? | Minecraft
🗡️🧝‍♂️🛡️ : quel jeu vidéo (le héros n'est pas Zelda) ? | The Legend of Zelda ; Zelda
⚡🐭🔴 : quel jeu / anime ? | Pokémon ; Pokemon
🐔🍳🏆 : quelle phrase de victoire sur Fortnite ou PUBG ? | Winner winner chicken dinner ; Victory Royale
🏎️🍄🐢 : quel jeu vidéo de course ? | Mario Kart
🧽🍍🦀 : quel dessin animé ? | Bob l'éponge ; Bob l'éponge carré ; SpongeBob
🐭🧀🐱 : quel duo de dessin animé ? | Tom et Jerry ; Tom & Jerry
🐰🥕 : quel personnage de cartoon ? | Bugs Bunny
🐻🍯🎈 : quel personnage ? | Winnie l'ourson ; Winnie
🧞‍♂️🪔🐒 : quel film Disney ? | Aladdin
🐘👂✈️ : quel film Disney ? | Dumbo
🧜‍♀️🐠🌊 : quel film Disney ? | La Petite Sirène ; Petite Sirène
🍎👸😴 : quel conte ? | Blanche-Neige ; Blanche Neige ; Blanche-Neige et les sept nains
🥿🎃🕛 : quel conte ? | Cendrillon
🐺👵🧺 : quel conte ? | Le Petit Chaperon rouge ; Petit Chaperon rouge
🌱🫘☁️ : quel conte ? | Jack et le haricot magique ; Le haricot magique
🪑🐻🥣 : quel conte ? | Boucle d'or et les trois ours ; Boucle d'or
🗼🥖🇫🇷 : quelle ville ? | Paris
🗽🍎🚕 : quelle ville ? | New York
🏯🌸🍣 : quel pays ? | Japon ; Le Japon
🍕🍝🇮🇹 : quel pays ? | Italie ; L'Italie
🥐🧀🍷 : quel pays ? | France ; La France
🐨🦘🇦🇺 : quel pays ? | Australie ; L'Australie
🐼🏮🧧 : quel pays ? | Chine ; La Chine
🗿🌴🏝️ : quelle île mystérieuse aux grandes statues ? | Île de Pâques ; Ile de Paques ; Pâques
🎻🎹🎼 : quel métier ? | Musicien ; Compositeur ; Chef d'orchestre
🔬🧪🥼 : quel métier ? | Scientifique ; Chimiste ; Chercheur
🚒🔥👨‍🚒 : quel métier ? | Pompier
✈️🧑‍✈️ : quel métier ? | Pilote
🐝🍯🏠 : où vit-elle ? | Une ruche ; Ruche
🌙🐺🌕 : quelle créature ? | Loup-garou ; Loup garou
🧛‍♂️🦇🩸 : quelle créature ? | Vampire ; Dracula
🧟🧠 : quelle créature ? | Zombie
🐉🔥🏰 : quelle créature ? | Dragon
🦄🌈 : quelle créature ? | Licorne
🦇🧑 : quel super-héros ? | Batman
🧙‍♂️💍 : quel film ou livre célèbre ? | Le Seigneur des anneaux ; Seigneur des anneaux
⚡👓🧹 : quel héros ? | Harry Potter
🦈🌊🎬 : quel film ? | Les Dents de la mer ; Dents de la mer
👽📞🏠 : quel film ? | E.T. ; ET ; E.T. l'extraterrestre
🐀👨‍🍳 : quel film d'animation ? | Ratatouille
🤖🌱 : quel film d'animation (un robot sur une Terre abandonnée) ? | WALL-E ; Wall-E ; Wall E
🐟🥅🔍 : quel film d'animation ? | Le Monde de Nemo ; Nemo
🧞‍♂️🪔 : quel film Disney ? | Aladdin
🥶⛄ : quel personnage de dessin animé ? | Olaf
👸🐸 : quel conte ? | La Princesse et la Grenouille ; Princesse et la Grenouille
🐷🐷🐷🐺🏠 : quel conte ? | Les Trois Petits Cochons ; Trois Petits Cochons
🥾🐱 : quel conte ? | Le Chat botté ; Chat botté
🎃👻🍬 : quelle fête ? | Halloween
🎄🎅🎁 : quelle fête ? | Noël ; Noel
🐰🥚🍫 : quelle fête ? | Pâques ; Paques
🎆🥂🕛 : quelle fête ? | Nouvel An ; Nouvel an ; Réveillon ; Saint-Sylvestre
🍕🏛️🇮🇹 : quelle ville ? | Rome
🎡🕰️🇬🇧 : quelle ville ? | Londres
`;

const EXPRESSIONS = `
Complète : « Qui sème le vent récolte la … » | tempête
Complète : « Petit à petit, l'oiseau fait son … » | nid
Complète : « L'habit ne fait pas le … » | moine
Complète : « Il ne faut pas vendre la peau de l'ours avant de l'avoir … » | tué
Complète : « Pierre qui roule n'amasse pas … » | mousse
Complète : « Après la pluie, le … » | beau temps ; beau temps
Complète : « Tel père, tel … » | fils
Complète : « Rira bien qui rira le … » | dernier
Complète : « Chat échaudé craint l'eau … » | froide
Complète : « La nuit, tous les chats sont … » | gris
Complète : « Mieux vaut tard que … » | jamais
Complète : « On n'est jamais si bien servi que par soi-… » | même
Complète : « L'union fait la … » | force
Complète : « À l'impossible, nul n'est … » | tenu
Complète : « Les murs ont des … » | oreilles
Complète : « Quand le chat n'est pas là, les souris … » | dansent
Complète : « Il n'y a pas de fumée sans … » | feu
Complète : « Pas de nouvelles, bonnes … » | nouvelles
Complète : « Qui va à la chasse perd sa … » | place
Complète : « Ce n'est pas tous les jours … » | dimanche
Complète : « Avoir le cœur sur la … » | main
Complète : « Poser un lapin à quelqu'un, c'est ne pas venir au … » | rendez-vous ; rendez vous
Complète : « Avoir un chat dans la … » | gorge
Complète : « Coûter les yeux de la … » | tête
Complète : « Mettre son grain de … » | sel
Complète : « Tomber dans les … » | pommes
Complète : « Avoir le cafard, c'est avoir le … » | blues ; moral bas
Complète : « Être dans la lune, c'est être … » | distrait ; rêveur
Complète : « Se jeter dans la gueule du … » | loup
Complète : « Faire d'une pierre deux … » | coups
Complète : « Appeler un chat un … » | chat
Complète : « Passer du coq à l'… » | âne ; ane
Complète : « Avoir un cheveu sur la … » | langue
Complète : « Casser les pieds, c'est … » | embêter ; embeter ; déranger
Complète : « Quand on parle du …, on en voit la queue » | loup
Complète : « Les carottes sont … » | cuites
Complète : « Revenons à nos … » | moutons
Complète : « Être connu comme le loup blanc, c'est être très … » | connu
Complète : « Mettre les pieds dans le … » | plat
Complète : « Avoir la tête dans les … » | nuages
Complète : « Il pleut des … » | cordes
Complète : « Dormir comme un … » | loir ; bébé ; sonneur
Complète : « Fort comme un … » | turc ; bœuf ; boeuf
Complète : « Rusé comme un … » | renard
Complète : « Têtu comme une … » | mule
Complète : « Muet comme une … » | carpe
Complète : « Doux comme un … » | agneau
Complète : « Être fier comme un … » | paon
Complète : « Bavard comme une … » | pie
Complète : « Haut comme trois … » | pommes
Complète : « Les chiens aboient, la caravane … » | passe
Complète : « À bon chat, bon … » | rat
Complète : « Qui ne dit mot … » | consent
Complète : « Loin des yeux, loin du … » | cœur ; coeur
Complète : « Tout vient à point à qui sait … » | attendre
Complète : « Rien ne sert de courir, il faut partir à … » | point
Complète : « Un tiens vaut mieux que deux tu l'… » | auras
Complète : « C'est en forgeant qu'on devient … » | forgeron
Que signifie « poser un lapin » ? | on ne vient pas ; ne pas venir ; ne pas se présenter
Que signifie « avoir un chat dans la gorge » ? | être enroué ; être enroué ; avoir la voix cassée ; avoir la voix enrouée
Que signifie « casser les pieds » à quelqu'un ? | l'ennuyer ; ennuyer ; embêter ; déranger
Que signifie « tomber dans les pommes » ? | s'évanouir ; évanouir ; perdre connaissance
Que signifie « coûter les yeux de la tête » ? | être très cher ; très cher ; coûter très cher
Que signifie « se mettre en boule » ? | se fâcher ; être en colère ; s'énerver
`;

// mots à mélanger (anagrammes générés automatiquement)
const MOTS = `
chocolat fromage voiture ordinateur montagne éléphant girafe papillon crocodile hérisson
dauphin baleine pingouin kangourou tortue perroquet écureuil hirondelle crevette araignée
bibliothèque télévision téléphone bicyclette parapluie chaussure lunettes casquette ceinture
cuisine jardin fenêtre escalier cheminée chambre grenier terrasse balcon garage
guitare trompette violon tambour piano flûte saxophone harmonica
football basket tennis natation rugby escrime cyclisme gymnastique badminton
pizza spaghetti hamburger croissant baguette omelette crêpe gaufre brioche tartine
planète galaxie comète étoile univers satellite météorite fusée astronaute
orange citron banane framboise cerise abricot pastèque ananas mangue
tempête orage brouillard tonnerre éclair avalanche tornade volcan séisme
chevalier dragon sorcière château trésor pirate fantôme licorne magicien
école cahier trousse règle gomme cartable récréation dictée cantine
voyage valise passeport aéroport hôtel plage montgolfière camping
musée tableau sculpture théâtre cinéma concert spectacle carnaval
`.split(/\s+/).filter(Boolean);

module.exports = { VRAIFAUX, EMOJIS, EXPRESSIONS, MOTS };
