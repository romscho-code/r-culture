// Estimations : « Question | valeur | unité | détail ». Le joueur répond par un nombre ; plus il est proche, plus il gagne de points.
// Les valeurs sont celles généralement admises (arrondies) : l'écart toléré est large.

const TAILLES = `
Quelle est la hauteur de la tour Eiffel, antennes comprises ? | 330 | m | 330 m depuis la dernière antenne de 2022 (environ 300 m sans les antennes).
Quelle est la hauteur du mont Everest ? | 8849 | m | 8 849 m, valeur officielle mesurée en 2020.
Quelle est la hauteur du mont Blanc ? | 4806 | m | Environ 4 806 m : le point culminant des Alpes (la valeur varie un peu d'une mesure à l'autre).
Quelle est la hauteur de la statue de la Liberté, du sol au haut du flambeau (piédestal compris) ? | 93 | m | La statue seule mesure 46 m ; avec son piédestal elle monte à 93 m.
Quelle est la hauteur du Burj Khalifa à Dubaï ? | 828 | m | La plus haute tour du monde.
Quelle est la hauteur du Mont Fuji ? | 3776 | m | Le point culminant du Japon.
Quelle est la hauteur du Kilimandjaro ? | 5895 | m | Le point culminant de l'Afrique.
Quelle est la hauteur de l'Arc de triomphe de Paris ? | 50 | m | 50 m de haut pour 45 m de large.
Quelle est la hauteur de la tour de Pise ? | 56 | m | Environ 56 m, inclinée d'environ 4 degrés.
Quelle est la hauteur de la tour Montparnasse ? | 210 | m | 209 m : le plus haut gratte-ciel de Paris intra-muros.
Quelle était la hauteur d'origine de la grande pyramide de Khéops ? | 146 | m | 146,6 m à l'origine (environ 138 m aujourd'hui).
Quelle est la hauteur de la flèche de Notre-Dame de Paris ? | 96 | m | 96 m, flèche reconstruite après l'incendie de 2019.
Quelle est la longueur de la Seine ? | 777 | km | Environ 777 km, de la source (Côte-d'Or) à la Manche.
Quelle est la longueur de la Loire, le plus long fleuve de France ? | 1006 | km | Environ 1 006 km.
Quelle est la longueur du Nil ? | 6650 | km | Environ 6 650 km : l'un des deux plus longs fleuves du monde avec l'Amazone.
Quelle est la longueur de l'Amazone ? | 6400 | km | Environ 6 400 km selon la plupart des mesures.
Quelle est la distance entre Paris et Marseille par la route ? | 775 | km | Environ 775 km par l'autoroute.
Quelle est la distance entre Paris et New York à vol d'oiseau ? | 5840 | km | Environ 5 840 km.
Quelle est la distance entre la Terre et la Lune ? | 384400 | km | 384 400 km en moyenne.
Quelle est la distance entre la Terre et le Soleil ? | 150 | millions de km | Environ 150 millions de km (une « unité astronomique »).
Quel est le diamètre de la Terre ? | 12742 | km | Environ 12 742 km en moyenne.
Quelle est la circonférence de la Terre à l'équateur ? | 40075 | km | Environ 40 075 km.
Quelle est la profondeur maximale de la fosse des Mariannes ? | 10935 | m | Environ 11 000 m : le point le plus profond des océans.
Quelle est la longueur d'un terrain de football pour les grands matchs internationaux ? | 105 | m | 105 m sur 68 m.
Quelle est la longueur d'une piscine olympique ? | 50 | m | 50 m sur 25 m.
À quelle hauteur est placé un panier de basket ? | 3.05 | m | 3,05 m (10 pieds), partout dans le monde.
Quelle est la longueur du tunnel sous la Manche ? | 50 | km | Environ 50 km, dont près de 38 km sous la mer.
Quelle est la longueur d'un Airbus A380 ? | 73 | m | Environ 72,7 m.
Quelle est l'envergure (largeur ailes déployées) d'un Airbus A380 ? | 80 | m | Environ 79,8 m.
Quelle est la taille d'une girafe mâle adulte ? | 5 | m | Entre 4,5 et 5,5 m : le plus grand animal terrestre.
Quelle est la longueur d'une baleine bleue adulte ? | 25 | m | Entre 24 et 30 m : le plus grand animal de tous les temps.
Quelle est la longueur d'un marathon ? | 42.195 | km | 42,195 km, distance fixée depuis les Jeux de 1908.
À quelle hauteur se trouve le haut du filet de volley-ball masculin ? | 2.43 | m | 2,43 m pour les hommes, 2,24 m pour les femmes.
Quelle est la taille moyenne d'un homme adulte en France ? | 175 | cm | Environ 175 cm.
Quelle est la longueur d'une table de ping-pong ? | 2.74 | m | 2,74 m sur 1,525 m.
Quelle est l'altitude de croisière d'un avion de ligne ? | 11000 | m | Entre 10 et 12 km d'altitude.
Quelle est l'altitude de la Station spatiale internationale (ISS) ? | 400 | km | Environ 400 km au-dessus de la Terre.
Quelle est la longueur de la Méditerranée d'ouest en est ? | 3800 | km | Environ 3 800 km, du détroit de Gibraltar au Liban.
`;

