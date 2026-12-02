// Matières scolaires : français, histoire, géographie, culture générale, maths (questions écrites à la main).
// Format : Question | réponse ; autre réponse acceptée ; … | (facultatif) fausses réponses connues
// Les réponses qui sont des nombres doivent être exactes (pas de tolérance de faute de frappe sur un chiffre).

const FRANCAIS = `
Quel est le féminin de « tigre » ? | tigresse
Quel est le féminin de « acteur » ? | actrice
Quel est le féminin de « chanteur » ? | chanteuse
Quel est le féminin de « empereur » ? | impératrice
Quel est le féminin de « héros » ? | héroïne
Quel est le masculin de « chatte » ? | chat
Quel est le masculin de « reine » ? | roi
Quel est le pluriel de « cheval » ? | chevaux
Quel est le pluriel de « bijou » ? | bijoux
Quel est le pluriel de « œil » ? | yeux
Quel est le pluriel de « travail » ? | travaux
Quel est le pluriel de « journal » ? | journaux
Quel est le pluriel de « pneu » ? | pneus
Quel est le pluriel de « festival » ? | festivals
Conjugue « aller » au présent : nous… | nous allons ; allons
Conjugue « avoir » au présent : ils… | ils ont ; ont
Conjugue « être » au présent : vous… | vous êtes ; êtes
Conjugue « faire » au présent : vous… | vous faites ; faites
Conjugue « dire » au présent : vous… | vous dites ; dites
Conjugue « prendre » au présent : nous… | nous prenons ; prenons
Conjugue « pouvoir » au présent : je… | je peux ; peux ; je puis
Conjugue « vouloir » au présent : je… | je veux ; veux
Conjugue « venir » au futur simple : je… | je viendrai ; viendrai
Conjugue « voir » au futur simple : je… | je verrai ; verrai
Conjugue « avoir » au futur simple : j'… | j'aurai ; aurai
Conjugue « être » au futur simple : je… | je serai ; serai
Conjugue « aller » au futur simple : j'… | j'irai ; irai
Conjugue « avoir » à l'imparfait : il… | il avait ; avait
Conjugue « être » au subjonctif présent : que nous… | que nous soyons ; soyons
Conjugue « avoir » au subjonctif présent : que j'… | que j'aie ; aie
Quel est le participe passé du verbe « prendre » ? | pris
Quel est le participe passé du verbe « mettre » ? | mis
Quel est le participe passé du verbe « naître » ? | né
Quel est le participe passé du verbe « écrire » ? | écrit
Quel est le participe passé du verbe « ouvrir » ? | ouvert
Quel est le participe passé du verbe « résoudre » ? | résolu
Quel est l'impératif de « être » à la 2e personne du singulier ? | sois
À quel temps est conjugué le verbe dans « Il mangea » ? | passé simple
Quelle est la nature du mot « rapidement » ? | adverbe
Quelle est la nature du mot « sous » ? | préposition
Quelle est la nature du mot « mais » ? | conjonction de coordination ; conjonction
Combien y a-t-il de conjonctions de coordination (mais, ou, et, donc, or, ni, car) ? | 7 ; sept
Combien y a-t-il de groupes de verbes en français ? | 3 ; trois
Quel auxiliaire utilise-t-on avec le verbe « aller » aux temps composés ? | être
Quel auxiliaire utilise-t-on avec le verbe « marcher » aux temps composés ? | avoir
Comment appelle-t-on un mot de sens contraire ? | antonyme ; contraire
Comment appelle-t-on un mot de sens proche ? | synonyme
Comment appelle-t-on des mots qui se prononcent pareil mais s'écrivent différemment (pain / pin) ? | homophones ; homophone
Quel est le contraire de « victoire » ? | défaite
Quel est le contraire de « courageux » ? | lâche ; peureux ; poltron
Quel est le contraire de « généreux » ? | avare ; radin ; égoïste
Comment appelle-t-on la figure de style « Il est fort comme un lion » ? | comparaison
Comment appelle-t-on la figure de style « Cette voiture est une bombe » ? | métaphore
Comment appelle-t-on la figure de style « Un silence assourdissant » ? | oxymore
Comment appelle-t-on la figure de style « Je meurs de faim » ? | hyperbole
Comment appelle-t-on la figure de style qui dit moins pour suggérer plus (« Ce n'est pas mauvais ») ? | litote
Comment s'appelle le signe de ponctuation « ; » ? | point-virgule ; point virgule
Comment s'appelle le signe de ponctuation « : » ? | deux-points ; deux points
Combien y a-t-il de lettres dans l'alphabet français ? | 26 ; vingt-six
Combien y a-t-il de voyelles dans l'alphabet français (a, e, i, o, u, y) ? | 6 ; six
Comment s'appelle le signe sous le « ç » ? | cédille
Comment s'appelle l'accent sur le « ê » ? | accent circonflexe ; circonflexe
Comment s'appelle le signe sur le « ë » ? | tréma
Comment appelle-t-on un vers de douze syllabes ? | alexandrin
Comment appelle-t-on un poème de quatorze vers ? | sonnet
Comment appelle-t-on la vie d'une personne racontée par elle-même ? | autobiographie
Comment appelle-t-on la vie d'une personne racontée par quelqu'un d'autre ? | biographie
Quel mouvement littéraire du XIXe siècle est associé à Victor Hugo ? | romantisme ; le romantisme
Qui a écrit « Les Misérables » ? | Victor Hugo ; Hugo
Qui a écrit « Le Petit Prince » ? | Antoine de Saint-Exupéry ; Saint-Exupéry
Qui a écrit « L'Étranger » ? | Albert Camus ; Camus
Qui a écrit « Le Rouge et le Noir » ? | Stendhal
Qui a écrit « Madame Bovary » ? | Gustave Flaubert ; Flaubert
Qui a écrit « Les Fables » (La Cigale et la Fourmi) ? | Jean de La Fontaine ; La Fontaine
Qui a écrit « Le Malade imaginaire » ? | Molière
Qui a écrit « Germinal » ? | Émile Zola ; Zola
Qui a écrit « Les Fleurs du mal » ? | Charles Baudelaire ; Baudelaire
Qui a écrit « Le Comte de Monte-Cristo » ? | Alexandre Dumas ; Dumas
Qui a écrit « Vingt mille lieues sous les mers » ? | Jules Verne ; Verne
Qui a écrit « Le Cid » ? | Pierre Corneille ; Corneille
Qui a écrit « Phèdre » ? | Jean Racine ; Racine
Qui a écrit « Candide » ? | Voltaire
Qui a écrit « Cyrano de Bergerac » ? | Edmond Rostand ; Rostand
Qui a écrit « Le Père Goriot » ? | Honoré de Balzac ; Balzac
Complète le proverbe : « Petit à petit, l'oiseau fait son… » | nid
Complète le proverbe : « Qui sème le vent récolte la… » | tempête
Complète le proverbe : « L'habit ne fait pas le… » | moine
Complète le proverbe : « Pierre qui roule n'amasse pas… » | mousse
Complète le proverbe : « Il n'y a pas de fumée sans… » | feu
Complète le proverbe : « Loin des yeux, loin du… » | cœur ; coeur
Complète le proverbe : « Chat échaudé craint l'eau… » | froide
Complète le proverbe : « Rira bien qui rira le… » | dernier
Complète le proverbe : « La nuit, tous les chats sont… » | gris
Complète le proverbe : « Les petits ruisseaux font les grandes… » | rivières
Complète le proverbe : « Qui va à la chasse perd sa… » | place
Complète le proverbe : « Mieux vaut tard que… » | jamais
Complète le proverbe : « Tel père, tel… » | fils
Complète l'expression : « Avoir le cœur sur la… » | main
Complète l'expression : « Mettre les pieds dans le… » | plat
`;

