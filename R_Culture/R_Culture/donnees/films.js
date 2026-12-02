// Films, séries, animes, dessins animés.
// Une ligne = une question :   Question | réponse ; autre réponse acceptée ; … | (facultatif) fausses réponses connues
// Les majuscules, accents et petites fautes de frappe sont gérés par le jeu (voir LISEZMOI).
// Pour ajouter une question : ajoute une ligne. Pour en retirer une : supprime sa ligne.

const ANIME = `
Dans Naruto, comment s'appelle le renard à neuf queues enfermé dans Naruto ? | Kyubi ; Kurama ; Kyûbi
Dans Naruto, comment s'appelle le village où vit Naruto ? | Konoha ; Konoha-gakure
Dans Naruto, comment s'appelle le meilleur ami et rival de Naruto ? | Sasuke ; Sasuke Uchiha
Dans Naruto, quel est le prénom du maître de l'équipe 7 qui cache son visage derrière un masque ? | Kakashi ; Kakashi Hatake
Combien de queues possède Kurama, le démon renard de Naruto ? | 9 ; neuf
Qui est le créateur du manga Naruto ? | Masashi Kishimoto ; Kishimoto
Dans One Piece, comment s'appelle le capitaine de l'équipage du Chapeau de paille ? | Luffy ; Monkey D. Luffy ; Monkey D Luffy
Dans One Piece, de quelle matière est fait le corps de Luffy grâce à son fruit du démon ? | caoutchouc ; gomme ; élastique
Dans One Piece, quel est le prénom du sabreur de l'équipage qui se bat avec trois sabres ? | Zoro ; Roronoa Zoro ; Zorro
Dans One Piece, comment s'appelle la navigatrice de l'équipage ? | Nami
Dans One Piece, comment s'appelle le renne médecin de l'équipage ? | Chopper ; Tony Tony Chopper
Dans One Piece, comment s'appelle le roi des pirates exécuté au début de l'histoire ? | Gol D. Roger ; Roger ; Gold Roger
Qui est le créateur du manga One Piece ? | Eiichiro Oda ; Oda
Dans Dragon Ball, comment s'appelle le héros saiyan élevé sur Terre ? | Goku ; Son Goku ; Sangoku ; San Goku
Dans Dragon Ball, comment s'appelle le prince des Saiyans ? | Vegeta ; Végéta
Dans Dragon Ball, combien de boules de cristal faut-il réunir pour invoquer le dragon ? | 7 ; sept
Dans Dragon Ball, comment s'appelle le dragon que l'on invoque avec les boules de cristal ? | Shenron ; Shenlong
Dans Dragon Ball Z, comment s'appelle le fils aîné de Goku ? | Gohan ; Son Gohan
Dans Dragon Ball, quel est le nom de la célèbre attaque de Goku (une onde d'énergie) ? | Kamehameha ; Kaméhaméha
Dans Dragon Ball, comment s'appelle le vieux maître des arts martiaux qui vit sur une île ? | Tortue Géniale ; Maître Roshi ; Roshi
Qui est le créateur de Dragon Ball ? | Akira Toriyama ; Toriyama
Dans Death Note, comment s'appelle le lycéen qui trouve le carnet ? | Light Yagami ; Light ; Yagami
Dans Death Note, comment s'appelle le dieu de la mort qui suit Light ? | Ryuk ; Ryuuk
Dans Death Note, quelle lettre désigne le mystérieux détective ? | L
L'Attaque des Titans : comment s'appelle le héros qui veut exterminer les Titans ? | Eren ; Eren Jäger ; Eren Jaeger ; Eren Yeager
L'Attaque des Titans : comment s'appelle la fille adoptive de la famille d'Eren ? | Mikasa ; Mikasa Ackerman
L'Attaque des Titans : comment s'appelle le meilleur ami d'Eren, stratège blond ? | Armin ; Armin Arlert
L'Attaque des Titans : comment s'appelle le soldat considéré comme le plus fort de l'humanité ? | Livaï ; Levi ; Livai ; Livaï Ackerman ; Levi Ackerman
Dans Pokémon, comment s'appelle le héros dresseur de la série (version française) ? | Sacha ; Ash ; Ash Ketchum
Dans Pokémon, quel est le Pokémon électrique jaune qui accompagne le héros ? | Pikachu
Dans Pokémon, comment s'appelle l'équipe de méchants avec Jessie et James ? | Team Rocket ; Rocket
Dans Pokémon, quel Pokémon est l'évolution directe de Salamèche ? | Reptincelle
Dans Pokémon, quel Pokémon porte le numéro 1 du Pokédex ? | Bulbizarre ; Bulbasaur
Dans Pokémon, comment s'appelle la première région où commence l'aventure (Rouge et Bleu) ? | Kanto
Dans Demon Slayer, comment s'appelle le héros qui devient pourfendeur de démons ? | Tanjiro ; Tanjirô ; Tanjiro Kamado
Dans Demon Slayer, comment s'appelle sa sœur transformée en démon ? | Nezuko ; Nezuko Kamado
Dans My Hero Academia, comment s'appelle le héros principal ? | Izuku Midoriya ; Midoriya ; Deku ; Izuku
Dans My Hero Academia, comment s'appelle le héros numéro 1, symbole de la paix ? | All Might
Dans Fullmetal Alchemist, quel est le prénom du grand frère ? | Edward ; Edward Elric ; Ed
Dans Fullmetal Alchemist, comment s'appelle le principe de base de l'alchimie ? | échange équivalent ; l'échange équivalent
Dans Hunter x Hunter, comment s'appelle le héros ? | Gon ; Gon Freecss
Dans Hunter x Hunter, comment s'appelle le meilleur ami de Gon, issu d'une famille d'assassins ? | Killua ; Kirua ; Killua Zoldyck
Dans Bleach, comment s'appelle le héros aux cheveux orange ? | Ichigo ; Ichigo Kurosaki
Dans Sailor Moon, quel est le prénom (version française) de l'héroïne du dessin animé ? | Bunny ; Usagi ; Usagi Tsukino
Dans Les Chevaliers du Zodiaque, comment s'appelle le héros chevalier de Bronze de Pégase ? | Seiya ; Seiya de Pégase
Dans Slam Dunk, quel sport est pratiqué ? | basket ; basketball ; basket-ball
Dans Slam Dunk, comment s'appelle le héros aux cheveux roux ? | Hanamichi Sakuragi ; Sakuragi ; Hanamichi
Dans Olive et Tom, quel sport est pratiqué ? | football ; foot
Dans Haikyu, quel sport est pratiqué ? | volley ; volley-ball ; volleyball
Dans Cowboy Bebop, comment s'appelle le chasseur de primes aux cheveux verts et à l'afro ? | Spike ; Spike Spiegel
Dans Neon Genesis Evangelion, comment s'appelle le jeune pilote de l'Eva-01 ? | Shinji ; Shinji Ikari
Dans Dr. Stone, comment s'appelle le jeune scientifique génial ? | Senku ; Senku Ishigami
Dans Jujutsu Kaisen, comment s'appelle le héros qui avale un doigt maudit ? | Yuji Itadori ; Itadori ; Yuji
Dans Jujutsu Kaisen, comment s'appelle le professeur aux yeux bandés, le plus fort des sorciers ? | Satoru Gojo ; Gojo ; Gojô
Dans Spy x Family, comment s'appelle la petite fille télépathe ? | Anya ; Anya Forger
Dans Spy x Family, quel est le nom de code de l'espion ? | Twilight ; Crépuscule
Dans Chainsaw Man, comment s'appelle le héros ? | Denji
Dans One Punch Man, comment s'appelle le héros qui bat tout le monde d'un seul coup de poing ? | Saitama
Dans Tokyo Ghoul, comment s'appelle le héros devenu mi-humain mi-goule ? | Ken Kaneki ; Kaneki ; Ken
Dans Fairy Tail, comment s'appelle le mage du feu au cheveux roses ? | Natsu ; Natsu Dragneel
Dans Détective Conan, quel est le vrai nom de Conan Edogawa ? | Shinichi Kudo ; Shinichi ; Kudo
Dans Détective Conan, comment s'appelle son amie d'enfance ? | Ran Mouri ; Ran ; Ran Mori
Doraemon est un robot qui a la forme de quel animal ? | chat
Dans Goldorak, comment s'appelle le pilote du robot ? | Actarus
Quel est le nom français du héros de City Hunter, Ryo Saeba ? | Nicky Larson ; Nicky
Dans Les Mystérieuses Cités d'or, comment s'appelle le jeune héros ? | Esteban
Dans Sword Art Online, comment s'appelle le héros joueur ? | Kirito
Quel studio japonais a produit Le Voyage de Chihiro et Mon voisin Totoro ? | Ghibli ; Studio Ghibli
Qui a réalisé Mon voisin Totoro ? | Hayao Miyazaki ; Miyazaki
Dans Le Voyage de Chihiro, comment s'appelle la sorcière qui dirige les bains ? | Yubaba
Dans Le Château ambulant, comment s'appelle le magicien (nom japonais) ? | Hauru ; Howl
Dans Princesse Mononoké, comment s'appelle la jeune fille élevée par les loups ? | San ; Mononoké
Dans Kiki la petite sorcière, quel animal accompagne Kiki ? | chat ; chat noir ; Jiji
`;