const POIDS = `
Quel est le poids d'un éléphant d'Afrique mâle adulte ? | 6000 | kg | Environ 6 tonnes (4 à 7 tonnes selon les individus).
Quel est le poids d'une baleine bleue adulte ? | 150 | tonnes | Environ 150 tonnes (100 à 180 t) : le plus lourd animal connu.
Quel est le poids d'un ballon de football ? | 430 | g | Entre 410 et 450 g.
Quel est le poids de la structure métallique de la tour Eiffel ? | 7300 | tonnes | 7 300 tonnes de métal (environ 10 100 tonnes au total).
Quel est le poids d'un œuf de poule de taille moyenne ? | 60 | g | Entre 53 et 63 g.
Quel est le poids d'un cerveau humain adulte ? | 1400 | g | Environ 1,3 à 1,4 kg.
Quel est le poids d'un lion mâle adulte ? | 190 | kg | Entre 150 et 250 kg.
Quel est le poids d'un panda géant adulte ? | 100 | kg | Entre 80 et 120 kg.
Quel est le poids d'une pièce de 1 euro ? | 7.5 | g | 7,5 g.
Quel est le poids d'une baguette de pain « classique » ? | 250 | g | Environ 250 g.
Quel est le volume d'eau d'une piscine olympique ? | 2500 | m³ | 50 m × 25 m × 2 m = 2 500 m³, soit 2,5 millions de litres.
Quelle quantité de sang contient le corps d'un adulte ? | 5 | litres | Environ 5 litres.
Quel est le poids d'un Airbus A380 à vide ? | 277 | tonnes | Environ 277 tonnes (jusqu'à 575 t au décollage).
Quelle est la contenance d'une canette de soda standard ? | 33 | cl | 33 cl.
Quel est le poids d'un ballon de basket (taille 7) ? | 600 | g | Entre 567 et 650 g.
Quel est le poids d'un cheval adulte ? | 500 | kg | Environ 500 kg (très variable selon la race).
Quel est le poids d'une pièce de 2 euros ? | 8.5 | g | 8,5 g.
`;

