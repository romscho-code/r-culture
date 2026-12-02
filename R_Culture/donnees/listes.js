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
`;

module.exports = { MONDE, DIVERTISSEMENT, SCIENCE };