const SERIES = `
Dans Game of Thrones, quelle maison a pour devise « L'hiver vient » ? | Stark ; maison Stark
Dans Game of Thrones, comment s'appelle la Mère des dragons ? | Daenerys Targaryen ; Daenerys ; Khaleesi
Dans Game of Thrones, comment s'appelle le trône sur lequel s'assoient les rois ? | Trône de fer ; le Trône de fer
Dans Breaking Bad, quel est le métier de Walter White au début de la série ? | professeur de chimie ; prof de chimie ; professeur ; enseignant
Dans Breaking Bad, quel surnom prend Walter White dans le trafic ? | Heisenberg
Dans Breaking Bad, comment s'appelle l'ancien élève de Walter, son associé ? | Jesse Pinkman ; Jesse ; Pinkman
Better Call Saul : quel est le vrai nom de l'avocat Saul Goodman ? | Jimmy McGill ; James McGill ; Jimmy
Combien d'amis forment le groupe principal de Friends ? | 6 ; six
Dans Friends, comment s'appelle le café où ils se retrouvent ? | Central Perk
Dans Friends, quel est le prénom du personnage joué par Jennifer Aniston ? | Rachel ; Rachel Green
Dans Stranger Things, comment s'appelle la jeune fille aux pouvoirs télékinétiques ? | Eleven ; Onze ; Jane
Dans Stranger Things, comment s'appelle la dimension parallèle ? | Upside Down ; L'Upside Down ; Le Monde à l'envers ; L'Envers
Dans quelle ville fictive se déroule Stranger Things ? | Hawkins
Dans La Casa de Papel, quel est le surnom du cerveau du plan ? | Le Professeur ; Professeur
Dans La Casa de Papel, de quel peintre les braqueurs portent-ils le masque ? | Dalí ; Salvador Dalí ; Dali
Dans La Casa de Papel, dans quelle capitale se déroule le premier braquage ? | Madrid
Quel numéro porte le joueur principal Gi-hun dans Squid Game ? | 456
Quel acteur joue Assane Diop dans Lupin (Netflix) ? | Omar Sy ; Omar
De quel célèbre gentleman cambrioleur Assane s'inspire-t-il dans Lupin ? | Arsène Lupin ; Lupin
Dans Dix pour cent, quel est le nom de l'agence d'artistes ? | ASK ; Agence ASK
Dans The Office (version américaine), comment s'appelle le patron de la succursale ? | Michael Scott ; Michael ; Scott
Dans The Big Bang Theory, quel est le prénom du physicien très rigide joué par Jim Parsons ? | Sheldon ; Sheldon Cooper
Dans The Big Bang Theory, comment s'appelle la voisine de palier ? | Penny
Dans How I Met Your Mother, comment s'appelle le narrateur qui raconte l'histoire à ses enfants ? | Ted Mosby ; Ted
Dans How I Met Your Mother, quel est le nom du bar où se retrouve la bande ? | MacLaren's ; MacLarens ; Maclaren's Pub
Dans The Walking Dead, comment s'appelle le shérif héros ? | Rick Grimes ; Rick
Dans Peaky Blinders, comment s'appelle le chef de la famille Shelby ? | Thomas Shelby ; Tommy Shelby ; Tommy ; Thomas
Quel acteur joue Sherlock Holmes dans la série britannique Sherlock ? | Benedict Cumberbatch ; Cumberbatch
Dans Doctor Who, comment s'appelle la cabine bleue qui voyage dans le temps ? | TARDIS ; Tardis
Dans Grey's Anatomy, quel est le prénom de l'héroïne ? | Meredith ; Meredith Grey
Dans Prison Break, comment s'appelle le héros couvert de tatouages ? | Michael Scofield ; Scofield ; Michael
Quel est le numéro du vol Oceanic qui s'écrase dans Lost ? | 815
Dans The Witcher, comment s'appelle le sorceleur héros ? | Geralt de Riv ; Geralt ; Geralt de Rivia
Dans The Mandalorian, comment s'appelle le petit être vert qui ressemble à Yoda ? | Grogu ; Baby Yoda ; Bébé Yoda
Dans Vikings, comment s'appelle le héros fermier devenu roi ? | Ragnar Lothbrok ; Ragnar ; Ragnar Lodbrok
Quel baron de la drogue colombien est au centre de la série Narcos ? | Pablo Escobar ; Escobar ; Pablo
Dans Kaamelott, comment s'appelle le roi ? | Arthur ; Arthur Pendragon
Dans Kaamelott, comment s'appelle le chevalier naïf à qui l'on ne peut rien expliquer ? | Perceval
Qui a écrit Kaamelott et joue le roi Arthur ? | Alexandre Astier ; Astier
Dans quelle ville se déroule la série Plus belle la vie ? | Marseille
Quelle actrice joue Joséphine, ange gardien ? | Mimie Mathy ; Mathy
Dans quelle ville américaine se déroule la série Urgences ? | Chicago
Dans Dr House, quel est le prénom du médecin ? | Gregory ; Greg ; Gregory House
Quel acteur joue le Dr House ? | Hugh Laurie ; Laurie
Dans quelle ville se déroule la série Les Experts (la version d'origine) ? | Las Vegas
Quels monstres Buffy combat-elle principalement ? | vampires ; les vampires
Dans X-Files, comment s'appelle le partenaire de l'agent Scully ? | Fox Mulder ; Mulder ; Fox
Dans quel pays est née la série Dark ? | Allemagne
Dans The Last of Us (série), comment s'appelle la jeune fille que Joel doit protéger ? | Ellie
Dans House of the Dragon, quelle famille règne avec des dragons ? | Targaryen ; les Targaryen
Quelle famille étrange est au centre de la série Mercredi (Wednesday) ? | Addams ; la famille Addams ; famille Addams
Dans Desperate Housewives, comment s'appelle la rue où vivent les héroïnes ? | Wisteria Lane ; Wisteria
Dans Les Soprano, dans quel État américain se déroule l'histoire ? | New Jersey
Dans Gossip Girl, dans quelle ville se déroule l'histoire ? | New York
Dans Le Bureau des légendes, quel service secret est mis en scène ? | DGSE
Dans K2000, comment s'appelle la voiture intelligente ? | KITT ; K.I.T.T.
Quel acteur joue Mitch Buchannon dans Alerte à Malibu ? | David Hasselhoff ; Hasselhoff
Dans The Crown, quelle reine est le personnage principal ? | Elizabeth II ; Élisabeth II ; Elizabeth
`;