const HISTOIRE = `
En quelle année la Révolution française commence-t-elle ? | 1789
Quelle est la date de la prise de la Bastille ? | 14 juillet 1789 ; 14 juillet
Quel roi de France est guillotiné en 1793 ? | Louis XVI ; Louis 16
En quelle année Christophe Colomb arrive-t-il en Amérique ? | 1492
En quelle année commence la Première Guerre mondiale ? | 1914
En quelle année se termine la Première Guerre mondiale ? | 1918
Quelle est la date de l'armistice de 1918 ? | 11 novembre 1918 ; 11 novembre
En quelle année commence la Seconde Guerre mondiale ? | 1939
En quelle année se termine la Seconde Guerre mondiale ? | 1945
En quelle année a lieu le débarquement de Normandie ? | 1944
Quelle est la date du débarquement de Normandie ? | 6 juin 1944 ; 6 juin
Quel est le nom de code du débarquement de Normandie ? | Overlord ; opération Overlord
Quel général lance l'appel du 18 juin 1940 ? | Charles de Gaulle ; de Gaulle
En quelle année tombe le mur de Berlin ? | 1989
En quelle année est construit le mur de Berlin ? | 1961
En quelle année Napoléon est-il sacré empereur ? | 1804
Quelle bataille marque la défaite finale de Napoléon en 1815 ? | Waterloo
Sur quelle île Napoléon est-il exilé après Waterloo ? | Sainte-Hélène ; Sainte Hélène
Sur quelle île Napoléon est-il exilé la première fois, en 1814 ? | Elbe ; île d'Elbe
En quelle année l'Empire romain d'Occident s'effondre-t-il ? | 476
En quelle année Charlemagne est-il couronné empereur ? | 800
En quelle année a lieu la bataille de Marignan ? | 1515
En quelle année Guillaume le Conquérant gagne-t-il la bataille d'Hastings ? | 1066
En quelle année Constantinople est-elle prise par les Ottomans ? | 1453
En quelle année Hugues Capet devient-il roi des Francs ? | 987
Dans quelle ville Clovis a-t-il été baptisé ? | Reims
Dans quelle ville Jeanne d'Arc a-t-elle été brûlée ? | Rouen
Quelle ville Jeanne d'Arc libère-t-elle en 1429 ? | Orléans
Quel roi de France est surnommé le Roi-Soleil ? | Louis XIV ; Louis 14
Quel château Louis XIV a-t-il fait agrandir pour y installer la cour ? | Versailles ; château de Versailles
Quel roi de France a signé l'édit de Nantes ? | Henri IV ; Henri 4
En quelle année a été signé l'édit de Nantes ? | 1598
Comment appelle-t-on le XVIIIe siècle, celui de Voltaire et de Rousseau ? | siècle des Lumières ; Lumières ; les Lumières
Quel philosophe a écrit « Du contrat social » ? | Jean-Jacques Rousseau ; Rousseau
Quel monument parisien a été construit pour l'Exposition universelle de 1889 ? | tour Eiffel ; la tour Eiffel
Quelle grande bataille de 1916 dure près de dix mois en France ? | Verdun
Quel traité met fin à la Première Guerre mondiale avec l'Allemagne en 1919 ? | traité de Versailles ; Versailles
Quel chef soviétique dirige l'URSS pendant la Seconde Guerre mondiale ? | Staline ; Joseph Staline
Quel Premier ministre britannique dirige son pays en 1940 ? | Winston Churchill ; Churchill
Quelle ville japonaise a subi la première bombe atomique en 1945 ? | Hiroshima
Quel résistant a dirigé le Conseil national de la Résistance ? | Jean Moulin ; Moulin
Quel est le premier président de la Ve République ? | Charles de Gaulle ; de Gaulle
En quelle année commence la Ve République ? | 1958
En quelle année a lieu le mouvement de Mai 68 ? | 1968
Quelle ministre défend la loi sur l'IVG en 1975 ? | Simone Veil ; Veil
Quel président français abolit la peine de mort en 1981 ? | François Mitterrand ; Mitterrand
En quelle année l'euro entre-t-il en circulation ? | 2002
Qui est le premier président des États-Unis ? | George Washington ; Washington
En quelle année les États-Unis déclarent-ils leur indépendance ? | 1776
Quel président américain dirige le Nord pendant la guerre de Sécession ? | Abraham Lincoln ; Lincoln
Quel pays lance le premier satellite, Spoutnik, en 1957 ? | URSS ; Union soviétique ; Russie
Qui est le premier homme à voyager dans l'espace, en 1961 ? | Youri Gagarine ; Gagarine
Qui est le premier homme à marcher sur la Lune ? | Neil Armstrong ; Armstrong
En quelle année l'homme marche-t-il pour la première fois sur la Lune ? | 1969
Qui a obtenu l'abolition de l'esclavage en France en 1848 ? | Victor Schœlcher ; Schoelcher
Quel pharaon est célèbre pour son tombeau découvert en 1922 ? | Toutânkhamon ; Toutankhamon
Quelle civilisation a construit les pyramides de Gizeh ? | égyptienne ; Égyptiens ; les Égyptiens
Quel peuple a construit la cité du Machu Picchu ? | Incas ; les Incas
Dans quelle ville les Jeux olympiques antiques avaient-ils lieu ? | Olympie
Quelle cité grecque est célèbre pour sa démocratie ? | Athènes
Quelle cité grecque est célèbre pour ses guerriers ? | Sparte
Quelle ville est détruite par l'éruption du Vésuve en 79 ? | Pompéi
Quel animal en bois permet aux Grecs d'entrer dans Troie ? | cheval ; le cheval
Qui a unifié l'Allemagne en 1871 ? | Bismarck ; Otto von Bismarck
Comment appelle-t-on la période entre l'Antiquité et la Renaissance ? | Moyen Âge ; Moyen-Âge ; Moyen Age
En quelle année le traité de Rome fonde-t-il la CEE ? | 1957
Quelle est la durée de règne d'Élisabeth II d'Angleterre, en années, environ ? | 70
`;

