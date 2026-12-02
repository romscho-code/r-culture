// Questions « à réponses multiples » : plusieurs réponses à trouver (60 s), chacune vaut de 0,25 pt (facile) à 0,5 pt (difficile).
// Chaque réponse trouvée par un joueur s'affiche pour tous et ne peut plus être donnée par un autre.
// Format : « # Question » puis une réponse par ligne, de la plus FACILE à la plus DIFFICILE (alias après des « ; »).
const MONDE = `
# Cite les 8 planètes du système solaire
Terre
Mars
Jupiter
Saturne
Vénus ; Venus
Mercure
Neptune
Uranus
# Cite les 5 océans
Atlantique ; océan Atlantique
Pacifique ; océan Pacifique
Indien ; océan Indien
Arctique ; océan Arctique ; Glacial Arctique
Austral ; océan Austral ; Antarctique ; océan Antarctique ; Glacial Antarctique
# Cite les 6 continents (Amérique = 1 seul continent)
Europe
Afrique
Asie
Amérique ; Amériques ; Amérique du Nord ; Amérique du Sud
Océanie
Antarctique
# Cite les 8 pays qui touchent la France métropolitaine
Espagne
Italie
Allemagne
Belgique
Suisse
Luxembourg
Monaco
Andorre
# Cite les 6 pays les plus grands du monde par la superficie
Russie
Canada
Chine
États-Unis ; Etats-Unis ; USA ; États Unis
Brésil ; Bresil
Australie
# Cite les 5 pays les plus peuplés du monde
Chine
Inde
États-Unis ; Etats-Unis ; USA ; États Unis
Indonésie ; Indonesie
Pakistan
# Cite les 7 pays du G7
États-Unis ; Etats-Unis ; USA ; États Unis
France
Allemagne
Japon
Royaume-Uni ; Angleterre ; Grande-Bretagne ; UK
Italie
Canada
# Cite les 12 pays d'Amérique du Sud
Brésil ; Bresil
Argentine
Chili
Colombie
Pérou ; Perou
Venezuela
Uruguay
Paraguay
Bolivie
Équateur ; Equateur
Guyana
Suriname ; Surinam
# Cite les 6 villes les plus peuplées de France (agglomérations)
Paris
Marseille
Lyon
Toulouse
Nice
Nantes
# Cite les 7 mois de 31 jours
Janvier
Mars
Juillet
Août ; Aout
Décembre ; Decembre
Mai
Octobre
# Cite les 4 grands fleuves de France
Seine
Loire
Rhône ; Rhone
Garonne

# Cite les 9 pays voisins de l'Allemagne
France
Pologne
Autriche
Suisse
Pays-Bas ; Hollande
Belgique
Danemark
République tchèque ; Tchéquie ; Republique tcheque
Luxembourg
# Cite les 5 plus grands pays d'Afrique par la superficie
Algérie ; Algerie
République démocratique du Congo ; RDC ; Congo RDC ; Republique democratique du Congo
Soudan
Libye
Tchad
# Cite les 5 pays nordiques
Suède ; Suede
Norvège ; Norvege
Danemark
Finlande
Islande
# Cite les 5 Grands Lacs d'Amérique du Nord
Michigan
Ontario
Supérieur ; Superieur ; lac Supérieur
Huron
Érié ; Erie
# Cite les 4 nations du Royaume-Uni
Angleterre
Écosse ; Ecosse
Pays de Galles ; Galles
Irlande du Nord
# Cite les 5 départements d'outre-mer français
Guadeloupe
Martinique
La Réunion ; Réunion ; Reunion ; La Reunion
Guyane
Mayotte
# Cite les 5 pays d'Asie les plus peuplés
Chine
Inde
Indonésie ; Indonesie
Pakistan
Bangladesh
# Cite les 5 pays francophones d'Europe
France
Belgique
Suisse
Luxembourg
Monaco
`;