const FILMS = `
Qui a réalisé Titanic ? | James Cameron ; Cameron
Quelle actrice joue Rose dans Titanic ? | Kate Winslet ; Winslet
Dans Avatar, comment s'appelle la planète où vivent les Na'vi ? | Pandora
Dans Matrix, comment s'appelle le héros ? | Neo ; Néo ; Thomas Anderson
Dans Matrix, de quelle couleur est la pilule qui révèle la vérité ? | rouge ; la pilule rouge ; pilule rouge
Dans Star Wars, qui est le père de Luke Skywalker ? | Dark Vador ; Anakin Skywalker ; Anakin ; Vador ; Darth Vader
Qui a créé la saga Star Wars ? | George Lucas ; Lucas
Dans Star Wars, comment s'appelle le petit maître Jedi vert ? | Yoda
Dans Star Wars, comment s'appelle le vaisseau de Han Solo ? | Faucon Millenium ; Faucon Millénium
Dans Harry Potter, comment s'appelle l'école de sorcellerie ? | Poudlard ; Hogwarts
Quel acteur joue Harry Potter au cinéma ? | Daniel Radcliffe ; Radcliffe
Dans Harry Potter, comment s'appelle le directeur de Poudlard dans les premiers films ? | Albus Dumbledore ; Dumbledore
Dans Le Seigneur des anneaux, comment s'appelle le hobbit qui porte l'Anneau ? | Frodon ; Frodon Sacquet ; Frodo ; Frodo Baggins
Qui a réalisé la trilogie du Seigneur des anneaux ? | Peter Jackson ; Jackson
Dans Le Seigneur des anneaux, comment s'appelle le magicien gris ? | Gandalf
Dans Le Seigneur des anneaux, comment s'appelle la créature obsédée par l'Anneau ? | Gollum ; Sméagol ; Smeagol
Qui a réalisé Jurassic Park ? | Steven Spielberg ; Spielberg
Quel animal terrorise la plage dans Les Dents de la mer ? | requin ; grand requin blanc ; le requin
Quel acteur joue Forrest Gump ? | Tom Hanks ; Hanks
Qui a réalisé Inception ? | Christopher Nolan ; Nolan
Dans Interstellar, quel acteur joue Cooper ? | Matthew McConaughey ; McConaughey ; Matthew
Quel acteur joue Maximus dans Gladiator ? | Russell Crowe ; Crowe
Quel célèbre amphithéâtre de Rome apparaît dans Gladiator ? | Colisée ; Colosseum ; le Colisée
Qui a réalisé Pulp Fiction ? | Quentin Tarantino ; Tarantino
Quel acteur joue Vincent Vega dans Pulp Fiction ? | John Travolta ; Travolta
Quel acteur joue Driss dans Intouchables ? | Omar Sy ; Omar
Quel acteur joue Philippe dans Intouchables ? | François Cluzet ; Cluzet
Quel handicap a Philippe dans Intouchables ? | tétraplégie ; tétraplégique ; paralysé
Quel acteur joue François Pignon dans Le Dîner de cons ? | Jacques Villeret ; Villeret
Quel acteur joue avec Bourvil dans La Grande Vadrouille ? | Louis de Funès ; De Funès ; Funès
Dans quelle région se déroule Bienvenue chez les Ch'tis ? | Nord-Pas-de-Calais ; Nord ; Hauts-de-France ; Nord Pas de Calais
Qui a réalisé Bienvenue chez les Ch'tis ? | Dany Boon ; Boon
Quelle marque de voiture est le taxi du film Taxi ? | Peugeot ; Peugeot 406
Quel acteur joue Godefroy de Montmirail dans Les Visiteurs ? | Jean Reno ; Reno
Quel acteur joue Jacquouille dans Les Visiteurs ? | Christian Clavier ; Clavier
Quel acteur joue Obélix dans les films avec Christian Clavier ? | Gérard Depardieu ; Depardieu
Quelle actrice joue Amélie Poulain ? | Audrey Tautou ; Tautou
Qui a réalisé Le Fabuleux Destin d'Amélie Poulain ? | Jean-Pierre Jeunet ; Jeunet
Qui a réalisé Léon (1994) ? | Luc Besson ; Besson
Quel acteur joue Korben Dallas dans Le Cinquième Élément ? | Bruce Willis ; Willis
Dans Retour vers le futur, quelle voiture sert de machine à voyager dans le temps ? | DeLorean ; De Lorean
Dans Retour vers le futur, comment s'appelle le héros ? | Marty McFly ; Marty ; McFly
Dans Retour vers le futur, comment s'appelle le scientifique excentrique ? | Doc Brown ; Emmett Brown ; Doc ; Docteur Emmett Brown
Qui a réalisé E.T. l'extra-terrestre ? | Steven Spielberg ; Spielberg
Quel acteur joue Indiana Jones ? | Harrison Ford ; Ford
Quel animal fait terriblement peur à Indiana Jones ? | serpents ; serpent ; les serpents
Quelle actrice joue Ripley dans Alien ? | Sigourney Weaver ; Weaver
Quel sport pratique Rocky Balboa ? | boxe ; la boxe
Quel acteur joue Rocky ? | Sylvester Stallone ; Stallone
Dans Le Parrain, comment s'appelle le chef de la famille mafieuse ? | Vito Corleone ; Corleone ; Don Corleone
Qui a réalisé Le Parrain ? | Francis Ford Coppola ; Coppola
Qui a réalisé Shining ? | Stanley Kubrick ; Kubrick
Qui a réalisé Psychose ? | Alfred Hitchcock ; Hitchcock
Quel acteur joue le Joker dans The Dark Knight ? | Heath Ledger ; Ledger
Quel est le vrai nom de Spider-Man ? | Peter Parker ; Parker ; Peter
Quel acteur joue Iron Man dans les films Marvel ? | Robert Downey Jr. ; Robert Downey ; Downey
Comment s'appelle le méchant d'Avengers : Infinity War ? | Thanos
Combien y a-t-il de Pierres d'Infinité dans l'univers Marvel ? | 6 ; six
Comment s'appelle le pays fictif de Black Panther ? | Wakanda
Quel acteur joue Jack Sparrow ? | Johnny Depp ; Depp
Comment s'appelle le navire de Jack Sparrow ? | Black Pearl ; La Perle noire ; Perle noire
Quel acteur joue Ethan Hunt dans Mission: Impossible ? | Tom Cruise ; Cruise
Quel numéro porte l'agent James Bond ? | 007 ; double zéro sept
Quelle marque de voiture est associée à James Bond ? | Aston Martin
Quel acteur joue Andy Dufresne dans Les Évadés ? | Tim Robbins ; Robbins
Qui a réalisé Fight Club ? | David Fincher ; Fincher
Dans Le Silence des agneaux, comment s'appelle le psychiatre cannibale ? | Hannibal Lecter ; Hannibal ; Lecter
Quelle actrice joue Barbie dans le film de 2023 ? | Margot Robbie ; Robbie
Dans Dune, comment s'appelle la planète désertique ? | Arrakis ; Dune
Dans quelle ville de Californie se déroule La La Land ? | Los Angeles
De quel pays vient le film Parasite, récompensé aux Oscars ? | Corée du Sud ; Corée
Quel acteur joue l'agent J dans Men in Black ? | Will Smith ; Smith
Quel acteur joue le Terminator (T-800) ? | Arnold Schwarzenegger ; Schwarzenegger
Quel sport est au cœur du film Le Grand Bleu ? | apnée ; plongée en apnée ; plongée
`;