const GEOGRAPHIE = `
Quel est le plus long fleuve de France ? | Loire ; la Loire
Quel fleuve traverse Paris ? | Seine ; la Seine
Quel fleuve traverse Lyon avec la Saône ? | Rhône ; le Rhône
Quel fleuve traverse Bordeaux ? | Garonne ; la Garonne
Quel est le plus haut sommet de France ? | Mont Blanc ; le Mont Blanc
Quel est le plus haut sommet du monde ? | Everest ; mont Everest
Quel est le plus haut sommet d'Afrique ? | Kilimandjaro ; Kilimanjaro
Quel est le plus haut sommet d'Amérique du Sud ? | Aconcagua
Quel est le plus grand océan du monde ? | Pacifique ; océan Pacifique ; le Pacifique
Quel est le plus grand désert chaud du monde ? | Sahara ; le Sahara
Quel est le plus long fleuve d'Afrique ? | Nil ; le Nil
Quel fleuve traverse Le Caire ? | Nil ; le Nil
Quel fleuve traverse Londres ? | Tamise ; la Tamise
Quel fleuve traverse Rome ? | Tibre ; le Tibre
Quel fleuve traverse Vienne, Budapest et Belgrade ? | Danube ; le Danube
Quel est le plus long fleuve de Chine ? | Yangzi Jiang ; Yang-Tsé ; Yangtsé ; Fleuve Bleu
Quel est le plus grand pays du monde par sa superficie ? | Russie ; la Russie
Quel est le plus grand pays d'Amérique du Sud ? | Brésil ; le Brésil
Quel est le plus petit pays du monde ? | Vatican ; Cité du Vatican ; le Vatican
Quel est le plus grand pays d'Afrique par sa superficie ? | Algérie ; l'Algérie
Quel est le pays le plus peuplé du monde ? | Inde ; l'Inde
Quel est le plus grand continent ? | Asie ; l'Asie
Quelle est la plus grande île du monde ? | Groenland ; le Groenland
Quelle est la plus grande île de la Méditerranée ? | Sicile ; la Sicile
Quelle île française de Méditerranée est surnommée l'Île de Beauté ? | Corse ; la Corse
Quel est le continent le plus froid ? | Antarctique ; l'Antarctique
Quelle est la plus profonde fosse océanique ? | fosse des Mariannes ; Mariannes
Quelle chaîne de montagnes sépare la France de l'Espagne ? | Pyrénées ; les Pyrénées
Quelle chaîne de montagnes est la plus haute du monde ? | Himalaya ; l'Himalaya
Quelle chaîne de montagnes sépare l'Europe de l'Asie en Russie ? | Oural ; monts Oural ; l'Oural
Quelle mer sépare l'Europe de l'Afrique ? | Méditerranée ; mer Méditerranée ; la Méditerranée
Quel bras de mer sépare la France de l'Angleterre ? | Manche ; la Manche
Quel canal relie la Méditerranée à la mer Rouge ? | canal de Suez ; Suez
Quel canal relie l'Atlantique et le Pacifique ? | canal de Panama ; Panama
Quel est le plus grand lac d'Afrique ? | lac Victoria ; Victoria
Quel désert d'Asie s'étend entre la Mongolie et la Chine ? | Gobi ; désert de Gobi
Combien de régions compte la France métropolitaine ? | 13 ; treize
Combien de départements compte la France, outre-mer compris ? | 101
Combien d'États composent les États-Unis ? | 50 ; cinquante
Quel pays a la forme d'une botte ? | Italie ; l'Italie
Quel pays est surnommé le pays du Soleil-Levant ? | Japon ; le Japon
Quel pays est surnommé le pays des mille lacs ? | Finlande ; la Finlande
Quel pays a une feuille d'érable sur son drapeau ? | Canada ; le Canada
Quel pays d'Europe est célèbre pour son chocolat, ses montres et ses banques ? | Suisse ; la Suisse
Quelle ville est surnommée la Grosse Pomme (Big Apple) ? | New York
Quelle ville est surnommée la Ville éternelle ? | Rome
Quelle ville est surnommée la Ville Lumière ? | Paris
Quelle ville est surnommée la Cité des Doges ? | Venise
Quelle ville française est surnommée la Cité phocéenne ? | Marseille
Quelle est la ville la plus peuplée de France ? | Paris
Quel est le numéro du département du Rhône ? | 69
Quel est le numéro du département du Nord ? | 59
Quel est le numéro du département de la Gironde ? | 33
Quel est le numéro du département de la Haute-Garonne ? | 31
Quel est le numéro du département des Bouches-du-Rhône ? | 13
Quel est le numéro du département de la Loire-Atlantique ? | 44
Quel est le numéro du département des Alpes-Maritimes ? | 06 ; 6
Quel est le numéro du département du Bas-Rhin ? | 67
Quel est le numéro du département de l'Hérault ? | 34
Quel est le numéro du département du Finistère ? | 29
Quel est le numéro du département de l'Ille-et-Vilaine ? | 35
Quel est le numéro du département de la Seine-Maritime ? | 76
Quel est le numéro du département de la Martinique ? | 972
Quel est le numéro du département de la Guadeloupe ? | 971
Quel est le numéro du département de La Réunion ? | 974
Quel est le chef-lieu de la région Bretagne ? | Rennes
Quel est le chef-lieu de la région Occitanie ? | Toulouse
Quel est le chef-lieu de la région Nouvelle-Aquitaine ? | Bordeaux
Quel est le chef-lieu de la région Auvergne-Rhône-Alpes ? | Lyon
Quel est le chef-lieu de la région Provence-Alpes-Côte d'Azur ? | Marseille
Quel est le chef-lieu de la région Grand Est ? | Strasbourg
Quel est le chef-lieu de la région Hauts-de-France ? | Lille
Quel est le chef-lieu de la région Normandie ? | Rouen
Quel est le chef-lieu de la région Pays de la Loire ? | Nantes
Quel est le chef-lieu de la région Centre-Val de Loire ? | Orléans
Quel est le chef-lieu de la région Bourgogne-Franche-Comté ? | Dijon
Quel est le chef-lieu de la région Corse ? | Ajaccio
`;