const QUANTITES = `
Combien d'habitants compte la France ? | 68 | millions d'habitants | Environ 68 millions (France entière, outre-mer compris).
Combien d'habitants compte la Terre ? | 8.1 | milliards d'habitants | Environ 8,1 milliards d'humains.
Combien d'habitants compte la ville de Paris (intra-muros) ? | 2.1 | millions d'habitants | Environ 2,1 millions.
Combien d'habitants compte la Chine ? | 1.41 | milliards d'habitants | Environ 1,41 milliard.
Combien d'habitants compte l'Inde ? | 1.43 | milliards d'habitants | Environ 1,43 milliard : le pays le plus peuplé du monde.
Combien d'habitants compte les États-Unis ? | 335 | millions d'habitants | Environ 335 à 340 millions.
Combien d'habitants compte le Japon ? | 124 | millions d'habitants | Environ 124 millions.
Combien d'habitants compte l'Allemagne ? | 84 | millions d'habitants | Environ 84 millions.
Combien d'habitants compte le Brésil ? | 214 | millions d'habitants | Environ 214 millions.
Combien d'habitants compte l'Italie ? | 59 | millions d'habitants | Environ 59 millions.
Combien d'habitants compte l'Islande ? | 380000 | habitants | Environ 380 000 habitants.
Combien d'habitants compte New York (la ville) ? | 8.3 | millions d'habitants | Environ 8,3 millions.
Combien de pays sont membres de l'ONU ? | 193 | pays | 193 États membres.
Combien y a-t-il de départements en France (outre-mer compris) ? | 101 | départements | 101, dont 5 d'outre-mer.
Combien d'os compte le corps humain adulte ? | 206 | os | 206 os (un bébé en a environ 300).
Combien de touches compte un piano standard ? | 88 | touches | 88 : 52 blanches et 36 noires.
Combien de cartes compte un jeu de tarot ? | 78 | cartes | 78 cartes (56 cartes de couleur, 21 atouts et l'Excuse).
Combien de dents compte un adulte (dents de sagesse comprises) ? | 32 | dents | 32 dents.
Combien de marches faut-il monter pour atteindre le sommet de la tour Eiffel à pied ? | 1665 | marches | 1 665 marches.
Combien de visiteurs le Louvre accueille-t-il par an ? | 9 | millions de visiteurs | Environ 9 millions (8,9 millions en 2023).
Combien de langues sont parlées dans le monde ? | 7000 | langues | Environ 7 000 langues.
Combien de battements par minute compte un cœur d'adulte au repos ? | 70 | battements par minute | Environ 60 à 80 battements par minute.
Combien de places compte le Stade de France ? | 80000 | places | Environ 80 000 places (81 000 pour les concerts).
Combien de pays compte l'Europe (selon l'ONU, Russie comprise) ? | 44 | pays | Environ 44 à 50 pays selon la définition retenue.
Combien de litres d'eau contient en moyenne une baignoire ? | 150 | litres | Environ 150 litres.
`;

const TEMPS = `
Quelle est la vitesse de la lumière dans le vide ? | 300000 | km/s | 299 792 km/s.
Quelle est la vitesse du son dans l'air ? | 340 | m/s | Environ 343 m/s à 20 °C (1 235 km/h).
Quel est le record de vitesse d'un TGV sur rail ? | 575 | km/h | 574,8 km/h en 2007.
Quelle est la vitesse de pointe d'un guépard ? | 110 | km/h | Environ 100 à 120 km/h sur quelques secondes.
Quelle est la vitesse maximale atteinte par Usain Bolt ? | 44.7 | km/h | 44,72 km/h lors de son record du monde du 100 m (2009).
Quelle est la vitesse de croisière d'un avion de ligne ? | 830 | km/h | Environ 830 à 900 km/h.
Quelle est la vitesse de l'ISS autour de la Terre ? | 27600 | km/h | Environ 27 600 km/h : elle fait le tour de la Terre en 1 h 30.
Combien de minutes la lumière du Soleil met-elle pour arriver sur Terre ? | 8.3 | minutes | Environ 8 minutes et 20 secondes.
Quelle est la température à la surface du Soleil ? | 5500 | °C | Environ 5 500 °C (le cœur dépasse 15 millions de degrés).
Quel est le record de chaleur officiel en France ? | 46 | °C | 46,0 °C le 28 juin 2019 à Vérargues (Hérault).
Quelle est l'espérance de vie à la naissance en France ? | 83 | ans | Environ 83 ans (85 pour les femmes, 80 pour les hommes).
Quel est l'âge de la Terre ? | 4.5 | milliards d'années | Environ 4,54 milliards d'années.
Quel est l'âge de l'Univers ? | 13.8 | milliards d'années | Environ 13,8 milliards d'années.
Combien de mois dure la gestation d'une éléphante ? | 22 | mois | Environ 22 mois : la plus longue des mammifères terrestres.
Combien de semaines dure une grossesse humaine ? | 40 | semaines | Environ 40 semaines (9 mois).
Combien de jours terrestres dure une année sur Mars ? | 687 | jours | 687 jours.
Combien de jours la Lune met-elle pour faire le tour de la Terre ? | 27.3 | jours | Environ 27,3 jours.
Combien de jours dure une année sur Mercure (en jours terrestres) ? | 88 | jours | 88 jours : la planète la plus proche du Soleil.
Quelle est la température à l'intérieur d'un congélateur domestique ? | 18 | °C (sans le signe moins) | Environ −18 °C.
`;

module.exports = { TAILLES, POIDS, QUANTITES, TEMPS };