const DESSINS = `
Dans Le Roi Lion, comment s'appelle le lionceau héros ? | Simba
Dans Le Roi Lion, comment s'appelle l'oncle méchant ? | Scar
Dans Le Roi Lion, quel animal est Timon ? | suricate
Dans Le Roi Lion, quel animal est Pumbaa ? | phacochère
Dans Le Roi Lion, comment s'appelle le singe sage ? | Rafiki
Dans La Reine des neiges, comment s'appelle la reine aux pouvoirs de glace ? | Elsa
Dans La Reine des neiges, comment s'appelle sa petite sœur ? | Anna
Dans La Reine des neiges, comment s'appelle le bonhomme de neige ? | Olaf
Dans Toy Story, comment s'appelle le cow-boy ? | Woody
Dans Toy Story, comment s'appelle le ranger de l'espace (version française) ? | Buzz l'Éclair ; Buzz ; Buzz Lightyear
Dans Toy Story, comment s'appelle le garçon propriétaire des jouets ? | Andy
Dans Le Monde de Nemo, comment s'appelle le père de Nemo ? | Marin ; Marlin
Dans Le Monde de Nemo, comment s'appelle le poisson chirurgien amnésique (version française) ? | Doris ; Dory
Dans Cars, comment s'appelle la voiture de course rouge ? | Flash McQueen ; Lightning McQueen ; McQueen
Dans Cars, comment s'appelle la dépanneuse rouillée (version française) ? | Martin ; Mater
Dans Ratatouille, quel animal est Rémy ? | rat
Dans Là-haut, avec quoi la maison s'envole-t-elle ? | ballons ; des ballons
Dans Monstres & Cie, comment s'appelle le gros monstre bleu (version française) ? | Sulli ; Sulley ; Sullivan ; James P. Sullivan
Dans Monstres & Cie, comment s'appelle le petit monstre vert à un seul œil ? | Bob Razowski ; Bob ; Mike Wazowski ; Mike
Dans Vice-Versa, comment s'appelle l'émotion jaune ? | Joie
Dans Vice-Versa, comment s'appelle l'émotion bleue ? | Tristesse
Dans quel pays se déroule Coco ? | Mexique
Dans Shrek, de quelle couleur est l'ogre ? | vert ; verte
Dans Shrek, comment s'appelle le compagnon de Shrek (en version française) ? | Âne ; L'Âne ; Donkey
Dans Shrek, comment s'appelle la princesse ? | Fiona ; Princesse Fiona
Dans Aladdin, comment s'appelle le singe d'Aladdin ? | Abu
Dans Aladdin, comment s'appelle la princesse ? | Jasmine
Dans Blanche-Neige, combien y a-t-il de nains ? | 7 ; sept
Dans Blanche-Neige, quel nain est toujours de mauvaise humeur ? | Grincheux
Dans Blanche-Neige, quel nain est toujours en train de dormir ? | Dormeur
Que perd Cendrillon en quittant le bal ? | pantoufle de verre ; sa pantoufle de verre ; pantoufle ; chaussure ; soulier
Dans La Petite Sirène, comment s'appelle la sirène ? | Ariel
Dans La Petite Sirène, comment s'appelle le crabe (en version française) ? | Sébastien
Dans Le Livre de la jungle, comment s'appelle l'enfant élevé par les loups ? | Mowgli
Dans Le Livre de la jungle, comment s'appelle l'ours joyeux ? | Baloo
Dans Le Livre de la jungle, quel animal est Bagheera ? | panthère ; panthère noire
Dans Le Livre de la jungle, comment s'appelle le serpent hypnotiseur ? | Kaa
Dans Pinocchio, que fait grandir le mensonge ? | nez ; son nez
Dans Pinocchio, comment s'appelle le menuisier qui a fabriqué la marionnette ? | Geppetto ; Gepetto
Dans Bambi, quel animal est Bambi ? | faon ; cerf ; jeune cerf ; chevreuil
Quelle particularité physique a Dumbo ? | grandes oreilles ; oreilles
Comment s'appelle la petite amie de Mickey ? | Minnie
Comment s'appelle la petite amie de Donald ? | Daisy
Quel est le prénom de l'un des trois neveux de Donald (version française) ? | Riri ; Fifi ; Loulou
Quel animal est Dingo ? | chien
Dans Les Simpson, comment s'appelle le père ? | Homer ; Homer Simpson
Dans Les Simpson, comment s'appelle la ville où ils habitent ? | Springfield
Dans Les Simpson, quelle marque de bière boit Homer ? | Duff
Dans Les Simpson, comment s'appelle le fils qui fait des bêtises ? | Bart
Dans Les Simpson, comment s'appelle le bébé de la famille ? | Maggie
Dans Bob l'éponge, comment s'appelle la ville sous-marine (version française) ? | Fond de Bikini ; Bikini Bottom
Dans Bob l'éponge, comment s'appelle son meilleur ami, une étoile de mer ? | Patrick ; Patrick Étoile
Dans Bob l'éponge, comment s'appelle le voisin poulpe (version française) ? | Carlo ; Carlo Tentacule ; Squidward
Dans Tom et Jerry, quel animal est Jerry ? | souris
Quel animal est Bugs Bunny ? | lapin
Dans les Looney Tunes, comment s'appelle l'oiseau qui court très vite ? | Bip Bip ; Beep Beep ; Road Runner
Dans les Looney Tunes, comment s'appelle le prédateur qui poursuit Bip Bip ? | Vil Coyote ; Coyote
Dans Titi et Grosminet, quel animal est Titi ? | canari ; oiseau
Dans Scooby-Doo, quelle race de chien est Scooby ? | danois ; grand danois ; dogue allemand
Dans Scooby-Doo, comment s'appelle le meilleur ami de Scooby (version française) ? | Sammy ; Shaggy ; Sammy Rogers
De quelle couleur sont les Schtroumpfs ? | bleu ; bleus
Dans Les Schtroumpfs, comment s'appelle le sorcier ennemi ? | Gargamel
Dans Les Schtroumpfs, comment s'appelle le chat de Gargamel ? | Azraël ; Azrael
Dans Tintin, comment s'appelle le chien de Tintin ? | Milou
Dans Tintin, comment s'appelle le capitaine ami de Tintin ? | Haddock ; Capitaine Haddock
Qui est le créateur de Tintin ? | Hergé ; Herge
Dans Astérix, comment s'appelle le gros ami livreur de menhirs ? | Obélix
Dans Astérix, comment s'appelle le druide du village ? | Panoramix
Dans Astérix, comment s'appelle le petit chien d'Obélix ? | Idéfix ; Idefix
Dans Lucky Luke, comment s'appelle le cheval ? | Jolly Jumper
Dans Lucky Luke, comment s'appelle le chien pas très malin ? | Rantanplan
Dans Les Minions, comment s'appelle le méchant maître des Minions dans Moi, moche et méchant ? | Gru
Dans Kung Fu Panda, comment s'appelle le panda ? | Po
Dans Madagascar, quel animal est Alex ? | lion
Dans L'Âge de glace, comment s'appelle l'écureuil qui court après son gland ? | Scrat
Dans L'Âge de glace, quel animal est Manny ? | mammouth
Dans La Pat' Patrouille, comment s'appelle le garçon qui dirige l'équipe ? | Ryder
Dans Peppa Pig, quel animal est Peppa ? | cochon ; cochonne ; porc
Dans Dora l'exploratrice, comment s'appelle son singe ? | Babouche
Dans Rick et Morty, comment s'appelle le grand-père scientifique ? | Rick ; Rick Sanchez
Dans South Park, dans quel État américain se déroule l'histoire ? | Colorado
Dans Les Griffin, comment s'appelle le chien qui parle ? | Brian
Dans Vaiana, comment s'appelle le demi-dieu tatoué ? | Maui
Dans Mulan, comment s'appelle le petit dragon ? | Mushu
Dans Pocahontas, comment s'appelle le raton laveur ? | Meeko
Dans Hercule (Disney), de quel dieu Hercule est-il le fils ? | Zeus
Dans Raiponce, comment s'appelle le caméléon de Raiponce ? | Pascal
Dans Tarzan, quelle famille d'animaux élève Tarzan ? | gorilles ; les gorilles ; singes
Quel aliment adore Winnie l'ourson ? | miel ; le miel
Dans Winnie l'ourson, comment s'appelle son ami le tigre ? | Tigrou
Dans Winnie l'ourson, comment s'appelle l'âne triste ? | Bourriquet
Dans Alice au pays des merveilles, quel animal Alice suit-elle au début ? | lapin blanc ; lapin
Dans Peter Pan, comment s'appelle la petite fée ? | Clochette ; La fée Clochette
Dans Peter Pan, comment s'appelle le capitaine pirate ennemi ? | Capitaine Crochet ; Crochet
Quel nombre figure dans le titre du dessin animé de Disney avec Pongo et Perdita ? | 101 ; cent un
Dans Lilo et Stitch, sur quelle île vit Lilo ? | Hawaï ; Hawaii ; Kauai
`;

module.exports = { ANIME, SERIES, FILMS, DESSINS };