const CULTURE = `
Qui a peint La Joconde ? | Léonard de Vinci ; De Vinci ; Vinci
Qui a écrit « Roméo et Juliette » ? | William Shakespeare ; Shakespeare
Quel peintre s'est coupé l'oreille ? | Vincent van Gogh ; Van Gogh
Quel instrument de musique possède 88 touches ? | piano ; le piano
Combien de cordes a une guitare classique ? | 6 ; six
Combien y a-t-il de couleurs dans l'arc-en-ciel ? | 7 ; sept
Quelle couleur obtient-on en mélangeant du bleu et du jaune ? | vert
Quelle couleur obtient-on en mélangeant du rouge et du bleu ? | violet ; mauve
Quelle est la monnaie du Japon ? | yen ; le yen
Quelle est la monnaie du Royaume-Uni ? | livre sterling ; livre
Quelle est la monnaie de la Russie ? | rouble ; le rouble
Quelle est la monnaie de l'Inde ? | roupie ; la roupie
Quelle est la monnaie commune de la zone euro ? | euro ; l'euro
Combien de pays composent l'Union européenne ? | 27
Combien y a-t-il d'os dans le corps d'un adulte ? | 206
Combien de dents a un adulte (dents de sagesse comprises) ? | 32
Quel est le plus grand organe du corps humain ? | peau ; la peau
Quel organe pompe le sang dans le corps ? | cœur ; coeur ; le cœur
Quelle statue américaine a été offerte par la France ? | Statue de la Liberté ; la Statue de la Liberté
Dans quelle ville se trouve la tour de Pise ? | Pise
Dans quelle ville se trouve le Taj Mahal ? | Agra
Dans quel pays se trouve le Machu Picchu ? | Pérou ; le Pérou
Dans quelle ville se trouve Big Ben ? | Londres
Dans quelle ville se trouve le Colisée ? | Rome
Dans quel pays est née la pizza ? | Italie ; l'Italie
Dans quel pays est né le sushi ? | Japon ; le Japon
Quel est l'ingrédient principal du guacamole ? | avocat ; l'avocat
Quel est l'ingrédient principal du houmous ? | pois chiches ; pois chiche
Quel fruit sert à faire le vin ? | raisin ; le raisin
Combien de cases comporte un échiquier ? | 64
Combien de cartes compte un jeu classique, sans les jokers ? | 52
Combien y a-t-il de signes du zodiaque ? | 12 ; douze
Combien de mois de l'année ont 31 jours ? | 7 ; sept
Combien de fuseaux horaires y a-t-il dans le monde (découpage classique) ? | 24
Quel animal est le symbole de la paix ? | colombe ; la colombe
Quelle est la langue officielle du Brésil ? | portugais ; le portugais
Quelle langue compte le plus de locuteurs natifs au monde ? | chinois ; mandarin ; le mandarin
Combien de langues nationales a la Suisse ? | 4 ; quatre
Quel dieu grec est le dieu de la mer ? | Poséidon
Qui est le roi des dieux dans la mythologie grecque ? | Zeus
Quelle déesse romaine est la déesse de l'amour ? | Vénus
Quel dieu romain est le dieu de la guerre ? | Mars
Quel dieu égyptien a une tête de chacal ? | Anubis
Quel dieu nordique manie le marteau Mjöllnir ? | Thor
Quel héros grec a accompli douze travaux ? | Hercule ; Héraclès
Quel héros grec a tué la Méduse ? | Persée
Quelle créature mythique est mi-homme mi-taureau ? | Minotaure ; le Minotaure
Quelle épée du roi Arthur est célèbre ? | Excalibur
Que signifie « WWW » dans une adresse internet ? | World Wide Web
Quel système d'exploitation est créé par Microsoft ? | Windows
Quelle entreprise a créé l'iPhone ? | Apple
Quel est le moteur de recherche le plus utilisé au monde ? | Google
Qui a fondé Facebook ? | Mark Zuckerberg ; Zuckerberg
Qui a fondé Microsoft avec Paul Allen ? | Bill Gates ; Gates
Combien de joueurs de chaque équipe jouent en même temps sur un terrain de volley-ball ? | 6 ; six
Combien de joueurs de chaque équipe jouent en même temps sur un terrain de basket ? | 5 ; cinq
Quel jour de l'année fête-t-on Noël ? | 25 décembre ; le 25 décembre
Quel jour fête-t-on l'amour (Saint-Valentin) ? | 14 février ; le 14 février
Quelle fête a lieu le 1er janvier ? | Nouvel An ; Jour de l'An ; nouvel an
Quelle fête célèbre-t-on le 14 juillet en France ? | fête nationale ; la fête nationale
Quelle est la boisson nationale écossaise distillée à partir d'orge ? | whisky ; le whisky
Quelle fleur est l'emblème de la Hollande ? | tulipe ; la tulipe
Combien de touches blanches compte une octave de piano (do à si) ? | 7 ; sept
Quel est le nom de la monnaie de la Suisse ? | franc suisse ; franc
Quelle monnaie utilise-t-on aux États-Unis ? | dollar ; le dollar
Combien de minutes dans une heure ? | 60 ; soixante
Combien de jours y a-t-il dans une année non bissextile ? | 365
Combien de secondes dans une minute ? | 60 ; soixante
Combien de jours compte le mois de février d'une année bissextile ? | 29
`;

