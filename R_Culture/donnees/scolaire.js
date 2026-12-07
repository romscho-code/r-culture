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
Quel est le féminin de « lion » ? | lionne
Quel est le féminin de « duc » ? | duchesse
Quel est le féminin de « loup » ? | louve
Quel est le féminin de « neveu » ? | nièce
Quel est le féminin de « copain » ? | copine
Quel est le féminin de « berger » ? | bergère
Quel est le féminin de « roi » ? | reine
Quel est le masculin de « jument » ? | cheval
Quel est le masculin de « brebis » ? | bélier
Quel est le masculin de « truie » ? | porc ; cochon
Quel est le pluriel de « chou » ? | choux
Quel est le pluriel de « genou » ? | genoux
Quel est le pluriel de « hibou » ? | hiboux
Quel est le pluriel de « landau » ? | landaus
Quel est le pluriel de « ciel » ? | cieux
Quel est le pluriel de « monsieur » ? | messieurs
Quel est le contraire de « ancien » ? | nouveau ; récent ; moderne
Quel est le contraire de « fréquent » ? | rare
Quel est le synonyme de « rapide » ? | vite ; véloce ; prompt
Quel est le synonyme de « énorme » ? | gigantesque ; immense ; géant ; colossal
Quel est le synonyme de « maison » ? | habitation ; demeure ; logement ; domicile
Quel mot désigne un mot de sens contraire ? | antonyme
Quel mot désigne un mot de sens proche ? | synonyme
Comment appelle-t-on des mots qui se prononcent pareil mais s'écrivent différemment ? | homophones ; homophone
Quel temps est « il mangeait » ? | imparfait ; l'imparfait
Quel temps est « il mangera » ? | futur ; futur simple ; le futur
Quel temps est « il a mangé » ? | passé composé ; le passé composé
Conjugue « aller » à la 1re personne du pluriel du présent. | nous allons ; allons
Conjugue « être » à la 2e personne du singulier du présent. | tu es ; es
Conjugue « avoir » à la 3e personne du pluriel du présent. | ils ont ; elles ont ; ont
Combien de lettres compte l'alphabet français ? | 26 ; vingt-six
Quel accent y a-t-il sur le « e » de « été » ? | accent aigu ; aigu
Comment s'appelle le signe sous le « c » de « garçon » ? | cédille ; la cédille
Qui a écrit « Les Fables » célèbres avec « Le Corbeau et le Renard » ? | Jean de La Fontaine ; La Fontaine
Qui a écrit « Notre-Dame de Paris » ? | Victor Hugo ; Hugo
Qui a écrit « Les Trois Mousquetaires » ? | Alexandre Dumas ; Dumas
Comment appelle-t-on un poème de 14 vers ? | sonnet ; un sonnet
Comment appelle-t-on la vie d'une personne écrite par elle-même ? | autobiographie ; une autobiographie
Combien de syllabes compte un alexandrin ? | 12 ; douze
Quel est le nom du verbe « être » à l'infinitif ? | être
Quel mot est un déterminant : « le », « vite » ou « courir » ? | le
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
Quel roi de France est surnommé « le Roi-Soleil » ? | Louis XIV ; Louis 14
Dans quel château Louis XIV installe-t-il la cour ? | Versailles ; château de Versailles
Qui est le chef des Gaulois vaincu à Alésia ? | Vercingétorix
Quel général romain conquiert la Gaule ? | Jules César ; César
Quel roi des Francs est baptisé à Reims vers 496 ? | Clovis
Qui est couronné empereur en l'an 800 ? | Charlemagne
Quelle jeune fille menée par des voix libère Orléans en 1429 ? | Jeanne d'Arc
En quelle année Christophe Colomb atteint-il l'Amérique ? | 1492
Quel roi français est vainqueur à Marignan en 1515 ? | François Ier ; François 1er ; François 1
Comment s'appelle la peste qui ravage l'Europe au XIVe siècle ? | peste noire ; la peste noire ; Peste noire
Comment appelle-t-on la guerre entre la France et l'Angleterre de 1337 à 1453 ? | guerre de Cent Ans ; Cent Ans ; guerre de 100 ans
En quelle année Napoléon se fait-il sacrer empereur ? | 1804
Quel monument parisien est inauguré pour l'Exposition universelle de 1889 ? | tour Eiffel ; la tour Eiffel ; Tour Eiffel
Qui a construit la tour Eiffel ? | Gustave Eiffel ; Eiffel
Quel mur est tombé en 1989 ? | mur de Berlin ; le mur de Berlin ; Mur de Berlin
En quelle année l'homme marche-t-il sur la Lune pour la première fois ? | 1969
Dans quelle ville se déroulent les premiers Jeux olympiques antiques ? | Olympie
En quelle année ont lieu les premiers Jeux olympiques modernes à Athènes ? | 1896
Qui a fondé les Jeux olympiques modernes ? | Pierre de Coubertin ; Coubertin
Quelle ville est détruite par le Vésuve en 79 ? | Pompéi ; Pompei
Quelle est la langue parlée dans la Rome antique ? | latin ; le latin
Quel empereur romain fait incendier Rome selon la légende ? | Néron ; Neron
Quel explorateur français fonde Québec en 1608 ? | Samuel de Champlain ; Champlain
Quel navigateur portugais contourne l'Afrique et atteint l'Inde en 1498 ? | Vasco de Gama ; Vasco da Gama
Quel navigateur fait le premier tour du monde, expédition commencée en 1519 ? | Magellan ; Fernand de Magellan
Quelle reine d'Angleterre règne de 1952 à 2022 ? | Élisabeth II ; Elisabeth II ; Elizabeth II ; Elizabeth 2
Qui est le premier président de la Ve République ? | Charles de Gaulle ; de Gaulle
Quel président français est élu en 1981 ? | François Mitterrand ; Mitterrand
Quel droit les femmes françaises obtiennent-elles en 1944 ? | droit de vote ; le droit de vote ; voter
Quel homme politique fait voter l'abolition de la peine de mort en France en 1981 ? | Robert Badinter ; Badinter
Quel roi de France est surnommé « le Bien-Aimé » ? | Louis XV ; Louis 15
Quelle déclaration est adoptée en France en août 1789 ? | Déclaration des droits de l'homme et du citoyen ; droits de l'homme ; Déclaration des droits de l'homme
Quel peuple a construit Machu Picchu ? | Incas ; les Incas
Quel peuple dirigé par Moctezuma est vaincu par Cortés ? | Aztèques ; les Aztèques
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
Quelle est la capitale de l'Espagne ? | Madrid
Quelle est la capitale de l'Italie ? | Rome
Quelle est la capitale de l'Allemagne ? | Berlin
Quelle est la capitale du Portugal ? | Lisbonne
Quelle est la capitale de la Belgique ? | Bruxelles
Quelle est la capitale de la Suisse ? | Berne
Quelle est la capitale du Canada ? | Ottawa
Quelle est la capitale de l'Australie ? | Canberra
Quelle est la capitale du Brésil ? | Brasilia
Quelle est la capitale de l'Argentine ? | Buenos Aires
Quelle est la capitale du Japon ? | Tokyo
Quelle est la capitale de la Chine ? | Pékin ; Beijing
Quelle est la capitale de l'Inde ? | New Delhi ; Delhi
Quelle est la capitale de la Russie ? | Moscou
Quelle est la capitale de l'Égypte ? | Le Caire ; Caire
Quelle est la capitale du Maroc ? | Rabat
Quelle est la capitale de la Turquie ? | Ankara
Quelle est la capitale de la Grèce ? | Athènes ; Athenes
Quelle est la capitale de la Pologne ? | Varsovie
Quelle est la capitale de la Suède ? | Stockholm
Quelle est la capitale de la Norvège ? | Oslo
Quelle est la capitale de l'Irlande ? | Dublin
Quelle est la capitale de l'Autriche ? | Vienne
Quelle est la capitale du Mexique ? | Mexico ; Mexico City
Quelle est la plus haute montagne du monde ? | Everest ; mont Everest
Quel est le plus haut sommet des Alpes ? | mont Blanc ; Mont Blanc
Quel est le plus grand pays du monde par la superficie ? | Russie ; la Russie
Quel est le pays le plus peuplé d'Europe hors Russie ? | Allemagne ; l'Allemagne
Quel continent est le plus peuplé ? | Asie ; l'Asie
Quel est le plus petit continent ? | Océanie ; l'Océanie
Quel détroit sépare la France de l'Angleterre ? | Manche ; la Manche ; Pas de Calais ; le Pas-de-Calais
Quelle île est la plus grande du monde ? | Groenland ; le Groenland
Quel fleuve traverse Vienne et Budapest ? | Danube ; le Danube
Quel fleuve traverse Toulouse ? | Garonne ; la Garonne
Quel fleuve traverse Strasbourg ? | Rhin ; le Rhin
Quelle île française de la Méditerranée est surnommée « l'île de Beauté » ? | Corse ; la Corse
Quel est le chef-lieu de la Bretagne ? | Rennes
Quelle ville est la préfecture du département du Nord ? | Lille
Quelle ville est la préfecture des Bouches-du-Rhône ? | Marseille
Quelle ville est la plus grande de Normandie par sa population ? | Le Havre ; Havre
Dans quel pays se trouve la ville de Barcelone ? | Espagne ; l'Espagne
Dans quel pays se trouve Venise ? | Italie ; l'Italie
Dans quel pays se trouve le Machu Picchu ? | Pérou ; le Pérou
Dans quel pays se trouve la ville de Marrakech ? | Maroc ; le Maroc
Dans quel pays se trouve le Kilimandjaro ? | Tanzanie ; la Tanzanie
Combien y a-t-il de régions en France métropolitaine ? | 13 ; treize
Combien y a-t-il de continents (modèle courant) ? | 7 ; sept ; 6 ; six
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
Qui a peint « La Nuit étoilée » ? | Vincent van Gogh ; Van Gogh
Qui a peint « Guernica » ? | Pablo Picasso ; Picasso
Qui a peint « Les Nymphéas » ? | Claude Monet ; Monet
Qui a sculpté « Le Penseur » ? | Auguste Rodin ; Rodin
Qui a composé « Les Quatre Saisons » ? | Antonio Vivaldi ; Vivaldi
Qui a composé « La Flûte enchantée » ? | Mozart ; Wolfgang Amadeus Mozart
Qui a composé la « Symphonie n° 9 » avec l'« Ode à la joie » ? | Beethoven ; Ludwig van Beethoven
Qui a composé « Le Boléro » ? | Maurice Ravel ; Ravel
Combien de touches compte un piano standard ? | 88 ; quatre-vingt-huit
Combien de joueurs y a-t-il dans une équipe de football sur le terrain ? | 11 ; onze
Combien de joueurs y a-t-il dans une équipe de basket sur le terrain ? | 5 ; cinq
Dans quel sport utilise-t-on un volant ? | badminton ; le badminton
Dans quel sport gagne-t-on un « grand chelem » à Roland-Garros ? | tennis ; le tennis
Quel pays a inventé le jeu d'échecs, selon la tradition ? | Inde ; l'Inde
Quel pays a remporté la Coupe du monde de football 1998 ? | France ; la France
Quelle est la durée d'un match de football (sans prolongation), en minutes ? | 90 ; quatre-vingt-dix
Quel est le symbole chimique de l'or ? | Au
Quel est le symbole chimique de l'eau ? | H2O
Quelle planète est la plus proche du Soleil ? | Mercure
Quelle est la plus grande planète du système solaire ? | Jupiter
Quelle planète est surnommée la planète rouge ? | Mars
Quelle planète possède de grands anneaux visibles ? | Saturne
Combien de planètes compte le système solaire ? | 8 ; huit
Comment s'appelle notre galaxie ? | Voie lactée ; la Voie lactée ; Voie Lactée
Quel est l'organe qui pompe le sang dans le corps ? | cœur ; coeur ; le cœur
Combien d'os compte le corps humain adulte environ ? | 206
Quel gaz respirons-nous pour vivre ? | oxygène ; l'oxygène
Quel gaz les plantes absorbent-elles pour la photosynthèse ? | dioxyde de carbone ; CO2 ; gaz carbonique
Quel animal est le plus grand mammifère terrestre ? | éléphant ; l'éléphant d'Afrique ; éléphant d'Afrique
Quel est le plus grand animal du monde ? | baleine bleue ; la baleine bleue
Quel est l'animal terrestre le plus rapide ? | guépard ; le guépard
Combien de pattes a une araignée ? | 8 ; huit
Combien de couleurs compte l'arc-en-ciel ? | 7 ; sept
Quelle est la température d'ébullition de l'eau, en °C, à pression normale ? | 100 ; cent
Quel inventeur est associé à l'ampoule électrique ? | Thomas Edison ; Edison
Qui a découvert la radioactivité avec Pierre Curie ? | Marie Curie ; Curie
Qui a formulé la théorie de la relativité ? | Albert Einstein ; Einstein
Qui a découvert la gravité en regardant tomber une pomme, selon la légende ? | Isaac Newton ; Newton
Quel savant a mis au point le vaccin contre la rage ? | Louis Pasteur ; Pasteur
Quelle langue est la plus parlée au monde en nombre de locuteurs natifs ? | mandarin ; chinois ; le mandarin
Dans quelle ville se trouve le musée du Louvre ? | Paris
Dans quel pays se trouve le Colisée ? | Italie ; l'Italie ; Rome
Combien de jours compte une année bissextile ? | 366
Combien de mois ont 31 jours ? | 7 ; sept
Quelle couleur obtient-on en mélangeant bleu et jaune ? | vert ; le vert
Quelle couleur obtient-on en mélangeant rouge et blanc ? | rose ; le rose
Quel instrument à cordes possède un archet et est le plus petit de sa famille ? | violon ; le violon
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
Combien font 7 × 8 ? | 56
Combien font 9 × 9 ? | 81
Combien font 12 × 12 ? | 144
Combien font 15 × 6 ? | 90
Combien font 13 × 7 ? | 91
Combien font 11 × 11 ? | 121
Combien font 25 × 4 ? | 100
Combien font 72 ÷ 8 ? | 9 ; neuf
Combien font 144 ÷ 12 ? | 12 ; douze
Combien font 100 − 37 ? | 63
Combien font 250 + 175 ? | 425
Combien font 1000 − 1 ? | 999
Quelle est la moitié de 86 ? | 43
Quel est le double de 47 ? | 94
Quel est le triple de 33 ? | 99
Quel est le quart de 200 ? | 50
Quel est le carré de 9 ? | 81
Quel est le carré de 12 ? | 144
Quel est le carré de 15 ? | 225
Quelle est la racine carrée de 64 ? | 8 ; huit
Quelle est la racine carrée de 144 ? | 12 ; douze
Quelle est la racine carrée de 169 ? | 13 ; treize
Quel est le cube de 3 ? | 27
Quel est le cube de 4 ? | 64
Combien font 2 puissance 10 ? | 1024
Combien font 2 puissance 5 ? | 32
Combien font 10 % de 350 ? | 35
Combien font 25 % de 80 ? | 20
Combien font 50 % de 90 ? | 45
Combien font 20 % de 150 ? | 30
Combien font 3/4 de 40 ? | 30
Combien font 1/3 de 90 ? | 30
Quelle est la valeur de 0,5 en fraction simple ? | 1/2 ; un demi
Quelle est la valeur de 0,25 en fraction simple ? | 1/4 ; un quart
Quel est le périmètre d'un carré de côté 6 cm ? | 24 ; 24 cm
Quelle est l'aire d'un carré de côté 7 cm ? | 49 ; 49 cm²
Quelle est l'aire d'un rectangle de 8 cm sur 5 cm ? | 40 ; 40 cm²
Quelle est l'aire d'un triangle de base 10 cm et de hauteur 6 cm ? | 30 ; 30 cm²
Combien de degrés mesure un angle plat ? | 180
Combien de côtés a un heptagone ? | 7 ; sept
Combien de côtés a un décagone ? | 10 ; dix
Comment s'appelle un triangle avec trois côtés égaux ? | équilatéral ; triangle équilatéral
Comment s'appelle un triangle avec deux côtés égaux ? | isocèle ; triangle isocèle
Quel est le nom du plus grand nombre premier pair ? | 2 ; deux
Quel est le plus petit nombre premier ? | 2 ; deux
Combien y a-t-il de nombres premiers entre 1 et 10 ? | 4 ; quatre
Quel est le plus petit multiple commun de 4 et 6 ? | 12 ; douze
Quel est le plus grand diviseur commun de 12 et 18 ? | 6 ; six
Combien de minutes y a-t-il dans une journée ? | 1440
Combien de mètres y a-t-il dans 2,5 km ? | 2500
Combien de centilitres y a-t-il dans 1 litre ? | 100 ; cent
Combien de grammes y a-t-il dans 3 kg ? | 3000
Combien de cm² y a-t-il dans 1 m² ? | 10000 ; 10 000
Quelle est la valeur de pi arrondie à deux décimales ? | 3,14 ; 3.14
Si 5 stylos coûtent 10 €, combien coûtent 8 stylos ? | 16 ; 16 €
Un train roule à 90 km/h : quelle distance parcourt-il en 2 h ? | 180 ; 180 km
Un train roule à 60 km/h : quelle distance parcourt-il en 30 minutes ? | 30 ; 30 km
Combien font 0,1 × 0,1 ? | 0,01 ; 0.01
Combien font 3 + 4 × 5 ? | 23
Combien font (3 + 4) × 5 ? | 35
Combien font 100 ÷ 8 ? | 12,5 ; 12.5
Quel est le résultat de −5 + 12 ? | 7 ; sept
Quel est le résultat de −3 × −4 ? | 12 ; douze
`;

module.exports = { FRANCAIS, HISTOIRE, GEOGRAPHIE, CULTURE, MATHS };