const DIVERTISSEMENT = `
# Cite les 7 nains de Blanche-Neige
Simplet
Grincheux
Joyeux
Timide
Dormeur
Prof
Atchoum
# Cite les 4 maisons de Poudlard (Harry Potter)
Gryffondor
Serpentard
Poufsouffle
Serdaigle
# Cite les 4 Beatles
John Lennon ; Lennon ; John
Paul McCartney ; McCartney ; Paul
George Harrison ; Harrison ; George
Ringo Starr ; Starr ; Ringo
# Cite les 4 Tortues Ninja
Leonardo ; Léonard ; Leo
Raphael ; Raph
Donatello ; Donatello ; Donnie
Michelangelo ; Mikey ; Michel-Ange
# Cite les 5 membres de la famille Simpson
Homer
Bart
Lisa
Marge
Maggie
# Cite les 6 personnages principaux de la série Friends
Joey
Chandler
Ross
Rachel
Monica
Phoebe
# Cite les 6 Avengers du premier film (2012)
Iron Man ; Tony Stark
Hulk
Thor
Captain America ; Steve Rogers
Black Widow ; Veuve Noire ; Natasha Romanoff
Hawkeye ; Œil-de-faucon ; Clint Barton
# Cite les 4 familles (couleurs) d'un jeu de cartes classique
Cœur ; Coeur
Pique
Carreau
Trèfle ; Trefle
# Cite les 5 GAFAM (géants du numérique)
Google
Amazon
Apple
Microsoft
Facebook ; Meta

# Cite les 12 signes du zodiaque
Lion
Balance
Taureau
Cancer
Poissons
Verseau
Scorpion
Vierge
Bélier ; Belier
Gémeaux ; Gemeaux
Capricorne
Sagittaire
# Cite les 4 membres du groupe Queen
Freddie Mercury ; Mercury
Brian May ; May
Roger Taylor ; Taylor
John Deacon ; Deacon
# Cite les 6 types de pièces du jeu d'échecs
Roi
Dame ; Reine
Pion
Tour
Fou
Cavalier
# Cite les 5 couleurs des anneaux olympiques
Bleu
Rouge
Vert
Jaune
Noir
# Cite les 4 Mousquetaires
Athos
Porthos
Aramis
D'Artagnan ; Artagnan ; d artagnan
# Cite les 7 péchés capitaux
Colère ; Colere
Paresse
Gourmandise
Orgueil
Avarice
Envie
Luxure
`;

const SCIENCE = `
# Cite les 7 couleurs de l'arc-en-ciel
Rouge
Jaune
Bleu
Vert
Orange
Violet
Indigo
# Cite les 7 notes de musique
Do
Ré ; Re
Mi
Fa
Sol
La
Si
# Cite les 4 gaz principaux de l'air ou de l'atmosphère
Azote
Oxygène ; Oxygene
Argon
Dioxyde de carbone ; CO2 ; gaz carbonique
# Cite les 5 lettres les plus fréquentes en français
E
A
S
I
N
# Cite les 5 sens de l'être humain
Vue ; Vision ; Voir
Ouïe ; Ouie ; Audition ; Entendre
Toucher
Odorat
Goût ; Gout

# Cite les 6 premiers éléments du tableau périodique
Hydrogène ; Hydrogene
Hélium ; Helium
Carbone
Lithium
Bore
Béryllium ; Beryllium
# Cite les 4 groupes sanguins
A
B
AB
O
# Cite les 4 bases de l'ADN
Adénine ; Adenine
Thymine
Cytosine
Guanine
# Cite les 5 grandes classes de vertébrés
Mammifères ; Mammiferes
Oiseaux
Poissons
Reptiles
Amphibiens
# Cite les 4 planètes géantes du système solaire
Jupiter
Saturne
Uranus
Neptune
# Cite les 4 planètes telluriques du système solaire
Terre
Mars
Vénus ; Venus
Mercure
# Cite les 7 unités de base du Système international
Mètre ; Metre
Seconde
Kilogramme
Ampère ; Ampere
Kelvin
Mole
Candela
# Cite les 6 gaz nobles
Hélium ; Helium
Néon ; Neon
Argon
Krypton
Xénon ; Xenon
Radon
# Cite les 7 lettres utilisées en chiffres romains
I
V
X
L
C
D
M
`;

module.exports = { MONDE, DIVERTISSEMENT, SCIENCE };