const MATHS = `
Combien de côtés a un hexagone ? | 6 ; six
Combien de côtés a un octogone ? | 8 ; huit
Combien de côtés a un pentagone ? | 5 ; cinq
Quelle est la somme des angles d'un triangle, en degrés ? | 180
Combien mesure un angle droit, en degrés ? | 90
Combien de degrés compte un tour complet ? | 360
Quelle est la somme des angles d'un quadrilatère, en degrés ? | 360
Combien de faces a un cube ? | 6 ; six
Combien d'arêtes a un cube ? | 12 ; douze
Combien de sommets a un cube ? | 8 ; huit
Combien de sommets a une pyramide à base carrée ? | 5 ; cinq
Combien de diagonales a un carré ? | 2 ; deux
Combien d'axes de symétrie a un carré ? | 4 ; quatre
Comment s'appelle un triangle qui a trois côtés égaux ? | équilatéral ; triangle équilatéral
Comment s'appelle un triangle qui a deux côtés égaux ? | isocèle ; triangle isocèle
Comment s'appelle un triangle qui a un angle droit ? | rectangle ; triangle rectangle
Quel théorème relie les côtés d'un triangle rectangle ? | Pythagore ; théorème de Pythagore
Comment s'appelle un angle inférieur à 90 degrés ? | aigu ; angle aigu
Comment s'appelle un angle compris entre 90 et 180 degrés ? | obtus ; angle obtus
Comment s'appelle le résultat d'une addition ? | somme ; la somme
Comment s'appelle le résultat d'une multiplication ? | produit ; le produit
Comment s'appelle le résultat d'une soustraction ? | différence ; la différence
Comment s'appelle le résultat d'une division ? | quotient ; le quotient
Comment s'appelle un nombre qui n'est divisible que par 1 et par lui-même ? | nombre premier ; premier
Quel est le seul nombre premier pair ? | 2 ; deux
Comment s'appelle le segment qui relie deux points d'un cercle en passant par son centre ? | diamètre
Comment s'appelle la moitié du diamètre d'un cercle ? | rayon ; le rayon
Quelle est la valeur approchée de π avec deux décimales ? | 3,14 ; 3.14
Combien de zéros y a-t-il dans un million ? | 6 ; six
Combien de zéros y a-t-il dans un milliard ? | 9 ; neuf
Combien de mètres y a-t-il dans un kilomètre ? | 1000 ; mille
Combien de grammes y a-t-il dans un kilogramme ? | 1000 ; mille
Combien de centilitres y a-t-il dans un litre ? | 100 ; cent
Combien de secondes y a-t-il dans une heure ? | 3600
Combien de jours compte une année bissextile ? | 366
Quel nombre représente XIV en chiffres romains ? | 14 ; quatorze
Quel nombre représente XL en chiffres romains ? | 40 ; quarante
Quel nombre représente MCM en chiffres romains ? | 1900
Comment écrit-on 50 en chiffres romains ? | L
Comment écrit-on 1000 en chiffres romains ? | M
Quelle est l'aire d'un rectangle de 6 cm sur 4 cm, en cm² ? | 24
Quel est le périmètre d'un carré de 7 cm de côté, en cm ? | 28
Combien font 1/2 + 1/4 ? | 3/4 ; 0,75 ; 0.75
Combien font 0,5 × 0,5 ? | 0,25 ; 0.25
Quel est le plus petit nombre premier supérieur à 20 ? | 23
Quel est le plus petit multiple commun de 6 et 8 ? | 24
Quel est le plus grand diviseur commun de 18 et 24 ? | 6 ; six
`;

module.exports = { FRANCAIS, HISTOIRE, GEOGRAPHIE, CULTURE, MATHS };
